'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { zipRead, zipWrite } = require('../../_work/sb3lib.js');
const { validate } = require('../validate.cjs');
const patch = require('../patches/report-repairs-round22.cjs');

const [input, output] = process.argv.slice(2);
assert(input && output, 'Usage: node v5/tools/build-report-repairs-round22.cjs INPUT.sb3 OUTPUT.sb3');
assert.notEqual(path.resolve(input), path.resolve(output));
const digest = data => createHash('sha256').update(data).digest('hex');
assert.equal(digest(fs.readFileSync(input)),
  'ddc0c9165c419b2baefbb7c9b76c614b48d9c11a070ae93c384acd87c836af65',
  'Round 22 requires the Round 21 build');

const entries = zipRead(input);
const entry = entries.find(item => item.name === 'project.json');
const project = JSON.parse(entry.data);
const changes = {
  repairs: patch.apply(project),
  sequences: require("../patches/seq22.cjs").apply(project),
  control: require("../patches/control22.cjs").apply(project),
  writeback: require("../patches/writeback22.cjs").apply(project),
  rounding: require("../patches/round22.cjs").apply(project),
  strings: require("../patches/strings22.cjs").apply(project),
  compare: require("../patches/compare22.cjs").apply(project),
  chain: require("../patches/chain22.cjs").apply(project),
};
validate(project, entries);
project.meta.agent = 'MiniPy v5.4 / common regression repairs round22';
entry.data = Buffer.from(JSON.stringify(project));
zipWrite(entries, output);
console.log(JSON.stringify({
  changes,
  sha256: digest(fs.readFileSync(output)),
  bytes: fs.statSync(output).size
}, null, 2));
