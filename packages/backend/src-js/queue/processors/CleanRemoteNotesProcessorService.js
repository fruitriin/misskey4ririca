function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { setTimeout } from "node:timers/promises";
import { Inject, Injectable } from "@nestjs/common";
import { DataSource, IsNull, LessThan, QueryFailedError, Not } from "typeorm";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../../core/IdService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class CleanRemoteNotesProcessorService {
    meta;
    notesRepository;
    db;
    idService;
    queueLoggerService;
    logger;
    constructor(meta, notesRepository, db, idService, queueLoggerService){
        this.meta = meta;
        this.notesRepository = notesRepository;
        this.db = db;
        this.idService = idService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('clean-remote-notes');
    }
    computeProgress(minId, maxId, cursorLeft) {
        const minTs = this.idService.parse(minId).date.getTime();
        const maxTs = this.idService.parse(maxId).date.getTime();
        const cursorTs = this.idService.parse(cursorLeft).date.getTime();
        return (cursorTs - minTs) / (maxTs - minTs) * 100;
    }
    async process(job) {
        const getConfig = ()=>{
            return {
                enabled: this.meta.enableRemoteNotesCleaning,
                maxDuration: this.meta.remoteNotesCleaningMaxProcessingDurationInMinutes * 60 * 1000,
                // The date limit for the newest note to be considered for deletion.
                // All notes newer than this limit will always be retained.
                newestLimit: this.idService.gen(Date.now() - 1000 * 60 * 60 * 24 * this.meta.remoteNotesCleaningExpiryDaysForEachNotes)
            };
        };
        const initialConfig = getConfig();
        if (!this.meta.enableRemoteNotesCleaning) {
            this.logger.info('Remote notes cleaning is disabled, skipping...');
            return {
                deletedCount: 0,
                oldest: null,
                newest: null,
                skipped: true,
                transientErrors: 0
            };
        }
        this.logger.info('cleaning remote notes...');
        const startAt = Date.now();
        //#region queries
        // The condition for removing the notes.
        // The note must be:
        // - old enough (older than the newestLimit)
        // - a remote note (userHost is not null).
        // - not have clipped
        // - not have pinned on the user profile
        // - not has been favorite by any user
        const removalCriteria = [
            'note."id" < :newestLimit',
            'note."clippedCount" = 0',
            'note."pageCount" = 0',
            'note."userHost" IS NOT NULL',
            'NOT EXISTS (SELECT 1 FROM user_note_pining WHERE "noteId" = note."id")',
            'NOT EXISTS (SELECT 1 FROM note_favorite WHERE "noteId" = note."id")',
            'NOT EXISTS (SELECT 1 FROM note_reaction INNER JOIN "user" ON note_reaction."userId" = "user".id WHERE note_reaction."noteId" = note."id" AND "user"."host" IS NULL)'
        ].join(' AND ');
        const minId = (await this.notesRepository.createQueryBuilder('note').select('MIN(note.id)', 'minId').where({
            id: LessThan(initialConfig.newestLimit),
            userHost: Not(IsNull()),
            replyId: IsNull(),
            renoteId: IsNull()
        }).getRawOne())?.minId;
        if (!minId) {
            this.logger.info('No notes can possibly be deleted, skipping...');
            return {
                deletedCount: 0,
                oldest: null,
                newest: null,
                skipped: false,
                transientErrors: 0
            };
        }
        // start with a conservative limit and adjust it based on the query duration
        const minimumLimit = 10;
        let currentLimit = 100;
        let cursorLeft = '0';
        const candidateNotesCteName = 'candidate_notes';
        // tree walk down all root notes, short-circuit when the first unremovable note is found
        const candidateNotesQueryBase = this.notesRepository.createQueryBuilder('note').select('note."id"', 'id').addSelect('note."replyId"', 'replyId').addSelect('note."renoteId"', 'renoteId').addSelect('note."id"', 'rootId').addSelect('TRUE', 'isRemovable').addSelect('TRUE', 'isBase').where('note."id" > :cursorLeft').andWhere(removalCriteria).andWhere({
            replyId: IsNull(),
            renoteId: IsNull()
        });
        const candidateNotesQueryInductive = this.notesRepository.createQueryBuilder('note').select('note.id', 'id').addSelect('note."replyId"', 'replyId').addSelect('note."renoteId"', 'renoteId').addSelect('parent."rootId"', 'rootId').addSelect(removalCriteria, 'isRemovable').addSelect('FALSE', 'isBase').innerJoin(candidateNotesCteName, 'parent', 'parent."id" = note."replyId" OR parent."id" = note."renoteId"').where('parent."isRemovable" = TRUE');
        // A note tree can be deleted if there are no unremovable rows with the same rootId.
        //
        // `candidate_notes` will have the following structure after recursive query (some columns omitted):
        // After performing a LEFT JOIN with `candidate_notes` as `unremovable`,
        // the note tree containing unremovable notes will be anti-joined.
        // For removable rows, the `unremovable` columns will have `NULL` values.
        // | id  | rootId | isRemovable |
        // |-----|--------|-------------|
        // | aaa | aaa    | TRUE        |
        // | bbb | aaa    | FALSE       |
        // | ccc | aaa    | FALSE       |
        // | ddd | ddd    | TRUE        |
        // | eee | ddd    | TRUE        |
        // | fff | fff    | TRUE        |
        // | ggg | ggg    | FALSE       |
        //
        const candidateNotesQuery = ({ limit })=>this.db.createQueryBuilder().select(`"${candidateNotesCteName}"."id"`, 'id').addSelect('unremovable."id" IS NULL', 'isRemovable').addSelect(`BOOL_OR("${candidateNotesCteName}"."isBase")`, 'isBase').addCommonTableExpression(`((SELECT "base".* FROM (${candidateNotesQueryBase.orderBy('note.id', 'ASC').limit(limit).getQuery()}) AS "base") UNION ${candidateNotesQueryInductive.getQuery()})`, candidateNotesCteName, {
                recursive: true
            }).from(candidateNotesCteName, candidateNotesCteName).leftJoin(candidateNotesCteName, 'unremovable', `unremovable."rootId" = "${candidateNotesCteName}"."rootId" AND unremovable."isRemovable" = FALSE`).groupBy(`"${candidateNotesCteName}"."id"`).addGroupBy('unremovable."id" IS NULL');
        const stats = {
            deletedCount: 0,
            oldest: null,
            newest: null
        };
        let lowThroughputWarned = false;
        let transientErrors = 0;
        for(;;){
            const { enabled, maxDuration, newestLimit } = getConfig();
            if (!enabled) {
                this.logger.info('Remote notes cleaning is disabled, processing stopped...');
                break;
            }
            //#region check time
            const batchBeginAt = Date.now();
            const elapsed = batchBeginAt - startAt;
            const progress = this.computeProgress(minId, newestLimit, cursorLeft > minId ? cursorLeft : minId);
            if (elapsed >= maxDuration) {
                job.log(`Reached maximum duration of ${maxDuration}ms, stopping... (last cursor: ${cursorLeft}, final progress ${progress}%)`);
                job.updateProgress(100);
                break;
            }
            const wallClockUsage = elapsed / maxDuration;
            if (wallClockUsage > 0.5 && progress < 50 && !lowThroughputWarned) {
                const msg = `Not projected to finish in time! (wall clock usage ${wallClockUsage * 100}% at ${progress}%, current limit ${currentLimit})`;
                this.logger.warn(msg);
                job.log(msg);
                lowThroughputWarned = true;
            }
            job.updateProgress(progress);
            //#endregion
            const queryBegin = performance.now();
            let noteIds = null;
            try {
                noteIds = await candidateNotesQuery({
                    limit: currentLimit
                }).setParameters({
                    newestLimit,
                    cursorLeft
                }).getRawMany();
            } catch (e) {
                if (e instanceof QueryFailedError && e.driverError?.code === '57014') {
                    // Statement timeout (maybe suddenly hit a large note tree), if possible, reduce the limit and try again
                    // if not possible, skip the current batch of notes and find the next root note
                    if (currentLimit <= minimumLimit) {
                        job.log('Local note tree complexity is too high, finding next root note...');
                        const idWindow = await this.notesRepository.createQueryBuilder('note').select('id').where('note.id > :cursorLeft').andWhere(removalCriteria).andWhere({
                            replyId: IsNull(),
                            renoteId: IsNull()
                        }).orderBy('note.id', 'ASC').limit(minimumLimit + 1).setParameters({
                            cursorLeft,
                            newestLimit
                        }).getRawMany();
                        job.log(`Skipped note IDs: ${idWindow.slice(0, minimumLimit).map((id)=>id.id).join(', ')}`);
                        const lastId = idWindow.at(minimumLimit)?.id;
                        if (!lastId) {
                            job.log('No more notes to clean.');
                            break;
                        }
                        cursorLeft = lastId;
                        continue;
                    }
                    currentLimit = Math.max(minimumLimit, Math.floor(currentLimit * 0.25));
                    continue;
                }
                throw e;
            }
            if (noteIds.length === 0) {
                job.log('No more notes to clean.');
                break;
            }
            const queryDuration = performance.now() - queryBegin;
            // try to adjust such that each query takes about 1~5 seconds and reasonable NodeJS heap so the task stays responsive
            // this should not oscillate..
            if (queryDuration > 5000 || noteIds.length > 5000) {
                currentLimit = Math.floor(currentLimit * 0.5);
            } else if (queryDuration < 1000 && noteIds.length < 1000) {
                currentLimit = Math.floor(currentLimit * 1.5);
            }
            // clamp to a sane range
            currentLimit = Math.min(Math.max(currentLimit, minimumLimit), 5000);
            const deletableNoteIds = noteIds.filter((result)=>result.isRemovable).map((result)=>result.id);
            if (deletableNoteIds.length > 0) {
                try {
                    await this.notesRepository.delete(deletableNoteIds);
                    for (const id of deletableNoteIds){
                        const t = this.idService.parse(id).date.getTime();
                        if (stats.oldest === null || t < stats.oldest) {
                            stats.oldest = t;
                        }
                        if (stats.newest === null || t > stats.newest) {
                            stats.newest = t;
                        }
                    }
                    stats.deletedCount += deletableNoteIds.length;
                } catch (e) {
                    // check for integrity violation errors (class 23) that might have occurred between the check and the delete
                    // we can safely continue to the next batch
                    if (e instanceof QueryFailedError && e.driverError?.code?.startsWith('23')) {
                        transientErrors++;
                        job.log(`Error deleting notes: ${e} (transient race condition?)`);
                    } else {
                        throw e;
                    }
                }
            }
            cursorLeft = noteIds.filter((result)=>result.isBase).reduce((max, { id })=>id > max ? id : max, cursorLeft);
            job.log(`Deleted ${noteIds.length} notes; ${Date.now() - batchBeginAt}ms`);
            if (process.env.NODE_ENV !== 'test') {
                await setTimeout(Math.min(1000 * 5, queryDuration)); // Wait a moment to avoid overwhelming the db
            }
        }
        ;
        if (transientErrors > 0) {
            const msg = `${transientErrors} transient errors occurred while cleaning remote notes. You may need a second pass to complete the cleaning.`;
            this.logger.warn(msg);
            job.log(msg);
        }
        this.logger.succ('cleaning of remote notes completed.');
        return {
            deletedCount: stats.deletedCount,
            oldest: stats.oldest,
            newest: stats.newest,
            skipped: false,
            transientErrors
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        String,
        String
    ]),
    _ts_metadata("design:returntype", void 0)
], CleanRemoteNotesProcessorService.prototype, "computeProgress", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], CleanRemoteNotesProcessorService.prototype, "process", null);
CleanRemoteNotesProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.notesRepository)),
    _ts_param(2, Inject(DI.db)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof IdService === "undefined" ? Object : IdService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], CleanRemoteNotesProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0NsZWFuUmVtb3RlTm90ZXNQcm9jZXNzb3JTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBzZXRUaW1lb3V0IH0gZnJvbSAnbm9kZTp0aW1lcnMvcHJvbWlzZXMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRGF0YVNvdXJjZSwgSXNOdWxsLCBMZXNzVGhhbiwgUXVlcnlGYWlsZWRFcnJvciwgTm90IH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTWV0YSwgTWlOb3RlLCBOb3Rlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXVlTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL1F1ZXVlTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSAqIGFzIEJ1bGwgZnJvbSAnYnVsbG1xJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIENsZWFuUmVtb3RlTm90ZXNQcm9jZXNzb3JTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLm5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVzUmVwb3NpdG9yeTogTm90ZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXVlTG9nZ2VyU2VydmljZTogUXVldWVMb2dnZXJTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2NsZWFuLXJlbW90ZS1ub3RlcycpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgY29tcHV0ZVByb2dyZXNzKG1pbklkOiBzdHJpbmcsIG1heElkOiBzdHJpbmcsIGN1cnNvckxlZnQ6IHN0cmluZykge1xuXHRcdGNvbnN0IG1pblRzID0gdGhpcy5pZFNlcnZpY2UucGFyc2UobWluSWQpLmRhdGUuZ2V0VGltZSgpO1xuXHRcdGNvbnN0IG1heFRzID0gdGhpcy5pZFNlcnZpY2UucGFyc2UobWF4SWQpLmRhdGUuZ2V0VGltZSgpO1xuXHRcdGNvbnN0IGN1cnNvclRzID0gdGhpcy5pZFNlcnZpY2UucGFyc2UoY3Vyc29yTGVmdCkuZGF0ZS5nZXRUaW1lKCk7XG5cblx0XHRyZXR1cm4gKChjdXJzb3JUcyAtIG1pblRzKSAvIChtYXhUcyAtIG1pblRzKSkgKiAxMDA7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYjxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPj4pOiBQcm9taXNlPHtcblx0XHRkZWxldGVkQ291bnQ6IG51bWJlcjtcblx0XHRvbGRlc3Q6IG51bWJlciB8IG51bGw7XG5cdFx0bmV3ZXN0OiBudW1iZXIgfCBudWxsO1xuXHRcdHNraXBwZWQ6IGJvb2xlYW47XG5cdFx0dHJhbnNpZW50RXJyb3JzOiBudW1iZXI7XG5cdH0+IHtcblx0XHRjb25zdCBnZXRDb25maWcgPSAoKSA9PiB7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRlbmFibGVkOiB0aGlzLm1ldGEuZW5hYmxlUmVtb3RlTm90ZXNDbGVhbmluZyxcblx0XHRcdFx0bWF4RHVyYXRpb246IHRoaXMubWV0YS5yZW1vdGVOb3Rlc0NsZWFuaW5nTWF4UHJvY2Vzc2luZ0R1cmF0aW9uSW5NaW51dGVzICogNjAgKiAxMDAwLCAvLyBDb252ZXJ0IG1pbnV0ZXMgdG8gbWlsbGlzZWNvbmRzXG5cdFx0XHRcdC8vIFRoZSBkYXRlIGxpbWl0IGZvciB0aGUgbmV3ZXN0IG5vdGUgdG8gYmUgY29uc2lkZXJlZCBmb3IgZGVsZXRpb24uXG5cdFx0XHRcdC8vIEFsbCBub3RlcyBuZXdlciB0aGFuIHRoaXMgbGltaXQgd2lsbCBhbHdheXMgYmUgcmV0YWluZWQuXG5cdFx0XHRcdG5ld2VzdExpbWl0OiB0aGlzLmlkU2VydmljZS5nZW4oRGF0ZS5ub3coKSAtICgxMDAwICogNjAgKiA2MCAqIDI0ICogdGhpcy5tZXRhLnJlbW90ZU5vdGVzQ2xlYW5pbmdFeHBpcnlEYXlzRm9yRWFjaE5vdGVzKSksXG5cdFx0XHR9O1xuXHRcdH07XG5cblx0XHRjb25zdCBpbml0aWFsQ29uZmlnID0gZ2V0Q29uZmlnKCk7XG5cdFx0aWYgKCF0aGlzLm1ldGEuZW5hYmxlUmVtb3RlTm90ZXNDbGVhbmluZykge1xuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbygnUmVtb3RlIG5vdGVzIGNsZWFuaW5nIGlzIGRpc2FibGVkLCBza2lwcGluZy4uLicpO1xuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0ZGVsZXRlZENvdW50OiAwLFxuXHRcdFx0XHRvbGRlc3Q6IG51bGwsXG5cdFx0XHRcdG5ld2VzdDogbnVsbCxcblx0XHRcdFx0c2tpcHBlZDogdHJ1ZSxcblx0XHRcdFx0dHJhbnNpZW50RXJyb3JzOiAwLFxuXHRcdFx0fTtcblx0XHR9XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKCdjbGVhbmluZyByZW1vdGUgbm90ZXMuLi4nKTtcblxuXHRcdGNvbnN0IHN0YXJ0QXQgPSBEYXRlLm5vdygpO1xuXG5cdFx0Ly8jcmVnaW9uIHF1ZXJpZXNcblxuXHRcdC8vIFRoZSBjb25kaXRpb24gZm9yIHJlbW92aW5nIHRoZSBub3Rlcy5cblx0XHQvLyBUaGUgbm90ZSBtdXN0IGJlOlxuXHRcdC8vIC0gb2xkIGVub3VnaCAob2xkZXIgdGhhbiB0aGUgbmV3ZXN0TGltaXQpXG5cdFx0Ly8gLSBhIHJlbW90ZSBub3RlICh1c2VySG9zdCBpcyBub3QgbnVsbCkuXG5cdFx0Ly8gLSBub3QgaGF2ZSBjbGlwcGVkXG5cdFx0Ly8gLSBub3QgaGF2ZSBwaW5uZWQgb24gdGhlIHVzZXIgcHJvZmlsZVxuXHRcdC8vIC0gbm90IGhhcyBiZWVuIGZhdm9yaXRlIGJ5IGFueSB1c2VyXG5cdFx0Y29uc3QgcmVtb3ZhbENyaXRlcmlhID0gW1xuXHRcdFx0J25vdGUuXCJpZFwiIDwgOm5ld2VzdExpbWl0Jyxcblx0XHRcdCdub3RlLlwiY2xpcHBlZENvdW50XCIgPSAwJyxcblx0XHRcdCdub3RlLlwicGFnZUNvdW50XCIgPSAwJyxcblx0XHRcdCdub3RlLlwidXNlckhvc3RcIiBJUyBOT1QgTlVMTCcsXG5cdFx0XHQnTk9UIEVYSVNUUyAoU0VMRUNUIDEgRlJPTSB1c2VyX25vdGVfcGluaW5nIFdIRVJFIFwibm90ZUlkXCIgPSBub3RlLlwiaWRcIiknLFxuXHRcdFx0J05PVCBFWElTVFMgKFNFTEVDVCAxIEZST00gbm90ZV9mYXZvcml0ZSBXSEVSRSBcIm5vdGVJZFwiID0gbm90ZS5cImlkXCIpJyxcblx0XHRcdCdOT1QgRVhJU1RTIChTRUxFQ1QgMSBGUk9NIG5vdGVfcmVhY3Rpb24gSU5ORVIgSk9JTiBcInVzZXJcIiBPTiBub3RlX3JlYWN0aW9uLlwidXNlcklkXCIgPSBcInVzZXJcIi5pZCBXSEVSRSBub3RlX3JlYWN0aW9uLlwibm90ZUlkXCIgPSBub3RlLlwiaWRcIiBBTkQgXCJ1c2VyXCIuXCJob3N0XCIgSVMgTlVMTCknLFxuXHRcdF0uam9pbignIEFORCAnKTtcblxuXHRcdGNvbnN0IG1pbklkID0gKGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbm90ZScpXG5cdFx0XHQuc2VsZWN0KCdNSU4obm90ZS5pZCknLCAnbWluSWQnKVxuXHRcdFx0LndoZXJlKHtcblx0XHRcdFx0aWQ6IExlc3NUaGFuKGluaXRpYWxDb25maWcubmV3ZXN0TGltaXQpLFxuXHRcdFx0XHR1c2VySG9zdDogTm90KElzTnVsbCgpKSxcblx0XHRcdFx0cmVwbHlJZDogSXNOdWxsKCksXG5cdFx0XHRcdHJlbm90ZUlkOiBJc051bGwoKSxcblx0XHRcdH0pXG5cdFx0XHQuZ2V0UmF3T25lPHsgbWluSWQ/OiBNaU5vdGVbJ2lkJ10gfT4oKSk/Lm1pbklkO1xuXG5cdFx0aWYgKCFtaW5JZCkge1xuXHRcdFx0dGhpcy5sb2dnZXIuaW5mbygnTm8gbm90ZXMgY2FuIHBvc3NpYmx5IGJlIGRlbGV0ZWQsIHNraXBwaW5nLi4uJyk7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRkZWxldGVkQ291bnQ6IDAsXG5cdFx0XHRcdG9sZGVzdDogbnVsbCxcblx0XHRcdFx0bmV3ZXN0OiBudWxsLFxuXHRcdFx0XHRza2lwcGVkOiBmYWxzZSxcblx0XHRcdFx0dHJhbnNpZW50RXJyb3JzOiAwLFxuXHRcdFx0fTtcblx0XHR9XG5cblx0XHQvLyBzdGFydCB3aXRoIGEgY29uc2VydmF0aXZlIGxpbWl0IGFuZCBhZGp1c3QgaXQgYmFzZWQgb24gdGhlIHF1ZXJ5IGR1cmF0aW9uXG5cdFx0Y29uc3QgbWluaW11bUxpbWl0ID0gMTA7XG5cdFx0bGV0IGN1cnJlbnRMaW1pdCA9IDEwMDtcblx0XHRsZXQgY3Vyc29yTGVmdCA9ICcwJztcblxuXHRcdGNvbnN0IGNhbmRpZGF0ZU5vdGVzQ3RlTmFtZSA9ICdjYW5kaWRhdGVfbm90ZXMnO1xuXG5cdFx0Ly8gdHJlZSB3YWxrIGRvd24gYWxsIHJvb3Qgbm90ZXMsIHNob3J0LWNpcmN1aXQgd2hlbiB0aGUgZmlyc3QgdW5yZW1vdmFibGUgbm90ZSBpcyBmb3VuZFxuXHRcdGNvbnN0IGNhbmRpZGF0ZU5vdGVzUXVlcnlCYXNlID0gdGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJylcblx0XHRcdC5zZWxlY3QoJ25vdGUuXCJpZFwiJywgJ2lkJylcblx0XHRcdC5hZGRTZWxlY3QoJ25vdGUuXCJyZXBseUlkXCInLCAncmVwbHlJZCcpXG5cdFx0XHQuYWRkU2VsZWN0KCdub3RlLlwicmVub3RlSWRcIicsICdyZW5vdGVJZCcpXG5cdFx0XHQuYWRkU2VsZWN0KCdub3RlLlwiaWRcIicsICdyb290SWQnKVxuXHRcdFx0LmFkZFNlbGVjdCgnVFJVRScsICdpc1JlbW92YWJsZScpXG5cdFx0XHQuYWRkU2VsZWN0KCdUUlVFJywgJ2lzQmFzZScpXG5cdFx0XHQud2hlcmUoJ25vdGUuXCJpZFwiID4gOmN1cnNvckxlZnQnKVxuXHRcdFx0LmFuZFdoZXJlKHJlbW92YWxDcml0ZXJpYSlcblx0XHRcdC5hbmRXaGVyZSh7IHJlcGx5SWQ6IElzTnVsbCgpLCByZW5vdGVJZDogSXNOdWxsKCkgfSk7XG5cblx0XHRjb25zdCBjYW5kaWRhdGVOb3Rlc1F1ZXJ5SW5kdWN0aXZlID0gdGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJylcblx0XHRcdC5zZWxlY3QoJ25vdGUuaWQnLCAnaWQnKVxuXHRcdFx0LmFkZFNlbGVjdCgnbm90ZS5cInJlcGx5SWRcIicsICdyZXBseUlkJylcblx0XHRcdC5hZGRTZWxlY3QoJ25vdGUuXCJyZW5vdGVJZFwiJywgJ3Jlbm90ZUlkJylcblx0XHRcdC5hZGRTZWxlY3QoJ3BhcmVudC5cInJvb3RJZFwiJywgJ3Jvb3RJZCcpXG5cdFx0XHQuYWRkU2VsZWN0KHJlbW92YWxDcml0ZXJpYSwgJ2lzUmVtb3ZhYmxlJylcblx0XHRcdC5hZGRTZWxlY3QoJ0ZBTFNFJywgJ2lzQmFzZScpXG5cdFx0XHQuaW5uZXJKb2luKGNhbmRpZGF0ZU5vdGVzQ3RlTmFtZSwgJ3BhcmVudCcsICdwYXJlbnQuXCJpZFwiID0gbm90ZS5cInJlcGx5SWRcIiBPUiBwYXJlbnQuXCJpZFwiID0gbm90ZS5cInJlbm90ZUlkXCInKVxuXHRcdFx0LndoZXJlKCdwYXJlbnQuXCJpc1JlbW92YWJsZVwiID0gVFJVRScpO1xuXG5cdFx0Ly8gQSBub3RlIHRyZWUgY2FuIGJlIGRlbGV0ZWQgaWYgdGhlcmUgYXJlIG5vIHVucmVtb3ZhYmxlIHJvd3Mgd2l0aCB0aGUgc2FtZSByb290SWQuXG5cdFx0Ly9cblx0XHQvLyBgY2FuZGlkYXRlX25vdGVzYCB3aWxsIGhhdmUgdGhlIGZvbGxvd2luZyBzdHJ1Y3R1cmUgYWZ0ZXIgcmVjdXJzaXZlIHF1ZXJ5IChzb21lIGNvbHVtbnMgb21pdHRlZCk6XG5cdFx0Ly8gQWZ0ZXIgcGVyZm9ybWluZyBhIExFRlQgSk9JTiB3aXRoIGBjYW5kaWRhdGVfbm90ZXNgIGFzIGB1bnJlbW92YWJsZWAsXG5cdFx0Ly8gdGhlIG5vdGUgdHJlZSBjb250YWluaW5nIHVucmVtb3ZhYmxlIG5vdGVzIHdpbGwgYmUgYW50aS1qb2luZWQuXG5cdFx0Ly8gRm9yIHJlbW92YWJsZSByb3dzLCB0aGUgYHVucmVtb3ZhYmxlYCBjb2x1bW5zIHdpbGwgaGF2ZSBgTlVMTGAgdmFsdWVzLlxuXHRcdC8vIHwgaWQgIHwgcm9vdElkIHwgaXNSZW1vdmFibGUgfFxuXHRcdC8vIHwtLS0tLXwtLS0tLS0tLXwtLS0tLS0tLS0tLS0tfFxuXHRcdC8vIHwgYWFhIHwgYWFhICAgIHwgVFJVRSAgICAgICAgfFxuXHRcdC8vIHwgYmJiIHwgYWFhICAgIHwgRkFMU0UgICAgICAgfFxuXHRcdC8vIHwgY2NjIHwgYWFhICAgIHwgRkFMU0UgICAgICAgfFxuXHRcdC8vIHwgZGRkIHwgZGRkICAgIHwgVFJVRSAgICAgICAgfFxuXHRcdC8vIHwgZWVlIHwgZGRkICAgIHwgVFJVRSAgICAgICAgfFxuXHRcdC8vIHwgZmZmIHwgZmZmICAgIHwgVFJVRSAgICAgICAgfFxuXHRcdC8vIHwgZ2dnIHwgZ2dnICAgIHwgRkFMU0UgICAgICAgfFxuXHRcdC8vXG5cdFx0Y29uc3QgY2FuZGlkYXRlTm90ZXNRdWVyeSA9ICh7IGxpbWl0IH06IHsgbGltaXQ6IG51bWJlciB9KSA9PiB0aGlzLmRiLmNyZWF0ZVF1ZXJ5QnVpbGRlcigpXG5cdFx0XHQuc2VsZWN0KGBcIiR7Y2FuZGlkYXRlTm90ZXNDdGVOYW1lfVwiLlwiaWRcImAsICdpZCcpXG5cdFx0XHQuYWRkU2VsZWN0KCd1bnJlbW92YWJsZS5cImlkXCIgSVMgTlVMTCcsICdpc1JlbW92YWJsZScpXG5cdFx0XHQuYWRkU2VsZWN0KGBCT09MX09SKFwiJHtjYW5kaWRhdGVOb3Rlc0N0ZU5hbWV9XCIuXCJpc0Jhc2VcIilgLCAnaXNCYXNlJylcblx0XHRcdC5hZGRDb21tb25UYWJsZUV4cHJlc3Npb24oXG5cdFx0XHRcdGAoKFNFTEVDVCBcImJhc2VcIi4qIEZST00gKCR7Y2FuZGlkYXRlTm90ZXNRdWVyeUJhc2Uub3JkZXJCeSgnbm90ZS5pZCcsICdBU0MnKS5saW1pdChsaW1pdCkuZ2V0UXVlcnkoKX0pIEFTIFwiYmFzZVwiKSBVTklPTiAke2NhbmRpZGF0ZU5vdGVzUXVlcnlJbmR1Y3RpdmUuZ2V0UXVlcnkoKX0pYCxcblx0XHRcdFx0Y2FuZGlkYXRlTm90ZXNDdGVOYW1lLFxuXHRcdFx0XHR7IHJlY3Vyc2l2ZTogdHJ1ZSB9LFxuXHRcdFx0KVxuXHRcdFx0LmZyb20oY2FuZGlkYXRlTm90ZXNDdGVOYW1lLCBjYW5kaWRhdGVOb3Rlc0N0ZU5hbWUpXG5cdFx0XHQubGVmdEpvaW4oY2FuZGlkYXRlTm90ZXNDdGVOYW1lLCAndW5yZW1vdmFibGUnLCBgdW5yZW1vdmFibGUuXCJyb290SWRcIiA9IFwiJHtjYW5kaWRhdGVOb3Rlc0N0ZU5hbWV9XCIuXCJyb290SWRcIiBBTkQgdW5yZW1vdmFibGUuXCJpc1JlbW92YWJsZVwiID0gRkFMU0VgKVxuXHRcdFx0Lmdyb3VwQnkoYFwiJHtjYW5kaWRhdGVOb3Rlc0N0ZU5hbWV9XCIuXCJpZFwiYClcblx0XHRcdC5hZGRHcm91cEJ5KCd1bnJlbW92YWJsZS5cImlkXCIgSVMgTlVMTCcpO1xuXG5cdFx0Y29uc3Qgc3RhdHMgPSB7XG5cdFx0XHRkZWxldGVkQ291bnQ6IDAsXG5cdFx0XHRvbGRlc3Q6IG51bGwgYXMgbnVtYmVyIHwgbnVsbCxcblx0XHRcdG5ld2VzdDogbnVsbCBhcyBudW1iZXIgfCBudWxsLFxuXHRcdH07XG5cblx0XHRsZXQgbG93VGhyb3VnaHB1dFdhcm5lZCA9IGZhbHNlO1xuXHRcdGxldCB0cmFuc2llbnRFcnJvcnMgPSAwO1xuXHRcdGZvciAoOzspIHtcblx0XHRcdGNvbnN0IHsgZW5hYmxlZCwgbWF4RHVyYXRpb24sIG5ld2VzdExpbWl0IH0gPSBnZXRDb25maWcoKTtcblx0XHRcdGlmICghZW5hYmxlZCkge1xuXHRcdFx0XHR0aGlzLmxvZ2dlci5pbmZvKCdSZW1vdGUgbm90ZXMgY2xlYW5pbmcgaXMgZGlzYWJsZWQsIHByb2Nlc3Npbmcgc3RvcHBlZC4uLicpO1xuXHRcdFx0XHRicmVhaztcblx0XHRcdH1cblx0XHRcdC8vI3JlZ2lvbiBjaGVjayB0aW1lXG5cdFx0XHRjb25zdCBiYXRjaEJlZ2luQXQgPSBEYXRlLm5vdygpO1xuXG5cdFx0XHRjb25zdCBlbGFwc2VkID0gYmF0Y2hCZWdpbkF0IC0gc3RhcnRBdDtcblxuXHRcdFx0Y29uc3QgcHJvZ3Jlc3MgPSB0aGlzLmNvbXB1dGVQcm9ncmVzcyhtaW5JZCwgbmV3ZXN0TGltaXQsIGN1cnNvckxlZnQgPiBtaW5JZCA/IGN1cnNvckxlZnQgOiBtaW5JZCk7XG5cblx0XHRcdGlmIChlbGFwc2VkID49IG1heER1cmF0aW9uKSB7XG5cdFx0XHRcdGpvYi5sb2coYFJlYWNoZWQgbWF4aW11bSBkdXJhdGlvbiBvZiAke21heER1cmF0aW9ufW1zLCBzdG9wcGluZy4uLiAobGFzdCBjdXJzb3I6ICR7Y3Vyc29yTGVmdH0sIGZpbmFsIHByb2dyZXNzICR7cHJvZ3Jlc3N9JSlgKTtcblx0XHRcdFx0am9iLnVwZGF0ZVByb2dyZXNzKDEwMCk7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB3YWxsQ2xvY2tVc2FnZSA9IGVsYXBzZWQgLyBtYXhEdXJhdGlvbjtcblx0XHRcdGlmICh3YWxsQ2xvY2tVc2FnZSA+IDAuNSAmJiBwcm9ncmVzcyA8IDUwICYmICFsb3dUaHJvdWdocHV0V2FybmVkKSB7XG5cdFx0XHRcdGNvbnN0IG1zZyA9IGBOb3QgcHJvamVjdGVkIHRvIGZpbmlzaCBpbiB0aW1lISAod2FsbCBjbG9jayB1c2FnZSAke3dhbGxDbG9ja1VzYWdlICogMTAwfSUgYXQgJHtwcm9ncmVzc30lLCBjdXJyZW50IGxpbWl0ICR7Y3VycmVudExpbWl0fSlgO1xuXHRcdFx0XHR0aGlzLmxvZ2dlci53YXJuKG1zZyk7XG5cdFx0XHRcdGpvYi5sb2cobXNnKTtcblx0XHRcdFx0bG93VGhyb3VnaHB1dFdhcm5lZCA9IHRydWU7XG5cdFx0XHR9XG5cdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MocHJvZ3Jlc3MpO1xuXHRcdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRcdGNvbnN0IHF1ZXJ5QmVnaW4gPSBwZXJmb3JtYW5jZS5ub3coKTtcblx0XHRcdGxldCBub3RlSWRzID0gbnVsbDtcblxuXHRcdFx0dHJ5IHtcblx0XHRcdFx0bm90ZUlkcyA9IGF3YWl0IGNhbmRpZGF0ZU5vdGVzUXVlcnkoeyBsaW1pdDogY3VycmVudExpbWl0IH0pLnNldFBhcmFtZXRlcnMoXG5cdFx0XHRcdFx0eyBuZXdlc3RMaW1pdCwgY3Vyc29yTGVmdCB9LFxuXHRcdFx0XHQpLmdldFJhd01hbnk8eyBpZDogTWlOb3RlWydpZCddLCBpc1JlbW92YWJsZTogYm9vbGVhbiwgaXNCYXNlOiBib29sZWFuIH0+KCk7XG5cdFx0XHR9IGNhdGNoIChlKSB7XG5cdFx0XHRcdGlmIChlIGluc3RhbmNlb2YgUXVlcnlGYWlsZWRFcnJvciAmJiBlLmRyaXZlckVycm9yPy5jb2RlID09PSAnNTcwMTQnKSB7XG5cdFx0XHRcdFx0Ly8gU3RhdGVtZW50IHRpbWVvdXQgKG1heWJlIHN1ZGRlbmx5IGhpdCBhIGxhcmdlIG5vdGUgdHJlZSksIGlmIHBvc3NpYmxlLCByZWR1Y2UgdGhlIGxpbWl0IGFuZCB0cnkgYWdhaW5cblx0XHRcdFx0XHQvLyBpZiBub3QgcG9zc2libGUsIHNraXAgdGhlIGN1cnJlbnQgYmF0Y2ggb2Ygbm90ZXMgYW5kIGZpbmQgdGhlIG5leHQgcm9vdCBub3RlXG5cdFx0XHRcdFx0aWYgKGN1cnJlbnRMaW1pdCA8PSBtaW5pbXVtTGltaXQpIHtcblx0XHRcdFx0XHRcdGpvYi5sb2coJ0xvY2FsIG5vdGUgdHJlZSBjb21wbGV4aXR5IGlzIHRvbyBoaWdoLCBmaW5kaW5nIG5leHQgcm9vdCBub3RlLi4uJyk7XG5cblx0XHRcdFx0XHRcdGNvbnN0IGlkV2luZG93ID0gYXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdub3RlJylcblx0XHRcdFx0XHRcdFx0LnNlbGVjdCgnaWQnKVxuXHRcdFx0XHRcdFx0XHQud2hlcmUoJ25vdGUuaWQgPiA6Y3Vyc29yTGVmdCcpXG5cdFx0XHRcdFx0XHRcdC5hbmRXaGVyZShyZW1vdmFsQ3JpdGVyaWEpXG5cdFx0XHRcdFx0XHRcdC5hbmRXaGVyZSh7IHJlcGx5SWQ6IElzTnVsbCgpLCByZW5vdGVJZDogSXNOdWxsKCkgfSlcblx0XHRcdFx0XHRcdFx0Lm9yZGVyQnkoJ25vdGUuaWQnLCAnQVNDJylcblx0XHRcdFx0XHRcdFx0LmxpbWl0KG1pbmltdW1MaW1pdCArIDEpXG5cdFx0XHRcdFx0XHRcdC5zZXRQYXJhbWV0ZXJzKHsgY3Vyc29yTGVmdCwgbmV3ZXN0TGltaXQgfSlcblx0XHRcdFx0XHRcdFx0LmdldFJhd01hbnk8eyBpZD86IE1pTm90ZVsnaWQnXSB9PigpO1xuXG5cdFx0XHRcdFx0XHRqb2IubG9nKGBTa2lwcGVkIG5vdGUgSURzOiAke2lkV2luZG93LnNsaWNlKDAsIG1pbmltdW1MaW1pdCkubWFwKGlkID0+IGlkLmlkKS5qb2luKCcsICcpfWApO1xuXG5cdFx0XHRcdFx0XHRjb25zdCBsYXN0SWQgPSBpZFdpbmRvdy5hdChtaW5pbXVtTGltaXQpPy5pZDtcblxuXHRcdFx0XHRcdFx0aWYgKCFsYXN0SWQpIHtcblx0XHRcdFx0XHRcdFx0am9iLmxvZygnTm8gbW9yZSBub3RlcyB0byBjbGVhbi4nKTtcblx0XHRcdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRcdGN1cnNvckxlZnQgPSBsYXN0SWQ7XG5cdFx0XHRcdFx0XHRjb250aW51ZTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0Y3VycmVudExpbWl0ID0gTWF0aC5tYXgobWluaW11bUxpbWl0LCBNYXRoLmZsb29yKGN1cnJlbnRMaW1pdCAqIDAuMjUpKTtcblx0XHRcdFx0XHRjb250aW51ZTtcblx0XHRcdFx0fVxuXHRcdFx0XHR0aHJvdyBlO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAobm90ZUlkcy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0am9iLmxvZygnTm8gbW9yZSBub3RlcyB0byBjbGVhbi4nKTtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHF1ZXJ5RHVyYXRpb24gPSBwZXJmb3JtYW5jZS5ub3coKSAtIHF1ZXJ5QmVnaW47XG5cdFx0XHQvLyB0cnkgdG8gYWRqdXN0IHN1Y2ggdGhhdCBlYWNoIHF1ZXJ5IHRha2VzIGFib3V0IDF+NSBzZWNvbmRzIGFuZCByZWFzb25hYmxlIE5vZGVKUyBoZWFwIHNvIHRoZSB0YXNrIHN0YXlzIHJlc3BvbnNpdmVcblx0XHRcdC8vIHRoaXMgc2hvdWxkIG5vdCBvc2NpbGxhdGUuLlxuXHRcdFx0aWYgKHF1ZXJ5RHVyYXRpb24gPiA1MDAwIHx8IG5vdGVJZHMubGVuZ3RoID4gNTAwMCkge1xuXHRcdFx0XHRjdXJyZW50TGltaXQgPSBNYXRoLmZsb29yKGN1cnJlbnRMaW1pdCAqIDAuNSk7XG5cdFx0XHR9IGVsc2UgaWYgKHF1ZXJ5RHVyYXRpb24gPCAxMDAwICYmIG5vdGVJZHMubGVuZ3RoIDwgMTAwMCkge1xuXHRcdFx0XHRjdXJyZW50TGltaXQgPSBNYXRoLmZsb29yKGN1cnJlbnRMaW1pdCAqIDEuNSk7XG5cdFx0XHR9XG5cdFx0XHQvLyBjbGFtcCB0byBhIHNhbmUgcmFuZ2Vcblx0XHRcdGN1cnJlbnRMaW1pdCA9IE1hdGgubWluKE1hdGgubWF4KGN1cnJlbnRMaW1pdCwgbWluaW11bUxpbWl0KSwgNTAwMCk7XG5cblx0XHRcdGNvbnN0IGRlbGV0YWJsZU5vdGVJZHMgPSBub3RlSWRzLmZpbHRlcihyZXN1bHQgPT4gcmVzdWx0LmlzUmVtb3ZhYmxlKS5tYXAocmVzdWx0ID0+IHJlc3VsdC5pZCk7XG5cdFx0XHRpZiAoZGVsZXRhYmxlTm90ZUlkcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdHRyeSB7XG5cdFx0XHRcdFx0YXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZGVsZXRlKGRlbGV0YWJsZU5vdGVJZHMpO1xuXG5cdFx0XHRcdFx0Zm9yIChjb25zdCBpZCBvZiBkZWxldGFibGVOb3RlSWRzKSB7XG5cdFx0XHRcdFx0XHRjb25zdCB0ID0gdGhpcy5pZFNlcnZpY2UucGFyc2UoaWQpLmRhdGUuZ2V0VGltZSgpO1xuXHRcdFx0XHRcdFx0aWYgKHN0YXRzLm9sZGVzdCA9PT0gbnVsbCB8fCB0IDwgc3RhdHMub2xkZXN0KSB7XG5cdFx0XHRcdFx0XHRcdHN0YXRzLm9sZGVzdCA9IHQ7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHRpZiAoc3RhdHMubmV3ZXN0ID09PSBudWxsIHx8IHQgPiBzdGF0cy5uZXdlc3QpIHtcblx0XHRcdFx0XHRcdFx0c3RhdHMubmV3ZXN0ID0gdDtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRzdGF0cy5kZWxldGVkQ291bnQgKz0gZGVsZXRhYmxlTm90ZUlkcy5sZW5ndGg7XG5cdFx0XHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdFx0XHQvLyBjaGVjayBmb3IgaW50ZWdyaXR5IHZpb2xhdGlvbiBlcnJvcnMgKGNsYXNzIDIzKSB0aGF0IG1pZ2h0IGhhdmUgb2NjdXJyZWQgYmV0d2VlbiB0aGUgY2hlY2sgYW5kIHRoZSBkZWxldGVcblx0XHRcdFx0XHQvLyB3ZSBjYW4gc2FmZWx5IGNvbnRpbnVlIHRvIHRoZSBuZXh0IGJhdGNoXG5cdFx0XHRcdFx0aWYgKGUgaW5zdGFuY2VvZiBRdWVyeUZhaWxlZEVycm9yICYmIGUuZHJpdmVyRXJyb3I/LmNvZGU/LnN0YXJ0c1dpdGgoJzIzJykpIHtcblx0XHRcdFx0XHRcdHRyYW5zaWVudEVycm9ycysrO1xuXHRcdFx0XHRcdFx0am9iLmxvZyhgRXJyb3IgZGVsZXRpbmcgbm90ZXM6ICR7ZX0gKHRyYW5zaWVudCByYWNlIGNvbmRpdGlvbj8pYCk7XG5cdFx0XHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0XHRcdHRocm93IGU7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGN1cnNvckxlZnQgPSBub3RlSWRzLmZpbHRlcihyZXN1bHQgPT4gcmVzdWx0LmlzQmFzZSkucmVkdWNlKChtYXgsIHsgaWQgfSkgPT4gaWQgPiBtYXggPyBpZCA6IG1heCwgY3Vyc29yTGVmdCk7XG5cblx0XHRcdGpvYi5sb2coYERlbGV0ZWQgJHtub3RlSWRzLmxlbmd0aH0gbm90ZXM7ICR7RGF0ZS5ub3coKSAtIGJhdGNoQmVnaW5BdH1tc2ApO1xuXG5cdFx0XHRpZiAocHJvY2Vzcy5lbnYuTk9ERV9FTlYgIT09ICd0ZXN0Jykge1xuXHRcdFx0XHRhd2FpdCBzZXRUaW1lb3V0KE1hdGgubWluKDEwMDAgKiA1LCBxdWVyeUR1cmF0aW9uKSk7IC8vIFdhaXQgYSBtb21lbnQgdG8gYXZvaWQgb3ZlcndoZWxtaW5nIHRoZSBkYlxuXHRcdFx0fVxuXHRcdH07XG5cblx0XHRpZiAodHJhbnNpZW50RXJyb3JzID4gMCkge1xuXHRcdFx0Y29uc3QgbXNnID0gYCR7dHJhbnNpZW50RXJyb3JzfSB0cmFuc2llbnQgZXJyb3JzIG9jY3VycmVkIHdoaWxlIGNsZWFuaW5nIHJlbW90ZSBub3Rlcy4gWW91IG1heSBuZWVkIGEgc2Vjb25kIHBhc3MgdG8gY29tcGxldGUgdGhlIGNsZWFuaW5nLmA7XG5cdFx0XHR0aGlzLmxvZ2dlci53YXJuKG1zZyk7XG5cdFx0XHRqb2IubG9nKG1zZyk7XG5cdFx0fVxuXHRcdHRoaXMubG9nZ2VyLnN1Y2MoJ2NsZWFuaW5nIG9mIHJlbW90ZSBub3RlcyBjb21wbGV0ZWQuJyk7XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0ZGVsZXRlZENvdW50OiBzdGF0cy5kZWxldGVkQ291bnQsXG5cdFx0XHRvbGRlc3Q6IHN0YXRzLm9sZGVzdCxcblx0XHRcdG5ld2VzdDogc3RhdHMubmV3ZXN0LFxuXHRcdFx0c2tpcHBlZDogZmFsc2UsXG5cdFx0XHR0cmFuc2llbnRFcnJvcnMsXG5cdFx0fTtcblx0fVxufVxuIl0sIm5hbWVzIjpbInNldFRpbWVvdXQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRGF0YVNvdXJjZSIsIklzTnVsbCIsIkxlc3NUaGFuIiwiUXVlcnlGYWlsZWRFcnJvciIsIk5vdCIsIkRJIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJDbGVhblJlbW90ZU5vdGVzUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsIm1ldGEiLCJub3Rlc1JlcG9zaXRvcnkiLCJkYiIsImlkU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsImNvbXB1dGVQcm9ncmVzcyIsIm1pbklkIiwibWF4SWQiLCJjdXJzb3JMZWZ0IiwibWluVHMiLCJwYXJzZSIsImRhdGUiLCJnZXRUaW1lIiwibWF4VHMiLCJjdXJzb3JUcyIsInByb2Nlc3MiLCJqb2IiLCJnZXRDb25maWciLCJlbmFibGVkIiwiZW5hYmxlUmVtb3RlTm90ZXNDbGVhbmluZyIsIm1heER1cmF0aW9uIiwicmVtb3RlTm90ZXNDbGVhbmluZ01heFByb2Nlc3NpbmdEdXJhdGlvbkluTWludXRlcyIsIm5ld2VzdExpbWl0IiwiZ2VuIiwiRGF0ZSIsIm5vdyIsInJlbW90ZU5vdGVzQ2xlYW5pbmdFeHBpcnlEYXlzRm9yRWFjaE5vdGVzIiwiaW5pdGlhbENvbmZpZyIsImluZm8iLCJkZWxldGVkQ291bnQiLCJvbGRlc3QiLCJuZXdlc3QiLCJza2lwcGVkIiwidHJhbnNpZW50RXJyb3JzIiwic3RhcnRBdCIsInJlbW92YWxDcml0ZXJpYSIsImpvaW4iLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJzZWxlY3QiLCJ3aGVyZSIsImlkIiwidXNlckhvc3QiLCJyZXBseUlkIiwicmVub3RlSWQiLCJnZXRSYXdPbmUiLCJtaW5pbXVtTGltaXQiLCJjdXJyZW50TGltaXQiLCJjYW5kaWRhdGVOb3Rlc0N0ZU5hbWUiLCJjYW5kaWRhdGVOb3Rlc1F1ZXJ5QmFzZSIsImFkZFNlbGVjdCIsImFuZFdoZXJlIiwiY2FuZGlkYXRlTm90ZXNRdWVyeUluZHVjdGl2ZSIsImlubmVySm9pbiIsImNhbmRpZGF0ZU5vdGVzUXVlcnkiLCJsaW1pdCIsImFkZENvbW1vblRhYmxlRXhwcmVzc2lvbiIsIm9yZGVyQnkiLCJnZXRRdWVyeSIsInJlY3Vyc2l2ZSIsImZyb20iLCJsZWZ0Sm9pbiIsImdyb3VwQnkiLCJhZGRHcm91cEJ5Iiwic3RhdHMiLCJsb3dUaHJvdWdocHV0V2FybmVkIiwiYmF0Y2hCZWdpbkF0IiwiZWxhcHNlZCIsInByb2dyZXNzIiwibG9nIiwidXBkYXRlUHJvZ3Jlc3MiLCJ3YWxsQ2xvY2tVc2FnZSIsIm1zZyIsIndhcm4iLCJxdWVyeUJlZ2luIiwicGVyZm9ybWFuY2UiLCJub3RlSWRzIiwic2V0UGFyYW1ldGVycyIsImdldFJhd01hbnkiLCJlIiwiZHJpdmVyRXJyb3IiLCJjb2RlIiwiaWRXaW5kb3ciLCJzbGljZSIsIm1hcCIsImxhc3RJZCIsImF0IiwiTWF0aCIsIm1heCIsImZsb29yIiwibGVuZ3RoIiwicXVlcnlEdXJhdGlvbiIsIm1pbiIsImRlbGV0YWJsZU5vdGVJZHMiLCJmaWx0ZXIiLCJyZXN1bHQiLCJpc1JlbW92YWJsZSIsImRlbGV0ZSIsInQiLCJzdGFydHNXaXRoIiwiaXNCYXNlIiwicmVkdWNlIiwiZW52IiwiTk9ERV9FTlYiLCJzdWNjIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSx1QkFBdUI7QUFDbEQsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFVBQVUsRUFBRUMsTUFBTSxFQUFFQyxRQUFRLEVBQUVDLGdCQUFnQixFQUFFQyxHQUFHLFFBQVEsVUFBVTtBQUM5RSxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsU0FBUyxRQUFRLDBCQUFzQjtBQUNoRCxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFJOUQsT0FBTyxNQUFNQzs7Ozs7O0lBQ0pDLE9BQWU7SUFFdkIsWUFDQyxBQUNRQyxJQUFZLEVBRXBCLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLEVBQWMsRUFFdEIsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsa0JBQXNDLENBQzdDO2FBVk9KLE9BQUFBO2FBR0FDLGtCQUFBQTthQUdBQyxLQUFBQTthQUVBQyxZQUFBQTthQUNBQyxxQkFBQUE7UUFFUixJQUFJLENBQUNMLE1BQU0sR0FBRyxJQUFJLENBQUNLLGtCQUFrQixDQUFDTCxNQUFNLENBQUNNLGVBQWUsQ0FBQztJQUM5RDtJQUdRQyxnQkFBZ0JDLEtBQWEsRUFBRUMsS0FBYSxFQUFFQyxVQUFrQixFQUFFO1FBQ3pFLE1BQU1DLFFBQVEsSUFBSSxDQUFDUCxTQUFTLENBQUNRLEtBQUssQ0FBQ0osT0FBT0ssSUFBSSxDQUFDQyxPQUFPO1FBQ3RELE1BQU1DLFFBQVEsSUFBSSxDQUFDWCxTQUFTLENBQUNRLEtBQUssQ0FBQ0gsT0FBT0ksSUFBSSxDQUFDQyxPQUFPO1FBQ3RELE1BQU1FLFdBQVcsSUFBSSxDQUFDWixTQUFTLENBQUNRLEtBQUssQ0FBQ0YsWUFBWUcsSUFBSSxDQUFDQyxPQUFPO1FBRTlELE9BQU8sQUFBRUUsQ0FBQUEsV0FBV0wsS0FBSSxJQUFNSSxDQUFBQSxRQUFRSixLQUFJLElBQU07SUFDakQ7SUFFQSxNQUNhTSxRQUFRQyxHQUFzQyxFQU14RDtRQUNGLE1BQU1DLFlBQVk7WUFDakIsT0FBTztnQkFDTkMsU0FBUyxJQUFJLENBQUNuQixJQUFJLENBQUNvQix5QkFBeUI7Z0JBQzVDQyxhQUFhLElBQUksQ0FBQ3JCLElBQUksQ0FBQ3NCLGlEQUFpRCxHQUFHLEtBQUs7Z0JBQ2hGLG9FQUFvRTtnQkFDcEUsMkRBQTJEO2dCQUMzREMsYUFBYSxJQUFJLENBQUNwQixTQUFTLENBQUNxQixHQUFHLENBQUNDLEtBQUtDLEdBQUcsS0FBTSxPQUFPLEtBQUssS0FBSyxLQUFLLElBQUksQ0FBQzFCLElBQUksQ0FBQzJCLHlDQUF5QztZQUN4SDtRQUNEO1FBRUEsTUFBTUMsZ0JBQWdCVjtRQUN0QixJQUFJLENBQUMsSUFBSSxDQUFDbEIsSUFBSSxDQUFDb0IseUJBQXlCLEVBQUU7WUFDekMsSUFBSSxDQUFDckIsTUFBTSxDQUFDOEIsSUFBSSxDQUFDO1lBQ2pCLE9BQU87Z0JBQ05DLGNBQWM7Z0JBQ2RDLFFBQVE7Z0JBQ1JDLFFBQVE7Z0JBQ1JDLFNBQVM7Z0JBQ1RDLGlCQUFpQjtZQUNsQjtRQUNEO1FBRUEsSUFBSSxDQUFDbkMsTUFBTSxDQUFDOEIsSUFBSSxDQUFDO1FBRWpCLE1BQU1NLFVBQVVWLEtBQUtDLEdBQUc7UUFFeEIsaUJBQWlCO1FBRWpCLHdDQUF3QztRQUN4QyxvQkFBb0I7UUFDcEIsNENBQTRDO1FBQzVDLDBDQUEwQztRQUMxQyxxQkFBcUI7UUFDckIsd0NBQXdDO1FBQ3hDLHNDQUFzQztRQUN0QyxNQUFNVSxrQkFBa0I7WUFDdkI7WUFDQTtZQUNBO1lBQ0E7WUFDQTtZQUNBO1lBQ0E7U0FDQSxDQUFDQyxJQUFJLENBQUM7UUFFUCxNQUFNOUIsUUFBUyxDQUFBLE1BQU0sSUFBSSxDQUFDTixlQUFlLENBQUNxQyxrQkFBa0IsQ0FBQyxRQUMzREMsTUFBTSxDQUFDLGdCQUFnQixTQUN2QkMsS0FBSyxDQUFDO1lBQ05DLElBQUlsRCxTQUFTcUMsY0FBY0wsV0FBVztZQUN0Q21CLFVBQVVqRCxJQUFJSDtZQUNkcUQsU0FBU3JEO1lBQ1RzRCxVQUFVdEQ7UUFDWCxHQUNDdUQsU0FBUyxFQUEyQixHQUFJdEM7UUFFMUMsSUFBSSxDQUFDQSxPQUFPO1lBQ1gsSUFBSSxDQUFDUixNQUFNLENBQUM4QixJQUFJLENBQUM7WUFDakIsT0FBTztnQkFDTkMsY0FBYztnQkFDZEMsUUFBUTtnQkFDUkMsUUFBUTtnQkFDUkMsU0FBUztnQkFDVEMsaUJBQWlCO1lBQ2xCO1FBQ0Q7UUFFQSw0RUFBNEU7UUFDNUUsTUFBTVksZUFBZTtRQUNyQixJQUFJQyxlQUFlO1FBQ25CLElBQUl0QyxhQUFhO1FBRWpCLE1BQU11Qyx3QkFBd0I7UUFFOUIsd0ZBQXdGO1FBQ3hGLE1BQU1DLDBCQUEwQixJQUFJLENBQUNoRCxlQUFlLENBQUNxQyxrQkFBa0IsQ0FBQyxRQUN0RUMsTUFBTSxDQUFDLGFBQWEsTUFDcEJXLFNBQVMsQ0FBQyxrQkFBa0IsV0FDNUJBLFNBQVMsQ0FBQyxtQkFBbUIsWUFDN0JBLFNBQVMsQ0FBQyxhQUFhLFVBQ3ZCQSxTQUFTLENBQUMsUUFBUSxlQUNsQkEsU0FBUyxDQUFDLFFBQVEsVUFDbEJWLEtBQUssQ0FBQywyQkFDTlcsUUFBUSxDQUFDZixpQkFDVGUsUUFBUSxDQUFDO1lBQUVSLFNBQVNyRDtZQUFVc0QsVUFBVXREO1FBQVM7UUFFbkQsTUFBTThELCtCQUErQixJQUFJLENBQUNuRCxlQUFlLENBQUNxQyxrQkFBa0IsQ0FBQyxRQUMzRUMsTUFBTSxDQUFDLFdBQVcsTUFDbEJXLFNBQVMsQ0FBQyxrQkFBa0IsV0FDNUJBLFNBQVMsQ0FBQyxtQkFBbUIsWUFDN0JBLFNBQVMsQ0FBQyxtQkFBbUIsVUFDN0JBLFNBQVMsQ0FBQ2QsaUJBQWlCLGVBQzNCYyxTQUFTLENBQUMsU0FBUyxVQUNuQkcsU0FBUyxDQUFDTCx1QkFBdUIsVUFBVSxpRUFDM0NSLEtBQUssQ0FBQztRQUVSLG9GQUFvRjtRQUNwRixFQUFFO1FBQ0Ysb0dBQW9HO1FBQ3BHLHdFQUF3RTtRQUN4RSxrRUFBa0U7UUFDbEUseUVBQXlFO1FBQ3pFLGlDQUFpQztRQUNqQyxpQ0FBaUM7UUFDakMsaUNBQWlDO1FBQ2pDLGlDQUFpQztRQUNqQyxpQ0FBaUM7UUFDakMsaUNBQWlDO1FBQ2pDLGlDQUFpQztRQUNqQyxpQ0FBaUM7UUFDakMsaUNBQWlDO1FBQ2pDLEVBQUU7UUFDRixNQUFNYyxzQkFBc0IsQ0FBQyxFQUFFQyxLQUFLLEVBQXFCLEdBQUssSUFBSSxDQUFDckQsRUFBRSxDQUFDb0Msa0JBQWtCLEdBQ3RGQyxNQUFNLENBQUMsQ0FBQyxDQUFDLEVBQUVTLHNCQUFzQixNQUFNLENBQUMsRUFBRSxNQUMxQ0UsU0FBUyxDQUFDLDRCQUE0QixlQUN0Q0EsU0FBUyxDQUFDLENBQUMsU0FBUyxFQUFFRixzQkFBc0IsV0FBVyxDQUFDLEVBQUUsVUFDMURRLHdCQUF3QixDQUN4QixDQUFDLHdCQUF3QixFQUFFUCx3QkFBd0JRLE9BQU8sQ0FBQyxXQUFXLE9BQU9GLEtBQUssQ0FBQ0EsT0FBT0csUUFBUSxHQUFHLG1CQUFtQixFQUFFTiw2QkFBNkJNLFFBQVEsR0FBRyxDQUFDLENBQUMsRUFDcEtWLHVCQUNBO2dCQUFFVyxXQUFXO1lBQUssR0FFbEJDLElBQUksQ0FBQ1osdUJBQXVCQSx1QkFDNUJhLFFBQVEsQ0FBQ2IsdUJBQXVCLGVBQWUsQ0FBQyx3QkFBd0IsRUFBRUEsc0JBQXNCLGdEQUFnRCxDQUFDLEVBQ2pKYyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUVkLHNCQUFzQixNQUFNLENBQUMsRUFDekNlLFVBQVUsQ0FBQztRQUViLE1BQU1DLFFBQVE7WUFDYmxDLGNBQWM7WUFDZEMsUUFBUTtZQUNSQyxRQUFRO1FBQ1Q7UUFFQSxJQUFJaUMsc0JBQXNCO1FBQzFCLElBQUkvQixrQkFBa0I7UUFDdEIsT0FBUztZQUNSLE1BQU0sRUFBRWYsT0FBTyxFQUFFRSxXQUFXLEVBQUVFLFdBQVcsRUFBRSxHQUFHTDtZQUM5QyxJQUFJLENBQUNDLFNBQVM7Z0JBQ2IsSUFBSSxDQUFDcEIsTUFBTSxDQUFDOEIsSUFBSSxDQUFDO2dCQUNqQjtZQUNEO1lBQ0Esb0JBQW9CO1lBQ3BCLE1BQU1xQyxlQUFlekMsS0FBS0MsR0FBRztZQUU3QixNQUFNeUMsVUFBVUQsZUFBZS9CO1lBRS9CLE1BQU1pQyxXQUFXLElBQUksQ0FBQzlELGVBQWUsQ0FBQ0MsT0FBT2dCLGFBQWFkLGFBQWFGLFFBQVFFLGFBQWFGO1lBRTVGLElBQUk0RCxXQUFXOUMsYUFBYTtnQkFDM0JKLElBQUlvRCxHQUFHLENBQUMsQ0FBQyw0QkFBNEIsRUFBRWhELFlBQVksOEJBQThCLEVBQUVaLFdBQVcsaUJBQWlCLEVBQUUyRCxTQUFTLEVBQUUsQ0FBQztnQkFDN0huRCxJQUFJcUQsY0FBYyxDQUFDO2dCQUNuQjtZQUNEO1lBRUEsTUFBTUMsaUJBQWlCSixVQUFVOUM7WUFDakMsSUFBSWtELGlCQUFpQixPQUFPSCxXQUFXLE1BQU0sQ0FBQ0gscUJBQXFCO2dCQUNsRSxNQUFNTyxNQUFNLENBQUMsbURBQW1ELEVBQUVELGlCQUFpQixJQUFJLEtBQUssRUFBRUgsU0FBUyxpQkFBaUIsRUFBRXJCLGFBQWEsQ0FBQyxDQUFDO2dCQUN6SSxJQUFJLENBQUNoRCxNQUFNLENBQUMwRSxJQUFJLENBQUNEO2dCQUNqQnZELElBQUlvRCxHQUFHLENBQUNHO2dCQUNSUCxzQkFBc0I7WUFDdkI7WUFDQWhELElBQUlxRCxjQUFjLENBQUNGO1lBQ25CLFlBQVk7WUFFWixNQUFNTSxhQUFhQyxZQUFZakQsR0FBRztZQUNsQyxJQUFJa0QsVUFBVTtZQUVkLElBQUk7Z0JBQ0hBLFVBQVUsTUFBTXRCLG9CQUFvQjtvQkFBRUMsT0FBT1I7Z0JBQWEsR0FBRzhCLGFBQWEsQ0FDekU7b0JBQUV0RDtvQkFBYWQ7Z0JBQVcsR0FDekJxRSxVQUFVO1lBQ2IsRUFBRSxPQUFPQyxHQUFHO2dCQUNYLElBQUlBLGFBQWF2RixvQkFBb0J1RixFQUFFQyxXQUFXLEVBQUVDLFNBQVMsU0FBUztvQkFDckUsd0dBQXdHO29CQUN4RywrRUFBK0U7b0JBQy9FLElBQUlsQyxnQkFBZ0JELGNBQWM7d0JBQ2pDN0IsSUFBSW9ELEdBQUcsQ0FBQzt3QkFFUixNQUFNYSxXQUFXLE1BQU0sSUFBSSxDQUFDakYsZUFBZSxDQUFDcUMsa0JBQWtCLENBQUMsUUFDN0RDLE1BQU0sQ0FBQyxNQUNQQyxLQUFLLENBQUMseUJBQ05XLFFBQVEsQ0FBQ2YsaUJBQ1RlLFFBQVEsQ0FBQzs0QkFBRVIsU0FBU3JEOzRCQUFVc0QsVUFBVXREO3dCQUFTLEdBQ2pEbUUsT0FBTyxDQUFDLFdBQVcsT0FDbkJGLEtBQUssQ0FBQ1QsZUFBZSxHQUNyQitCLGFBQWEsQ0FBQzs0QkFBRXBFOzRCQUFZYzt3QkFBWSxHQUN4Q3VELFVBQVU7d0JBRVo3RCxJQUFJb0QsR0FBRyxDQUFDLENBQUMsa0JBQWtCLEVBQUVhLFNBQVNDLEtBQUssQ0FBQyxHQUFHckMsY0FBY3NDLEdBQUcsQ0FBQzNDLENBQUFBLEtBQU1BLEdBQUdBLEVBQUUsRUFBRUosSUFBSSxDQUFDLE9BQU87d0JBRTFGLE1BQU1nRCxTQUFTSCxTQUFTSSxFQUFFLENBQUN4QyxlQUFlTDt3QkFFMUMsSUFBSSxDQUFDNEMsUUFBUTs0QkFDWnBFLElBQUlvRCxHQUFHLENBQUM7NEJBQ1I7d0JBQ0Q7d0JBRUE1RCxhQUFhNEU7d0JBQ2I7b0JBQ0Q7b0JBQ0F0QyxlQUFld0MsS0FBS0MsR0FBRyxDQUFDMUMsY0FBY3lDLEtBQUtFLEtBQUssQ0FBQzFDLGVBQWU7b0JBQ2hFO2dCQUNEO2dCQUNBLE1BQU1nQztZQUNQO1lBRUEsSUFBSUgsUUFBUWMsTUFBTSxLQUFLLEdBQUc7Z0JBQ3pCekUsSUFBSW9ELEdBQUcsQ0FBQztnQkFDUjtZQUNEO1lBRUEsTUFBTXNCLGdCQUFnQmhCLFlBQVlqRCxHQUFHLEtBQUtnRDtZQUMxQyxxSEFBcUg7WUFDckgsOEJBQThCO1lBQzlCLElBQUlpQixnQkFBZ0IsUUFBUWYsUUFBUWMsTUFBTSxHQUFHLE1BQU07Z0JBQ2xEM0MsZUFBZXdDLEtBQUtFLEtBQUssQ0FBQzFDLGVBQWU7WUFDMUMsT0FBTyxJQUFJNEMsZ0JBQWdCLFFBQVFmLFFBQVFjLE1BQU0sR0FBRyxNQUFNO2dCQUN6RDNDLGVBQWV3QyxLQUFLRSxLQUFLLENBQUMxQyxlQUFlO1lBQzFDO1lBQ0Esd0JBQXdCO1lBQ3hCQSxlQUFld0MsS0FBS0ssR0FBRyxDQUFDTCxLQUFLQyxHQUFHLENBQUN6QyxjQUFjRCxlQUFlO1lBRTlELE1BQU0rQyxtQkFBbUJqQixRQUFRa0IsTUFBTSxDQUFDQyxDQUFBQSxTQUFVQSxPQUFPQyxXQUFXLEVBQUVaLEdBQUcsQ0FBQ1csQ0FBQUEsU0FBVUEsT0FBT3RELEVBQUU7WUFDN0YsSUFBSW9ELGlCQUFpQkgsTUFBTSxHQUFHLEdBQUc7Z0JBQ2hDLElBQUk7b0JBQ0gsTUFBTSxJQUFJLENBQUN6RixlQUFlLENBQUNnRyxNQUFNLENBQUNKO29CQUVsQyxLQUFLLE1BQU1wRCxNQUFNb0QsaUJBQWtCO3dCQUNsQyxNQUFNSyxJQUFJLElBQUksQ0FBQy9GLFNBQVMsQ0FBQ1EsS0FBSyxDQUFDOEIsSUFBSTdCLElBQUksQ0FBQ0MsT0FBTzt3QkFDL0MsSUFBSW1ELE1BQU1qQyxNQUFNLEtBQUssUUFBUW1FLElBQUlsQyxNQUFNakMsTUFBTSxFQUFFOzRCQUM5Q2lDLE1BQU1qQyxNQUFNLEdBQUdtRTt3QkFDaEI7d0JBQ0EsSUFBSWxDLE1BQU1oQyxNQUFNLEtBQUssUUFBUWtFLElBQUlsQyxNQUFNaEMsTUFBTSxFQUFFOzRCQUM5Q2dDLE1BQU1oQyxNQUFNLEdBQUdrRTt3QkFDaEI7b0JBQ0Q7b0JBRUFsQyxNQUFNbEMsWUFBWSxJQUFJK0QsaUJBQWlCSCxNQUFNO2dCQUM5QyxFQUFFLE9BQU9YLEdBQUc7b0JBQ1gsNEdBQTRHO29CQUM1RywyQ0FBMkM7b0JBQzNDLElBQUlBLGFBQWF2RixvQkFBb0J1RixFQUFFQyxXQUFXLEVBQUVDLE1BQU1rQixXQUFXLE9BQU87d0JBQzNFakU7d0JBQ0FqQixJQUFJb0QsR0FBRyxDQUFDLENBQUMsc0JBQXNCLEVBQUVVLEVBQUUsNEJBQTRCLENBQUM7b0JBQ2pFLE9BQU87d0JBQ04sTUFBTUE7b0JBQ1A7Z0JBQ0Q7WUFDRDtZQUVBdEUsYUFBYW1FLFFBQVFrQixNQUFNLENBQUNDLENBQUFBLFNBQVVBLE9BQU9LLE1BQU0sRUFBRUMsTUFBTSxDQUFDLENBQUNiLEtBQUssRUFBRS9DLEVBQUUsRUFBRSxHQUFLQSxLQUFLK0MsTUFBTS9DLEtBQUsrQyxLQUFLL0U7WUFFbEdRLElBQUlvRCxHQUFHLENBQUMsQ0FBQyxRQUFRLEVBQUVPLFFBQVFjLE1BQU0sQ0FBQyxRQUFRLEVBQUVqRSxLQUFLQyxHQUFHLEtBQUt3QyxhQUFhLEVBQUUsQ0FBQztZQUV6RSxJQUFJbEQsUUFBUXNGLEdBQUcsQ0FBQ0MsUUFBUSxLQUFLLFFBQVE7Z0JBQ3BDLE1BQU1ySCxXQUFXcUcsS0FBS0ssR0FBRyxDQUFDLE9BQU8sR0FBR0QsaUJBQWlCLDZDQUE2QztZQUNuRztRQUNEOztRQUVBLElBQUl6RCxrQkFBa0IsR0FBRztZQUN4QixNQUFNc0MsTUFBTSxHQUFHdEMsZ0JBQWdCLDRHQUE0RyxDQUFDO1lBQzVJLElBQUksQ0FBQ25DLE1BQU0sQ0FBQzBFLElBQUksQ0FBQ0Q7WUFDakJ2RCxJQUFJb0QsR0FBRyxDQUFDRztRQUNUO1FBQ0EsSUFBSSxDQUFDekUsTUFBTSxDQUFDeUcsSUFBSSxDQUFDO1FBRWpCLE9BQU87WUFDTjFFLGNBQWNrQyxNQUFNbEMsWUFBWTtZQUNoQ0MsUUFBUWlDLE1BQU1qQyxNQUFNO1lBQ3BCQyxRQUFRZ0MsTUFBTWhDLE1BQU07WUFDcEJDLFNBQVM7WUFDVEM7UUFDRDtJQUNEO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7OzttREF2UmdDLG9DQUFBOzs7Ozs7MkJBekJuQmxDOzJCQUdBQzsyQkFHQUMifQ==