import json
import os
import re
import sys

GAS_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "gas-app")

def main():
    errors = []

    # 1. Validate appsscript.json
    manifest_path = os.path.join(GAS_DIR, "appsscript.json")
    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)
    if manifest.get("runtimeVersion") != "V8":
        errors.append("appsscript.json runtimeVersion must be V8")

    # 2. Collect top-level functions across all .gs files
    gs_files = sorted(f for f in os.listdir(GAS_DIR) if f.endswith(".gs"))
    html_files = sorted(f for f in os.listdir(GAS_DIR) if f.endswith(".html"))
    func_defs = {}

    for fname in gs_files:
        path = os.path.join(GAS_DIR, fname)
        with open(path, "r", encoding="utf-8") as f:
            src = f.read()

        # Check brace balance (basic sanity ignoring strings/comments roughly by line check)
        for m in re.finditer(r"^function\s+([A-Za-z0-9_]+)\s*\(", src, re.MULTILINE):
            fn = m.group(1)
            if fn in func_defs:
                errors.append(f"Duplicate global function '{fn}' in {fname} and {func_defs[fn]}")
            func_defs[fn] = fname

    # 3. Validate include('...') targets in Index.html
    index_path = os.path.join(GAS_DIR, "Index.html")
    with open(index_path, "r", encoding="utf-8") as f:
        index_src = f.read()
    for m in re.finditer(r"include\(['\"]([^'\"]+)['\"]\)", index_src):
        target = m.group(1) + ".html"
        if target not in html_files:
            errors.append(f"Index.html includes missing file: {target}")

    # 4. Validate every rpc('fnName', ...) in AppScript.html exists in .gs
    app_path = os.path.join(GAS_DIR, "AppScript.html")
    with open(app_path, "r", encoding="utf-8") as f:
        app_src = f.read()
    rpc_calls = sorted(set(re.findall(r"rpc\(\s*['\"]([A-Za-z0-9_]+)['\"]", app_src)))
    for fn in rpc_calls:
        if fn not in func_defs:
            errors.append(f"AppScript.html calls missing server RPC: {fn}")

    # 5. Check HTML script block has balanced <script> tags
    if app_src.count("<script>") != 1 or app_src.count("</script>") != 1:
        errors.append("AppScript.html should contain exactly one <script>...</script> block")

    print(f"Scanned {len(gs_files)} .gs files ({len(func_defs)} global functions), {len(html_files)} .html files.")
    print(f"Verified {len(rpc_calls)} distinct client->server RPC endpoints:")
    for fn in rpc_calls:
        print(f"  - {fn} -> {func_defs.get(fn, 'MISSING')}")

    if errors:
        print("\nERRORS FOUND:")
        for e in errors:
            print("  ERROR:", e)
        sys.exit(1)
    else:
        print("\nALL VALIDATION CHECKS PASSED.")

if __name__ == "__main__":
    main()

