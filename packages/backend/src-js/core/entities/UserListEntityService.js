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
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
import { UserEntityService } from "./UserEntityService.js";
export class UserListEntityService {
    userListsRepository;
    userListMembershipsRepository;
    userEntityService;
    idService;
    constructor(userListsRepository, userListMembershipsRepository, userEntityService, idService){
        this.userListsRepository = userListsRepository;
        this.userListMembershipsRepository = userListMembershipsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src) {
        const userList = typeof src === 'object' ? src : await this.userListsRepository.findOneByOrFail({
            id: src
        });
        const users = await this.userListMembershipsRepository.findBy({
            userListId: userList.id
        });
        return {
            id: userList.id,
            createdAt: this.idService.parse(userList.id).date.toISOString(),
            name: userList.name,
            userIds: users.map((x)=>x.userId),
            isPublic: userList.isPublic
        };
    }
    async packMembershipsMany(memberships) {
        const _users = memberships.map(({ user, userId })=>user ?? userId);
        const _userMap = await this.userEntityService.packMany(_users).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(memberships.map(async (x)=>({
                id: x.id,
                createdAt: this.idService.parse(x.id).date.toISOString(),
                userId: x.userId,
                user: _userMap.get(x.userId) ?? await this.userEntityService.pack(x.userId),
                withReplies: x.withReplies
            })));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], UserListEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], UserListEntityService.prototype, "packMembershipsMany", null);
UserListEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userListsRepository)),
    _ts_param(1, Inject(DI.userListMembershipsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserListsRepository === "undefined" ? Object : UserListsRepository,
        typeof UserListMembershipsRepository === "undefined" ? Object : UserListMembershipsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], UserListEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1VzZXJMaXN0RW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXJMaXN0TWVtYmVyc2hpcCwgVXNlckxpc3RNZW1iZXJzaGlwc1JlcG9zaXRvcnksIFVzZXJMaXN0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgfSBmcm9tICdAL21vZGVscy9CbG9ja2luZy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlckxpc3QgfSBmcm9tICdAL21vZGVscy9Vc2VyTGlzdC5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnLi9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBVc2VyTGlzdEVudGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJMaXN0c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSB1c2VyTGlzdHNSZXBvc2l0b3J5OiBVc2VyTGlzdHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5OiBVc2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrKFxuXHRcdHNyYzogTWlVc2VyTGlzdFsnaWQnXSB8IE1pVXNlckxpc3QsXG5cdCk6IFByb21pc2U8UGFja2VkPCdVc2VyTGlzdCc+PiB7XG5cdFx0Y29uc3QgdXNlckxpc3QgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMudXNlckxpc3RzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0Y29uc3QgdXNlcnMgPSBhd2FpdCB0aGlzLnVzZXJMaXN0TWVtYmVyc2hpcHNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHR1c2VyTGlzdElkOiB1c2VyTGlzdC5pZCxcblx0XHR9KTtcblxuXHRcdHJldHVybiB7XG5cdFx0XHRpZDogdXNlckxpc3QuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKHVzZXJMaXN0LmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRuYW1lOiB1c2VyTGlzdC5uYW1lLFxuXHRcdFx0dXNlcklkczogdXNlcnMubWFwKHggPT4geC51c2VySWQpLFxuXHRcdFx0aXNQdWJsaWM6IHVzZXJMaXN0LmlzUHVibGljLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNZW1iZXJzaGlwc01hbnkoXG5cdFx0bWVtYmVyc2hpcHM6IE1pVXNlckxpc3RNZW1iZXJzaGlwW10sXG5cdCkge1xuXHRcdGNvbnN0IF91c2VycyA9IG1lbWJlcnNoaXBzLm1hcCgoeyB1c2VyLCB1c2VySWQgfSkgPT4gdXNlciA/PyB1c2VySWQpO1xuXHRcdGNvbnN0IF91c2VyTWFwID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShfdXNlcnMpXG5cdFx0XHQudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwobWVtYmVyc2hpcHMubWFwKGFzeW5jIHggPT4gKHtcblx0XHRcdGlkOiB4LmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZSh4LmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHR1c2VySWQ6IHgudXNlcklkLFxuXHRcdFx0dXNlcjogX3VzZXJNYXAuZ2V0KHgudXNlcklkKSA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soeC51c2VySWQpLFxuXHRcdFx0d2l0aFJlcGxpZXM6IHgud2l0aFJlcGxpZXMsXG5cdFx0fSkpKTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIlVzZXJMaXN0RW50aXR5U2VydmljZSIsInVzZXJMaXN0c1JlcG9zaXRvcnkiLCJ1c2VyTGlzdE1lbWJlcnNoaXBzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicGFjayIsInNyYyIsInVzZXJMaXN0IiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJ1c2VycyIsImZpbmRCeSIsInVzZXJMaXN0SWQiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsIm5hbWUiLCJ1c2VySWRzIiwibWFwIiwieCIsInVzZXJJZCIsImlzUHVibGljIiwicGFja01lbWJlcnNoaXBzTWFueSIsIm1lbWJlcnNoaXBzIiwiX3VzZXJzIiwidXNlciIsIl91c2VyTWFwIiwicGFja01hbnkiLCJ0aGVuIiwiTWFwIiwidSIsIlByb21pc2UiLCJhbGwiLCJnZXQiLCJ3aXRoUmVwbGllcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUtyQyxTQUFTQyxRQUFRLFFBQVEsc0JBQWtCO0FBQzNDLFNBQVNDLFNBQVMsUUFBUSxrQkFBc0I7QUFDaEQsU0FBU0MsaUJBQWlCLFFBQVEseUJBQXlCO0FBRzNELE9BQU8sTUFBTUM7Ozs7O0lBQ1osWUFDQyxBQUNRQyxtQkFBd0MsRUFFaEQsQUFDUUMsNkJBQTRELEVBRXBFLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjthQVBPSCxzQkFBQUE7YUFHQUMsZ0NBQUFBO2FBRUFDLG9CQUFBQTthQUNBQyxZQUFBQTtJQUVUO0lBRUEsTUFDYUMsS0FDWkMsR0FBa0MsRUFDSjtRQUM5QixNQUFNQyxXQUFXLE9BQU9ELFFBQVEsV0FBV0EsTUFBTSxNQUFNLElBQUksQ0FBQ0wsbUJBQW1CLENBQUNPLGVBQWUsQ0FBQztZQUFFQyxJQUFJSDtRQUFJO1FBRTFHLE1BQU1JLFFBQVEsTUFBTSxJQUFJLENBQUNSLDZCQUE2QixDQUFDUyxNQUFNLENBQUM7WUFDN0RDLFlBQVlMLFNBQVNFLEVBQUU7UUFDeEI7UUFFQSxPQUFPO1lBQ05BLElBQUlGLFNBQVNFLEVBQUU7WUFDZkksV0FBVyxJQUFJLENBQUNULFNBQVMsQ0FBQ1UsS0FBSyxDQUFDUCxTQUFTRSxFQUFFLEVBQUVNLElBQUksQ0FBQ0MsV0FBVztZQUM3REMsTUFBTVYsU0FBU1UsSUFBSTtZQUNuQkMsU0FBU1IsTUFBTVMsR0FBRyxDQUFDQyxDQUFBQSxJQUFLQSxFQUFFQyxNQUFNO1lBQ2hDQyxVQUFVZixTQUFTZSxRQUFRO1FBQzVCO0lBQ0Q7SUFFQSxNQUNhQyxvQkFDWkMsV0FBbUMsRUFDbEM7UUFDRCxNQUFNQyxTQUFTRCxZQUFZTCxHQUFHLENBQUMsQ0FBQyxFQUFFTyxJQUFJLEVBQUVMLE1BQU0sRUFBRSxHQUFLSyxRQUFRTDtRQUM3RCxNQUFNTSxXQUFXLE1BQU0sSUFBSSxDQUFDeEIsaUJBQWlCLENBQUN5QixRQUFRLENBQUNILFFBQ3JESSxJQUFJLENBQUNuQixDQUFBQSxRQUFTLElBQUlvQixJQUFJcEIsTUFBTVMsR0FBRyxDQUFDWSxDQUFBQSxJQUFLO29CQUFDQSxFQUFFdEIsRUFBRTtvQkFBRXNCO2lCQUFFO1FBQ2hELE9BQU9DLFFBQVFDLEdBQUcsQ0FBQ1QsWUFBWUwsR0FBRyxDQUFDLE9BQU1DLElBQU0sQ0FBQTtnQkFDOUNYLElBQUlXLEVBQUVYLEVBQUU7Z0JBQ1JJLFdBQVcsSUFBSSxDQUFDVCxTQUFTLENBQUNVLEtBQUssQ0FBQ00sRUFBRVgsRUFBRSxFQUFFTSxJQUFJLENBQUNDLFdBQVc7Z0JBQ3RESyxRQUFRRCxFQUFFQyxNQUFNO2dCQUNoQkssTUFBTUMsU0FBU08sR0FBRyxDQUFDZCxFQUFFQyxNQUFNLEtBQUssTUFBTSxJQUFJLENBQUNsQixpQkFBaUIsQ0FBQ0UsSUFBSSxDQUFDZSxFQUFFQyxNQUFNO2dCQUMxRWMsYUFBYWYsRUFBRWUsV0FBVztZQUMzQixDQUFBO0lBQ0Q7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7OzsyQkE3Q2FsQzsyQkFHQUMifQ==