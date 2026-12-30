#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { stdin, stdout, exit, argv } from 'node:process';

// Simple format detectors
const detectFormat = (data, ext) => {
  if (ext === '.json' || data.trim().startsWith('{')) return 'json';
  if (ext === '.csv' || data.includes(',')) return 'csv';
  if (ext === '.xml' || data.trim().startsWith('<')) return 'xml';
  return 'text';
};

const parseJSON = (text) => JSON.parse(text);
const serializeJSON = (obj) => JSON.stringify(obj, null, 2);

// CSV ↔ JSON (very naive, header‑first rows)
const parseCSV = (text) => {
  const [headerLine, ...rows] = text.trim().split(/\r?
/);
  const headers = headerLine.split(',').map(h => h.trim());
  return rows.map(r => {
    const values = r.split(',').map(v => v.trim());
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']));
  });
};

const serializeCSV = (arr) => {
  if (!Array.isArray(arr) || arr.length === 0) return '';
  const headers = Object.keys(arr[0]);
  const lines = arr.map(obj => headers.map(h => obj[h] ?? '').join(','));
  return [headers.join(','), ...lines].join('
');
};

// Minimal XML → JSON (only element text, no attributes)
const parseXML = (text) => {
  const tagRegex = /<([^\/\s>]+)>([^<]*)<\/\1>/g;
  const result = {};
  let match;
  while ((match = tagRegex.exec(text)) !== null) {
    result[match[1]] = match[2];
  }
  return result;
};

const serializeXML = (obj) => {
  return Object.entries(obj)
    .map(([k, v]) => `<${k}>${v}</${k}>`)
    .join('');
};

const fetchUrl = (url) => new Promise((resolve, reject) => {
  const lib = url.startsWith('https') ? httpsRequest : httpRequest;
  lib(url, (res) => {
    if (res.statusCode && res.statusCode >= 400) {
      reject(new Error(`HTTP ${res.statusCode}`));
      return;
    }
    let data = '';
    res.setEncoding('utf8');
    res.on('data', chunk => data += chunk);
    res.on('end', () => resolve(data));
  }).on('error', reject);
});

// CLI argument parsing (very lightweight)
const args = {};
for (let i = 2; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--file' && argv[i + 1]) { args.file = argv[++i]; }
  else if (a === '--url' && argv[i + 1]) { args.url = argv[++i]; }
  else if (a === '--out' && argv[i + 1]) { args.out = argv[++i]; }
  else if (a === '--format' && argv[i + 1]) { args.format = argv[++i]; }
}

const main = async () => {
  try {
    let rawData = '';
    if (args.url) {
      rawData = await fetchUrl(args.url);
    } else if (args.file) {
      const filePath = resolve(args.file);
      rawData = await readFile(filePath, 'utf8');
    } else {
      // read from stdin
      rawData = await new Promise((res, rej) => {
        let data = '';
        stdin.setEncoding('utf8');
        stdin.on('data', chunk => data += chunk);
        stdin.on('end', () => res(data));
        stdin.on('error', rej);
      });
    }

    const ext = args.file ? args.file.slice(args.file.lastIndexOf('.')) : '';
    const detected = detectFormat(rawData, ext);
    const targetFormat = args.format || detected;

    let parsed;
    switch (detected) {
      case 'json':
        parsed = parseJSON(rawData);
        break;
      case 'csv':
        parsed = parseCSV(rawData);
        break;
      case 'xml':
        parsed = parseXML(rawData);
        break;
      default:
        parsed = rawData;
    }

    let output;
    switch (targetFormat) {
      case 'json':
        output = typeof parsed === 'string' ? parsed : serializeJSON(parsed);
        break;
      case 'csv':
        output = typeof parsed === 'string' ? parsed : serializeCSV(parsed);
        break;
      case 'xml':
        output = typeof parsed === 'string' ? parsed : serializeXML(parsed);
        break;
      default:
        output = typeof parsed === 'string' ? parsed : String(parsed);
    }

    if (args.out) {
      const outPath = resolve(args.out);
      await writeFile(outPath, output, 'utf8');
    } else {
      stdout.write(output);
    }

    exit(0);
  } catch (e) {
    console.error('Error:', e.message);
    exit(1);
  }
};

await main();
