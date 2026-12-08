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
import { DI } from "../di-symbols.js";
import { ApRendererService } from "./activitypub/ApRendererService.js";
import { RelayService } from "./RelayService.js";
import { ApDeliverManagerService } from "./activitypub/ApDeliverManagerService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { bindThis } from "../decorators.js";
export class AccountUpdateService {
    usersRepository;
    userEntityService;
    apRendererService;
    apDeliverManagerService;
    relayService;
    constructor(usersRepository, userEntityService, apRendererService, apDeliverManagerService, relayService){
        this.usersRepository = usersRepository;
        this.userEntityService = userEntityService;
        this.apRendererService = apRendererService;
        this.apDeliverManagerService = apDeliverManagerService;
        this.relayService = relayService;
    }
    async publishToFollowers(userId) {
        const user = await this.usersRepository.findOneBy({
            id: userId
        });
        if (user == null) throw new Error('user not found');
        // フォロワーがリモートユーザーかつ投稿者がローカルユーザーならUpdateを配信
        if (this.userEntityService.isLocalUser(user)) {
            const content = this.apRendererService.addContext(this.apRendererService.renderUpdate(await this.apRendererService.renderPerson(user), user));
            this.apDeliverManagerService.deliverToFollowers(user, content);
            this.relayService.deliverToRelays(user, content);
        }
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], AccountUpdateService.prototype, "publishToFollowers", null);
AccountUpdateService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ApRendererService === "undefined" ? Object : ApRendererService,
        typeof ApDeliverManagerService === "undefined" ? Object : ApDeliverManagerService,
        typeof RelayService === "undefined" ? Object : RelayService
    ])
], AccountUpdateService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0FjY291bnRVcGRhdGVTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcbmltcG9ydCB7IEFwUmVuZGVyZXJTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2FjdGl2aXR5cHViL0FwUmVuZGVyZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJlbGF5U2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWxheVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQWNjb3VudFVwZGF0ZVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFJlbmRlcmVyU2VydmljZTogQXBSZW5kZXJlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcERlbGl2ZXJNYW5hZ2VyU2VydmljZTogQXBEZWxpdmVyTWFuYWdlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZWxheVNlcnZpY2U6IFJlbGF5U2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHB1Ymxpc2hUb0ZvbGxvd2Vycyh1c2VySWQ6IE1pVXNlclsnaWQnXSkge1xuXHRcdGNvbnN0IHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogdXNlcklkIH0pO1xuXHRcdGlmICh1c2VyID09IG51bGwpIHRocm93IG5ldyBFcnJvcigndXNlciBub3QgZm91bmQnKTtcblxuXHRcdC8vIOODleOCqeODreODr+ODvOOBjOODquODouODvOODiOODpuODvOOCtuODvOOBi+OBpOaKleeov+iAheOBjOODreODvOOCq+ODq+ODpuODvOOCtuODvOOBquOCiVVwZGF0ZeOCkumFjeS/oVxuXHRcdGlmICh0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmlzTG9jYWxVc2VyKHVzZXIpKSB7XG5cdFx0XHRjb25zdCBjb250ZW50ID0gdGhpcy5hcFJlbmRlcmVyU2VydmljZS5hZGRDb250ZXh0KHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyVXBkYXRlKGF3YWl0IHRoaXMuYXBSZW5kZXJlclNlcnZpY2UucmVuZGVyUGVyc29uKHVzZXIpLCB1c2VyKSk7XG5cdFx0XHR0aGlzLmFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlLmRlbGl2ZXJUb0ZvbGxvd2Vycyh1c2VyLCBjb250ZW50KTtcblx0XHRcdHRoaXMucmVsYXlTZXJ2aWNlLmRlbGl2ZXJUb1JlbGF5cyh1c2VyLCBjb250ZW50KTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJBcFJlbmRlcmVyU2VydmljZSIsIlJlbGF5U2VydmljZSIsIkFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJiaW5kVGhpcyIsIkFjY291bnRVcGRhdGVTZXJ2aWNlIiwidXNlcnNSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJhcFJlbmRlcmVyU2VydmljZSIsImFwRGVsaXZlck1hbmFnZXJTZXJ2aWNlIiwicmVsYXlTZXJ2aWNlIiwicHVibGlzaFRvRm9sbG93ZXJzIiwidXNlcklkIiwidXNlciIsImZpbmRPbmVCeSIsImlkIiwiRXJyb3IiLCJpc0xvY2FsVXNlciIsImNvbnRlbnQiLCJhZGRDb250ZXh0IiwicmVuZGVyVXBkYXRlIiwicmVuZGVyUGVyc29uIiwiZGVsaXZlclRvRm9sbG93ZXJzIiwiZGVsaXZlclRvUmVsYXlzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBR3JDLFNBQVNDLGlCQUFpQixRQUFRLHFDQUEwQztBQUM1RSxTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBQ3RELFNBQVNDLHVCQUF1QixRQUFRLDJDQUFnRDtBQUN4RixTQUFTQyxpQkFBaUIsUUFBUSxrQ0FBdUM7QUFDekUsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUczQyxPQUFPLE1BQU1DOzs7Ozs7SUFDWixZQUNDLEFBQ1FDLGVBQWdDLEVBRXhDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsdUJBQWdELEVBQ3hELEFBQVFDLFlBQTBCLENBQ2pDO2FBTk9KLGtCQUFBQTthQUVBQyxvQkFBQUE7YUFDQUMsb0JBQUFBO2FBQ0FDLDBCQUFBQTthQUNBQyxlQUFBQTtJQUVUO0lBRUEsTUFDYUMsbUJBQW1CQyxNQUFvQixFQUFFO1FBQ3JELE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNQLGVBQWUsQ0FBQ1EsU0FBUyxDQUFDO1lBQUVDLElBQUlIO1FBQU87UUFDL0QsSUFBSUMsUUFBUSxNQUFNLE1BQU0sSUFBSUcsTUFBTTtRQUVsQywwQ0FBMEM7UUFDMUMsSUFBSSxJQUFJLENBQUNULGlCQUFpQixDQUFDVSxXQUFXLENBQUNKLE9BQU87WUFDN0MsTUFBTUssVUFBVSxJQUFJLENBQUNWLGlCQUFpQixDQUFDVyxVQUFVLENBQUMsSUFBSSxDQUFDWCxpQkFBaUIsQ0FBQ1ksWUFBWSxDQUFDLE1BQU0sSUFBSSxDQUFDWixpQkFBaUIsQ0FBQ2EsWUFBWSxDQUFDUixPQUFPQTtZQUN2SSxJQUFJLENBQUNKLHVCQUF1QixDQUFDYSxrQkFBa0IsQ0FBQ1QsTUFBTUs7WUFDdEQsSUFBSSxDQUFDUixZQUFZLENBQUNhLGVBQWUsQ0FBQ1YsTUFBTUs7UUFDekM7SUFDRDtBQUNEOzs7Ozs7Ozs7OzsyQkF0QmFaIn0=