import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFile, readFile, rm } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const cliPath = resolve('src', 'index.js');

// Helper to run the CLI
const runCli = (args = [], input = '') => {
  return new Promise((resolvePromise) => {
    const proc = spawn('node', [cliPath, ...args]);
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (data) => (stdout += data));
    proc.stderr.on('data', (data) => (stderr += data));
    proc.on('close', (code) => {
      resolvePromise({ code, stdout, stderr });
    });
    if (input) {
      proc.stdin.write(input);
    }
    proc.stdin.end();
  });
};

test('parses JSON from a file and outputs CSV', async (t) => {
  const jsonPath = resolve('tmp-json.json');
  const outPath = resolve('tmp-out.csv');
  const jsonContent = JSON.stringify([
    { name: 'Alice', age: 30 },
    { name: 'Bob', age: 25 }
  ]);
  await writeFile(jsonPath, jsonContent, 'utf8');

  const result = await runCli(['--file', jsonPath, '--out', outPath, '--format', 'csv']);
  assert.equal(result.code, 0);
  const csv = await readFile(outPath, 'utf8');
  assert.match(csv, /name,age/);
  assert.match(csv, /Alice,30/);
  assert.match(csv, /Bob,25/);

  await rm(jsonPath);
  await rm(outPath);
});

test('scrapes a mock HTTP endpoint and returns raw text', async (t) => {
  const { createServer } = await import('node:http');
  const server = createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('scraped payload');
  });

  await new Promise((res) => server.listen(0, res));
  const port = server.address().port;
  const url = `http://127.0.0.1:${port}`;

  const result = await runCli(['--url', url]);
  assert.equal(result.code, 0);
  assert.equal(result.stdout.trim(), 'scraped payload');

  server.close();
});
