import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const migrationsDir = path.join(repoRoot, 'frontend', 'api', '_lib', 'migrations');

const target = process.env.MIGRATION_TARGET;
if (target !== 'preview' && target !== 'production') {
  console.error('Refusing to run: MIGRATION_TARGET must be "preview" or "production".');
  process.exit(1);
}

if (target === 'production') {
  const backupPath = process.env.CONFIRM_BACKUP_PATH;
  if (!backupPath || !fs.existsSync(backupPath) || !fs.statSync(backupPath).isDirectory()) {
    console.error('Refusing to run against production: CONFIRM_BACKUP_PATH must point to an existing backup folder.');
    process.exit(1);
  }
}

const rawUrl = (process.env.TURSO_DATABASE_URL || '').trim().replace(/^["']|["']$/g, '');
const token = (process.env.TURSO_AUTH_TOKEN || '').trim().replace(/^["']|["']$/g, '');
if (!rawUrl || !token) {
  console.error('TURSO_DATABASE_URL and TURSO_AUTH_TOKEN must be set.');
  process.exit(1);
}

const httpUrl = rawUrl.replace(/^libsql:\/\//i, 'https://').replace(/\/$/, '') + '/v2/pipeline';

async function execSql(sql) {
  const res = await fetch(httpUrl, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests: [{ type: 'execute', stmt: { sql, args: [] } }, { type: 'close' }] }),
  });
  if (!res.ok) throw new Error(`Turso HTTP ${res.status}`);
  const data = await res.json();
  const first = data?.results?.[0];
  if (first?.type === 'error') throw new Error(first.error?.message || 'SQL error');
  return first?.response?.result || { cols: [], rows: [] };
}

const existingRs = await execSql(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`);
const existingTables = new Set((existingRs.rows || []).map((r) => r[0]?.value));

const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
for (const file of files) {
  const sqlText = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
  const statements = sqlText
    .split(';')
    .map((s) => s.replace(/--.*$/gm, '').trim())
    .filter(Boolean);

  for (const stmt of statements) {
    const tableMatch = stmt.match(/^CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+([a-zA-Z_][a-zA-Z0-9_]*)/i);
    if (tableMatch) {
      const tableName = tableMatch[1];
      if (existingTables.has(tableName)) {
        console.log(`Skipping existing table: ${tableName}`);
        continue;
      }
      await execSql(stmt);
      existingTables.add(tableName);
      console.log(`Created missing table: ${tableName}`);
    } else {
      await execSql(stmt);
      console.log(`Applied statement from ${file}`);
    }
  }
}

console.log(`Migrations complete for target=${target}.`);
