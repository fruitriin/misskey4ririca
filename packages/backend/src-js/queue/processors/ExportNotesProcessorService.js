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
 */ import { ReadableStream, TextEncoderStream } from "node:stream/web";
import { Inject, Injectable } from "@nestjs/common";
import { MoreThan } from "typeorm";
import { format as dateFormat } from "date-fns";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { createTemp } from "../../misc/create-temp.js";
import { bindThis } from "../../decorators.js";
import { DriveFileEntityService } from "../../core/entities/DriveFileEntityService.js";
import { IdService } from "../../core/IdService.js";
import { NotificationService } from "../../core/NotificationService.js";
import { JsonArrayStream } from "../../misc/JsonArrayStream.js";
import { FileWriterStream } from "../../misc/FileWriterStream.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
class NoteStream extends ReadableStream {
    constructor(job, notesRepository, pollsRepository, driveFileEntityService, idService, userId){
        let exportedNotesCount = 0;
        let cursor = null;
        const totalPromise = notesRepository.countBy({
            userId
        });
        const serialize = (note, poll, files)=>{
            return {
                id: note.id,
                text: note.text,
                createdAt: idService.parse(note.id).date.toISOString(),
                fileIds: note.fileIds,
                files: files,
                replyId: note.replyId,
                renoteId: note.renoteId,
                poll: poll,
                cw: note.cw,
                visibility: note.visibility,
                visibleUserIds: note.visibleUserIds,
                localOnly: note.localOnly,
                reactionAcceptance: note.reactionAcceptance
            };
        };
        super({
            async pull (controller) {
                const notes = await notesRepository.find({
                    where: {
                        userId,
                        ...cursor !== null ? {
                            id: MoreThan(cursor)
                        } : {}
                    },
                    take: 100,
                    order: {
                        id: 1
                    }
                });
                if (notes.length === 0) {
                    job.updateProgress(100);
                    controller.close();
                }
                cursor = notes.at(-1)?.id ?? null;
                for (const note of notes){
                    const poll = note.hasPoll ? await pollsRepository.findOneByOrFail({
                        noteId: note.id
                    }) // N+1
                     : null;
                    const files = await driveFileEntityService.packManyByIds(note.fileIds); // N+1
                    const content = serialize(note, poll, files);
                    controller.enqueue(content);
                    exportedNotesCount++;
                }
                const total = await totalPromise;
                job.updateProgress(exportedNotesCount / total * 100);
            }
        });
    }
}
export class ExportNotesProcessorService {
    usersRepository;
    pollsRepository;
    notesRepository;
    driveService;
    queueLoggerService;
    driveFileEntityService;
    idService;
    notificationService;
    logger;
    constructor(usersRepository, pollsRepository, notesRepository, driveService, queueLoggerService, driveFileEntityService, idService, notificationService){
        this.usersRepository = usersRepository;
        this.pollsRepository = pollsRepository;
        this.notesRepository = notesRepository;
        this.driveService = driveService;
        this.queueLoggerService = queueLoggerService;
        this.driveFileEntityService = driveFileEntityService;
        this.idService = idService;
        this.notificationService = notificationService;
        this.logger = this.queueLoggerService.logger.createSubLogger('export-notes');
    }
    async process(job) {
        this.logger.info(`Exporting notes of ${job.data.user.id} ...`);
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
            // メモリが足りなくならないようにストリームで処理する
            await new NoteStream(job, this.notesRepository, this.pollsRepository, this.driveFileEntityService, this.idService, user.id).pipeThrough(new JsonArrayStream()).pipeThrough(new TextEncoderStream()).pipeTo(new FileWriterStream(path));
            this.logger.succ(`Exported to: ${path}`);
            const fileName = 'notes-' + dateFormat(new Date(), 'yyyy-MM-dd-HH-mm-ss') + '.json';
            const driveFile = await this.driveService.addFile({
                user,
                path,
                name: fileName,
                force: true,
                ext: 'json'
            });
            this.logger.succ(`Exported to: ${driveFile.id}`);
            this.notificationService.createNotification(user.id, 'exportCompleted', {
                exportedEntity: 'note',
                fileId: driveFile.id
            });
        } finally{
            cleanup();
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], ExportNotesProcessorService.prototype, "process", null);
ExportNotesProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.pollsRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof PollsRepository === "undefined" ? Object : PollsRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], ExportNotesProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0V4cG9ydE5vdGVzUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgUmVhZGFibGVTdHJlYW0sIFRleHRFbmNvZGVyU3RyZWFtIH0gZnJvbSAnbm9kZTpzdHJlYW0vd2ViJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IE1vcmVUaGFuIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBmb3JtYXQgYXMgZGF0ZUZvcm1hdCB9IGZyb20gJ2RhdGUtZm5zJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgTm90ZXNSZXBvc2l0b3J5LCBQb2xsc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgY3JlYXRlVGVtcCB9IGZyb20gJ0AvbWlzYy9jcmVhdGUtdGVtcC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUG9sbCB9IGZyb20gJ0AvbW9kZWxzL1BvbGwuanMnO1xuaW1wb3J0IHR5cGUgeyBNaU5vdGUgfSBmcm9tICdAL21vZGVscy9Ob3RlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RpZmljYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL05vdGlmaWNhdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSnNvbkFycmF5U3RyZWFtIH0gZnJvbSAnQC9taXNjL0pzb25BcnJheVN0cmVhbS5qcyc7XG5pbXBvcnQgeyBGaWxlV3JpdGVyU3RyZWFtIH0gZnJvbSAnQC9taXNjL0ZpbGVXcml0ZXJTdHJlYW0uanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBEYkpvYkRhdGFXaXRoVXNlciB9IGZyb20gJy4uL3R5cGVzLmpzJztcblxuY2xhc3MgTm90ZVN0cmVhbSBleHRlbmRzIFJlYWRhYmxlU3RyZWFtPFJlY29yZDxzdHJpbmcsIHVua25vd24+PiB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdGpvYjogQnVsbC5Kb2IsXG5cdFx0bm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cdFx0cG9sbHNSZXBvc2l0b3J5OiBQb2xsc1JlcG9zaXRvcnksXG5cdFx0ZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRpZFNlcnZpY2U6IElkU2VydmljZSxcblx0XHR1c2VySWQ6IHN0cmluZyxcblx0KSB7XG5cdFx0bGV0IGV4cG9ydGVkTm90ZXNDb3VudCA9IDA7XG5cdFx0bGV0IGN1cnNvcjogTWlOb3RlWydpZCddIHwgbnVsbCA9IG51bGw7XG5cblx0XHRjb25zdCB0b3RhbFByb21pc2UgPSBub3Rlc1JlcG9zaXRvcnkuY291bnRCeSh7IHVzZXJJZCB9KTtcblxuXHRcdGNvbnN0IHNlcmlhbGl6ZSA9IChcblx0XHRcdG5vdGU6IE1pTm90ZSxcblx0XHRcdHBvbGw6IE1pUG9sbCB8IG51bGwsXG5cdFx0XHRmaWxlczogUGFja2VkPCdEcml2ZUZpbGUnPltdLFxuXHRcdCk6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0+IHtcblx0XHRcdHJldHVybiB7XG5cdFx0XHRcdGlkOiBub3RlLmlkLFxuXHRcdFx0XHR0ZXh0OiBub3RlLnRleHQsXG5cdFx0XHRcdGNyZWF0ZWRBdDogaWRTZXJ2aWNlLnBhcnNlKG5vdGUuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0ZmlsZUlkczogbm90ZS5maWxlSWRzLFxuXHRcdFx0XHRmaWxlczogZmlsZXMsXG5cdFx0XHRcdHJlcGx5SWQ6IG5vdGUucmVwbHlJZCxcblx0XHRcdFx0cmVub3RlSWQ6IG5vdGUucmVub3RlSWQsXG5cdFx0XHRcdHBvbGw6IHBvbGwsXG5cdFx0XHRcdGN3OiBub3RlLmN3LFxuXHRcdFx0XHR2aXNpYmlsaXR5OiBub3RlLnZpc2liaWxpdHksXG5cdFx0XHRcdHZpc2libGVVc2VySWRzOiBub3RlLnZpc2libGVVc2VySWRzLFxuXHRcdFx0XHRsb2NhbE9ubHk6IG5vdGUubG9jYWxPbmx5LFxuXHRcdFx0XHRyZWFjdGlvbkFjY2VwdGFuY2U6IG5vdGUucmVhY3Rpb25BY2NlcHRhbmNlLFxuXHRcdFx0fTtcblx0XHR9O1xuXG5cdFx0c3VwZXIoe1xuXHRcdFx0YXN5bmMgcHVsbChjb250cm9sbGVyKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0XHRcdGNvbnN0IG5vdGVzID0gYXdhaXQgbm90ZXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHR1c2VySWQsXG5cdFx0XHRcdFx0XHQuLi4oY3Vyc29yICE9PSBudWxsID8geyBpZDogTW9yZVRoYW4oY3Vyc29yKSB9IDoge30pLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dGFrZTogMTAwLCAvLyAxMDDku7bjgZrjgaTlj5blvpdcblx0XHRcdFx0XHRvcmRlcjogeyBpZDogMSB9LFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRpZiAobm90ZXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdFx0am9iLnVwZGF0ZVByb2dyZXNzKDEwMCk7XG5cdFx0XHRcdFx0Y29udHJvbGxlci5jbG9zZSgpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y3Vyc29yID0gbm90ZXMuYXQoLTEpPy5pZCA/PyBudWxsO1xuXG5cdFx0XHRcdGZvciAoY29uc3Qgbm90ZSBvZiBub3Rlcykge1xuXHRcdFx0XHRcdGNvbnN0IHBvbGwgPSBub3RlLmhhc1BvbGxcblx0XHRcdFx0XHRcdD8gYXdhaXQgcG9sbHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IG5vdGVJZDogbm90ZS5pZCB9KSAvLyBOKzFcblx0XHRcdFx0XHRcdDogbnVsbDtcblx0XHRcdFx0XHRjb25zdCBmaWxlcyA9IGF3YWl0IGRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFja01hbnlCeUlkcyhub3RlLmZpbGVJZHMpOyAvLyBOKzFcblx0XHRcdFx0XHRjb25zdCBjb250ZW50ID0gc2VyaWFsaXplKG5vdGUsIHBvbGwsIGZpbGVzKTtcblxuXHRcdFx0XHRcdGNvbnRyb2xsZXIuZW5xdWV1ZShjb250ZW50KTtcblx0XHRcdFx0XHRleHBvcnRlZE5vdGVzQ291bnQrKztcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGNvbnN0IHRvdGFsID0gYXdhaXQgdG90YWxQcm9taXNlO1xuXHRcdFx0XHRqb2IudXBkYXRlUHJvZ3Jlc3MoZXhwb3J0ZWROb3Rlc0NvdW50IC8gdG90YWwgKiAxMDApO1xuXHRcdFx0fSxcblx0XHR9KTtcblx0fVxufVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRXhwb3J0Tm90ZXNQcm9jZXNzb3JTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5wb2xsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwb2xsc1JlcG9zaXRvcnk6IFBvbGxzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGRyaXZlU2VydmljZTogRHJpdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlOiBEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RpZmljYXRpb25TZXJ2aWNlOiBOb3RpZmljYXRpb25TZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2V4cG9ydC1ub3RlcycpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwcm9jZXNzKGpvYjogQnVsbC5Kb2I8RGJKb2JEYXRhV2l0aFVzZXI+KTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbyhgRXhwb3J0aW5nIG5vdGVzIG9mICR7am9iLmRhdGEudXNlci5pZH0gLi4uYCk7XG5cblx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IGpvYi5kYXRhLnVzZXIuaWQgfSk7XG5cdFx0aWYgKHVzZXIgPT0gbnVsbCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdC8vIENyZWF0ZSB0ZW1wIGZpbGVcblx0XHRjb25zdCBbcGF0aCwgY2xlYW51cF0gPSBhd2FpdCBjcmVhdGVUZW1wKCk7XG5cblx0XHR0aGlzLmxvZ2dlci5pbmZvKGBUZW1wIGZpbGUgaXMgJHtwYXRofWApO1xuXG5cdFx0dHJ5IHtcblx0XHRcdC8vIOODoeODouODquOBjOi2s+OCiuOBquOBj+OBquOCieOBquOBhOOCiOOBhuOBq+OCueODiOODquODvOODoOOBp+WHpueQhuOBmeOCi1xuXHRcdFx0YXdhaXQgbmV3IE5vdGVTdHJlYW0oXG5cdFx0XHRcdGpvYixcblx0XHRcdFx0dGhpcy5ub3Rlc1JlcG9zaXRvcnksXG5cdFx0XHRcdHRoaXMucG9sbHNSZXBvc2l0b3J5LFxuXHRcdFx0XHR0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UsXG5cdFx0XHRcdHRoaXMuaWRTZXJ2aWNlLFxuXHRcdFx0XHR1c2VyLmlkLFxuXHRcdFx0KVxuXHRcdFx0XHQucGlwZVRocm91Z2gobmV3IEpzb25BcnJheVN0cmVhbSgpKVxuXHRcdFx0XHQucGlwZVRocm91Z2gobmV3IFRleHRFbmNvZGVyU3RyZWFtKCkpXG5cdFx0XHRcdC5waXBlVG8obmV3IEZpbGVXcml0ZXJTdHJlYW0ocGF0aCkpO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5zdWNjKGBFeHBvcnRlZCB0bzogJHtwYXRofWApO1xuXG5cdFx0XHRjb25zdCBmaWxlTmFtZSA9ICdub3Rlcy0nICsgZGF0ZUZvcm1hdChuZXcgRGF0ZSgpLCAneXl5eS1NTS1kZC1ISC1tbS1zcycpICsgJy5qc29uJztcblx0XHRcdGNvbnN0IGRyaXZlRmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLmFkZEZpbGUoeyB1c2VyLCBwYXRoLCBuYW1lOiBmaWxlTmFtZSwgZm9yY2U6IHRydWUsIGV4dDogJ2pzb24nIH0pO1xuXG5cdFx0XHR0aGlzLmxvZ2dlci5zdWNjKGBFeHBvcnRlZCB0bzogJHtkcml2ZUZpbGUuaWR9YCk7XG5cblx0XHRcdHRoaXMubm90aWZpY2F0aW9uU2VydmljZS5jcmVhdGVOb3RpZmljYXRpb24odXNlci5pZCwgJ2V4cG9ydENvbXBsZXRlZCcsIHtcblx0XHRcdFx0ZXhwb3J0ZWRFbnRpdHk6ICdub3RlJyxcblx0XHRcdFx0ZmlsZUlkOiBkcml2ZUZpbGUuaWQsXG5cdFx0XHR9KTtcblx0XHR9IGZpbmFsbHkge1xuXHRcdFx0Y2xlYW51cCgpO1xuXHRcdH1cblx0fVxufVxuIl0sIm5hbWVzIjpbIlJlYWRhYmxlU3RyZWFtIiwiVGV4dEVuY29kZXJTdHJlYW0iLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiTW9yZVRoYW4iLCJmb3JtYXQiLCJkYXRlRm9ybWF0IiwiREkiLCJEcml2ZVNlcnZpY2UiLCJjcmVhdGVUZW1wIiwiYmluZFRoaXMiLCJEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiTm90aWZpY2F0aW9uU2VydmljZSIsIkpzb25BcnJheVN0cmVhbSIsIkZpbGVXcml0ZXJTdHJlYW0iLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJOb3RlU3RyZWFtIiwiam9iIiwibm90ZXNSZXBvc2l0b3J5IiwicG9sbHNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInVzZXJJZCIsImV4cG9ydGVkTm90ZXNDb3VudCIsImN1cnNvciIsInRvdGFsUHJvbWlzZSIsImNvdW50QnkiLCJzZXJpYWxpemUiLCJub3RlIiwicG9sbCIsImZpbGVzIiwiaWQiLCJ0ZXh0IiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJmaWxlSWRzIiwicmVwbHlJZCIsInJlbm90ZUlkIiwiY3ciLCJ2aXNpYmlsaXR5IiwidmlzaWJsZVVzZXJJZHMiLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJwdWxsIiwiY29udHJvbGxlciIsIm5vdGVzIiwiZmluZCIsIndoZXJlIiwidGFrZSIsIm9yZGVyIiwibGVuZ3RoIiwidXBkYXRlUHJvZ3Jlc3MiLCJjbG9zZSIsImF0IiwiaGFzUG9sbCIsImZpbmRPbmVCeU9yRmFpbCIsIm5vdGVJZCIsInBhY2tNYW55QnlJZHMiLCJjb250ZW50IiwiZW5xdWV1ZSIsInRvdGFsIiwiRXhwb3J0Tm90ZXNQcm9jZXNzb3JTZXJ2aWNlIiwibG9nZ2VyIiwidXNlcnNSZXBvc2l0b3J5IiwiZHJpdmVTZXJ2aWNlIiwicXVldWVMb2dnZXJTZXJ2aWNlIiwibm90aWZpY2F0aW9uU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJpbmZvIiwiZGF0YSIsInVzZXIiLCJmaW5kT25lQnkiLCJwYXRoIiwiY2xlYW51cCIsInBpcGVUaHJvdWdoIiwicGlwZVRvIiwic3VjYyIsImZpbGVOYW1lIiwiRGF0ZSIsImRyaXZlRmlsZSIsImFkZEZpbGUiLCJuYW1lIiwiZm9yY2UiLCJleHQiLCJjcmVhdGVOb3RpZmljYXRpb24iLCJleHBvcnRlZEVudGl0eSIsImZpbGVJZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxjQUFjLEVBQUVDLGlCQUFpQixRQUFRLGtCQUFrQjtBQUNwRSxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLFVBQVU7QUFDbkMsU0FBU0MsVUFBVUMsVUFBVSxRQUFRLFdBQVc7QUFDaEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUdyQyxTQUFTQyxZQUFZLFFBQVEsNkJBQXlCO0FBQ3RELFNBQVNDLFVBQVUsUUFBUSw0QkFBd0I7QUFHbkQsU0FBU0MsUUFBUSxRQUFRLHNCQUFrQjtBQUMzQyxTQUFTQyxzQkFBc0IsUUFBUSxnREFBNEM7QUFFbkYsU0FBU0MsU0FBUyxRQUFRLDBCQUFzQjtBQUNoRCxTQUFTQyxtQkFBbUIsUUFBUSxvQ0FBZ0M7QUFDcEUsU0FBU0MsZUFBZSxRQUFRLGdDQUE0QjtBQUM1RCxTQUFTQyxnQkFBZ0IsUUFBUSxpQ0FBNkI7QUFDOUQsU0FBU0Msa0JBQWtCLFFBQVEsMkJBQTJCO0FBSTlELE1BQU1DLG1CQUFtQmpCO0lBQ3hCLFlBQ0NrQixHQUFhLEVBQ2JDLGVBQWdDLEVBQ2hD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