/**
 * Gmail Organizer - Privacy-first inbox management
 * Zero email data leaves Google Apps Script environment.
 * All operations run with DRY_RUN = true by default.
 *
 * @OnlyCurrentDoc
 */

/* ──────────────────────────────────────────────────────────────
   SAFETY GUARDRAILS — DO NOT MODIFY WITHOUT CODE REVIEW
   ────────────────────────────────────────────────────────────── */

/** If true, logs planned actions without modifying any thread. */
const DRY_RUN = true;

/** Max threads to process per run to avoid Apps Script 6-min timeout. */
const MAX_THREADS_PER_RUN = 75;

/** Enable auto-archive for old read threads (disabled by default). */
const ENABLE_AUTO_ARCHIVE = false;

/** Days after which read, non-starred threads may be archived. */
const AUTO_ARCHIVE_AFTER_DAYS = 14;

/* ──────────────────────────────────────────────────────────────
   LABEL DEFINITIONS & MATCHING RULES
   ────────────────────────────────────────────────────────────── */

/**
 * Label configuration: name, match patterns, and archive policy.
 * Patterns are case-insensitive and matched against subject + first message body.
 * Multiple labels can apply to a single thread.
 */
const LABEL_RULES = [
  {
    name: 'Ops/Scheduling',
    patterns: [
      'schedule',
      'production schedule',
      'nesting',
      'shift distribution',
      'attendance',
      /\bbatch\s*\d+(?=\s|$|[.,;:!?)])/i
    ],
    neverArchive: false
  },
  {
    name: 'Ops/HR-Admin',
    patterns: [
      'medical certificate',
      'med cert',
      'leave request',
      /\bVL\b/i,
      'dependent enrollment',
      'employee status'
    ],
    neverArchive: true
  },
  {
    name: 'Ops/Performance',
    patterns: [
      /\bWBR\b/i,
      'Weekly Business Review',
      /\bPPH\b/i,
      /\bAHT\b/i,
      /\bCSAT\b/i,
      /\bPIP\b/i,
      'Performance Improvement Plan'
    ],
    neverArchive: true // PIP match prevents archive
  },
  {
    name: 'Ops/Training-Budget',
    patterns: [
      'training budget',
      'budget proposal',
      'new hire',
      'IT request',
      'email request',
      'incentive allocation',
      'incentives'
    ],
    neverArchive: false
  }
];

/* ──────────────────────────────────────────────────────────────
   CORE FUNCTIONS
   ────────────────────────────────────────────────────────────── */

/**
 * Main entry point — call this manually or via Time-driven trigger.
 * Processes up to MAX_THREADS_PER_RUN threads from Inbox.
 */
function organizeInbox() {
  const labelCache = getOrCreateLabels();
  const threads = GmailApp.getInboxThreads(0, MAX_THREADS_PER_RUN);

  Logger.log(`[organizeInbox] Processing ${threads.length} threads (DRY_RUN=${DRY_RUN})`);

  let labeledCount = 0;
  let archivedCount = 0;
  let skippedCount = 0;

  for (const thread of threads) {
    try {
      // Skip if already has any of our labels
      if (hasAnyOrganizerLabel(thread, labelCache)) {
        skippedCount++;
        continue;
      }

      const labelsToApply = matchLabels(thread);

      if (labelsToApply.length > 0) {
        applyLabels(thread, labelsToApply, labelCache);
        labeledCount++;

        // Check auto-archive eligibility
        if (ENABLE_AUTO_ARCHIVE && shouldAutoArchive(thread, labelsToApply)) {
          archiveThread(thread);
          archivedCount++;
        }
      }
    } catch (e) {
      Logger.log(`[ERROR] Thread ${thread.getId()}: ${e.message}\n${e.stack}`);
    }
  }

  Logger.log(`[organizeInbox] Complete — labeled: ${labeledCount}, archived: ${archivedCount}, skipped: ${skippedCount}`);
}

/**
 * Returns array of label names that match the thread's subject + first message body.
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 * @return {string[]}
 */
function matchLabels(thread) {
  const text = getThreadSearchText(thread);
  const matched = [];

  for (const rule of LABEL_RULES) {
    for (const pattern of rule.patterns) {
      if (matchesPattern(text, pattern)) {
        matched.push(rule.name);
        break; // One match per rule is enough
      }
    }
  }

  return matched;
}

/**
 * Gets combined searchable text: subject + first message plain body.
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 * @return {string}
 */
function getThreadSearchText(thread) {
  const subject = thread.getFirstMessageSubject() || '';
  const firstMessage = thread.getMessages()[0];
  const body = firstMessage ? firstMessage.getPlainBody() || '' : '';
  return `${subject}\n${body}`.toLowerCase();
}

/**
 * Checks if text matches a pattern (string or RegExp).
 * @param {string} text - Lowercased search text
 * @param {string|RegExp} pattern
 * @return {boolean}
 */
function matchesPattern(text, pattern) {
  if (typeof pattern === 'string') {
    return text.includes(pattern.toLowerCase());
  }
  if (pattern instanceof RegExp) {
    return pattern.test(text);
  }
  return false;
}

/**
 * Creates labels if missing and returns a map of name → GmailLabel.
 * @return {Object<string, GoogleAppsScript.Gmail.GmailLabel>}
 */
