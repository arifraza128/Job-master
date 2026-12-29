import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const frontendDir = path.resolve(import.meta.dirname, '..');
const read = (rel) => fs.readFileSync(path.join(frontendDir, rel), 'utf8');

test('Unified Portal Routing: App.tsx wires Admin, Student, JobGuard AI, and ATS Analyzer routes', () => {
  const appTsx = read('src/App.tsx');
  assert.ok(appTsx.includes('path="/dashboard"'));
  assert.ok(appTsx.includes('path="/admin"'));
  assert.ok(appTsx.includes('path="/job-scanner"'));
  assert.ok(appTsx.includes('path="/ats-analyzer"'));
  assert.ok(appTsx.includes('ProtectedRoute'));
});

test('Single-Origin API Config: no hardcoded localhost:5000 in frontend config/services', () => {
  const configApi = read('src/config/api.ts');
  const servicesApi = read('src/services/api.ts');
  assert.ok(configApi.includes("import.meta.env.VITE_API_URL || '/api'"));
  assert.ok(servicesApi.includes("import.meta.env.VITE_API_URL || '/api'"));
  assert.ok(!configApi.includes("BASE_URL: 'http://localhost:5000/api'"));
});

test('Admin & Student Navbars: Job Scanner is Admin-only, ATS Analyzer is in both (no legacy Render URLs)', () => {
  const adminNav = read('src/components/AdminNavbar.tsx');
  const studentNav = read('src/components/StudentNavbar.tsx');
  const sideMenu = read('src/components/SideMenu.tsx');

  assert.ok(adminNav.includes('to="/job-scanner"'));
  assert.ok(adminNav.includes('to="/ats-analyzer"'));
  assert.ok(!adminNav.includes('job-master-5xus.onrender.com'));

  assert.ok(!studentNav.includes('to="/job-scanner"'));
  assert.ok(studentNav.includes('to="/ats-analyzer"'));

  assert.ok(sideMenu.includes("navigate('/ats-analyzer')"));
  assert.ok(!sideMenu.includes("navigate('/job-scanner')"));
  assert.ok(!sideMenu.includes('job-master-1-08wg.onrender.com'));
});

test('Gen AI Integration: Chatbot and ATS Analyzer call Gemini API endpoints with v2_optimized prompt', () => {
  const chatbot = read('src/components/Chatbot.tsx');
  const ats = read('src/pages/AtsAnalyzer.tsx');
  assert.ok(chatbot.includes('/ai/chat'));
  assert.ok(chatbot.includes('v2_optimized'));
  assert.ok(ats.includes('/ai/optimize-bullets'));
  assert.ok(ats.includes('v2_optimized'));
});
