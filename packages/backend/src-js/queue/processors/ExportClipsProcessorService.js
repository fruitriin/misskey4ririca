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
import { Writable } from "node:stream";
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
export class ExportClipsProcessorService {
    usersRepository;
    pollsRepository;
    clipsRepository;
    clipNotesRepository;
    driveService;
    queueLoggerService;
    queryService;
    idService;
    notificationService;
    logger;
    constructor(usersRepository, pollsRepository, clipsRepository, clipNotesRepository, driveService, queueLoggerService, queryService, idService, notificationService){
        this.usersRepository = usersRepository;
        this.pollsRepository = pollsRepository;
        this.clipsRepository = clipsRepository;
        this.clipNotesRepository = clipNotesRepository;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.queryService = queryService;
        this.idService = idService;
        this.notificationService = notificationService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-clips');
    }
    async process(job) {
        this.logger.info(`Exporting clips of ${job.data.user.id} ...`);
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
            const stream = Writable.toWeb(fs.createWriteStream(path, {
                flags: 'a'
            }));
            const writer = stream.getWriter();
            writer.closed.catch(this.logger.error);
            await writer.write('[');
            await this.processClips(writer, user, job);
            await writer.write(']');
            await writer.close();
            this.logger.succ(`Exported to: ${path}`);
            const fileName = 'clips-' + dateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.json';
            const driveFile = await this.driveService.addFile({
                user,
                path,
                name: fileName,
                force: true,
                ext: 'json'
            });
            this.logger.succ(`Exported to: ${driveFile.id}`);
            this.notificationService.createNotification(user.id, 'exportCompleted', {
                exportedEntity: 'clip',
                fileId: driveFile.id
            });
        } finally{
            cleanup();
        }
    }
    async processClips(writer, user, job) {
        let exportedClipsCount = 0;
        let cursor = null;
        const total = await this.clipsRepository.countBy({
            userId: user.id
        });
        while(true){
            const query = this.clipsRepository.createQueryBuilder('clip').where('clip.userId = :userId', {
                userId: user.id
            }).orderBy('clip.id', 'ASC').take(100);
            if (cursor) {
                query.andWhere('clip.id > :cursor', {
                    cursor
                });
            }
            const clips = await query.getMany();
            if (clips.length === 0) {
                job.updateProgress(100);
                break;
            }
            cursor = clips.at(-1)?.id ?? null;
            for (const clip of clips){
                // Stringify but remove the last `]}`
                const content = JSON.stringify(this.serializeClip(clip)).slice(0, -2);
                const isFirst = exportedClipsCount === 0;
                await writer.write(isFirst ? content : ',\n' + content);
                await this.processClipNotes(writer, clip.id, user.id);
                await writer.write(']}');
                exportedClipsCount++;
            }
            job.updateProgress(exportedClipsCount / total * 100);
        }
    }
    async processClipNotes(writer, clipId, userId) {
        let exportedClipNotesCount = 0;
        let cursor = null;
        while(true){
            const query = this.clipNotesRepository.createQueryBuilder('clipNote').leftJoinAndSelect('clipNote.note', 'note').leftJoinAndSelect('note.user', 'user').where('clipNote.clipId = :clipId', {
                clipId
            }).orderBy('clipNote.id', 'ASC').take(100);
            if (cursor) {
                query.andWhere('clipNote.id > :cursor', {
                    cursor
                });
            }
            this.queryService.generateVisibilityQuery(query, {
                id: userId
            });
            const clipNotes = await query.getMany();
            if (clipNotes.length === 0) {
                break;
            }
            cursor = clipNotes.at(-1)?.id ?? null;
            for (const clipNote of clipNotes){
                const noteCreatedAt = this.idService.parse(clipNote.note.id).date;
                if (shouldHideNoteByTime(clipNote.note.user.makeNotesHiddenBefore, noteCreatedAt)) {
                    continue;
                }
                let poll;
                if (clipNote.note.hasPoll) {
                    poll = await this.pollsRepository.findOneByOrFail({
                        noteId: clipNote.note.id
                    });
                }
                const content = JSON.stringify(this.serializeClipNote(clipNote, poll));
                const isFirst = exportedClipNotesCount === 0;
                await writer.write(isFirst ? content : ',\n' + content);
                exportedClipNotesCount++;
            }
        }
    }
    serializeClip(clip) {
        return {
            id: clip.id,
            name: clip.name,
            description: clip.description,
            lastClippedAt: clip.lastClippedAt?.toISOString(),
            clipNotes: []
        };
    }
    serializeClipNote(clip, poll) {
        return {
            id: clip.id,
            createdAt: this.idService.parse(clip.id).date.toISOString(),
            note: {
                id: clip.note.id,
                text: clip.note.text,
                createdAt: this.idService.parse(clip.note.id).date.toISOString(),
                fileIds: clip.note.fileIds,
                replyId: clip.note.replyId,
                renoteId: clip.note.renoteId,
                poll: poll,
                cw: clip.note.cw,
                visibility: clip.note.visibility,
                visibleUserIds: clip.note.visibleUserIds,
                localOnly: clip.note.localOnly,
                reactionAcceptance: clip.note.reactionAcceptance,
                uri: clip.note.uri,
                url: clip.note.url,
                user: {
                    id: clip.note.user.id,
                    name: clip.note.user.name,
                    username: clip.note.user.username,
                    host: clip.note.user.host,
                    uri: clip.note.user.uri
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
], ExportClipsProcessorService.prototype, "process", null);
ExportClipsProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.pollsRepository)),
    _ts_param(2, Inject(DI.clipsRepository)),
    _ts_param(3, Inject(DI.clipNotesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof ClipsRepository === "undefined" ? Object : ClipsRepository,
        typeof ClipNotesRepository === "undefined" ? Object : ClipNotesRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], ExportClipsProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydENsaXBzUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgZnMgZnJvbSAnbm9kZTpmcyc7XG5pbXBvcnQgeyBXcml0YWJsZSB9IGZyb20gJ25vZGU6c3RyZWFtJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IGZvcm1hdCBhcyBkYXRlRm9ybWF0IH0gZnJvbSAnZGF0ZS1mbnMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBDbGlwTm90ZXNSZXBvc2l0b3J5LCBDbGlwc1JlcG9zaXRvcnksIE1pQ2xpcCwgTWlDbGlwTm90ZSwgTWlVc2VyLCBQb2xsc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgY3JlYXRlVGVtcCB9IGZyb20gJ0AvbWlzYy9jcmVhdGUtdGVtcC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUG9sbCB9IGZyb20gJ0AvbW9kZWxzL1BvbGwuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgc2hvdWxkSGlkZU5vdGVCeVRpbWUgfSBmcm9tICdAL21pc2Mvc2hvdWxkLWhpZGUtbm90ZS1ieS10aW1lLmpzJztcbmltcG9ydCB7IFF1ZXVlTG9nZ2VyU2VydmljZSB9IGZyb20gJy4uL1F1ZXVlTG9nZ2VyU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSAqIGFzIEJ1bGwgZnJvbSAnYnVsbG1xJztcbmltcG9ydCB0eXBlIHsgRGJKb2JEYXRhV2l0aFVzZXIgfSBmcm9tICcuLi90eXBlcy5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBFeHBvcnRDbGlwc1Byb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnBvbGxzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBvbGxzUmVwb3NpdG9yeTogUG9sbHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jbGlwc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjbGlwc1JlcG9zaXRvcnk6IENsaXBzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuY2xpcE5vdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNsaXBOb3Rlc1JlcG9zaXRvcnk6IENsaXBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGRyaXZlU2VydmljZTogRHJpdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90aWZpY2F0aW9uU2VydmljZTogTm90aWZpY2F0aW9uU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdleHBvcnQtY2xpcHMnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2Vzcyhqb2I6IEJ1bGwuSm9iPERiSm9iRGF0YVdpdGhVc2VyPik6IFByb21pc2U8dm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYEV4cG9ydGluZyBjbGlwcyBvZiAke2pvYi5kYXRhLnVzZXIuaWR9IC4uLmApO1xuXG5cdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBqb2IuZGF0YS51c2VyLmlkIH0pO1xuXHRcdGlmICh1c2VyID09IG51bGwpIHtcblx0XHRcdHJldHVybjtcblx0XHR9XG5cblx0XHQvLyBDcmVhdGUgdGVtcCBmaWxlXG5cdFx0Y29uc3QgW3BhdGgsIGNsZWFudXBdID0gYXdhaXQgY3JlYXRlVGVtcCgpO1xuXG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgVGVtcCBmaWxlIGlzICR7cGF0aH1gKTtcblxuXHRcdHRyeSB7XG5cdFx0XHRjb25zdCBzdHJlYW0gPSBXcml0YWJsZS50b1dlYihmcy5jcmVhdGVXcml0ZVN0cmVhbShwYXRoLCB7IGZsYWdzOiAnYScgfSkpO1xuXHRcdFx0Y29uc3Qgd3JpdGVyID0gc3RyZWFtLmdldFdyaXRlcigpO1xuXHRcdFx0d3JpdGVyLmNsb3NlZC5jYXRjaCh0aGlzLmxvZ2dlci5lcnJvcik7XG5cblx0XHRcdGF3YWl0IHdyaXRlci53cml0ZSgnWycpO1xuXG5cdFx0XHRhd2FpdCB0aGlzLnByb2Nlc3NDbGlwcyh3cml0ZXIsIHVzZXIsIGpvYik7XG5cblx0XHRcdGF3YWl0IHdyaXRlci53cml0ZSgnXScpO1xuXHRcdFx0YXdhaXQgd3JpdGVyLmNsb3NlKCk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYEV4cG9ydGVkIHRvOiAke3BhdGh9YCk7XG5cblx0XHRcdGNvbnN0IGZpbGVOYW1lID0gJ2NsaXBzLScgKyBkYXRlRm9ybWF0KG5ldyBEYXRlKCksICd5eXl5LU1NLWRkLUhILW1tLXNzJykgKyAnLmpzb24nO1xuXHRcdFx0Y29uc3QgZHJpdmVGaWxlID0gYXdhaXQgdGhpcy5kcml2ZVNlcnZpY2UuYWRkRmlsZSh7IHVzZXIsIHBhdGgsIG5hbWU6IGZpbGVOYW1lLCBmb3JjZTogdHJ1ZSwgZXh0OiAnanNvbicgfSk7XG5cblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoYEV4cG9ydGVkIHRvOiAke2RyaXZlRmlsZS5pZH1gKTtcblxuXHRcdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlLmNyZWF0ZU5vdGlmaWNhdGlvbih1c2VyLmlkLCAnZXhwb3J0Q29tcGxldGVkJywge1xuXHRcdFx0XHRleHBvcnRlZEVudGl0eTogJ2NsaXAnLFxuXHRcdFx0XHRmaWxlSWQ6IGRyaXZlRmlsZS5pZCxcblx0XHRcdH0pO1xuXHRcdH0gZmluYWxseSB7XG5cdFx0XHRjbGVhbnVwKCk7XG5cdFx0fVxuXHR9XG5cblx0YXN5bmMgcHJvY2Vzc0NsaXBzKHdyaXRlcjogV3JpdGFibGVTdHJlYW1EZWZhdWx0V3JpdGVyLCB1c2VyOiBNaVVzZXIsIGpvYjogQnVsbC5Kb2I8RGJKb2JEYXRhV2l0aFVzZXI+KSB7XG5cdFx0bGV0IGV4cG9ydGVkQ2xpcHNDb3VudCA9IDA7XG5cdFx0bGV0IGN1cnNvcjogTWlDbGlwWydpZCddIHwgbnVsbCA9IG51bGw7XG5cblx0XHRjb25zdCB0b3RhbCA9IGF3YWl0IHRoaXMuY2xpcHNSZXBvc2l0b3J5LmNvdW50Qnkoe1xuXHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdH0pO1xuXG5cdFx0d2hpbGUgKHRydWUpIHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5jbGlwc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdjbGlwJylcblx0XHRcdFx0LndoZXJlKCdjbGlwLnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogdXNlci5pZCB9KVxuXHRcdFx0XHQub3JkZXJCeSgnY2xpcC5pZCcsICdBU0MnKVxuXHRcdFx0XHQudGFrZSgxMDApO1xuXG5cdFx0XHRpZiAoY3Vyc29yKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdjbGlwLmlkID4gOmN1cnNvcicsIHsgY3Vyc29yIH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBjbGlwcyA9IGF3YWl0IHF1ZXJ5LmdldE1hbnkoKTtcblxuXHRcdFx0aWYgKGNsaXBzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MoMTAwKTtcblx0XHRcdFx0YnJlYWs7XG5cdFx0XHR9XG5cblx0XHRcdGN1cnNvciA9IGNsaXBzLmF0KC0xKT8uaWQgPz8gbnVsbDtcblxuXHRcdFx0Zm9yIChjb25zdCBjbGlwIG9mIGNsaXBzKSB7XG5cdFx0XHRcdC8vIFN0cmluZ2lmeSBidXQgcmVtb3ZlIHRoZSBsYXN0IGBdfWBcblx0XHRcdFx0Y29uc3QgY29udGVudCA9IEpTT04uc3RyaW5naWZ5KHRoaXMuc2VyaWFsaXplQ2xpcChjbGlwKSkuc2xpY2UoMCwgLTIpO1xuXHRcdFx0XHRjb25zdCBpc0ZpcnN0ID0gZXhwb3J0ZWRDbGlwc0NvdW50ID09PSAwO1xuXHRcdFx0XHRhd2FpdCB3cml0ZXIud3JpdGUoaXNGaXJzdCA/IGNvbnRlbnQgOiAnLFxcbicgKyBjb250ZW50KTtcblxuXHRcdFx0XHRhd2FpdCB0aGlzLnByb2Nlc3NDbGlwTm90ZXMod3JpdGVyLCBjbGlwLmlkLCB1c2VyLmlkKTtcblxuXHRcdFx0XHRhd2FpdCB3cml0ZXIud3JpdGUoJ119Jyk7XG5cdFx0XHRcdGV4cG9ydGVkQ2xpcHNDb3VudCsrO1xuXHRcdFx0fVxuXG5cdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MoZXhwb3J0ZWRDbGlwc0NvdW50IC8gdG90YWwgKiAxMDApO1xuXHRcdH1cblx0fVxuXG5cdGFzeW5jIHByb2Nlc3NDbGlwTm90ZXMod3JpdGVyOiBXcml0YWJsZVN0cmVhbURlZmF1bHRXcml0ZXIsIGNsaXBJZDogc3RyaW5nLCB1c2VySWQ6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGxldCBleHBvcnRlZENsaXBOb3Rlc0NvdW50ID0gMDtcblx0XHRsZXQgY3Vyc29yOiBNaUNsaXBOb3RlWydpZCddIHwgbnVsbCA9IG51bGw7XG5cblx0XHR3aGlsZSAodHJ1ZSkge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLmNsaXBOb3Rlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdjbGlwTm90ZScpXG5cdFx0XHRcdC5sZWZ0Sm9pbkFuZFNlbGVjdCgnY2xpcE5vdGUubm90ZScsICdub3RlJylcblx0XHRcdFx0LmxlZnRKb2luQW5kU2VsZWN0KCdub3RlLnVzZXInLCAndXNlcicpXG5cdFx0XHRcdC53aGVyZSgnY2xpcE5vdGUuY2xpcElkID0gOmNsaXBJZCcsIHsgY2xpcElkIH0pXG5cdFx0XHRcdC5vcmRlckJ5KCdjbGlwTm90ZS5pZCcsICdBU0MnKVxuXHRcdFx0XHQudGFrZSgxMDApO1xuXG5cdFx0XHRpZiAoY3Vyc29yKSB7XG5cdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdjbGlwTm90ZS5pZCA+IDpjdXJzb3InLCB7IGN1cnNvciB9KTtcblx0XHRcdH1cblxuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVWaXNpYmlsaXR5UXVlcnkocXVlcnksIHsgaWQ6IHVzZXJJZCB9KTtcblxuXHRcdFx0Y29uc3QgY2xpcE5vdGVzID0gYXdhaXQgcXVlcnkuZ2V0TWFueSgpIGFzIChNaUNsaXBOb3RlICYgeyBub3RlOiBNaU5vdGUgJiB7IHVzZXI6IE1pVXNlciB9IH0pW107XG5cblx0XHRcdGlmIChjbGlwTm90ZXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdGJyZWFrO1xuXHRcdFx0fVxuXG5cdFx0XHRjdXJzb3IgPSBjbGlwTm90ZXMuYXQoLTEpPy5pZCA/PyBudWxsO1xuXG5cdFx0XHRmb3IgKGNvbnN0IGNsaXBOb3RlIG9mIGNsaXBOb3Rlcykge1xuXHRcdFx0XHRjb25zdCBub3RlQ3JlYXRlZEF0ID0gdGhpcy5pZFNlcnZpY2UucGFyc2UoY2xpcE5vdGUubm90ZS5pZCkuZGF0ZTtcblx0XHRcdFx0aWYgKHNob3VsZEhpZGVOb3RlQnlUaW1lKGNsaXBOb3RlLm5vdGUudXNlci5tYWtlTm90ZXNIaWRkZW5CZWZvcmUsIG5vdGVDcmVhdGVkQXQpKSB7XG5cdFx0XHRcdFx0Y29udGludWU7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRsZXQgcG9sbDogTWlQb2xsIHwgdW5kZWZpbmVkO1xuXHRcdFx0XHRpZiAoY2xpcE5vdGUubm90ZS5oYXNQb2xsKSB7XG5cdFx0XHRcdFx0cG9sbCA9IGF3YWl0IHRoaXMucG9sbHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IG5vdGVJZDogY2xpcE5vdGUubm90ZS5pZCB9KTtcblx0XHRcdFx0fVxuXHRcdFx0XHRjb25zdCBjb250ZW50ID0gSlNPTi5zdHJpbmdpZnkodGhpcy5zZXJpYWxpemVDbGlwTm90ZShjbGlwTm90ZSwgcG9sbCkpO1xuXHRcdFx0XHRjb25zdCBpc0ZpcnN0ID0gZXhwb3J0ZWRDbGlwTm90ZXNDb3VudCA9PT0gMDtcblx0XHRcdFx0YXdhaXQgd3JpdGVyLndyaXRlKGlzRmlyc3QgPyBjb250ZW50IDogJyxcXG4nICsgY29udGVudCk7XG5cblx0XHRcdFx0ZXhwb3J0ZWRDbGlwTm90ZXNDb3VudCsrO1xuXHRcdFx0fVxuXHRcdH1cblx0fVxuXG5cdHByaXZhdGUgc2VyaWFsaXplQ2xpcChjbGlwOiBNaUNsaXApOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBjbGlwLmlkLFxuXHRcdFx0bmFtZTogY2xpcC5uYW1lLFxuXHRcdFx0ZGVzY3JpcHRpb246IGNsaXAuZGVzY3JpcHRpb24sXG5cdFx0XHRsYXN0Q2xpcHBlZEF0OiBjbGlwLmxhc3RDbGlwcGVkQXQ/LnRvSVNPU3RyaW5nKCksXG5cdFx0XHRjbGlwTm90ZXM6IFtdLFxuXHRcdH07XG5cdH1cblxuXHRwcml2YXRlIHNlcmlhbGl6ZUNsaXBOb3RlKGNsaXA6IE1pQ2xpcE5vdGUgJiB7IG5vdGU6IE1pTm90ZSAmIHsgdXNlcjogTWlVc2VyIH0gfSwgcG9sbDogTWlQb2xsIHwgdW5kZWZpbmVkKTogUmVjb3JkPHN0cmluZywgdW5rbm93bj4ge1xuXHRcdHJldHVybiB7XG5cdFx0XHRpZDogY2xpcC5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UoY2xpcC5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0bm90ZToge1xuXHRcdFx0XHRpZDogY2xpcC5ub3RlLmlkLFxuXHRcdFx0XHR0ZXh0OiBjbGlwLm5vdGUudGV4dCxcblx0XHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShjbGlwLm5vdGUuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0ZmlsZUlkczogY2xpcC5ub3RlLmZpbGVJZHMsXG5cdFx0XHRcdHJlcGx5SWQ6IGNsaXAubm90ZS5yZXBseUlkLFxuXHRcdFx0XHRyZW5vdGVJZDogY2xpcC5ub3RlLnJlbm90ZUlkLFxuXHRcdFx0XHRwb2xsOiBwb2xsLFxuXHRcdFx0XHRjdzogY2xpcC5ub3RlLmN3LFxuXHRcdFx0XHR2aXNpYmlsaXR5OiBjbGlwLm5vdGUudmlzaWJpbGl0eSxcblx0XHRcdFx0dmlzaWJsZVVzZXJJZHM6IGNsaXAubm90ZS52aXNpYmxlVXNlcklkcyxcblx0XHRcdFx0bG9jYWxPbmx5OiBjbGlwLm5vdGUubG9jYWxPbmx5LFxuXHRcdFx0XHRyZWFjdGlvbkFjY2VwdGFuY2U6IGNsaXAubm90ZS5yZWFjdGlvbkFjY2VwdGFuY2UsXG5cdFx0XHRcdHVyaTogY2xpcC5ub3RlLnVyaSxcblx0XHRcdFx0dXJsOiBjbGlwLm5vdGUudXJsLFxuXHRcdFx0XHR1c2VyOiB7XG5cdFx0XHRcdFx0aWQ6IGNsaXAubm90ZS51c2VyLmlkLFxuXHRcdFx0XHRcdG5hbWU6IGNsaXAubm90ZS51c2VyLm5hbWUsXG5cdFx0XHRcdFx0dXNlcm5hbWU6IGNsaXAubm90ZS51c2VyLnVzZXJuYW1lLFxuXHRcdFx0XHRcdGhvc3Q6IGNsaXAubm90ZS51c2VyLmhvc3QsXG5cdFx0XHRcdFx0dXJpOiBjbGlwLm5vdGUudXNlci51cmksXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH07XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJmcyIsIldyaXRhYmxlIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsImZvcm1hdCIsImRhdGVGb3JtYXQiLCJESSIsIkRyaXZlU2VydmljZSIsImNyZWF0ZVRlbXAiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsIk5vdGlmaWNhdGlvblNlcnZpY2UiLCJRdWVyeVNlcnZpY2UiLCJzaG91bGRIaWRlTm90ZUJ5VGltZSIsIlF1ZXVlTG9nZ2VyU2VydmljZSIsIkV4cG9ydENsaXBzUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsInVzZXJzUmVwb3NpdG9yeSIsInBvbGxzUmVwb3NpdG9yeSIsImNsaXBzUmVwb3NpdG9yeSIsImNsaXBOb3Rlc1JlcG9zaXRvcnkiLCJkcml2ZVNlcnZpY2UiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwiY3JlYXRlU3ViTG9nZ2VyIiwicHJvY2VzcyIsImpvYiIsImluZm8iLCJkYXRhIiwidXNlciIsImlkIiwiZmluZE9uZUJ5IiwicGF0aCIsImNsZWFudXAiLCJzdHJlYW0iLCJ0b1dlYiIsImNyZWF0ZVdyaXRlU3RyZWFtIiwiZmxhZ3MiLCJ3cml0ZXIiLCJnZXRXcml0ZXIiLCJjbG9zZWQiLCJjYXRjaCIsImVycm9yIiwid3JpdGUiLCJwcm9jZXNzQ2xpcHMiLCJjbG9zZSIsInN1Y2MiLCJmaWxlTmFtZSIsIkRhdGUiLCJkcml2ZUZpbGUiLCJhZGRGaWxlIiwibmFtZSIsImZvcmNlIiwiZXh0IiwiY3JlYXRlTm90aWZpY2F0aW9uIiwiZXhwb3J0ZWRFbnRpdHkiLCJmaWxlSWQiLCJleHBvcnRlZENsaXBzQ291bnQiLCJjdXJzb3IiLCJ0b3RhbCIsImNvdW50QnkiLCJ1c2VySWQiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwib3JkZXJCeSIsInRha2UiLCJhbmRXaGVyZSIsImNsaXBzIiwiZ2V0TWFueSIsImxlbmd0aCIsInVwZGF0ZVByb2dyZXNzIiwiYXQiLCJjbGlwIiwiY29udGVudCIsIkpTT04iLCJzdHJpbmdpZnkiLCJzZXJpYWxpemVDbGlwIiwic2xpY2UiLCJpc0ZpcnN0IiwicHJvY2Vzc0NsaXBOb3RlcyIsImNsaXBJZCIsImV4cG9ydGVkQ2xpcE5vdGVzQ291bnQiLCJsZWZ0Sm9pbkFuZFNlbGVjdCIsImdlbmVyYXRlVmlzaWJpbGl0eVF1ZXJ5IiwiY2xpcE5vdGVzIiwiY2xpcE5vdGUiLCJub3RlQ3JlYXRlZEF0IiwicGFyc2UiLCJub3RlIiwiZGF0ZSIsIm1ha2VOb3Rlc0hpZGRlbkJlZm9yZSIsInBvbGwiLCJoYXNQb2xsIiwiZmluZE9uZUJ5T3JGYWlsIiwibm90ZUlkIiwic2VyaWFsaXplQ2xpcE5vdGUiLCJkZXNjcmlwdGlvbiIsImxhc3RDbGlwcGVkQXQiLCJ0b0lTT1N0cmluZyIsImNyZWF0ZWRBdCIsInRleHQiLCJmaWxlSWRzIiwicmVwbHlJZCIsInJlbm90ZUlkIiwiY3ciLCJ2aXNpYmlsaXR5IiwidmlzaWJsZVVzZXJJZHMiLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJ1cmkiLCJ1cmwiLCJ1c2VybmFtZSIsImhvc3QiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxVQUFVO0FBQzlCLFNBQVNDLFFBQVEsUUFBUSxjQUFjO0FBQ3ZDLFNBQVNDLE1BQU0sRUFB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