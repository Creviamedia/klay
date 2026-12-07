import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const admin = require('../netlify/functions/admin-core.cjs');
const gateway = require('../netlify/functions/admin.cjs');
const intake = require('../netlify/functions/lead-intake-core.cjs');
const leadGateway = require('../netlify/functions/leads.cjs');

const previous = {
  secret: process.env.KLAY_ADMIN_SECRET,
  legacySecret: process.env.ADMIN_JWT_SECRET,
  hash: process.env.ADMIN_PASSWORD_HASH,
  legacyHash: process.env.KLAY_ADMIN_PASSWORD_HASH,
  ntfy: process.env.NTFY_TOPIC_URL,
};
const originalFetch = global.fetch;

try {
  delete process.env.KLAY_ADMIN_SECRET;
  delete process.env.ADMIN_JWT_SECRET;
  assert.throws(() => admin.getAdminSecret(), /must be set/);

  process.env.KLAY_ADMIN_SECRET = 'test-only-session-key';
  delete process.env.ADMIN_PASSWORD_HASH;
  delete process.env.KLAY_ADMIN_PASSWORD_HASH;

  const noUserClient = { execute: async () => ({ rows: [] }) };
  const login = await admin.handleAdminLogin(
    { username: 'admin', password: admin.REVOKED_DEVELOPMENT_PASSWORD },
    '198.51.100.200',
    { client: noUserClient }
  );
  assert.equal(login.statusCode, 401);

  process.env.ADMIN_PASSWORD_HASH = await admin.hashPassword('RecoveryOnly#297');
  const staleUserClient = {
    execute: async () => ({
      rows: [{ id: 1, username: 'admin', password_hash: await admin.hashPassword('OldOnly#297') }],
    }),
  };
  const recovered = await admin.handleAdminLogin(
    { username: 'admin', password: 'RecoveryOnly#297' },
    '198.51.100.201',
    { client: staleUserClient }
  );
  assert.equal(
    recovered.statusCode,
    200,
    'Environment credential should recover a stale Turso admin'
  );
  assert.equal(recovered.body.token, undefined);
  delete process.env.ADMIN_PASSWORD_HASH;

  const token = admin.generateSessionToken('admin');
  assert.equal(admin.verifySessionToken(token)?.sub, 'admin');
  const [header, payload] = token.split('.');
  const oldHeader = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'KLAY' })).toString(
    'base64url'
  );
  const oldSignature = crypto
    .createHmac('sha256', process.env.KLAY_ADMIN_SECRET)
    .update(`${oldHeader}.${payload}`)
    .digest('base64url');
  assert.equal(admin.verifySessionToken(`${oldHeader}.${payload}.${oldSignature}`), null);

  const allowed = await gateway.handler({
    httpMethod: 'OPTIONS',
    path: '/api/admin/leads',
    headers: { origin: 'https://klay-consulting-staging.netlify.app' },
  });
  assert.equal(allowed.statusCode, 204);
  assert.equal(allowed.headers['Access-Control-Allow-Credentials'], 'true');

  const denied = await gateway.handler({
    httpMethod: 'OPTIONS',
    path: '/api/admin/leads',
    headers: { origin: 'https://untrusted.example' },
  });
  assert.equal(denied.statusCode, 403);
  assert.equal(denied.headers['Access-Control-Allow-Origin'], undefined);
  assert.equal(denied.headers['Access-Control-Allow-Credentials'], undefined);

  const sampleLead = {
    id: 'KLAY-TEST-123',
    name: 'Private Person',
    email: 'private@example.com',
    phone: '12345',
    notes: 'Private note',
  };
  let notification;
  global.fetch = async (_url, options) => {
    notification = JSON.parse(options.body);
    return { ok: true };
  };
  delete process.env.NTFY_TOPIC_URL;
  await intake.sendPushNotification(sampleLead);
  assert.equal(notification, undefined, 'No public notification should be sent by default');
  process.env.NTFY_TOPIC_URL = 'https://ntfy.sh/private-test-topic';
  await intake.sendPushNotification(sampleLead);
  assert.equal(notification.message, 'Reference: KLAY-TEST-123');
  assert.doesNotMatch(
    JSON.stringify(notification),
    /Private Person|private@example.com|12345|Private note/
  );

  const oversized = await leadGateway.handler({
    httpMethod: 'POST',
    body: 'x'.repeat(32769),
    headers: {},
  });
  assert.equal(oversized.statusCode, 413);
  const invalid = await intake.processIntakeLead({ name: 'a'.repeat(121) });
  assert.equal(invalid.statusCode, 400);

  // Hostinger PHP hardening & Public Blog 401 gate checks
  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const bootstrapPhp = fs.readFileSync(path.join(repoRoot, 'public/api/bootstrap.php'), 'utf8');
  const leadsPhp = fs.readFileSync(path.join(repoRoot, 'public/api/leads.php'), 'utf8');
  const adminPhp = fs.readFileSync(path.join(repoRoot, 'public/api/admin.php'), 'utf8');
  const blogsPhp = fs.readFileSync(path.join(repoRoot, 'public/api/blogs.php'), 'utf8');
  const serverJs = fs.readFileSync(path.join(repoRoot, 'server.js'), 'utf8');
  const blogPageTsx = fs.readFileSync(path.join(repoRoot, 'src/pages/BlogPage.tsx'), 'utf8');
  const blogArticleTsx = fs.readFileSync(
    path.join(repoRoot, 'src/pages/BlogArticlePage.tsx'),
    'utf8'
  );

  assert.match(
    bootstrapPhp,
    /basename\(__FILE__\)\s*===\s*basename\(/,
    'bootstrap.php must guard direct HTTP access'
  );
  assert.match(
    bootstrapPhp,
    /dirname\(__DIR__,\s*2\)\s*\.\s*'\/klay-secrets\.php'/,
    'bootstrap.php must load external klay-secrets.php'
  );
  assert.match(bootstrapPhp, /getenv\(/, 'bootstrap.php must support getenv() secrets');
  assert.match(
    bootstrapPhp,
    /\/\/ shortcut: fallback kept until hostinger klay-secrets\.php is uploaded, remove after rotation/,
    'bootstrap.php must mark fallback'
  );
  assert.match(
    bootstrapPhp,
    /\$_SERVER\['REMOTE_ADDR'\]/,
    'bootstrap.php must resolve client IP from REMOTE_ADDR'
  );
  assert.doesNotMatch(
    bootstrapPhp,
    /HTTP_X_FORWARDED_FOR|HTTP_X_REAL_IP|HTTP_CF_CONNECTING_IP/,
    'bootstrap.php must not trust spoofable forwarded IP headers'
  );
  assert.doesNotMatch(
    bootstrapPhp,
    /Access-Control-Allow-Origin:\s*\*/,
    'bootstrap.php must not emit wildcard ACAO'
  );

  for (const [label, phpSrc] of [
    ['leads.php', leadsPhp],
    ['admin.php', adminPhp],
    ['blogs.php', blogsPhp],
  ]) {
    assert.match(
      phpSrc,
      /require_once __DIR__ \. '\/bootstrap\.php'/,
      `${label} must require shared bootstrap.php`
    );
    assert.doesNotMatch(
      phpSrc,
      /Access-Control-Allow-Origin:\s*\*/,
      `${label} must not emit wildcard ACAO`
    );
    assert.doesNotMatch(
      phpSrc,
      /HTTP_X_FORWARDED_FOR|HTTP_X_REAL_IP|HTTP_CF_CONNECTING_IP/,
      `${label} must not trust spoofable forwarded IP headers`
    );
  }

  // Contract parity checks (public/api/contract.json <-> Node & PHP)
  const contractPath = path.join(repoRoot, 'public/api/contract.json');
  const contract = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
  const netlifyToml = fs.readFileSync(path.join(repoRoot, 'netlify.toml'), 'utf8');
  assert.deepEqual(
    admin.API_CONTRACT,
    contract,
    'admin-core API_CONTRACT must match contract.json'
  );
  assert.deepEqual(
    admin.VALID_LEAD_STATUSES,
    contract.leadStatuses,
    'admin-core VALID_LEAD_STATUSES must match contract.json'
  );
  assert.equal(contract.limits.maxBodyBytes, 32768);
  assert.equal(contract.limits.adminRateLimit.windowSeconds, 900);
  assert.equal(contract.limits.adminRateLimit.maxAttempts, 5);
  assert.equal(contract.limits.leadRateLimit.windowSeconds, 900);
  assert.equal(contract.limits.leadRateLimit.maxAttempts, 20);
  assert.match(
    netlifyToml,
    /included_files\s*=\s*\[.*"public\/api\/contract\.json".*\]/,
    'netlify.toml must bundle public/api/contract.json for serverless functions'
  );

  assert.match(bootstrapPhp, /contract\.json/, 'bootstrap.php must load contract.json');
  assert.match(
    bootstrapPhp,
    /flock\(\$fp,\s*LOCK_EX\)/,
    'bootstrap.php shared rate limiter must lock with flock'
  );
  assert.match(
    bootstrapPhp,
    /function klayEnforceSlidingRateLimit\(/,
    'bootstrap.php must provide shared klayEnforceSlidingRateLimit()'
  );
  assert.match(
    bootstrapPhp,
    /function klayGetLeadStatuses\(/,
    'bootstrap.php must provide klayGetLeadStatuses()'
  );
  assert.match(
    bootstrapPhp,
    /function klayGetContractLimit\(/,
    'bootstrap.php must provide klayGetContractLimit()'
  );

  assert.doesNotMatch(
    leadsPhp,
    /@curl_exec|@curl_close/,
    'leads.php must not suppress curl errors with @'
  );
  assert.match(leadsPhp, /NTFY_TOPIC_URL/, 'leads.php must support NTFY_TOPIC_URL');
  assert.match(leadsPhp, /curl_errno/, 'leads.php must check curl_errno');
  assert.match(leadsPhp, /Retry-After/, 'leads.php must emit Retry-After on 429');
  assert.match(
    leadsPhp,
    /http_response_code\(429\)/,
    'leads.php must return HTTP 429 on rate limit'
  );
  assert.match(
    leadsPhp,
    /klayResolveClientIp\(\)/,
    'leads.php must resolve IP via klayResolveClientIp()'
  );
  assert.match(
    leadsPhp,
    /klayEnforceSlidingRateLimit\(/,
    'leads.php must delegate rate limiting to klayEnforceSlidingRateLimit()'
  );
  assert.match(
    leadsPhp,
    /klayGetContractLimit\('maxBodyBytes'/,
    'leads.php must read maxBodyBytes from contract'
  );
  assert.match(
    leadsPhp,
    /WhatsApp Lead/,
    'leads.php private ntfy alert must include WhatsApp Lead action'
  );
  assert.match(leadsPhp, /Call Lead/, 'leads.php private ntfy alert must include Call Lead action');
  assert.match(
    leadsPhp,
    /if\s*\(\$isPrivateNtfy\)/,
    'leads.php must gate PII/actions behind private ntfy config'
  );

  assert.match(
    adminPhp,
    /klayEnforceSlidingRateLimit\(/,
    'admin.php must delegate rate limiting to klayEnforceSlidingRateLimit()'
  );
  assert.match(
    adminPhp,
    /klayGetContractLimit\('adminRateLimit'/,
    'admin.php must read adminRateLimit from contract'
  );
  assert.match(adminPhp, /Retry-After/, 'admin.php must emit Retry-After on 429');
  assert.match(adminPhp, /revoked_tokens/, 'admin.php must enforce revoked_tokens table');
  assert.match(
    adminPhp,
    /klayGetLeadStatuses\(\)/,
    'admin.php must validate PATCH lead status via klayGetLeadStatuses()'
  );
  assert.match(
    adminPhp,
    /http_response_code\(502\)/,
    'admin.php PATCH must return 502 on DB error'
  );
  assert.match(
    adminPhp,
    /http_response_code\(404\)/,
    'admin.php PATCH must return 404 when lead not found'
  );

  assert.match(
    adminPhp,
    /Cache-Control:\s*no-store/,
    'admin.php must send Cache-Control: no-store so 401 checks are never cached'
  );
  assert.match(
    serverJs,
    /app\.use\('\/api\/admin'[\s\S]*?no-store/,
    'server.js must send Cache-Control: no-store for /api/admin/*'
  );
  const adminCjs = fs.readFileSync(path.join(repoRoot, 'netlify/functions/admin.cjs'), 'utf8');
  assert.match(
    adminCjs,
    /'Cache-Control':\s*'no-store/,
    'netlify/functions/admin.cjs must send Cache-Control: no-store for /api/admin/*'
  );
  assert.match(blogsPhp, /status\s*=\s*'published'/, 'blogs.php must return only published blogs');
  assert.match(blogsPhp, /\$method\s*!==\s*'GET'/, 'blogs.php must restrict to GET');
  assert.match(serverJs, /app\.get\('\/api\/blogs'/, 'server.js must expose GET /api/blogs');
  const serverLeadsMatch = serverJs.match(/app\.post\('\/api\/leads'[\s\S]*?\n\}\);/);
  assert.ok(serverLeadsMatch, 'server.js must define POST /api/leads');
  assert.match(
    serverLeadsMatch[0],
    /resolveClientIp\(request\)/,
    'server.js POST /api/leads must use resolveClientIp(request)'
  );
  assert.doesNotMatch(
    serverLeadsMatch[0],
    /x-forwarded-for/i,
    'server.js POST /api/leads must not read raw X-Forwarded-For'
  );
  assert.match(
    serverJs,
    /handleGetLeads\(request\.query,\s*\{\s*useTurso:\s*Boolean\(process\.env\.TURSO_DATABASE_URL\)\s*\}\)/,
    'server.js /api/admin/leads must pass useTurso'
  );

  assert.doesNotMatch(
    blogPageTsx,
    /\/api\/admin\/blogs/,
    'BlogPage must not fetch /api/admin/blogs'
  );
  assert.doesNotMatch(
    blogArticleTsx,
    /\/api\/admin\/blogs/,
    'BlogArticlePage must not fetch /api/admin/blogs'
  );
  assert.match(
    blogPageTsx,
    /\/api\/blogs\.php/,
    'BlogPage must fall back to /api/blogs.php on 404'
  );
  assert.match(
    blogArticleTsx,
    /\/api\/blogs\.php/,
    'BlogArticlePage must fall back to /api/blogs.php on 404'
  );

  console.log(
    'Security gates passed: admin auth, origin policy, private alerts, input limits, PHP hardening, public blogs.'
  );
} finally {
  global.fetch = originalFetch;
  for (const [env, value] of [
    ['KLAY_ADMIN_SECRET', previous.secret],
    ['ADMIN_JWT_SECRET', previous.legacySecret],
    ['ADMIN_PASSWORD_HASH', previous.hash],
    ['KLAY_ADMIN_PASSWORD_HASH', previous.legacyHash],
    ['NTFY_TOPIC_URL', previous.ntfy],
  ]) {
    if (value === undefined) delete process.env[env];
    else process.env[env] = value;
  }
}
