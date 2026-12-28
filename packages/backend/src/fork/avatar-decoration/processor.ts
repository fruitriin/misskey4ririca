/*
 * SPDX-FileCopyrightText: tpp57
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Inject, Injectable } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import type * as Bull from 'bullmq';
import type { DataSource } from 'typeorm';
import { DI } from '@/di-symbols.js';
import { MiUser } from '@/models/User.js';
import { forkFlags } from '@/fork/flags.js';
import { MiForkRemoteAvatarDecoration } from './entity.js';
import { syncForkRemoteAvatarDecorations } from './sync.js';
import type { ForkAvatarDecorationSyncJobData } from './types.js';

@Injectable()
export class ForkAvatarDecorationSyncProcessorService {
	constructor(
		private readonly moduleRef: ModuleRef,

		@Inject(DI.db)
		private readonly db: DataSource,
	) {
	}

	public async process(job: Bull.Job<ForkAvatarDecorationSyncJobData>): Promise<string> {
		if (!forkFlags.avatar_decoration_federation) return 'disabled';

		const userId = job.data?.userId;
		if (typeof userId !== 'string' || userId.length === 0) return 'invalid';

		const user = await this.db.getRepository(MiUser).findOneBy({ id: userId });
		if (user == null || user.host == null || user.uri == null) return 'skipped';

		const existing = await this.db.getRepository(MiForkRemoteAvatarDecoration).countBy({ userId });
		if (existing > 0) return 'skipped-existing';

		const result = await syncForkRemoteAvatarDecorations(this.moduleRef, this.db, user);
		return result.status;
	}
}
