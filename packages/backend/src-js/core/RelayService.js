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
import { IdService } from "./IdService.js";
import { MemorySingleCache } from "../misc/cache.js";
import { QueueService } from "./QueueService.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { DI } from "../di-symbols.js";
import { deepClone } from "../misc/clone.js";
import { bindThis } from "../decorators.js";
import { SystemAccountService } from "./SystemAccountService.js";
export class RelayService {
    relaysRepository;
    idService;
    queueService;
    systemAccountService;
    apRendererService;
    relaysCache;
    constructor(relaysRepository, idService, queueService, systemAccountService, apRendererService){
        this.relaysRepository = relaysRepository;
        this.idService = idService;
        this.queueService = queueService;
        this.systemAccountService = systemAccountService;
        this.apRendererService = apRendererService;
        this.relaysCache = new MemorySingleCache(1000 * 60 * 10); // 10m
    }
    async addRelay(inbox) {
        const relay = await this.relaysRepository.insertOne({
            id: this.idService.gen(),
            inbox,
            status: 'requesting'
        });
        const relayActor = await this.systemAccountService.fetch('relay');
        const follow = this.apRendererService.renderFollowRelay(relay, relayActor);
        const activity = this.apRendererService.addContext(follow);
        this.queueService.deliver(relayActor, activity, relay.inbox, false);
        return relay;
    }
    async removeRelay(inbox) {
        const relay = await this.relaysRepository.findOneBy({
            inbox
        });
        if (relay == null) {
            throw new Error('relay not found');
        }
        const relayActor = await this.systemAccountService.fetch('relay');
        const follow = this.apRendererService.renderFollowRelay(relay, relayActor);
        const undo = this.apRendererService.renderUndo(follow, relayActor);
        const activity = this.apRendererService.addContext(undo);
        this.queueService.deliver(relayActor, activity, relay.inbox, false);
        await this.relaysRepository.delete(relay.id);
    }
    async listRelay() {
        const relays = await this.relaysRepository.find();
        return relays;
    }
    async relayAccepted(id) {
        const result = await this.relaysRepository.update(id, {
            status: 'accepted'
        });
        return JSON.stringify(result);
    }
    async relayRejected(id) {
        const result = await this.relaysRepository.update(id, {
            status: 'rejected'
        });
        return JSON.stringify(result);
    }
    async deliverToRelays(user, activity) {
        if (activity == null) return;
        const relays = await this.relaysCache.fetch(()=>this.relaysRepository.findBy({
                status: 'accepted'
            }));
        if (relays.length === 0) return;
        const copy = deepClone(activity);
        if (!copy.to) copy.to = [
            'https://www.w3.org/ns/activitystreams#Public'
        ];
        const signed = await this.apRendererService.attachLdSignature(copy, user);
        for (const relay of relays){
            this.queueService.deliver(user, signed, relay.inbox, false);
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RelayService.prototype, "addRelay", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RelayService.prototype, "removeRelay", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], RelayService.prototype, "listRelay", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RelayService.prototype, "relayAccepted", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RelayService.prototype, "relayRejected", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RelayService.prototype, "deliverToRelays", null);
RelayService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.relaysRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RelaysRepository === "undefined" ? Object : RelaysRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof SystemAccountService === "undefined" ? Object : SystemAccountService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService
    ])
], RelayService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1JlbGF5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB0eXBlIHsgUmVsYXlzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBNZW1vcnlTaW5nbGVDYWNoZSB9IGZyb20gJ0AvbWlzYy9jYWNoZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUmVsYXkgfSBmcm9tICdAL21vZGVscy9SZWxheS5qcyc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IGRlZXBDbG9uZSB9IGZyb20gJ0AvbWlzYy9jbG9uZS5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1BY2NvdW50U2VydmljZSB9IGZyb20gJ0AvY29yZS9TeXN0ZW1BY2NvdW50U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBSZWxheVNlcnZpY2Uge1xuXHRwcml2YXRlIHJlbGF5c0NhY2hlOiBNZW1vcnlTaW5nbGVDYWNoZTxNaVJlbGF5W10+O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVsYXlzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJlbGF5c1JlcG9zaXRvcnk6IFJlbGF5c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBzeXN0ZW1BY2NvdW50U2VydmljZTogU3lzdGVtQWNjb3VudFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdCkge1xuXHRcdHRoaXMucmVsYXlzQ2FjaGUgPSBuZXcgTWVtb3J5U2luZ2xlQ2FjaGU8TWlSZWxheVtdPigxMDAwICogNjAgKiAxMCk7IC8vIDEwbVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBhZGRSZWxheShpbmJveDogc3RyaW5nKTogUHJvbWlzZTxNaVJlbGF5PiB7XG5cdFx0Y29uc3QgcmVsYXkgPSBhd2FpdCB0aGlzLnJlbGF5c1JlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdGluYm94LFxuXHRcdFx0c3RhdHVzOiAncmVxdWVzdGluZycsXG5cdFx0fSk7XG5cblx0XHRjb25zdCByZWxheUFjdG9yID0gYXdhaXQgdGhpcy5zeXN0ZW1BY2NvdW50U2VydmljZS5mZXRjaCgncmVsYXknKTtcblx0XHRjb25zdCBmb2xsb3cgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvd1JlbGF5KHJlbGF5LCByZWxheUFjdG9yKTtcblx0XHRjb25zdCBhY3Rpdml0eSA9IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYWRkQ29udGV4dChmb2xsb3cpO1xuXHRcdHRoaXMucXVldWVTZXJ2aWNlLmRlbGl2ZXIocmVsYXlBY3RvciwgYWN0aXZpdHksIHJlbGF5LmluYm94LCBmYWxzZSk7XG5cblx0XHRyZXR1cm4gcmVsYXk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlbW92ZVJlbGF5KGluYm94OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRjb25zdCByZWxheSA9IGF3YWl0IHRoaXMucmVsYXlzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0aW5ib3gsXG5cdFx0fSk7XG5cblx0XHRpZiAocmVsYXkgPT0gbnVsbCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdyZWxheSBub3QgZm91bmQnKTtcblx0XHR9XG5cblx0XHRjb25zdCByZWxheUFjdG9yID0gYXdhaXQgdGhpcy5zeXN0ZW1BY2NvdW50U2VydmljZS5mZXRjaCgncmVsYXknKTtcblx0XHRjb25zdCBmb2xsb3cgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLnJlbmRlckZvbGxvd1JlbGF5KHJlbGF5LCByZWxheUFjdG9yKTtcblx0XHRjb25zdCB1bmRvID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5yZW5kZXJVbmRvKGZvbGxvdywgcmVsYXlBY3Rvcik7XG5cdFx0Y29uc3QgYWN0aXZpdHkgPSB0aGlzLmFwUmVuZGVyZXJTZXJ2aWNlLmFkZENvbnRleHQodW5kbyk7XG5cdFx0dGhpcy5xdWV1ZVNlcnZpY2UuZGVsaXZlcihyZWxheUFjdG9yLCBhY3Rpdml0eSwgcmVsYXkuaW5ib3gsIGZhbHNlKTtcblxuXHRcdGF3YWl0IHRoaXMucmVsYXlzUmVwb3NpdG9yeS5kZWxldGUocmVsYXkuaWQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBsaXN0UmVsYXkoKTogUHJvbWlzZTxNaVJlbGF5W10+IHtcblx0XHRjb25zdCByZWxheXMgPSBhd2FpdCB0aGlzLnJlbGF5c1JlcG9zaXRvcnkuZmluZCgpO1xuXHRcdHJldHVybiByZWxheXM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlbGF5QWNjZXB0ZWQoaWQ6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5yZWxheXNSZXBvc2l0b3J5LnVwZGF0ZShpZCwge1xuXHRcdFx0c3RhdHVzOiAnYWNjZXB0ZWQnLFxuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIEpTT04uc3RyaW5naWZ5KHJlc3VsdCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHJlbGF5UmVqZWN0ZWQoaWQ6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nPiB7XG5cdFx0Y29uc3QgcmVzdWx0ID0gYXdhaXQgdGhpcy5yZWxheXNSZXBvc2l0b3J5LnVwZGF0ZShpZCwge1xuXHRcdFx0c3RhdHVzOiAncmVqZWN0ZWQnLFxuXHRcdH0pO1xuXG5cdFx0cmV0dXJuIEpTT04uc3RyaW5naWZ5KHJlc3VsdCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGl2ZXJUb1JlbGF5cyh1c2VyOiB7IGlkOiBNaVVzZXJbJ2lkJ107IGhvc3Q6IG51bGw7IH0sIGFjdGl2aXR5OiBhbnkpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHRpZiAoYWN0aXZpdHkgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgcmVsYXlzID0gYXdhaXQgdGhpcy5yZWxheXNDYWNoZS5mZXRjaCgoKSA9PiB0aGlzLnJlbGF5c1JlcG9zaXRvcnkuZmluZEJ5KHtcblx0XHRcdHN0YXR1czogJ2FjY2VwdGVkJyxcblx0XHR9KSk7XG5cdFx0aWYgKHJlbGF5cy5sZW5ndGggPT09IDApIHJldHVybjtcblxuXHRcdGNvbnN0IGNvcHkgPSBkZWVwQ2xvbmUoYWN0aXZpdHkpO1xuXHRcdGlmICghY29weS50bykgY29weS50byA9IFsnaHR0cHM6Ly93d3cudzMub3JnL25zL2FjdGl2aXR5c3RyZWFtcyNQdWJsaWMnXTtcblxuXHRcdGNvbnN0IHNpZ25lZCA9IGF3YWl0IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UuYXR0YWNoTGRTaWduYXR1cmUoY29weSwgdXNlcik7XG5cblx0XHRmb3IgKGNvbnN0IHJlbGF5IG9mIHJlbGF5cykge1xuXHRcdFx0dGhpcy5xdWV1ZVNlcnZpY2UuZGVsaXZlcih1c2VyLCBzaWduZWQsIHJlbGF5LmluYm94LCBmYWxzZSk7XG5cdFx0fVxuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIklkU2VydmljZSIsIk1lbW9yeVNpbmdsZUNhY2hlIiwiUXVldWVTZXJ2aWNlIiwiQXBSZW5kZXJlclNlcnZpY2UiLCJESSIsImRlZXBDbG9uZSIsImJpbmRUaGlzIiwiU3lzdGVtQWNjb3VudFNlcnZpY2UiLCJSZWxheVNlcnZpY2UiLCJyZWxheXNDYWNoZSIsInJlbGF5c1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJxdWV1ZVNlcnZpY2UiLCJzeXN0ZW1BY2NvdW50U2VydmljZSIsImFwUmVuZGVyZXJTZXJ2aWNlIiwiYWRkUmVsYXkiLCJpbmJveCIsInJlbGF5IiwiaW5zZXJ0T25lIiwiaWQiLCJnZW4iLCJzdGF0dXMiLCJyZWxheUFjdG9yIiwiZmV0Y2giLCJmb2xsb3ciLCJyZW5kZXJGb2xsb3dSZWxheSIsImFjdGl2aXR5IiwiYWRkQ29udGV4dCIsImRlbGl2ZXIiLCJyZW1vdmVSZWxheSIsImZpbmRPbmVCeSIsIkVycm9yIiwidW5kbyIsInJlbmRlclVuZG8iLCJkZWxldGUiLCJsaXN0UmVsYXkiLCJyZWxheXMiLCJmaW5kIiwicmVsYXlBY2NlcHRlZCIsInJlc3VsdCIsInVwZGF0ZSIsIkpTT04iLCJzdHJpbmdpZnkiLCJyZWxheVJlamVjdGVkIiwiZGVsaXZlclRvUmVsYXlzIiwidXNlciIsImZpbmRCeSIsImxlbmd0aCIsImNvcHkiLCJ0byIsInNpZ25lZCIsImF0dGFjaExkU2lnbmF0dXJlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUdwRCxTQUFTQyxTQUFTLFFBQVEsaUJBQXNCO0FBQ2hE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