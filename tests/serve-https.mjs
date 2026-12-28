// WebKit requires HTTPS to send the production Secure cookies, even on localhost.
import { createServer } from 'node:https';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import next from 'next';

const dir = mkdtempSync(join(tmpdir(), 'shubhkarya-e2e-'));
const key = join(dir, 'key.pem');
const cert = join(dir, 'cert.pem');
const port = 3198;
const app = next({ dev: false, hostname: 'localhost', port });
await app.prepare();
const handle = app.getRequestHandler();
try {
  execFileSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-days',
      '1',
      '-subj',
      '/CN=localhost',
      '-addext',
      'subjectAltName=DNS:localhost,IP:127.0.0.1',
      '-keyout',
      key,
      '-out',
      cert,
    ],
    { stdio: 'ignore' }
  );
  createServer({ key: readFileSync(key), cert: readFileSync(cert) }, handle).listen(
    port,
    '127.0.0.1'
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
