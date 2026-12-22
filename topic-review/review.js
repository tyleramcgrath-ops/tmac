/* The "Topics for review" screen. */
(function () {
  'use strict';

  const S = window.TopicStore;
  const { el, formatDate } = S;
  const $ = (id) => document.getElementById(id);

  const FILTERS = {
    review: { label: 'To review', test: (r) => r.status === 'suggested' },
    approved: { label: 'Approved', test: (r) => r.status !== 'suggested' && r.status !== 'rejected' },
    rejected: { label: 'Rejected', test: (r) => r.status === 'rejected' },
  };

  let filter = 'review';
  let lastDecision = null; // { text, undo, id }

  const viewer = () => S.load().viewer;
  const reviewer = () => ({ id: `slm-${viewer()}`, name: `Sample SLM, ${S.SERVICE_LINES[viewer()]}` });
  const mine = () => S.load().records.filter((r) => r.serviceLine === viewer());
  const shown = () => mine().filter(FILTERS[filter].test);
  const hashId = () => decodeURIComponent(location.hash.slice(1));
  const filterFor = (record) => Object.keys(FILTERS).find((key) => FILTERS[key].test(record));

  /* On a phone an empty hash means "show the list". On a wide screen the first
     topic is open beside the list, so there is always something to act on. */
  function selected() {
    return mine().find((r) => r.id === hashId()) || shown()[0];
  }

  function go(id) {
    if (hashId() === (id || '')) render();
    else location.hash = id || '';
  }

  // ── List ──────────────────────────────────────────────────────────────

  function sourceLine(record) {
    const posts = record.signals.filter((s) => s.kind === 'competitor_post').length;
    if (record.source.type === 'site_gap') return 'Missing from our site';
    if (record.source.type === 'page_refresh') return 'Our page needs a refresh';
    return posts === 1 ? '1 competitor post' : `${posts} competitor posts`;
  }

  function listNote(record) {
    if (record.status === 'suggested') {
      return S.load().angleDrafts[record.id] ? `${sourceLine(record)}, angle started` : sourceLine(record);
    }
    if (record.status === 'rejected') return S.REJECT_REASONS[record.review.reason];
    return S.STATUS_TEXT[record.status];
  }

  function renderList(current) {
    $('lineName').textContent = S.SERVICE_LINES[viewer()];
    $('filters').replaceChildren(...Object.entries(FILTERS).map(([key, { label, test }]) =>
      el('button', {
        type: 'button', 'aria-pressed': String(key === filter), 'data-filter': key,
        onclick: () => {
          filter = key;
          lastDecision = null;
          go('');
          document.querySelector(`[data-filter=${key}]`).focus();
        },
      }, `${label} (${mine().filter(test).length})`)));

    const items = shown();
    const none = { review: 'Nothing is waiting for you.', approved: 'No approved topics yet.', rejected: 'No rejected topics.' };
    $('list').replaceChildren(...(items.length
      ? items.map((record) => el('a', {
        class: 'queue-item', href: `#${record.id}`,
        'aria-current': current && current.id === record.id ? 'true' : null,
        onclick: () => { lastDecision = null; if (hashId() === record.id) render(); },
      }, record.title, el('small', null, listNote(record))))
      : [el('p', { class: 'queue-none' }, none[filter])]));
  }

  // ── Topic ─────────────────────────────────────────────────────────────

  function signalItem(signal) {
    const link = el('a', { href: signal.url, target: '_blank', rel: 'noopener' }, signal.title);
    const from = signal.kind === 'site_finding' ? 'Our site check' : signal.publisher;
    return el('li', null,
      el('div', { class: 'from' }, `${from}, ${formatDate(signal.date)}`),
      link,
      el('p', null, signal.takeaway));
  }

  const ticks = (items, extra = '') =>
    el('ul', { class: `ticks ${extra}` }, items.map((text) => el('li', null, text)));

  function topicBody(record) {
    const { coverage } = record;
    return [
      el('div', { class: 'category' }, S.SERVICE_LINES[record.serviceLine]),
      el('h1', { tabindex: '-1', id: 'topicTitle' }, record.title),
      record.review && verdict(record),
      el('p', { class: 'why' }, record.whyNow),
      el('dl', { class: 'facts' },
        el('div', null, el('dt', null, 'Who would read it'), el('dd', null, record.audience)),
        el('div', null, el('dt', null, 'What they might search for'), el('dd', null, record.searchPhrase))),
      el('section', { class: 'block' },
        el('h2', null, 'Where this came from'),
        el('ul', { class: 'signals' }, record.signals.map(signalItem))),
      el('div', { class: 'two' },
        el('section', null, el('h2', null, 'What other firms cover'), ticks(coverage.covered)),
        el('section', null, el('h2', null, 'What they leave out'), ticks(coverage.missed, 'gap'))),
      el('section', { class: 'block' },
        el('h2', null, 'What we already have'),
        coverage.ourPages.length
          ? el('ul', { class: 'signals' }, coverage.ourPages.map((page) => el('li', null,
            el('a', { href: page.url, target: '_blank', rel: 'noopener' }, page.title),
            el('div', { class: 'from' }, `Published ${formatDate(page.publishedAt)}`))))
          : el('p', null, 'Nothing on our site covers this yet.')),
    ];
  }

  function verdict(record) {
    const { review } = record;
    const rejected = review.decision === 'rejected';
    return el('section', { class: 'verdict' },
      el('h2', null, S.STATUS_TEXT[record.status]),
      el('p', null, `${rejected ? 'Rejected' : 'Approved'} ${formatDate(review.decidedAt)}`
        + (rejected ? `. Reason: ${S.REJECT_REASONS[review.reason].toLowerCase()}.` : '.')),
      review.angle && el('blockquote', null, review.angle),
      review.note && el('blockquote', null, review.note),
      record.publication && el('p', null,
        el('a', { href: record.publication.url, target: '_blank', rel: 'noopener' }, 'Open the published page')),
      S.canReopen(record) && el('button', {
        type: 'button', class: 'btn',
        onclick: () => {
          S.reopen(record.id, reviewer());
          filter = 'review';
          lastDecision = null;
          go(record.id);
          focusTitle();
        },
      }, 'Move back to review'));
  }

  // ── Decision ──────────────────────────────────────────────────────────

  function finish(record, decision, details) {
    const undo = S.decide(record.id, decision, reviewer(), details);
    const verb = decision === 'approved' ? (details.angle ? 'Approved with your angle' : 'Approved') : 'Rejected';
    lastDecision = { text: `${verb}: ${record.title}`, undo, id: record.id };
    const next = shown()[0];
    go(next ? next.id : '');
    focusTitle();
  }

  function approveForm(record) {
    const draft = S.load().angleDrafts[record.id] || '';
    const approve = el('button', { type: 'submit', class: 'btn primary' });
    const label = (text) => { approve.textContent = text.trim() ? 'Approve with this angle' : 'Approve topic'; };
    const angle = el('textarea', {
      id: 'angle', rows: '1', maxlength: '1000', 'aria-describedby': 'angleHint',
      placeholder: 'Aim it at family-owned firms',
      oninput: () => {
        S.setAngleDraft(record.id, angle.value);
        label(angle.value);
        grow();
      },
    });
    const grow = () => { angle.style.height = 'auto'; angle.style.height = `${angle.scrollHeight + 2}px`; };
    angle.value = draft;
    label(draft);
    if (draft) requestAnimationFrame(grow);

    return el('form', {
      class: 'decide', 'aria-label': 'Your decision',
      onsubmit: (event) => { event.preventDefault(); finish(record, 'approved', { angle: angle.value.trim() }); },
    }, el('div', { class: 'decide-in' },
      el('label', { for: 'angle' }, 'Add your angle (optional)'),
      el('span', { class: 'hint', id: 'angleHint' }, ' What should this say that other firms don’t?'),
      angle,
      el('div', { class: 'actions' }, approve,
        el('button', {
          type: 'button', class: 'btn', id: 'rejectOpen',
          onclick: () => {
            const form = rejectForm(record);
            document.querySelector('.decide').replaceWith(form);
            form.scrollIntoView({ block: 'nearest' });
            form.querySelector('input').focus();
          },
        }, 'Reject'))));
  }

  function rejectForm(record) {
    const error = el('p', { class: 'error', role: 'alert', hidden: true });
    const note = el('textarea', { id: 'note', rows: '1', maxlength: '1000' });
    const fail = (text, field) => { error.textContent = text; error.hidden = false; field.focus(); };

    const form = el('form', {
      class: 'decide rejecting', novalidate: true, 'aria-label': 'Reject this topic',
      onsubmit: (event) => {
        event.preventDefault();
        const reason = new FormData(form).get('reason');
        const text = note.value.trim();
        if (!reason) return fail('Choose a reason so marketing knows what to suggest next.', form.querySelector('input'));
        if (reason === 'other' && !text) return fail('Add a short note to explain the reason.', note);
        finish(record, 'rejected', { reason, note: text });
      },
    }, el('div', { class: 'decide-in' },
      el('fieldset', null,
        el('legend', null, 'Why reject this topic?'),
        el('div', { class: 'reasons' }, Object.entries(S.REJECT_REASONS).map(([value, text]) =>
          el('label', null, el('input', { type: 'radio', name: 'reason', value, onchange: () => { error.hidden = true; } }), text)))),
      el('label', { for: 'note' }, 'Note for marketing'),
      el('span', { class: 'hint' }, ' Optional unless you chose “Something else”'),
      note, error,
      el('div', { class: 'actions' },
        el('button', { type: 'submit', class: 'btn primary' }, 'Reject topic'),
        el('button', {
          type: 'button', class: 'btn',
          onclick: () => { form.replaceWith(approveForm(record)); $('rejectOpen').focus(); },
        }, 'Cancel'))));
    return form;
  }

  // ── Page ──────────────────────────────────────────────────────────────

  const backButton = () => el('button', {
    type: 'button', class: 'link-btn back', onclick: () => { lastDecision = null; go(''); },
  }, 'Back to all topics');

  function emptyPane() {
    const line = S.SERVICE_LINES[viewer()];
    const copy = {
      review: [`You’re all caught up on ${line} topics`, 'New suggestions show here when marketing adds them. Topics you approved are under Approved, with where each one stands.'],
      approved: ['No approved topics yet', 'Topics you approve show here, with where each one stands.'],
      rejected: ['No rejected topics', 'Topics you reject show here with your reason, and you can move them back to review.'],
    }[filter];
    return el('div', { class: 'empty' }, backButton(),
      el('h1', { tabindex: '-1', id: 'topicTitle' }, copy[0]), el('p', null, copy[1]));
  }

  function doneNote() {
    return el('div', { class: 'done-note', role: 'status' },
      el('span', null, lastDecision.text),
      el('button', {
        type: 'button', class: 'link-btn',
        onclick: () => {
          const { undo, id } = lastDecision;
          undo();
          lastDecision = null;
          filter = 'review';
          go(id);
          focusTitle();
        },
      }, 'Undo'));
  }

  function focusTitle() {
    // hashchange renders on the next task, so wait for it before moving focus.
    setTimeout(() => {
      window.scrollTo(0, 0);
      const title = $('topicTitle');
      if (title) title.focus({ preventScroll: true });
    }, 0);
  }

  function render() {
    const record = selected();
    if (record && hashId() === record.id) filter = filterFor(record);
    renderList(record);
    // On a phone, deciding the last topic shows the finished message instead of an empty list.
    const showTopic = record ? hashId() === record.id : Boolean(lastDecision);
    document.body.dataset.view = showTopic ? 'topic' : 'list';
    $('recordLink').href = record ? `record.html#${record.id}` : 'record.html';
    $('pane').replaceChildren(...[
      lastDecision && doneNote(),
      record ? el('div', { class: 'pane-body' }, backButton(), topicBody(record)) : emptyPane(),
      record && record.status === 'suggested' && approveForm(record),
    ].filter(Boolean));
  }

  $('viewer').append(...Object.entries(S.SERVICE_LINES).map(([value, name]) =>
    el('option', { value }, `${name} SLM`)));

  // A link from the record page may point at another service line's topic.
  const linked = S.find(hashId());
  if (linked) S.setViewer(linked.serviceLine);
  $('viewer').value = viewer();

  $('viewer').addEventListener('change', (event) => {
    S.setViewer(event.target.value);
    filter = 'review';
    lastDecision = null;
    go('');
  });
  $('reset').addEventListener('click', () => {
    S.reset();
    filter = 'review';
    lastDecision = null;
    go('');
  });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  render();
})();
