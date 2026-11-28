---
name: automation-builder
description: Plan, scaffold, and test Windows PowerShell or Playwright automations safely (always proposing a dry-run before modifying real data)
---

# Automation Builder Skill

## Purpose
This skill helps you plan, scaffold, and test Windows PowerShell or Playwright automations safely. It emphasizes dry-run strategies and non-destructive operations.

## Instructions

### Planning Phase
1. **Understand the goal** — What automation is needed? What systems does it interact with?
2. **Identify risks** — What could go wrong? What data could be affected?
3. **Design a dry-run mode** — Every automation MUST have a `--dry-run` or `-WhatIf` flag that shows what would happen without making changes
4. **Plan verification steps** — How will you confirm it works correctly?

### Scaffolding Phase
1. **Create the script structure** with:
   - Parameter block with `DryRun` switch parameter
   - Clear comment-based help (`.SYNOPSIS`, `.DESCRIPTION`, `.PARAMETER`, `.EXAMPLE`)
   - Error handling with `try/catch` and meaningful error messages
   - Logging/verbose output at each step

2. **For PowerShell automations:**
   - Use `[CmdletBinding(SupportsShouldProcess=$true)]` for native `-WhatIf` support
   - Follow PowerShell naming conventions (Verb-Noun)
   - Use `Write-Verbose`, `Write-Warning`, `Write-Error` appropriately
   - Test with `-WhatIf` first, then `-Verbose`, then live

3. **For Playwright automations:**
   - Use the MCP Playwright tools (`mcp__playwright__*`)
   - Structure as a series of verifiable steps
   - Always snapshot/verify before taking actions
   - Include explicit waits and timeouts

### Testing Phase
1. **Always run dry-run first** — Verify the plan looks correct
2. **Run with verbose logging** — Confirm each step executes as expected
3. **Test on non-production data** — Use test accounts, staging environments, sample files
4. **Verify idempotency** — Running twice should not cause issues
5. **Document the test results** — What worked, what didn't, any adjustments needed

## Safety Rules
- **Never run destructive commands without explicit confirmation**
- **Always propose a dry-run before modifying real data**
- **Use `-WhatIf` / `--dry-run` as the default mode**
- **Log every action that would modify state**
- **Keep backups of any files that will be modified**

## Example PowerShell Template
```powershell
<#
.SYNOPSIS
    Brief description of what the script does.
.DESCRIPTION
    Detailed description of the automation.
.PARAMETER DryRun
    If set, shows what would be done without making changes.
.EXAMPLE
    .\Script.ps1 -DryRun
.EXAMPLE
    .\Script.ps1 -Verbose
#>

[CmdletBinding(SupportsShouldProcess=$true)]
param(
    [switch]$DryRun
)

# Your automation logic here
# Use $PSCmdlet.ShouldProcess("target", "action") for destructive operations
```

## Example Playwright Workflow
1. Navigate to target page
2. Snapshot current state (read_page)
3. Plan actions (find elements, verify selectors)
4. Dry-run: show what would be clicked/typed
5. Execute with verification after each step
6. Final snapshot to confirm result