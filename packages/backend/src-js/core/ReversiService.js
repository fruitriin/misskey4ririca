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
import * as Redis from "ioredis";
import { ModuleRef } from "@nestjs/core";
import { reversiUpdateKeys } from "misskey-js";
import * as Reversi from "misskey-reversi";
import { LessThan, MoreThan } from "typeorm";
import { DI } from "../di-symbols.js";
import { bindThis } from "../decorators.js";
import { CacheService } from "./CacheService.js";
import { UserEntityService } from "./entities/UserEntityService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { IdService } from "./IdService.js";
import { NotificationService } from "./NotificationService.js";
import { ReversiGameEntityService } from "./entities/ReversiGameEntityService.js";
const INVITATION_TIMEOUT_MS = 1000 * 20; // 20sec
export class ReversiService {
    moduleRef;
    redisClient;
    reversiGamesRepository;
    cacheService;
    userEntityService;
    globalEventService;
    reversiGameEntityService;
    idService;
    notificationService;
    constructor(moduleRef, redisClient, reversiGamesRepository, cacheService, userEntityService, globalEventService, reversiGameEntityService, idService){
        this.moduleRef = moduleRef;
        this.redisClient = redisClient;
        this.reversiGamesRepository = reversiGamesRepository;
        this.cacheService = cacheService;
        this.userEntityService = userEntityService;
        this.globalEventService = globalEventService;
        this.reversiGameEntityService = reversiGameEntityService;
        this.idService = idService;
    }
    async onModuleInit() {
        this.notificationService = this.moduleRef.get(NotificationService.name);
    }
    async cacheGame(game) {
        await this.redisClient.setex(`reversi:game:cache:${game.id}`, 60 * 60, JSON.stringify(game));
    }
    async deleteGameCache(gameId) {
        await this.redisClient.del(`reversi:game:cache:${gameId}`);
    }
    getBakeProps(game) {
        return {
            startedAt: game.startedAt,
            endedAt: game.endedAt,
            // ゲームの途中からユーザーが変わることは無いので
            //user1Id: game.user1Id,
            //user2Id: game.user2Id,
            user1Ready: game.user1Ready,
            user2Ready: game.user2Ready,
            black: game.black,
            isStarted: game.isStarted,
            isEnded: game.isEnded,
            winnerId: game.winnerId,
            surrenderedUserId: game.surrenderedUserId,
            timeoutUserId: game.timeoutUserId,
            isLlotheo: game.isLlotheo,
            canPutEverywhere: game.canPutEverywhere,
            loopedBoard: game.loopedBoard,
            timeLimitForEachTurn: game.timeLimitForEachTurn,
            logs: game.logs,
            map: game.map,
            bw: game.bw,
            crc32: game.crc32,
            noIrregularRules: game.noIrregularRules
        };
    }
    async matchSpecificUser(me, targetUser, multiple = false) {
        if (targetUser.id === me.id) {
            throw new Error('You cannot match yourself.');
        }
        if (!multiple) {
            // 既にマッチしている対局が無いか探す(3分以内)
            const games = await this.reversiGamesRepository.find({
                where: [
                    {
                        id: MoreThan(this.idService.gen(Date.now() - 1000 * 60 * 3)),
                        user1Id: me.id,
                        user2Id: targetUser.id,
                        isStarted: false
                    },
                    {
                        id: MoreThan(this.idService.gen(Date.now() - 1000 * 60 * 3)),
                        user1Id: targetUser.id,
                        user2Id: me.id,
                        isStarted: false
                    }
                ],
                relations: [
                    'user1',
                    'user2'
                ],
                order: {
                    id: 'DESC'
                }
            });
            if (games.length > 0) {
                return games[0];
            }
        }
        //#region 相手から既に招待されてないか確認
        const invitations = await this.redisClient.zrange(`reversi:matchSpecific:${me.id}`, Date.now() - INVITATION_TIMEOUT_MS, '+inf', 'BYSCORE');
        if (invitations.includes(targetUser.id)) {
            await this.redisClient.zrem(`reversi:matchSpecific:${me.id}`, targetUser.id);
            const game = await this.matched(targetUser.id, me.id, {
                noIrregularRules: false
            });
            return game;
        }
        //#endregion
        const redisPipeline = this.redisClient.pipeline();
        redisPipeline.zadd(`reversi:matchSpecific:${targetUser.id}`, Date.now(), me.id);
        redisPipeline.expire(`reversi:matchSpecific:${targetUser.id}`, 120, 'NX');
        await redisPipeline.exec();
        this.globalEventService.publishReversiStream(targetUser.id, 'invited', {
            user: await this.userEntityService.pack(me, targetUser)
        });
        return null;
    }
    async matchAnyUser(me, options, multiple = false) {
        if (!multiple) {
            // 既にマッチしている対局が無いか探す(3分以内)
            const games = await this.reversiGamesRepository.find({
                where: [
                    {
                        id: MoreThan(this.idService.gen(Date.now() - 1000 * 60 * 3)),
                        user1Id: me.id,
                        isStarted: false
                    },
                    {
                        id: MoreThan(this.idService.gen(Date.now() - 1000 * 60 * 3)),
                        user2Id: me.id,
                        isStarted: false
                    }
                ],
                relations: [
                    'user1',
                    'user2'
                ],
                order: {
                    id: 'DESC'
                }
            });
            if (games.length > 0) {
                return games[0];
            }
        }
        //#region まず自分宛ての招待を探す
        const invitations = await this.redisClient.zrange(`reversi:matchSpecific:${me.id}`, Date.now() - INVITATION_TIMEOUT_MS, '+inf', 'BYSCORE');
        if (invitations.length > 0) {
            const invitorId = invitations[Math.floor(Math.random() * invitations.length)];
            await this.redisClient.zrem(`reversi:matchSpecific:${me.id}`, invitorId);
            const game = await this.matched(invitorId, me.id, {
                noIrregularRules: false
            });
            return game;
        }
        //#endregion
        const matchings = await this.redisClient.zrange('reversi:matchAny', 0, 2, 'REV');
        const items = matchings.filter((id)=>!id.startsWith(me.id));
        if (items.length > 0) {
            const [matchedUserId, option] = items[0].split(':');
            await this.redisClient.zrem('reversi:matchAny', me.id, matchedUserId, me.id + ':noIrregularRules', matchedUserId + ':noIrregularRules');
            const game = await this.matched(matchedUserId, me.id, {
                noIrregularRules: options.noIrregularRules || option === 'noIrregularRules'
            });
            return game;
        } else {
            const redisPipeline = this.redisClient.pipeline();
            if (options.noIrregularRules) {
                redisPipeline.zadd('reversi:matchAny', Date.now(), me.id + ':noIrregularRules');
            } else {
                redisPipeline.zadd('reversi:matchAny', Date.now(), me.id);
            }
            redisPipeline.expire('reversi:matchAny', 15, 'NX');
            await redisPipeline.exec();
            return null;
        }
    }
    async matchSpecificUserCancel(user, targetUserId) {
        await this.redisClient.zrem(`reversi:matchSpecific:${targetUserId}`, user.id);
    }
    async matchAnyUserCancel(user) {
        await this.redisClient.zrem('reversi:matchAny', user.id, user.id + ':noIrregularRules');
    }
    async cleanOutdatedGames() {
        await this.reversiGamesRepository.delete({
            id: LessThan(this.idService.gen(Date.now() - 1000 * 60 * 10)),
            isStarted: false
        });
    }
    async gameReady(gameId, user, ready) {
        const game = await this.get(gameId);
        if (game == null) throw new Error('game not found');
        if (game.isStarted) return;
        let isBothReady = false;
        if (game.user1Id === user.id) {
            const updatedGame = {
                ...game,
                user1Ready: ready
            };
            this.cacheGame(updatedGame);
            this.globalEventService.publishReversiGameStream(game.id, 'changeReadyStates', {
                user1: ready,
                user2: updatedGame.user2Ready
            });
            if (ready && updatedGame.user2Ready) isBothReady = true;
        } else if (game.user2Id === user.id) {
            const updatedGame = {
                ...game,
                user2Ready: ready
            };
            this.cacheGame(updatedGame);
            this.globalEventService.publishReversiGameStream(game.id, 'changeReadyStates', {
                user1: updatedGame.user1Ready,
                user2: ready
            });
            if (ready && updatedGame.user1Ready) isBothReady = true;
        } else {
            return;
        }
        if (isBothReady) {
            // 3秒後、両者readyならゲーム開始
            setTimeout(async ()=>{
                const freshGame = await this.get(game.id);
                if (freshGame == null || freshGame.isStarted || freshGame.isEnded) return;
                if (!freshGame.user1Ready || !freshGame.user2Ready) return;
                this.startGame(freshGame);
            }, 3000);
        }
    }
    async matched(parentId, childId, options) {
        const game = await this.reversiGamesRepository.insertOne({
            id: this.idService.gen(),
            user1Id: parentId,
            user2Id: childId,
            user1Ready: false,
            user2Ready: false,
            isStarted: false,
            isEnded: false,
            logs: [],
            map: Reversi.maps.eighteight.data,
            bw: 'random',
            isLlotheo: false,
            noIrregularRules: options.noIrregularRules
        }, {
            relations: [
                'user1',
                'user2'
            ]
        });
        this.cacheGame(game);
        const packed = await this.reversiGameEntityService.packDetail(game);
        this.globalEventService.publishReversiStream(parentId, 'matched', {
            game: packed
        });
        return game;
    }
    async startGame(game) {
        let bw;
        if (game.bw === 'random') {
            bw = Math.random() > 0.5 ? 1 : 2;
        } else {
            bw = parseInt(game.bw, 10);
        }
        const engine = new Reversi.Game(game.map, {
            isLlotheo: game.isLlotheo,
            canPutEverywhere: game.canPutEverywhere,
            loopedBoard: game.loopedBoard
        });
        const crc32 = engine.calcCrc32().toString();
        const updatedGame = await this.reversiGamesRepository.createQueryBuilder().update().set({
            ...this.getBakeProps(game),
            startedAt: new Date(),
            isStarted: true,
            black: bw,
            map: game.map,
            crc32
        }).where('id = :id', {
            id: game.id
        }).returning('*').execute().then((response)=>response.raw[0]);
        // キャッシュ効率化のためにユーザー情報は再利用
        updatedGame.user1 = game.user1;
        updatedGame.user2 = game.user2;
        this.cacheGame(updatedGame);
        //#region 盤面に最初から石がないなどして始まった瞬間に勝敗が決定する場合があるのでその処理
        if (engine.isEnded) {
            let winnerId;
            if (engine.winner === true) {
                winnerId = bw === 1 ? updatedGame.user1Id : updatedGame.user2Id;
            } else if (engine.winner === false) {
                winnerId = bw === 1 ? updatedGame.user2Id : updatedGame.user1Id;
            } else {
                winnerId = null;
            }
            await this.endGame(updatedGame, winnerId, null);
            return;
        }
        //#endregion
        this.redisClient.setex(`reversi:game:turnTimer:${game.id}:1`, updatedGame.timeLimitForEachTurn, '');
        this.globalEventService.publishReversiGameStream(game.id, 'started', {
            game: await this.reversiGameEntityService.packDetail(updatedGame)
        });
    }
    async endGame(game, winnerId, reason) {
        const updatedGame = await this.reversiGamesRepository.createQueryBuilder().update().set({
            ...this.getBakeProps(game),
            isEnded: true,
            endedAt: new Date(),
            winnerId: winnerId,
            surrenderedUserId: reason === 'surrender' ? winnerId === game.user1Id ? game.user2Id : game.user1Id : null,
            timeoutUserId: reason === 'timeout' ? winnerId === game.user1Id ? game.user2Id : game.user1Id : null
        }).where('id = :id', {
            id: game.id
        }).returning('*').execute().then((response)=>response.raw[0]);
        // キャッシュ効率化のためにユーザー情報は再利用
        updatedGame.user1 = game.user1;
        updatedGame.user2 = game.user2;
        this.cacheGame(updatedGame);
        this.globalEventService.publishReversiGameStream(game.id, 'ended', {
            winnerId: winnerId,
            game: await this.reversiGameEntityService.packDetail(updatedGame)
        });
    }
    async getInvitations(user) {
        const invitations = await this.redisClient.zrange(`reversi:matchSpecific:${user.id}`, Date.now() - INVITATION_TIMEOUT_MS, '+inf', 'BYSCORE');
        return invitations;
    }
    isValidReversiUpdateKey(key) {
        if (typeof key !== 'string') return false;
        return reversiUpdateKeys.includes(key);
    }
    isValidReversiUpdateValue(key, value) {
        switch(key){
            case 'map':
                return Array.isArray(value) && value.every((row)=>typeof row === 'string');
            case 'bw':
                return typeof value === 'string' && [
                    'random',
                    '1',
                    '2'
                ].includes(value);
            case 'isLlotheo':
                return typeof value === 'boolean';
            case 'canPutEverywhere':
                return typeof value === 'boolean';
            case 'loopedBoard':
                return typeof value === 'boolean';
            case 'timeLimitForEachTurn':
                return typeof value === 'number' && value >= 0;
            default:
                return false;
        }
    }
    async updateSettings(gameId, user, key, value) {
        const game = await this.get(gameId);
        if (game == null) throw new Error('game not found');
        if (game.isStarted) return;
        if (game.user1Id !== user.id && game.user2Id !== user.id) return;
        if (game.user1Id === user.id && game.user1Ready) return;
        if (game.user2Id === user.id && game.user2Ready) return;
        const updatedGame = {
            ...game,
            [key]: value
        };
        this.cacheGame(updatedGame);
        this.globalEventService.publishReversiGameStream(game.id, 'updateSettings', {
            userId: user.id,
            key: key,
            value: value
        });
    }
    async putStoneToGame(gameId, user, pos, id) {
        const game = await this.get(gameId);
        if (game == null) throw new Error('game not found');
        if (!game.isStarted) return;
        if (game.isEnded) return;
        if (game.user1Id !== user.id && game.user2Id !== user.id) return;
        const myColor = game.user1Id === user.id && game.black === 1 || game.user2Id === user.id && game.black === 2 ? true : false;
        const engine = Reversi.Serializer.restoreGame({
            map: game.map,
            isLlotheo: game.isLlotheo,
            canPutEverywhere: game.canPutEverywhere,
            loopedBoard: game.loopedBoard,
            logs: game.logs
        });
        if (engine.turn !== myColor) return;
        if (!engine.canPut(myColor, pos)) return;
        engine.putStone(pos);
        const logs = Reversi.Serializer.deserializeLogs(game.logs);
        const log = {
            time: Date.now(),
            player: myColor,
            operation: 'put',
            pos
        };
        logs.push(log);
        const serializeLogs = Reversi.Serializer.serializeLogs(logs);
        const crc32 = engine.calcCrc32().toString();
        const updatedGame = {
            ...game,
            crc32,
            logs: serializeLogs
        };
        this.cacheGame(updatedGame);
        this.globalEventService.publishReversiGameStream(game.id, 'log', {
            ...log,
            id: id ?? null
        });
        if (engine.isEnded) {
            let winnerId;
            if (engine.winner === true) {
                winnerId = game.black === 1 ? game.user1Id : game.user2Id;
            } else if (engine.winner === false) {
                winnerId = game.black === 1 ? game.user2Id : game.user1Id;
            } else {
                winnerId = null;
            }
            await this.endGame(updatedGame, winnerId, null);
        } else {
            this.redisClient.setex(`reversi:game:turnTimer:${game.id}:${engine.turn ? '1' : '0'}`, updatedGame.timeLimitForEachTurn, '');
        }
    }
    async surrender(gameId, user) {
        const game = await this.get(gameId);
        if (game == null) throw new Error('game not found');
        if (game.isEnded) return;
        if (game.user1Id !== user.id && game.user2Id !== user.id) return;
        const winnerId = game.user1Id === user.id ? game.user2Id : game.user1Id;
        await this.endGame(game, winnerId, 'surrender');
    }
    async checkTimeout(gameId) {
        const game = await this.get(gameId);
        if (game == null) throw new Error('game not found');
        if (game.isEnded) return;
        const engine = Reversi.Serializer.restoreGame({
            map: game.map,
            isLlotheo: game.isLlotheo,
            canPutEverywhere: game.canPutEverywhere,
            loopedBoard: game.loopedBoard,
            logs: game.logs
        });
        if (engine.turn == null) return;
        const timer = await this.redisClient.exists(`reversi:game:turnTimer:${game.id}:${engine.turn ? '1' : '0'}`);
        if (timer === 0) {
            const winnerId = engine.turn ? game.black === 1 ? game.user2Id : game.user1Id : game.black === 1 ? game.user1Id : game.user2Id;
            await this.endGame(game, winnerId, 'timeout');
        }
    }
    async cancelGame(gameId, user) {
        const game = await this.get(gameId);
        if (game == null) throw new Error('game not found');
        if (game.isStarted) return;
        if (game.user1Id !== user.id && game.user2Id !== user.id) return;
        await this.reversiGamesRepository.delete(game.id);
        this.deleteGameCache(game.id);
        this.globalEventService.publishReversiGameStream(game.id, 'canceled', {
            userId: user.id
        });
    }
    async get(id) {
        const cached = await this.redisClient.get(`reversi:game:cache:${id}`);
        if (cached != null) {
            // TODO: この辺りのデシリアライズ処理をどこか別のサービスに切り出したい
            const parsed = JSON.parse(cached);
            return {
                ...parsed,
                startedAt: parsed.startedAt != null ? new Date(parsed.startedAt) : null,
                endedAt: parsed.endedAt != null ? new Date(parsed.endedAt) : null,
                user1: parsed.user1 != null ? {
                    ...parsed.user1,
                    avatar: null,
                    banner: null,
                    updatedAt: parsed.user1.updatedAt != null ? new Date(parsed.user1.updatedAt) : null,
                    lastActiveDate: parsed.user1.lastActiveDate != null ? new Date(parsed.user1.lastActiveDate) : null,
                    lastFetchedAt: parsed.user1.lastFetchedAt != null ? new Date(parsed.user1.lastFetchedAt) : null,
                    movedAt: parsed.user1.movedAt != null ? new Date(parsed.user1.movedAt) : null
                } : null,
                user2: parsed.user2 != null ? {
                    ...parsed.user2,
                    avatar: null,
                    banner: null,
                    updatedAt: parsed.user2.updatedAt != null ? new Date(parsed.user2.updatedAt) : null,
                    lastActiveDate: parsed.user2.lastActiveDate != null ? new Date(parsed.user2.lastActiveDate) : null,
                    lastFetchedAt: parsed.user2.lastFetchedAt != null ? new Date(parsed.user2.lastFetchedAt) : null,
                    movedAt: parsed.user2.movedAt != null ? new Date(parsed.user2.movedAt) : null
                } : null
            };
        } else {
            const game = await this.reversiGamesRepository.findOne({
                where: {
                    id
                },
                relations: [
                    'user1',
                    'user2'
                ]
            });
            if (game == null) return null;
            this.cacheGame(game);
            return game;
        }
    }
    async checkCrc(gameId, crc32) {
        const game = await this.get(gameId);
        if (game == null) throw new Error('game not found');
        if (crc32.toString() !== game.crc32) {
            return game;
        } else {
            return null;
        }
    }
    dispose() {}
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiReversiGame === "undefined" ? Object : MiReversiGame
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "cacheGame", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "deleteGameCache", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiReversiGame === "undefined" ? Object : MiReversiGame
    ]),
    _ts_metadata("design:returntype", void 0)
], ReversiService.prototype, "getBakeProps", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof MiUser === "undefined" ? Object : MiUser,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "matchSpecificUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "matchAnyUser", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "matchSpecificUserCancel", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "matchAnyUserCancel", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "cleanOutdatedGames", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser,
        Boolean
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "gameReady", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "matched", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiReversiGame === "undefined" ? Object : MiReversiGame
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "startGame", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiReversiGame === "undefined" ? Object : MiReversiGame,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "endGame", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "getInvitations", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Boolean)
], ReversiService.prototype, "isValidReversiUpdateKey", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof K === "undefined" ? Object : K,
        Object
    ]),
    _ts_metadata("design:returntype", Boolean)
], ReversiService.prototype, "isValidReversiUpdateValue", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser,
        typeof K === "undefined" ? Object : K,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "updateSettings", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser,
        Number,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "putStoneToGame", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "surrender", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "checkTimeout", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "cancelGame", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "get", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], ReversiService.prototype, "checkCrc", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ReversiService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ReversiService.prototype, "onApplicationShutdown", null);
