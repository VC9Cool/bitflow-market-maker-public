import { spawnSync } from 'child_process';
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { expect, it } from 'vitest';

it('explains when an empty shell POOL_ID hides the configured pool', () => {
  const directory = mkdtempSync(join(tmpdir(), 'bitflow-tick-env-'));
  const profile = join(directory, '.env.test');
  writeFileSync(profile, 'POOL_ID=configured-pool\n');
  try {
    const result = spawnSync(
      process.execPath,
      ['--import', 'tsx', 'src/index.ts', '--once', '--env', profile],
      {
        encoding: 'utf8',
        timeout: 30_000,
        env: {
          ...process.env,
          EXECUTION_MODE: 'dry_run',
          POOL_ID: '',
          SIGNER_ADDRESS: '',
          SIGNER_KEY: '',
          BFF_API_BASE_URL: 'http://127.0.0.1:1',
          STACKS_NODE_URL: 'http://127.0.0.1:1',
        },
      },
    );
    expect(result.error).toBeUndefined();
    expect(`${result.stdout}\n${result.stderr}`).toContain('empty POOL_ID in the shell');
    expect(result.status).toBe(2);
  } finally {
    unlinkSync(profile);
    rmdirSync(directory);
  }
}, 35_000);
