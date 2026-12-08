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
import { DataSource, In, Not } from "typeorm";
import { DI } from "../di-symbols.js";
import { MiPage, MiNote } from "../models/_.js";
import { bindThis } from "../decorators.js";
import { RoleService } from "./RoleService.js";
import { IdService } from "./IdService.js";
import { IdentifiableError } from "../misc/identifiable-error.js";
import { ModerationLogService } from "./ModerationLogService.js";
export class PageService {
    db;
    pagesRepository;
    notesRepository;
    usersRepository;
    roleService;
    moderationLogService;
    idService;
    constructor(db, pagesRepository, notesRepository, usersRepository, roleService, moderationLogService, idService){
        this.db = db;
        this.pagesRepository = pagesRepository;
        this.notesRepository = notesRepository;
        this.usersRepository = usersRepository;
        this.roleService = roleService;
        this.moderationLogService = moderationLogService;
        this.idService = idService;
    }
    async create(me, body) {
        await this.pagesRepository.findBy({
            userId: me.id,
            name: body.name
        }).then((result)=>{
            if (result.length > 0) {
                throw new IdentifiableError('1a79e38e-3d83-4423-845b-a9d83ff93b61');
            }
        });
        const page = await this.pagesRepository.insertOne(new MiPage({
            id: this.idService.gen(),
            updatedAt: new Date(),
            title: body.title,
            name: body.name,
            summary: body.summary,
            content: body.content,
            variables: body.variables,
            script: body.script,
            eyeCatchingImageId: body.eyeCatchingImage ? body.eyeCatchingImage.id : null,
            userId: me.id,
            visibility: 'public',
            alignCenter: body.alignCenter,
            hideTitleWhenPinned: body.hideTitleWhenPinned,
            font: body.font
        }));
        const referencedNotes = this.collectReferencedNotes(page.content);
        if (referencedNotes.length > 0) {
            await this.notesRepository.increment({
                id: In(referencedNotes)
            }, 'pageCount', 1);
        }
        return page;
    }
    async update(me, pageId, body) {
        await this.db.transaction(async (transaction)=>{
            const page = await transaction.findOne(MiPage, {
                where: {
                    id: pageId
                },
                lock: {
                    mode: 'for_no_key_update'
                }
            });
            if (page == null) {
                throw new IdentifiableError('66aefd3c-fdb2-4a71-85ae-cc18bea85d3f');
            }
            if (page.userId !== me.id) {
                throw new IdentifiableError('d0017699-8256-46f1-aed4-bc03bed73616');
            }
            if (body.name != null) {
                await transaction.findBy(MiPage, {
                    id: Not(pageId),
                    userId: me.id,
                    name: body.name
                }).then((result)=>{
                    if (result.length > 0) {
                        throw new IdentifiableError('d05bfe24-24b6-4ea2-a3ec-87cc9bf4daa4');
                    }
                });
            }
            await transaction.update(MiPage, page.id, {
                updatedAt: new Date(),
                title: body.title,
                name: body.name,
                summary: body.summary === undefined ? page.summary : body.summary,
                content: body.content,
                variables: body.variables,
                script: body.script,
                alignCenter: body.alignCenter,
                hideTitleWhenPinned: body.hideTitleWhenPinned,
                font: body.font,
                eyeCatchingImageId: body.eyeCatchingImage === undefined ? undefined : body.eyeCatchingImage?.id ?? null
            });
            console.log('page.content', page.content);
            if (body.content != null) {
                const beforeReferencedNotes = this.collectReferencedNotes(page.content);
                const afterReferencedNotes = this.collectReferencedNotes(body.content);
                const removedNotes = beforeReferencedNotes.filter((noteId)=>!afterReferencedNotes.includes(noteId));
                const addedNotes = afterReferencedNotes.filter((noteId)=>!beforeReferencedNotes.includes(noteId));
                if (removedNotes.length > 0) {
                    await transaction.decrement(MiNote, {
                        id: In(removedNotes)
                    }, 'pageCount', 1);
                }
                if (addedNotes.length > 0) {
                    await transaction.increment(MiNote, {
                        id: In(addedNotes)
                    }, 'pageCount', 1);
                }
            }
        });
    }
    async delete(me, pageId) {
        await this.db.transaction(async (transaction)=>{
            const page = await transaction.findOne(MiPage, {
                where: {
                    id: pageId
                },
                lock: {
                    mode: 'pessimistic_write'
                }
            });
            if (page == null) {
                throw new IdentifiableError('66aefd3c-fdb2-4a71-85ae-cc18bea85d3f');
            }
            if (!await this.roleService.isModerator(me) && page.userId !== me.id) {
                throw new IdentifiableError('d0017699-8256-46f1-aed4-bc03bed73616');
            }
            await transaction.delete(MiPage, page.id);
            if (page.userId !== me.id) {
                const user = await this.usersRepository.findOneByOrFail({
                    id: page.userId
                });
                this.moderationLogService.log(me, 'deletePage', {
                    pageId: page.id,
                    pageUserId: page.userId,
                    pageUserUsername: user.username,
                    page
                });
            }
            const referencedNotes = this.collectReferencedNotes(page.content);
            if (referencedNotes.length > 0) {
                await transaction.decrement(MiNote, {
                    id: In(referencedNotes)
                }, 'pageCount', 1);
            }
        });
    }
    collectReferencedNotes(content) {
        const referencingNotes = new Set();
        const recursiveCollect = (content)=>{
            for (const contentElement of content){
                if (typeof contentElement === 'object' && contentElement !== null && 'type' in contentElement) {
                    if (contentElement.type === 'note' && 'note' in contentElement && typeof contentElement.note === 'string') {
                        referencingNotes.add(contentElement.note);
                    }
                    if (contentElement.type === 'section' && 'children' in contentElement && Array.isArray(contentElement.children)) {
                        recursiveCollect(contentElement.children);
                    }
                }
            }
        };
        recursiveCollect(content);
        return [
            ...referencingNotes
        ];
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof PageBody === "undefined" ? Object : PageBody
    ]),
    _ts_metadata("design:returntype", Promise)
], PageService.prototype, "create", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        Object,
        typeof Partial === "undefined" ? Object : Partial
    ]),
    _ts_metadata("design:returntype", Promise)
], PageService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], PageService.prototype, "delete", null);
PageService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.db)),
    _ts_param(1, Inject(DI.pagesRepository)),
    _ts_param(2, Inject(DI.notesRepository)),
    _ts_param(3, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DataSource === "undefined" ? Object : DataSource,
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof NotesRepository === "undefined" ? Object : NotesRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], PageService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1BhZ2VTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBEYXRhU291cmNlLCBJbiwgTm90IH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQge1xuXHR0eXBlIE5vdGVzUmVwb3NpdG9yeSxcblx0TWlQYWdlLFxuXHR0eXBlIFBhZ2VzUmVwb3NpdG9yeSxcblx0TWlEcml2ZUZpbGUsXG5cdHR5cGUgVXNlcnNSZXBvc2l0b3J5LFxuXHRNaU5vdGUsXG59IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGludGVyZmFjZSBQYWdlQm9keSB7XG5cdHRpdGxlOiBzdHJpbmc7XG5cdG5hbWU6IHN0cmluZztcblx0c3VtbWFyeTogc3RyaW5nIHwgbnVsbDtcblx0Y29udGVudDogQXJyYXk8UmVjb3JkPHN0cmluZywgYW55Pj47XG5cdHZhcmlhYmxlczogQXJyYXk8UmVjb3JkPHN0cmluZywgYW55Pj47XG5cdHNjcmlwdDogc3RyaW5nO1xuXHRleWVDYXRjaGluZ0ltYWdlPzogTWlEcml2ZUZpbGUgfCBudWxsO1xuXHRmb250OiAnc2VyaWYnIHwgJ3NhbnMtc2VyaWYnO1xuXHRhbGlnbkNlbnRlcjogYm9vbGVhbjtcblx0aGlkZVRpdGxlV2hlblBpbm5lZDogYm9vbGVhbjtcbn1cblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFBhZ2VTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kYilcblx0XHRwcml2YXRlIGRiOiBEYXRhU291cmNlLFxuXG5cdFx0QEluamVjdChESS5wYWdlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlc1JlcG9zaXRvcnk6IFBhZ2VzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkubm90ZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbm90ZXNSZXBvc2l0b3J5OiBOb3Rlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNyZWF0ZShcblx0XHRtZTogTWlVc2VyLFxuXHRcdGJvZHk6IFBhZ2VCb2R5LFxuXHQpOiBQcm9taXNlPE1pUGFnZT4ge1xuXHRcdGF3YWl0IHRoaXMucGFnZXNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0bmFtZTogYm9keS5uYW1lLFxuXHRcdH0pLnRoZW4ocmVzdWx0ID0+IHtcblx0XHRcdGlmIChyZXN1bHQubGVuZ3RoID4gMCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJzFhNzllMzhlLTNkODMtNDQyMy04NDViLWE5ZDgzZmY5M2I2MScpO1xuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgcGFnZSA9IGF3YWl0IHRoaXMucGFnZXNSZXBvc2l0b3J5Lmluc2VydE9uZShuZXcgTWlQYWdlKHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdHVwZGF0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdHRpdGxlOiBib2R5LnRpdGxlLFxuXHRcdFx0bmFtZTogYm9keS5uYW1lLFxuXHRcdFx0c3VtbWFyeTogYm9keS5zdW1tYXJ5LFxuXHRcdFx0Y29udGVudDogYm9keS5jb250ZW50LFxuXHRcdFx0dmFyaWFibGVzOiBib2R5LnZhcmlhYmxlcyxcblx0XHRcdHNjcmlwdDogYm9keS5zY3JpcHQsXG5cdFx0XHRleWVDYXRjaGluZ0ltYWdlSWQ6IGJvZHkuZXllQ2F0Y2hpbmdJbWFnZSA/IGJvZHkuZXllQ2F0Y2hpbmdJbWFnZS5pZCA6IG51bGwsXG5cdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0dmlzaWJpbGl0eTogJ3B1YmxpYycsXG5cdFx0XHRhbGlnbkNlbnRlcjogYm9keS5hbGlnbkNlbnRlcixcblx0XHRcdGhpZGVUaXRsZVdoZW5QaW5uZWQ6IGJvZHkuaGlkZVRpdGxlV2hlblBpbm5lZCxcblx0XHRcdGZvbnQ6IGJvZHkuZm9udCxcblx0XHR9KSk7XG5cblx0XHRjb25zdCByZWZlcmVuY2VkTm90ZXMgPSB0aGlzLmNvbGxlY3RSZWZlcmVuY2VkTm90ZXMocGFnZS5jb250ZW50KTtcblx0XHRpZiAocmVmZXJlbmNlZE5vdGVzLmxlbmd0aCA+IDApIHtcblx0XHRcdGF3YWl0IHRoaXMubm90ZXNSZXBvc2l0b3J5LmluY3JlbWVudCh7IGlkOiBJbihyZWZlcmVuY2VkTm90ZXMpIH0sICdwYWdlQ291bnQnLCAxKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gcGFnZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlKFxuXHRcdG1lOiBNaVVzZXIsXG5cdFx0cGFnZUlkOiBNaVBhZ2VbJ2lkJ10sXG5cdFx0Ym9keTogUGFydGlhbDxQYWdlQm9keT4sXG5cdCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuZGIudHJhbnNhY3Rpb24oYXN5bmMgKHRyYW5zYWN0aW9uKSA9PiB7XG5cdFx0XHRjb25zdCBwYWdlID0gYXdhaXQgdHJhbnNhY3Rpb24uZmluZE9uZShNaVBhZ2UsIHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRpZDogcGFnZUlkLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRsb2NrOiB7IG1vZGU6ICdmb3Jfbm9fa2V5X3VwZGF0ZScgfSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAocGFnZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignNjZhZWZkM2MtZmRiMi00YTcxLTg1YWUtY2MxOGJlYTg1ZDNmJyk7XG5cdFx0XHR9XG5cdFx0XHRpZiAocGFnZS51c2VySWQgIT09IG1lLmlkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBJZGVudGlmaWFibGVFcnJvcignZDAwMTc2OTktODI1Ni00NmYxLWFlZDQtYmMwM2JlZDczNjE2Jyk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChib2R5Lm5hbWUgIT0gbnVsbCkge1xuXHRcdFx0XHRhd2FpdCB0cmFuc2FjdGlvbi5maW5kQnkoTWlQYWdlLCB7XG5cdFx0XHRcdFx0aWQ6IE5vdChwYWdlSWQpLFxuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdFx0bmFtZTogYm9keS5uYW1lLFxuXHRcdFx0XHR9KS50aGVuKHJlc3VsdCA9PiB7XG5cdFx0XHRcdFx0aWYgKHJlc3VsdC5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgSWRlbnRpZmlhYmxlRXJyb3IoJ2QwNWJmZTI0LTI0YjYtNGVhMi1hM2VjLTg3Y2M5YmY0ZGFhNCcpO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fSk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRyYW5zYWN0aW9uLnVwZGF0ZShNaVBhZ2UsIHBhZ2UuaWQsIHtcblx0XHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHR0aXRsZTogYm9keS50aXRsZSxcblx0XHRcdFx0bmFtZTogYm9keS5uYW1lLFxuXHRcdFx0XHRzdW1tYXJ5OiBib2R5LnN1bW1hcnkgPT09IHVuZGVmaW5lZCA/IHBhZ2Uuc3VtbWFyeSA6IGJvZHkuc3VtbWFyeSxcblx0XHRcdFx0Y29udGVudDogYm9keS5jb250ZW50LFxuXHRcdFx0XHR2YXJpYWJsZXM6IGJvZHkudmFyaWFibGVzLFxuXHRcdFx0XHRzY3JpcHQ6IGJvZHkuc2NyaXB0LFxuXHRcdFx0XHRhbGlnbkNlbnRlcjogYm9keS5hbGlnbkNlbnRlcixcblx0XHRcdFx0aGlkZVRpdGxlV2hlblBpbm5lZDogYm9keS5oaWRlVGl0bGVXaGVuUGlubmVkLFxuXHRcdFx0XHRmb250OiBib2R5LmZvbnQsXG5cdFx0XHRcdGV5ZUNhdGNoaW5nSW1hZ2VJZDogYm9keS5leWVDYXRjaGluZ0ltYWdlID09PSB1bmRlZmluZWQgPyB1bmRlZmluZWQgOiAoYm9keS5leWVDYXRjaGluZ0ltYWdlPy5pZCA/PyBudWxsKSxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zb2xlLmxvZygncGFnZS5jb250ZW50JywgcGFnZS5jb250ZW50KTtcblxuXHRcdFx0aWYgKGJvZHkuY29udGVudCAhPSBudWxsKSB7XG5cdFx0XHRcdGNvbnN0IGJlZm9yZVJlZmVyZW5jZWROb3RlcyA9IHRoaXMuY29sbGVjdFJlZmVyZW5jZWROb3RlcyhwYWdlLmNvbnRlbnQpO1xuXHRcdFx0XHRjb25zdCBhZnRlclJlZmVyZW5jZWROb3RlcyA9IHRoaXMuY29sbGVjdFJlZmVyZW5jZWROb3Rlcyhib2R5LmNvbnRlbnQpO1xuXG5cdFx0XHRcdGNvbnN0IHJlbW92ZWROb3RlcyA9IGJlZm9yZVJlZmVyZW5jZWROb3Rlcy5maWx0ZXIobm90ZUlkID0+ICFhZnRlclJlZmVyZW5jZWROb3Rlcy5pbmNsdWRlcyhub3RlSWQpKTtcblx0XHRcdFx0Y29uc3QgYWRkZWROb3RlcyA9IGFmdGVyUmVmZXJlbmNlZE5vdGVzLmZpbHRlcihub3RlSWQgPT4gIWJlZm9yZVJlZmVyZW5jZWROb3Rlcy5pbmNsdWRlcyhub3RlSWQpKTtcblxuXHRcdFx0XHRpZiAocmVtb3ZlZE5vdGVzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0XHRhd2FpdCB0cmFuc2FjdGlvbi5kZWNyZW1lbnQoTWlOb3RlLCB7IGlkOiBJbihyZW1vdmVkTm90ZXMpIH0sICdwYWdlQ291bnQnLCAxKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRpZiAoYWRkZWROb3Rlcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdFx0YXdhaXQgdHJhbnNhY3Rpb24uaW5jcmVtZW50KE1pTm90ZSwgeyBpZDogSW4oYWRkZWROb3RlcykgfSwgJ3BhZ2VDb3VudCcsIDEpO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGV0ZShtZTogTWlVc2VyLCBwYWdlSWQ6IE1pUGFnZVsnaWQnXSk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGF3YWl0IHRoaXMuZGIudHJhbnNhY3Rpb24oYXN5bmMgKHRyYW5zYWN0aW9uKSA9PiB7XG5cdFx0XHRjb25zdCBwYWdlID0gYXdhaXQgdHJhbnNhY3Rpb24uZmluZE9uZShNaVBhZ2UsIHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRpZDogcGFnZUlkLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRsb2NrOiB7IG1vZGU6ICdwZXNzaW1pc3RpY193cml0ZScgfSwgLy8gc2FtZSBsb2NrIGxldmVsIGFzIERFTEVURVxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChwYWdlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCc2NmFlZmQzYy1mZGIyLTRhNzEtODVhZS1jYzE4YmVhODVkM2YnKTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKCFhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmlzTW9kZXJhdG9yKG1lKSAmJiBwYWdlLnVzZXJJZCAhPT0gbWUuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IElkZW50aWZpYWJsZUVycm9yKCdkMDAxNzY5OS04MjU2LTQ2ZjEtYWVkNC1iYzAzYmVkNzM2MTYnKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdHJhbnNhY3Rpb24uZGVsZXRlKE1pUGFnZSwgcGFnZS5pZCk7XG5cblx0XHRcdGlmIChwYWdlLnVzZXJJZCAhPT0gbWUuaWQpIHtcblx0XHRcdFx0Y29uc3QgdXNlciA9IGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBwYWdlLnVzZXJJZCB9KTtcblx0XHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobWUsICdkZWxldGVQYWdlJywge1xuXHRcdFx0XHRcdHBhZ2VJZDogcGFnZS5pZCxcblx0XHRcdFx0XHRwYWdlVXNlcklkOiBwYWdlLnVzZXJJZCxcblx0XHRcdFx0XHRwYWdlVXNlclVzZXJuYW1lOiB1c2VyLnVzZXJuYW1lLFxuXHRcdFx0XHRcdHBhZ2UsXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCByZWZlcmVuY2VkTm90ZXMgPSB0aGlzLmNvbGxlY3RSZWZlcmVuY2VkTm90ZXMocGFnZS5jb250ZW50KTtcblx0XHRcdGlmIChyZWZlcmVuY2VkTm90ZXMubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRhd2FpdCB0cmFuc2FjdGlvbi5kZWNyZW1lbnQoTWlOb3RlLCB7IGlkOiBJbihyZWZlcmVuY2VkTm90ZXMpIH0sICdwYWdlQ291bnQnLCAxKTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxuXG5cdGNvbGxlY3RSZWZlcmVuY2VkTm90ZXMoY29udGVudDogTWlQYWdlWydjb250ZW50J10pOiBzdHJpbmdbXSB7XG5cdFx0Y29uc3QgcmVmZXJlbmNpbmdOb3RlcyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXHRcdGNvbnN0IHJlY3Vyc2l2ZUNvbGxlY3QgPSAoY29udGVudDogdW5rbm93bltdKSA9PiB7XG5cdFx0XHRmb3IgKGNvbnN0IGNvbnRlbnRFbGVtZW50IG9mIGNvbnRlbnQpIHtcblx0XHRcdFx0aWYgKHR5cGVvZiBjb250ZW50RWxlbWVudCA9PT0gJ29iamVjdCdcblx0XHRcdFx0XHQmJiBjb250ZW50RWxlbWVudCAhPT0gbnVsbFxuXHRcdFx0XHRcdCYmICd0eXBlJyBpbiBjb250ZW50RWxlbWVudCkge1xuXHRcdFx0XHRcdGlmIChjb250ZW50RWxlbWVudC50eXBlID09PSAnbm90ZSdcblx0XHRcdFx0XHRcdCYmICdub3RlJyBpbiBjb250ZW50RWxlbWVudFxuXHRcdFx0XHRcdFx0JiYgdHlwZW9mIGNvbnRlbnRFbGVtZW50Lm5vdGUgPT09ICdzdHJpbmcnKSB7XG5cdFx0XHRcdFx0XHRyZWZlcmVuY2luZ05vdGVzLmFkZChjb250ZW50RWxlbWVudC5ub3RlKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0aWYgKGNvbnRlbnRFbGVtZW50LnR5cGUgPT09ICdzZWN0aW9uJ1xuXHRcdFx0XHRcdFx0JiYgJ2NoaWxkcmVuJyBpbiBjb250ZW50RWxlbWVudFxuXHRcdFx0XHRcdFx0JiYgQXJyYXkuaXNBcnJheShjb250ZW50RWxlbWVudC5jaGlsZHJlbikpIHtcblx0XHRcdFx0XHRcdHJlY3Vyc2l2ZUNvbGxlY3QoY29udGVudEVsZW1lbnQuY2hpbGRyZW4pO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH07XG5cdFx0cmVjdXJzaXZlQ29sbGVjdChjb250ZW50KTtcblx0XHRyZXR1cm4gWy4uLnJlZmVyZW5jaW5nTm90ZXNdO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRhdGFTb3VyY2UiLCJJbiIsIk5vdCIsIkRJIiwiTWlQYWdlIiwiTWlOb3RlIiwiYmluZFRoaXMiLCJSb2xlU2VydmljZSIsIklkU2VydmljZSIsIklkZW50aWZpYWJsZUVycm9yIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJQYWdlU2VydmljZSIsImRiIiwicGFnZXNSZXBvc2l0b3J5Iiwibm90ZXNSZXBvc2l0b3J5IiwidXNlcnNSZXBvc2l0b3J5Iiwicm9sZVNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsImlkU2VydmljZSIsImNyZWF0ZSIsIm1lIiwiYm9keSIsImZpbmRCeSIsInVzZXJJZCIsImlkIiwibmFtZSIsInRoZW4iLCJyZXN1bHQiLCJsZW5ndGgiLCJwYWdlIiwiaW5zZXJ0T25lIiwiZ2VuIiwidXBkYXRlZEF0IiwiRGF0ZSIsInRpdGxlIiwic3VtbWFyeSIsImNvbnRlbnQiLCJ2YXJpYWJsZXMiLCJzY3JpcHQiLCJleWVDYXRjaGluZ0ltYWdlSWQiLCJleWVDYXRjaGluZ0ltYWdlIiwidmlzaWJpbGl0eSIsImFsaWduQ2VudGVyIiwiaGlkZVRpdGxlV2hlblBpbm5lZCIsImZvbnQiLCJyZWZlcmVuY2VkTm90ZXMiLCJjb2xsZWN0UmVmZXJlbmNlZE5vdGVzIiwiaW5jcmVtZW50IiwidXBkYXRlIiwicGFnZUlkIiwidHJhbnNhY3Rpb24iLCJmaW5kT25lIiwid2hlcmUiLCJsb2NrIiwibW9kZSIsInVuZGVmaW5lZCIsImNvbnNvbGUiLCJsb2ciLCJiZWZvcmVSZWZlcmVuY2VkTm90ZXMiLCJhZnRlclJlZmVyZW5jZWROb3RlcyIsInJlbW92ZWROb3RlcyIsImZpbHRlciIsIm5vdGVJZCIsImluY2x1ZGVzIiwiYWRkZWROb3RlcyIsImRlY3JlbWVudCIsImRlbGV0ZSIsImlzTW9kZXJhdG9yIiwidXNlciIsImZpbmRPbmVCeU9yRmFpbCIsInBhZ2VVc2VySWQiLCJwYWdlVXNlclVzZXJuYW1lIiwidXNlcm5hbWUiLCJyZWZlcmVuY2luZ05vdGVzIiwiU2V0IiwicmVjdXJzaXZlQ29sbGVjdCIsImNvbnRlbnRFbGVtZW50IiwidHlwZSIsIm5vdGUiLCJhZGQiLCJBcnJheSIsImlzQXJyYXkiLCJjaGlsZHJlbiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsVUFBVSxFQUFFQyxFQUFFLEVBQUVDLEdBQUcsUUFBUSxVQUFVO0FBQzlDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FFQ0MsTUFBTSxFQUlOQyxNQUFNLFFBQ0EsaUJBQWdCO0FBQ3ZCLFNBQVNDLFFBQVEsUUFBUSxtQkFBa0I7QUFDM0MsU0FBU0MsV0FBVyxRQUFRLG1CQUF3QjtBQUNwRCxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBRWhELFNBQVNDLGlCQUFpQixRQUFRLGdDQUErQjtBQUNqRSxTQUFTQyxvQkFBb0IsUUFBUSw0QkFBaUM7QUFnQnRFLE9BQU8sTUFBTUM7Ozs7Ozs7O0lBQ1osWUFDQyxBQUNRQyxFQUFjLEVBRXRCLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLG9CQUEwQyxFQUNsRCxBQUFRQyxTQUFvQixDQUMzQjthQWRPTixLQUFBQTthQUdBQyxrQkFBQUE7YUFHQUMsa0JBQUFBO2FBR0FDLGtCQUFBQTthQUVBQyxjQUFBQTthQUNBQyx1QkFBQUE7YUFDQUMsWUFBQUE7SUFFVDtJQUVBLE1BQ2FDLE9BQ1pDLEVBQVUsRUFDVkMsSUFBYyxFQUNJO1FBQ2xCLE1BQU0sSUFBSSxDQUFDUixlQUFlLENBQUNTLE1BQU0sQ0FBQztZQUNqQ0MsUUFBUUgsR0FBR0ksRUFBRTtZQUNiQyxNQUFNSixLQUFLSSxJQUFJO1FBQ2hCLEdBQUdDLElBQUksQ0FBQ0MsQ0FBQUE7WUFDUCxJQUFJQSxPQUFPQyxNQUFNLEdBQUcsR0FBRztnQkFDdEIsTUFBTSxJQUFJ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