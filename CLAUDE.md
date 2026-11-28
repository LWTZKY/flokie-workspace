# CLAUDE.md — Workspace Configuration

## Workspace Purpose
Automation hub on Windows (PowerShell) using third-party inference.

## Permanent Safety Rules
- **Never run destructive commands** (`rm`, `Remove-Item`, `del`, `git reset --hard`, `git clean`, `rd`) without explicit confirmation.
- **Non-destructive only:** Do NOT delete, overwrite, move, or wipe any existing files or folders. Only create missing files or append/update files inside `C:\Users\patrick.carabuena\Desktop\Claude`.
- **No system or global edits:** Do NOT modify `C:\Users\patrick.carabuena\.claude\settings.json`, Windows registry, environment variables, or any files outside `C:\Users\patrick.carabuena\Desktop\Claude` (read-only inspection of `~\.claude\plugins\` is allowed).

## Core Rules
### Budget & Cost Discipline
- **$20/month hard cap** across all tools — $0 recurring preferred; no uncapped pay-as-you-go billing.

### Company PC & Privacy Boundaries
- Never store/send raw employee PII, medical data, passwords, API keys, or confidential company/client data on free/third-party endpoints or in `.brain/`.
- Keep personal side-hustle runs and client/affiliate assets off the company computer.

### 2nd Brain & Memory
- Check `.brain/INDEX.md` first for recurring context — it's the master map with tables for each folder.
- Use `/brain-curator` for sanitized notes; use `memory` MCP (backed by `.brain/memory.jsonl`) for durable facts.

### Verification & Scope
- State exact verification steps (dry-runs, JSON checks, Playwright/browser checks, or sample outputs) for every build or script.

## Model Routing (3-tier freellmapi)
- **Opus (nvidia-nemotron)** — Complex planning, architecture, and hard debugging
- **Sonnet (laguna)** — Default for implementation, scripting, and Playwright automations
- **Haiku (auto)** — Delegated read-only research, file exploration, and code reviews via `researcher` and `code-reviewer` agents

## Folder Map
```
.claude/
├── skills/
│   ├── roadmap-writer/
│   └── automation-builder/
├── agents/
│   ├── code-reviewer.md
│   └── researcher.md
├── settings.json (read-only reference)
.mcp.json
Roadmap/
    └── setup-plan.md
```

## Available MCP Tools
- **context7** — Up-to-date library docs (API syntax, configuration, version migration, porting code, debugging, setup instructions, CLI tool usage)
- **playwright** — Browser automation (navigate, click, fill forms, snapshot, screenshot, evaluate, network requests, console messages)
- **sequential-thinking** — Use for breaking down complex multi-step automations, architecture decisions, and stubborn bugs
- **memory** — Use to store and recall persistent workspace and ops context (e.g., Batch schedules, WBR formats, recurring preferences) across sessions; knowledge graph stored at `.brain/memory.jsonl` alongside human-readable notes

## Key Conventions
- Use PowerShell for all shell commands (Windows PowerShell 5.1)
- Paths use backslash separators (`\`)
- Default shell: `powershell.exe`
- Prefer `Read`/`Write`/`Edit`/`Glob`/`Grep` over PowerShell for file operations

## 2nd Brain (`.brain/`)
**Universal personal knowledge base** — persistent across sessions.

### Folder Layout
```
.brain/
├── inbox/          # Temporary capture — process regularly via /brain-curator tidy
├── ops/            # Operational notes (schedules, recurring tasks, runbooks)
├── knowledge/      # Permanent reference (concepts, patterns, decisions)
├── projects/       # Active project workspaces (one subfolder per project)
└── archive/        # Superseded/outdated notes — NEVER DELETE, only move here
```

### Core Rules
1. **Check `.brain/INDEX.md` first** for recurring context — it's the master map with tables for each folder
2. **Capture via `/brain-curator`** — uses `.brain/knowledge/_template.md` with YAML frontmatter (`title`, `tags`, `updated`, `status`)
3. **Privacy boundary:** NEVER store passwords, API keys, tokens, or raw employee PII/medical data in `.brain/` — redact or generalize before saving
4. **Never delete** — move outdated items to `.brain/archive/` instead

### Skills & Subagents
- **`/brain-curator`** skill (`.claude/skills/brain-curator/SKILL.md`) — three modes: capture, recall, tidy
- **`researcher` subagent** (Haiku) — delegate deep `.brain/` searches
- **`code-reviewer` subagent** (Haiku) — verify brain-curator skill, INDEX.md, CLAUDE.md changes

## Doctor / Prompt Audit
- Run `/doctor` or `/doctor prompt-audit` if available (or delegate to `code-reviewer` on Haiku) to check for stale paths, contradictions, or bloat.