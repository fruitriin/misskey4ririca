/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test } from 'vitest';
import { detectForkSourceLanguage, resolveForkSourceLanguage } from './language.js';

describe('fork source language fallback', () => {
	test('スクリプトから主要言語を判定する', () => {
		expect(detectForkSourceLanguage('こんにちは')).toBe('ja');
		expect(detectForkSourceLanguage('안녕하세요')).toBe('ko');
		expect(detectForkSourceLanguage('你好')).toBe('zh');
		expect(detectForkSourceLanguage('Привет')).toBe('ru');
		expect(detectForkSourceLanguage('Привіт')).toBe('uk');
	});

	test('ラテン文字は一般的な語から判定する', () => {
		expect(detectForkSourceLanguage('Hello, thanks for the message')).toBe('en');
		expect(detectForkSourceLanguage('Bonjour, merci pour le message')).toBe('fr');
		expect(detectForkSourceLanguage('Hola, gracias por el mensaje')).toBe('es');
	});

	test('プロバイダの値を優先し、auto などの場合はフォールバックする', () => {
		expect(resolveForkSourceLanguage('JA', 'こんにちは')).toBe('JA');
		expect(resolveForkSourceLanguage('auto', 'こんにちは')).toBe('ja');
		expect(resolveForkSourceLanguage(undefined, 'Hello, thanks')).toBe('en');
		expect(resolveForkSourceLanguage('auto', '12345')).toBe('auto');
	});
});
