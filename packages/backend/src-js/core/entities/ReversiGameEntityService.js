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
function assertBw(bw) {
    return [
        'random',
        '1',
        '2'
    ].includes(bw);
}
export class ReversiGameEntityService {
    reversiGamesRepository;
    userEntityService;
    idService;
    constructor(reversiGamesRepository, userEntityService, idService){
        this.reversiGamesRepository = reversiGamesRepository;
        this.userEntityService = userEntityService;
        this.idService = idService;
    }
    async packDetail(src, hint) {
        const game = typeof src === 'object' ? src : await this.reversiGamesRepository.findOneByOrFail({
            id: src
        });
        const user1 = hint?.packedUser1 ?? await this.userEntityService.pack(game.user1 ?? game.user1Id);
        const user2 = hint?.packedUser2 ?? await this.userEntityService.pack(game.user2 ?? game.user2Id);
        return await awaitAll({
            id: game.id,
            createdAt: this.idService.parse(game.id).date.toISOString(),
            startedAt: game.startedAt && game.startedAt.toISOString(),
            endedAt: game.endedAt && game.endedAt.toISOString(),
            isStarted: game.isStarted,
            isEnded: game.isEnded,
            form1: game.form1,
            form2: game.form2,
            user1Ready: game.user1Ready,
            user2Ready: game.user2Ready,
            user1Id: game.user1Id,
            user2Id: game.user2Id,
            user1,
            user2,
            winnerId: game.winnerId,
            winner: game.winnerId ? [
                user1,
                user2
            ].find((u)=>u.id === game.winnerId) : null,
            surrenderedUserId: game.surrenderedUserId,
            timeoutUserId: game.timeoutUserId,
            black: game.black,
            bw: assertBw(game.bw) ? game.bw : 'random',
            isLlotheo: game.isLlotheo,
            canPutEverywhere: game.canPutEverywhere,
            loopedBoard: game.loopedBoard,
            timeLimitForEachTurn: game.timeLimitForEachTurn,
            noIrregularRules: game.noIrregularRules,
            logs: game.logs,
            map: game.map
        });
    }
    async packDetailMany(games) {
        const _user1s = games.map(({ user1, user1Id })=>user1 ?? user1Id);
        const _user2s = games.map(({ user2, user2Id })=>user2 ?? user2Id);
        const _userMap = await this.userEntityService.packMany([
            ..._user1s,
            ..._user2s
        ]).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(games.map((game)=>{
            return this.packDetail(game, {
                packedUser1: _userMap.get(game.user1Id),
                packedUser2: _userMap.get(game.user2Id)
            });
        }));
    }
    async packLite(src, hint) {
        const game = typeof src === 'object' ? src : await this.reversiGamesRepository.findOneByOrFail({
            id: src
        });
        const user1 = hint?.packedUser1 ?? await this.userEntityService.pack(game.user1 ?? game.user1Id);
        const user2 = hint?.packedUser2 ?? await this.userEntityService.pack(game.user2 ?? game.user2Id);
        return await awaitAll({
            id: game.id,
            createdAt: this.idService.parse(game.id).date.toISOString(),
            startedAt: game.startedAt && game.startedAt.toISOString(),
            endedAt: game.endedAt && game.endedAt.toISOString(),
            isStarted: game.isStarted,
            isEnded: game.isEnded,
            user1Id: game.user1Id,
            user2Id: game.user2Id,
            user1,
            user2,
            winnerId: game.winnerId,
            winner: game.winnerId ? [
                user1,
                user2
            ].find((u)=>u.id === game.winnerId) : null,
            surrenderedUserId: game.surrenderedUserId,
            timeoutUserId: game.timeoutUserId,
            black: game.black,
            bw: assertBw(game.bw) ? game.bw : 'random',
            isLlotheo: game.isLlotheo,
            canPutEverywhere: game.canPutEverywhere,
            loopedBoard: game.loopedBoard,
            timeLimitForEachTurn: game.timeLimitForEachTurn,
            noIrregularRules: game.noIrregularRules
        });
    }
    async packLiteMany(games) {
        const _user1s = games.map(({ user1, user1Id })=>user1 ?? user1Id);
        const _user2s = games.map(({ user2, user2Id })=>user2 ?? user2Id);
        const _userMap = await this.userEntityService.packMany([
            ..._user1s,
            ..._user2s
        ]).then((users)=>new Map(users.map((u)=>[
                    u.id,
                    u
                ])));
        return Promise.all(games.map((game)=>{
            return this.packLite(game, {
                packedUser1: _userMap.get(game.user1Id),
                packedUser2: _userMap.get(game.user2Id)
            });
        }));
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
], ReversiGameEntityService.prototype, "packDetail", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiGameEntityService.prototype, "packDetailMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiGameEntityService.prototype, "packLite", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiGameEntityService.prototype, "packLiteMany", null);
ReversiGameEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.reversiGamesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ReversiGamesRepository === "undefined" ? Object : ReversiGamesRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ReversiGameEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1JldmVyc2lHYW1lRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBSZXZlcnNpR2FtZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBhd2FpdEFsbCB9IGZyb20gJ0AvbWlzYy9wcmVsdWRlL2F3YWl0LWFsbC5qcyc7XG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IH0gZnJvbSAnQC9tb2RlbHMvQmxvY2tpbmcuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVJldmVyc2lHYW1lIH0gZnJvbSAnQC9tb2RlbHMvUmV2ZXJzaUdhbWUuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJy4vVXNlckVudGl0eVNlcnZpY2UuanMnO1xuXG5mdW5jdGlvbiBhc3NlcnRCdyhidzogc3RyaW5nKTogYncgaXMgUGFja2VkPCdSZXZlcnNpR2FtZURldGFpbGVkJz5bJ2J3J10ge1xuXHRyZXR1cm4gWydyYW5kb20nLCAnMScsICcyJ10uaW5jbHVkZXMoYncpO1xufVxuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlIHtcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5yZXZlcnNpR2FtZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcmV2ZXJzaUdhbWVzUmVwb3NpdG9yeTogUmV2ZXJzaUdhbWVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaWRTZXJ2aWNlOiBJZFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrRGV0YWlsKFxuXHRcdHNyYzogTWlSZXZlcnNpR2FtZVsnaWQnXSB8IE1pUmV2ZXJzaUdhbWUsXG5cdFx0aGludD86IHtcblx0XHRcdHBhY2tlZFVzZXIxPzogUGFja2VkPCdVc2VyTGl0ZSc+LFxuXHRcdFx0cGFja2VkVXNlcjI/OiBQYWNrZWQ8J1VzZXJMaXRlJz4sXG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J1JldmVyc2lHYW1lRGV0YWlsZWQnPj4ge1xuXHRcdGNvbnN0IGdhbWUgPSB0eXBlb2Ygc3JjID09PSAnb2JqZWN0JyA/IHNyYyA6IGF3YWl0IHRoaXMucmV2ZXJzaUdhbWVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0Y29uc3QgdXNlcjEgPSBoaW50Py5wYWNrZWRVc2VyMSA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZ2FtZS51c2VyMSA/PyBnYW1lLnVzZXIxSWQpO1xuXHRcdGNvbnN0IHVzZXIyID0gaGludD8ucGFja2VkVXNlcjIgPz8gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKGdhbWUudXNlcjIgPz8gZ2FtZS51c2VyMklkKTtcblxuXHRcdHJldHVybiBhd2FpdCBhd2FpdEFsbCh7XG5cdFx0XHRpZDogZ2FtZS5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UoZ2FtZS5pZCkuZGF0ZS50b0lTT1N0cmluZygpLFxuXHRcdFx0c3RhcnRlZEF0OiBnYW1lLnN0YXJ0ZWRBdCAmJiBnYW1lLnN0YXJ0ZWRBdC50b0lTT1N0cmluZygpLFxuXHRcdFx0ZW5kZWRBdDogZ2FtZS5lbmRlZEF0ICYmIGdhbWUuZW5kZWRBdC50b0lTT1N0cmluZygpLFxuXHRcdFx0aXNTdGFydGVkOiBnYW1lLmlzU3RhcnRlZCxcblx0XHRcdGlzRW5kZWQ6IGdhbWUuaXNFbmRlZCxcblx0XHRcdGZvcm0xOiBnYW1lLmZvcm0xLFxuXHRcdFx0Zm9ybTI6IGdhbWUuZm9ybTIsXG5cdFx0XHR1c2VyMVJlYWR5OiBnYW1lLnVzZXIxUmVhZHksXG5cdFx0XHR1c2VyMlJlYWR5OiBnYW1lLnVzZXIyUmVhZHksXG5cdFx0XHR1c2VyMUlkOiBnYW1lLnVzZXIxSWQsXG5cdFx0XHR1c2VyMklkOiBnYW1lLnVzZXIySWQsXG5cdFx0XHR1c2VyMSxcblx0XHRcdHVzZXIyLFxuXHRcdFx0d2lubmVySWQ6IGdhbWUud2lubmVySWQsXG5cdFx0XHR3aW5uZXI6IGdhbWUud2lubmVySWQgPyBbdXNlcjEsIHVzZXIyXS5maW5kKHUgPT4gdS5pZCA9PT0gZ2FtZS53aW5uZXJJZCkhIDogbnVsbCxcblx0XHRcdHN1cnJlbmRlcmVkVXNlcklkOiBnYW1lLnN1cnJlbmRlcmVkVXNlcklkLFxuXHRcdFx0dGltZW91dFVzZXJJZDogZ2FtZS50aW1lb3V0VXNlcklkLFxuXHRcdFx0YmxhY2s6IGdhbWUuYmxhY2ssXG5cdFx0XHRidzogYXNzZXJ0QncoZ2FtZS5idykgPyBnYW1lLmJ3IDogJ3JhbmRvbScsXG5cdFx0XHRpc0xsb3RoZW86IGdhbWUuaXNMbG90aGVvLFxuXHRcdFx0Y2FuUHV0RXZlcnl3aGVyZTogZ2FtZS5jYW5QdXRFdmVyeXdoZXJlLFxuXHRcdFx0bG9vcGVkQm9hcmQ6IGdhbWUubG9vcGVkQm9hcmQsXG5cdFx0XHR0aW1lTGltaXRGb3JFYWNoVHVybjogZ2FtZS50aW1lTGltaXRGb3JFYWNoVHVybixcblx0XHRcdG5vSXJyZWd1bGFyUnVsZXM6IGdhbWUubm9JcnJlZ3VsYXJSdWxlcyxcblx0XHRcdGxvZ3M6IGdhbWUubG9ncyxcblx0XHRcdG1hcDogZ2FtZS5tYXAsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tEZXRhaWxNYW55KFxuXHRcdGdhbWVzOiBNaVJldmVyc2lHYW1lW10sXG5cdCkge1xuXHRcdGNvbnN0IF91c2VyMXMgPSBnYW1lcy5tYXAoKHsgdXNlcjEsIHVzZXIxSWQgfSkgPT4gdXNlcjEgPz8gdXNlcjFJZCk7XG5cdFx0Y29uc3QgX3VzZXIycyA9IGdhbWVzLm1hcCgoeyB1c2VyMiwgdXNlcjJJZCB9KSA9PiB1c2VyMiA/PyB1c2VyMklkKTtcblx0XHRjb25zdCBfdXNlck1hcCA9IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFja01hbnkoWy4uLl91c2VyMXMsIC4uLl91c2VyMnNdKVxuXHRcdFx0LnRoZW4odXNlcnMgPT4gbmV3IE1hcCh1c2Vycy5tYXAodSA9PiBbdS5pZCwgdV0pKSk7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKFxuXHRcdFx0Z2FtZXMubWFwKGdhbWUgPT4ge1xuXHRcdFx0XHRyZXR1cm4gdGhpcy5wYWNrRGV0YWlsKGdhbWUsIHtcblx0XHRcdFx0XHRwYWNrZWRVc2VyMTogX3VzZXJNYXAuZ2V0KGdhbWUudXNlcjFJZCksXG5cdFx0XHRcdFx0cGFja2VkVXNlcjI6IF91c2VyTWFwLmdldChnYW1lLnVzZXIySWQpLFxuXHRcdFx0XHR9KTtcblx0XHRcdH0pLFxuXHRcdCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tMaXRlKFxuXHRcdHNyYzogTWlSZXZlcnNpR2FtZVsnaWQnXSB8IE1pUmV2ZXJzaUdhbWUsXG5cdFx0aGludD86IHtcblx0XHRcdHBhY2tlZFVzZXIxPzogUGFja2VkPCdVc2VyTGl0ZSc+LFxuXHRcdFx0cGFja2VkVXNlcjI/OiBQYWNrZWQ8J1VzZXJMaXRlJz4sXG5cdFx0fSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J1JldmVyc2lHYW1lTGl0ZSc+PiB7XG5cdFx0Y29uc3QgZ2FtZSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5yZXZlcnNpR2FtZXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRjb25zdCB1c2VyMSA9IGhpbnQ/LnBhY2tlZFVzZXIxID8/IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhnYW1lLnVzZXIxID8/IGdhbWUudXNlcjFJZCk7XG5cdFx0Y29uc3QgdXNlcjIgPSBoaW50Py5wYWNrZWRVc2VyMiA/PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2soZ2FtZS51c2VyMiA/PyBnYW1lLnVzZXIySWQpO1xuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHtcblx0XHRcdGlkOiBnYW1lLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShnYW1lLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRzdGFydGVkQXQ6IGdhbWUuc3RhcnRlZEF0ICYmIGdhbWUuc3RhcnRlZEF0LnRvSVNPU3RyaW5nKCksXG5cdFx0XHRlbmRlZEF0OiBnYW1lLmVuZGVkQXQgJiYgZ2FtZS5lbmRlZEF0LnRvSVNPU3RyaW5nKCksXG5cdFx0XHRpc1N0YXJ0ZWQ6IGdhbWUuaXNTdGFydGVkLFxuXHRcdFx0aXNFbmRlZDogZ2FtZS5pc0VuZGVkLFxuXHRcdFx0dXNlcjFJZDogZ2FtZS51c2VyMUlkLFxuXHRcdFx0dXNlcjJJZDogZ2FtZS51c2VyMklkLFxuXHRcdFx0dXNlcjEsXG5cdFx0XHR1c2VyMixcblx0XHRcdHdpbm5lcklkOiBnYW1lLndpbm5lcklkLFxuXHRcdFx0d2lubmVyOiBnYW1lLndpbm5lcklkID8gW3VzZXIxLCB1c2VyMl0uZmluZCh1ID0+IHUuaWQgPT09IGdhbWUud2lubmVySWQpISA6IG51bGwsXG5cdFx0XHRzdXJyZW5kZXJlZFVzZXJJZDogZ2FtZS5zdXJyZW5kZXJlZFVzZXJJZCxcblx0XHRcdHRpbWVvdXRVc2VySWQ6IGdhbWUudGltZW91dFVzZXJJZCxcblx0XHRcdGJsYWNrOiBnYW1lLmJsYWNrLFxuXHRcdFx0Ync6IGFzc2VydEJ3KGdhbWUuYncpID8gZ2FtZS5idyA6ICdyYW5kb20nLFxuXHRcdFx0aXNMbG90aGVvOiBnYW1lLmlzTGxvdGhlbyxcblx0XHRcdGNhblB1dEV2ZXJ5d2hlcmU6IGdhbWUuY2FuUHV0RXZlcnl3aGVyZSxcblx0XHRcdGxvb3BlZEJvYXJkOiBnYW1lLmxvb3BlZEJvYXJkLFxuXHRcdFx0dGltZUxpbWl0Rm9yRWFjaFR1cm46IGdhbWUudGltZUxpbWl0Rm9yRWFjaFR1cm4sXG5cdFx0XHRub0lycmVndWxhclJ1bGVzOiBnYW1lLm5vSXJyZWd1bGFyUnVsZXMsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tMaXRlTWFueShcblx0XHRnYW1lczogTWlSZXZlcnNpR2FtZVtdLFxuXHQpIHtcblx0XHRjb25zdCBfdXNlcjFzID0gZ2FtZXMubWFwKCh7IHVzZXIxLCB1c2VyMUlkIH0pID0+IHVzZXIxID8/IHVzZXIxSWQpO1xuXHRcdGNvbnN0IF91c2VyMnMgPSBnYW1lcy5tYXAoKHsgdXNlcjIsIHVzZXIySWQgfSkgPT4gdXNlcjIgPz8gdXNlcjJJZCk7XG5cdFx0Y29uc3QgX3VzZXJNYXAgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KFsuLi5fdXNlcjFzLCAuLi5fdXNlcjJzXSlcblx0XHRcdC50aGVuKHVzZXJzID0+IG5ldyBNYXAodXNlcnMubWFwKHUgPT4gW3UuaWQsIHVdKSkpO1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChcblx0XHRcdGdhbWVzLm1hcChnYW1lID0+IHtcblx0XHRcdFx0cmV0dXJuIHRoaXMucGFja0xpdGUoZ2FtZSwge1xuXHRcdFx0XHRcdHBhY2tlZFVzZXIxOiBfdXNlck1hcC5nZXQoZ2FtZS51c2VyMUlkKSxcblx0XHRcdFx0XHRwYWNrZWRVc2VyMjogX3VzZXJNYXAuZ2V0KGdhbWUudXNlcjJJZCksXG5cdFx0XHRcdH0pO1xuXHRcdFx0fSksXG5cdFx0KTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiYXdhaXRBbGwiLCJiaW5kVGhpcyIsIklkU2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiYXNzZXJ0QnciLCJidyIsImluY2x1ZGVzIiwiUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlIiwicmV2ZXJzaUdhbWVzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicGFja0RldGFpbCIsInNyYyIsImhpbnQiLCJnYW1lIiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJ1c2VyMSIsInBhY2tlZFVzZXIxIiwicGFjayIsInVzZXIxSWQiLCJ1c2VyMiIsInBhY2tlZFVzZXIyIiwidXNlcjJJZCIsImNyZWF0ZWRBdCIsInBhcnNlIiwiZGF0ZSIsInRvSVNPU3RyaW5nIiwic3RhcnRlZEF0IiwiZW5kZWRBdCIsImlzU3RhcnRlZCIsImlzRW5kZWQiLCJmb3JtMSIsImZvcm0yIiwidXNlcjFSZWFkeSIsInVzZXIyUmVhZHkiLCJ3aW5uZXJJZCIsIndpbm5lciIsImZpbmQiLCJ1Iiwic3VycmVuZGVyZWRVc2VySWQiLCJ0aW1lb3V0VXNlcklkIiwiYmxhY2siLCJpc0xsb3RoZW8iLCJjYW5QdXRFdmVyeXdoZXJlIiwibG9vcGVkQm9hcmQiLCJ0aW1lTGltaXRGb3JFYWNoVHVybiIsIm5vSXJyZWd1bGFyUnVsZXMiLCJsb2dzIiwibWFwIiwicGFja0RldGFpbE1hbnkiLCJnYW1lcyIsIl91c2VyMXMiLCJfdXNlcjJzIiwiX3VzZXJNYXAiLCJwYWNrTWFueSIsInRoZW4iLCJ1c2VycyIsIk1hcCIsIlByb21pc2UiLCJhbGwiLCJnZXQiLCJwYWNrTGl0ZSIsInBhY2tMaXRlTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFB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