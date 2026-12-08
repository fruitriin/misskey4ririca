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
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { UserEntityService } from "./UserEntityService.js";
import { DriveFileEntityService } from "./DriveFileEntityService.js";
export class PageEntityService {
    pagesRepository;
    pageLikesRepository;
    driveFilesRepository;
    userEntityService;
    driveFileEntityService;
    idService;
    constructor(pagesRepository, pageLikesRepository, driveFilesRepository, userEntityService, driveFileEntityService, idService){
        this.pagesRepository = pagesRepository;
        this.pageLikesRepository = pageLikesRepository;
        this.driveFilesRepository = driveFilesRepository;
        this.userEntityService = userEntityService;
        this.driveFileEntityService = driveFileEntityService;
        this.idService = idService;
    }
    async pack(src, me, hint) {
        const meId = me ? me.id : null;
        const page = typeof src === 'object' ? src : await this.pagesRepository.findOneByOrFail({
            id: src
        });
        const attachedFiles = [];
        const collectFile = (xs)=>{
            for (const x of xs){
                if (x.type === 'image') {
                    attachedFiles.push(this.driveFilesRepository.findOneBy({
                        id: x.fileId,
                        userId: page.userId
                    }));
                }
                if (x.children) {
                    collectFile(x.children);
                }
            }
        };
        collectFile(page.content);
        // 後方互換性のため
        let migrated = false;
        const migrate = (xs)=>{
            for (const x of xs){
                if (x.type === 'input') {
                    if (x.inputType === 'text') {
                        x.type = 'textInput';
                    }
                    if (x.inputType === 'number') {
                        x.type = 'numberInput';
                        if (x.default) x.default = parseInt(x.default, 10);
                    }
                    migrated = true;
                }
                if (x.children) {
                    migrate(x.children);
                }
            }
        };
        migrate(page.content);
        if (migrated) {
            this.pagesRepository.update(page.id, {
                content: page.content
            });
        }
        return await awaitAll({
            id: page.id,
            createdAt: this.idService.parse(page.id).date.toISOString(),
            updatedAt: page.updatedAt.toISOString(),
            userId: page.userId,
            user: hint?.packedUser ?? this.userEntityService.pack(page.user ?? page.userId, me),
            content: page.content,
            variables: page.variables,
            title: page.title,
            name: page.name,
            summary: page.summary,
            hideTitleWhenPinned: page.hideTitleWhenPinned,
            alignCenter: page.alignCenter,
            font: page.font,
            script: page.script,
            eyeCatchingImageId: page.eyeCatchingImageId,
            eyeCatchingImage: page.eyeCatchingImageId ? await this.driveFileEntityService.pack(page.eyeCatchingImageId) : null,
            attachedFiles: this.driveFileEntityService.packMany((await Promise.all(attachedFiles)).filter((x)=>x != null)),
            likedCount: page.likedCount,
            isLiked: meId ? await this.pageLikesRepository.exists({
                where: {
                    pageId: page.id,
                    userId: meId
                }
            }) : undefined
        });
    }
    async packMany(pages, me) {
        const _users = pages.map(({ user, userId })=>user ?? userId);
        const _userMap = await this.userEntityService.packMany(_users, me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(pages.map((page)=>this.pack(page, me, {
                packedUser: _userMap.get(page.userId)
            })));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], PageEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], PageEntityService.prototype, "packMany", null);
PageEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.pagesRepository)),
    _ts_param(1, Inject(DI.pageLikesRepository)),
    _ts_param(2, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PagesRepository === "undefined" ? Object : PagesRepository,
        typeof PageLikesRepository === "undefined" ? Object : PageLikesRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], PageEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1BhZ2VFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5LCBQYWdlc1JlcG9zaXRvcnksIFBhZ2VMaWtlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVBhZ2UgfSBmcm9tICdAL21vZGVscy9QYWdlLmpzJztcbmltcG9ydCB0eXBlIHsgTWlEcml2ZUZpbGUgfSBmcm9tICdAL21vZGVscy9Ecml2ZUZpbGUuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJy4vVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRHJpdmVGaWxlRW50aXR5U2VydmljZSB9IGZyb20gJy4vRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBQYWdlRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucGFnZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcGFnZXNSZXBvc2l0b3J5OiBQYWdlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnBhZ2VMaWtlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBwYWdlTGlrZXNSZXBvc2l0b3J5OiBQYWdlTGlrZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pUGFnZVsnaWQnXSB8IE1pUGFnZSxcblx0XHRtZT86IHsgaWQ6IE1pVXNlclsnaWQnXSB9IHwgbnVsbCB8IHVuZGVmaW5lZCxcblx0XHRoaW50Pzoge1xuXHRcdFx0cGFja2VkVXNlcj86IFBhY2tlZDwnVXNlckxpdGUnPlxuXHRcdH0sXG5cdCk6IFByb21pc2U8UGFja2VkPCdQYWdlJz4+IHtcblx0XHRjb25zdCBtZUlkID0gbWUgPyBtZS5pZCA6IG51bGw7XG5cdFx0Y29uc3QgcGFnZSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5wYWdlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IHNyYyB9KTtcblxuXHRcdGNvbnN0IGF0dGFjaGVkRmlsZXM6IFByb21pc2U8TWlEcml2ZUZpbGUgfCBudWxsPltdID0gW107XG5cdFx0Y29uc3QgY29sbGVjdEZpbGUgPSAoeHM6IGFueVtdKSA9PiB7XG5cdFx0XHRmb3IgKGNvbnN0IHggb2YgeHMpIHtcblx0XHRcdFx0aWYgKHgudHlwZSA9PT0gJ2ltYWdlJykge1xuXHRcdFx0XHRcdGF0dGFjaGVkRmlsZXMucHVzaCh0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdFx0XHRpZDogeC5maWxlSWQsXG5cdFx0XHRcdFx0XHR1c2VySWQ6IHBhZ2UudXNlcklkLFxuXHRcdFx0XHRcdH0pKTtcblx0XHRcdFx0fVxuXHRcdFx0XHRpZiAoeC5jaGlsZHJlbikge1xuXHRcdFx0XHRcdGNvbGxlY3RGaWxlKHguY2hpbGRyZW4pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fTtcblx0XHRjb2xsZWN0RmlsZShwYWdlLmNvbnRlbnQpO1xuXG5cdFx0Ly8g5b6M5pa55LqS5o+b5oCn44Gu44Gf44KBXG5cdFx0bGV0IG1pZ3JhdGVkID0gZmFsc2U7XG5cdFx0Y29uc3QgbWlncmF0ZSA9ICh4czogYW55W10pID0+IHtcblx0XHRcdGZvciAoY29uc3QgeCBvZiB4cykge1xuXHRcdFx0XHRpZiAoeC50eXBlID09PSAnaW5wdXQnKSB7XG5cdFx0XHRcdFx0aWYgKHguaW5wdXRUeXBlID09PSAndGV4dCcpIHtcblx0XHRcdFx0XHRcdHgudHlwZSA9ICd0ZXh0SW5wdXQnO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0XHRpZiAoeC5pbnB1dFR5cGUgPT09ICdudW1iZXInKSB7XG5cdFx0XHRcdFx0XHR4LnR5cGUgPSAnbnVtYmVySW5wdXQnO1xuXHRcdFx0XHRcdFx0aWYgKHguZGVmYXVsdCkgeC5kZWZhdWx0ID0gcGFyc2VJbnQoeC5kZWZhdWx0LCAxMCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdG1pZ3JhdGVkID0gdHJ1ZTtcblx0XHRcdFx0fVxuXHRcdFx0XHRpZiAoeC5jaGlsZHJlbikge1xuXHRcdFx0XHRcdG1pZ3JhdGUoeC5jaGlsZHJlbik7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9O1xuXHRcdG1pZ3JhdGUocGFnZS5jb250ZW50KTtcblx0XHRpZiAobWlncmF0ZWQpIHtcblx0XHRcdHRoaXMucGFnZXNSZXBvc2l0b3J5LnVwZGF0ZShwYWdlLmlkLCB7XG5cdFx0XHRcdGNvbnRlbnQ6IHBhZ2UuY29udGVudCxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRpZDogcGFnZS5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UocGFnZS5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0dXBkYXRlZEF0OiBwYWdlLnVwZGF0ZWRBdC50b0lTT1N0cmluZygpLFxuXHRcdFx0dXNlcklkOiBwYWdlLnVzZXJJZCxcblx0XHRcdHVzZXI6IGhpbnQ/LnBhY2tlZFVzZXIgPz8gdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHBhZ2UudXNlciA/PyBwYWdlLnVzZXJJZCwgbWUpLCAvLyB7IHNjaGVtYTogJ1VzZXJEZXRhaWxlZCcgfSDjgZnjgovjgajnhKHpmZDjg6vjg7zjg5fjgZnjgovjga7jgafms6jmhI9cblx0XHRcdGNvbnRlbnQ6IHBhZ2UuY29udGVudCxcblx0XHRcdHZhcmlhYmxlczogcGFnZS52YXJpYWJsZXMsXG5cdFx0XHR0aXRsZTogcGFnZS50aXRsZSxcblx0XHRcdG5hbWU6IHBhZ2UubmFtZSxcblx0XHRcdHN1bW1hcnk6IHBhZ2Uuc3VtbWFyeSxcblx0XHRcdGhpZGVUaXRsZVdoZW5QaW5uZWQ6IHBhZ2UuaGlkZVRpdGxlV2hlblBpbm5lZCxcblx0XHRcdGFsaWduQ2VudGVyOiBwYWdlLmFsaWduQ2VudGVyLFxuXHRcdFx0Zm9udDogcGFnZS5mb250LFxuXHRcdFx0c2NyaXB0OiBwYWdlLnNjcmlwdCxcblx0XHRcdGV5ZUNhdGNoaW5nSW1hZ2VJZDogcGFnZS5leWVDYXRjaGluZ0ltYWdlSWQsXG5cdFx0XHRleWVDYXRjaGluZ0ltYWdlOiBwYWdlLmV5ZUNhdGNoaW5nSW1hZ2VJZCA/IGF3YWl0IHRoaXMuZHJpdmVGaWxlRW50aXR5U2VydmljZS5wYWNrKHBhZ2UuZXllQ2F0Y2hpbmdJbWFnZUlkKSA6IG51bGwsXG5cdFx0XHRhdHRhY2hlZEZpbGVzOiB0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFja01hbnkoKGF3YWl0IFByb21pc2UuYWxsKGF0dGFjaGVkRmlsZXMpKS5maWx0ZXIoeCA9PiB4ICE9IG51bGwpKSxcblx0XHRcdGxpa2VkQ291bnQ6IHBhZ2UubGlrZWRDb3VudCxcblx0XHRcdGlzTGlrZWQ6IG1lSWQgPyBhd2FpdCB0aGlzLnBhZ2VMaWtlc1JlcG9zaXRvcnkuZXhpc3RzKHsgd2hlcmU6IHsgcGFnZUlkOiBwYWdlLmlkLCB1c2VySWQ6IG1lSWQgfSB9KSA6IHVuZGVmaW5lZCxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoXG5cdFx0cGFnZXM6IE1pUGFnZVtdLFxuXHRcdG1lPzogeyBpZDogTWlVc2VyWydpZCddIH0gfCBudWxsIHwgdW5kZWZpbmVkLFxuXHQpIHtcblx0XHRjb25zdCBfdXNlcnMgPSBwYWdlcy5tYXAoKHsgdXNlciwgdXNlcklkIH0pID0+IHVzZXIgPz8gdXNlcklkKTtcblx0XHRjb25zdCBfdXNlck1hcCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnkoX3VzZXJzLCBtZSlcblx0XHRcdC50aGVuKHVzZXJzID0+IG5ldyBNYXAodXNlcnMubWFwKHUgPT4gW3UuaWQsIHVdKSkpO1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChwYWdlcy5tYXAocGFnZSA9PiB0aGlzLnBhY2socGFnZSwgbWUsIHsgcGFja2VkVXNlcjogX3VzZXJNYXAuZ2V0KHBhZ2UudXNlcklkKSB9KSkpO1xuXHR9XG59XG5cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJhd2FpdEFsbCIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiUGFnZUVudGl0eVNlcnZpY2UiLCJwYWdlc1JlcG9zaXRvcnkiLCJwYWdlTGlrZXNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwYWNrIiwic3JjIiwibWUiLCJoaW50IiwibWVJZCIsImlkIiwicGFnZSIsImZpbmRPbmVCeU9yRmFpbCIsImF0dGFjaGVkRmlsZXMiLCJjb2xsZWN0RmlsZSIsInhzIiwieCIsInR5cGUiLCJwdXNoIiwiZmluZE9uZUJ5IiwiZmlsZUlkIiwidXNlcklkIiwiY2hpbGRyZW4iLCJjb250ZW50IiwibWlncmF0ZWQiLCJtaWdyYXRlIiwiaW5wdXRUeXBlIiwiZGVmYXVsdCIsInBhcnNlSW50IiwidXBkYXRlIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJ1cGRhdGVkQXQiLCJ1c2VyIiwicGFja2VkVXNlciIsInZhcmlhYmxlcyIsInRpdGxlIiwibmFtZSIsInN1bW1hcnkiLCJoaWRlVGl0bGVXaGVuUGlubmVkIiwiYWxpZ25DZW50ZXIiLCJmb250Iiwic2NyaXB0IiwiZXllQ2F0Y2hpbmdJbWFnZUlkIiwiZXllQ2F0Y2hpbmdJbWFnZSIsInBhY2tNYW55IiwiUHJvbWlzZSIsImFsbCIsImZpbHRlciIsImxpa2VkQ291bnQiLCJpc0xpa2VkIiwiZXhpc3RzIiwid2hlcmUiLCJwYWdlSWQiLCJ1bmRlZmluZWQiLCJwYWdlcyIsIl91c2VycyIsIm1hcCIsIl91c2VyTWFwIiwidGhlbiIsInVzZXJzIiwiTWFwIiwidSIsImdldCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFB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