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
import { MiForkTranslationConfig } from '@/fork/translation/entity.js';
import { MiForkMultipartUpload } from '@/fork/multipart-upload/entity.js';
import { MiForkAvatarDecorationImport } from '@/fork/avatar-decoration-import/entity.js';
import { MiForkEmailValidationLog, MiForkSecurityConfig, MiForkSignupIpLog } from '@/fork/security/entity.js';

/** postgres.ts の entities に足すフォーク用エンティティ。 */
export const forkEntities = [
	MiForkRemoteAvatarDecoration,
	MiForkRemoteAvatarDecorationSync,
	MiForkRemoteAvatarDecorationHostSync,
	MiForkAnnualRecap,
	MiForkTranslationConfig,
	MiForkMultipartUpload,
	MiForkAvatarDecorationImport,
	MiForkSecurityConfig,
	MiForkSignupIpLog,
	MiForkEmailValidationLog,
];
