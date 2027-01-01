#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const requiredFiles = [
	'index.html',
	'blogs.html',
	'reading-list.html',
	'404.html',
	'feed.xml',
	'resume/resume.pdf',
];
const inspectedHtml = ['index.html', 'blogs.html', 'reading-list.html', '404.html'];
const errors = [];

function exists(relativePath) {
	return fs.existsSync(path.join(root, relativePath));
}

for (const relativePath of requiredFiles) {
	if (!exists(relativePath)) errors.push(`Missing required Pages file: ${relativePath}`);
}

function resolveLocalReference(page, reference) {
	const clean = reference.replace(/&amp;/g, '&').trim();
	if (!clean || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(clean)) return null;
	const withoutQuery = clean.split(/[?#]/, 1)[0];
	if (!withoutQuery) return null;
	let decoded;
	try { decoded = decodeURIComponent(withoutQuery); }
	catch { return `Invalid URL encoding in ${page}: ${reference}`; }
	const pageDir = path.posix.dirname(page);
	const normalized = path.posix.normalize(decoded.startsWith('/')
		? decoded.slice(1)
		: path.posix.join(pageDir === '.' ? '' : pageDir, decoded));
	if (normalized === '..' || normalized.startsWith('../')) return null;
	const candidates = [normalized];
	if (!path.posix.extname(normalized)) {
		candidates.push(`${normalized}.html`, path.posix.join(normalized, 'index.html'));
	} else if (normalized.endsWith('/')) {
		candidates.push(path.posix.join(normalized, 'index.html'));
	}
	if (!candidates.some((candidate) => exists(candidate))) {
		return `Missing local reference from ${page}: ${reference} (checked ${candidates.join(', ')})`;
	}
	return null;
}

for (const page of inspectedHtml) {
	if (!exists(page)) continue;
	const html = fs.readFileSync(path.join(root, page), 'utf8');
	const attrPattern = /\b(?:href|src|poster)\s*=\s*(["'])(.*?)\1/gi;
	for (const match of html.matchAll(attrPattern)) {
		const problem = resolveLocalReference(page, match[2]);
		if (problem) errors.push(problem);
	}
}

const resumeCheck = spawnSync(process.execPath, [path.join(root, 'resume/generate.js'), '--check'], {
	cwd: root,
	encoding: 'utf8',
});
if (resumeCheck.error) {
	errors.push(`Could not run résumé parity check: ${resumeCheck.error.message}`);
} else if (resumeCheck.status !== 0) {
	const detail = `${resumeCheck.stdout || ''}${resumeCheck.stderr || ''}`.trim();
	errors.push(`Résumé parity check failed${detail ? `:\n${detail}` : '.'}`);
}

if (errors.length) {
	console.error(`Repository parity check failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):`);
	for (const error of errors) console.error(`- ${error}`);
	process.exitCode = 1;
} else {
	console.log(`Repository parity check passed: ${requiredFiles.length} required files, local references in ${inspectedHtml.length} Pages entry files, résumé output current.`);
}
