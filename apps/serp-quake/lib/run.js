// Drives sweeps: the live scan and the simulation share this so the simulated
// seismogram is produced by exactly the code that measures the real one.

'use strict';

const seismo = require('./seismo');
const sim = require('./simulate');

// One station, through the primary, falling back to the secondary when the
// primary cannot answer. Without this a dead primary took the whole sweep
// down even with a healthy second provider configured: in November 2026
// Serper ran out of credits and every station errored on it, so the scan
// recorded nothing for weeks rather than reading through SerpApi. The error
// kept is the primary's, because that is the one that needs putting right.
async function readStation(st, primary, secondary) {
  try {
    return await primary.read(st);
  } catch (e) {
    if (!secondary) return { error: e.message };
    try {
      return await secondary.read(st);
    } catch {
      return { error: e.message };
    }
  }
}

async function liveSweep(state, stations, providers, t, opts = {}) {
  const [primary, secondary] = providers;
  const byId = Object.fromEntries(stations.map((s) => [s.id, s]));
  const readings = {};
  const queue = stations.slice();
  const concurrency = opts.concurrency || 4;
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (queue.length) {
      const st = queue.shift();
      readings[st.id] = await readStation(st, primary, secondary);
    }
  }));
  const refetch = opts.noRefetch ? null : (id) => (secondary || primary).read(byId[id]);
  return seismo.processSweep(state, stations, readings, t, { refetch });
}

async function simulate(stations, scenario = sim.DEFAULT_SCENARIO, seed = 42) {
  const state = seismo.emptyState();
  const world = sim.createWorld(stations, scenario, seed);
  const t0 = Date.parse(scenario.start);
  const steps = Math.round((scenario.days * 24) / scenario.cadenceHours);
  for (let i = 0; i <= steps; i++) {
    const day = (i * scenario.cadenceHours) / 24;
    const { readings, refetch } = sim.step(world, day);
    await seismo.processSweep(state, stations, readings, new Date(t0 + day * 864e5).toISOString(), { refetch });
  }
  if (state.event) state.events.push({ ...state.event, end: null, ongoing: true });
  return { state, confirmed: sim.confirmedFor(scenario) };
}

module.exports = { liveSweep, simulate };
