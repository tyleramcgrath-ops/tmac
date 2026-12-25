<script>
/* Live-site front door: sign in or continue as guest. Only on the Vercel site. */
(function () {
  if (!window.__KR_LIVE) return;
  var gate = document.getElementById('gate'); if (!gate) return;
  var GK = 'kr-builder-guest';
  function acct(label, btn, fn) {
    var top = document.querySelector('header.top'); if (!top) return;
    var old = document.getElementById('acct'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'acct'; d.className = 'acct';
    var t = document.createElement('span'); t.className = 'tag'; t.textContent = label; d.appendChild(t);
    var b = document.createElement('button'); b.type = 'button'; b.textContent = btn; b.onclick = fn; d.appendChild(b);
    var av = top.querySelector('.avatar'); top.insertBefore(d, av || null);
  }
  function show() { gate.hidden = false; document.documentElement.style.overflow = 'hidden'; setTimeout(function () { var e = document.getElementById('gEmail'); if (e) e.focus(); }, 50); }
  function hide() { gate.hidden = true; document.documentElement.style.overflow = ''; }
  function asUser(u) { window.__KR_GUEST = false; hide(); acct(String(u).split('@')[0], 'Sign out', function () { fetch('/api/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"action":"logout"}' }).then(function () { try { sessionStorage.removeItem(GK); } catch (e) {} location.reload(); }); }); }
  function asGuest(gated) { window.__KR_GUEST = !!gated; hide(); acct('Guest view', 'Sign in', function () { try { sessionStorage.removeItem(GK); } catch (e) {} show(); }); }
  document.getElementById('gEye').onclick = function () { var p = document.getElementById('gPass'); var on = p.type === 'password'; p.type = on ? 'text' : 'password'; this.setAttribute('aria-label', on ? 'Hide password' : 'Show password'); };
  var gated = true;
  document.getElementById('gGuest').onclick = function () { try { sessionStorage.setItem(GK, '1'); } catch (e) {} asGuest(gated); };
  document.getElementById('gateForm').addEventListener('submit', function (ev) {
    ev.preventDefault(); var msg = document.getElementById('gMsg'), btn = document.getElementById('gSubmit');
    var email = document.getElementById('gEmail').value.trim(), pass = document.getElementById('gPass').value;
    if (!email || !pass) { msg.textContent = 'Enter your work email and password.'; return; }
    btn.disabled = true; msg.textContent = '';
    fetch('/api/session', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: email, password: pass }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || ('Sign-in failed (' + r.status + ')')); return j; }); })
      .then(function (j) { try { sessionStorage.removeItem(GK); } catch (e) {} document.getElementById('gPass').value = ''; asUser(j.user || email); })
      .catch(function (e) { msg.textContent = e.message; })
      .then(function () { btn.disabled = false; });
  });
  show();
  fetch('/api/session', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (s) {
    gated = !!s.gate;
    if (s.user) return asUser(s.user);
    var g = false; try { g = sessionStorage.getItem(GK) === '1'; } catch (e) {}
    if (g) asGuest(gated);
  }).catch(function () {});
})();
</script>
