# Invincible Vault — Super Admin & Production Deployment Guide

This guide covers deploying **Invincible Vault** cleanly into a **founder-controlled Google account** with private Drive/Sheets storage, zero developer access to production data, and high-performance batched execution.

## 1. Project Structure (`gas-app/`)

| File | Purpose |
| :--- | :--- |
| `appsscript.json` | V8 runtime, OAuth scopes, `USER_DEPLOYING` execution mode |
| `Config.gs` | 19-table schema, 7 legal entities, system defaults, India/UAE/Shared master checklists |
| `Database.gs` | High-performance Sheet DB with `ScriptCache`, batch `getValues()`/`setValues()`, `LockService` |
| `Auth.gs` | Deny-by-default server auth, allowlist, rate limiter, session issuance & revocation |
| `AuditLogs.gs` | Immutable append-only audit log writer and Super Admin log query API |
| `Organisations.gs` | Company Master CRUD, archive/restore, departments, verticals, categories |
| `DriveService.gs` | Private Drive root validation, folder provisioning, SHA-256 upload, authorized preview/download |
| `UsersAndAccess.gs` | User allowlist, 7 RBAC roles, Co-founder full-company privileged grants & revocation |
| `Employees.gs` | Group Employee Master, <=100% allocation validator, cycle detection, FTE metrics |
| `Checklist.gs` | Templates, CSV bulk import validator, idempotent period generator, N/A & review workflows |
| `MISIntegration.gs` | Range-scoped private Google Sheets MIS reader, cache refresh, INR/AED/USD FX rollup |
| `BackupAndOps.gs` | Timestamped private backups, restore dry-run validator, daily 08:00 reminder trigger |
| `Code.gs` | `doGet()` web app entrypoint and batched `apiGetWorkspaceState` bootstrap RPC |
| `Index.html` | App shell, instant skeleton, modal & toast containers |
| `Styles.html` | Dark/Light executive UI design system |
| `AppScript.html` | Single-page Super Admin & governance frontend + inline SVG charts |

---

## 2. Fast Deployment Steps (Founder Account)

### Option A: Direct Copy into Google Apps Script Editor (No CLI Required)
1. Sign in to the **Founder's dedicated Google Workspace / Google account**.
2. Open [script.google.com](https://script.google.com) and click **New project**. Name it **Invincible Vault (Production)**.
3. In **Project Settings** (gear icon), check **"Show `appsscript.json` manifest file in editor"**.
4. Open `appsscript.json` in the editor and paste the contents of `gas-app/appsscript.json`.
5. Create each `.gs` file (`Config`, `Database`, `Auth`, `AuditLogs`, `Organisations`, `DriveService`, `UsersAndAccess`, `Employees`, `Checklist`, `MISIntegration`, `BackupAndOps`, `Code`) via **+ -> Script** and paste the corresponding file contents. (Delete the default empty `Code.gs` content before pasting `Code.gs`.)
6. Create each `.html` file (`Index`, `Styles`, `AppScript`) via **+ -> HTML** and paste the corresponding file contents.
7. Click **Deploy -> New deployment**:
   - **Type:** Web app
   - **Execute as:** `Me` (Founder deployment owner)
   - **Who has access:** `Anyone with Google account` (or `Anyone within <Your Workspace Domain>`) — server-side allowlist in `Auth.gs` blocks all non-allowlisted users.
8. Authorize the requested OAuth scopes (Drive, Sheets, MailApp, Triggers) under the Founder account and open the generated `/exec` Web App URL.

### Option B: Deploy via `clasp` (If Node.js & clasp are installed)
1. Copy `gas-app/.clasp.json.example` to `gas-app/.clasp.json` and insert your Founder project's `scriptId`.
2. Run `clasp login` using the Founder Google account.
3. Inside `gas-app/`, run `clasp push` and `clasp deploy`.

---

## 3. First-Run Super Admin Initialization

1. Open the deployed Web App URL logged in as the **Founder deployment owner**.
2. You will see the **Initialize Invincible Vault** wizard.
3. Leave the Sheet / Root Folder / Backup Folder IDs blank to auto-create strictly `PRIVATE` resources in the Founder's Drive (or paste existing IDs).
4. Click **Initialize Private Vault & Enter Super Admin**. This seeds:
   - All 19 database sheets
   - All **7 Legal Entities** (5 India including holding entity `Invincible Intelligence Private Limited`, plus `Robo Intelligence Information Technology LLC` & `Mind Machines Rakez LLC`)
   - **7 Departments** per entity (49 total)
   - All **India Corporate, India Finance, UAE Mainland, UAE RAKEZ & Shared Departmental** checklist templates
   - Your Founder account as the initial `Super Admin`

---

## 4. Recommended Post-Deploy Checks (Super Admin Console)

1. Go to **Super Admin Console -> Storage, Security & FX** and click **Run Health & Privacy Check** to confirm `PRIVATE` sharing on the Master DB, Drive Root, and Backup folder.
2. Go to **Super Admin Console -> Companies & Entities** and click **Provision Drive** on each company to create its private Drive folder tree.
3. Go to **Super Admin Console -> Backups, Triggers & Audit Logs** and click **Ensure Daily Trigger** to activate daily 08:00 overdue detection and deduplicated email reminders (`90, 60, 30, 15, 7, 1` days).
4. Go to **Super Admin Console -> Users, Roles & Co-founder Grants** to allowlist co-founders, company admins, department heads, and external auditors.

