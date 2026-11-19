// ponytail self-check: the JS in index.html must find every element id it references.
// Not a browser test — catches the class of bug where a markup change breaks the JS silently.
// Run with: node --test test/self-check.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, 'index.html'), 'utf8');

test('every element id the JS references exists in the markup', () => {
  const ids = [
    // JS-init references
    'loginScreen', 'mainApp', 'loginForm', 'email', 'password', 'themeToggle',
    'resourceSearch', 'chatForm', 'chatInput', 'chat-container', 'teamGrid',
    // Tab switching: each tab has a button and a view
    'btn-dashboard', 'btn-chat', 'btn-resources', 'btn-journey', 'btn-metrics', 'btn-guide', 'btn-team',
    'view-dashboard', 'view-chat', 'view-resources', 'view-journey', 'view-metrics', 'view-guide', 'view-team',
    // Metric rings and their value labels
    'metric1', 'metric2', 'metric3', 'metric4', 'metric5',
    'metric1-value', 'metric2-value', 'metric3-value', 'metric4-value', 'metric5-value',
    // New: OpenRouter mentor + intro overlay
    'introOverlay', 'aiSettings', 'openAiSettingsBtn', 'mentorMode',
    'openrouterKey', 'openrouterModel', 'openrouterCalls', 'saveOpenrouterKey', 'clearOpenrouterKey', 'closeAiSettings',
  ];
  for (const id of ids) {
    assert.match(html, new RegExp(`id="${id}"`), `missing id="${id}"`);
  }
});

test('no external CDN runtime dependencies remain', () => {
  assert.doesNotMatch(html, /cdn\.tailwindcss\.com|cdnjs\.cloudflare\.com|fonts\.googleapis\.com/, 'external CDN reference found');
});

test('local assets exist and are referenced', () => {
  for (const asset of ['assets/tailwind.css', 'assets/vendor/fontawesome/css/all.min.css', 'assets/fonts/InterVariable.woff2', 'assets/fonts/fraunces-latin-wght-normal.woff2', 'assets/fonts/jetbrains-mono-latin-wght-normal.woff2', 'assets/logo-mark.png', 'assets/logo-full.png']) {
    assert.ok(html.includes(asset), `index.html does not reference ${asset}`);
    readFileSync(join(root, asset)); // throws if missing
  }
});

test('demo banner is gone; login requires both fields', () => {
  assert.doesNotMatch(html, /DEMO MODE/i, 'demo banner still present — the user asked for it removed');
  assert.doesNotMatch(html, /Enter Demo/, '"Enter Demo" button still present');
  assert.match(html, /<form id="loginForm"[\s\S]*?required[\s\S]*?required/);
});

test('metric circles carry data attributes used by the JS', () => {
  for (const id of ['metric1', 'metric2', 'metric3', 'metric4', 'metric5']) {
    assert.match(html, new RegExp(`id="${id}" data-target="\\d+"`), `metric circle ${id} missing data-target`);
  }
});

test('no API key committed to the repo', () => {
  assert.doesNotMatch(html, /sk-or-v1-[a-zA-Z0-9]/, 'an OpenRouter key literal appears in index.html');
  assert.doesNotMatch(html, /sk-[a-zA-Z0-9]{20,}/, 'an API key literal appears in index.html');
});