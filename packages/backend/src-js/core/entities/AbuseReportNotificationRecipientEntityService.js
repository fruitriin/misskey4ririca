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
import { In } from "typeorm";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { UserEntityService } from "./UserEntityService.js";
import { SystemWebhookEntityService } from "./SystemWebhookEntityService.js";
export class AbuseReportNotificationRecipientEntityService {
    abuseReportNotificationRecipientRepository;
    userEntityService;
    systemWebhookEntityService;
    constructor(abuseReportNotificationRecipientRepository, userEntityService, systemWebhookEntityService){
        this.abuseReportNotificationRecipientRepository = abuseReportNotificationRecipientRepository;
        this.userEntityService = userEntityService;
        this.systemWebhookEntityService = systemWebhookEntityService;
    }
    async pack(src, opts) {
        const recipient = typeof src === 'object' ? src : await this.abuseReportNotificationRecipientRepository.findOneByOrFail({
            id: src
        });
        const user = recipient.userId ? opts?.users.get(recipient.userId) ?? await this.userEntityService.pack(recipient.userId) : undefined;
        const webhook = recipient.systemWebhookId ? opts?.webhooks.get(recipient.systemWebhookId) ?? await this.systemWebhookEntityService.pack(recipient.systemWebhookId) : undefined;
        return {
            id: recipient.id,
            isActive: recipient.isActive,
            updatedAt: recipient.updatedAt.toISOString(),
            name: recipient.name,
            method: recipient.method,
            userId: recipient.userId ?? undefined,
            user: user,
            systemWebhookId: recipient.systemWebhookId ?? undefined,
            systemWebhook: webhook
        };
    }
    async packMany(src) {
        const objs = src.filter((it)=>typeof it === 'object');
        const ids = src.filter((it)=>typeof it === 'string');
        if (ids.length > 0) {
            objs.push(...await this.abuseReportNotificationRecipientRepository.findBy({
                id: In(ids)
            }));
        }
        const userIds = objs.map((it)=>it.userId).filter((x)=>x != null);
        const users = userIds.length > 0 ? await this.userEntityService.packMany(userIds).then((it)=>new Map(it.map((it)=>[
                    it.id,
                    it
                ]))) : new Map();
        const systemWebhookIds = objs.map((it)=>it.systemWebhookId).filter((x)=>x != null);
        const systemWebhooks = systemWebhookIds.length > 0 ? await this.systemWebhookEntityService.packMany(systemWebhookIds).then((it)=>new Map(it.map((it)=>[
                    it.id,
                    it
                ]))) : new Map();
        return Promise.all(objs.map((it)=>this.pack(it, {
                users: users,
                webhooks: systemWebhooks
            }))).then((it)=>it.sort((a, b)=>a.id.localeCompare(b.id)));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationRecipientEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], AbuseReportNotificationRecipientEntityService.prototype, "packMany", null);
AbuseReportNotificationRecipientEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.abuseReportNotificationRecipientRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AbuseReportNotificationRecipientRepository === "undefined" ? Object : AbuseReportNotificationRecipientRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof SystemWebhookEntityService === "undefined" ? Object : SystemWebhookEntityService
    ])
], AbuseReportNotificationRecipientEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0FidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50RW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRSZXBvc2l0b3J5LCBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgU3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvU3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnk6IEFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50UmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlOiBTeXN0ZW1XZWJob29rRW50aXR5U2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50WydpZCddIHwgTWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCxcblx0XHRvcHRzPzoge1xuXHRcdFx0dXNlcnM6IE1hcDxzdHJpbmcsIFBhY2tlZDwnVXNlckxpdGUnPj4sXG5cdFx0XHR3ZWJob29rczogTWFwPHN0cmluZywgUGFja2VkPCdTeXN0ZW1XZWJob29rJz4+LFxuXHRcdH0sXG5cdCk6IFByb21pc2U8UGFja2VkPCdBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCc+PiB7XG5cdFx0Y29uc3QgcmVjaXBpZW50ID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCdcblx0XHRcdD8gc3JjXG5cdFx0XHQ6IGF3YWl0IHRoaXMuYWJ1c2VSZXBvcnROb3RpZmljYXRpb25SZWNpcGllbnRSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cdFx0Y29uc3QgdXNlciA9IHJlY2lwaWVudC51c2VySWRcblx0XHRcdD8gKG9wdHM/LnVzZXJzLmdldChyZWNpcGllbnQudXNlcklkKSA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2s8J1VzZXJMaXRlJz4ocmVjaXBpZW50LnVzZXJJZCkpXG5cdFx0XHQ6IHVuZGVmaW5lZDtcblx0XHRjb25zdCB3ZWJob29rID0gcmVjaXBpZW50LnN5c3RlbVdlYmhvb2tJZFxuXHRcdFx0PyAob3B0cz8ud2ViaG9va3MuZ2V0KHJlY2lwaWVudC5zeXN0ZW1XZWJob29rSWQpID8/IGF3YWl0IHRoaXMuc3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UucGFjayhyZWNpcGllbnQuc3lzdGVtV2ViaG9va0lkKSlcblx0XHRcdDogdW5kZWZpbmVkO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiByZWNpcGllbnQuaWQsXG5cdFx0XHRpc0FjdGl2ZTogcmVjaXBpZW50LmlzQWN0aXZlLFxuXHRcdFx0dXBkYXRlZEF0OiByZWNpcGllbnQudXBkYXRlZEF0LnRvSVNPU3RyaW5nKCksXG5cdFx0XHRuYW1lOiByZWNpcGllbnQubmFtZSxcblx0XHRcdG1ldGhvZDogcmVjaXBpZW50Lm1ldGhvZCxcblx0XHRcdHVzZXJJZDogcmVjaXBpZW50LnVzZXJJZCA/PyB1bmRlZmluZWQsXG5cdFx0XHR1c2VyOiB1c2VyLFxuXHRcdFx0c3lzdGVtV2ViaG9va0lkOiByZWNpcGllbnQuc3lzdGVtV2ViaG9va0lkID8/IHVuZGVmaW5lZCxcblx0XHRcdHN5c3RlbVdlYmhvb2s6IHdlYmhvb2ssXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja01hbnkoXG5cdFx0c3JjOiBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50WydpZCddW10gfCBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50W10sXG5cdCk6IFByb21pc2U8UGFja2VkPCdBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudCc+W10+IHtcblx0XHRjb25zdCBvYmpzID0gc3JjLmZpbHRlcigoaXQpOiBpdCBpcyBNaUFidXNlUmVwb3J0Tm90aWZpY2F0aW9uUmVjaXBpZW50ID0+IHR5cGVvZiBpdCA9PT0gJ29iamVjdCcpO1xuXHRcdGNvbnN0IGlkcyA9IHNyYy5maWx0ZXIoKGl0KTogaXQgaXMgTWlBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFsnaWQnXSA9PiB0eXBlb2YgaXQgPT09ICdzdHJpbmcnKTtcblx0XHRpZiAoaWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdG9ianMucHVzaChcblx0XHRcdFx0Li4uYXdhaXQgdGhpcy5hYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnkuZmluZEJ5KHsgaWQ6IEluKGlkcykgfSksXG5cdFx0XHQpO1xuXHRcdH1cblxuXHRcdGNvbnN0IHVzZXJJZHMgPSBvYmpzLm1hcChpdCA9PiBpdC51c2VySWQpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdFx0Y29uc3QgdXNlcnM6IE1hcDxzdHJpbmcsIFBhY2tlZDwnVXNlckxpdGUnPj4gPSAodXNlcklkcy5sZW5ndGggPiAwKVxuXHRcdFx0PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHVzZXJJZHMpXG5cdFx0XHRcdC50aGVuKGl0ID0+IG5ldyBNYXAoaXQubWFwKGl0ID0+IFtpdC5pZCwgaXRdKSkpXG5cdFx0XHQ6IG5ldyBNYXAoKTtcblxuXHRcdGNvbnN0IHN5c3RlbVdlYmhvb2tJZHMgPSBvYmpzLm1hcChpdCA9PiBpdC5zeXN0ZW1XZWJob29rSWQpLmZpbHRlcih4ID0+IHggIT0gbnVsbCk7XG5cdFx0Y29uc3Qgc3lzdGVtV2ViaG9va3M6IE1hcDxzdHJpbmcsIFBhY2tlZDwnU3lzdGVtV2ViaG9vayc+PiA9IChzeXN0ZW1XZWJob29rSWRzLmxlbmd0aCA+IDApXG5cdFx0XHQ/IGF3YWl0IHRoaXMuc3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UucGFja01hbnkoc3lzdGVtV2ViaG9va0lkcylcblx0XHRcdFx0LnRoZW4oaXQgPT4gbmV3IE1hcChpdC5tYXAoaXQgPT4gW2l0LmlkLCBpdF0pKSlcblx0XHRcdDogbmV3IE1hcCgpO1xuXG5cdFx0cmV0dXJuIFByb21pc2Vcblx0XHRcdC5hbGwoXG5cdFx0XHRcdG9ianMubWFwKGl0ID0+IHRoaXMucGFjayhpdCwgeyB1c2VyczogdXNlcnMsIHdlYmhvb2tzOiBzeXN0ZW1XZWJob29rcyB9KSksXG5cdFx0XHQpXG5cdFx0XHQudGhlbihpdCA9PiBpdC5zb3J0KChhLCBiKSA9PiBhLmlkLmxvY2FsZUNvbXBhcmUoYi5pZCkpKTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkluIiwiREkiLCJiaW5kVGhpcyIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiU3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2UiLCJBYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudEVudGl0eVNlcnZpY2UiLCJhYnVzZVJlcG9ydE5vdGlmaWNhdGlvblJlY2lwaWVudFJlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsInN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlIiwicGFjayIsInNyYyIsIm9wdHMiLCJyZWNpcGllbnQiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsInVzZXIiLCJ1c2VySWQiLCJ1c2VycyIsImdldCIsInVuZGVmaW5lZCIsIndlYmhvb2siLCJzeXN0ZW1XZWJob29rSWQiLCJ3ZWJob29rcyIsImlzQWN0aXZlIiwidXBkYXRlZEF0IiwidG9JU09TdHJpbmciLCJuYW1lIiwibWV0aG9kIiwic3lzdGVtV2ViaG9vayIsInBhY2tNYW55Iiwib2JqcyIsImZpbHRlciIsIml0IiwiaWRzIiwibGVuZ3RoIiwicHVzaCIsImZpbmRCeSIsInVzZXJJZHMiLCJtYXAiLCJ4IiwidGhlbiIsIk1hcCIsInN5c3RlbVdlYmhvb2tJZHMiLCJzeXN0ZW1XZWJob29rcyIsIlByb21pc2UiLCJhbGwiLCJzb3J0IiwiYSIsImIiLCJsb2NhbGVDb21wYXJlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsVUFBVTtBQUM3QixTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBRXJDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FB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