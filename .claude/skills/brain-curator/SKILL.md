---
name: brain-curator
description: Capture, organize, search, and summarize notes in .brain/ (your universal 2nd brain). Three modes: capture (save new notes with template), recall (read INDEX.md first, delegate deep searches to researcher), tidy (move inbox→permanent, outdated→archive — never delete).
---

# brain-curator — 2nd Brain Curator

Your **.brain/** folder is a persistent, structured knowledge base. This skill governs how you interact with it.

## Modes

### 1. Capture Mode
**When:** User wants to save a new note, decision, pattern, or reference.

**Steps:**
1. Determine the right subfolder:
   - `.brain/inbox/` — quick capture, unprocessed
   - `.brain/ops/` — recurring operational knowledge (schedules, runbooks, batch configs)
   - `.brain/knowledge/` — permanent reference (concepts, patterns, architectural decisions)
   - `.brain/projects/<project>/` — active project workspace
2. Copy `.brain/knowledge/_template.md` → new file with descriptive name (kebab-case)
3. Fill frontmatter: `title`, `tags[]`, `updated` (today), `status: "active"`
4. Fill sections: **Summary**, **Details**, **Related Links**, **History**
5. **Immediately** append a 1-line entry to `.brain/INDEX.md` in the appropriate table

### 2. Recall Mode
**When:** User asks for context, decisions, or info that may be in `.brain/`.

**Steps:**
1. **Always read `.brain/INDEX.md` first** — it's the master map
2. If the answer isn't obvious from INDEX.md, delegate deep search to `researcher` subagent (Haiku) with a focused query
3. Open only the specific files needed; don't read entire folders

### 3. Tidy Mode
**When:** User says "tidy", "organize", or "process inbox" — or periodically during capture.

**Steps:**
1. Scan `.brain/inbox/` for unprocessed items
2. For each item, decide:
   - **Keep & categorize** → move to `.brain/ops/`, `.brain/knowledge/`, or `.brain/projects/<project>/`
   - **Archive** → move to `.brain/archive/` (never delete)
   - **Merge** → append to existing note in knowledge/projects, then archive the inbox item
3. Update `.brain/INDEX.md` tables to reflect moves

---

## Privacy Rules (HARD CONSTRAINTS)

- **Never store** passwords, API keys, tokens, or secrets in `.brain/`
- **Never store** raw employee PII (SSN, medical data, home addresses, private phone numbers)
- **Redact or generalize** before saving: use placeholders like `API_KEY`, `EMPLOYEE_ID`, `REDACTED`
- If user asks to save something sensitive, refuse and explain the rule

---

## File Naming Conventions

- Use **kebab-case** for all files: `meeting-notes-2026-11-27.md`, `architecture-decision-003.md`
- Prefix with date for chronological sorting: `2026-11-27-meeting-notes.md`
- Templates prefixed with `_`: `_template.md`

---

## INDEX.md Maintenance

Every capture/tidy action **must** update `.brain/INDEX.md`:
- Add/remove rows in the appropriate table
- Keep tables sorted by date (newest first)
- Update "Last updated" timestamp at top of INDEX.md

---

## Subagent Delegation

- **Deep search** across `.brain/` → `researcher` subagent (read-only, Haiku)
- **Code review** of skill/INDEX/CLAUDE.md changes → `code-reviewer` subagent (Haiku)

---

## Invocation

User types `/brain-curator` with optional mode hint:
- `/brain-curator capture "topic"` — save new note
- `/brain-curator recall "query"` — look up context
- `/brain-curator tidy` — process inbox & organize

If no mode given, infer from context.