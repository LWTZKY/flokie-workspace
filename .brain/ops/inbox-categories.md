---
title: "Work Inbox Categories Ops Playbook"
tags: ["ops", "playbook", "work-categories", "inbox-management"]
updated: "2026-11-27"
status: "active"
---

# Summary

Sanitized operational playbook defining the four core work categories for inbox management, task routing, and operational support: Team Scheduling & Attendance, HR & Administrative Support, Performance & Productivity Tracking, and Training & Budgeting. All guidelines enforce strict zero-PII and privacy compliance.

---

## Details

### Context
This playbook establishes standard operating procedures for categorizing incoming requests, emails, and tasks into four primary operational domains to streamline workflow and maintain privacy standards across all operations.

### Core Content

#### 1. Team Scheduling & Attendance
- **Scope:** Shift scheduling, leave/PTO requests, shift swaps, attendance tracking, and coverage management.
- **Key Operations:**
  - Managing team shift rotations and holiday coverage plans.
  - Processing time-off requests against team capacity thresholds.
  - Recording attendance exceptions and maintaining shift log reliability.
- **Privacy & Sanitization Rules:**
  - Use generic role titles or employee IDs (`[TEAM_MEMBER_ID]`, `[ROLE_TITLE]`) instead of personal names.
  - Omit personal reasons for leave or medical details (`[REDACTED_REASON]`).

#### 2. HR & Administrative Support
- **Scope:** Onboarding and offboarding administrative tasks, equipment requests, policy distribution, general HR inquiries, and document coordination.
- **Key Operations:**
  - Standardizing administrative checklists for onboarding and offboarding.
  - Coordinating hardware, software, and workplace access provisioning requests.
  - Routing policy clarification inquiries to appropriate specialists.
- **Privacy & Sanitization Rules:**
  - Strip all PII (SSNs, home addresses, personal phone numbers, personal emails).
  - Anonymize ticket references and personnel records using sanitized identifiers.

#### 3. Performance & Productivity Tracking
- **Scope:** SLA monitoring, output metrics, task throughput, performance review preparation, and operational reporting (e.g., WBR/MBR metrics).
- **Key Operations:**
  - Aggregating team-level throughput, resolution times, and accuracy scores.
  - Generating weekly and monthly productivity dashboards.
  - Tracking milestone completion against performance benchmarks.
- **Privacy & Sanitization Rules:**
  - Aggregate metrics at the team or cohort level wherever possible.
  - Anonymize individual performance scorecards using role-based or randomized IDs (`[ANON_ID_01]`).

#### 4. Training & Budgeting
- **Scope:** Training program scheduling, skill development tracking, resource allocation, educational expense reimbursement, and budget forecasting.
- **Key Operations:**
  - Tracking team training compliance and certification renewal deadlines.
  - Maintaining skill matrix documentation and development rosters.
  - Allocating and tracking departmental training and education expenditure.
- **Privacy & Sanitization Rules:**
  - Omit financial account details, personal bank information, and compensation data.
  - Record expense claims using sanitized category codes and reference IDs.

### Key Takeaways
- All incoming tasks and requests map into one of these 4 primary categories.
- Zero PII policy: Personal names, contact details, medical reasons, and financial account numbers are strictly redacted.
- Provides consistent operational routing, privacy compliance, and auditability.

---

## Related Links

| Note | Location | Relationship |
|------|----------|--------------|
| *Master Index* | `.brain/INDEX.md` | *indexed-in* |

---

## History

| Date | Change | Author |
|------|--------|--------|
| 2026-11-27 | Created sanitized Ops playbook for 4 work categories | Claude |
