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

test('Sidebar Performance, Single-Instance, Layering & Accessibility checks', () => {
  const sideMenu = read('src/components/SideMenu.tsx');
  const sideMenuCtx = read('src/contexts/SideMenuContext.tsx');
  const studentNav = read('src/components/StudentNavbar.tsx');
  const appTsx = read('src/App.tsx');
  const studentDash = read('src/pages/StudentDashboard.tsx');

  // Single instance: mounted once in App.tsx and NOT duplicated in StudentDashboard.tsx
  assert.equal((appTsx.match(/<GlobalStudentSideMenu/g) || []).length, 1);
  assert.ok(!studentDash.includes('<SideMenu'));

  // GPU transform animation (no Framer Motion remounting) + scroll lock + Escape key + resize handler
  assert.ok(!sideMenu.includes("from 'framer-motion'"));
  assert.ok(sideMenu.includes('translate-x-0'));
  assert.ok(sideMenu.includes('-translate-x-full'));
  assert.ok(sideMenu.includes('will-change-transform'));
  assert.ok(sideMenu.includes("event.key === 'Escape'"));
  assert.ok(sideMenu.includes("document.body.style.overflow = 'hidden'"));
  assert.ok(sideMenu.includes("window.addEventListener('resize'"));

  // Rapid-click guard & memoized context value
  assert.ok(sideMenuCtx.includes('TOGGLE_GUARD_MS'));
  assert.ok(sideMenuCtx.includes('useMemo'));
  assert.ok(sideMenuCtx.includes('useCallback'));

  // Accessible hamburger button with aria-label, aria-expanded, aria-controls
  assert.ok(studentNav.includes('aria-expanded={isSideMenuOpen}'));
  assert.ok(studentNav.includes('aria-controls="student-sidebar-drawer"'));
  assert.ok(studentNav.includes('aria-label={isSideMenuOpen ?'));
});