function getOrCreateLabels() {
  const cache = {};
  for (const rule of LABEL_RULES) {
    let label = GmailApp.getUserLabelByName(rule.name);
    if (!label) {
      if (!DRY_RUN) {
        label = GmailApp.createLabel(rule.name);
        Logger.log(`[getOrCreateLabels] Created label: ${rule.name}`);
      } else {
        Logger.log(`[DRY_RUN] Would create label: ${rule.name}`);
        // In DRY_RUN, create a mock label object for logging consistency
        label = {
          getName: () => rule.name,
          addToThread: () => {}
        };
      }
    }
    cache[rule.name] = label;
  }
  return cache;
}

/**
 * Checks if thread already has any organizer label.
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 * @param {Object<string, GoogleAppsScript.Gmail.GmailLabel>} labelCache
 * @return {boolean}
 */
function hasAnyOrganizerLabel(thread, labelCache) {
  const labels = thread.getLabels();
  for (const label of labels) {
    if (labelCache[label.getName()]) {
      return true;
    }
  }
  return false;
}

/**
 * Applies labels to a thread (logs only in DRY_RUN mode).
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 * @param {string[]} labelNames
 * @param {Object<string, GoogleAppsScript.Gmail.GmailLabel>} labelCache
 */
function applyLabels(thread, labelNames, labelCache) {
  for (const name of labelNames) {
    const label = labelCache[name];
    if (label) {
      if (!DRY_RUN) {
        thread.addLabel(label);
        Logger.log(`[applyLabels] Added "${name}" to thread ${thread.getId()}`);
      } else {
        Logger.log(`[DRY_RUN] Would add "${name}" to thread ${thread.getId()}`);
      }
    }
  }
}

/**
 * Determines if a thread should be auto-archived.
 * Only archives read, non-starred, non-important threads in allowed labels.
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 * @param {string[]} appliedLabels
 * @return {boolean}
 */
function shouldAutoArchive(thread, appliedLabels) {
  // Must be read, not starred, not important
  if (thread.isUnread() || thread.isStarred() || isImportant(thread)) {
    return false;
  }

  // Check if any applied label has neverArchive = true
  for (const labelName of appliedLabels) {
    const rule = LABEL_RULES.find(r => r.name === labelName);
    if (rule && rule.neverArchive) {
      return false;
    }
  }

  // Only allow specific labels for auto-archive
  const allowedLabels = ['Ops/Scheduling', 'Ops/Training-Budget'];
  return appliedLabels.some(name => allowedLabels.includes(name));
}

/**
 * Checks if thread is marked Important (Gmail's yellow marker).
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 * @return {boolean}
 */
function isImportant(thread) {
  // GmailApp doesn't expose "Important" directly; check via system label.
  // Gmail's internal Important label name is '^i' (sometimes 'Important').
  const labels = thread.getLabels();
  return labels.some(l => l.getName() === '^i' || l.getName() === 'Important');
}

/**
 * Archives a thread (removes from Inbox, logs only in DRY_RUN mode).
 * NEVER calls moveToTrash() or deleteMessage().
 * @param {GoogleAppsScript.Gmail.GmailThread} thread
 */
function archiveThread(thread) {
  if (!DRY_RUN) {
    thread.moveToArchive();
    Logger.log(`[archiveThread] Archived thread ${thread.getId()}`);
  } else {
    Logger.log(`[DRY_RUN] Would archive thread ${thread.getId()}`);
  }
}

/* ──────────────────────────────────────────────────────────────
   UTILITY / TEST FUNCTIONS
   ────────────────────────────────────────────────────────────── */

/**
 * Dry-run test on a specific thread ID (for manual verification).
 * @param {string} threadId
 */
function testThread(threadId) {
  let thread;
  try {
    thread = GmailApp.getThreadById(threadId);
  } catch (e) {
    Logger.log(`[testThread] Thread not found or error: ${threadId} — ${e.message}`);
    return;
  }
  Logger.log(`[testThread] Subject: ${thread.getFirstMessageSubject()}`);
  const labels = matchLabels(thread);
  Logger.log(`[testThread] Matched labels: ${labels.join(', ') || '(none)'}`);
  Logger.log(`[testThread] Should archive: ${shouldAutoArchive(thread, labels)}`);
}

/**
 * Lists all user labels for debugging.
 */
function listLabels() {
  const labels = GmailApp.getUserLabels();
  Logger.log(`[listLabels] ${labels.length} labels:`);
  for (const label of labels) {
    Logger.log(`  - ${label.getName()}`);
  }
}

/**
 * Validates regex patterns for edge cases (run manually).
 */
function validatePatterns() {
  const testCases = [
    // VL edge cases
    { text: 'VL approved', shouldMatch: true },
    { text: 'VLA', shouldMatch: false }, // \bVL\b shouldn't match VLA
    { text: 'myVL', shouldMatch: false }, // word boundary
    // PIP edge cases
    { text: 'PIP plan', shouldMatch: true },
    { text: 'pipeline', shouldMatch: false }, // \bPIP\b shouldn't match pipeline
    { text: 'PIPing', shouldMatch: false },
    // batch edge cases
    { text: 'Batch 26', shouldMatch: true },
    { text: 'Batch29', shouldMatch: true },
    { text: 'batch 30', shouldMatch: true }, // future-proofed
    { text: 'rebatch', shouldMatch: false }, // word boundary
  ];

  for (const tc of testCases) {
    const vlMatch = /\bVL\b/i.test(tc.text);
    const pipMatch = /\bPIP\b/i.test(tc.text);
    const batchMatch = /\bbatch\s*\d+(?=\s|$|[.,;:!?)])/i.test(tc.text);
    Logger.log(`[validate] "${tc.text}" → VL:${vlMatch} PIP:${pipMatch} batch:${batchMatch}`);
  }
}