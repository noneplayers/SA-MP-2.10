import { execFile } from 'node:child_process';
import dgram from 'node:dgram';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_HOST = '46.224.77.130';
const DEFAULT_PORT = 8899;
const QUERY_TIMEOUT_MS = 2800;
const PORT = Number(process.env.PORT) || 3000;

interface SampQueryResult {
  reachable: boolean;
  host: string;
  port: number;
  checkedAt: string;
  pingMs: number | null;
  passwordProtected: boolean | null;
  players: number | null;
  maxPlayers: number | null;
  hostname: string | null;
  gamemode: string | null;
  language: string | null;
  rules: Record<string, string> | null;
  reason: 'online' | 'timeout' | 'network_error' | 'invalid_response';
  message: string;
}

function isValidPublicIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  const nums = parts.map((p) => {
    if (!/^\d{1,3}$/.test(p)) return -1;
    return Number(p);
  });
  if (nums.some((n) => n < 0 || n > 255)) return false;

  const [a, b] = nums;
  // Disallow loopback, unspecified, private RFC1918, link-local, multicast, reserved
  if (a === 0 || a === 10 || a === 127 || a >= 224) return false;
  if (a === 169 && b === 254) return false;
  if (a === 172 && b >= 16 && b <= 31) return false;
  if (a === 192 && b === 168) return false;
  if (a === 100 && b >= 64 && b <= 127) return false;
  return true;
}

function buildSampQueryPacket(ip: string, port: number, opcode: string): Buffer {
  const octets = ip.split('.').map(Number);
  const packet = Buffer.alloc(11);
  packet.write('SAMP', 0, 'ascii');
  packet[4] = octets[0];
  packet[5] = octets[1];
  packet[6] = octets[2];
  packet[7] = octets[3];
  packet.writeUInt16LE(port, 8);
  packet.write(opcode, 10, 'ascii');
  return packet;
}

function parseSampInfoResponse(msg: Buffer, host: string, port: number, pingMs: number): SampQueryResult {
  if (msg.length < 16 || msg.toString('ascii', 0, 4) !== 'SAMP' || msg.toString('ascii', 10, 11) !== 'i') {
    return {
      reachable: false,
      host,
      port,
      checkedAt: new Date().toISOString(),
      pingMs: null,
      passwordProtected: null,
      players: null,
      maxPlayers: null,
      hostname: null,
      gamemode: null,
      language: null,
      rules: null,
      reason: 'invalid_response',
      message: 'Received an unexpected packet format from the endpoint.',
    };
  }

  let offset = 11;
  const passwordProtected = msg.readUInt8(offset) === 1;
  offset += 1;
  const players = msg.readUInt16LE(offset);
  offset += 2;
  const maxPlayers = msg.readUInt16LE(offset);
  offset += 2;

  const readString = (): string | null => {
    if (offset + 4 > msg.length) return null;
    const len = msg.readUInt32LE(offset);
    offset += 4;
    if (len > 512 || offset + len > msg.length) return null;
    const value = msg.subarray(offset, offset + len).toString('utf8');
    offset += len;
    return value;
  };

  const hostname = readString();
  const gamemode = readString();
  const language = readString();

  return {
    reachable: true,
    host,
    port,
    checkedAt: new Date().toISOString(),
    pingMs,
    passwordProtected,
    players,
    maxPlayers,
    hostname,
    gamemode,
    language,
    rules: null,
    reason: 'online',
    message: 'Server responded to SA-MP UDP query.',
  };
}

function parseSampRulesResponse(msg: Buffer): Record<string, string> | null {
  if (msg.length < 13 || msg.toString('ascii', 0, 4) !== 'SAMP' || msg.toString('ascii', 10, 11) !== 'r') {
    return null;
  }
  let offset = 11;
  const ruleCount = msg.readUInt16LE(offset);
  offset += 2;
  const rules: Record<string, string> = {};

  for (let i = 0; i < ruleCount && offset < msg.length; i += 1) {
    const keyLen = msg.readUInt8(offset);
    offset += 1;
    if (offset + keyLen > msg.length) break;
    const key = msg.subarray(offset, offset + keyLen).toString('utf8');
    offset += keyLen;

    if (offset >= msg.length) break;
    const valLen = msg.readUInt8(offset);
    offset += 1;
    if (offset + valLen > msg.length) break;
    const val = msg.subarray(offset, offset + valLen).toString('utf8');
    offset += valLen;

    rules[key] = val;
  }

  return Object.keys(rules).length > 0 ? rules : null;
}

function makeUnreachableResult(
  host: string,
  port: number,
  reason: SampQueryResult['reason'],
  message: string,
): SampQueryResult {
  return {
    reachable: false,
    host,
    port,
    checkedAt: new Date().toISOString(),
    pingMs: null,
    passwordProtected: null,
    players: null,
    maxPlayers: null,
    hostname: null,
    gamemode: null,
    language: null,
    rules: null,
    reason,
    message,
  };
}

