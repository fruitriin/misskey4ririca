/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
	MiForkRemoteAvatarDecoration,
	MiForkRemoteAvatarDecorationHostSync,
	MiForkRemoteAvatarDecorationSync,
} from '@/fork/avatar-decoration/entity.js';
import { MiForkAnnualRecap } from '@/fork/annual-recap/entity.js';

/** postgres.ts の entities に足すフォーク用エンティティ。 */
export const forkEntities = [
	MiForkRemoteAvatarDecoration,
	MiForkRemoteAvatarDecorationSync,
	MiForkRemoteAvatarDecorationHostSync,
	MiForkAnnualRecap,
];
