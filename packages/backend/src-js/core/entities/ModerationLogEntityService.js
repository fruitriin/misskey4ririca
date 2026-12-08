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
export class ModerationLogEntityService {
    moderationLogsRepository;
    userEntityService;
    idService;
    constructor(moderationLogsRepository, userEntityService, idService){
        this.moderationLogsRepository = moderationLogsRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async pack(src, hint) {
        const log = typeof src === 'object' ? src : await this.moderationLogsRepository.findOneByOrFail({
            id: src
        });
        return await awaitAll({
            id: log.id,
            createdAt: this.idService.parse(log.id).date.toISOString(),
            type: log.type,
            info: log.info,
            userId: log.userId,
            user: hint?.packedUser ?? this.userEntityService.pack(log.user ?? log.userId, null, {
                schema: 'UserDetailedNotMe'
            })
        });
    }
    async packMany(reports) {
        const _users = reports.map(({ user, userId })=>user ?? userId);
        const _userMap = await this.userEntityService.packMany(_users, null, {
            schema: 'UserDetailedNotMe'
        }).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(reports.map((report)=>this.pack(report, {
                packedUser: _userMap.get(report.userId)
            })));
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
], ModerationLogEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ModerationLogEntityService.prototype, "packMany", null);
ModerationLogEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.moderationLogsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModerationLogsRepository === "undefined" ? Object : ModerationLogsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ModerationLogEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL01vZGVyYXRpb25Mb2dFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1vZGVyYXRpb25Mb2dzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgYXdhaXRBbGwgfSBmcm9tICdAL21pc2MvcHJlbHVkZS9hd2FpdC1hbGwuanMnO1xuaW1wb3J0IHR5cGUgeyB9IGZyb20gJ0AvbW9kZWxzL0Jsb2NraW5nLmpzJztcbmltcG9ydCB7IE1pTW9kZXJhdGlvbkxvZyB9IGZyb20gJ0AvbW9kZWxzL01vZGVyYXRpb25Mb2cuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJy4vVXNlckVudGl0eVNlcnZpY2UuanMnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgTW9kZXJhdGlvbkxvZ0VudGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm1vZGVyYXRpb25Mb2dzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dzUmVwb3NpdG9yeTogTW9kZXJhdGlvbkxvZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaU1vZGVyYXRpb25Mb2dbJ2lkJ10gfCBNaU1vZGVyYXRpb25Mb2csXG5cdFx0aGludD86IHtcblx0XHRcdHBhY2tlZFVzZXI/OiBQYWNrZWQ8J1VzZXJEZXRhaWxlZE5vdE1lJz4sXG5cdFx0fSxcblx0KSB7XG5cdFx0Y29uc3QgbG9nID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLm1vZGVyYXRpb25Mb2dzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHtcblx0XHRcdGlkOiBsb2cuaWQsXG5cdFx0XHRjcmVhdGVkQXQ6IHRoaXMuaWRTZXJ2aWNlLnBhcnNlKGxvZy5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0dHlwZTogbG9nLnR5cGUsXG5cdFx0XHRpbmZvOiBsb2cuaW5mbyxcblx0XHRcdHVzZXJJZDogbG9nLnVzZXJJZCxcblx0XHRcdHVzZXI6IGhpbnQ/LnBhY2tlZFVzZXIgPz8gdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGxvZy51c2VyID8/IGxvZy51c2VySWQsIG51bGwsIHtcblx0XHRcdFx0c2NoZW1hOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdFx0fSksXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tNYW55KFxuXHRcdHJlcG9ydHM6IE1pTW9kZXJhdGlvbkxvZ1tdLFxuXHQpIHtcblx0XHRjb25zdCBfdXNlcnMgPSByZXBvcnRzLm1hcCgoeyB1c2VyLCB1c2VySWQgfSkgPT4gdXNlciA/PyB1c2VySWQpO1xuXHRcdGNvbnN0IF91c2VyTWFwID0gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShfdXNlcnMsIG51bGwsIHsgc2NoZW1hOiAnVXNlckRldGFpbGVkTm90TWUnIH0pXG5cdFx0XHQudGhlbih1c2VycyA9PiBuZXcgTWFwKHVzZXJzLm1hcCh1ID0+IFt1LmlkLCB1XSkpKTtcblx0XHRyZXR1cm4gUHJvbWlzZS5hbGwocmVwb3J0cy5tYXAocmVwb3J0ID0+IHRoaXMucGFjayhyZXBvcnQsIHsgcGFja2VkVXNlcjogX3VzZXJNYXAuZ2V0KHJlcG9ydC51c2VySWQpIH0pKSk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJESSIsImF3YWl0QWxsIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJVc2VyRW50aXR5U2VydmljZSIsIk1vZGVyYXRpb25Mb2dFbnRpdHlTZXJ2aWNlIiwibW9kZXJhdGlvbkxvZ3NSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwYWNrIiwic3JjIiwiaGludCIsImxvZyIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJ0eXBlIiwiaW5mbyIsInVzZXJJZCIsInVzZXIiLCJwYWNrZWRVc2VyIiwic2NoZW1hIiwicGFja01hbnkiLCJyZXBvcnRzIiwiX3VzZXJzIiwibWFwIiwiX3VzZXJNYXAiLCJ0aGVuIiwidXNlcnMiLCJNYXAiLCJ1IiwiUHJvbWlzZSIsImFsbCIsInJlcG9ydCIsImdldCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxRQUFRLHNCQUFrQjtBQUVyQyxTQUFTQyxRQUFRLFFBQVEsa0NBQThCO0FBR3ZELFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsU0FBUyxRQUFRLGtCQUFzQjtBQUVoRCxTQUFTQyxpQkFBaUIsUUFBUSx5QkFBeUI7QUFHM0QsT0FBTyxNQUFNQzs7OztJQUNaLFlBQ0MsQUFDUUMsd0JBQWtELEVBRTFELEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxTQUFvQixDQUMzQjthQUpPRiwyQkFBQUE7YUFFQUMsb0JBQUFBO2FBQ0FDLFlBQUFBO0lBRVQ7SUFFQSxNQUNhQyxLQUNaQyxHQUE0QyxFQUM1Q0MsSUFFQyxFQUNBO1FBQ0QsTUFBTUMsTUFBTSxPQUFPRixRQUFRLFdBQVdBLE1BQU0sTUFBTSxJQUFJLENBQUNKLHdCQUF3QixDQUFDTyxlQUFlLENBQUM7WUFBRUMsSUFBSUo7UUFBSTtRQUUxRyxPQUFPLE1BQU1ULFNBQVM7WUFDckJhLElBQUlGLElBQUlFLEVBQUU7WUFDVkMsV0FBVyxJQUFJLENBQUNQLFNBQVMsQ0FBQ1EsS0FBSyxDQUFDSixJQUFJRSxFQUFFLEVBQUVHLElBQUksQ0FBQ0MsV0FBVztZQUN4REMsTUFBTVAsSUFBSU8sSUFBSTtZQUNkQyxNQUFNUixJQUFJUSxJQUFJO1lBQ2RDLFFBQVFULElBQUlTLE1BQU07WUFDbEJDLE1BQU1YLE1BQU1ZLGNBQWMsSUFBSSxDQUFDaEIsaUJBQWlCLENBQUNFLElBQUksQ0FBQ0csSUFBSVUsSUFBSSxJQUFJVixJQUFJUyxNQUFNLEVBQUUsTUFBTTtnQkFDbkZHLFFBQVE7WUFDVDtRQUNEO0lBQ0Q7SUFFQSxNQUNhQyxTQUNaQyxPQUEwQixFQUN6QjtRQUNELE1BQU1DLFNBQVNELFFBQVFFLEdBQUcsQ0FBQyxDQUFDLEVBQUVOLElBQUksRUFBRUQsTUFBTSxFQUFFLEdBQUtDLFFBQVFEO1FBQ3pELE1BQU1RLFdBQVcsTUFBTSxJQUFJLENBQUN0QixpQkFBaUIsQ0FBQ2tCLFFBQVEsQ0FBQ0UsUUFBUSxNQUFNO1lBQUVILFFBQVE7UUFBb0IsR0FDakdNLElBQUksQ0FBQ0MsQ0FBQUEsUUFBUyxJQUFJQyxJQUFJRCxNQUFNSCxHQUFHLENBQUNLLENBQUFBLElBQUs7b0JBQUNBLEVBQUVuQixFQUFFO29CQUFFbUI7aUJBQUU7UUFDaEQsT0FBT0MsUUFBUUMsR0FBRyxDQUFDVCxRQUFRRSxHQUFHLENBQUNRLENBQUFBLFNBQVUsSUFBSSxDQUFDM0IsSUFBSSxDQUFDMkIsUUFBUTtnQkFBRWIsWUFBWU0sU0FBU1EsR0FBRyxDQUFDRCxPQUFPZixNQUFNO1lBQUU7SUFDdEc7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBdENhZiJ9