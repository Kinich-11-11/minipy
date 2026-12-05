'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const { zipRead, zipWrite } = require('../../_work/sb3lib.js');
const { validate } = require('../validate.cjs');
const patch = require('../patches/report-repairs-round12.cjs');
const [input, output] = process.argv.slice(2);
assert(input && output);
assert.notEqual(path.resolve(input), path.resolve(output));
const hash = (b) => crypto.createHash('sha256').update(b).digest('hex');
assert.equal(hash(fs.readFileSync(input)), 'fee32667336703295a51334dcf0b5f61ab82aeacce7248f4558c7352660f4514');
const entries = zipRead(input), entry = entries.find((x) => x.name === 'project.json'), p = JSON.parse(entry.data);
const changes = patch.apply(p);
validate(p, entries);
p.meta.agent = 'MiniPy v5.4 round12';
entry.data = Buffer.from(JSON.stringify(p));
zipWrite(entries, output);
console.log(JSON.stringify({ changes, sha256: hash(fs.readFileSync(output)), bytes: fs.statSync(output).size }, null, 2));

