'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const PORT = Number(process.env.PORT || 10000);
const CAPACITOR_F = Number(process.env.CAPACITOR_F || 1);
const STEP_MJ = Number(process.env.DEMO_STEP_ENERGY_MJ || 20);
const TOKEN = process.env.DEVICE_TOKEN || '';
const PUBLIC = path.join(__dirname, 'public');
const state = { source: 'WAITING', steps: 0, voltage: 0, energy: 0, updatedAt: null, history: [] };

function snapshot() {
  return { source: state.source, steps: state.steps, capacitorVoltageV: Number(state.voltage.toFixed(3)),
    storedEnergyJ: Number(state.energy.toFixed(5)), storedEnergyWh: Number((state.energy / 3600).toFixed(8)),
    updatedAt: state.updatedAt, capacitorF: CAPACITOR_F, demoStepEnergyJ: STEP_MJ / 1000, history: state.history.slice(-120) };
}
function record(source) {
  state.updatedAt = new Date().toISOString();
  state.history.push({ t: state.updatedAt, steps: state.steps, voltage: Number(state.voltage.toFixed(3)), energy: Number(state.energy.toFixed(5)), source });
  if (state.history.length > 120) state.history.shift();
}
function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(value));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => { raw += chunk; if (raw.length > 8192) reject(new Error('Payload too large')); });
    req.on('end', () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch { reject(new Error('Invalid JSON')); } });
    req.on('error', reject);
  });
}
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8' };

const app = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/health') return json(res, 200, { ok: true, service: 'step-grid-footstep-energy-iot' });
  if (req.method === 'GET' && url.pathname === '/api/state') return json(res, 200, snapshot());
  if (req.method === 'POST' && url.pathname === '/api/demo/step') {
    state.source = 'DEMO'; state.steps += 1; state.energy += STEP_MJ / 1000;
    state.voltage = Math.sqrt((2 * state.energy) / CAPACITOR_F); record('DEMO');
    return json(res, 200, snapshot());
  }
  if (req.method === 'POST' && url.pathname === '/api/demo/reset') {
    state.source = 'DEMO'; state.steps = 0; state.voltage = 0; state.energy = 0; state.history = []; record('DEMO');
    return json(res, 200, snapshot());
  }
  if (req.method === 'POST' && url.pathname === '/api/telemetry') {
    if (!TOKEN) return json(res, 503, { error: 'Hardware ingestion is disabled until DEVICE_TOKEN is configured on the host.' });
    const supplied = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (supplied !== TOKEN) return json(res, 401, { error: 'Invalid device token.' });
    let body;
    try { body = await readBody(req); } catch (e) { return json(res, 400, { error: e.message }); }
    const steps = Number(body.stepCount), voltage = Number(body.capacitorVoltageV);
    if (!Number.isInteger(steps) || steps < 0 || !Number.isFinite(voltage) || voltage < 0 || voltage > 5.5)
      return json(res, 400, { error: 'Expected stepCount >= 0 and capacitorVoltageV between 0 and 5.5.' });
    state.source = 'HARDWARE'; state.steps = steps; state.voltage = voltage;
    state.energy = 0.5 * CAPACITOR_F * voltage * voltage; record('HARDWARE');
    return json(res, 200, snapshot());
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not allowed.' });
  let requested;
  try { requested = decodeURIComponent(url.pathname); } catch { return json(res, 400, { error: 'Bad path.' }); }
  const relative = requested === '/' ? '/index.html' : requested;
  const file = path.resolve(PUBLIC, '.' + relative);
  if (!file.startsWith(PUBLIC + path.sep)) return json(res, 403, { error: 'Forbidden.' });
  fs.readFile(file, (err, data) => {
    if (err) return json(res, 404, { error: 'Not found.' });
    res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': path.basename(file) === 'index.html' ? 'no-cache' : 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? '' : data);
  });
});
app.listen(PORT, '0.0.0.0', () => console.log('STEP / GRID listening on ' + PORT));
process.on('SIGTERM', () => app.close(() => process.exit(0)));
