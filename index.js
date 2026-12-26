/**
 * Host half of the task notifier bundle.
 *
 * DSH's volatile Config fields are the single source of truth for the
 * preferences shown in the plugin page. The owner-only local route below is
 * the bridge from the Electron renderer to a real Windows toast created by
 * Windows itself. Renderer `new Notification(...)` can report permission
 * granted without ever reaching the Windows notification center.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import z from '@deepseek-ai/schemastery';

export const name = 'task-notifier';
/** The local HTTP carrier used for the host-to-Windows notification bridge. */
export const inject = ['webServer'];

export const Config = z.object({
  soundEnabled: z.boolean().default(true).volatile(),
  inAppEnabled: z.boolean().default(true).volatile(),
  windowsEnabled: z.boolean().default(false).volatile(),
  dismissSeconds: z.natural().min(0).max(300).default(15).volatile(),
});

const WINDOWS_NOTIFY_PATH = '/task-notifier/windows-notify';
const MAX_BODY_BYTES = 8 * 1024;
const HELPER = fileURLToPath(new URL('./windows-toast.ps1', import.meta.url));
const POWERSHELL = process.env.SystemRoot
  ? `${process.env.SystemRoot}\\System32\\WindowsPowerShell\\v1.0\\powershell.exe`
  : 'powershell.exe';
const MAX_TITLE = 160;
const MAX_BODY = 500;
const HELPER_TIMEOUT_MS = 12_000;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(payload));
}

async function readBoundedBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.byteLength;
    if (size > MAX_BODY_BYTES) {
      req.resume();
      return null;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size).toString('utf8');
}

function parsePayload(text) {
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    return null;
  }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const { title, body } = value;
  if (typeof title !== 'string' || typeof body !== 'string') return null;
  if (title.trim() === '' || title.length > MAX_TITLE || body.length > MAX_BODY) return null;
  return { title, body };
}

/** Run the WinRT toast helper for one validated notification. */
function showWindowsToast(payload) {
  if (process.platform !== 'win32') {
    return Promise.resolve({ ok: false, code: 'unsupported-platform', error: 'Windows notifications require Windows.' });
  }
  return new Promise((resolve) => {
    let settled = false;
    let stderr = '';
    let stdout = '';
    let child;
    const finish = result => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64');
    try {
      child = spawn(POWERSHELL, [
        '-NoLogo', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass',
        '-File', HELPER, '-Payload', encoded,
      ], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    } catch (error) {
      resolve({ ok: false, code: 'helper-start-failed', error: String(error?.message || error).slice(0, 300) });
      return;
    }
    const timer = setTimeout(() => {
      try { child.kill(); } catch {}
      finish({ ok: false, code: 'timeout', error: 'Windows did not finish showing the notification in time.' });
    }, HELPER_TIMEOUT_MS);
    child.stderr.on('data', chunk => { if (stderr.length < 4000) stderr += String(chunk); });
    child.stdout.on('data', chunk => { if (stdout.length < 2000) stdout += String(chunk); });
    child.on('error', error => finish({
      ok: false, code: 'helper-start-failed', error: String(error?.message || error).slice(0, 300),
    }));
    child.on('close', (code, signal) => {
      if (code === 0) {
        finish({ ok: true });
      } else {
        finish({
          ok: false,
          code: 'toast-failed',
          error: (stderr.trim() || stdout.trim() || `Windows toast helper exited with code ${code}${signal ? ` (${signal})` : ''}.`).slice(0, 500),
        });
      }
    });
  });
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    auth: 'required',
    path: WINDOWS_NOTIFY_PATH,
    handler: async (req, res, peer) => {
      if (peer?.principal.kind !== 'owner') {
        sendJson(res, 403, { ok: false, code: 'forbidden', error: 'Owner access is required.' });
        return;
      }
      if (req.method !== 'POST') {
        res.statusCode = 405;
        res.setHeader('allow', 'POST');
        res.end();
        return;
      }
      const essence = String(req.headers['content-type']).split(';', 1)[0]?.trim().toLowerCase();
      if (essence !== 'application/json') {
        sendJson(res, 415, { ok: false, code: 'unsupported-media-type', error: 'content-type must be application/json' });
        return;
      }
      let text;
      try {
        text = await readBoundedBody(req);
      } catch {
        sendJson(res, 400, { ok: false, code: 'bad-request', error: 'The request body could not be read.' });
        return;
      }
      if (text === null) {
        sendJson(res, 413, { ok: false, code: 'payload-too-large', error: 'The notification payload is too large.' });
        return;
      }
      const payload = parsePayload(text);
      if (payload === null) {
        sendJson(res, 400, { ok: false, code: 'bad-request', error: 'Expected string title (non-empty, up to 160 characters) and body (up to 500 characters).' });
        return;
      }
      const result = await showWindowsToast(payload);
      if (result.ok) sendJson(res, 200, { ok: true });
      else sendJson(res, result.code === 'unsupported-platform' ? 501 : 502, result);
    },
  }), `task-notifier: POST ${WINDOWS_NOTIFY_PATH}`);
}
