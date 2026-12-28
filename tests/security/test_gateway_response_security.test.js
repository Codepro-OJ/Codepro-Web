const fs = require('fs');
const http = require('http');
const path = require('path');
const { spawn } = require('child_process');

const serverPath = path.resolve(__dirname, '../../apps/web/server.js');
const port = 20000 + Math.floor(Math.random() * 30000);
const whitelist = path.resolve(__dirname, '../../config/admin_ip_whitelist.json');
let server;
let madeWhitelist = false;
// Stands in for Django: only this cookie is a staff session.
const django = http.createServer((req, res) => {
  const staff = req.headers.cookie === 'cp_session=staff';
  res.end(JSON.stringify({ authenticated: staff, user: { is_staff: staff } }));
});

function fetchPath(requestPath, headers = {}) {
  return new Promise((resolve, reject) => {
    http.get({ hostname: '127.0.0.1', port, path: requestPath, headers }, response => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => resolve({ status: response.statusCode, location: response.headers.location, body }));
    }).on('error', reject);
  });
}

beforeAll(async () => {
  // The whitelist is git-ignored, so CI has none. Never touch an existing one.
  if (!fs.existsSync(whitelist)) {
    fs.writeFileSync(whitelist, JSON.stringify({ enabled: true, allowed_ips: ['127.0.0.1'] }), { flag: 'wx' });
    madeWhitelist = true;
  }
  await new Promise(resolve => django.listen(0, '127.0.0.1', resolve));
  server = spawn(process.execPath, [serverPath], {
    env: { ...process.env, PORT: String(port), DJANGO_BACKEND_HOST: '127.0.0.1', DJANGO_BACKEND_PORT: String(django.address().port) },
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true
  });
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Gateway did not start')), 5000);
    server.once('exit', code => {
      clearTimeout(timeout);
      reject(new Error(`Gateway exited with code ${code}`));
    });
    server.stdout.on('data', chunk => {
      if (chunk.toString().includes('[FRONTEND SERVER] Active')) {
        clearTimeout(timeout);
        resolve();
      }
    });
  });
});

afterAll(() => {
  if (server) server.kill();
  django.close();
  if (madeWhitelist) fs.rmSync(whitelist);
});

test('unknown path is escaped in the HTML 404 response', async () => {
  const response = await fetchPath('/%3Cimg%20src=x%20onerror=alert(1)%3E');
  expect(response.status).toBe(404);
  expect(response.body).toContain('&lt;img src=x onerror=alert(1)&gt;');
  expect(response.body).not.toContain('<img src=x onerror=alert(1)>');
});

test('malformed URL returns 400 without crashing the gateway', async () => {
  const response = await fetchPath('/%ZZ');
  expect(response.status).toBe(400);
  expect(response.body).toBe('Invalid URL');
});

test('built admin pages keep the admin gate when requested through /frontend/dist', async () => {
  const folder = path.resolve(__dirname, '../../frontend/dist/html/admin');
  const file = path.join(folder, `gate-test-${process.pid}.html`);
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(file, 'admin shell');
  try {
    for (const prefix of ['/frontend/dist/html/admin/', '/dist/html/admin/', '/frontend/html/admin/', '/html/admin/', '/frontend/html/ADMIN/']) {
      const response = await fetchPath(prefix + path.basename(file));
      expect(response.body).not.toContain('admin shell');
    }
  } finally {
    fs.rmSync(file);
  }
});

test('fixed admin contest pages are not mistaken for a contest key', async () => {
  const cookie = 'cp_session=staff';
  for (const page of ['create', 'manage', 'edit']) {
    const response = await fetchPath(`/admin/contests/${page}`, { cookie });
    expect(response.location).toBeUndefined();
  }
  const contest = await fetchPath('/admin/contests/ABC', { cookie });
  expect(contest.location).toBe('/frontend/html/contest-admin/dashboard/index.html?contest=ABC');
});
