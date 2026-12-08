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
 */ import { Inject, Injectable } from "@nestjs/common";
import { MoreThan } from "typeorm";
import { DI } from "../../di-symbols.js";
import { DriveService } from "../../core/DriveService.js";
import { EmailService } from "../../core/EmailService.js";
import { bindThis } from "../../decorators.js";
import { SearchService } from "../../core/SearchService.js";
import { PageService } from "../../core/PageService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class DeleteAccountProcessorService {
    usersRepository;
    userProfilesRepository;
    notesRepository;
    driveFilesRepository;
    pagesRepository;
    driveService;
    pageService;
    emailService;
    queueLoggerService;
    searchService;
    logger;
    constructor(usersRepository, userProfilesRepository, notesRepository, driveFilesRepository, pagesRepository, driveService, pageService, emailService, queueLoggerService, searchService){
        this.usersRepository = usersRepository;
        this.userProfilesRepository = userProfilesRepository;
        this.notesRepository = notesRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.pagesRepository = pagesRepository;
        this.driveService = driveService;
        this.pageService = pageService;
        this.emailService = emailService;
        this.queueLoggerService = queueLoggerService;
        this.searchService = searchService;
        this.logger = this.queueLoggerService.logger.createSubLogger('delete-account');
    }
    async process(job) {
        this.logger.info(`Deleting account of ${job.data.user.id} ...`);
        const user = await this.usersRepository.findOneBy({
            id: job.data.user.id
        });
        if (user == null) {
            return;
        }
        {
            let cursor = null;
            while(true){
                const notes = await this.notesRepository.find({
                    where: {
                        userId: user.id,
                        ...cursor ? {
                            id: MoreThan(cursor)
                        } : {}
                    },
                    take: 100,
                    order: {
                        id: 1
                    }
                });
                if (notes.length === 0) {
                    break;
                }
                cursor = notes.at(-1)?.id ?? null;
                await this.notesRepository.delete(notes.map((note)=>note.id));
                for (const note of notes){
                    await this.searchService.unindexNote(note);
                }
            }
            this.logger.succ('All of notes deleted');
        }
        {
            let cursor = null;
            while(true){
                const files = await this.driveFilesRepository.find({
                    where: {
                        userId: user.id,
                        ...cursor ? {
                            id: MoreThan(cursor)
                        } : {}
                    },
                    take: 10,
                    order: {
                        id: 1
                    }
                });
                if (files.length === 0) {
                    break;
                }
                cursor = files.at(-1)?.id ?? null;
                for (const file of files){
                    await this.driveService.deleteFileSync(file);
                }
            }
            this.logger.succ('All of files deleted');
        }
        {
            // delete pages. Necessary for decrementing pageCount of notes.
            while(true){
                const pages = await this.pagesRepository.find({
                    where: {
                        userId: user.id
                    },
                    take: 100,
                    order: {
                        id: 1
                    }
                });
                if (pages.length === 0) {
                    break;
                }
                for (const page of pages){
                    await this.pageService.delete(user, page.id);
                }
            }
        }
        {
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: user.id
            });
            if (profile.email && profile.emailVerified) {
                this.emailService.sendEmail(profile.email, 'Account deleted', 'Your account has been deleted.', 'Your account has been deleted.');
            }
        }
        // soft指定されている場合は物理削除しない
        if (job.data.soft) {
        // nop
        } else {
            await this.usersRepository.delete(job.data.user.id);
        }
        return 'Account deleted';
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Bull === "undefined" || typeof Bull.Job === "undefined" ? Object : Bull.Job
    ]),
    _ts_metadata("design:returntype", Promise)
], DeleteAccountProcessorService.prototype, "process", null);
DeleteAccountProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_param(3, Inject(DI.driveFilesRepository)),
    _ts_param(4, Inject(DI.pagesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof PageService === "undefined" ? Object : PageService,
        typeof EmailService === "undefined" ? Object : EmailService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof SearchService === "undefined" ? Object : SearchService
    ])
], DeleteAccountProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0RlbGV0ZUFjY291bnRQcm9jZXNzb3JTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBNb3JlVGhhbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgTm90ZXNSZXBvc2l0b3J5LCBQYWdlc1JlcG9zaXRvcnksIFVzZXJQcm9maWxlc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IERyaXZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ecml2ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaURyaXZlRmlsZSB9IGZyb20gJ0AvbW9kZWxzL0RyaXZlRmlsZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZSB9IGZyb20gJ0AvbW9kZWxzL05vdGUuanMnO1xuaW1wb3J0IHsgRW1haWxTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0VtYWlsU2VydmljZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBTZWFyY2hTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1NlYXJjaFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUGFnZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUGFnZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuaW1wb3J0IHR5cGUgeyBEYlVzZXJEZWxldGVKb2JEYXRhIH0gZnJvbSAnLi4vdHlwZXMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgRGVsZXRlQWNjb3VudFByb2Nlc3NvclNlcnZpY2Uge1xuXHRwcml2YXRlIGxvZ2dlcjogTG9nZ2VyO1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyUHJvZmlsZXNSZXBvc2l0b3J5OiBVc2VyUHJvZmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5ub3Rlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBub3Rlc1JlcG9zaXRvcnk6IE5vdGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnBhZ2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHBhZ2VzUmVwb3NpdG9yeTogUGFnZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBkcml2ZVNlcnZpY2U6IERyaXZlU2VydmljZSxcblx0XHRwcml2YXRlIHBhZ2VTZXJ2aWNlOiBQYWdlU2VydmljZSxcblx0XHRwcml2YXRlIGVtYWlsU2VydmljZTogRW1haWxTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVMb2dnZXJTZXJ2aWNlOiBRdWV1ZUxvZ2dlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzZWFyY2hTZXJ2aWNlOiBTZWFyY2hTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2RlbGV0ZS1hY2NvdW50Jyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3Moam9iOiBCdWxsLkpvYjxEYlVzZXJEZWxldGVKb2JEYXRhPik6IFByb21pc2U8c3RyaW5nIHwgdm9pZD4ge1xuXHRcdHRoaXMubG9nZ2VyLmluZm8oYERlbGV0aW5nIGFjY291bnQgb2YgJHtqb2IuZGF0YS51c2VyLmlkfSAuLi5gKTtcblxuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogam9iLmRhdGEudXNlci5pZCB9KTtcblx0XHRpZiAodXNlciA9PSBudWxsKSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0eyAvLyBEZWxldGUgbm90ZXNcblx0XHRcdGxldCBjdXJzb3I6IE1pTm90ZVsnaWQnXSB8IG51bGwgPSBudWxsO1xuXG5cdFx0XHR3aGlsZSAodHJ1ZSkge1xuXHRcdFx0XHRjb25zdCBub3RlcyA9IGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0XHQuLi4oY3Vyc29yID8geyBpZDogTW9yZVRoYW4oY3Vyc29yKSB9IDoge30pLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dGFrZTogMTAwLFxuXHRcdFx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdFx0XHRpZDogMSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9KSBhcyBNaU5vdGVbXTtcblxuXHRcdFx0XHRpZiAobm90ZXMubGVuZ3RoID09PSAwKSB7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRjdXJzb3IgPSBub3Rlcy5hdCgtMSk/LmlkID8/IG51bGw7XG5cblx0XHRcdFx0YXdhaXQgdGhpcy5ub3Rlc1JlcG9zaXRvcnkuZGVsZXRlKG5vdGVzLm1hcChub3RlID0+IG5vdGUuaWQpKTtcblxuXHRcdFx0XHRmb3IgKGNvbnN0IG5vdGUgb2Ygbm90ZXMpIHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnNlYXJjaFNlcnZpY2UudW5pbmRleE5vdGUobm90ZSk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0dGhpcy5sb2dnZXIuc3VjYygnQWxsIG9mIG5vdGVzIGRlbGV0ZWQnKTtcblx0XHR9XG5cblx0XHR7IC8vIERlbGV0ZSBmaWxlc1xuXHRcdFx0bGV0IGN1cnNvcjogTWlEcml2ZUZpbGVbJ2lkJ10gfCBudWxsID0gbnVsbDtcblxuXHRcdFx0d2hpbGUgKHRydWUpIHtcblx0XHRcdFx0Y29uc3QgZmlsZXMgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0XHQuLi4oY3Vyc29yID8geyBpZDogTW9yZVRoYW4oY3Vyc29yKSB9IDoge30pLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dGFrZTogMTAsXG5cdFx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRcdGlkOiAxLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pIGFzIE1pRHJpdmVGaWxlW107XG5cblx0XHRcdFx0aWYgKGZpbGVzLmxlbmd0aCA9PT0gMCkge1xuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y3Vyc29yID0gZmlsZXMuYXQoLTEpPy5pZCA/PyBudWxsO1xuXG5cdFx0XHRcdGZvciAoY29uc3QgZmlsZSBvZiBmaWxlcykge1xuXHRcdFx0XHRcdGF3YWl0IHRoaXMuZHJpdmVTZXJ2aWNlLmRlbGV0ZUZpbGVTeW5jKGZpbGUpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdHRoaXMubG9nZ2VyLnN1Y2MoJ0FsbCBvZiBmaWxlcyBkZWxldGVkJyk7XG5cdFx0fVxuXG5cdFx0e1xuXHRcdFx0Ly8gZGVsZXRlIHBhZ2VzLiBOZWNlc3NhcnkgZm9yIGRlY3JlbWVudGluZyBwYWdlQ291bnQgb2Ygbm90ZXMuXG5cdFx0XHR3aGlsZSAodHJ1ZSkge1xuXHRcdFx0XHRjb25zdCBwYWdlcyA9IGF3YWl0IHRoaXMucGFnZXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdFx0XHR1c2VySWQ6IHVzZXIuaWQsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR0YWtlOiAxMDAsXG5cdFx0XHRcdFx0b3JkZXI6IHtcblx0XHRcdFx0XHRcdGlkOiAxLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGlmIChwYWdlcy5sZW5ndGggPT09IDApIHtcblx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0fVxuXHRcdFx0XHRmb3IgKGNvbnN0IHBhZ2Ugb2YgcGFnZXMpIHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnBhZ2VTZXJ2aWNlLmRlbGV0ZSh1c2VyLCBwYWdlLmlkKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHsgLy8gU2VuZCBlbWFpbCBub3RpZmljYXRpb25cblx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiB1c2VyLmlkIH0pO1xuXHRcdFx0aWYgKHByb2ZpbGUuZW1haWwgJiYgcHJvZmlsZS5lbWFpbFZlcmlmaWVkKSB7XG5cdFx0XHRcdHRoaXMuZW1haWxTZXJ2aWNlLnNlbmRFbWFpbChwcm9maWxlLmVtYWlsLCAnQWNjb3VudCBkZWxldGVkJyxcblx0XHRcdFx0XHQnWW91ciBhY2NvdW50IGhhcyBiZWVuIGRlbGV0ZWQuJyxcblx0XHRcdFx0XHQnWW91ciBhY2NvdW50IGhhcyBiZWVuIGRlbGV0ZWQuJyk7XG5cdFx0XHR9XG5cdFx0fVxuXG5cdFx0Ly8gc29mdOaMh+WumuOBleOCjOOBpuOBhOOCi+WgtOWQiOOBr+eJqeeQhuWJiumZpOOBl+OBquOBhFxuXHRcdGlmIChqb2IuZGF0YS5zb2Z0KSB7XG5cdFx0Ly8gbm9wXG5cdFx0fSBlbHNlIHtcblx0XHRcdGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmRlbGV0ZShqb2IuZGF0YS51c2VyLmlkKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gJ0FjY291bnQgZGVsZXRlZCc7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiTW9yZVRoYW4iLCJESSIsIkRyaXZlU2VydmljZSIsIkVtYWlsU2VydmljZSIsImJpbmRUaGlzIiwiU2VhcmNoU2VydmljZSIsIlBhZ2VTZXJ2aWNlIiwiUXVldWVMb2dnZXJTZXJ2aWNlIiwiRGVsZXRlQWNjb3VudFByb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJwYWdlc1JlcG9zaXRvcnkiLCJkcml2ZVNlcnZpY2UiLCJwYWdlU2VydmljZSIsImVtYWlsU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsInNlYXJjaFNlcnZpY2UiLCJjcmVhdGVTdWJMb2dnZXIiLCJwcm9jZXNzIiwiam9iIiwiaW5mbyIsImRhdGEiLCJ1c2VyIiwiaWQiLCJmaW5kT25lQnkiLCJjdXJzb3IiLCJub3RlcyIsImZpbmQiLCJ3aGVyZSIsInVzZXJJZCIsInRha2UiLCJvcmRlciIsImxlbmd0aCIsImF0IiwiZGVsZXRlIiwibWFwIiwibm90ZSIsInVuaW5kZXhOb3RlIiwic3VjYyIsImZpbGVzIiwiZmlsZSIsImRlbGV0ZUZpbGVTeW5jIiwicGFnZXMiLCJwYWdlIiwicHJvZmlsZSIsImZpbmRPbmVCeU9yRmFpbCIsImVtYWlsIiwiZW1haWxWZXJpZmllZCIsInNlbmRFbWFpbCIsInNvZnQiXSwibWFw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