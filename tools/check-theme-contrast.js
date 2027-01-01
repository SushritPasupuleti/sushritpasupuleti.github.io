#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const themePath = path.resolve(__dirname, '..', 'web/src/terminal-theme.ts');
const source = fs.readFileSync(themePath, 'utf8');
const foregroundTokens = ['text', 'textBright', 'muted', 'dim', 'green', 'cyan'];
const backgroundTokens = ['bg', 'surface'];
const errors = [];

function parsePalette(name) {
	const match = source.match(new RegExp(`export const ${name} = \\{([\\s\\S]*?)\\n\\};`));
	if (!match) throw new Error(`Could not find ${name} in ${themePath}`);
	const palette = Object.fromEntries(
		[...match[1].matchAll(/(\w+):\s*["'](#[\da-fA-F]{3}|#[\da-fA-F]{6})["']/g)]
			.map(([, key, value]) => [key, value]),
	);
	for (const token of [...foregroundTokens, ...backgroundTokens]) {
		if (!palette[token]) throw new Error(`Could not parse ${name}.${token} as a hex color`);
	}
	return palette;
}

function luminance(hex) {
	let raw = hex.slice(1);
	if (raw.length === 3) raw = [...raw].map((digit) => digit + digit).join('');
	const channels = [0, 2, 4].map((offset) => parseInt(raw.slice(offset, offset + 2), 16) / 255);
	const linear = channels.map((channel) => channel <= 0.04045
		? channel / 12.92
		: ((channel + 0.055) / 1.055) ** 2.4);
	return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function ratio(foreground, background) {
	const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
	return (values[0] + 0.05) / (values[1] + 0.05);
}

try {
	for (const mode of ['darkPalette', 'lightPalette']) {
		const palette = parsePalette(mode);
		for (const foreground of foregroundTokens) {
			for (const background of backgroundTokens) {
				const measured = ratio(palette[foreground], palette[background]);
				const result = `${mode}.${foreground} ${palette[foreground]} on ${background} ${palette[background]}: ${measured.toFixed(2)}:1`;
				if (measured < 4.5) errors.push(`${result} (below 4.5:1 normal-text threshold)`);
				else console.log(`PASS ${result}`);
			}
		}
	}
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}

if (errors.length) {
	console.error(`Theme contrast check failed (${errors.length} pair${errors.length === 1 ? '' : 's'}):`);
	for (const error of errors) console.error(`- ${error}`);
	process.exitCode = 1;
} else if (process.exitCode !== 1) {
	console.log(`Theme palette contrast check passed for ${foregroundTokens.length} foreground tokens on ${backgroundTokens.length} base surfaces in both modes.`);
}
