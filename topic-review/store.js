/* Everything the two pages share: the saved records, the words for each status,
   and the two writes the review screen makes (decide, reopen).
   Saving is in this browser only. To connect a real database, replace load/save. */
(function () {
  'use strict';

  const KEY = 'kr-topic-review-v1';
  const clone = (value) => JSON.parse(JSON.stringify(value));

  const SERVICE_LINES = {
    tax: 'Tax',
    assurance: 'Assurance',
    'risk-advisory': 'Risk Advisory',
    'business-consulting': 'Business Consulting',
  };

  const REJECT_REASONS = {
    not_relevant: 'Our clients don’t ask about this',
    already_covered: 'We already cover it',
    wrong_timing: 'Wrong time for it',
    too_risky: 'Too risky to publish',
    other: 'Something else',
  };

  // What the SLM reads for each status.
  const STATUS_TEXT = {
    suggested: 'Waiting for your review',
    rejected: 'Rejected',
    approved: 'Approved, waiting for a brief',
    briefed: 'Brief ready, writing is next',
    drafted: 'Draft written, being checked',
    ready_for_sign_off: 'Draft ready for sign-off',
    signed_off: 'Signed off, publishing is next',
    published: 'Published',
  };

  let memory = null; // used when the browser blocks saving

  function load() {
    if (memory) return memory;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Array.isArray(saved.records)) memory = saved;
    } catch { /* blocked or unreadable: start from the sample */ }
    memory = memory || { records: clone(window.SAMPLE_TOPICS), angleDrafts: {}, viewer: 'tax' };
    return memory;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* keep going in memory */ }
  }

  function reset() {
    const viewer = load().viewer;
    memory = { records: clone(window.SAMPLE_TOPICS), angleDrafts: {}, viewer };
    save();
  }

  const find = (id) => load().records.find((record) => record.id === id);

  function move(record, status, by, note) {
    const at = new Date().toISOString();
    const entry = { at, by, from: record.status, to: status };
    if (note) entry.note = note;
    record.history.push(entry);
    record.status = status;
    record.updatedAt = at;
    return at;
  }

  /* decision: 'approved' or 'rejected'. Returns a function that undoes it. */
  function decide(id, decision, reviewer, { angle, reason, note } = {}) {
    const record = find(id);
    const before = clone(record);
    const draftBefore = memory.angleDrafts[id];
    const review = { decision, reviewer, decidedAt: move(record, decision, reviewer.name) };
    if (angle) review.angle = angle;
    if (reason) review.reason = reason;
    if (note) review.note = note;
    record.review = review;
    delete memory.angleDrafts[id];
    save();
    return () => {
      memory.records[memory.records.findIndex((r) => r.id === id)] = before;
      if (draftBefore) memory.angleDrafts[id] = draftBefore;
      save();
    };
  }

  /* Allowed only before a brief exists; the caller checks canReopen first. */
  function reopen(id, reviewer) {
    const record = find(id);
    const angle = record.review && record.review.angle;
    if (angle) memory.angleDrafts[id] = angle;
    delete record.review;
    move(record, 'suggested', reviewer.name, 'Moved back to review');
    save();
  }

  const canReopen = (record) => record.status === 'approved' || record.status === 'rejected';

  function setAngleDraft(id, text) {
    if (text.trim()) load().angleDrafts[id] = text;
    else delete load().angleDrafts[id];
    save();
  }

  function setViewer(serviceLine) { load().viewer = serviceLine; save(); }

  // Date-only values are calendar days, so they must not shift with the time zone.
  function formatDate(value) {
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
    return new Date(value).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', ...(dateOnly ? { timeZone: 'UTC' } : {}),
    });
  }

  /* Builds an element. Text always goes in as text, never as HTML. */
  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(props || {})) {
      if (value === undefined || value === null || value === false) continue;
      if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
      else node.setAttribute(name, value === true ? '' : value);
    }
    node.append(...children.flat(Infinity).filter((child) => child !== undefined && child !== null && child !== false));
    return node;
  }

  window.TopicStore = {
    SERVICE_LINES, REJECT_REASONS, STATUS_TEXT,
    load, reset, find, decide, reopen, canReopen, setAngleDraft, setViewer, formatDate, el,
  };
})();