function querySampServer(host: string, port: number): Promise<SampQueryResult> {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    let settled = false;
    let socket: dgram.Socket | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let infoResult: SampQueryResult | null = null;
    let rulesResult: Record<string, string> | null = null;

    const finish = (result: SampQueryResult) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      if (socket) {
        try {
          socket.close();
        } catch {
          // Ignore close errors
        }
      }
      resolve(result);
    };

    try {
      socket = dgram.createSocket('udp4');
    } catch {
      finish(
        makeUnreachableResult(
          host,
          port,
          'network_error',
          'UDP sockets are unavailable in this runtime environment.',
        ),
      );
      return;
    }

    timer = setTimeout(() => {
      if (infoResult) {
        finish({ ...infoResult, rules: rulesResult });
        return;
      }
      finish(
        makeUnreachableResult(
          host,
          port,
          'timeout',
          'No UDP response received. The server may be offline or outbound UDP may be restricted by the hosting sandbox.',
        ),
      );
    }, QUERY_TIMEOUT_MS);

    socket.on('error', (err) => {
      finish(makeUnreachableResult(host, port, 'network_error', `UDP query failed: ${err.message}`));
    });

    socket.on('message', (msg) => {
      if (msg.length < 11) return;
      const opcode = msg.toString('ascii', 10, 11);
      if (opcode === 'i' && !infoResult) {
        const pingMs = Math.max(1, Date.now() - startedAt);
        infoResult = parseSampInfoResponse(msg, host, port, pingMs);
      } else if (opcode === 'r' && !rulesResult) {
        rulesResult = parseSampRulesResponse(msg);
      }

      if (infoResult && (rulesResult || !infoResult.reachable)) {
        finish({ ...infoResult, rules: rulesResult });
      }
    });

    const infoPacket = buildSampQueryPacket(host, port, 'i');
    const rulesPacket = buildSampQueryPacket(host, port, 'r');

    socket.send(infoPacket, port, host, (err) => {
      if (err) {
        finish(
          makeUnreachableResult(
            host,
            port,
            'network_error',
            `Failed to send UDP packet: ${err.message}`,
          ),
        );
        return;
      }
      socket?.send(rulesPacket, port, host, () => {
        // Optional rules packet; ignore send errors if info succeeded
      });
    });
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, server: `${DEFAULT_HOST}:${DEFAULT_PORT}` });
  });

  app.get('/api/server-status', async (req: Request, res: Response) => {
    const rawHost = typeof req.query.host === 'string' && req.query.host.trim() ? req.query.host.trim() : DEFAULT_HOST;
    const rawPort = typeof req.query.port === 'string' && req.query.port.trim() ? Number(req.query.port) : DEFAULT_PORT;

    if (!isValidPublicIpv4(rawHost) || !Number.isInteger(rawPort) || rawPort < 1024 || rawPort > 65535) {
      res
        .status(400)
        .json(
          makeUnreachableResult(
            rawHost,
            Number.isFinite(rawPort) ? rawPort : DEFAULT_PORT,
            'network_error',
            'Invalid public IPv4 address or port (allowed range: 1024–65535).',
          ),
        );
      return;
    }

    const result = await querySampServer(rawHost, rawPort);
    res.json(result);
  });

  app.get('/api/download-project', (_req: Request, res: Response) => {
    const tmpZipPath = path.join(os.tmpdir(), `horizon-rp-launcher-${Date.now()}.zip`);
    const pythonScript = [
      'import os, sys, zipfile',
      'root, out_path = sys.argv[1], sys.argv[2]',
      'skip_dirs = {"node_modules", "dist", "build", ".git", ".vscode", ".idea"}',
      'skip_files = {"bun.lock", "bun.lockb", "yarn.lock", "pnpm-lock.yaml", ".DS_Store"}',
      'with zipfile.ZipFile(out_path, "w", zipfile.ZIP_DEFLATED) as zf:',
      '    for dirpath, dirnames, filenames in os.walk(root):',
      '        dirnames[:] = [d for d in dirnames if d not in skip_dirs]',
      '        for name in filenames:',
      '            if name in skip_files or name.startswith(".env") or name.endswith(".log"):',
      '                continue',
      '            full = os.path.join(dirpath, name)',
      '            rel = os.path.relpath(full, root)',
      '            zf.write(full, arcname=os.path.join("horizon-rp-launcher", rel))',
    ].join('\n');

    execFile('python3', ['-c', pythonScript, __dirname, tmpZipPath], (err) => {
      if (err) {
        fs.unlink(tmpZipPath, () => {});
        res.status(500).json({ error: 'Failed to package project archive.' });
        return;
      }

      res.download(tmpZipPath, 'horizon-rp-launcher.zip', () => {
        fs.unlink(tmpZipPath, () => {});
      });
    });
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: PORT },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`HORIZON RP Launcher running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
