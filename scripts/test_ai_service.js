/**
 * Test AI Service Health & Connectivity
 */
const http = require('http');

const options = {
  hostname: '127.0.0.1',
  port: 8000,
  path: '/health',
  method: 'GET',
  timeout: 3000,
};

console.log('[Test AI] Pinging http://127.0.0.1:8000/health ...');

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => (body += chunk));
  res.on('end', () => {
    try {
      const data = JSON.parse(body);
      console.log('✅ AI Service Health Response:', JSON.stringify(data, null, 2));
      process.exit(0);
    } catch {
      console.log('Response:', body);
      process.exit(0);
    }
  });
});

req.on('error', (err) => {
  console.error('✗ Could not reach AI service at 127.0.0.1:8000:', err.message);
  console.error('Make sure the AI service is running via "npm run dev:ai"');
  process.exit(1);
});

req.end();
