'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const { zipRead, zipWrite } = require('../../_work/sb3lib.js');
const { validate } = require('../validate.cjs');
const patch = require('../patches/report-repairs-round11.cjs');
const [input, output] = process.argv.slice(2);
assert(input && output);
assert.notEqual(path.resolve(input), path.resolve(output));
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
assert.equal(hash(fs.readFileSync(input)), 'bd6d4a76a719cb479d7423b96dce928a0b09bcba15abd096c7f4956253d74b1e');
const entries = zipRead(input), entry = entries.find((x) => x.name === 'project.json'), p = JSON.parse(entry.data);
const changes = patch.apply(p);
validate(p, entries);
p.meta.agent = 'MiniPy v5.4 round11';
entry.data = Buffer.from(JSON.stringify(p));
zipWrite(entries, output);
console.log(JSON.stringify({ changes, sha256: hash(fs.readFileSync(output)), bytes: fs.statSync(output).size }, null, 2));

