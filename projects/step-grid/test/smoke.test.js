const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const port = 18743;
let child;
async function waitForServer() {
  for (let i=0;i<40;i++) {
    try { const r=await fetch('http://127.0.0.1:'+port+'/health'); if(r.ok)return; } catch {}
    await new Promise(resolve=>setTimeout(resolve,150));
  }
  throw new Error('Server did not start');
}
test.before(async()=>{child=spawn(process.execPath,['server.js'],{cwd:process.cwd(),env:{...process.env,PORT:String(port),DEVICE_TOKEN:''},stdio:'ignore'});await waitForServer();});
test.after(()=>{if(child&&!child.killed)child.kill('SIGTERM');});
test('health endpoint',async()=>{const r=await fetch('http://127.0.0.1:'+port+'/health');assert.equal(r.status,200);assert.equal((await r.json()).ok,true);});
test('demo step increments count and estimated energy',async()=>{const r=await fetch('http://127.0.0.1:'+port+'/api/demo/step',{method:'POST'});const d=await r.json();assert.equal(r.status,200);assert.equal(d.source,'DEMO');assert.equal(d.steps,1);assert.equal(d.storedEnergyJ,0.02);});
test('hardware endpoint stays disabled without a server token',async()=>{const r=await fetch('http://127.0.0.1:'+port+'/api/telemetry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({stepCount:2,capacitorVoltageV:1.1})});assert.equal(r.status,503);});
