// Who may see the full seismograph. One rule, in one place, so the API and the
// account summary the front end draws from can never disagree.
//
// SERP Quake is free: every signed-in account gets the full dashboard, forever.
// No trial clock, no paid plan. Signed-out visitors get the public pulse only.

function access(user) {
  if (!user) return { level: 'none', full: false };
  return { level: 'member', full: true };
}

module.exports = { access };
