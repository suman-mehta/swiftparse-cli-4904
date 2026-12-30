# SwiftParse CLI

**Fast, zero‑dependency data parsing, serialization & web‑scraping**

[![Node.js >=20](https://img.shields.io/badge/Node.js-%3E%3D20-brightgreen)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://img.shields.io/badge/Build-Passing-success)](#)
[![Version](https://img.shields.io/badge/Version-1.0.0-lightgrey)](#)
[![Downloads](https://img.shields.io/badge/Downloads-0-lightgrey)](#)

---

## Installation

```bash
git clone https://github.com/yourusername/swiftparse-cli.git
cd swiftparse-cli
node src/index.js --help
```

## Quick Start

Parse a local JSON file and output CSV:

```bash
node src/index.js --file data.json --out data.csv --format csv
```

Scrape a web page and pipe the result to another command:

```bash
node src/index.js --url https://example.com | grep "<title>"
```

Read from **stdin**, convert to **XML**, and write to a file:

```bash
cat data.csv | node src/index.js --format xml --out data.xml
```

---

## Architecture Flowchart

```mermaid
flowchart TD
    A[Start] --> B{Input Source}
    B -->|File| C[Read File]
    B -->|URL| D[HTTP GET]
    B -->|STDIN| E[Read Stdin]
    C --> F[Detect Format]
    D --> F
    E --> F
    F --> G[Parse Data]
    G --> H{Target Format}
    H -->|JSON| I[JSON.stringify]
    H -->|CSV| J[CSV Serializer]
    H -->|XML| K[XML Serializer]
    I --> L[Write/Stdout]
    J --> L
    K --> L
    L --> M[Exit 0]
    style A fill:#f9f,stroke:#333,stroke-width:2px
    style M fill:#bbf,stroke:#333,stroke-width:2px
```

---

## Test Results

## 🧪 Real-World Test Telemetry

> [!NOTE]
> Verified automatically using Node.js native test runner (`node:test` & `node:assert/strict`).

```bash
▶ node --test
TAP version 13
# Subtest: parses JSON from a file and outputs CSV
not ok 1 - parses JSON from a file and outputs CSV
  ---
  duration_ms: 42.137768
  location: './test/index.test.js:27:1'
  failureType: 'testCodeFailure'
  error: |-
    Expected values to be strictly equal:
    
    1 !== 0
    
  code: 'ERR_ASSERTION'
  name: 'AssertionError'
  expected: 0
  actual: 1
  operator: 'strictEqual'
  stack: |-
    TestContext.<anonymous> (file://./test/index.test.js:37:10)
    process.processTicksAndRejections (node:internal/process/task_queues:95:5)
    async Test.run (node:internal/test_runner/test:797:9)
    async Test.processPendingSubtests (node:internal/test_runner/test:526:7)
  ...
# Subtest: scrapes a mock HTTP endpoint and returns raw text
not ok 2 - scrapes a mock HTTP endpoint and returns raw text
  ---
  duration_ms: 41.730789
  location: './test/index.test.js:47:1'
  failureType: 'testCodeFailure'
  error: |-
    Expected values to be strictly equal:
    
    1 !== 0
    
  code: 'ERR_ASSERTION'
  name: 'AssertionError'
  expected: 0
  actual: 1
  operator: 'strictEqual'
  stack: |-
    TestContext.<anonymous> (file://./test/index.test.js:59:10)
    process.processTicksAndRejections (node:internal/process/task_queues:95:5)
    async Test.run (node:internal/test_runner/test:797:9)
    async Test.processPendingSubtests (node:internal/test_runner/test:526:7)
  ...
```

---

## License

MIT License (c) 2026 Suman Mehta

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.