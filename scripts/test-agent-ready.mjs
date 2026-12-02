#!/usr/bin/env node
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const distDir = path.join(root, 'dist');

// 1. robots.txt Content-Signal
const robots = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');
assert.match(robots, /^Content-Signal:\s*search=yes/m, 'robots.txt must declare Content-Signal');

// 2. Homepage heading hierarchy, links, JSON-LD address, WebMCP form attributes
const homeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
const h1Matches = homeHtml.match(/<h1(?:\s|>)/gi) || [];
assert.equal(h1Matches.length, 1, `Expected 1 <h1> on homepage, got ${h1Matches.length}`);
for (const slug of ['/about/', '/contact-us/', '/privacy/', '/terms/']) {
  assert.ok(homeHtml.includes(`href="${slug}"`), `Homepage missing footer/nav link to ${slug}`);
}
assert.ok(
  homeHtml.includes('toolname="estimate_and_request_uae_setup"'),
  'Homepage setup calculator form missing WebMCP toolname attribute'
);
assert.ok(
  homeHtml.includes('toolname="request_quick_callback"'),
  'Homepage footer form missing WebMCP toolname attribute'
);
const contactHtml = fs.readFileSync(path.join(distDir, 'contact-us', 'index.html'), 'utf8');
assert.ok(
  contactHtml.includes('toolname="request_uae_business_consultation"'),
  'Contact page lead form missing WebMCP toolname attribute'
);

const jsonLdMatch = homeHtml.match(
  /<script id="seo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/
);
assert.ok(jsonLdMatch, 'Homepage missing seo-jsonld');
const graph = JSON.parse(jsonLdMatch[1])['@graph'];
const bizNode = graph.find(
  (n) =>
    Array.isArray(n['@type']) &&
    n['@type'].includes('Organization') &&
    n['@type'].includes('LocalBusiness')
);
assert.ok(bizNode?.address?.streetAddress, 'Organization/LocalBusiness node must have address');
assert.ok(
  Array.isArray(bizNode?.sameAs) && bizNode.sameAs.length >= 1,
  'Organization/LocalBusiness node must have sameAs links'
);

// 3. llms.txt format
const llms = fs.readFileSync(path.join(distDir, 'llms.txt'), 'utf8');
assert.match(llms, /^# .+\n\n> /m, 'llms.txt must start with # title and > summary');

// 4. MCP Server Card (SEP-1649)
const card = JSON.parse(
  fs.readFileSync(path.join(distDir, '.well-known', 'mcp', 'server-card.json'), 'utf8')
);
assert.ok(card.name && card.version && card.endpoint && card.capabilities);

// 5. Markdown negotiation + /api/mcp over Express preview server
const port = 3097;
const server = spawn('node', ['server.js', '--production'], {
  cwd: root,
  env: { ...process.env, PORT: String(port) },
  stdio: 'ignore',
});

async function waitForHealth() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Server failed to start');
}

try {
  await waitForHealth();
  const homeRes = await fetch(`http://127.0.0.1:${port}/`);
  assert.equal(homeRes.status, 200);
  const linkHeader = homeRes.headers.get('link') || '';
  assert.match(
    linkHeader,
    /<\/llms\.txt>;\s*rel="describedby"/,
    'Homepage must emit RFC 8288 Link header for llms.txt'
  );
  assert.match(
    linkHeader,
    /<\/>;\s*rel="alternate";\s*type="text\/markdown"/,
    'Homepage must emit RFC 8288 Link header for Markdown alternate'
  );

  const mdRes = await fetch(`http://127.0.0.1:${port}/`, {
    headers: { Accept: 'text/markdown' },
  });
  assert.equal(mdRes.status, 200);
  assert.match(mdRes.headers.get('content-type') || '', /^text\/markdown/i);
  const mdBody = await mdRes.text();
  assert.match(mdBody, /^---[\s\S]*# /m);

  const mcpRes = await fetch(`http://127.0.0.1:${port}/api/mcp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }),
  });
  assert.equal(mcpRes.status, 200);
  const mcpJson = await mcpRes.json();
  assert.ok(Array.isArray(mcpJson.result?.tools) && mcpJson.result.tools.length >= 2);
  console.log('✅ All 8 agent-readiness checks passed cleanly.');
} finally {
  server.kill();
}
