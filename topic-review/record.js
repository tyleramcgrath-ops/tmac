/* The record viewer: shows every field of one topic, who writes it, and what is still empty. */
(function () {
  'use strict';

  const S = window.TopicStore;
  const { el, formatDate } = S;
  const $ = (id) => document.getElementById(id);

  const PATH = [
    ['suggested', 'Suggested', 'Monitoring tool or site check'],
    ['approved', 'Approved', 'SLM, first touch'],
    ['briefed', 'Brief ready', 'Content builder'],
    ['drafted', 'Draft written', 'Content builder'],
    ['ready_for_sign_off', 'Ready for sign-off', 'Content builder'],
    ['signed_off', 'Signed off', 'SLM, second touch'],
    ['published', 'Published', 'Marketing'],
  ];

  const isDate = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}(T|$)/.test(value);

  function show(value) {
    if (Array.isArray(value)) {
      return value.length ? el('ul', null, value.map((item) => el('li', null, show(item)))) : 'None';
    }
    if (value && typeof value === 'object') {
      return Object.entries(value).map(([key, item]) => {
        const text = item && typeof item === 'object' ? JSON.stringify(item) : isDate(item) ? formatDate(item) : item;
        return `${key}: ${text}`;
      }).join('; ');
    }
    if (isDate(value)) return formatDate(value);
    return String(value);
  }

  const signalLine = (s) => `${s.publisher || 'Our site check'}, ${formatDate(s.date)}: “${s.title}” ${s.takeaway}`;
  const historyLine = (h) => `${formatDate(h.at)}: ${h.from ? `${h.from} to ${h.to}` : h.to}, by ${h.by}${h.note ? `. ${h.note}` : ''}`;

  // Checks are nested two levels deep; list them beside the draft fields so they read as rows.
  const draftFields = ({ checks, ...draft }) => (checks
    ? { ...draft, ...Object.fromEntries(Object.entries(checks).map(([key, value]) => [`checks.${key}`, value])) }
    : draft);

  function section(title, owner, fields, emptyText) {
    const rows = fields && Object.entries(fields).filter(([, value]) => value !== undefined);
    return el('section', { class: 'rec' },
      el('div', { class: 'rec-head' }, el('h2', null, title), el('span', null, `Written by ${owner}`)),
      rows
        ? el('dl', null, rows.map(([key, value]) => [el('dt', null, key), el('dd', null, show(value))]))
        : el('p', { class: 'unset' }, emptyText));
  }

  function render() {
    const records = S.load().records;
    const record = S.find(decodeURIComponent(location.hash.slice(1)))
      || records.find((r) => r.status === 'published') || records[0];
    $('topic').value = record.id;

    const at = PATH.findIndex(([status]) => status === record.status);
    const path = record.status === 'rejected'
      ? [PATH[0], ['rejected', 'Rejected', 'SLM, with a reason']]
      : PATH;
    const now = record.status === 'rejected' ? 1 : at;
    $('path').replaceChildren(...path.map(([, name, who], index) =>
      el('li', { class: index < now ? 'past' : index === now ? 'now' : null, 'aria-current': index === now ? 'step' : null },
        el('b', null, name), el('span', null, who))));

    const { id, serviceLine, title, whyNow, audience, searchPhrase, status, createdAt, updatedAt, externalIds } = record;
    const stopped = record.status === 'rejected' ? 'Empty. This topic was rejected.' : null;
    $('record').replaceChildren(
      el('div', { class: 'category' }, S.SERVICE_LINES[serviceLine]),
      el('h1', null, title),
      section('Topic', 'the hub', { id, status, serviceLine, whyNow, audience, searchPhrase, createdAt, updatedAt, externalIds }),
      section('Source and signals', 'whichever tool found it', { ...record.source, signals: record.signals.map(signalLine) }),
      section('Coverage', 'the monitoring tool', record.coverage),
      section('Review', 'the SLM', record.review, 'Empty until the SLM decides.'),
      section('Brief', 'the content builder', record.brief, stopped || 'Empty until the topic is approved and briefed.'),
      section('Draft and checks', 'the content builder', record.draft && draftFields(record.draft), stopped || 'Empty until a draft is written from the brief.'),
      section('Sign-off', 'the SLM, plus risk review if flagged', record.signOff, stopped || 'Empty until the SLM reads the draft.'),
      section('Publication', 'marketing', record.publication, stopped || 'Empty until the page is live.'),
      section('History', 'every tool, one line per change', { history: record.history.map(historyLine) }),
      el('details', null, el('summary', null, 'See the raw record (JSON)'),
        el('pre', { tabindex: '0' }, JSON.stringify(record, null, 2))));
  }

  $('topic').append(...Object.entries(S.SERVICE_LINES).map(([line, name]) =>
    el('optgroup', { label: name }, S.load().records.filter((r) => r.serviceLine === line).map((r) =>
      el('option', { value: r.id }, `${r.title} (${r.status.replaceAll('_', ' ')})`)))));
  $('topic').addEventListener('change', (event) => { location.hash = event.target.value; });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
})();