ReversiService = _ts_decorate([
    Injectable(),
    _ts_param(1, Inject(DI.redis)),
    _ts_param(2, Inject(DI.reversiGamesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ModuleRef === "undefined" ? Object : ModuleRef,
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof ReversiGamesRepository === "undefined" ? Object : ReversiGamesRepository,
        typeof CacheService === "undefined" ? Object : CacheService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService,
        typeof ReversiGameEntityService === "undefined" ? Object : ReversiGameEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], ReversiService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1JldmVyc2lTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IE1vZHVsZVJlZiB9IGZyb20gJ0BuZXN0anMvY29yZSc7XG5pbXBvcnQgeyByZXZlcnNpVXBkYXRlS2V5cyB9IGZyb20gJ21pc3NrZXktanMnO1xuaW1wb3J0ICogYXMgUmV2ZXJzaSBmcm9tICdtaXNza2V5LXJldmVyc2knO1xuaW1wb3J0IHsgSXNOdWxsLCBMZXNzVGhhbiwgTW9yZVRoYW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB0eXBlIHtcblx0TWlSZXZlcnNpR2FtZSxcblx0UmV2ZXJzaUdhbWVzUmVwb3NpdG9yeSxcbn0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgQ2FjaGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NhY2hlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RpZmljYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IFNlcmlhbGl6ZWQgfSBmcm9tICdAL3R5cGVzLmpzJztcbmltcG9ydCB7IFJldmVyc2lHYW1lRW50aXR5U2VydmljZSB9IGZyb20gJy4vZW50aXRpZXMvUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgT25BcHBsaWNhdGlvblNodXRkb3duLCBPbk1vZHVsZUluaXQgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5cbmNvbnN0IElOVklUQVRJT05fVElNRU9VVF9NUyA9IDEwMDAgKiAyMDsgLy8gMjBzZWNcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFJldmVyc2lTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duLCBPbk1vZHVsZUluaXQge1xuXHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2U7XG5cblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtb2R1bGVSZWY6IE1vZHVsZVJlZixcblxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cblx0XHRASW5qZWN0KERJLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByZXZlcnNpR2FtZXNSZXBvc2l0b3J5OiBSZXZlcnNpR2FtZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBjYWNoZVNlcnZpY2U6IENhY2hlU2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGdsb2JhbEV2ZW50U2VydmljZTogR2xvYmFsRXZlbnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlOiBSZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRhc3luYyBvbk1vZHVsZUluaXQoKSB7XG5cdFx0dGhpcy5ub3RpZmljYXRpb25TZXJ2aWNlID0gdGhpcy5tb2R1bGVSZWYuZ2V0KE5vdGlmaWNhdGlvblNlcnZpY2UubmFtZSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBjYWNoZUdhbWUoZ2FtZTogTWlSZXZlcnNpR2FtZSkge1xuXHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuc2V0ZXgoYHJldmVyc2k6Z2FtZTpjYWNoZToke2dhbWUuaWR9YCwgNjAgKiA2MCwgSlNPTi5zdHJpbmdpZnkoZ2FtZSkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZGVsZXRlR2FtZUNhY2hlKGdhbWVJZDogTWlSZXZlcnNpR2FtZVsnaWQnXSkge1xuXHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuZGVsKGByZXZlcnNpOmdhbWU6Y2FjaGU6JHtnYW1lSWR9YCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBnZXRCYWtlUHJvcHMoZ2FtZTogTWlSZXZlcnNpR2FtZSkge1xuXHRcdHJldHVybiB7XG5cdFx0XHRzdGFydGVkQXQ6IGdhbWUuc3RhcnRlZEF0LFxuXHRcdFx0ZW5kZWRBdDogZ2FtZS5lbmRlZEF0LFxuXHRcdFx0Ly8g44Ky44O844Og44Gu6YCU5Lit44GL44KJ44Om44O844K244O844GM5aSJ44KP44KL44GT44Go44Gv54Sh44GE44Gu44GnXG5cdFx0XHQvL3VzZXIxSWQ6IGdhbWUudXNlcjFJZCxcblx0XHRcdC8vdXNlcjJJZDogZ2FtZS51c2VyMklkLFxuXHRcdFx0dXNlcjFSZWFkeTogZ2FtZS51c2VyMVJlYWR5LFxuXHRcdFx0dXNlcjJSZWFkeTogZ2FtZS51c2VyMlJlYWR5LFxuXHRcdFx0YmxhY2s6IGdhbWUuYmxhY2ssXG5cdFx0XHRpc1N0YXJ0ZWQ6IGdhbWUuaXNTdGFydGVkLFxuXHRcdFx0aXNFbmRlZDogZ2FtZS5pc0VuZGVkLFxuXHRcdFx0d2lubmVySWQ6IGdhbWUud2lubmVySWQsXG5cdFx0XHRzdXJyZW5kZXJlZFVzZXJJZDogZ2FtZS5zdXJyZW5kZXJlZFVzZXJJZCxcblx0XHRcdHRpbWVvdXRVc2VySWQ6IGdhbWUudGltZW91dFVzZXJJZCxcblx0XHRcdGlzTGxvdGhlbzogZ2FtZS5pc0xsb3RoZW8sXG5cdFx0XHRjYW5QdXRFdmVyeXdoZXJlOiBnYW1lLmNhblB1dEV2ZXJ5d2hlcmUsXG5cdFx0XHRsb29wZWRCb2FyZDogZ2FtZS5sb29wZWRCb2FyZCxcblx0XHRcdHRpbWVMaW1pdEZvckVhY2hUdXJuOiBnYW1lLnRpbWVMaW1pdEZvckVhY2hUdXJuLFxuXHRcdFx0bG9nczogZ2FtZS5sb2dzLFxuXHRcdFx0bWFwOiBnYW1lLm1hcCxcblx0XHRcdGJ3OiBnYW1lLmJ3LFxuXHRcdFx0Y3JjMzI6IGdhbWUuY3JjMzIsXG5cdFx0XHRub0lycmVndWxhclJ1bGVzOiBnYW1lLm5vSXJyZWd1bGFyUnVsZXMsXG5cdFx0fSBzYXRpc2ZpZXMgUGFydGlhbDxNaVJldmVyc2lHYW1lPjtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbWF0Y2hTcGVjaWZpY1VzZXIobWU6IE1pVXNlciwgdGFyZ2V0VXNlcjogTWlVc2VyLCBtdWx0aXBsZSA9IGZhbHNlKTogUHJvbWlzZTxNaVJldmVyc2lHYW1lIHwgbnVsbD4ge1xuXHRcdGlmICh0YXJnZXRVc2VyLmlkID09PSBtZS5pZCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKCdZb3UgY2Fubm90IG1hdGNoIHlvdXJzZWxmLicpO1xuXHRcdH1cblxuXHRcdGlmICghbXVsdGlwbGUpIHtcblx0XHRcdC8vIOaXouOBq+ODnuODg+ODgeOBl+OBpuOBhOOCi+WvvuWxgOOBjOeEoeOBhOOBi+aOouOBmSgz5YiG5Lul5YaFKVxuXHRcdFx0Y29uc3QgZ2FtZXMgPSBhd2FpdCB0aGlzLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdHdoZXJlOiBbXG5cdFx0XHRcdFx0eyBpZDogTW9yZVRoYW4odGhpcy5pZFNlcnZpY2UuZ2VuKERhdGUubm93KCkgLSAxMDAwICogNjAgKiAzKSksIHVzZXIxSWQ6IG1lLmlkLCB1c2VyMklkOiB0YXJnZXRVc2VyLmlkLCBpc1N0YXJ0ZWQ6IGZhbHNlIH0sXG5cdFx0XHRcdFx0eyBpZDogTW9yZVRoYW4odGhpcy5pZFNlcnZpY2UuZ2VuKERhdGUubm93KCkgLSAxMDAwICogNjAgKiAzKSksIHVzZXIxSWQ6IHRhcmdldFVzZXIuaWQsIHVzZXIySWQ6IG1lLmlkLCBpc1N0YXJ0ZWQ6IGZhbHNlIH0sXG5cdFx0XHRcdF0sXG5cdFx0XHRcdHJlbGF0aW9uczogWyd1c2VyMScsICd1c2VyMiddLFxuXHRcdFx0XHRvcmRlcjogeyBpZDogJ0RFU0MnIH0sXG5cdFx0XHR9KTtcblx0XHRcdGlmIChnYW1lcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdHJldHVybiBnYW1lc1swXTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyNyZWdpb24g55u45omL44GL44KJ5pei44Gr5oub5b6F44GV44KM44Gm44Gq44GE44GL56K66KqNXG5cdFx0Y29uc3QgaW52aXRhdGlvbnMgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnpyYW5nZShcblx0XHRcdGByZXZlcnNpOm1hdGNoU3BlY2lmaWM6JHttZS5pZH1gLFxuXHRcdFx0RGF0ZS5ub3coKSAtIElOVklUQVRJT05fVElNRU9VVF9NUyxcblx0XHRcdCcraW5mJyxcblx0XHRcdCdCWVNDT1JFJyk7XG5cblx0XHRpZiAoaW52aXRhdGlvbnMuaW5jbHVkZXModGFyZ2V0VXNlci5pZCkpIHtcblx0XHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuenJlbShgcmV2ZXJzaTptYXRjaFNwZWNpZmljOiR7bWUuaWR9YCwgdGFyZ2V0VXNlci5pZCk7XG5cblx0XHRcdGNvbnN0IGdhbWUgPSBhd2FpdCB0aGlzLm1hdGNoZWQodGFyZ2V0VXNlci5pZCwgbWUuaWQsIHtcblx0XHRcdFx0bm9JcnJlZ3VsYXJSdWxlczogZmFsc2UsXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIGdhbWU7XG5cdFx0fVxuXHRcdC8vI2VuZHJlZ2lvblxuXG5cdFx0Y29uc3QgcmVkaXNQaXBlbGluZSA9IHRoaXMucmVkaXNDbGllbnQucGlwZWxpbmUoKTtcblx0XHRyZWRpc1BpcGVsaW5lLnphZGQoYHJldmVyc2k6bWF0Y2hTcGVjaWZpYzoke3RhcmdldFVzZXIuaWR9YCwgRGF0ZS5ub3coKSwgbWUuaWQpO1xuXHRcdHJlZGlzUGlwZWxpbmUuZXhwaXJlKGByZXZlcnNpOm1hdGNoU3BlY2lmaWM6JHt0YXJnZXRVc2VyLmlkfWAsIDEyMCwgJ05YJyk7XG5cdFx0YXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoUmV2ZXJzaVN0cmVhbSh0YXJnZXRVc2VyLmlkLCAnaW52aXRlZCcsIHtcblx0XHRcdHVzZXI6IGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZSwgdGFyZ2V0VXNlciksXG5cdFx0fSk7XG5cblx0XHRyZXR1cm4gbnVsbDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbWF0Y2hBbnlVc2VyKG1lOiBNaVVzZXIsIG9wdGlvbnM6IHsgbm9JcnJlZ3VsYXJSdWxlczogYm9vbGVhbiB9LCBtdWx0aXBsZSA9IGZhbHNlKTogUHJvbWlzZTxNaVJldmVyc2lHYW1lIHwgbnVsbD4ge1xuXHRcdGlmICghbXVsdGlwbGUpIHtcblx0XHRcdC8vIOaXouOBq+ODnuODg+ODgeOBl+OBpuOBhOOCi+WvvuWxgOOBjOeEoeOBhOOBi+aOouOBmSgz5YiG5Lul5YaFKVxuXHRcdFx0Y29uc3QgZ2FtZXMgPSBhd2FpdCB0aGlzLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdHdoZXJlOiBbXG5cdFx0XHRcdFx0eyBpZDogTW9yZVRoYW4odGhpcy5pZFNlcnZpY2UuZ2VuKERhdGUubm93KCkgLSAxMDAwICogNjAgKiAzKSksIHVzZXIxSWQ6IG1lLmlkLCBpc1N0YXJ0ZWQ6IGZhbHNlIH0sXG5cdFx0XHRcdFx0eyBpZDogTW9yZVRoYW4odGhpcy5pZFNlcnZpY2UuZ2VuKERhdGUubm93KCkgLSAxMDAwICogNjAgKiAzKSksIHVzZXIySWQ6IG1lLmlkLCBpc1N0YXJ0ZWQ6IGZhbHNlIH0sXG5cdFx0XHRcdF0sXG5cdFx0XHRcdHJlbGF0aW9uczogWyd1c2VyMScsICd1c2VyMiddLFxuXHRcdFx0XHRvcmRlcjogeyBpZDogJ0RFU0MnIH0sXG5cdFx0XHR9KTtcblx0XHRcdGlmIChnYW1lcy5sZW5ndGggPiAwKSB7XG5cdFx0XHRcdHJldHVybiBnYW1lc1swXTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHQvLyNyZWdpb24g44G+44Ga6Ieq5YiG5a6b44Gm44Gu5oub5b6F44KS5o6i44GZXG5cdFx0Y29uc3QgaW52aXRhdGlvbnMgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnpyYW5nZShcblx0XHRcdGByZXZlcnNpOm1hdGNoU3BlY2lmaWM6JHttZS5pZH1gLFxuXHRcdFx0RGF0ZS5ub3coKSAtIElOVklUQVRJT05fVElNRU9VVF9NUyxcblx0XHRcdCcraW5mJyxcblx0XHRcdCdCWVNDT1JFJyk7XG5cblx0XHRpZiAoaW52aXRhdGlvbnMubGVuZ3RoID4gMCkge1xuXHRcdFx0Y29uc3QgaW52aXRvcklkID0gaW52aXRhdGlvbnNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogaW52aXRhdGlvbnMubGVuZ3RoKV07XG5cdFx0XHRhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnpyZW0oYHJldmVyc2k6bWF0Y2hTcGVjaWZpYzoke21lLmlkfWAsIGludml0b3JJZCk7XG5cblx0XHRcdGNvbnN0IGdhbWUgPSBhd2FpdCB0aGlzLm1hdGNoZWQoaW52aXRvcklkLCBtZS5pZCwge1xuXHRcdFx0XHRub0lycmVndWxhclJ1bGVzOiBmYWxzZSxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gZ2FtZTtcblx0XHR9XG5cdFx0Ly8jZW5kcmVnaW9uXG5cblx0XHRjb25zdCBtYXRjaGluZ3MgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnpyYW5nZShcblx0XHRcdCdyZXZlcnNpOm1hdGNoQW55Jyxcblx0XHRcdDAsXG5cdFx0XHQyLCAvLyDoh6rliIboh6rouqvjga5JROOBjOWFpeOBo+OBpuOBhOOCi+WgtOWQiOOCguOBguOCi+OBruOBpzLjgaTlj5blvpdcblx0XHRcdCdSRVYnKTtcblxuXHRcdGNvbnN0IGl0ZW1zID0gbWF0Y2hpbmdzLmZpbHRlcihpZCA9PiAhaWQuc3RhcnRzV2l0aChtZS5pZCkpO1xuXG5cdFx0aWYgKGl0ZW1zLmxlbmd0aCA+IDApIHtcblx0XHRcdGNvbnN0IFttYXRjaGVkVXNlcklkLCBvcHRpb25dID0gaXRlbXNbMF0uc3BsaXQoJzonKTtcblxuXHRcdFx0YXdhaXQgdGhpcy5yZWRpc0NsaWVudC56cmVtKCdyZXZlcnNpOm1hdGNoQW55Jyxcblx0XHRcdFx0bWUuaWQsXG5cdFx0XHRcdG1hdGNoZWRVc2VySWQsXG5cdFx0XHRcdG1lLmlkICsgJzpub0lycmVndWxhclJ1bGVzJyxcblx0XHRcdFx0bWF0Y2hlZFVzZXJJZCArICc6bm9JcnJlZ3VsYXJSdWxlcycpO1xuXG5cdFx0XHRjb25zdCBnYW1lID0gYXdhaXQgdGhpcy5tYXRjaGVkKG1hdGNoZWRVc2VySWQsIG1lLmlkLCB7XG5cdFx0XHRcdG5vSXJyZWd1bGFyUnVsZXM6IG9wdGlvbnMubm9JcnJlZ3VsYXJSdWxlcyB8fCBvcHRpb24gPT09ICdub0lycmVndWxhclJ1bGVzJyxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gZ2FtZTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3QgcmVkaXNQaXBlbGluZSA9IHRoaXMucmVkaXNDbGllbnQucGlwZWxpbmUoKTtcblx0XHRcdGlmIChvcHRpb25zLm5vSXJyZWd1bGFyUnVsZXMpIHtcblx0XHRcdFx0cmVkaXNQaXBlbGluZS56YWRkKCdyZXZlcnNpOm1hdGNoQW55JywgRGF0ZS5ub3coKSwgbWUuaWQgKyAnOm5vSXJyZWd1bGFyUnVsZXMnKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJlZGlzUGlwZWxpbmUuemFkZCgncmV2ZXJzaTptYXRjaEFueScsIERhdGUubm93KCksIG1lLmlkKTtcblx0XHRcdH1cblx0XHRcdHJlZGlzUGlwZWxpbmUuZXhwaXJlKCdyZXZlcnNpOm1hdGNoQW55JywgMTUsICdOWCcpO1xuXHRcdFx0YXdhaXQgcmVkaXNQaXBlbGluZS5leGVjKCk7XG5cdFx0XHRyZXR1cm4gbnVsbDtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIG1hdGNoU3BlY2lmaWNVc2VyQ2FuY2VsKHVzZXI6IE1pVXNlciwgdGFyZ2V0VXNlcklkOiBNaVVzZXJbJ2lkJ10pIHtcblx0XHRhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LnpyZW0oYHJldmVyc2k6bWF0Y2hTcGVjaWZpYzoke3RhcmdldFVzZXJJZH1gLCB1c2VyLmlkKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgbWF0Y2hBbnlVc2VyQ2FuY2VsKHVzZXI6IE1pVXNlcikge1xuXHRcdGF3YWl0IHRoaXMucmVkaXNDbGllbnQuenJlbSgncmV2ZXJzaTptYXRjaEFueScsIHVzZXIuaWQsIHVzZXIuaWQgKyAnOm5vSXJyZWd1bGFyUnVsZXMnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY2xlYW5PdXRkYXRlZEdhbWVzKCkge1xuXHRcdGF3YWl0IHRoaXMucmV2ZXJzaUdhbWVzUmVwb3NpdG9yeS5kZWxldGUoe1xuXHRcdFx0aWQ6IExlc3NUaGFuKHRoaXMuaWRTZXJ2aWNlLmdlbihEYXRlLm5vdygpIC0gMTAwMCAqIDYwICogMTApKSxcblx0XHRcdGlzU3RhcnRlZDogZmFsc2UsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdhbWVSZWFkeShnYW1lSWQ6IE1pUmV2ZXJzaUdhbWVbJ2lkJ10sIHVzZXI6IE1pVXNlciwgcmVhZHk6IGJvb2xlYW4pIHtcblx0XHRjb25zdCBnYW1lID0gYXdhaXQgdGhpcy5nZXQoZ2FtZUlkKTtcblx0XHRpZiAoZ2FtZSA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ2dhbWUgbm90IGZvdW5kJyk7XG5cdFx0aWYgKGdhbWUuaXNTdGFydGVkKSByZXR1cm47XG5cblx0XHRsZXQgaXNCb3RoUmVhZHkgPSBmYWxzZTtcblxuXHRcdGlmIChnYW1lLnVzZXIxSWQgPT09IHVzZXIuaWQpIHtcblx0XHRcdGNvbnN0IHVwZGF0ZWRHYW1lID0ge1xuXHRcdFx0XHQuLi5nYW1lLFxuXHRcdFx0XHR1c2VyMVJlYWR5OiByZWFkeSxcblx0XHRcdH07XG5cdFx0XHR0aGlzLmNhY2hlR2FtZSh1cGRhdGVkR2FtZSk7XG5cblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hSZXZlcnNpR2FtZVN0cmVhbShnYW1lLmlkLCAnY2hhbmdlUmVhZHlTdGF0ZXMnLCB7XG5cdFx0XHRcdHVzZXIxOiByZWFkeSxcblx0XHRcdFx0dXNlcjI6IHVwZGF0ZWRHYW1lLnVzZXIyUmVhZHksXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKHJlYWR5ICYmIHVwZGF0ZWRHYW1lLnVzZXIyUmVhZHkpIGlzQm90aFJlYWR5ID0gdHJ1ZTtcblx0XHR9IGVsc2UgaWYgKGdhbWUudXNlcjJJZCA9PT0gdXNlci5pZCkge1xuXHRcdFx0Y29uc3QgdXBkYXRlZEdhbWUgPSB7XG5cdFx0XHRcdC4uLmdhbWUsXG5cdFx0XHRcdHVzZXIyUmVhZHk6IHJlYWR5LFxuXHRcdFx0fTtcblx0XHRcdHRoaXMuY2FjaGVHYW1lKHVwZGF0ZWRHYW1lKTtcblxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaFJldmVyc2lHYW1lU3RyZWFtKGdhbWUuaWQsICdjaGFuZ2VSZWFkeVN0YXRlcycsIHtcblx0XHRcdFx0dXNlcjE6IHVwZGF0ZWRHYW1lLnVzZXIxUmVhZHksXG5cdFx0XHRcdHVzZXIyOiByZWFkeSxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAocmVhZHkgJiYgdXBkYXRlZEdhbWUudXNlcjFSZWFkeSkgaXNCb3RoUmVhZHkgPSB0cnVlO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRyZXR1cm47XG5cdFx0fVxuXG5cdFx0aWYgKGlzQm90aFJlYWR5KSB7XG5cdFx0XHQvLyAz56eS5b6M44CB5Lih6ICFcmVhZHnjgarjgonjgrLjg7zjg6Dplovlp4tcblx0XHRcdHNldFRpbWVvdXQoYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRjb25zdCBmcmVzaEdhbWUgPSBhd2FpdCB0aGlzLmdldChnYW1lLmlkKTtcblx0XHRcdFx0aWYgKGZyZXNoR2FtZSA9PSBudWxsIHx8IGZyZXNoR2FtZS5pc1N0YXJ0ZWQgfHwgZnJlc2hHYW1lLmlzRW5kZWQpIHJldHVybjtcblx0XHRcdFx0aWYgKCFmcmVzaEdhbWUudXNlcjFSZWFkeSB8fCAhZnJlc2hHYW1lLnVzZXIyUmVhZHkpIHJldHVybjtcblxuXHRcdFx0XHR0aGlzLnN0YXJ0R2FtZShmcmVzaEdhbWUpO1xuXHRcdFx0fSwgMzAwMCk7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgbWF0Y2hlZChwYXJlbnRJZDogTWlVc2VyWydpZCddLCBjaGlsZElkOiBNaVVzZXJbJ2lkJ10sIG9wdGlvbnM6IHsgbm9JcnJlZ3VsYXJSdWxlczogYm9vbGVhbjsgfSk6IFByb21pc2U8TWlSZXZlcnNpR2FtZT4ge1xuXHRcdGNvbnN0IGdhbWUgPSBhd2FpdCB0aGlzLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdHVzZXIxSWQ6IHBhcmVudElkLFxuXHRcdFx0dXNlcjJJZDogY2hpbGRJZCxcblx0XHRcdHVzZXIxUmVhZHk6IGZhbHNlLFxuXHRcdFx0dXNlcjJSZWFkeTogZmFsc2UsXG5cdFx0XHRpc1N0YXJ0ZWQ6IGZhbHNlLFxuXHRcdFx0aXNFbmRlZDogZmFsc2UsXG5cdFx0XHRsb2dzOiBbXSxcblx0XHRcdG1hcDogUmV2ZXJzaS5tYXBzLmVpZ2h0ZWlnaHQuZGF0YSxcblx0XHRcdGJ3OiAncmFuZG9tJyxcblx0XHRcdGlzTGxvdGhlbzogZmFsc2UsXG5cdFx0XHRub0lycmVndWxhclJ1bGVzOiBvcHRpb25zLm5vSXJyZWd1bGFyUnVsZXMsXG5cdFx0fSwgeyByZWxhdGlvbnM6IFsndXNlcjEnLCAndXNlcjInXSB9KTtcblx0XHR0aGlzLmNhY2hlR2FtZShnYW1lKTtcblxuXHRcdGNvbnN0IHBhY2tlZCA9IGF3YWl0IHRoaXMucmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWwoZ2FtZSk7XG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaFJldmVyc2lTdHJlYW0ocGFyZW50SWQsICdtYXRjaGVkJywgeyBnYW1lOiBwYWNrZWQgfSk7XG5cblx0XHRyZXR1cm4gZ2FtZTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIGFzeW5jIHN0YXJ0R2FtZShnYW1lOiBNaVJldmVyc2lHYW1lKSB7XG5cdFx0bGV0IGJ3OiBudW1iZXI7XG5cdFx0aWYgKGdhbWUuYncgPT09ICdyYW5kb20nKSB7XG5cdFx0XHRidyA9IE1hdGgucmFuZG9tKCkgPiAwLjUgPyAxIDogMjtcblx0XHR9IGVsc2Uge1xuXHRcdFx0YncgPSBwYXJzZUludChnYW1lLmJ3LCAxMCk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgZW5naW5lID0gbmV3IFJldmVyc2kuR2FtZShnYW1lLm1hcCwge1xuXHRcdFx0aXNMbG90aGVvOiBnYW1lLmlzTGxvdGhlbyxcblx0XHRcdGNhblB1dEV2ZXJ5d2hlcmU6IGdhbWUuY2FuUHV0RXZlcnl3aGVyZSxcblx0XHRcdGxvb3BlZEJvYXJkOiBnYW1lLmxvb3BlZEJvYXJkLFxuXHRcdH0pO1xuXG5cdFx0Y29uc3QgY3JjMzIgPSBlbmdpbmUuY2FsY0NyYzMyKCkudG9TdHJpbmcoKTtcblxuXHRcdGNvbnN0IHVwZGF0ZWRHYW1lID0gYXdhaXQgdGhpcy5yZXZlcnNpR2FtZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigpLnVwZGF0ZSgpXG5cdFx0XHQuc2V0KHtcblx0XHRcdFx0Li4udGhpcy5nZXRCYWtlUHJvcHMoZ2FtZSksXG5cdFx0XHRcdHN0YXJ0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0aXNTdGFydGVkOiB0cnVlLFxuXHRcdFx0XHRibGFjazogYncsXG5cdFx0XHRcdG1hcDogZ2FtZS5tYXAsXG5cdFx0XHRcdGNyYzMyLFxuXHRcdFx0fSlcblx0XHRcdC53aGVyZSgnaWQgPSA6aWQnLCB7IGlkOiBnYW1lLmlkIH0pXG5cdFx0XHQucmV0dXJuaW5nKCcqJylcblx0XHRcdC5leGVjdXRlKClcblx0XHRcdC50aGVuKChyZXNwb25zZSkgPT4gcmVzcG9uc2UucmF3WzBdKTtcblx0XHQvLyDjgq3jg6Pjg4Pjgrfjg6XlirnnjofljJbjga7jgZ/jgoHjgavjg6bjg7zjgrbjg7zmg4XloLHjga/lho3liKnnlKhcblx0XHR1cGRhdGVkR2FtZS51c2VyMSA9IGdhbWUudXNlcjE7XG5cdFx0dXBkYXRlZEdhbWUudXNlcjIgPSBnYW1lLnVzZXIyO1xuXHRcdHRoaXMuY2FjaGVHYW1lKHVwZGF0ZWRHYW1lKTtcblxuXHRcdC8vI3JlZ2lvbiDnm6TpnaLjgavmnIDliJ3jgYvjgonnn7PjgYzjgarjgYTjgarjganjgZfjgablp4vjgb7jgaPjgZ/nnqzplpPjgavli53mlZfjgYzmsbrlrprjgZnjgovloLTlkIjjgYzjgYLjgovjga7jgafjgZ3jga7lh6bnkIZcblx0XHRpZiAoZW5naW5lLmlzRW5kZWQpIHtcblx0XHRcdGxldCB3aW5uZXJJZDtcblx0XHRcdGlmIChlbmdpbmUud2lubmVyID09PSB0cnVlKSB7XG5cdFx0XHRcdHdpbm5lcklkID0gYncgPT09IDEgPyB1cGRhdGVkR2FtZS51c2VyMUlkIDogdXBkYXRlZEdhbWUudXNlcjJJZDtcblx0XHRcdH0gZWxzZSBpZiAoZW5naW5lLndpbm5lciA9PT0gZmFsc2UpIHtcblx0XHRcdFx0d2lubmVySWQgPSBidyA9PT0gMSA/IHVwZGF0ZWRHYW1lLnVzZXIySWQgOiB1cGRhdGVkR2FtZS51c2VyMUlkO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0d2lubmVySWQgPSBudWxsO1xuXHRcdFx0fVxuXG5cdFx0XHRhd2FpdCB0aGlzLmVuZEdhbWUodXBkYXRlZEdhbWUsIHdpbm5lcklkLCBudWxsKTtcblxuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdHRoaXMucmVkaXNDbGllbnQuc2V0ZXgoYHJldmVyc2k6Z2FtZTp0dXJuVGltZXI6JHtnYW1lLmlkfToxYCwgdXBkYXRlZEdhbWUudGltZUxpbWl0Rm9yRWFjaFR1cm4sICcnKTtcblxuXHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hSZXZlcnNpR2FtZVN0cmVhbShnYW1lLmlkLCAnc3RhcnRlZCcsIHtcblx0XHRcdGdhbWU6IGF3YWl0IHRoaXMucmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWwodXBkYXRlZEdhbWUpLFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgZW5kR2FtZShnYW1lOiBNaVJldmVyc2lHYW1lLCB3aW5uZXJJZDogTWlVc2VyWydpZCddIHwgbnVsbCwgcmVhc29uOiAnc3VycmVuZGVyJyB8ICd0aW1lb3V0JyB8IG51bGwpIHtcblx0XHRjb25zdCB1cGRhdGVkR2FtZSA9IGF3YWl0IHRoaXMucmV2ZXJzaUdhbWVzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoKS51cGRhdGUoKVxuXHRcdFx0LnNldCh7XG5cdFx0XHRcdC4uLnRoaXMuZ2V0QmFrZVByb3BzKGdhbWUpLFxuXHRcdFx0XHRpc0VuZGVkOiB0cnVlLFxuXHRcdFx0XHRlbmRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHR3aW5uZXJJZDogd2lubmVySWQsXG5cdFx0XHRcdHN1cnJlbmRlcmVkVXNlcklkOiByZWFzb24gPT09ICdzdXJyZW5kZXInID8gKHdpbm5lcklkID09PSBnYW1lLnVzZXIxSWQgPyBnYW1lLnVzZXIySWQgOiBnYW1lLnVzZXIxSWQpIDogbnVsbCxcblx0XHRcdFx0dGltZW91dFVzZXJJZDogcmVhc29uID09PSAndGltZW91dCcgPyAod2lubmVySWQgPT09IGdhbWUudXNlcjFJZCA/IGdhbWUudXNlcjJJZCA6IGdhbWUudXNlcjFJZCkgOiBudWxsLFxuXHRcdFx0fSlcblx0XHRcdC53aGVyZSgnaWQgPSA6aWQnLCB7IGlkOiBnYW1lLmlkIH0pXG5cdFx0XHQucmV0dXJuaW5nKCcqJylcblx0XHRcdC5leGVjdXRlKClcblx0XHRcdC50aGVuKChyZXNwb25zZSkgPT4gcmVzcG9uc2UucmF3WzBdKTtcblx0XHQvLyDjgq3jg6Pjg4Pjgrfjg6XlirnnjofljJbjga7jgZ/jgoHjgavjg6bjg7zjgrbjg7zmg4XloLHjga/lho3liKnnlKhcblx0XHR1cGRhdGVkR2FtZS51c2VyMSA9IGdhbWUudXNlcjE7XG5cdFx0dXBkYXRlZEdhbWUudXNlcjIgPSBnYW1lLnVzZXIyO1xuXHRcdHRoaXMuY2FjaGVHYW1lKHVwZGF0ZWRHYW1lKTtcblxuXHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hSZXZlcnNpR2FtZVN0cmVhbShnYW1lLmlkLCAnZW5kZWQnLCB7XG5cdFx0XHR3aW5uZXJJZDogd2lubmVySWQsXG5cdFx0XHRnYW1lOiBhd2FpdCB0aGlzLnJldmVyc2lHYW1lRW50aXR5U2VydmljZS5wYWNrRGV0YWlsKHVwZGF0ZWRHYW1lKSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0SW52aXRhdGlvbnModXNlcjogTWlVc2VyKTogUHJvbWlzZTxNaVVzZXJbJ2lkJ11bXT4ge1xuXHRcdGNvbnN0IGludml0YXRpb25zID0gYXdhaXQgdGhpcy5yZWRpc0NsaWVudC56cmFuZ2UoXG5cdFx0XHRgcmV2ZXJzaTptYXRjaFNwZWNpZmljOiR7dXNlci5pZH1gLFxuXHRcdFx0RGF0ZS5ub3coKSAtIElOVklUQVRJT05fVElNRU9VVF9NUyxcblx0XHRcdCcraW5mJyxcblx0XHRcdCdCWVNDT1JFJyk7XG5cdFx0cmV0dXJuIGludml0YXRpb25zO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBpc1ZhbGlkUmV2ZXJzaVVwZGF0ZUtleShrZXk6IHVua25vd24pOiBrZXkgaXMgdHlwZW9mIHJldmVyc2lVcGRhdGVLZXlzW251bWJlcl0ge1xuXHRcdGlmICh0eXBlb2Yga2V5ICE9PSAnc3RyaW5nJykgcmV0dXJuIGZhbHNlO1xuXHRcdHJldHVybiAocmV2ZXJzaVVwZGF0ZUtleXMgYXMgc3RyaW5nW10pLmluY2x1ZGVzKGtleSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGlzVmFsaWRSZXZlcnNpVXBkYXRlVmFsdWU8SyBleHRlbmRzIHR5cGVvZiByZXZlcnNpVXBkYXRlS2V5c1tudW1iZXJdPihrZXk6IEssIHZhbHVlOiB1bmtub3duKTogdmFsdWUgaXMgTWlSZXZlcnNpR2FtZVtLXSB7XG5cdFx0c3dpdGNoIChrZXkpIHtcblx0XHRcdGNhc2UgJ21hcCc6XG5cdFx0XHRcdHJldHVybiBBcnJheS5pc0FycmF5KHZhbHVlKSAmJiB2YWx1ZS5ldmVyeShyb3cgPT4gdHlwZW9mIHJvdyA9PT0gJ3N0cmluZycpO1xuXHRcdFx0Y2FzZSAnYncnOlxuXHRcdFx0XHRyZXR1cm4gdHlwZW9mIHZhbHVlID09PSAnc3RyaW5nJyAmJiBbJ3JhbmRvbScsICcxJywgJzInXS5pbmNsdWRlcyh2YWx1ZSk7XG5cdFx0XHRjYXNlICdpc0xsb3RoZW8nOlxuXHRcdFx0XHRyZXR1cm4gdHlwZW9mIHZhbHVlID09PSAnYm9vbGVhbic7XG5cdFx0XHRjYXNlICdjYW5QdXRFdmVyeXdoZXJlJzpcblx0XHRcdFx0cmV0dXJuIHR5cGVvZiB2YWx1ZSA9PT0gJ2Jvb2xlYW4nO1xuXHRcdFx0Y2FzZSAnbG9vcGVkQm9hcmQnOlxuXHRcdFx0XHRyZXR1cm4gdHlwZW9mIHZhbHVlID09PSAnYm9vbGVhbic7XG5cdFx0XHRjYXNlICd0aW1lTGltaXRGb3JFYWNoVHVybic6XG5cdFx0XHRcdHJldHVybiB0eXBlb2YgdmFsdWUgPT09ICdudW1iZXInICYmIHZhbHVlID49IDA7XG5cdFx0XHRkZWZhdWx0OlxuXHRcdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0fVxuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyB1cGRhdGVTZXR0aW5nczxLIGV4dGVuZHMgdHlwZW9mIHJldmVyc2lVcGRhdGVLZXlzW251bWJlcl0+KGdhbWVJZDogTWlSZXZlcnNpR2FtZVsnaWQnXSwgdXNlcjogTWlVc2VyLCBrZXk6IEssIHZhbHVlOiBNaVJldmVyc2lHYW1lW0tdKSB7XG5cdFx0Y29uc3QgZ2FtZSA9IGF3YWl0IHRoaXMuZ2V0KGdhbWVJZCk7XG5cdFx0aWYgKGdhbWUgPT0gbnVsbCkgdGhyb3cgbmV3IEVycm9yKCdnYW1lIG5vdCBmb3VuZCcpO1xuXHRcdGlmIChnYW1lLmlzU3RhcnRlZCkgcmV0dXJuO1xuXHRcdGlmICgoZ2FtZS51c2VyMUlkICE9PSB1c2VyLmlkKSAmJiAoZ2FtZS51c2VyMklkICE9PSB1c2VyLmlkKSkgcmV0dXJuO1xuXHRcdGlmICgoZ2FtZS51c2VyMUlkID09PSB1c2VyLmlkKSAmJiBnYW1lLnVzZXIxUmVhZHkpIHJldHVybjtcblx0XHRpZiAoKGdhbWUudXNlcjJJZCA9PT0gdXNlci5pZCkgJiYgZ2FtZS51c2VyMlJlYWR5KSByZXR1cm47XG5cblx0XHRjb25zdCB1cGRhdGVkR2FtZSA9IHtcblx0XHRcdC4uLmdhbWUsXG5cdFx0XHRba2V5XTogdmFsdWUsXG5cdFx0fTtcblx0XHR0aGlzLmNhY2hlR2FtZSh1cGRhdGVkR2FtZSk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoUmV2ZXJzaUdhbWVTdHJlYW0oZ2FtZS5pZCwgJ3VwZGF0ZVNldHRpbmdzJywge1xuXHRcdFx0dXNlcklkOiB1c2VyLmlkLFxuXHRcdFx0a2V5OiBrZXksXG5cdFx0XHR2YWx1ZTogdmFsdWUsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHB1dFN0b25lVG9HYW1lKGdhbWVJZDogTWlSZXZlcnNpR2FtZVsnaWQnXSwgdXNlcjogTWlVc2VyLCBwb3M6IG51bWJlciwgaWQ/OiBzdHJpbmcgfCBudWxsKSB7XG5cdFx0Y29uc3QgZ2FtZSA9IGF3YWl0IHRoaXMuZ2V0KGdhbWVJZCk7XG5cdFx0aWYgKGdhbWUgPT0gbnVsbCkgdGhyb3cgbmV3IEVycm9yKCdnYW1lIG5vdCBmb3VuZCcpO1xuXHRcdGlmICghZ2FtZS5pc1N0YXJ0ZWQpIHJldHVybjtcblx0XHRpZiAoZ2FtZS5pc0VuZGVkKSByZXR1cm47XG5cdFx0aWYgKChnYW1lLnVzZXIxSWQgIT09IHVzZXIuaWQpICYmIChnYW1lLnVzZXIySWQgIT09IHVzZXIuaWQpKSByZXR1cm47XG5cblx0XHRjb25zdCBteUNvbG9yID1cblx0XHRcdCgoZ2FtZS51c2VyMUlkID09PSB1c2VyLmlkKSAmJiBnYW1lLmJsYWNrID09PSAxKSB8fCAoKGdhbWUudXNlcjJJZCA9PT0gdXNlci5pZCkgJiYgZ2FtZS5ibGFjayA9PT0gMilcblx0XHRcdFx0PyB0cnVlXG5cdFx0XHRcdDogZmFsc2U7XG5cblx0XHRjb25zdCBlbmdpbmUgPSBSZXZlcnNpLlNlcmlhbGl6ZXIucmVzdG9yZUdhbWUoe1xuXHRcdFx0bWFwOiBnYW1lLm1hcCxcblx0XHRcdGlzTGxvdGhlbzogZ2FtZS5pc0xsb3RoZW8sXG5cdFx0XHRjYW5QdXRFdmVyeXdoZXJlOiBnYW1lLmNhblB1dEV2ZXJ5d2hlcmUsXG5cdFx0XHRsb29wZWRCb2FyZDogZ2FtZS5sb29wZWRCb2FyZCxcblx0XHRcdGxvZ3M6IGdhbWUubG9ncyxcblx0XHR9KTtcblxuXHRcdGlmIChlbmdpbmUudHVybiAhPT0gbXlDb2xvcikgcmV0dXJuO1xuXHRcdGlmICghZW5naW5lLmNhblB1dChteUNvbG9yLCBwb3MpKSByZXR1cm47XG5cblx0XHRlbmdpbmUucHV0U3RvbmUocG9zKTtcblxuXHRcdGNvbnN0IGxvZ3MgPSBSZXZlcnNpLlNlcmlhbGl6ZXIuZGVzZXJpYWxpemVMb2dzKGdhbWUubG9ncyk7XG5cblx0XHRjb25zdCBsb2cgPSB7XG5cdFx0XHR0aW1lOiBEYXRlLm5vdygpLFxuXHRcdFx0cGxheWVyOiBteUNvbG9yLFxuXHRcdFx0b3BlcmF0aW9uOiAncHV0Jyxcblx0XHRcdHBvcyxcblx0XHR9IGFzIGNvbnN0O1xuXG5cdFx0bG9ncy5wdXNoKGxvZyk7XG5cblx0XHRjb25zdCBzZXJpYWxpemVMb2dzID0gUmV2ZXJzaS5TZXJpYWxpemVyLnNlcmlhbGl6ZUxvZ3MobG9ncyk7XG5cblx0XHRjb25zdCBjcmMzMiA9IGVuZ2luZS5jYWxjQ3JjMzIoKS50b1N0cmluZygpO1xuXG5cdFx0Y29uc3QgdXBkYXRlZEdhbWUgPSB7XG5cdFx0XHQuLi5nYW1lLFxuXHRcdFx0Y3JjMzIsXG5cdFx0XHRsb2dzOiBzZXJpYWxpemVMb2dzLFxuXHRcdH07XG5cdFx0dGhpcy5jYWNoZUdhbWUodXBkYXRlZEdhbWUpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaFJldmVyc2lHYW1lU3RyZWFtKGdhbWUuaWQsICdsb2cnLCB7XG5cdFx0XHQuLi5sb2csXG5cdFx0XHRpZDogaWQgPz8gbnVsbCxcblx0XHR9KTtcblxuXHRcdGlmIChlbmdpbmUuaXNFbmRlZCkge1xuXHRcdFx0bGV0IHdpbm5lcklkO1xuXHRcdFx0aWYgKGVuZ2luZS53aW5uZXIgPT09IHRydWUpIHtcblx0XHRcdFx0d2lubmVySWQgPSBnYW1lLmJsYWNrID09PSAxID8gZ2FtZS51c2VyMUlkIDogZ2FtZS51c2VyMklkO1xuXHRcdFx0fSBlbHNlIGlmIChlbmdpbmUud2lubmVyID09PSBmYWxzZSkge1xuXHRcdFx0XHR3aW5uZXJJZCA9IGdhbWUuYmxhY2sgPT09IDEgPyBnYW1lLnVzZXIySWQgOiBnYW1lLnVzZXIxSWQ7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHR3aW5uZXJJZCA9IG51bGw7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuZW5kR2FtZSh1cGRhdGVkR2FtZSwgd2lubmVySWQsIG51bGwpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aGlzLnJlZGlzQ2xpZW50LnNldGV4KGByZXZlcnNpOmdhbWU6dHVyblRpbWVyOiR7Z2FtZS5pZH06JHtlbmdpbmUudHVybiA/ICcxJyA6ICcwJ31gLCB1cGRhdGVkR2FtZS50aW1lTGltaXRGb3JFYWNoVHVybiwgJycpO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgc3VycmVuZGVyKGdhbWVJZDogTWlSZXZlcnNpR2FtZVsnaWQnXSwgdXNlcjogTWlVc2VyKSB7XG5cdFx0Y29uc3QgZ2FtZSA9IGF3YWl0IHRoaXMuZ2V0KGdhbWVJZCk7XG5cdFx0aWYgKGdhbWUgPT0gbnVsbCkgdGhyb3cgbmV3IEVycm9yKCdnYW1lIG5vdCBmb3VuZCcpO1xuXHRcdGlmIChnYW1lLmlzRW5kZWQpIHJldHVybjtcblx0XHRpZiAoKGdhbWUudXNlcjFJZCAhPT0gdXNlci5pZCkgJiYgKGdhbWUudXNlcjJJZCAhPT0gdXNlci5pZCkpIHJldHVybjtcblxuXHRcdGNvbnN0IHdpbm5lcklkID0gZ2FtZS51c2VyMUlkID09PSB1c2VyLmlkID8gZ2FtZS51c2VyMklkIDogZ2FtZS51c2VyMUlkO1xuXG5cdFx0YXdhaXQgdGhpcy5lbmRHYW1lKGdhbWUsIHdpbm5lcklkLCAnc3VycmVuZGVyJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNoZWNrVGltZW91dChnYW1lSWQ6IE1pUmV2ZXJzaUdhbWVbJ2lkJ10pIHtcblx0XHRjb25zdCBnYW1lID0gYXdhaXQgdGhpcy5nZXQoZ2FtZUlkKTtcblx0XHRpZiAoZ2FtZSA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ2dhbWUgbm90IGZvdW5kJyk7XG5cdFx0aWYgKGdhbWUuaXNFbmRlZCkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgZW5naW5lID0gUmV2ZXJzaS5TZXJpYWxpemVyLnJlc3RvcmVHYW1lKHtcblx0XHRcdG1hcDogZ2FtZS5tYXAsXG5cdFx0XHRpc0xsb3RoZW86IGdhbWUuaXNMbG90aGVvLFxuXHRcdFx0Y2FuUHV0RXZlcnl3aGVyZTogZ2FtZS5jYW5QdXRFdmVyeXdoZXJlLFxuXHRcdFx0bG9vcGVkQm9hcmQ6IGdhbWUubG9vcGVkQm9hcmQsXG5cdFx0XHRsb2dzOiBnYW1lLmxvZ3MsXG5cdFx0fSk7XG5cblx0XHRpZiAoZW5naW5lLnR1cm4gPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0Y29uc3QgdGltZXIgPSBhd2FpdCB0aGlzLnJlZGlzQ2xpZW50LmV4aXN0cyhgcmV2ZXJzaTpnYW1lOnR1cm5UaW1lcjoke2dhbWUuaWR9OiR7ZW5naW5lLnR1cm4gPyAnMScgOiAnMCd9YCk7XG5cblx0XHRpZiAodGltZXIgPT09IDApIHtcblx0XHRcdGNvbnN0IHdpbm5lcklkID0gZW5naW5lLnR1cm4gPyAoZ2FtZS5ibGFjayA9PT0gMSA/IGdhbWUudXNlcjJJZCA6IGdhbWUudXNlcjFJZCkgOiAoZ2FtZS5ibGFjayA9PT0gMSA/IGdhbWUudXNlcjFJZCA6IGdhbWUudXNlcjJJZCk7XG5cblx0XHRcdGF3YWl0IHRoaXMuZW5kR2FtZShnYW1lLCB3aW5uZXJJZCwgJ3RpbWVvdXQnKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGNhbmNlbEdhbWUoZ2FtZUlkOiBNaVJldmVyc2lHYW1lWydpZCddLCB1c2VyOiBNaVVzZXIpIHtcblx0XHRjb25zdCBnYW1lID0gYXdhaXQgdGhpcy5nZXQoZ2FtZUlkKTtcblx0XHRpZiAoZ2FtZSA9PSBudWxsKSB0aHJvdyBuZXcgRXJyb3IoJ2dhbWUgbm90IGZvdW5kJyk7XG5cdFx0aWYgKGdhbWUuaXNTdGFydGVkKSByZXR1cm47XG5cdFx0aWYgKChnYW1lLnVzZXIxSWQgIT09IHVzZXIuaWQpICYmIChnYW1lLnVzZXIySWQgIT09IHVzZXIuaWQpKSByZXR1cm47XG5cblx0XHRhd2FpdCB0aGlzLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkuZGVsZXRlKGdhbWUuaWQpO1xuXHRcdHRoaXMuZGVsZXRlR2FtZUNhY2hlKGdhbWUuaWQpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaFJldmVyc2lHYW1lU3RyZWFtKGdhbWUuaWQsICdjYW5jZWxlZCcsIHtcblx0XHRcdHVzZXJJZDogdXNlci5pZCxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0KGlkOiBNaVJldmVyc2lHYW1lWydpZCddKTogUHJvbWlzZTxNaVJldmVyc2lHYW1lIHwgbnVsbD4ge1xuXHRcdGNvbnN0IGNhY2hlZCA9IGF3YWl0IHRoaXMucmVkaXNDbGllbnQuZ2V0KGByZXZlcnNpOmdhbWU6Y2FjaGU6JHtpZH1gKTtcblx0XHRpZiAoY2FjaGVkICE9IG51bGwpIHtcblx0XHRcdC8vIFRPRE86IOOBk+OBrui+uuOCiuOBruODh+OCt+ODquOCouODqeOCpOOCuuWHpueQhuOCkuOBqeOBk+OBi+WIpeOBruOCteODvOODk+OCueOBq+WIh+OCiuWHuuOBl+OBn+OBhFxuXHRcdFx0Y29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShjYWNoZWQpIGFzIFNlcmlhbGl6ZWQ8TWlSZXZlcnNpR2FtZT47XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHQuLi5wYXJzZWQsXG5cdFx0XHRcdHN0YXJ0ZWRBdDogcGFyc2VkLnN0YXJ0ZWRBdCAhPSBudWxsID8gbmV3IERhdGUocGFyc2VkLnN0YXJ0ZWRBdCkgOiBudWxsLFxuXHRcdFx0XHRlbmRlZEF0OiBwYXJzZWQuZW5kZWRBdCAhPSBudWxsID8gbmV3IERhdGUocGFyc2VkLmVuZGVkQXQpIDogbnVsbCxcblx0XHRcdFx0dXNlcjE6IHBhcnNlZC51c2VyMSAhPSBudWxsID8ge1xuXHRcdFx0XHRcdC4uLnBhcnNlZC51c2VyMSxcblx0XHRcdFx0XHRhdmF0YXI6IG51bGwsXG5cdFx0XHRcdFx0YmFubmVyOiBudWxsLFxuXHRcdFx0XHRcdHVwZGF0ZWRBdDogcGFyc2VkLnVzZXIxLnVwZGF0ZWRBdCAhPSBudWxsID8gbmV3IERhdGUocGFyc2VkLnVzZXIxLnVwZGF0ZWRBdCkgOiBudWxsLFxuXHRcdFx0XHRcdGxhc3RBY3RpdmVEYXRlOiBwYXJzZWQudXNlcjEubGFzdEFjdGl2ZURhdGUgIT0gbnVsbCA/IG5ldyBEYXRlKHBhcnNlZC51c2VyMS5sYXN0QWN0aXZlRGF0ZSkgOiBudWxsLFxuXHRcdFx0XHRcdGxhc3RGZXRjaGVkQXQ6IHBhcnNlZC51c2VyMS5sYXN0RmV0Y2hlZEF0ICE9IG51bGwgPyBuZXcgRGF0ZShwYXJzZWQudXNlcjEubGFzdEZldGNoZWRBdCkgOiBudWxsLFxuXHRcdFx0XHRcdG1vdmVkQXQ6IHBhcnNlZC51c2VyMS5tb3ZlZEF0ICE9IG51bGwgPyBuZXcgRGF0ZShwYXJzZWQudXNlcjEubW92ZWRBdCkgOiBudWxsLFxuXHRcdFx0XHR9IDogbnVsbCxcblx0XHRcdFx0dXNlcjI6IHBhcnNlZC51c2VyMiAhPSBudWxsID8ge1xuXHRcdFx0XHRcdC4uLnBhcnNlZC51c2VyMixcblx0XHRcdFx0XHRhdmF0YXI6IG51bGwsXG5cdFx0XHRcdFx0YmFubmVyOiBudWxsLFxuXHRcdFx0XHRcdHVwZGF0ZWRBdDogcGFyc2VkLnVzZXIyLnVwZGF0ZWRBdCAhPSBudWxsID8gbmV3IERhdGUocGFyc2VkLnVzZXIyLnVwZGF0ZWRBdCkgOiBudWxsLFxuXHRcdFx0XHRcdGxhc3RBY3RpdmVEYXRlOiBwYXJzZWQudXNlcjIubGFzdEFjdGl2ZURhdGUgIT0gbnVsbCA/IG5ldyBEYXRlKHBhcnNlZC51c2VyMi5sYXN0QWN0aXZlRGF0ZSkgOiBudWxsLFxuXHRcdFx0XHRcdGxhc3RGZXRjaGVkQXQ6IHBhcnNlZC51c2VyMi5sYXN0RmV0Y2hlZEF0ICE9IG51bGwgPyBuZXcgRGF0ZShwYXJzZWQudXNlcjIubGFzdEZldGNoZWRBdCkgOiBudWxsLFxuXHRcdFx0XHRcdG1vdmVkQXQ6IHBhcnNlZC51c2VyMi5tb3ZlZEF0ICE9IG51bGwgPyBuZXcgRGF0ZShwYXJzZWQudXNlcjIubW92ZWRBdCkgOiBudWxsLFxuXHRcdFx0XHR9IDogbnVsbCxcblx0XHRcdH07XG5cdFx0fSBlbHNlIHtcblx0XHRcdGNvbnN0IGdhbWUgPSBhd2FpdCB0aGlzLnJldmVyc2lHYW1lc1JlcG9zaXRvcnkuZmluZE9uZSh7XG5cdFx0XHRcdHdoZXJlOiB7IGlkIH0sXG5cdFx0XHRcdHJlbGF0aW9uczogWyd1c2VyMScsICd1c2VyMiddLFxuXHRcdFx0fSk7XG5cdFx0XHRpZiAoZ2FtZSA9PSBudWxsKSByZXR1cm4gbnVsbDtcblxuXHRcdFx0dGhpcy5jYWNoZUdhbWUoZ2FtZSk7XG5cblx0XHRcdHJldHVybiBnYW1lO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgY2hlY2tDcmMoZ2FtZUlkOiBNaVJldmVyc2lHYW1lWydpZCddLCBjcmMzMjogc3RyaW5nIHwgbnVtYmVyKSB7XG5cdFx0Y29uc3QgZ2FtZSA9IGF3YWl0IHRoaXMuZ2V0KGdhbWVJZCk7XG5cdFx0aWYgKGdhbWUgPT0gbnVsbCkgdGhyb3cgbmV3IEVycm9yKCdnYW1lIG5vdCBmb3VuZCcpO1xuXG5cdFx0aWYgKGNyYzMyLnRvU3RyaW5nKCkgIT09IGdhbWUuY3JjMzIpIHtcblx0XHRcdHJldHVybiBnYW1lO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRyZXR1cm4gbnVsbDtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcgfCB1bmRlZmluZWQpOiB2b2lkIHtcblx0XHR0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJSZWRpcyIsIk1vZHVsZVJlZiIsInJldmVyc2lVcGRhdGVLZXlzIiwiUmV2ZXJzaSIsIkxlc3NUaGFuIiwiTW9yZVRoYW4iLCJESSIsImJpbmRUaGlzIiwiQ2FjaGVTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJHbG9iYWxFdmVudFNlcnZpY2UiLCJJZFNlcnZpY2UiLCJOb3RpZmljYXRpb25TZXJ2aWNlIiwiUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlIiwiSU5WSVRBVElPTl9USU1FT1VUX01TIiwiUmV2ZXJzaVNlcnZpY2UiLCJub3RpZmljYXRpb25TZXJ2aWNlIiwibW9kdWxlUmVmIiwicmVkaXNDbGllbnQiLCJyZXZlcnNpR2FtZXNSZXBvc2l0b3J5IiwiY2FjaGVTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJnbG9iYWxFdmVudFNlcnZpY2UiLCJyZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJvbk1vZHVsZUluaXQiLCJnZXQiLCJuYW1lIiwiY2FjaGVHYW1lIiwiZ2FtZSIsInNldGV4IiwiaWQiLCJKU09OIiwic3RyaW5naWZ5IiwiZGVsZXRlR2FtZUNhY2hlIiwiZ2FtZUlkIiwiZGVsIiwiZ2V0QmFrZVByb3BzIiwic3RhcnRlZEF0IiwiZW5kZWRBdCIsInVzZXIxUmVhZHkiLCJ1c2VyMlJlYWR5IiwiYmxhY2siLCJpc1N0YXJ0ZWQiLCJpc0VuZGVkIiwid2lubmVySWQiLCJzdXJyZW5kZXJlZFVzZXJJZCIsInRpbWVvdXRVc2VySWQiLCJpc0xsb3RoZW8iLCJjYW5QdXRFdmVyeXdoZXJlIiwibG9vcGVkQm9hcmQiLCJ0aW1lTGltaXRGb3JFYWNoVHVybiIsImxvZ3MiLCJtYXAiLCJidyIsImNyYzMyIiwibm9JcnJlZ3VsYXJSdWxlcyIsIm1hdGNoU3BlY2lmaWNVc2VyIiwibWUiLCJ0YXJnZXRVc2VyIiwibXVsdGlwbGUiLCJFcnJvciIsImdhbWVzIiwiZmluZCIsIndoZXJlIiwiZ2VuIiwiRGF0ZSIsIm5vdyIsInVzZXIxSWQiLCJ1c2VyMklkIiwicmVsYXRpb25zIiwib3JkZXIiLCJsZW5ndGgiLCJpbnZpdGF0aW9ucyIsInpyYW5nZSIsImluY2x1ZGVzIiwienJlbSIsIm1hdGNoZWQiLCJyZWRpc1BpcGVsaW5lIiwicGlwZWxpbmUiLCJ6YWRkIiwiZXhwaXJlIiwiZXhlYyIsInB1Ymxpc2hSZXZlcnNpU3RyZWFtIiwidXNlciIsInBhY2siLCJtYXRjaEFueVVzZXIiLCJvcHRpb25zIiwiaW52aXRvcklkIiwiTWF0aCIsImZsb29yIiwicmFuZG9tIiwibWF0Y2hpbmdzIiwiaXRlbXMiLCJmaWx0ZXIiLCJzdGFydHNXaXRoIiwibWF0Y2hlZFVzZXJJZCIsIm9wdGlvbiIsInNwbGl0IiwibWF0Y2hTcGVjaWZpY1VzZXJDYW5jZWwiLCJ0YXJnZXRVc2VySWQiLCJtYXRjaEFueVVzZXJDYW5jZWwiLCJjbGVhbk91dGRhdGVkR2FtZXMiLCJkZWxldGUiLCJnYW1lUmVhZHkiLCJyZWFkeSIsImlzQm90aFJlYWR5IiwidXBkYXRlZEdhbWUiLCJwdWJsaXNoUmV2ZXJzaUdhbWVTdHJlYW0iLCJ1c2VyMSIsInVzZXIyIiwic2V0VGltZW91dCIsImZyZXNoR2FtZSIsInN0YXJ0R2FtZSIsInBhcmVudElkIiwiY2hpbGRJZCIsImluc2VydE9uZSIsIm1hcHMiLCJlaWdodGVpZ2h0IiwiZGF0YSIsInBhY2tlZCIsInBhY2tEZXRhaWwiLCJwYXJzZUludCIsImVuZ2luZSIsIkdhbWUiLCJjYWxjQ3JjMzIiLCJ0b1N0cmluZyIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsInVwZGF0ZSIsInNldCIsInJldHVybmluZyIsImV4ZWN1dGUiLCJ0aGVuIiwicmVzcG9uc2UiLCJyYXciLCJ3aW5uZXIiLCJlbmRHYW1lIiwicmVhc29uIiwiZ2V0SW52aXRhdGlvbnMiLCJpc1ZhbGlkUmV2ZXJzaVVwZGF0ZUtleSIsImtleSIsImlzVmFsaWRSZXZlcnNpVXBkYXRlVmFsdWUiLCJ2YWx1ZSIsIkFycmF5IiwiaXNBcnJheSIsImV2ZXJ5Iiwicm93IiwidXBkYXRlU2V0dGluZ3MiLCJ1c2VySWQiLCJwdXRTdG9uZVRvR2FtZSIsInBvcyIsIm15Q29sb3IiLCJTZXJpYWxpemVyIiwicmVzdG9yZUdhbWUiLCJ0dXJuIiwiY2FuUHV0IiwicHV0U3RvbmUiLCJkZXNlcmlhbGl6ZUxvZ3MiLCJsb2ciLCJ0aW1lIiwicGxheWVyIiwib3BlcmF0aW9uIiwicHVzaCIsInNlcmlhbGl6ZUxvZ3MiLCJzdXJyZW5kZXIiLCJjaGVja1RpbWVvdXQiLCJ0aW1lciIsImV4aXN0cyIsImNhbmNlbEdhbWUiLCJjYWNoZWQiLCJwYXJzZWQiLCJwYXJzZSIsImF2YXRhciIsImJhbm5lciIsInVwZGF0ZWRBdCIsImxhc3RBY3RpdmVEYXRlIiwibGFzdEZldGNoZWRBdCIsIm1vdmVkQXQiLCJmaW5kT25lIiwiY2hlY2tDcmMiLCJkaXNwb3NlIiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIiwicmVkaXMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFlBQVlDLFdBQVcsVUFBVTtBQUNqQyxTQUFTQyxTQUFTLFFBQVEsZUFBZTtBQUN6QyxTQUFTQyxpQkFBaUIsUUFBUSxhQUFhO0FBQy9DLFlBQVlDLGFBQWEsa0JBQWtCO0FBQzNDLFNBQWlCQyxRQUFRLEVBQUVDLFFBQVEsUUFBUSxVQUFVO0FBTXJELFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFDckMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxZQUFZLFFBQVEsb0JBQXlCO0FBQ3RELFNBQVNDLGlCQUFpQixRQUFRLGtDQUF1QztBQUN6RSxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBK0I7QUFDbEUsU0FBU0MsU0FBUyxRQUFRLGlCQUFzQjtBQUNoRCxTQUFTQyxtQkFBbUIsUUFBUSwyQkFBZ0M7QUFFcEUsU0FBU0Msd0JBQXdCLFFBQVEseUNBQXlDO0FBR2xGLE1BQU1DLHdCQUF3QixPQUFPLElBQUksUUFBUTtBQUdqRCxPQUFPLE1BQU1DOzs7Ozs7Ozs7SUFDSkMsb0JBQXlDO0lBRWpELFlBQ0MsQUFBUUMsU0FBb0IsRUFFNUIsQUFDUUMsV0FBd0IsRUFFaEMsQUFDUUMsc0JBQThDLEVBRXRELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsd0JBQWtELEVBQzFELEFBQVFDLFNBQW9CLENBQzNCO2FBYk9QLFlBQUFBO2FBR0FDLGNBQUFBO2FBR0FDLHlCQUFBQTthQUVBQyxlQUFBQTthQUNBQyxvQkFBQUE7YUFDQUMscUJBQUFBO2FBQ0FDLDJCQUFBQTthQUNBQyxZQUFBQTtJQUVUO0lBRUEsTUFBTUMsZUFBZTtRQUNwQixJQUFJLENBQUNULG1CQUFtQixHQUFHLElBQUksQ0FBQ0MsU0FBUyxDQUFDUyxHQUFHLENBQUNkLG9CQUFvQmUsSUFBSTtJQUN2RTtJQUVBLE1BQ2NDLFVBQVVDLElBQW1CLEVBQUU7UUFDNUMsTUFBTSxJQUFJLENBQUNYLFdBQVcsQ0FBQ1ksS0FBSyxDQUFDLENBQUMsbUJBQW1CLEVBQUVELEtBQUtFLEVBQUUsRUFBRSxFQUFFLEtBQUssSUFBSUMsS0FBS0MsU0FBUyxDQUFDSjtJQUN2RjtJQUVBLE1BQ2NLLGdCQUFnQkMsTUFBMkIsRUFBRTtRQUMxRCxNQUFNLElBQUksQ0FBQ2pCLFdBQVcsQ0FBQ2tCLEdBQUcsQ0FBQyxDQUFDLG1CQUFtQixFQUFFRCxRQUFRO0lBQzFEO0lBR1FFLGFBQWFSLElBQW1CLEVBQUU7UUFDekMsT0FBTztZQUNOUyxXQUFXVCxLQUFLUyxTQUFTO1lBQ3pCQyxTQUFTVixLQUFLVSxPQUFPO1lBQ3JCLDBCQUEwQjtZQUMxQix3QkFBd0I7WUFDeEIsd0JBQXdCO1lBQ3hCQyxZQUFZWCxLQUFLVyxVQUFVO1lBQzNCQyxZQUFZWixLQUFLWSxVQUFVO1lBQzNCQyxPQUFPYixLQUFLYSxLQUFLO1lBQ2pCQyxXQUFXZCxLQUFLYyxTQUFTO1lBQ3pCQyxTQUFTZixLQUFLZSxPQUFPO1lBQ3JCQyxVQUFVaEIsS0FBS2dCLFFBQVE7WUFDdkJDLG1CQUFtQmpCLEtBQUtpQixpQkFBaUI7WUFDekNDLGVBQWVsQixLQUFLa0IsYUFBYTtZQUNqQ0MsV0FBV25CLEtBQUttQixTQUFTO1lBQ3pCQyxrQkFBa0JwQixLQUFLb0IsZ0JBQWdCO1lBQ3ZDQyxhQUFhckIsS0FBS3FCLFdBQVc7WUFDN0JDLHNCQUFzQnRCLEtBQUtzQixvQkFBb0I7WUFDL0NDLE1BQU12QixLQUFLdUIsSUFBSTtZQUNmQyxLQUFLeEIsS0FBS3dCLEdBQUc7WUFDYkMsSUFBSXpCLEtBQUt5QixFQUFFO1lBQ1hDLE9BQU8xQixLQUFLMEIsS0FBSztZQUNqQkMsa0JBQWtCM0IsS0FBSzJCLGdCQUFnQjtRQUN4QztJQUNEO0lBRUEsTUFDYUMsa0JBQWtCQyxFQUFVLEVBQUVDLFVBQWtCLEVBQUVDLFdBQVcsS0FBSyxFQUFpQztRQUMvRyxJQUFJRCxXQUFXNUIsRUFBRSxLQUFLMkIsR0FBRzNCLEVBQUUsRUFBRTtZQUM1QixNQUFNLElBQUk4QixNQUFNO1FBQ2pCO1FBRUEsSUFBSSxDQUFDRCxVQUFVO1lBQ2QsMEJBQTBCO1lBQzFCLE1BQU1FLFFBQVEsTUFBTSxJQUFJLENBQUMzQyxzQkFBc0IsQ0FBQzRDLElBQUksQ0FBQztnQkFDcERDLE9BQU87b0JBQ047d0JBQUVqQyxJQUFJMUIsU0FBUyxJQUFJLENBQUNtQixTQUFTLENBQUN5QyxHQUFHLENBQUNDLEtBQUtDLEdBQUcsS0FBSyxPQUFPLEtBQUs7d0JBQUtDLFNBQVNWLEdBQUczQixFQUFFO3dCQUFFc0MsU0FBU1YsV0FBVzVCLEVBQUU7d0JBQUVZLFdBQVc7b0JBQU07b0JBQ3pIO3dCQUFFWixJQUFJMUIsU0FBUyxJQUFJLENBQUNtQixTQUFTLENBQUN5QyxHQUFHLENBQUNDLEtBQUtDLEdBQUcsS0FBSyxPQUFPLEtBQUs7d0JBQUtDLFNBQVNULFdBQVc1QixFQUFFO3dCQUFFc0MsU0FBU1gsR0FBRzNCLEVBQUU7d0JBQUVZLFdBQVc7b0JBQU07aUJBQ3pIO2dCQUNEMkIsV0FBVztvQkFBQztvQkFBUztpQkFBUTtnQkFDN0JDLE9BQU87b0JBQUV4QyxJQUFJO2dCQUFPO1lBQ3JCO1lBQ0EsSUFBSStCLE1BQU1VLE1BQU0sR0FBRyxHQUFHO2dCQUNyQixPQUFPVixLQUFLLENBQUMsRUFBRTtZQUNoQjtRQUNEO1FBRUEsMEJBQTBCO1FBQzFCLE1BQU1XLGNBQWMsTUFBTSxJQUFJLENBQUN2RCxXQUFXLENBQUN3RCxNQUFNLENBQ2hELENBQUMsc0JBQXNCLEVBQUVoQixHQUFHM0IsRUFBRSxFQUFFLEVBQ2hDbUMsS0FBS0MsR0FBRyxLQUFLckQsdUJBQ2IsUUFDQTtRQUVELElBQUkyRCxZQUFZRSxRQUFRLENBQUNoQixXQUFXNUIsRUFBRSxHQUFHO1lBQ3hDLE1BQU0sSUFBSSxDQUFDYixXQUFXLENBQUMwRCxJQUFJLENBQUMsQ0FBQyxzQkFBc0IsRUFBRWxCLEdBQUczQixFQUFFLEVBQUUsRUFBRTRCLFdBQVc1QixFQUFFO1lBRTNFLE1BQU1GLE9BQU8sTUFBTSxJQUFJLENBQUNnRCxPQUFPLENBQUNsQixXQUFXNUIsRUFBRSxFQUFFMkIsR0FBRzNCLEVBQUUsRUFBRTtnQkFDckR5QixrQkFBa0I7WUFDbkI7WUFFQSxPQUFPM0I7UUFDUjtRQUNBLFlBQVk7UUFFWixNQUFNaUQsZ0JBQWdCLElBQUksQ0FBQzVELFdBQVcsQ0FBQzZELFFBQVE7UUFDL0NELGNBQWNFLElBQUksQ0FBQyxDQUFDLHNCQUFzQixFQUFFckIsV0FBVzVCLEVBQUUsRUFBRSxFQUFFbUMsS0FBS0MsR0FBRyxJQUFJVCxHQUFHM0IsRUFBRTtRQUM5RStDLGNBQWNHLE1BQU0sQ0FBQyxDQUFDLHNCQUFzQixFQUFFdEIsV0FBVzVCLEVBQUUsRUFBRSxFQUFFLEtBQUs7UUFDcEUsTUFBTStDLGNBQWNJLElBQUk7UUFFeEIsSUFBSSxDQUFDNUQsa0JBQWtCLENBQUM2RCxvQkFBb0IsQ0FBQ3hCLFdBQVc1QixFQUFFLEVBQUUsV0FBVztZQUN0RXFELE1BQU0sTUFBTSxJQUFJLENBQUMvRCxpQkFBaUIsQ0FBQ2dFLElBQUksQ0FBQzNCLElBQUlDO1FBQzdDO1FBRUEsT0FBTztJQUNSO0lBRUEsTUFDYTJCLGFBQWE1QixFQUFVLEVBQUU2QixPQUFzQyxFQUFFM0IsV0FBVyxLQUFLLEVBQWlDO1FBQzlILElBQUksQ0FBQ0EsVUFBVTtZQUNkLDBCQUEwQjtZQUMxQixNQUFNRSxRQUFRLE1BQU0sSUFBSSxDQUFDM0Msc0JBQXNCLENBQUM0QyxJQUFJLENBQUM7Z0JBQ3BEQyxPQUFPO29CQUNOO3dCQUFFakMsSUFBSTFCLFNBQVMsSUFBSSxDQUFDbUIsU0FBUyxDQUFDeUMsR0FBRyxDQUFDQyxLQUFLQyxHQUFHLEtBQUssT0FBTyxLQUFLO3dCQUFLQyxTQUFTVixHQUFHM0IsRUFBRTt3QkFBRVksV0FBVztvQkFBTTtvQkFDakc7d0JBQUVaLElBQUkxQixTQUFTLElBQUksQ0FBQ21CLFNBQVMsQ0FBQ3lDLEdBQUcsQ0FBQ0MsS0FBS0MsR0FBRyxLQUFLLE9BQU8sS0FBSzt3QkFBS0UsU0FBU1gsR0FBRzNCLEVBQUU7d0JBQUVZLFdBQVc7b0JBQU07aUJBQ2pHO2dCQUNEMkIsV0FBVztvQkFBQztvQkFBUztpQkFBUTtnQkFDN0JDLE9BQU87b0JBQUV4QyxJQUFJO2dCQUFPO1lBQ3JCO1lBQ0EsSUFBSStCLE1BQU1VLE1BQU0sR0FBRyxHQUFHO2dCQUNyQixPQUFPVixLQUFLLENBQUMsRUFBRTtZQUNoQjtRQUNEO1FBRUEsc0JBQXNCO1FBQ3RCLE1BQU1XLGNBQWMsTUFBTSxJQUFJLENBQUN2RCxXQUFXLENBQUN3RCxNQUFNLENBQ2hELENBQUMsc0JBQXNCLEVBQUVoQixHQUFHM0IsRUFBRSxFQUFFLEVBQ2hDbUMsS0FBS0MsR0FBRyxLQUFLckQsdUJBQ2IsUUFDQTtRQUVELElBQUkyRCxZQUFZRCxNQUFNLEdBQUcsR0FBRztZQUMzQixNQUFNZ0IsWUFBWWYsV0FBVyxDQUFDZ0IsS0FBS0MsS0FBSyxDQUFDRCxLQUFLRSxNQUFNLEtBQUtsQixZQUFZRCxNQUFNLEVBQUU7WUFDN0UsTUFBTSxJQUFJLENBQUN0RCxXQUFXLENBQUMwRCxJQUFJLENBQUMsQ0FBQyxzQkFBc0IsRUFBRWxCLEdBQUczQixFQUFFLEVBQUUsRUFBRXlEO1lBRTlELE1BQU0zRCxPQUFPLE1BQU0sSUFBSSxDQUFDZ0QsT0FBTyxDQUFDVyxXQUFXOUIsR0FBRzNCLEVBQUUsRUFBRTtnQkFDakR5QixrQkFBa0I7WUFDbkI7WUFFQSxPQUFPM0I7UUFDUjtRQUNBLFlBQVk7UUFFWixNQUFNK0QsWUFBWSxNQUFNLElBQUksQ0FBQzFFLFdBQVcsQ0FBQ3dELE1BQU0sQ0FDOUMsb0JBQ0EsR0FDQSxHQUNBO1FBRUQsTUFBTW1CLFFBQVFELFVBQVVFLE1BQU0sQ0FBQy9ELENBQUFBLEtBQU0sQ0FBQ0EsR0FBR2dFLFVBQVUsQ0FBQ3JDLEdBQUczQixFQUFFO1FBRXpELElBQUk4RCxNQUFNckIsTUFBTSxHQUFHLEdBQUc7WUFDckIsTUFBTSxDQUFDd0IsZUFBZUMsT0FBTyxHQUFHSixLQUFLLENBQUMsRUFBRSxDQUFDSyxLQUFLLENBQUM7WUFFL0MsTUFBTSxJQUFJLENBQUNoRixXQUFXLENBQUMwRCxJQUFJLENBQUMsb0JBQzNCbEIsR0FBRzNCLEVBQUUsRUFDTGlFLGVBQ0F0QyxHQUFHM0IsRUFBRSxHQUFHLHFCQUNSaUUsZ0JBQWdCO1lBRWpCLE1BQU1uRSxPQUFPLE1BQU0sSUFBSSxDQUFDZ0QsT0FBTyxDQUFDbUIsZUFBZXRDLEdBQUczQixFQUFFLEVBQUU7Z0JBQ3JEeUIsa0JBQWtCK0IsUUFBUS9CLGdCQUFnQixJQUFJeUMsV0FBVztZQUMxRDtZQUVBLE9BQU9wRTtRQUNSLE9BQU87WUFDTixNQUFNaUQsZ0JBQWdCLElBQUksQ0FBQzVELFdBQVcsQ0FBQzZELFFBQVE7WUFDL0MsSUFBSVEsUUFBUS9CLGdCQUFnQixFQUFFO2dCQUM3QnNCLGNBQWNFLElBQUksQ0FBQyxvQkFBb0JkLEtBQUtDLEdBQUcsSUFBSVQsR0FBRzNCLEVBQUUsR0FBRztZQUM1RCxPQUFPO2dCQUNOK0MsY0FBY0UsSUFBSSxDQUFDLG9CQUFvQmQsS0FBS0MsR0FBRyxJQUFJVCxHQUFHM0IsRUFBRTtZQUN6RDtZQUNBK0MsY0FBY0csTUFBTSxDQUFDLG9CQUFvQixJQUFJO1lBQzdDLE1BQU1ILGNBQWNJLElBQUk7WUFDeEIsT0FBTztRQUNSO0lBQ0Q7SUFFQSxNQUNhaUIsd0JBQXdCZixJQUFZLEVBQUVnQixZQUEwQixFQUFFO1FBQzlFLE1BQU0sSUFBSSxDQUFDbEYsV0FBVyxDQUFDMEQsSUFBSSxDQUFDLENBQUMsc0JBQXNCLEVBQUV3QixjQUFjLEVBQUVoQixLQUFLckQsRUFBRTtJQUM3RTtJQUVBLE1BQ2FzRSxtQkFBbUJqQixJQUFZLEVBQUU7UUFDN0MsTUFBTSxJQUFJLENBQUNsRSxXQUFXLENBQUMwRCxJQUFJLENBQUMsb0JBQW9CUSxLQUFLckQsRUFBRSxFQUFFcUQsS0FBS3JELEVBQUUsR0FBRztJQUNwRTtJQUVBLE1BQ2F1RSxxQkFBcUI7UUFDakMsTUFBTSxJQUFJLENBQUNuRixzQkFBc0IsQ0FBQ29GLE1BQU0sQ0FBQztZQUN4Q3hFLElBQUkzQixTQUFTLElBQUksQ0FBQ29CLFNBQVMsQ0FBQ3lDLEdBQUcsQ0FBQ0MsS0FBS0MsR0FBRyxLQUFLLE9BQU8sS0FBSztZQUN6RHhCLFdBQVc7UUFDWjtJQUNEO0lBRUEsTUFDYTZELFVBQVVyRSxNQUEyQixFQUFFaUQsSUFBWSxFQUFFcUIsS0FBYyxFQUFFO1FBQ2pGLE1BQU01RSxPQUFPLE1BQU0sSUFBSSxDQUFDSCxHQUFHLENBQUNTO1FBQzVCLElBQUlOLFFBQVEsTUFBTSxNQUFNLElBQUlnQyxNQUFNO1FBQ2xDLElBQUloQyxLQUFLYyxTQUFTLEVBQUU7UUFFcEIsSUFBSStELGNBQWM7UUFFbEIsSUFBSTdFLEtBQUt1QyxPQUFPLEtBQUtnQixLQUFLckQsRUFBRSxFQUFFO1lBQzdCLE1BQU00RSxjQUFjO2dCQUNuQixHQUFHOUUsSUFBSTtnQkFDUFcsWUFBWWlFO1lBQ2I7WUFDQSxJQUFJLENBQUM3RSxTQUFTLENBQUMrRTtZQUVmLElBQUksQ0FBQ3JGLGtCQUFrQixDQUFDc0Ysd0JBQXdCLENBQUMvRSxLQUFLRSxFQUFFLEVBQUUscUJBQXFCO2dCQUM5RThFLE9BQU9KO2dCQUNQSyxPQUFPSCxZQUFZbEUsVUFBVTtZQUM5QjtZQUVBLElBQUlnRSxTQUFTRSxZQUFZbEUsVUFBVSxFQUFFaUUsY0FBYztRQUNwRCxPQUFPLElBQUk3RSxLQUFLd0MsT0FBTyxLQUFLZSxLQUFLckQsRUFBRSxFQUFFO1lBQ3BDLE1BQU00RSxjQUFjO2dCQUNuQixHQUFHOUUsSUFBSTtnQkFDUFksWUFBWWdFO1lBQ2I7WUFDQSxJQUFJLENBQUM3RSxTQUFTLENBQUMrRTtZQUVmLElBQUksQ0FBQ3JGLGtCQUFrQixDQUFDc0Ysd0JBQXdCLENBQUMvRSxLQUFLRSxFQUFFLEVBQUUscUJBQXFCO2dCQUM5RThFLE9BQU9GLFlBQVluRSxVQUFVO2dCQUM3QnNFLE9BQU9MO1lBQ1I7WUFFQSxJQUFJQSxTQUFTRSxZQUFZbkUsVUFBVSxFQUFFa0UsY0FBYztRQUNwRCxPQUFPO1lBQ047UUFDRDtRQUVBLElBQUlBLGFBQWE7WUFDaEIscUJBQXFCO1lBQ3JCSyxXQUFXO2dCQUNWLE1BQU1DLFlBQVksTUFBTSxJQUFJLENBQUN0RixHQUFHLENBQUNHLEtBQUtFLEVBQUU7Z0JBQ3hDLElBQUlpRixhQUFhLFFBQVFBLFVBQVVyRSxTQUFTLElBQUlxRSxVQUFVcEUsT0FBTyxFQUFFO2dCQUNuRSxJQUFJLENBQUNvRSxVQUFVeEUsVUFBVSxJQUFJLENBQUN3RSxVQUFVdkUsVUFBVSxFQUFFO2dCQUVwRCxJQUFJLENBQUN3RSxTQUFTLENBQUNEO1lBQ2hCLEdBQUc7UUFDSjtJQUNEO0lBRUEsTUFDY25DLFFBQVFxQyxRQUFzQixFQUFFQyxPQUFxQixFQUFFNUIsT0FBdUMsRUFBMEI7UUFDckksTUFBTTFELE9BQU8sTUFBTSxJQUFJLENBQUNWLHNCQUFzQixDQUFDaUcsU0FBUyxDQUFDO1lBQ3hEckYsSUFBSSxJQUFJLENBQUNQLFNBQVMsQ0FBQ3lDLEdBQUc7WUFDdEJHLFNBQVM4QztZQUNUN0MsU0FBUzhDO1lBQ1QzRSxZQUFZO1lBQ1pDLFlBQVk7WUFDWkUsV0FBVztZQUNYQyxTQUFTO1lBQ1RRLE1BQU0sRUFBRTtZQUNSQyxLQUFLbEQsUUFBUWtILElBQUksQ0FBQ0MsVUFBVSxDQUFDQyxJQUFJO1lBQ2pDakUsSUFBSTtZQUNKTixXQUFXO1lBQ1hRLGtCQUFrQitCLFFBQVEvQixnQkFBZ0I7UUFDM0MsR0FBRztZQUFFYyxXQUFXO2dCQUFDO2dCQUFTO2FBQVE7UUFBQztRQUNuQyxJQUFJLENBQUMxQyxTQUFTLENBQUNDO1FBRWYsTUFBTTJGLFNBQVMsTUFBTSxJQUFJLENBQUNqRyx3QkFBd0IsQ0FBQ2tHLFVBQVUsQ0FBQzVGO1FBQzlELElBQUksQ0FBQ1Asa0JBQWtCLENBQUM2RCxvQkFBb0IsQ0FBQytCLFVBQVUsV0FBVztZQUFFckYsTUFBTTJGO1FBQU87UUFFakYsT0FBTzNGO0lBQ1I7SUFFQSxNQUNjb0YsVUFBVXBGLElBQW1CLEVBQUU7UUFDNUMsSUFBSXlCO1FBQ0osSUFBSXpCLEtBQUt5QixFQUFFLEtBQUssVUFBVTtZQUN6QkEsS0FBS21DLEtBQUtFLE1BQU0sS0FBSyxNQUFNLElBQUk7UUFDaEMsT0FBTztZQUNOckMsS0FBS29FLFNBQVM3RixLQUFLeUIsRUFBRSxFQUFFO1FBQ3hCO1FBRUEsTUFBTXFFLFNBQVMsSUFBSXhILFFBQVF5SCxJQUFJLENBQUMvRixLQUFLd0IsR0FBRyxFQUFFO1lBQ3pDTCxXQUFXbkIsS0FBS21CLFNBQVM7WUFDekJDLGtCQUFrQnBCLEtBQUtvQixnQkFBZ0I7WUFDdkNDLGFBQWFyQixLQUFLcUIsV0FBVztRQUM5QjtRQUVBLE1BQU1LLFFBQVFvRSxPQUFPRSxTQUFTLEdBQUdDLFFBQVE7UUFFekMsTUFBTW5CLGNBQWMsTUFBTSxJQUFJLENBQUN4RixzQkFBc0IsQ0FBQzRHLGtCQUFrQixHQUFHQyxNQUFNLEdBQy9FQyxHQUFHLENBQUM7WUFDSixHQUFHLElBQUksQ0FBQzVGLFlBQVksQ0FBQ1IsS0FBSztZQUMxQlMsV0FBVyxJQUFJNEI7WUFDZnZCLFdBQVc7WUFDWEQsT0FBT1k7WUFDUEQsS0FBS3hCLEtBQUt3QixHQUFHO1lBQ2JFO1FBQ0QsR0FDQ1MsS0FBSyxDQUFDLFlBQVk7WUFBRWpDLElBQUlGLEtBQUtFLEVBQUU7UUFBQyxHQUNoQ21HLFNBQVMsQ0FBQyxLQUNWQyxPQUFPLEdBQ1BDLElBQUksQ0FBQyxDQUFDQyxXQUFhQSxTQUFTQyxHQUFHLENBQUMsRUFBRTtRQUNwQyx5QkFBeUI7UUFDekIzQixZQUFZRSxLQUFLLEdBQUdoRixLQUFLZ0YsS0FBSztRQUM5QkYsWUFBWUcsS0FBSyxHQUFHakYsS0FBS2lGLEtBQUs7UUFDOUIsSUFBSSxDQUFDbEYsU0FBUyxDQUFDK0U7UUFFZixrREFBa0Q7UUFDbEQsSUFBSWdCLE9BQU8vRSxPQUFPLEVBQUU7WUFDbkIsSUFBSUM7WUFDSixJQUFJOEUsT0FBT1ksTUFBTSxLQUFLLE1BQU07Z0JBQzNCMUYsV0FBV1MsT0FBTyxJQUFJcUQsWUFBWXZDLE9BQU8sR0FBR3VDLFlBQVl0QyxPQUFPO1lBQ2hFLE9BQU8sSUFBSXNELE9BQU9ZLE1BQU0sS0FBSyxPQUFPO2dCQUNuQzFGLFdBQVdTLE9BQU8sSUFBSXFELFlBQVl0QyxPQUFPLEdBQUdzQyxZQUFZdkMsT0FBTztZQUNoRSxPQUFPO2dCQUNOdkIsV0FBVztZQUNaO1lBRUEsTUFBTSxJQUFJLENBQUMyRixPQUFPLENBQUM3QixhQUFhOUQsVUFBVTtZQUUxQztRQUNEO1FBQ0EsWUFBWTtRQUVaLElBQUksQ0FBQzNCLFdBQVcsQ0FBQ1ksS0FBSyxDQUFDLENBQUMsdUJBQXVCLEVBQUVELEtBQUtFLEVBQUUsQ0FBQyxFQUFFLENBQUMsRUFBRTRFLFlBQVl4RCxvQkFBb0IsRUFBRTtRQUVoRyxJQUFJLENBQUM3QixrQkFBa0IsQ0FBQ3NGLHdCQUF3QixDQUFDL0UsS0FBS0UsRUFBRSxFQUFFLFdBQVc7WUFDcEVGLE1BQU0sTUFBTSxJQUFJLENBQUNOLHdCQUF3QixDQUFDa0csVUFBVSxDQUFDZDtRQUN0RDtJQUNEO0lBRUEsTUFDYzZCLFFBQVEzRyxJQUFtQixFQUFFZ0IsUUFBNkIsRUFBRTRGLE1BQXNDLEVBQUU7UUFDakgsTUFBTTlCLGNBQWMsTUFBTSxJQUFJLENBQUN4RixzQkFBc0IsQ0FBQzRHLGtCQUFrQixHQUFHQyxNQUFNLEdBQy9FQyxHQUFHLENBQUM7WUFDSixHQUFHLElBQUksQ0FBQzVGLFlBQVksQ0FBQ1IsS0FBSztZQUMxQmUsU0FBUztZQUNUTCxTQUFTLElBQUkyQjtZQUNickIsVUFBVUE7WUFDVkMsbUJBQW1CMkYsV0FBVyxjQUFlNUYsYUFBYWhCLEtBQUt1QyxPQUFPLEdBQUd2QyxLQUFLd0MsT0FBTyxHQUFHeEMsS0FBS3VDLE9BQU8sR0FBSTtZQUN4R3JCLGVBQWUwRixXQUFXLFlBQWE1RixhQUFhaEIsS0FBS3VDLE9BQU8sR0FBR3ZDLEtBQUt3QyxPQUFPLEdBQUd4QyxLQUFLdUMsT0FBTyxHQUFJO1FBQ25HLEdBQ0NKLEtBQUssQ0FBQyxZQUFZO1lBQUVqQyxJQUFJRixLQUFLRSxFQUFFO1FBQUMsR0FDaENtRyxTQUFTLENBQUMsS0FDVkMsT0FBTyxHQUNQQyxJQUFJLENBQUMsQ0FBQ0MsV0FBYUEsU0FBU0MsR0FBRyxDQUFDLEVBQUU7UUFDcEMseUJBQXlCO1FBQ3pCM0IsWUFBWUUsS0FBSyxHQUFHaEYsS0FBS2dGLEtBQUs7UUFDOUJGLFlBQVlHLEtBQUssR0FBR2pGLEtBQUtpRixLQUFLO1FBQzlCLElBQUksQ0FBQ2xGLFNBQVMsQ0FBQytFO1FBRWYsSUFBSSxDQUFDckYsa0JBQWtCLENBQUNzRix3QkFBd0IsQ0FBQy9FLEtBQUtFLEVBQUUsRUFBRSxTQUFTO1lBQ2xFYyxVQUFVQTtZQUNWaEIsTUFBTSxNQUFNLElBQUksQ0FBQ04sd0JBQXdCLENBQUNrRyxVQUFVLENBQUNkO1FBQ3REO0lBQ0Q7SUFFQSxNQUNhK0IsZUFBZXRELElBQVksRUFBMkI7UUFDbEUsTUFBTVgsY0FBYyxNQUFNLElBQUksQ0FBQ3ZELFdBQVcsQ0FBQ3dELE1BQU0sQ0FDaEQsQ0FBQyxzQkFBc0IsRUFBRVUsS0FBS3JELEVBQUUsRUFBRSxFQUNsQ21DLEtBQUtDLEdBQUcsS0FBS3JELHVCQUNiLFFBQ0E7UUFDRCxPQUFPMkQ7SUFDUjtJQUdPa0Usd0JBQXdCQyxHQUFZLEVBQTJDO1FBQ3JGLElBQUksT0FBT0EsUUFBUSxVQUFVLE9BQU87UUFDcEMsT0FBTyxBQUFDMUksa0JBQStCeUUsUUFBUSxDQUFDaUU7SUFDakQ7SUFHT0MsMEJBQXNFRCxHQUFNLEVBQUVFLEtBQWMsRUFBNkI7UUFDL0gsT0FBUUY7WUFDUCxLQUFLO2dCQUNKLE9BQU9HLE1BQU1DLE9BQU8sQ0FBQ0YsVUFBVUEsTUFBTUcsS0FBSyxDQUFDQyxDQUFBQSxNQUFPLE9BQU9BLFFBQVE7WUFDbEUsS0FBSztnQkFDSixPQUFPLE9BQU9KLFVBQVUsWUFBWTtvQkFBQztvQkFBVTtvQkFBSztpQkFBSSxDQUFDbkUsUUFBUSxDQUFDbUU7WUFDbkUsS0FBSztnQkFDSixPQUFPLE9BQU9BLFVBQVU7WUFDekIsS0FBSztnQkFDSixPQUFPLE9BQU9BLFVBQVU7WUFDekIsS0FBSztnQkFDSixPQUFPLE9BQU9BLFVBQVU7WUFDekIsS0FBSztnQkFDSixPQUFPLE9BQU9BLFVBQVUsWUFBWUEsU0FBUztZQUM5QztnQkFDQyxPQUFPO1FBQ1Q7SUFDRDtJQUVBLE1BQ2FLLGVBQTJEaEgsTUFBMkIsRUFBRWlELElBQVksRUFBRXdELEdBQU0sRUFBRUUsS0FBdUIsRUFBRTtRQUNuSixNQUFNakgsT0FBTyxNQUFNLElBQUksQ0FBQ0gsR0FBRyxDQUFDUztRQUM1QixJQUFJTixRQUFRLE1BQU0sTUFBTSxJQUFJZ0MsTUFBTTtRQUNsQyxJQUFJaEMsS0FBS2MsU0FBUyxFQUFFO1FBQ3BCLElBQUksQUFBQ2QsS0FBS3VDLE9BQU8sS0FBS2dCLEtBQUtyRCxFQUFFLElBQU1GLEtBQUt3QyxPQUFPLEtBQUtlLEtBQUtyRCxFQUFFLEVBQUc7UUFDOUQsSUFBSSxBQUFDRixLQUFLdUMsT0FBTyxLQUFLZ0IsS0FBS3JELEVBQUUsSUFBS0YsS0FBS1csVUFBVSxFQUFFO1FBQ25ELElBQUksQUFBQ1gsS0FBS3dDLE9BQU8sS0FBS2UsS0FBS3JELEVBQUUsSUFBS0YsS0FBS1ksVUFBVSxFQUFFO1FBRW5ELE1BQU1rRSxjQUFjO1lBQ25CLEdBQUc5RSxJQUFJO1lBQ1AsQ0FBQytHLElBQUksRUFBRUU7UUFDUjtRQUNBLElBQUksQ0FBQ2xILFNBQVMsQ0FBQytFO1FBRWYsSUFBSSxDQUFDckYsa0JBQWtCLENBQUNzRix3QkFBd0IsQ0FBQy9FLEtBQUtFLEVBQUUsRUFBRSxrQkFBa0I7WUFDM0VxSCxRQUFRaEUsS0FBS3JELEVBQUU7WUFDZjZHLEtBQUtBO1lBQ0xFLE9BQU9BO1FBQ1I7SUFDRDtJQUVBLE1BQ2FPLGVBQWVsSCxNQUEyQixFQUFFaUQsSUFBWSxFQUFFa0UsR0FBVyxFQUFFdkgsRUFBa0IsRUFBRTtRQUN2RyxNQUFNRixPQUFPLE1BQU0sSUFBSSxDQUFDSCxHQUFHLENBQUNTO1FBQzVCLElBQUlOLFFBQVEsTUFBTSxNQUFNLElBQUlnQyxNQUFNO1FBQ2xDLElBQUksQ0FBQ2hDLEtBQUtjLFNBQVMsRUFBRTtRQUNyQixJQUFJZCxLQUFLZSxPQUFPLEVBQUU7UUFDbEIsSUFBSSxBQUFDZixLQUFLdUMsT0FBTyxLQUFLZ0IsS0FBS3JELEVBQUUsSUFBTUYsS0FBS3dDLE9BQU8sS0FBS2UsS0FBS3JELEVBQUUsRUFBRztRQUU5RCxNQUFNd0gsVUFDTCxBQUFFMUgsS0FBS3VDLE9BQU8sS0FBS2dCLEtBQUtyRCxFQUFFLElBQUtGLEtBQUthLEtBQUssS0FBSyxLQUFPLEFBQUNiLEtBQUt3QyxPQUFPLEtBQUtlLEtBQUtyRCxFQUFFLElBQUtGLEtBQUthLEtBQUssS0FBSyxJQUMvRixPQUNBO1FBRUosTUFBTWlGLFNBQVN4SCxRQUFRcUosVUFBVSxDQUFDQyxXQUFXLENBQUM7WUFDN0NwRyxLQUFLeEIsS0FBS3dCLEdBQUc7WUFDYkwsV0FBV25CLEtBQUttQixTQUFTO1lBQ3pCQyxrQkFBa0JwQixLQUFLb0IsZ0JBQWdCO1lBQ3ZDQyxhQUFhckIsS0FBS3FCLFdBQVc7WUFDN0JFLE1BQU12QixLQUFLdUIsSUFBSTtRQUNoQjtRQUVBLElBQUl1RSxPQUFPK0IsSUFBSSxLQUFLSCxTQUFTO1FBQzdCLElBQUksQ0FBQzVCLE9BQU9nQyxNQUFNLENBQUNKLFNBQVNELE1BQU07UUFFbEMzQixPQUFPaUMsUUFBUSxDQUFDTjtRQUVoQixNQUFNbEcsT0FBT2pELFFBQVFxSixVQUFVLENBQUNLLGVBQWUsQ0FBQ2hJLEtBQUt1QixJQUFJO1FBRXpELE1BQU0wRyxNQUFNO1lBQ1hDLE1BQU03RixLQUFLQyxHQUFHO1lBQ2Q2RixRQUFRVDtZQUNSVSxXQUFXO1lBQ1hYO1FBQ0Q7UUFFQWxHLEtBQUs4RyxJQUFJLENBQUNKO1FBRVYsTUFBTUssZ0JBQWdCaEssUUFBUXFKLFVBQVUsQ0FBQ1csYUFBYSxDQUFDL0c7UUFFdkQsTUFBTUcsUUFBUW9FLE9BQU9FLFNBQVMsR0FBR0MsUUFBUTtRQUV6QyxNQUFNbkIsY0FBYztZQUNuQixHQUFHOUUsSUFBSTtZQUNQMEI7WUFDQUgsTUFBTStHO1FBQ1A7UUFDQSxJQUFJLENBQUN2SSxTQUFTLENBQUMrRTtRQUVmLElBQUksQ0FBQ3JGLGtCQUFrQixDQUFDc0Ysd0JBQXdCLENBQUMvRSxLQUFLRSxFQUFFLEVBQUUsT0FBTztZQUNoRSxHQUFHK0gsR0FBRztZQUNOL0gsSUFBSUEsTUFBTTtRQUNYO1FBRUEsSUFBSTRGLE9BQU8vRSxPQUFPLEVBQUU7WUFDbkIsSUFBSUM7WUFDSixJQUFJOEUsT0FBT1ksTUFBTSxLQUFLLE1BQU07Z0JBQzNCMUYsV0FBV2hCLEtBQUthLEtBQUssS0FBSyxJQUFJYixLQUFLdUMsT0FBTyxHQUFHdkMsS0FBS3dDLE9BQU87WUFDMUQsT0FBTyxJQUFJc0QsT0FBT1ksTUFBTSxLQUFLLE9BQU87Z0JBQ25DMUYsV0FBV2hCLEtBQUthLEtBQUssS0FBSyxJQUFJYixLQUFLd0MsT0FBTyxHQUFHeEMsS0FBS3VDLE9BQU87WUFDMUQsT0FBTztnQkFDTnZCLFdBQVc7WUFDWjtZQUVBLE1BQU0sSUFBSSxDQUFDMkYsT0FBTyxDQUFDN0IsYUFBYTlELFVBQVU7UUFDM0MsT0FBTztZQUNOLElBQUksQ0FBQzNCLFdBQVcsQ0FBQ1ksS0FBSyxDQUFDLENBQUMsdUJBQXVCLEVBQUVELEtBQUtFLEVBQUUsQ0FBQyxDQUFDLEVBQUU0RixPQUFPK0IsSUFBSSxHQUFHLE1BQU0sS0FBSyxFQUFFL0MsWUFBWXhELG9CQUFvQixFQUFFO1FBQzFIO0lBQ0Q7SUFFQSxNQUNhaUgsVUFBVWpJLE1BQTJCLEVBQUVpRCxJQUFZLEVBQUU7UUFDakUsTUFBTXZELE9BQU8sTUFBTSxJQUFJLENBQUNILEdBQUcsQ0FBQ1M7UUFDNUIsSUFBSU4sUUFBUSxNQUFNLE1BQU0sSUFBSWdDLE1BQU07UUFDbEMsSUFBSWhDLEtBQUtlLE9BQU8sRUFBRTtRQUNsQixJQUFJLEFBQUNmLEtBQUt1QyxPQUFPLEtBQUtnQixLQUFLckQsRUFBRSxJQUFNRixLQUFLd0MsT0FBTyxLQUFLZSxLQUFLckQsRUFBRSxFQUFHO1FBRTlELE1BQU1jLFdBQVdoQixLQUFLdUMsT0FBTyxLQUFLZ0IsS0FBS3JELEVBQUUsR0FBR0YsS0FBS3dDLE9BQU8sR0FBR3hDLEtBQUt1QyxPQUFPO1FBRXZFLE1BQU0sSUFBSSxDQUFDb0UsT0FBTyxDQUFDM0csTUFBTWdCLFVBQVU7SUFDcEM7SUFFQSxNQUNhd0gsYUFBYWxJLE1BQTJCLEVBQUU7UUFDdEQsTUFBTU4sT0FBTyxNQUFNLElBQUksQ0FBQ0gsR0FBRyxDQUFDUztRQUM1QixJQUFJTixRQUFRLE1BQU0sTUFBTSxJQUFJZ0MsTUFBTTtRQUNsQyxJQUFJaEMsS0FBS2UsT0FBTyxFQUFFO1FBRWxCLE1BQU0rRSxTQUFTeEgsUUFBUXFKLFVBQVUsQ0FBQ0MsV0FBVyxDQUFDO1lBQzdDcEcsS0FBS3hCLEtBQUt3QixHQUFHO1lBQ2JMLFdBQVduQixLQUFLbUIsU0FBUztZQUN6QkMsa0JBQWtCcEIsS0FBS29CLGdCQUFnQjtZQUN2Q0MsYUFBYXJCLEtBQUtxQixXQUFXO1lBQzdCRSxNQUFNdkIsS0FBS3VCLElBQUk7UUFDaEI7UUFFQSxJQUFJdUUsT0FBTytCLElBQUksSUFBSSxNQUFNO1FBRXpCLE1BQU1ZLFFBQVEsTUFBTSxJQUFJLENBQUNwSixXQUFXLENBQUNxSixNQUFNLENBQUMsQ0FBQyx1QkFBdUIsRUFBRTFJLEtBQUtFLEVBQUUsQ0FBQyxDQUFDLEVBQUU0RixPQUFPK0IsSUFBSSxHQUFHLE1BQU0sS0FBSztRQUUxRyxJQUFJWSxVQUFVLEdBQUc7WUFDaEIsTUFBTXpILFdBQVc4RSxPQUFPK0IsSUFBSSxHQUFJN0gsS0FBS2EsS0FBSyxLQUFLLElBQUliLEtBQUt3QyxPQUFPLEdBQUd4QyxLQUFLdUMsT0FBTyxHQUFLdkMsS0FBS2EsS0FBSyxLQUFLLElBQUliLEtBQUt1QyxPQUFPLEdBQUd2QyxLQUFLd0MsT0FBTztZQUVqSSxNQUFNLElBQUksQ0FBQ21FLE9BQU8sQ0FBQzNHLE1BQU1nQixVQUFVO1FBQ3BDO0lBQ0Q7SUFFQSxNQUNhMkgsV0FBV3JJLE1BQTJCLEVBQUVpRCxJQUFZLEVBQUU7UUFDbEUsTUFBTXZELE9BQU8sTUFBTSxJQUFJLENBQUNILEdBQUcsQ0FBQ1M7UUFDNUIsSUFBSU4sUUFBUSxNQUFNLE1BQU0sSUFBSWdDLE1BQU07UUFDbEMsSUFBSWhDLEtBQUtjLFNBQVMsRUFBRTtRQUNwQixJQUFJLEFBQUNkLEtBQUt1QyxPQUFPLEtBQUtnQixLQUFLckQsRUFBRSxJQUFNRixLQUFLd0MsT0FBTyxLQUFLZSxLQUFLckQsRUFBRSxFQUFHO1FBRTlELE1BQU0sSUFBSSxDQUFDWixzQkFBc0IsQ0FBQ29GLE1BQU0sQ0FBQzFFLEtBQUtFLEVBQUU7UUFDaEQsSUFBSSxDQUFDRyxlQUFlLENBQUNMLEtBQUtFLEVBQUU7UUFFNUIsSUFBSSxDQUFDVCxrQkFBa0IsQ0FBQ3NGLHdCQUF3QixDQUFDL0UsS0FBS0UsRUFBRSxFQUFFLFlBQVk7WUFDckVxSCxRQUFRaEUsS0FBS3JELEVBQUU7UUFDaEI7SUFDRDtJQUVBLE1BQ2FMLElBQUlLLEVBQXVCLEVBQWlDO1FBQ3hFLE1BQU0wSSxTQUFTLE1BQU0sSUFBSSxDQUFDdkosV0FBVyxDQUFDUSxHQUFHLENBQUMsQ0FBQyxtQkFBbUIsRUFBRUssSUFBSTtRQUNwRSxJQUFJMEksVUFBVSxNQUFNO1lBQ25CLHdDQUF3QztZQUN4QyxNQUFNQyxTQUFTMUksS0FBSzJJLEtBQUssQ0FBQ0Y7WUFDMUIsT0FBTztnQkFDTixHQUFHQyxNQUFNO2dCQUNUcEksV0FBV29JLE9BQU9wSSxTQUFTLElBQUksT0FBTyxJQUFJNEIsS0FBS3dHLE9BQU9wSSxTQUFTLElBQUk7Z0JBQ25FQyxTQUFTbUksT0FBT25JLE9BQU8sSUFBSSxPQUFPLElBQUkyQixLQUFLd0csT0FBT25JLE9BQU8sSUFBSTtnQkFDN0RzRSxPQUFPNkQsT0FBTzdELEtBQUssSUFBSSxPQUFPO29CQUM3QixHQUFHNkQsT0FBTzdELEtBQUs7b0JBQ2YrRCxRQUFRO29CQUNSQyxRQUFRO29CQUNSQyxXQUFXSixPQUFPN0QsS0FBSyxDQUFDaUUsU0FBUyxJQUFJLE9BQU8sSUFBSTVHLEtBQUt3RyxPQUFPN0QsS0FBSyxDQUFDaUUsU0FBUyxJQUFJO29CQUMvRUMsZ0JBQWdCTCxPQUFPN0QsS0FBSyxDQUFDa0UsY0FBYyxJQUFJLE9BQU8sSUFBSTdHLEtBQUt3RyxPQUFPN0QsS0FBSyxDQUFDa0UsY0FBYyxJQUFJO29CQUM5RkMsZUFBZU4sT0FBTzdELEtBQUssQ0FBQ21FLGFBQWEsSUFBSSxPQUFPLElBQUk5RyxLQUFLd0csT0FBTzdELEtBQUssQ0FBQ21FLGFBQWEsSUFBSTtvQkFDM0ZDLFNBQVNQLE9BQU83RCxLQUFLLENBQUNvRSxPQUFPLElBQUksT0FBTyxJQUFJL0csS0FBS3dHLE9BQU83RCxLQUFLLENBQUNvRSxPQUFPLElBQUk7Z0JBQzFFLElBQUk7Z0JBQ0puRSxPQUFPNEQsT0FBTzVELEtBQUssSUFBSSxPQUFPO29CQUM3QixHQUFHNEQsT0FBTzVELEtBQUs7b0JBQ2Y4RCxRQUFRO29CQUNSQyxRQUFRO29CQUNSQyxXQUFXSixPQUFPNUQsS0FBSyxDQUFDZ0UsU0FBUyxJQUFJLE9BQU8sSUFBSTVHLEtBQUt3RyxPQUFPNUQsS0FBSyxDQUFDZ0UsU0FBUyxJQUFJO29CQUMvRUMsZ0JBQWdCTCxPQUFPNUQsS0FBSyxDQUFDaUUsY0FBYyxJQUFJLE9BQU8sSUFBSTdHLEtBQUt3RyxPQUFPNUQsS0FBSyxDQUFDaUUsY0FBYyxJQUFJO29CQUM5RkMsZUFBZU4sT0FBTzVELEtBQUssQ0FBQ2tFLGFBQWEsSUFBSSxPQUFPLElBQUk5RyxLQUFLd0csT0FBTzVELEtBQUssQ0FBQ2tFLGFBQWEsSUFBSTtvQkFDM0ZDLFNBQVNQLE9BQU81RCxLQUFLLENBQUNtRSxPQUFPLElBQUksT0FBTyxJQUFJL0csS0FBS3dHLE9BQU81RCxLQUFLLENBQUNtRSxPQUFPLElBQUk7Z0JBQzFFLElBQUk7WUFDTDtRQUNELE9BQU87WUFDTixNQUFNcEosT0FBTyxNQUFNLElBQUksQ0FBQ1Ysc0JBQXNCLENBQUMrSixPQUFPLENBQUM7Z0JBQ3REbEgsT0FBTztvQkFBRWpDO2dCQUFHO2dCQUNadUMsV0FBVztvQkFBQztvQkFBUztpQkFBUTtZQUM5QjtZQUNBLElBQUl6QyxRQUFRLE1BQU0sT0FBTztZQUV6QixJQUFJLENBQUNELFNBQVMsQ0FBQ0M7WUFFZixPQUFPQTtRQUNSO0lBQ0Q7SUFFQSxNQUNhc0osU0FBU2hKLE1BQTJCLEVBQUVvQixLQUFzQixFQUFFO1FBQzFFLE1BQU0xQixPQUFPLE1BQU0sSUFBSSxDQUFDSCxHQUFHLENBQUNTO1FBQzVCLElBQUlOLFFBQVEsTUFBTSxNQUFNLElBQUlnQyxNQUFNO1FBRWxDLElBQUlOLE1BQU11RSxRQUFRLE9BQU9qRyxLQUFLMEIsS0FBSyxFQUFFO1lBQ3BDLE9BQU8xQjtRQUNSLE9BQU87WUFDTixPQUFPO1FBQ1I7SUFDRDtJQUdPdUosVUFBZ0IsQ0FDdkI7SUFHT0Msc0JBQXNCQyxNQUEyQixFQUFRO1FBQy9ELElBQUksQ0FBQ0YsT0FBTztJQUNiO0FBQ0Q7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OzJDQVBtQjs7Ozs7Ozs7MkNBSXlDOzs7OzJCQWpsQi9DRzsyQkFHQXBLOzs7O3FEQUZnQix1Q0FBQSJ9