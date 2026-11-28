# Gmail Organizer — Privacy-First Apps Script

A zero-data-leakage Google Apps Script that labels and optionally archives work emails in your Gmail inbox. All processing happens inside Google's infrastructure — **no email data ever leaves Google**.

---

## ✨ Features

- **Rule-based labeling** — 4 label categories with case-insensitive pattern matching on subject + first message body
- **Multiple labels per thread** — A thread spanning two topics gets both labels
- **Strict safety guardrails** — `DRY_RUN = true` by default; no destructive operations ever
- **Configurable auto-archive** — Opt-in, 14-day default, only for read/non-starred/non-important threads in allowed labels
- **Timeout-safe** — Processes max 100 threads per run (Apps Script 6-min limit)
- **Audit-friendly** — Comprehensive logging in Execution Log

---

## 📋 Label Rules

| Label | Patterns (case-insensitive) | Auto-Archive? |
|-------|----------------------------|---------------|
| `Ops/Scheduling` | `schedule`, `production schedule`, `nesting`, `shift distribution`, `attendance`, `/\bbatch\s*\d+\b/i` | ✅ If enabled |
| `Ops/HR-Admin` | `medical certificate`, `med cert`, `leave request`, `/\bVL\b/i`, `dependent enrollment`, `employee status` | ❌ Never |
| `Ops/Performance` | `/\bWBR\b/i`, `Weekly Business Review`, `/\bPPH\b/i`, `/\bAHT\b/i`, `/\bCSAT\b/i`, `/\bPIP\b/i`, `Performance Improvement Plan` | ❌ Never (PIP blocks) |
| `Ops/Training-Budget` | `training budget`, `budget proposal`, `new hire`, `IT request`, `email request`, `incentive allocation`, `incentives` | ✅ If enabled |

---

## 🚀 Setup Instructions

### 1. Create the Apps Script Project

1. Open [script.google.com](https://script.google.com)
2. Click **New Project** → Name it "Gmail Organizer"
3. Delete the default `Code.gs` content
4. Copy **all contents** of `Code.gs` from this repo and paste into the editor
5. Click **Save** (Ctrl+S / ⌘+S)

### 2. Grant Permissions

1. Click **Run** → `organizeInbox`
2. Google will prompt: *"Gmail Organizer wants to access your Gmail"*
3. Click **Continue** → Choose your work account → **Allow**
4. The script runs in **DRY_RUN mode** (logs only, no changes)

### 3. Verify Dry-Run Output

1. After run completes, click **Executions** (left sidebar) → latest run
2. Check **Execution Log** for output like:
   ```
   [organizeInbox] Processing 42 threads (DRY_RUN=true)
   [DRY_RUN] Would add "Ops/Scheduling" to thread 18a9b2c4d5e6f7g8
   [DRY_RUN] Would add "Ops/Training-Budget" to thread 19a9b2c4d5e6f7g9
   [organizeInbox] Complete — labeled: 12, archived: 0, skipped: 30
   ```
3. Verify labels look correct. Run `testThread('THREAD_ID')` manually on specific threads if needed.

### 4. (Optional) Enable Auto-Archive

**Only after you're confident in dry-run results:**

1. In `Code.gs`, change:
   ```javascript
   const ENABLE_AUTO_ARCHIVE = true;  // was false
   ```
2. Optionally adjust:
   ```javascript
   const AUTO_ARCHIVE_AFTER_DAYS = 14;  // default 14 days
   ```
3. Save and run `organizeInbox` again — check logs for `[DRY_RUN] Would archive thread ...`

### 5. Set Up Daily Trigger

1. In Apps Script UI, click **Triggers** (clock icon, left sidebar)
2. Click **+ Add Trigger** (bottom right)
3. Configure:
   - **Choose which function to run**: `organizeInbox`
   - **Choose which deployment should run**: `Head`
   - **Select event source**: `Time-driven`
   - **Select type of time-based trigger**: `Day timer`
   - **Select time of day**: Choose off-peak (e.g., `2:00 AM – 3:00 AM`)
4. Click **Save**

The script now runs daily, processing up to 100 inbox threads per run.

---

## 🔧 Configuration Constants

| Constant | Default | Description |
|----------|---------|-------------|
| `DRY_RUN` | `true` | **Never set to `false` until fully tested** |
| `MAX_THREADS_PER_RUN` | `100` | Prevents 6-min timeout |
| `ENABLE_AUTO_ARCHIVE` | `false` | Opt-in only |
| `AUTO_ARCHIVE_AFTER_DAYS` | `14` | Days before eligible for archive |

---

## 🧪 Testing Utilities

Run these manually from the Apps Script editor:

| Function | Purpose |
|----------|---------|
| `testThread('THREAD_ID')` | Dry-run label matching on a specific thread |
| `listLabels()` | Lists all your Gmail labels |
| `validatePatterns()` | Tests regex edge cases (VL, PIP, batch) |

---

## ⚠️ Safety Guarantees

- **No `moveToTrash()`** — Never called
- **No `deleteMessage()`** — Never called
- **No archive if unread/starred/Important** — Enforced in `shouldAutoArchive()`
- **No archive for HR-Admin or Performance** — `neverArchive: true` in rules
- **PIP match blocks archive** — Even in allowed labels
- **All mutations gated by `DRY_RUN`** — Default `true`

---

## 📝 License

Internal use only — privacy-first automation for work Gmail.