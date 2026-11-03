/**
 * AI Service Process Manager
 * Starts the FastAPI Python microservice with the 9-class MobileNetV3-Small PyTorch model.
 * Auto-detects virtualenv on Windows, Linux, and macOS.
 */

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const aiDir = path.join(rootDir, 'ai-service');
const modelPath = path.join(aiDir, 'models', 'waste_model.pt');

// Candidate python paths
const candidatePythons = [
  path.join(aiDir, 'venv', 'Scripts', 'python.exe'), // Windows ai-service venv
  path.join(aiDir, 'venv', 'bin', 'python'),         // Unix ai-service venv
  path.join(rootDir, '.venv', 'Scripts', 'python.exe'), // Windows root .venv
  path.join(rootDir, '.venv', 'bin', 'python'),         // Unix root .venv
  'python',
  'python3'
];

let pythonExec = null;
for (const cand of candidatePythons) {
  if (path.isAbsolute(cand)) {
    if (fs.existsSync(cand)) {
      pythonExec = cand;
      break;
    }
  } else {
    pythonExec = cand; // fallback to PATH
    break;
  }
}

console.log('[AI Service Manager] Starting FastAPI AI Inference Service...');
console.log(`[AI Service Manager] Working Directory: ${aiDir}`);
console.log(`[AI Service Manager] Python Executable: ${pythonExec}`);

if (!fs.existsSync(modelPath)) {
  console.warn(`[AI Service Manager] WARNING: Trained model not found at ${modelPath}`);
  console.warn('[AI Service Manager] The service will start in fallback/mock mode until the model artifact is present.');
} else {
  console.log(`[AI Service Manager] Model Artifact Verified: ${modelPath}`);
}

const child = spawn(
  pythonExec,
  ['-m', 'uvicorn', 'src.main:app', '--host', '127.0.0.1', '--port', '8000', '--log-level', 'info'],
  {
    cwd: aiDir,
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      PYTHONUNBUFFERED: '1',
      PYTHONPATH: aiDir,
    }
  }
);

child.on('error', (err) => {
  console.error('[AI Service Manager] Failed to start AI service:', err.message);
  console.error('[AI Service Manager] Please ensure Python virtual environment is installed:');
  console.error('  cd ai-service');
  console.error('  python -m venv venv');
  console.error('  venv\\Scripts\\pip install -r requirements.txt');
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    console.log(`[AI Service Manager] Service stopped by signal: ${signal}`);
  } else if (code !== 0) {
    console.error(`[AI Service Manager] Service exited with error code: ${code}`);
  } else {
    console.log('[AI Service Manager] Service exited cleanly.');
  }
});

// Graceful termination handling
const cleanup = () => {
  if (child && !child.killed) {
    if (process.platform === 'win32') {
      try {
        spawn('taskkill', ['/pid', child.pid, '/f', '/t']);
      } catch {
        child.kill('SIGINT');
      }
    } else {
      child.kill('SIGINT');
    }
  }
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
process.on('exit', cleanup);
