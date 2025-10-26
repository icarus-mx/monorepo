#!/usr/bin/env node

import { convertDiagrams } from '../lib/index.js';
import { parseArgs } from 'node:util';
import { resolve } from 'node:path';

const { values } = parseArgs({
  options: {
    input: {
      type: 'string',
      short: 'i',
      default: 'mmd'
    },
    output: {
      type: 'string',
      short: 'o',
      default: 'pdf'
    },
    help: {
      type: 'boolean',
      short: 'h'
    }
  }
});

if (values.help) {
  console.log(`
╭─────────────────────────────────────────╮
│  Vandeley - Mermaid Diagram Converter  │
│  by Icarus MX                           │
╰─────────────────────────────────────────╯

Usage: vandeley [options]

Options:
  -i, --input <dir>   Input directory containing .mmd files (default: "mmd")
  -o, --output <dir>  Output directory for .pdf files (default: "pdf")
  -h, --help          Show this help message

Examples:
  vandeley                              # Convert mmd/ → pdf/
  vandeley -i diagrams -o exports       # Convert diagrams/ → exports/
  vandeley -i src/docs -o dist/pdf      # Custom paths
`);
  process.exit(0);
}

const inputDir = resolve(process.cwd(), values.input);
const outputDir = resolve(process.cwd(), values.output);

try {
  await convertDiagrams(inputDir, outputDir);
} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
