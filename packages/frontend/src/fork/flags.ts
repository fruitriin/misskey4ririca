/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { instance } from '@/instance.js';

type ForkMetaShape = {
	fork?: {
		flags?: Record<string, boolean>;
	};
};

export function isForkFlagEnabled(name: string): boolean {
	return (instance as unknown as ForkMetaShape).fork?.flags?.[name] === true;
}
