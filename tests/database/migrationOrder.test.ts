import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const dir = join(process.cwd(), 'supabase/migrations');
const files = readdirSync(dir).filter(name => name.endsWith('.sql')).sort();
const sql = files.map(name => readFileSync(join(dir, name), 'utf8').replace(/--.*$/gm, ''));
const migration = (id: number) => sql[files.findIndex(name => name.startsWith('202609110000' + String(id).padStart(2, '0') + '_'))];

it('references the existing resource table and uses matching curriculum key types', () => {
  expect(migration(9)).toMatch(/resource_id UUID REFERENCES resources\(id\)/);
  for (const name of ['grade', 'subject']) {
    expect(migration(1)).toContain(name + 's (\n  id TEXT PRIMARY KEY');
    for (const id of [5, 10]) {
      expect(migration(id)).toContain(name + '_id TEXT REFERENCES ' + name + 's(id)');
    }
  }
});

it('commits enum additions before policy and membership default expressions', () => {
  expect(migration(9)).toContain("ALTER TYPE resource_status ADD VALUE IF NOT EXISTS 'PUBLISHED'");
  expect(migration(10)).toContain("r.status = 'PUBLISHED'");
  for (const label of ['STATE_ADMIN', 'DISTRICT_ADMIN', 'ORG_ADMIN']) {
    expect(migration(10)).toContain("ALTER TYPE membership_role ADD VALUE IF NOT EXISTS '" + label + "'");
    expect(migration(11)).toContain("membership_role NOT NULL DEFAULT '" + label + "'");
  }
});

it('uses defined user_role labels in media and resource policies', () => {
  const roles = migration(1).match(/CREATE TYPE user_role AS ENUM \(([^)]+)\)/)?.[1];
  const checks = Array.from(migration(10).matchAll(/\brole\s*=\s*('[^']+')/g));
  expect(checks.length).toBeGreaterThan(0);
  for (const match of checks) expect(roles).toContain(match[1]);
});

it('uses the existing attempt-answer composite key', () => {
  expect(migration(6)).toContain('UNIQUE (attempt_id, assessment_question_id)');
  expect(migration(13)).not.toMatch(/ON\s+attempt_answers\s*\(attempt_id,\s*question_id\)/i);
});
