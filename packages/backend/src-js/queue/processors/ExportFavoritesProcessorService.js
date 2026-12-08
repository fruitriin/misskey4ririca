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
 */ import * as fs from "node:fs";
import { Inject, Injectable } from "@nestjs/common";
import { format as dateFormat } from "date-fns";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { createTemp } from "../../misc/create-temp.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../../core/IdService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { QueryService } from "../../core/QueryService.js";
import { shouldHideNoteByTime } from "../../misc/should-hide-note-by-time.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class ExportFavoritesProcessorService {
    usersRepository;
    pollsRepository;
    noteFavoritesRepository;
    driveService;
    queueLoggerService;
    queryService;
    idService;
    notificationService;
    logger;
    constructor(usersRepository, pollsRepository, noteFavoritesRepository, driveService, queueLoggerService, queryService, idService, notificationService){
        this.usersRepository = usersRepository;
        this.pollsRepository = pollsRepository;
        this.noteFavoritesRepository = noteFavoritesRepository;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.queryService = queryService;
        this.idService = idService;
        this.notificationService = notificationService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-favorites');
    }
    async process(job) {
        this.logger.info(`Exporting favorites of ${job.data.user.id} ...`);
        const user = await this.usersRepository.findOneBy({
            id: job.data.user.id
        });
        if (user == null) {
            return;
        }
        // Create temp file
        const [path, cleanup] = await createTemp();
        this.logger.info(`Temp file is ${path}`);
        try {
            const stream = fs.createWriteStream(path, {
                flags: 'a'
            });
            const write = (text)=>{
                return new Promise((res, rej)=>{
                    stream.write(text, (err)=>{
                        if (err) {
                            this.logger.error(err);
                            rej(err);
                        } else {
                            res();
                        }
                    });
                });
            };
            await write('[');
            let exportedFavoritesCount = 0;
            let cursor = null;
            const total = await this.noteFavoritesRepository.countBy({
                userId: user.id
            });
            while(true){
                const query = this.noteFavoritesRepository.createQueryBuilder('favorite').leftJoinAndSelect('favorite.note', 'note').leftJoinAndSelect('note.user', 'user').where('favorite.userId = :userId', {
                    userId: user.id
                }).orderBy('favorite.id', 'ASC').take(100);
                if (cursor) {
                    query.andWhere('favorite.id > :cursor', {
                        cursor
                    });
                }
                this.queryService.generateVisibilityQuery(query, {
                    id: user.id
                });
                const favorites = await query.getMany();
                if (favorites.length === 0) {
                    job.updateProgress(100);
                    break;
                }
                cursor = favorites.at(-1)?.id ?? null;
                for (const favorite of favorites){
                    const noteCreatedAt = this.idService.parse(favorite.note.id).date;
                    if (shouldHideNoteByTime(favorite.note.user.makeNotesHiddenBefore, noteCreatedAt)) {
                        continue;
                    }
                    let poll;
                    if (favorite.note.hasPoll) {
                        poll = await this.pollsRepository.findOneByOrFail({
                            noteId: favorite.note.id
                        });
                    }
                    const content = JSON.stringify(this.serialize(favorite, poll));
                    const isFirst = exportedFavoritesCount === 0;
                    await write(isFirst ? content : ',\n' + content);
                    exportedFavoritesCount++;
                }
                job.updateProgress(exportedFavoritesCount / total * 100);
            }
            await write(']');
            stream.end();
            this.logger.succ(`Exported to: ${path}`);
            const fileName = 'favorites-' + dateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.json';
            const driveFile = await this.driveService.addFile({
                user,
                path,
                name: fileName,
                force: true,
                ext: 'json'
            });
            this.logger.succ(`Exported to: ${driveFile.id}`);
            this.notificationService.createNotification(user.id, 'exportCompleted', {
                exportedEntity: 'favorite',
                fileId: driveFile.id
            });
        } finally{
            cleanup();
        }
    }
    serialize(favorite, poll = null) {
        return {
            id: favorite.id,
            createdAt: this.idService.parse(favorite.id).date.toISOString(),
            note: {
                id: favorite.note.id,
                text: favorite.note.text,
                createdAt: this.idService.parse(favorite.note.id).date.toISOString(),
                fileIds: favorite.note.fileIds,
                replyId: favorite.note.replyId,
                renoteId: favorite.note.renoteId,
                poll: poll,
                cw: favorite.note.cw,
                visibility: favorite.note.visibility,
                visibleUserIds: favorite.note.visibleUserIds,
                localOnly: favorite.note.localOnly,
                reactionAcceptance: favorite.note.reactionAcceptance,
                uri: favorite.note.uri,
                url: favorite.note.url,
                user: {
                    id: favorite.note.user.id,
                    name: favorite.note.user.name,
                    username: favorite.note.user.username,
                    host: favorite.note.user.host,
                    uri: favorite.note.user.uri
                }
            }
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], ExportFavoritesProcessorService.prototype, "process", null);
ExportFavoritesProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.pollsRepository)),
    _ts_param(2, Inject(DI.noteFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof NoteFavoritesRepository === "undefined" ? Object : NoteFavoritesRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], ExportFavoritesProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydEZhdm9yaXRlc1Byb2Nlc3NvclNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgZm9ybWF0IGFzIGRhdGVGb3JtYXQgfSBmcm9tICdkYXRlLWZucyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZUZhdm9yaXRlLCBOb3RlRmF2b3JpdGVzUmVwb3NpdG9yeSwgUG9sbHNSZXBvc2l0b3J5LCBNaVVzZXIsIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgY3JlYXRlVGVtcCB9IGZyb20gJ0AvbWlzYy9jcmVhdGUtdGVtcC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUG9sbCB9IGZyb20gJ0AvbW9kZWxzL1BvbGwuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgc2hvdWxkSGlkZU5vdGVCeVRpbWUgfSBmcm9tICdAL21pc2Mvc2hvdWxkLWhpZGUtbm90ZS1ieS10aW1lLmpzJztcbmltcG9ydCB7IFF1ZXVlTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL1F1ZXVlTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSAqIGFzIEJ1bGwgZnJvbSAnYnVsbG1xJztcbmltcG9ydCB0eXBlIHsgRGJKb2JEYXRhV2l0aFVzZXIgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBFeHBvcnRGYXZvcml0ZXNQcm9jZXNzb3JTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wb2xsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwb2xsc1JlcG9zaXRvcnk6IFBvbGxzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3RlRmF2b3JpdGVzUmVwb3NpdG9yeTogTm90ZUZhdm9yaXRlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGRyaXZlU2VydmljZTogRHJpdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uU2VydmljZTogTm90aWZpY2F0aW9uU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdleHBvcnQtZmF2b3JpdGVzJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYjxEYkpvYkRhdGFXaXRoVXNlcj4pOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBFeHBvcnRpbmcgZmF2b3JpdGVzIG9mICR7am9iLmRhdGEudXNlci5pZH0gLi4uYCk7XG5cblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGpvYi5kYXRhLnVzZXIuaWQgfSk7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdC8vIENyZWF0ZSB0ZW1wIGZpbGVcblx0XHRjb25zdCBbcGF0aCwgY2xlYW51cF0gPSBhd2FpdCBjcmVhdGVUZW1wKCk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBUZW1wIGZpbGUgaXMgJHtwYXRofWApO1xuXG5cdFx0dHJ5IHtcblx0XHRcdGNvbnN0IHN0cmVhbSA9IGZzLmNyZWF0ZVdyaXRlU3RyZWFtKHBhdGgsIHsgZmxhZ3M6ICdhJyB9KTtcblxuXHRcdFx0Y29uc3Qgd3JpdGUgPSAodGV4dDogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiA9PiB7XG5cdFx0XHRcdHJldHVybiBuZXcgUHJvbWlzZTx2b2lkPigocmVzLCByZWopID0+IHtcblx0XHRcdFx0XHRzdHJlYW0ud3JpdGUodGV4dCwgZXJyID0+IHtcblx0XHRcdFx0XHRcdGlmIChlcnIpIHtcblx0XHRcdFx0XHRcdFx0dGhpcy5sb2dnZXIuZXJyb3IoZXJyKTtcblx0XHRcdFx0XHRcdFx0cmVqKGVycik7XG5cdFx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0XHRyZXMoKTtcblx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHR9KTtcblx0XHRcdFx0fSk7XG5cdFx0XHR9O1xuXG5cdFx0XHRhd2FpdCB3cml0ZSgnWycpO1xuXG5cdFx0XHRsZXQgZXhwb3J0ZWRGYXZvcml0ZXNDb3VudCA9IDA7XG5cdFx0XHRsZXQgY3Vyc29yOiBNaU5vdGVGYXZvcml0ZVsnaWQnXSB8IG51bGwgPSBudWxsO1xuXG5cdFx0XHRjb25zdCB0b3RhbCA9IGF3YWl0IHRoaXMubm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkuY291bnRCeSh7XG5cdFx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHR3aGlsZSAodHJ1ZSkge1xuXHRcdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMubm90ZUZhdm9yaXRlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdmYXZvcml0ZScpXG5cdFx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdmYXZvcml0ZS5ub3RlJywgJ25vdGUnKVxuXHRcdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnbm90ZS51c2VyJywgJ3VzZXInKVxuXHRcdFx0XHRcdC53aGVyZSgnZmF2b3JpdGUudXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiB1c2VyLmlkIH0pXG5cdFx0XHRcdFx0Lm9yZGVyQnkoJ2Zhdm9yaXRlLmlkJywgJ0FTQycpXG5cdFx0XHRcdFx0LnRha2UoMTAwKTtcblxuXHRcdFx0XHRpZiAoY3Vyc29yKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ2Zhdm9yaXRlLmlkID4gOmN1cnNvcicsIHsgY3Vyc29yIH0pO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkocXVlcnksIHsgaWQ6IHVzZXIuaWQgfSk7XG5cblx0XHRcdFx0Y29uc3QgZmF2b3JpdGVzID0gYXdhaXQgcXVlcnkuZ2V0TWFueSgpIGFzIChNaU5vdGVGYXZvcml0ZSAmIHsgbm90ZTogTWlOb3RlICYgeyB1c2VyOiBNaVVzZXIgfSB9KVtdO1xuXG5cdFx0XHRcdGlmIChmYXZvcml0ZXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdFx0am9iLnVwZGF0ZVByb2dyZXNzKDEwMCk7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjdXJzb3IgPSBmYXZvcml0ZXMuYXQoLTEpPy5pZCA/PyBudWxsO1xuXG5cdFx0XHRcdGZvciAoY29uc3QgZmF2b3JpdGUgb2YgZmF2b3JpdGVzKSB7XG5cdFx0XHRcdFx0Y29uc3Qgbm90ZUNyZWF0ZWRBdCA9IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKGZhdm9yaXRlLm5vdGUuaWQpLmRhdGU7XG5cdFx0XHRcdFx0aWYgKHNob3VsZEhpZGVOb3RlQnlUaW1lKGZhdm9yaXRlLm5vdGUudXNlci5tYWtlTm90ZXNIaWRkZW5CZWZvcmUsIG5vdGVDcmVhdGVkQXQpKSB7XG5cdFx0XHRcdFx0XHRjb250aW51ZTtcblx0XHRcdFx0XHR9XG5cblx0XHRcdFx0XHRsZXQgcG9sbDogTWlQb2xsIHwgdW5kZWZpbmVkO1xuXHRcdFx0XHRcdGlmIChmYXZvcml0ZS5ub3RlLmhhc1BvbGwpIHtcblx0XHRcdFx0XHRcdHBvbGwgPSBhd2FpdCB0aGlzLnBvbGxzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBub3RlSWQ6IGZhdm9yaXRlLm5vdGUuaWQgfSk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGNvbnN0IGNvbnRlbnQgPSBKU09OLnN0cmluZ2lmeSh0aGlzLnNlcmlhbGl6ZShmYXZvcml0ZSwgcG9sbCkpO1xuXHRcdFx0XHRcdGNvbnN0IGlzRmlyc3QgPSBleHBvcnRlZEZhdm9yaXRlc0NvdW50ID09PSAwO1xuXHRcdFx0XHRcdGF3YWl0IHdyaXRlKGlzRmlyc3QgPyBjb250ZW50IDogJyxcXG4nICsgY29udGVudCk7XG5cdFx0XHRcdFx0ZXhwb3J0ZWRGYXZvcml0ZXNDb3VudCsrO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0am9iLnVwZGF0ZVByb2dyZXNzKGV4cG9ydGVkRmF2b3JpdGVzQ291bnQgLyB0b3RhbCAqIDEwMCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHdyaXRlKCddJyk7XG5cblx0XHRcdHN0cmVhbS5lbmQoKTtcblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYEV4cG9ydGVkIHRvOiAke3BhdGh9YCk7XG5cblx0XHRcdGNvbnN0IGZpbGVOYW1lID0gJ2Zhdm9yaXRlcy0nICsgZGF0ZUZvcm1hdChuZXcgRGF0ZSgpLCAneXl5eS1NTS1kZC1ISC1tbS1zcycpICsgJy5qc29uJztcblx0XHRcdGNvbnN0IGRyaXZlRmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLmFkZEZpbGUoeyB1c2VyLCBwYXRoLCBuYW1lOiBmaWxlTmFtZSwgZm9yY2U6IHRydWUsIGV4dDogJ2pzb24nIH0pO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5zdWNjKGBFeHBvcnRlZCB0bzogJHtkcml2ZUZpbGUuaWR9YCk7XG5cblx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24odXNlci5pZCwgJ2V4cG9ydENvbXBsZXRlZCcsIHtcblx0XHRcdFx0ZXhwb3J0ZWRFbnRpdHk6ICdmYXZvcml0ZScsXG5cdFx0XHRcdGZpbGVJZDogZHJpdmVGaWxlLmlkLFxuXHRcdFx0fSk7XG5cdFx0fSBmaW5hbGx5IHtcblx0XHRcdGNsZWFudXAoKTtcblx0XHR9XG5cdH1cblxuXHRwcml2YXRlIHNlcmlhbGl6ZShmYXZvcml0ZTogTWlOb3RlRmF2b3JpdGUgJiB7IG5vdGU6IE1pTm90ZSAmIHsgdXNlcjogTWlVc2VyIH0gfSwgcG9sbDogTWlQb2xsIHwgbnVsbCA9IG51bGwpOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBmYXZvcml0ZS5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UoZmF2b3JpdGUuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdG5vdGU6IHtcblx0XHRcdFx0aWQ6IGZhdm9yaXRlLm5vdGUuaWQsXG5cdFx0XHRcdHRleHQ6IGZhdm9yaXRlLm5vdGUudGV4dCxcblx0XHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShmYXZvcml0ZS5ub3RlLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRcdGZpbGVJZHM6IGZhdm9yaXRlLm5vdGUuZmlsZUlkcyxcblx0XHRcdFx0cmVwbHlJZDogZmF2b3JpdGUubm90ZS5yZXBseUlkLFxuXHRcdFx0XHRyZW5vdGVJZDogZmF2b3JpdGUubm90ZS5yZW5vdGVJZCxcblx0XHRcdFx0cG9sbDogcG9sbCxcblx0XHRcdFx0Y3c6IGZhdm9yaXRlLm5vdGUuY3csXG5cdFx0XHRcdHZpc2liaWxpdHk6IGZhdm9yaXRlLm5vdGUudmlzaWJpbGl0eSxcblx0XHRcdFx0dmlzaWJsZVVzZXJJZHM6IGZhdm9yaXRlLm5vdGUudmlzaWJsZVVzZXJJZHMsXG5cdFx0XHRcdGxvY2FsT25seTogZmF2b3JpdGUubm90ZS5sb2NhbE9ubHksXG5cdFx0XHRcdHJlYWN0aW9uQWNjZXB0YW5jZTogZmF2b3JpdGUubm90ZS5yZWFjdGlvbkFjY2VwdGFuY2UsXG5cdFx0XHRcdHVyaTogZmF2b3JpdGUubm90ZS51cmksXG5cdFx0XHRcdHVybDogZmF2b3JpdGUubm90ZS51cmwsXG5cdFx0XHRcdHVzZXI6IHtcblx0XHRcdFx0XHRpZDogZmF2b3JpdGUubm90ZS51c2VyLmlkLFxuXHRcdFx0XHRcdG5hbWU6IGZhdm9yaXRlLm5vdGUudXNlci5uYW1lLFxuXHRcdFx0XHRcdHVzZXJuYW1lOiBmYXZvcml0ZS5ub3RlLnVzZXIudXNlcm5hbWUsXG5cdFx0XHRcdFx0aG9zdDogZmF2b3JpdGUubm90ZS51c2VyLmhvc3QsXG5cdFx0XHRcdFx0dXJpOiBmYXZvcml0ZS5ub3RlLnVzZXIudXJpLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9O1xuXHR9XG59XG4iXSwibmFtZXMiOlsiZnMiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiZm9ybWF0IiwiZGF0ZUZvcm1hdCIsIkRJIiwiRHJpdmVTZXJ2aWNlIiwiY3JlYXRlVGVtcCIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsIlF1ZXJ5U2VydmljZSIsInNob3VsZEhpZGVOb3RlQnlUaW1lIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiRXhwb3J0RmF2b3JpdGVzUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsInVzZXJzUmVwb3NpdG9yeSIsInBvbGxzUmVwb3NpdG9yeSIsIm5vdGVGYXZvcml0ZXNSZXBvc2l0b3J5IiwiZHJpdmVTZXJ2aWNlIiwicXVldWVMb2dnZXJTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwibm90aWZpY2F0aW9uU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJqb2IiLCJpbmZvIiwiZGF0YSIsInVzZXIiLCJpZCIsImZpbmRPbmVCeSIsInBhdGgiLCJjbGVhbnVwIiwic3RyZWFtIiwiY3JlYXRlV3JpdGVTdHJlYW0iLCJmbGFncyIsIndyaXRlIiwidGV4dCIsIlByb21pc2UiLCJyZXMiLCJyZWoiLCJlcnIiLCJlcnJvciIsImV4cG9ydGVkRmF2b3JpdGVzQ291bnQiLCJjdXJzb3IiLCJ0b3RhbCIsImNvdW50QnkiLCJ1c2VySWQiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImxlZnRKb2luQW5kU2VsZWN0Iiwid2hlcmUiLCJvcmRlckJ5IiwidGFrZSIsImFuZFdoZXJlIiwiZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkiLCJmYXZvcml0ZXMiLCJnZXRNYW55IiwibGVuZ3RoIiwidXBkYXRlUHJvZ3Jlc3MiLCJhdCIsImZhdm9yaXRlIiwibm90ZUNyZWF0ZWRBdCIsInBhcnNlIiwibm90ZSIsImRhdGUiLCJtYWtlTm90ZXNIaWRkZW5CZWZvcmUiLCJwb2xsIiwiaGFzUG9sbCIsImZpbmRPbmVCeU9yRmFpbCIsIm5vdGVJZCIsImNvbnRlbnQiLCJKU09OIiwic3RyaW5naWZ5Iiwic2VyaWFsaXplIiwiaXNGaXJzdCIsImVuZCIsInN1Y2MiLCJmaWxlTmFtZSIsIkRhdGUiLCJkcml2ZUZpbGUiLCJhZGRGaWxlIiwibmFtZSIsImZvcmNlIiwiZXh0IiwiY3JlYXRlTm90aWZpY2F0aW9uIiwiZXhwb3J0ZWRFbnRpdHkiLCJmaWxlSWQiLCJjcmVhdGVkQXQiLCJ0b0lTT1N0cmluZyIsImZpbGVJZHMiLCJyZXBseUlkIiwicmVub3RlSWQiLCJjdyIsInZpc2liaWxpdHkiLCJ2aXNpYmxlVXNlcklkcyIsImxvY2FsT25seSIsInJlYWN0aW9uQWNjZXB0YW5jZSIsInVyaSIsInVybCIsInVzZXJuYW1lIiwiaG9zdCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxZQUFZQSxRQUFRLFVBQVU7QUFDOUIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFVBQVVDLFVBQVUsUUFBUSxXQUFXO0FBQ2hELFNBQVNDLEVBQUUsUUFBUSxzQkFBa0I7QUFHckMsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUN0RCxTQUFTQyxVQUFVLFFBQVEsNEJBQXdCO0FBR25ELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsU0FBUyxRQUFRLDBCQUFzQjtBQUNoRCxTQUFTQyxtQkFBbUIsUUFBUSxvQ0FBZ0M7QUFDcEUsU0FBU0MsWUFBWSxRQUFRLDZCQUF5QjtBQUN0RCxTQUFTQyxvQkFBb0IsUUFBUSx5Q0FBcUM7QUFDMUUsU0FBU0Msa0JBQWtCLFFBQVEsMkJBQTJCO0FBSzlELE9BQU8sTUFBTUM7Ozs7Ozs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsZUFBZ0MsRUFFeEMsQUFDUUMsdUJBQWdELEVBRXhELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxFQUM5QyxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyxTQUFvQixFQUM1QixBQUFRQyxtQkFBd0MsQ0FDL0M7YUFiT1Asa0JBQUFBO2FBR0FDLGtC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