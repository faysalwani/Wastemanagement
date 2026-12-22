#!/usr/bin/env node
/**
 * Opt-In Local ESP32 Smart-Bin Telemetry Simulator (QA / Pre-Hardware Testing Only)
 * ---------------------------------------------------------------------------------
 * NEVER auto-mounted or enabled in production builds.
 * Requires a real provisioned SmartBin ID and its X-Device-Token generated from Admin Hub.
 *
 * Usage:
 *   npm run simulate:esp32 -- --bin BIN_SRG_01 --token <YOUR_DEVICE_TOKEN>
 *   node scripts/simulate-esp32.js --bin BIN_SRG_01 --token <TOKEN> --url http://127.0.0.1:5000 --count 5 --interval 3000
 */

const http = require('http');
const https = require('https');
const { URL } = require('url');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args[key] = next;
        i++;
      } else {
        args[key] = true;
      }
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const binId = args.bin || process.env.SIM_BIN_ID;
const token = args.token || process.env.SIM_DEVICE_TOKEN;
const baseUrl = (args.url || process.env.SIM_API_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');
const count = Math.max(1, parseInt(args.count, 10) || 10);
const intervalMs = Math.max(500, parseInt(args.interval, 10) || 3000);
const depthCm = parseFloat(args.depth) || 100;

if (!binId || !token) {
  console.error('Usage: node scripts/simulate-esp32.js --bin <BIN_ID> --token <DEVICE_TOKEN> [--url http://127.0.0.1:5000] [--count 10] [--interval 3000]');
  console.error('Provision a real Smart Bin in Admin Hub to obtain its one-time device token.');
  process.exit(1);
}

const targetUrl = new URL(`${baseUrl}/api/v1/iot/telemetry`);
const transport = targetUrl.protocol === 'https:' ? https : http;

let currentFill = 25;
let sent = 0;

function sendPacket() {
  sent += 1;
  currentFill = Math.min(98, currentFill + Math.round(Math.random() * 8));
  const rawDistanceCm = Number((depthCm * (1 - currentFill / 100)).toFixed(1));
  const weightKg = Number((currentFill * 0.42).toFixed(2));
  const temperatureC = Number((18 + Math.random() * 8).toFixed(1));
  const gasPpm = Math.round(80 + currentFill * 2.1 + Math.random() * 20);
  const batteryPercent = Math.max(10, 100 - sent);

  const payload = JSON.stringify({
    binId,
    rawDistanceCm,
    weightKg,
    temperatureC,
    gasPpm,
    batteryPercent,
    timestamp: new Date().toISOString(),
  });

  const req = transport.request(
    {
      hostname: targetUrl.hostname,
      port: targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80),
      path: targetUrl.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'X-Device-Token': token,
      },
    },
    (res) => {
      let body = '';
      res.on('data', (chunk) => (body += chunk));
      res.on('end', () => {
        console.log(`[#${sent}/${count}] HTTP ${res.statusCode} -> fill≈${currentFill}% dist=${rawDistanceCm}cm weight=${weightKg}kg gas=${gasPpm}ppm | ${body}`);
        if (sent >= count) {
          console.log('[Simulator] Completed requested packet sequence.');
          process.exit(0);
        }
      });
    }
  );

  req.on('error', (err) => {
    console.error(`[#${sent}/${count}] Request error: ${err.message}`);
    if (sent >= count) process.exit(1);
  });

  req.write(payload);
  req.end();
}

console.log(`=== Opt-In ESP32 Telemetry Simulator ===`);
console.log(`Target:   ${targetUrl.href}`);
console.log(`Bin ID:   ${binId}`);
console.log(`Packets:  ${count} (every ${intervalMs}ms)`);
console.log(`========================================`);

sendPacket();
if (count > 1) {
  setInterval(() => {
    if (sent < count) sendPacket();
  }, intervalMs);
}
