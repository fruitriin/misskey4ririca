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
export class InviteCodeEntityService {
    registrationTicketsRepository;
    userEntityService;
    idService;
    constructor(registrationTicketsRepository, userEntityService, idService){
        this.registrationTicketsRepository = registrationTicketsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src, me, hints) {
        const target = typeof src === 'object' ? src : await this.registrationTicketsRepository.findOneOrFail({
            where: {
                id: src
            },
            relations: [
                'createdBy',
                'usedBy'
            ]
        });
        return await awaitAll({
            id: target.id,
            code: target.code,
            expiresAt: target.expiresAt ? target.expiresAt.toISOString() : null,
            createdAt: this.idService.parse(target.id).date.toISOString(),
            createdBy: target.createdBy ? hints?.packedCreatedBy ?? await this.userEntityService.pack(target.createdBy, me) : null,
            usedBy: target.usedBy ? hints?.packedUsedBy ?? await this.userEntityService.pack(target.usedBy, me) : null,
            usedAt: target.usedAt ? target.usedAt.toISOString() : null,
            used: !!target.usedAt
        });
    }
    async packMany(tickets, me) {
        const _createdBys = tickets.map(({ createdBy, createdById })=>createdBy ?? createdById).filter((x)=>x != null);
        const _usedBys = tickets.map(({ usedBy, usedById })=>usedBy ?? usedById).filter((x)=>x != null);
        const _userMap = await this.userEntityService.packMany([
            ..._createdBys,
            ..._usedBys
        ], me).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(tickets.map((ticket)=>{
            const packedCreatedBy = ticket.createdById != null ? _userMap.get(ticket.createdById) : undefined;
            const packedUsedBy = ticket.usedById != null ? _userMap.get(ticket.usedById) : undefined;
            return this.pack(ticket, me, {
                packedCreatedBy,
                packedUsedBy
            });
        }));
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
], InviteCodeEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], InviteCodeEntityService.prototype, "packMany", null);
InviteCodeEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.registrationTicketsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RegistrationTicketsRepository === "undefined" ? Object : RegistrationTicketsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], InviteCodeEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0ludml0ZUNvZGVFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IFJlZ2lzdHJhdGlvblRpY2tldHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBhd2FpdEFsbCB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2F3YWl0LWFsbC5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVJlZ2lzdHJhdGlvblRpY2tldCB9IGZyb20gJ0AvbW9kZWxzL1JlZ2lzdHJhdGlvblRpY2tldC5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBJbnZpdGVDb2RlRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeTogUmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pUmVnaXN0cmF0aW9uVGlja2V0WydpZCddIHwgTWlSZWdpc3RyYXRpb25UaWNrZXQsXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdFx0aGludHM/OiB7XG5cdFx0XHRwYWNrZWRDcmVhdGVkQnk/OiBQYWNrZWQ8J1VzZXJMaXRlJz4sXG5cdFx0XHRwYWNrZWRVc2VkQnk/OiBQYWNrZWQ8J1VzZXJMaXRlJz4sXG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0ludml0ZUNvZGUnPj4ge1xuXHRcdGNvbnN0IHRhcmdldCA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5yZWdpc3RyYXRpb25UaWNrZXRzUmVwb3NpdG9yeS5maW5kT25lT3JGYWlsKHtcblx0XHRcdHdoZXJlOiB7XG5cdFx0XHRcdGlkOiBzcmMsXG5cdFx0XHR9LFxuXHRcdFx0cmVsYXRpb25zOiBbJ2NyZWF0ZWRCeScsICd1c2VkQnknXSxcblx0XHR9KTtcblxuXHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRpZDogdGFyZ2V0LmlkLFxuXHRcdFx0Y29kZTogdGFyZ2V0LmNvZGUsXG5cdFx0XHRleHBpcmVzQXQ6IHRhcmdldC5leHBpcmVzQXQgPyB0YXJnZXQuZXhwaXJlc0F0LnRvSVNPU3RyaW5nKCkgOiBudWxsLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZSh0YXJnZXQuaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdGNyZWF0ZWRCeTogdGFyZ2V0LmNyZWF0ZWRCeSA/IGhpbnRzPy5wYWNrZWRDcmVhdGVkQnkgPz8gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHRhcmdldC5jcmVhdGVkQnksIG1lKSA6IG51bGwsXG5cdFx0XHR1c2VkQnk6IHRhcmdldC51c2VkQnkgPyBoaW50cz8ucGFja2VkVXNlZEJ5ID8/IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayh0YXJnZXQudXNlZEJ5LCBtZSkgOiBudWxsLFxuXHRcdFx0dXNlZEF0OiB0YXJnZXQudXNlZEF0ID8gdGFyZ2V0LnVzZWRBdC50b0lTT1N0cmluZygpIDogbnVsbCxcblx0XHRcdHVzZWQ6ICEhdGFyZ2V0LnVzZWRBdCxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoXG5cdFx0dGlja2V0czogTWlSZWdpc3RyYXRpb25UaWNrZXRbXSxcblx0XHRtZTogeyBpZDogTWlVc2VyWydpZCddIH0sXG5cdCkge1xuXHRcdGNvbnN0IF9jcmVhdGVkQnlzID0gdGlja2V0cy5tYXAoKHsgY3JlYXRlZEJ5LCBjcmVhdGVkQnlJZCB9KSA9PiBjcmVhdGVkQnkgPz8gY3JlYXRlZEJ5SWQpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdFx0Y29uc3QgX3VzZWRCeXMgPSB0aWNrZXRzLm1hcCgoeyB1c2VkQnksIHVzZWRCeUlkIH0pID0+IHVzZWRCeSA/PyB1c2VkQnlJZCkuZmlsdGVyKHggPT4geCAhPSBudWxsKTtcblx0XHRjb25zdCBfdXNlck1hcCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnkoWy4uLl9jcmVhdGVkQnlzLCAuLi5fdXNlZEJ5c10sIG1lKVxuXHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSk7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKFxuXHRcdFx0dGlja2V0cy5tYXAodGlja2V0ID0+IHtcblx0XHRcdFx0Y29uc3QgcGFja2VkQ3JlYXRlZEJ5ID0gdGlja2V0LmNyZWF0ZWRCeUlkICE9IG51bGwgPyBfdXNlck1hcC5nZXQodGlja2V0LmNyZWF0ZWRCeUlkKSA6IHVuZGVmaW5lZDtcblx0XHRcdFx0Y29uc3QgcGFja2VkVXNlZEJ5ID0gdGlja2V0LnVzZWRCeUlkICE9IG51bGwgPyBfdXNlck1hcC5nZXQodGlja2V0LnVzZWRCeUlkKSA6IHVuZGVmaW5lZDtcblx0XHRcdFx0cmV0dXJuIHRoaXMucGFjayh0aWNrZXQsIG1lLCB7IHBhY2tlZENyZWF0ZWRCeSwgcGFja2VkVXNlZEJ5IH0pO1xuXHRcdFx0fSksXG5cdFx0KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsImF3YWl0QWxsIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIkludml0ZUNvZGVFbnRpdHlTZXJ2aWNlIiwicmVnaXN0cmF0aW9uVGlja2V0c1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBhY2siLCJzcmMiLCJtZSIsImhpbnRzIiwidGFyZ2V0IiwiZmluZE9uZU9yRmFpbCIsIndoZXJlIiwiaWQiLCJyZWxhdGlvbnMiLCJjb2RlIiwiZXhwaXJlc0F0IiwidG9JU09TdHJpbmciLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJjcmVhdGVkQnkiLCJwYWNrZWRDcmVhdGVkQnkiLCJ1c2VkQnkiLCJwYWNrZWRVc2VkQnkiLCJ1c2VkQXQiLCJ1c2VkIiwicGFja01hbnkiLCJ0aWNrZXRzIiwiX2NyZWF0ZWRCeXMiLCJtYXAiLCJjcmVhdGVkQnlJZCIsImZpbHRlciIsIngiLCJfdXNlZEJ5cyIsInVzZWRCeUlkIiwiX3VzZXJNYXAiLCJ0aGVuIiwidXNlcnMiLCJNYXAiLCJ1IiwiUHJvbWlzZSIsImFsbCIsInRpY2tldCIsImdldCIsInVuZGVmaW5lZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxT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