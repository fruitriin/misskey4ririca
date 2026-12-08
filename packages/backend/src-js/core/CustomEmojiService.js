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
import { In, IsNull } from "typeorm";
import { EmojiEntityService } from "./entities/EmojiEntityService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { IdService } from "./IdService.js";
import { ModerationLogService } from "./ModerationLogService.js";
import { UtilityService } from "./UtilityService.js";
import { bindThis } from "../decorators.js";
import { DI } from "../di-symbols.js";
import { MemoryKVCache, RedisSingleCache } from "../misc/cache.js";
import { sqlLikeEscape } from "../misc/sql-like-escape.js";
const parseEmojiStrRegexp = /^([-\w]+)(?:@([\w.-]+))?$/;
export const fetchEmojisHostTypes = [
    'local',
    'remote',
    'all'
];
export const fetchEmojisSortKeys = [
    '+id',
    '-id',
    '+updatedAt',
    '-updatedAt',
    '+name',
    '-name',
    '+host',
    '-host',
    '+uri',
    '-uri',
    '+publicUrl',
    '-publicUrl',
    '+type',
    '-type',
    '+aliases',
    '-aliases',
    '+category',
    '-category',
    '+license',
    '-license',
    '+isSensitive',
    '-isSensitive',
    '+localOnly',
    '-localOnly',
    '+roleIdsThatCanBeUsedThisEmojiAsReaction',
    '-roleIdsThatCanBeUsedThisEmojiAsReaction'
];
export class CustomEmojiService {
    redisClient;
    emojisRepository;
    utilityService;
    idService;
    emojiEntityService;
    moderationLogService;
    globalEventService;
    emojisCache;
    localEmojisCache;
    constructor(redisClient, emojisRepository, utilityService, idService, emojiEntityService, moderationLogService, globalEventService){
        this.redisClient = redisClient;
        this.emojisRepository = emojisRepository;
        this.utilityService = utilityService;
        this.idService = idService;
        this.emojiEntityService = emojiEntityService;
        this.moderationLogService = moderationLogService;
        this.globalEventService = globalEventService;
        this.emojisCache = new MemoryKVCache(1000 * 60 * 60 * 12); // 12h
        this.localEmojisCache = new RedisSingleCache(this.redisClient, 'localEmojis', {
            lifetime: 1000 * 60 * 30,
            memoryCacheLifetime: 1000 * 60 * 3,
            fetcher: ()=>this.emojisRepository.find({
                    where: {
                        host: IsNull()
                    }
                }).then((emojis)=>new Map(emojis.map((emoji)=>[
                            emoji.name,
                            emoji
                        ]))),
            toRedisConverter: (value)=>JSON.stringify(Array.from(value.values())),
            fromRedisConverter: (value)=>{
                return new Map(JSON.parse(value).map((x)=>[
                        x.name,
                        {
                            ...x,
                            updatedAt: x.updatedAt ? new Date(x.updatedAt) : null
                        }
                    ]));
            }
        });
    }
    async add(data, moderator) {
        const emoji = await this.emojisRepository.insertOne({
            id: this.idService.gen(),
            updatedAt: new Date(),
            name: data.name,
            category: data.category,
            host: data.host,
            aliases: data.aliases,
            originalUrl: data.originalUrl,
            publicUrl: data.publicUrl,
            type: data.fileType,
            license: data.license,
            isSensitive: data.isSensitive,
            localOnly: data.localOnly,
            roleIdsThatCanBeUsedThisEmojiAsReaction: data.roleIdsThatCanBeUsedThisEmojiAsReaction
        });
        if (data.host == null) {
            this.localEmojisCache.refresh();
            this.globalEventService.publishBroadcastStream('emojiAdded', {
                emoji: await this.emojiEntityService.packDetailed(emoji.id)
            });
            if (moderator) {
                this.moderationLogService.log(moderator, 'addCustomEmoji', {
                    emojiId: emoji.id,
                    emoji: emoji
                });
            }
        }
        return emoji;
    }
    async update(data, moderator) {
        const emoji = data.id ? await this.getEmojiById(data.id) : await this.getEmojiByName(data.name);
        if (emoji === null) return 'NO_SUCH_EMOJI';
        const id = emoji.id;
        // IDと絵文字名が両方指定されている場合は絵文字名の変更を行うため重複チェックが必要
        const doNameUpdate = data.id && data.name && data.name !== emoji.name;
        if (doNameUpdate) {
            const isDuplicate = await this.checkDuplicate(data.name);
            if (isDuplicate) return 'SAME_NAME_EMOJI_EXISTS';
        }
        await this.emojisRepository.update(emoji.id, {
            updatedAt: new Date(),
            name: data.name,
            category: data.category,
            aliases: data.aliases,
            license: data.license,
            isSensitive: data.isSensitive,
            localOnly: data.localOnly,
            originalUrl: data.originalUrl,
            publicUrl: data.publicUrl,
            type: data.fileType,
            roleIdsThatCanBeUsedThisEmojiAsReaction: data.roleIdsThatCanBeUsedThisEmojiAsReaction ?? undefined
        });
        this.localEmojisCache.refresh();
        const packed = await this.emojiEntityService.packDetailed(emoji.id);
        if (!doNameUpdate) {
            this.globalEventService.publishBroadcastStream('emojiUpdated', {
                emojis: [
                    packed
                ]
            });
        } else {
            this.globalEventService.publishBroadcastStream('emojiDeleted', {
                emojis: [
                    await this.emojiEntityService.packDetailed(emoji)
                ]
            });
            this.globalEventService.publishBroadcastStream('emojiAdded', {
                emoji: packed
            });
        }
        if (moderator) {
            const updated = await this.emojisRepository.findOneByOrFail({
                id: id
            });
            this.moderationLogService.log(moderator, 'updateCustomEmoji', {
                emojiId: emoji.id,
                before: emoji,
                after: updated
            });
        }
        return null;
    }
    async addAliasesBulk(ids, aliases) {
        const emojis = await this.emojisRepository.findBy({
            id: In(ids)
        });
        for (const emoji of emojis){
            await this.emojisRepository.update(emoji.id, {
                updatedAt: new Date(),
                aliases: [
                    ...new Set(emoji.aliases.concat(aliases))
                ]
            });
        }
        this.localEmojisCache.refresh();
        this.globalEventService.publishBroadcastStream('emojiUpdated', {
            emojis: await this.emojiEntityService.packDetailedMany(ids)
        });
    }
    async setAliasesBulk(ids, aliases) {
        await this.emojisRepository.update({
            id: In(ids)
        }, {
            updatedAt: new Date(),
            aliases: aliases
        });
        this.localEmojisCache.refresh();
        this.globalEventService.publishBroadcastStream('emojiUpdated', {
            emojis: await this.emojiEntityService.packDetailedMany(ids)
        });
    }
    async removeAliasesBulk(ids, aliases) {
        const emojis = await this.emojisRepository.findBy({
            id: In(ids)
        });
        for (const emoji of emojis){
            await this.emojisRepository.update(emoji.id, {
                updatedAt: new Date(),
                aliases: emoji.aliases.filter((x)=>!aliases.includes(x))
            });
        }
        this.localEmojisCache.refresh();
        this.globalEventService.publishBroadcastStream('emojiUpdated', {
            emojis: await this.emojiEntityService.packDetailedMany(ids)
        });
    }
    async setCategoryBulk(ids, category) {
        await this.emojisRepository.update({
            id: In(ids)
        }, {
            updatedAt: new Date(),
            category: category
        });
        this.localEmojisCache.refresh();
        this.globalEventService.publishBroadcastStream('emojiUpdated', {
            emojis: await this.emojiEntityService.packDetailedMany(ids)
        });
    }
    async setLicenseBulk(ids, license) {
        await this.emojisRepository.update({
            id: In(ids)
        }, {
            updatedAt: new Date(),
            license: license
        });
        this.localEmojisCache.refresh();
        this.globalEventService.publishBroadcastStream('emojiUpdated', {
            emojis: await this.emojiEntityService.packDetailedMany(ids)
        });
    }
    async delete(id, moderator) {
        const emoji = await this.emojisRepository.findOneByOrFail({
            id: id
        });
        await this.emojisRepository.delete(emoji.id);
        this.localEmojisCache.refresh();
        this.globalEventService.publishBroadcastStream('emojiDeleted', {
            emojis: [
                await this.emojiEntityService.packDetailed(emoji)
            ]
        });
        if (moderator) {
            this.moderationLogService.log(moderator, 'deleteCustomEmoji', {
                emojiId: emoji.id,
                emoji: emoji
            });
        }
    }
    async deleteBulk(ids, moderator) {
        const emojis = await this.emojisRepository.findBy({
            id: In(ids)
        });
        for (const emoji of emojis){
            await this.emojisRepository.delete(emoji.id);
            if (moderator) {
                this.moderationLogService.log(moderator, 'deleteCustomEmoji', {
                    emojiId: emoji.id,
                    emoji: emoji
                });
            }
        }
        this.localEmojisCache.refresh();
        this.globalEventService.publishBroadcastStream('emojiDeleted', {
            emojis: await this.emojiEntityService.packDetailedMany(emojis)
        });
    }
    normalizeHost(src, noteUserHost) {
        // クエリに使うホスト
        let host = src === '.' ? null // .はローカルホスト (ここがマッチするのはリアクションのみ)
         : src === undefined ? noteUserHost // ノートなどでホスト省略表記の場合はローカルホスト (ここがリアクションにマッチすることはない)
         : this.utilityService.isSelfHost(src) ? null // 自ホスト指定
         : src || noteUserHost; // 指定されたホスト || ノートなどの所有者のホスト (こっちがリアクションにマッチすることはない)
        host = this.utilityService.toPunyNullable(host);
        return host;
    }
    parseEmojiStr(emojiName, noteUserHost) {
        const match = emojiName.match(parseEmojiStrRegexp);
        if (!match) return {
            name: null,
            host: null
        };
        const name = match[1];
        // ホスト正規化
        const host = this.utilityService.toPunyNullable(this.normalizeHost(match[2], noteUserHost));
        return {
            name,
            host
        };
    }
    /**
	 * 添付用(リモート)カスタム絵文字URLを解決する
	 * @param emojiName ノートやユーザープロフィールに添付された、またはリアクションのカスタム絵文字名 (:は含めない, リアクションでローカルホストの場合は@.を付ける (これはdecodeReactionで可能))
	 * @param noteUserHost ノートやユーザープロフィールの所有者のホスト
	 * @returns URL, nullは未マッチを意味する
	 */ async populateEmoji(emojiName, noteUserHost) {
        const { name, host } = this.parseEmojiStr(emojiName, noteUserHost);
        if (name == null) return null;
        if (host == null) return null;
        const queryOrNull = async ()=>await this.emojisRepository.findOneBy({
                name,
                host
            }) ?? null;
        const emoji = await this.emojisCache.fetch(`${name} ${host}`, queryOrNull);
        if (emoji == null) return null;
        return emoji.publicUrl || emoji.originalUrl; // || emoji.originalUrl してるのは後方互換性のため（publicUrlはstringなので??はだめ）
    }
    /**
	 * 複数の添付用(リモート)カスタム絵文字URLを解決する (キャシュ付き, 存在しないものは結果から除外される)
	 */ async populateEmojis(emojiNames, noteUserHost) {
        const emojis = await Promise.all(emojiNames.map((x)=>this.populateEmoji(x, noteUserHost)));
        const res = {};
        for(let i = 0; i < emojiNames.length; i++){
            const resolvedEmoji = emojis[i];
            if (resolvedEmoji != null) {
                res[emojiNames[i]] = resolvedEmoji;
            }
        }
        return res;
    }
    /**
	 * 与えられた絵文字のリストをデータベースから取得し、キャッシュに追加します
	 */ async prefetchEmojis(emojis) {
        const notCachedEmojis = emojis.filter((emoji)=>this.emojisCache.get(`${emoji.name} ${emoji.host}`) == null);
        const emojisQuery = [];
        const hosts = new Set(notCachedEmojis.map((e)=>e.host));
        for (const host of hosts){
            if (host == null) continue;
            emojisQuery.push({
                name: In(notCachedEmojis.filter((e)=>e.host === host).map((e)=>e.name)),
                host: host
            });
        }
        const _emojis = emojisQuery.length > 0 ? await this.emojisRepository.find({
            where: emojisQuery,
            select: [
                'name',
                'host',
                'originalUrl',
                'publicUrl'
            ]
        }) : [];
        for (const emoji of _emojis){
            this.emojisCache.set(`${emoji.name} ${emoji.host}`, emoji);
        }
    }
    /**
	 * ローカル内の絵文字に重複がないかチェックします
	 * @param name 絵文字名
	 */ checkDuplicate(name) {
        return this.emojisRepository.exists({
            where: {
                name,
                host: IsNull()
            }
        });
    }
    getEmojiById(id) {
        return this.emojisRepository.findOneBy({
            id
        });
    }
    getEmojiByName(name) {
        return this.emojisRepository.findOneBy({
            name,
            host: IsNull()
        });
    }
    async fetchEmojis(params, opts) {
        function multipleWordsToQuery(words) {
            return words.split(/\s/).filter((x)=>x.length > 0).map((x)=>`%${sqlLikeEscape(x)}%`);
        }
        const builder = this.emojisRepository.createQueryBuilder('emoji');
        if (params?.query) {
            const q = params.query;
            if (q.updatedAtFrom) {
                // noIndexScan
                builder.andWhere('CAST(emoji.updatedAt AS DATE) >= :updateAtFrom', {
                    updateAtFrom: q.updatedAtFrom
                });
            }
            if (q.updatedAtTo) {
                // noIndexScan
                builder.andWhere('CAST(emoji.updatedAt AS DATE) <= :updateAtTo', {
                    updateAtTo: q.updatedAtTo
                });
            }
            if (q.name) {
                builder.andWhere('emoji.name ~~ ANY(ARRAY[:...name])', {
                    name: multipleWordsToQuery(q.name)
                });
            }
            switch(true){
                case q.hostType === 'local':
                    {
                        builder.andWhere('emoji.host IS NULL');
                        break;
                    }
                case q.hostType === 'remote':
                    {
                        if (q.host) {
                            // noIndexScan
                            builder.andWhere('emoji.host ~~ ANY(ARRAY[:...host])', {
                                host: multipleWordsToQuery(q.host)
                            });
                        } else {
                            builder.andWhere('emoji.host IS NOT NULL');
                        }
                        break;
                    }
            }
            if (q.uri) {
                // noIndexScan
                builder.andWhere('emoji.uri ~~ ANY(ARRAY[:...uri])', {
                    uri: multipleWordsToQuery(q.uri)
                });
            }
            if (q.publicUrl) {
                // noIndexScan
                builder.andWhere('emoji.publicUrl ~~ ANY(ARRAY[:...publicUrl])', {
                    publicUrl: multipleWordsToQuery(q.publicUrl)
                });
            }
            if (q.type) {
                // noIndexScan
                builder.andWhere('emoji.type ~~ ANY(ARRAY[:...type])', {
                    type: multipleWordsToQuery(q.type)
                });
            }
            if (q.aliases) {
                // noIndexScan
                const subQueryBuilder = builder.subQuery().select('COUNT(0)', 'count').from((sq2)=>sq2.select('unnest(subEmoji.aliases)', 'alias').addSelect('subEmoji.id', 'id').from('emoji', 'subEmoji'), 'aliasTable').where('"emoji"."id" = "aliasTable"."id"').andWhere('"aliasTable"."alias" ~~ ANY(ARRAY[:...aliases])', {
                    aliases: multipleWordsToQuery(q.aliases)
                });
                builder.andWhere(`(${subQueryBuilder.getQuery()}) > 0`);
            }
            if (q.category) {
                builder.andWhere('emoji.category ~~ ANY(ARRAY[:...category])', {
                    category: multipleWordsToQuery(q.category)
                });
            }
            if (q.license) {
                // noIndexScan
                builder.andWhere('emoji.license ~~ ANY(ARRAY[:...license])', {
                    license: multipleWordsToQuery(q.license)
                });
            }
            if (q.isSensitive != null) {
                // noIndexScan
                builder.andWhere('emoji.isSensitive = :isSensitive', {
                    isSensitive: q.isSensitive
                });
            }
            if (q.localOnly != null) {
                // noIndexScan
                builder.andWhere('emoji.localOnly = :localOnly', {
                    localOnly: q.localOnly
                });
            }
            if (q.roleIds && q.roleIds.length > 0) {
                builder.andWhere('emoji.roleIdsThatCanBeUsedThisEmojiAsReaction && ARRAY[:...roleIds]::VARCHAR[]', {
                    roleIds: q.roleIds
                });
            }
        }
        if (params?.sinceId) {
            builder.andWhere('emoji.id > :sinceId', {
                sinceId: params.sinceId
            });
        }
        if (params?.untilId) {
            builder.andWhere('emoji.id < :untilId', {
                untilId: params.untilId
            });
        }
        if (opts?.sortKeys && opts.sortKeys.length > 0) {
            for (const sortKey of opts.sortKeys){
                const direction = sortKey.startsWith('-') ? 'DESC' : 'ASC';
                const key = sortKey.replace(/^[+-]/, '');
                builder.addOrderBy(`emoji.${key}`, direction);
            }
        } else {
            builder.addOrderBy('emoji.id', 'DESC');
        }
        const limit = opts?.limit ?? 10;
        if (opts?.page) {
            builder.skip((opts.page - 1) * limit);
        }
        builder.take(limit);
        const [emojis, count] = await builder.getManyAndCount();
        return {
            emojis,
            count: count > limit ? emojis.length : count,
            allCount: count,
            allPages: Math.ceil(count / limit)
        };
    }
    dispose() {
        this.emojisCache.dispose();
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "add", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "update", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "addAliasesBulk", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "setAliasesBulk", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "removeAliasesBulk", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "setCategoryBulk", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "setLicenseBulk", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "delete", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        typeof MiUser === "undefined" ? Object : MiUser
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "deleteBulk", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Object)
], CustomEmojiService.prototype, "normalizeHost", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], CustomEmojiService.prototype, "parseEmojiStr", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "populateEmoji", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "populateEmojis", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "prefetchEmojis", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], CustomEmojiService.prototype, "checkDuplicate", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], CustomEmojiService.prototype, "getEmojiById", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], CustomEmojiService.prototype, "getEmojiByName", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], CustomEmojiService.prototype, "fetchEmojis", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], CustomEmojiService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], CustomEmojiService.prototype, "onApplicationShutdown", null);
CustomEmojiService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.redis)),
    _ts_param(1, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Redis === "undefined" || typeof Redis.Redis === "undefined" ? Object : Redis.Redis,
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof IdService === "undefined" ? Object : IdService,
        typeof EmojiEntityService === "undefined" ? Object : EmojiEntityService,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], CustomEmojiService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL0N1c3RvbUVtb2ppU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlLCBPbkFwcGxpY2F0aW9uU2h1dGRvd24gfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgKiBhcyBSZWRpcyBmcm9tICdpb3JlZGlzJztcbmltcG9ydCB7IEluLCBJc051bGwgfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IEVtb2ppRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9FbW9qaUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IE1lbW9yeUtWQ2FjaGUsIFJlZGlzU2luZ2xlQ2FjaGUgfSBmcm9tICdAL21pc2MvY2FjaGUuanMnO1xuaW1wb3J0IHsgc3FsTGlrZUVzY2FwZSB9IGZyb20gJ0AvbWlzYy9zcWwtbGlrZS1lc2NhcGUuanMnO1xuaW1wb3J0IHR5cGUgeyBFbW9qaXNSZXBvc2l0b3J5LCBNaVJvbGUsIE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaUVtb2ppIH0gZnJvbSAnQC9tb2RlbHMvRW1vamkuanMnO1xuaW1wb3J0IHR5cGUgeyBTZXJpYWxpemVkIH0gZnJvbSAnQC90eXBlcy5qcyc7XG5cbmNvbnN0IHBhcnNlRW1vamlTdHJSZWdleHAgPSAvXihbLVxcd10rKSg/OkAoW1xcdy4tXSspKT8kLztcblxuZXhwb3J0IGNvbnN0IGZldGNoRW1vamlzSG9zdFR5cGVzID0gW1xuXHQnbG9jYWwnLFxuXHQncmVtb3RlJyxcblx0J2FsbCcsXG5dIGFzIGNvbnN0O1xuZXhwb3J0IHR5cGUgRmV0Y2hFbW9qaXNIb3N0VHlwZXMgPSB0eXBlb2YgZmV0Y2hFbW9qaXNIb3N0VHlwZXNbbnVtYmVyXTtcbmV4cG9ydCBjb25zdCBmZXRjaEVtb2ppc1NvcnRLZXlzID0gW1xuXHQnK2lkJyxcblx0Jy1pZCcsXG5cdCcrdXBkYXRlZEF0Jyxcblx0Jy11cGRhdGVkQXQnLFxuXHQnK25hbWUnLFxuXHQnLW5hbWUnLFxuXHQnK2hvc3QnLFxuXHQnLWhvc3QnLFxuXHQnK3VyaScsXG5cdCctdXJpJyxcblx0JytwdWJsaWNVcmwnLFxuXHQnLXB1YmxpY1VybCcsXG5cdCcrdHlwZScsXG5cdCctdHlwZScsXG5cdCcrYWxpYXNlcycsXG5cdCctYWxpYXNlcycsXG5cdCcrY2F0ZWdvcnknLFxuXHQnLWNhdGVnb3J5Jyxcblx0JytsaWNlbnNlJyxcblx0Jy1saWNlbnNlJyxcblx0Jytpc1NlbnNpdGl2ZScsXG5cdCctaXNTZW5zaXRpdmUnLFxuXHQnK2xvY2FsT25seScsXG5cdCctbG9jYWxPbmx5Jyxcblx0Jytyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24nLFxuXHQnLXJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbicsXG5dIGFzIGNvbnN0O1xuZXhwb3J0IHR5cGUgRmV0Y2hFbW9qaXNTb3J0S2V5cyA9IHR5cGVvZiBmZXRjaEVtb2ppc1NvcnRLZXlzW251bWJlcl07XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBDdXN0b21FbW9qaVNlcnZpY2UgaW1wbGVtZW50cyBPbkFwcGxpY2F0aW9uU2h1dGRvd24ge1xuXHRwcml2YXRlIGVtb2ppc0NhY2hlOiBNZW1vcnlLVkNhY2hlPE1pRW1vamkgfCBudWxsPjtcblx0cHVibGljIGxvY2FsRW1vamlzQ2FjaGU6IFJlZGlzU2luZ2xlQ2FjaGU8TWFwPHN0cmluZywgTWlFbW9qaT4+O1xuXG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVkaXMpXG5cdFx0cHJpdmF0ZSByZWRpc0NsaWVudDogUmVkaXMuUmVkaXMsXG5cdFx0QEluamVjdChESS5lbW9qaXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZW1vamlzUmVwb3NpdG9yeTogRW1vamlzUmVwb3NpdG9yeSxcblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZW1vamlFbnRpdHlTZXJ2aWNlOiBFbW9qaUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5lbW9qaXNDYWNoZSA9IG5ldyBNZW1vcnlLVkNhY2hlPE1pRW1vamkgfCBudWxsPigxMDAwICogNjAgKiA2MCAqIDEyKTsgLy8gMTJoXG5cblx0XHR0aGlzLmxvY2FsRW1vamlzQ2FjaGUgPSBuZXcgUmVkaXNTaW5nbGVDYWNoZTxNYXA8c3RyaW5nLCBNaUVtb2ppPj4odGhpcy5yZWRpc0NsaWVudCwgJ2xvY2FsRW1vamlzJywge1xuXHRcdFx0bGlmZXRpbWU6IDEwMDAgKiA2MCAqIDMwLCAvLyAzMG1cblx0XHRcdG1lbW9yeUNhY2hlTGlmZXRpbWU6IDEwMDAgKiA2MCAqIDMsIC8vIDNtXG5cdFx0XHRmZXRjaGVyOiAoKSA9PiB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuZmluZCh7IHdoZXJlOiB7IGhvc3Q6IElzTnVsbCgpIH0gfSkudGhlbihlbW9qaXMgPT4gbmV3IE1hcChlbW9qaXMubWFwKGVtb2ppID0+IFtlbW9qaS5uYW1lLCBlbW9qaV0pKSksXG5cdFx0XHR0b1JlZGlzQ29udmVydGVyOiAodmFsdWUpID0+IEpTT04uc3RyaW5naWZ5KEFycmF5LmZyb20odmFsdWUudmFsdWVzKCkpKSxcblx0XHRcdGZyb21SZWRpc0NvbnZlcnRlcjogKHZhbHVlKSA9PiB7XG5cdFx0XHRcdHJldHVybiBuZXcgTWFwKEpTT04ucGFyc2UodmFsdWUpLm1hcCgoeDogU2VyaWFsaXplZDxNaUVtb2ppPikgPT4gW3gubmFtZSwge1xuXHRcdFx0XHRcdC4uLngsXG5cdFx0XHRcdFx0dXBkYXRlZEF0OiB4LnVwZGF0ZWRBdCA/IG5ldyBEYXRlKHgudXBkYXRlZEF0KSA6IG51bGwsXG5cdFx0XHRcdH1dKSk7XG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBhZGQoZGF0YToge1xuXHRcdG9yaWdpbmFsVXJsOiBzdHJpbmc7XG5cdFx0cHVibGljVXJsOiBzdHJpbmc7XG5cdFx0ZmlsZVR5cGU6IHN0cmluZztcblx0XHRuYW1lOiBzdHJpbmc7XG5cdFx0Y2F0ZWdvcnk6IHN0cmluZyB8IG51bGw7XG5cdFx0YWxpYXNlczogc3RyaW5nW107XG5cdFx0aG9zdDogc3RyaW5nIHwgbnVsbDtcblx0XHRsaWNlbnNlOiBzdHJpbmcgfCBudWxsO1xuXHRcdGlzU2Vuc2l0aXZlOiBib29sZWFuO1xuXHRcdGxvY2FsT25seTogYm9vbGVhbjtcblx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb246IE1pUm9sZVsnaWQnXVtdO1xuXHR9LCBtb2RlcmF0b3I/OiBNaVVzZXIpOiBQcm9taXNlPE1pRW1vamk+IHtcblx0XHRjb25zdCBlbW9qaSA9IGF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS5pbnNlcnRPbmUoe1xuXHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0bmFtZTogZGF0YS5uYW1lLFxuXHRcdFx0Y2F0ZWdvcnk6IGRhdGEuY2F0ZWdvcnksXG5cdFx0XHRob3N0OiBkYXRhLmhvc3QsXG5cdFx0XHRhbGlhc2VzOiBkYXRhLmFsaWFzZXMsXG5cdFx0XHRvcmlnaW5hbFVybDogZGF0YS5vcmlnaW5hbFVybCxcblx0XHRcdHB1YmxpY1VybDogZGF0YS5wdWJsaWNVcmwsXG5cdFx0XHR0eXBlOiBkYXRhLmZpbGVUeXBlLFxuXHRcdFx0bGljZW5zZTogZGF0YS5saWNlbnNlLFxuXHRcdFx0aXNTZW5zaXRpdmU6IGRhdGEuaXNTZW5zaXRpdmUsXG5cdFx0XHRsb2NhbE9ubHk6IGRhdGEubG9jYWxPbmx5LFxuXHRcdFx0cm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uOiBkYXRhLnJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbixcblx0XHR9KTtcblxuXHRcdGlmIChkYXRhLmhvc3QgPT0gbnVsbCkge1xuXHRcdFx0dGhpcy5sb2NhbEVtb2ppc0NhY2hlLnJlZnJlc2goKTtcblxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEJyb2FkY2FzdFN0cmVhbSgnZW1vamlBZGRlZCcsIHtcblx0XHRcdFx0ZW1vamk6IGF3YWl0IHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZChlbW9qaS5pZCksXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKG1vZGVyYXRvcikge1xuXHRcdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICdhZGRDdXN0b21FbW9qaScsIHtcblx0XHRcdFx0XHRlbW9qaUlkOiBlbW9qaS5pZCxcblx0XHRcdFx0XHRlbW9qaTogZW1vamksXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHJldHVybiBlbW9qaTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgdXBkYXRlKGRhdGE6IChcblx0XHR7IGlkOiBNaUVtb2ppWydpZCddLCBuYW1lPzogc3RyaW5nOyB9IHwgeyBuYW1lOiBzdHJpbmc7IGlkPzogTWlFbW9qaVsnaWQnXSwgfVxuXHRcdCkgJiB7XG5cdFx0b3JpZ2luYWxVcmw/OiBzdHJpbmc7XG5cdFx0cHVibGljVXJsPzogc3RyaW5nO1xuXHRcdGZpbGVUeXBlPzogc3RyaW5nO1xuXHRcdGNhdGVnb3J5Pzogc3RyaW5nIHwgbnVsbDtcblx0XHRhbGlhc2VzPzogc3RyaW5nW107XG5cdFx0bGljZW5zZT86IHN0cmluZyB8IG51bGw7XG5cdFx0aXNTZW5zaXRpdmU/OiBib29sZWFuO1xuXHRcdGxvY2FsT25seT86IGJvb2xlYW47XG5cdFx0cm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uPzogTWlSb2xlWydpZCddW107XG5cdH0sIG1vZGVyYXRvcj86IE1pVXNlcik6IFByb21pc2U8XG5cdFx0bnVsbFxuXHRcdHwgJ05PX1NVQ0hfRU1PSkknXG5cdFx0fCAnU0FNRV9OQU1FX0VNT0pJX0VYSVNUUydcblx0PiB7XG5cdFx0Y29uc3QgZW1vamkgPSBkYXRhLmlkXG5cdFx0XHQ/IGF3YWl0IHRoaXMuZ2V0RW1vamlCeUlkKGRhdGEuaWQpXG5cdFx0XHQ6IGF3YWl0IHRoaXMuZ2V0RW1vamlCeU5hbWUoZGF0YS5uYW1lISk7XG5cdFx0aWYgKGVtb2ppID09PSBudWxsKSByZXR1cm4gJ05PX1NVQ0hfRU1PSkknO1xuXHRcdGNvbnN0IGlkID0gZW1vamkuaWQ7XG5cblx0XHQvLyBJROOBqOe1teaWh+Wtl+WQjeOBjOS4oeaWueaMh+WumuOBleOCjOOBpuOBhOOCi+WgtOWQiOOBr+e1teaWh+Wtl+WQjeOBruWkieabtOOCkuihjOOBhuOBn+OCgemHjeikh+ODgeOCp+ODg+OCr+OBjOW/heimgVxuXHRcdGNvbnN0IGRvTmFtZVVwZGF0ZSA9IGRhdGEuaWQgJiYgZGF0YS5uYW1lICYmIChkYXRhLm5hbWUgIT09IGVtb2ppLm5hbWUpO1xuXHRcdGlmIChkb05hbWVVcGRhdGUpIHtcblx0XHRcdGNvbnN0IGlzRHVwbGljYXRlID0gYXdhaXQgdGhpcy5jaGVja0R1cGxpY2F0ZShkYXRhLm5hbWUhKTtcblx0XHRcdGlmIChpc0R1cGxpY2F0ZSkgcmV0dXJuICdTQU1FX05BTUVfRU1PSklfRVhJU1RTJztcblx0XHR9XG5cblx0XHRhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkudXBkYXRlKGVtb2ppLmlkLCB7XG5cdFx0XHR1cGRhdGVkQXQ6IG5ldyBEYXRlKCksXG5cdFx0XHRuYW1lOiBkYXRhLm5hbWUsXG5cdFx0XHRjYXRlZ29yeTogZGF0YS5jYXRlZ29yeSxcblx0XHRcdGFsaWFzZXM6IGRhdGEuYWxpYXNlcyxcblx0XHRcdGxpY2Vuc2U6IGRhdGEubGljZW5zZSxcblx0XHRcdGlzU2Vuc2l0aXZlOiBkYXRhLmlzU2Vuc2l0aXZlLFxuXHRcdFx0bG9jYWxPbmx5OiBkYXRhLmxvY2FsT25seSxcblx0XHRcdG9yaWdpbmFsVXJsOiBkYXRhLm9yaWdpbmFsVXJsLFxuXHRcdFx0cHVibGljVXJsOiBkYXRhLnB1YmxpY1VybCxcblx0XHRcdHR5cGU6IGRhdGEuZmlsZVR5cGUsXG5cdFx0XHRyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb246IGRhdGEucm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uID8/IHVuZGVmaW5lZCxcblx0XHR9KTtcblxuXHRcdHRoaXMubG9jYWxFbW9qaXNDYWNoZS5yZWZyZXNoKCk7XG5cblx0XHRjb25zdCBwYWNrZWQgPSBhd2FpdCB0aGlzLmVtb2ppRW50aXR5U2VydmljZS5wYWNrRGV0YWlsZWQoZW1vamkuaWQpO1xuXG5cdFx0aWYgKCFkb05hbWVVcGRhdGUpIHtcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hCcm9hZGNhc3RTdHJlYW0oJ2Vtb2ppVXBkYXRlZCcsIHtcblx0XHRcdFx0ZW1vamlzOiBbcGFja2VkXSxcblx0XHRcdH0pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoQnJvYWRjYXN0U3RyZWFtKCdlbW9qaURlbGV0ZWQnLCB7XG5cdFx0XHRcdGVtb2ppczogW2F3YWl0IHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZChlbW9qaSldLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hCcm9hZGNhc3RTdHJlYW0oJ2Vtb2ppQWRkZWQnLCB7XG5cdFx0XHRcdGVtb2ppOiBwYWNrZWQsXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRpZiAobW9kZXJhdG9yKSB7XG5cdFx0XHRjb25zdCB1cGRhdGVkID0gYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBpZCB9KTtcblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1vZGVyYXRvciwgJ3VwZGF0ZUN1c3RvbUVtb2ppJywge1xuXHRcdFx0XHRlbW9qaUlkOiBlbW9qaS5pZCxcblx0XHRcdFx0YmVmb3JlOiBlbW9qaSxcblx0XHRcdFx0YWZ0ZXI6IHVwZGF0ZWQsXG5cdFx0XHR9KTtcblx0XHR9XG5cdFx0cmV0dXJuIG51bGw7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGFkZEFsaWFzZXNCdWxrKGlkczogTWlFbW9qaVsnaWQnXVtdLCBhbGlhc2VzOiBzdHJpbmdbXSkge1xuXHRcdGNvbnN0IGVtb2ppcyA9IGF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0aWQ6IEluKGlkcyksXG5cdFx0fSk7XG5cblx0XHRmb3IgKGNvbnN0IGVtb2ppIG9mIGVtb2ppcykge1xuXHRcdFx0YXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LnVwZGF0ZShlbW9qaS5pZCwge1xuXHRcdFx0XHR1cGRhdGVkQXQ6IG5ldyBEYXRlKCksXG5cdFx0XHRcdGFsaWFzZXM6IFsuLi5uZXcgU2V0KGVtb2ppLmFsaWFzZXMuY29uY2F0KGFsaWFzZXMpKV0sXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHR0aGlzLmxvY2FsRW1vamlzQ2FjaGUucmVmcmVzaCgpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEJyb2FkY2FzdFN0cmVhbSgnZW1vamlVcGRhdGVkJywge1xuXHRcdFx0ZW1vamlzOiBhd2FpdCB0aGlzLmVtb2ppRW50aXR5U2VydmljZS5wYWNrRGV0YWlsZWRNYW55KGlkcyksXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNldEFsaWFzZXNCdWxrKGlkczogTWlFbW9qaVsnaWQnXVtdLCBhbGlhc2VzOiBzdHJpbmdbXSkge1xuXHRcdGF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS51cGRhdGUoe1xuXHRcdFx0aWQ6IEluKGlkcyksXG5cdFx0fSwge1xuXHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0YWxpYXNlczogYWxpYXNlcyxcblx0XHR9KTtcblxuXHRcdHRoaXMubG9jYWxFbW9qaXNDYWNoZS5yZWZyZXNoKCk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoQnJvYWRjYXN0U3RyZWFtKCdlbW9qaVVwZGF0ZWQnLCB7XG5cdFx0XHRlbW9qaXM6IGF3YWl0IHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZE1hbnkoaWRzKSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcmVtb3ZlQWxpYXNlc0J1bGsoaWRzOiBNaUVtb2ppWydpZCddW10sIGFsaWFzZXM6IHN0cmluZ1tdKSB7XG5cdFx0Y29uc3QgZW1vamlzID0gYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRpZDogSW4oaWRzKSxcblx0XHR9KTtcblxuXHRcdGZvciAoY29uc3QgZW1vamkgb2YgZW1vamlzKSB7XG5cdFx0XHRhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkudXBkYXRlKGVtb2ppLmlkLCB7XG5cdFx0XHRcdHVwZGF0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0YWxpYXNlczogZW1vamkuYWxpYXNlcy5maWx0ZXIoeCA9PiAhYWxpYXNlcy5pbmNsdWRlcyh4KSksXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHR0aGlzLmxvY2FsRW1vamlzQ2FjaGUucmVmcmVzaCgpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEJyb2FkY2FzdFN0cmVhbSgnZW1vamlVcGRhdGVkJywge1xuXHRcdFx0ZW1vamlzOiBhd2FpdCB0aGlzLmVtb2ppRW50aXR5U2VydmljZS5wYWNrRGV0YWlsZWRNYW55KGlkcyksXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHNldENhdGVnb3J5QnVsayhpZHM6IE1pRW1vamlbJ2lkJ11bXSwgY2F0ZWdvcnk6IHN0cmluZyB8IG51bGwpIHtcblx0XHRhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdGlkOiBJbihpZHMpLFxuXHRcdH0sIHtcblx0XHRcdHVwZGF0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdGNhdGVnb3J5OiBjYXRlZ29yeSxcblx0XHR9KTtcblxuXHRcdHRoaXMubG9jYWxFbW9qaXNDYWNoZS5yZWZyZXNoKCk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoQnJvYWRjYXN0U3RyZWFtKCdlbW9qaVVwZGF0ZWQnLCB7XG5cdFx0XHRlbW9qaXM6IGF3YWl0IHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZE1hbnkoaWRzKSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgc2V0TGljZW5zZUJ1bGsoaWRzOiBNaUVtb2ppWydpZCddW10sIGxpY2Vuc2U6IHN0cmluZyB8IG51bGwpIHtcblx0XHRhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkudXBkYXRlKHtcblx0XHRcdGlkOiBJbihpZHMpLFxuXHRcdH0sIHtcblx0XHRcdHVwZGF0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdGxpY2Vuc2U6IGxpY2Vuc2UsXG5cdFx0fSk7XG5cblx0XHR0aGlzLmxvY2FsRW1vamlzQ2FjaGUucmVmcmVzaCgpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEJyb2FkY2FzdFN0cmVhbSgnZW1vamlVcGRhdGVkJywge1xuXHRcdFx0ZW1vamlzOiBhd2FpdCB0aGlzLmVtb2ppRW50aXR5U2VydmljZS5wYWNrRGV0YWlsZWRNYW55KGlkcyksXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGRlbGV0ZShpZDogTWlFbW9qaVsnaWQnXSwgbW9kZXJhdG9yPzogTWlVc2VyKSB7XG5cdFx0Y29uc3QgZW1vamkgPSBhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGlkIH0pO1xuXG5cdFx0YXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmRlbGV0ZShlbW9qaS5pZCk7XG5cblx0XHR0aGlzLmxvY2FsRW1vamlzQ2FjaGUucmVmcmVzaCgpO1xuXG5cdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEJyb2FkY2FzdFN0cmVhbSgnZW1vamlEZWxldGVkJywge1xuXHRcdFx0ZW1vamlzOiBbYXdhaXQgdGhpcy5lbW9qaUVudGl0eVNlcnZpY2UucGFja0RldGFpbGVkKGVtb2ppKV0sXG5cdFx0fSk7XG5cblx0XHRpZiAobW9kZXJhdG9yKSB7XG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICdkZWxldGVDdXN0b21FbW9qaScsIHtcblx0XHRcdFx0ZW1vamlJZDogZW1vamkuaWQsXG5cdFx0XHRcdGVtb2ppOiBlbW9qaSxcblx0XHRcdH0pO1xuXHRcdH1cblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZGVsZXRlQnVsayhpZHM6IE1pRW1vamlbJ2lkJ11bXSwgbW9kZXJhdG9yPzogTWlVc2VyKSB7XG5cdFx0Y29uc3QgZW1vamlzID0gYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRCeSh7XG5cdFx0XHRpZDogSW4oaWRzKSxcblx0XHR9KTtcblxuXHRcdGZvciAoY29uc3QgZW1vamkgb2YgZW1vamlzKSB7XG5cdFx0XHRhd2FpdCB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuZGVsZXRlKGVtb2ppLmlkKTtcblxuXHRcdFx0aWYgKG1vZGVyYXRvcikge1xuXHRcdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtb2RlcmF0b3IsICdkZWxldGVDdXN0b21FbW9qaScsIHtcblx0XHRcdFx0XHRlbW9qaUlkOiBlbW9qaS5pZCxcblx0XHRcdFx0XHRlbW9qaTogZW1vamksXG5cdFx0XHRcdH0pO1xuXHRcdFx0fVxuXHRcdH1cblxuXHRcdHRoaXMubG9jYWxFbW9qaXNDYWNoZS5yZWZyZXNoKCk7XG5cblx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoQnJvYWRjYXN0U3RyZWFtKCdlbW9qaURlbGV0ZWQnLCB7XG5cdFx0XHRlbW9qaXM6IGF3YWl0IHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZE1hbnkoZW1vamlzKSxcblx0XHR9KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwcml2YXRlIG5vcm1hbGl6ZUhvc3Qoc3JjOiBzdHJpbmcgfCB1bmRlZmluZWQsIG5vdGVVc2VySG9zdDogc3RyaW5nIHwgbnVsbCk6IHN0cmluZyB8IG51bGwge1xuXHRcdC8vIOOCr+OCqOODquOBq+S9v+OBhuODm+OCueODiFxuXHRcdGxldCBob3N0ID0gc3JjID09PSAnLicgPyBudWxsXHQvLyAu44Gv44Ot44O844Kr44Or44Ob44K544OIICjjgZPjgZPjgYzjg57jg4Pjg4HjgZnjgovjga7jga/jg6rjgqLjgq/jgrfjg6fjg7Pjga7jgb8pXG5cdFx0XHQ6IHNyYyA9PT0gdW5kZWZpbmVkID8gbm90ZVVzZXJIb3N0XHQvLyDjg47jg7zjg4jjgarjganjgafjg5vjgrnjg4jnnIHnlaXooajoqJjjga7loLTlkIjjga/jg63jg7zjgqvjg6vjg5vjgrnjg4ggKOOBk+OBk+OBjOODquOCouOCr+OCt+ODp+ODs+OBq+ODnuODg+ODgeOBmeOCi+OBk+OBqOOBr+OBquOBhClcblx0XHRcdDogdGhpcy51dGlsaXR5U2VydmljZS5pc1NlbGZIb3N0KHNyYykgPyBudWxsXHQvLyDoh6rjg5vjgrnjg4jmjIflrppcblx0XHRcdDogKHNyYyB8fCBub3RlVXNlckhvc3QpO1x0Ly8g5oyH5a6a44GV44KM44Gf44Ob44K544OIIHx8IOODjuODvOODiOOBquOBqeOBruaJgOacieiAheOBruODm+OCueODiCAo44GT44Gj44Gh44GM44Oq44Ki44Kv44K344On44Oz44Gr44Oe44OD44OB44GZ44KL44GT44Go44Gv44Gq44GEKVxuXG5cdFx0aG9zdCA9IHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55TnVsbGFibGUoaG9zdCk7XG5cblx0XHRyZXR1cm4gaG9zdDtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcGFyc2VFbW9qaVN0cihlbW9qaU5hbWU6IHN0cmluZywgbm90ZVVzZXJIb3N0OiBzdHJpbmcgfCBudWxsKSB7XG5cdFx0Y29uc3QgbWF0Y2ggPSBlbW9qaU5hbWUubWF0Y2gocGFyc2VFbW9qaVN0clJlZ2V4cCk7XG5cdFx0aWYgKCFtYXRjaCkgcmV0dXJuIHsgbmFtZTogbnVsbCwgaG9zdDogbnVsbCB9O1xuXG5cdFx0Y29uc3QgbmFtZSA9IG1hdGNoWzFdO1xuXG5cdFx0Ly8g44Ob44K544OI5q2j6KaP5YyWXG5cdFx0Y29uc3QgaG9zdCA9IHRoaXMudXRpbGl0eVNlcnZpY2UudG9QdW55TnVsbGFibGUodGhpcy5ub3JtYWxpemVIb3N0KG1hdGNoWzJdLCBub3RlVXNlckhvc3QpKTtcblxuXHRcdHJldHVybiB7IG5hbWUsIGhvc3QgfTtcblx0fVxuXG5cdC8qKlxuXHQgKiDmt7vku5jnlKgo44Oq44Oi44O844OIKeOCq+OCueOCv+ODoOe1teaWh+Wtl1VSTOOCkuino+axuuOBmeOCi1xuXHQgKiBAcGFyYW0gZW1vamlOYW1lIOODjuODvOODiOOChOODpuODvOOCtuODvOODl+ODreODleOCo+ODvOODq+OBq+a3u+S7mOOBleOCjOOBn+OAgeOBvuOBn+OBr+ODquOCouOCr+OCt+ODp+ODs+OBruOCq+OCueOCv+ODoOe1teaWh+Wtl+WQjSAoOuOBr+WQq+OCgeOBquOBhCwg44Oq44Ki44Kv44K344On44Oz44Gn44Ot44O844Kr44Or44Ob44K544OI44Gu5aC05ZCI44GvQC7jgpLku5jjgZHjgosgKOOBk+OCjOOBr2RlY29kZVJlYWN0aW9u44Gn5Y+v6IO9KSlcblx0ICogQHBhcmFtIG5vdGVVc2VySG9zdCDjg47jg7zjg4jjgoTjg6bjg7zjgrbjg7zjg5fjg63jg5XjgqPjg7zjg6vjga7miYDmnInogIXjga7jg5vjgrnjg4hcblx0ICogQHJldHVybnMgVVJMLCBudWxs44Gv5pyq44Oe44OD44OB44KS5oSP5ZGz44GZ44KLXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBvcHVsYXRlRW1vamkoZW1vamlOYW1lOiBzdHJpbmcsIG5vdGVVc2VySG9zdDogc3RyaW5nIHwgbnVsbCk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xuXHRcdGNvbnN0IHsgbmFtZSwgaG9zdCB9ID0gdGhpcy5wYXJzZUVtb2ppU3RyKGVtb2ppTmFtZSwgbm90ZVVzZXJIb3N0KTtcblx0XHRpZiAobmFtZSA9PSBudWxsKSByZXR1cm4gbnVsbDtcblx0XHRpZiAoaG9zdCA9PSBudWxsKSByZXR1cm4gbnVsbDtcblxuXHRcdGNvbnN0IHF1ZXJ5T3JOdWxsID0gYXN5bmMgKCkgPT4gKGF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0bmFtZSxcblx0XHRcdGhvc3QsXG5cdFx0fSkpID8/IG51bGw7XG5cblx0XHRjb25zdCBlbW9qaSA9IGF3YWl0IHRoaXMuZW1vamlzQ2FjaGUuZmV0Y2goYCR7bmFtZX0gJHtob3N0fWAsIHF1ZXJ5T3JOdWxsKTtcblxuXHRcdGlmIChlbW9qaSA9PSBudWxsKSByZXR1cm4gbnVsbDtcblx0XHRyZXR1cm4gZW1vamkucHVibGljVXJsIHx8IGVtb2ppLm9yaWdpbmFsVXJsOyAvLyB8fCBlbW9qaS5vcmlnaW5hbFVybCDjgZfjgabjgovjga7jga/lvozmlrnkupLmj5vmgKfjga7jgZ/jgoHvvIhwdWJsaWNVcmzjga9zdHJpbmfjgarjga7jgac/P+OBr+OBoOOCge+8iVxuXHR9XG5cblx0LyoqXG5cdCAqIOikh+aVsOOBrua3u+S7mOeUqCjjg6rjg6Ljg7zjg4gp44Kr44K544K/44Og57W15paH5a2XVVJM44KS6Kej5rG644GZ44KLICjjgq3jg6Pjgrfjg6Xku5jjgY0sIOWtmOWcqOOBl+OBquOBhOOCguOBruOBr+e1kOaenOOBi+OCiemZpOWkluOBleOCjOOCiylcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcG9wdWxhdGVFbW9qaXMoZW1vamlOYW1lczogc3RyaW5nW10sIG5vdGVVc2VySG9zdDogc3RyaW5nIHwgbnVsbCk6IFByb21pc2U8UmVjb3JkPHN0cmluZywgc3RyaW5nPj4ge1xuXHRcdGNvbnN0IGVtb2ppcyA9IGF3YWl0IFByb21pc2UuYWxsKGVtb2ppTmFtZXMubWFwKHggPT4gdGhpcy5wb3B1bGF0ZUVtb2ppKHgsIG5vdGVVc2VySG9zdCkpKTtcblx0XHRjb25zdCByZXMgPSB7fSBhcyBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+O1xuXHRcdGZvciAobGV0IGkgPSAwOyBpIDwgZW1vamlOYW1lcy5sZW5ndGg7IGkrKykge1xuXHRcdFx0Y29uc3QgcmVzb2x2ZWRFbW9qaSA9IGVtb2ppc1tpXTtcblx0XHRcdGlmIChyZXNvbHZlZEVtb2ppICE9IG51bGwpIHtcblx0XHRcdFx0cmVzW2Vtb2ppTmFtZXNbaV1dID0gcmVzb2x2ZWRFbW9qaTtcblx0XHRcdH1cblx0XHR9XG5cdFx0cmV0dXJuIHJlcztcblx0fVxuXG5cdC8qKlxuXHQgKiDkuI7jgYjjgonjgozjgZ/ntbXmloflrZfjga7jg6rjgrnjg4jjgpLjg4fjg7zjgr/jg5njg7zjgrnjgYvjgonlj5blvpfjgZfjgIHjgq3jg6Pjg4Pjgrfjg6Xjgavov73liqDjgZfjgb7jgZlcblx0ICovXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJlZmV0Y2hFbW9qaXMoZW1vamlzOiB7IG5hbWU6IHN0cmluZzsgaG9zdDogc3RyaW5nIHwgbnVsbDsgfVtdKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0Y29uc3Qgbm90Q2FjaGVkRW1vamlzID0gZW1vamlzLmZpbHRlcihlbW9qaSA9PiB0aGlzLmVtb2ppc0NhY2hlLmdldChgJHtlbW9qaS5uYW1lfSAke2Vtb2ppLmhvc3R9YCkgPT0gbnVsbCk7XG5cdFx0Y29uc3QgZW1vamlzUXVlcnk6IGFueVtdID0gW107XG5cdFx0Y29uc3QgaG9zdHMgPSBuZXcgU2V0KG5vdENhY2hlZEVtb2ppcy5tYXAoZSA9PiBlLmhvc3QpKTtcblx0XHRmb3IgKGNvbnN0IGhvc3Qgb2YgaG9zdHMpIHtcblx0XHRcdGlmIChob3N0ID09IG51bGwpIGNvbnRpbnVlO1xuXHRcdFx0ZW1vamlzUXVlcnkucHVzaCh7XG5cdFx0XHRcdG5hbWU6IEluKG5vdENhY2hlZEVtb2ppcy5maWx0ZXIoZSA9PiBlLmhvc3QgPT09IGhvc3QpLm1hcChlID0+IGUubmFtZSkpLFxuXHRcdFx0XHRob3N0OiBob3N0LFxuXHRcdFx0fSk7XG5cdFx0fVxuXHRcdGNvbnN0IF9lbW9qaXMgPSBlbW9qaXNRdWVyeS5sZW5ndGggPiAwID8gYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0d2hlcmU6IGVtb2ppc1F1ZXJ5LFxuXHRcdFx0c2VsZWN0OiBbJ25hbWUnLCAnaG9zdCcsICdvcmlnaW5hbFVybCcsICdwdWJsaWNVcmwnXSxcblx0XHR9KSA6IFtdO1xuXHRcdGZvciAoY29uc3QgZW1vamkgb2YgX2Vtb2ppcykge1xuXHRcdFx0dGhpcy5lbW9qaXNDYWNoZS5zZXQoYCR7ZW1vamkubmFtZX0gJHtlbW9qaS5ob3N0fWAsIGVtb2ppKTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICog44Ot44O844Kr44Or5YaF44Gu57W15paH5a2X44Gr6YeN6KSH44GM44Gq44GE44GL44OB44Kn44OD44Kv44GX44G+44GZXG5cdCAqIEBwYXJhbSBuYW1lIOe1teaWh+Wtl+WQjVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjaGVja0R1cGxpY2F0ZShuYW1lOiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4+IHtcblx0XHRyZXR1cm4gdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmV4aXN0cyh7IHdoZXJlOiB7IG5hbWUsIGhvc3Q6IElzTnVsbCgpIH0gfSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdldEVtb2ppQnlJZChpZDogc3RyaW5nKTogUHJvbWlzZTxNaUVtb2ppIHwgbnVsbD4ge1xuXHRcdHJldHVybiB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQgfSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGdldEVtb2ppQnlOYW1lKG5hbWU6IHN0cmluZyk6IFByb21pc2U8TWlFbW9qaSB8IG51bGw+IHtcblx0XHRyZXR1cm4gdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IG5hbWUsIGhvc3Q6IElzTnVsbCgpIH0pO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBmZXRjaEVtb2ppcyhcblx0XHRwYXJhbXM/OiB7XG5cdFx0XHRxdWVyeT86IHtcblx0XHRcdFx0dXBkYXRlZEF0RnJvbT86IHN0cmluZztcblx0XHRcdFx0dXBkYXRlZEF0VG8/OiBzdHJpbmc7XG5cdFx0XHRcdG5hbWU/OiBzdHJpbmc7XG5cdFx0XHRcdGhvc3Q/OiBzdHJpbmc7XG5cdFx0XHRcdHVyaT86IHN0cmluZztcblx0XHRcdFx0cHVibGljVXJsPzogc3RyaW5nO1xuXHRcdFx0XHR0eXBlPzogc3RyaW5nO1xuXHRcdFx0XHRhbGlhc2VzPzogc3RyaW5nO1xuXHRcdFx0XHRjYXRlZ29yeT86IHN0cmluZztcblx0XHRcdFx0bGljZW5zZT86IHN0cmluZztcblx0XHRcdFx0aXNTZW5zaXRpdmU/OiBib29sZWFuO1xuXHRcdFx0XHRsb2NhbE9ubHk/OiBib29sZWFuO1xuXHRcdFx0XHRob3N0VHlwZT86IEZldGNoRW1vamlzSG9zdFR5cGVzO1xuXHRcdFx0XHRyb2xlSWRzPzogc3RyaW5nW107XG5cdFx0XHR9LFxuXHRcdFx0c2luY2VJZD86IHN0cmluZztcblx0XHRcdHVudGlsSWQ/OiBzdHJpbmc7XG5cdFx0fSxcblx0XHRvcHRzPzoge1xuXHRcdFx0bGltaXQ/OiBudW1iZXI7XG5cdFx0XHRwYWdlPzogbnVtYmVyO1xuXHRcdFx0c29ydEtleXM/OiBGZXRjaEVtb2ppc1NvcnRLZXlzW11cblx0XHR9LFxuXHQpIHtcblx0XHRmdW5jdGlvbiBtdWx0aXBsZVdvcmRzVG9RdWVyeSh3b3Jkczogc3RyaW5nKSB7XG5cdFx0XHRyZXR1cm4gd29yZHMuc3BsaXQoL1xccy8pLmZpbHRlcih4ID0+IHgubGVuZ3RoID4gMCkubWFwKHggPT4gYCUke3NxbExpa2VFc2NhcGUoeCl9JWApO1xuXHRcdH1cblxuXHRcdGNvbnN0IGJ1aWxkZXIgPSB0aGlzLmVtb2ppc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdlbW9qaScpO1xuXHRcdGlmIChwYXJhbXM/LnF1ZXJ5KSB7XG5cdFx0XHRjb25zdCBxID0gcGFyYW1zLnF1ZXJ5O1xuXHRcdFx0aWYgKHEudXBkYXRlZEF0RnJvbSkge1xuXHRcdFx0XHQvLyBub0luZGV4U2NhblxuXHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdDQVNUKGVtb2ppLnVwZGF0ZWRBdCBBUyBEQVRFKSA+PSA6dXBkYXRlQXRGcm9tJywgeyB1cGRhdGVBdEZyb206IHEudXBkYXRlZEF0RnJvbSB9KTtcblx0XHRcdH1cblx0XHRcdGlmIChxLnVwZGF0ZWRBdFRvKSB7XG5cdFx0XHRcdC8vIG5vSW5kZXhTY2FuXG5cdFx0XHRcdGJ1aWxkZXIuYW5kV2hlcmUoJ0NBU1QoZW1vamkudXBkYXRlZEF0IEFTIERBVEUpIDw9IDp1cGRhdGVBdFRvJywgeyB1cGRhdGVBdFRvOiBxLnVwZGF0ZWRBdFRvIH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHEubmFtZSkge1xuXHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS5uYW1lIH5+IEFOWShBUlJBWVs6Li4ubmFtZV0pJywgeyBuYW1lOiBtdWx0aXBsZVdvcmRzVG9RdWVyeShxLm5hbWUpIH0pO1xuXHRcdFx0fVxuXG5cdFx0XHRzd2l0Y2ggKHRydWUpIHtcblx0XHRcdFx0Y2FzZSBxLmhvc3RUeXBlID09PSAnbG9jYWwnOiB7XG5cdFx0XHRcdFx0YnVpbGRlci5hbmRXaGVyZSgnZW1vamkuaG9zdCBJUyBOVUxMJyk7XG5cdFx0XHRcdFx0YnJlYWs7XG5cdFx0XHRcdH1cblx0XHRcdFx0Y2FzZSBxLmhvc3RUeXBlID09PSAncmVtb3RlJzoge1xuXHRcdFx0XHRcdGlmIChxLmhvc3QpIHtcblx0XHRcdFx0XHRcdC8vIG5vSW5kZXhTY2FuXG5cdFx0XHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS5ob3N0IH5+IEFOWShBUlJBWVs6Li4uaG9zdF0pJywgeyBob3N0OiBtdWx0aXBsZVdvcmRzVG9RdWVyeShxLmhvc3QpIH0pO1xuXHRcdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS5ob3N0IElTIE5PVCBOVUxMJyk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHRcdGJyZWFrO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGlmIChxLnVyaSkge1xuXHRcdFx0XHQvLyBub0luZGV4U2NhblxuXHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS51cmkgfn4gQU5ZKEFSUkFZWzouLi51cmldKScsIHsgdXJpOiBtdWx0aXBsZVdvcmRzVG9RdWVyeShxLnVyaSkgfSk7XG5cdFx0XHR9XG5cdFx0XHRpZiAocS5wdWJsaWNVcmwpIHtcblx0XHRcdFx0Ly8gbm9JbmRleFNjYW5cblx0XHRcdFx0YnVpbGRlci5hbmRXaGVyZSgnZW1vamkucHVibGljVXJsIH5+IEFOWShBUlJBWVs6Li4ucHVibGljVXJsXSknLCB7IHB1YmxpY1VybDogbXVsdGlwbGVXb3Jkc1RvUXVlcnkocS5wdWJsaWNVcmwpIH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHEudHlwZSkge1xuXHRcdFx0XHQvLyBub0luZGV4U2NhblxuXHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS50eXBlIH5+IEFOWShBUlJBWVs6Li4udHlwZV0pJywgeyB0eXBlOiBtdWx0aXBsZVdvcmRzVG9RdWVyeShxLnR5cGUpIH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHEuYWxpYXNlcykge1xuXHRcdFx0XHQvLyBub0luZGV4U2NhblxuXHRcdFx0XHRjb25zdCBzdWJRdWVyeUJ1aWxkZXIgPSBidWlsZGVyLnN1YlF1ZXJ5KClcblx0XHRcdFx0XHQuc2VsZWN0KCdDT1VOVCgwKScsICdjb3VudCcpXG5cdFx0XHRcdFx0LmZyb20oXG5cdFx0XHRcdFx0XHRzcTIgPT4gc3EyXG5cdFx0XHRcdFx0XHRcdC5zZWxlY3QoJ3VubmVzdChzdWJFbW9qaS5hbGlhc2VzKScsICdhbGlhcycpXG5cdFx0XHRcdFx0XHRcdC5hZGRTZWxlY3QoJ3N1YkVtb2ppLmlkJywgJ2lkJylcblx0XHRcdFx0XHRcdFx0LmZyb20oJ2Vtb2ppJywgJ3N1YkVtb2ppJyksXG5cdFx0XHRcdFx0XHQnYWxpYXNUYWJsZScsXG5cdFx0XHRcdFx0KVxuXHRcdFx0XHRcdC53aGVyZSgnXCJlbW9qaVwiLlwiaWRcIiA9IFwiYWxpYXNUYWJsZVwiLlwiaWRcIicpXG5cdFx0XHRcdFx0LmFuZFdoZXJlKCdcImFsaWFzVGFibGVcIi5cImFsaWFzXCIgfn4gQU5ZKEFSUkFZWzouLi5hbGlhc2VzXSknLCB7IGFsaWFzZXM6IG11bHRpcGxlV29yZHNUb1F1ZXJ5KHEuYWxpYXNlcykgfSk7XG5cblx0XHRcdFx0YnVpbGRlci5hbmRXaGVyZShgKCR7c3ViUXVlcnlCdWlsZGVyLmdldFF1ZXJ5KCl9KSA+IDBgKTtcblx0XHRcdH1cblx0XHRcdGlmIChxLmNhdGVnb3J5KSB7XG5cdFx0XHRcdGJ1aWxkZXIuYW5kV2hlcmUoJ2Vtb2ppLmNhdGVnb3J5IH5+IEFOWShBUlJBWVs6Li4uY2F0ZWdvcnldKScsIHsgY2F0ZWdvcnk6IG11bHRpcGxlV29yZHNUb1F1ZXJ5KHEuY2F0ZWdvcnkpIH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHEubGljZW5zZSkge1xuXHRcdFx0XHQvLyBub0luZGV4U2NhblxuXHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS5saWNlbnNlIH5+IEFOWShBUlJBWVs6Li4ubGljZW5zZV0pJywgeyBsaWNlbnNlOiBtdWx0aXBsZVdvcmRzVG9RdWVyeShxLmxpY2Vuc2UpIH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHEuaXNTZW5zaXRpdmUgIT0gbnVsbCkge1xuXHRcdFx0XHQvLyBub0luZGV4U2NhblxuXHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS5pc1NlbnNpdGl2ZSA9IDppc1NlbnNpdGl2ZScsIHsgaXNTZW5zaXRpdmU6IHEuaXNTZW5zaXRpdmUgfSk7XG5cdFx0XHR9XG5cdFx0XHRpZiAocS5sb2NhbE9ubHkgIT0gbnVsbCkge1xuXHRcdFx0XHQvLyBub0luZGV4U2NhblxuXHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS5sb2NhbE9ubHkgPSA6bG9jYWxPbmx5JywgeyBsb2NhbE9ubHk6IHEubG9jYWxPbmx5IH0pO1xuXHRcdFx0fVxuXHRcdFx0aWYgKHEucm9sZUlkcyAmJiBxLnJvbGVJZHMubGVuZ3RoID4gMCkge1xuXHRcdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS5yb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24gJiYgQVJSQVlbOi4uLnJvbGVJZHNdOjpWQVJDSEFSW10nLCB7IHJvbGVJZHM6IHEucm9sZUlkcyB9KTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRpZiAocGFyYW1zPy5zaW5jZUlkKSB7XG5cdFx0XHRidWlsZGVyLmFuZFdoZXJlKCdlbW9qaS5pZCA+IDpzaW5jZUlkJywgeyBzaW5jZUlkOiBwYXJhbXMuc2luY2VJZCB9KTtcblx0XHR9XG5cdFx0aWYgKHBhcmFtcz8udW50aWxJZCkge1xuXHRcdFx0YnVpbGRlci5hbmRXaGVyZSgnZW1vamkuaWQgPCA6dW50aWxJZCcsIHsgdW50aWxJZDogcGFyYW1zLnVudGlsSWQgfSk7XG5cdFx0fVxuXG5cdFx0aWYgKG9wdHM/LnNvcnRLZXlzICYmIG9wdHMuc29ydEtleXMubGVuZ3RoID4gMCkge1xuXHRcdFx0Zm9yIChjb25zdCBzb3J0S2V5IG9mIG9wdHMuc29ydEtleXMpIHtcblx0XHRcdFx0Y29uc3QgZGlyZWN0aW9uID0gc29ydEtleS5zdGFydHNXaXRoKCctJykgPyAnREVTQycgOiAnQVNDJztcblx0XHRcdFx0Y29uc3Qga2V5ID0gc29ydEtleS5yZXBsYWNlKC9eWystXS8sICcnKTtcblx0XHRcdFx0YnVpbGRlci5hZGRPcmRlckJ5KGBlbW9qaS4ke2tleX1gLCBkaXJlY3Rpb24pO1xuXHRcdFx0fVxuXHRcdH0gZWxzZSB7XG5cdFx0XHRidWlsZGVyLmFkZE9yZGVyQnkoJ2Vtb2ppLmlkJywgJ0RFU0MnKTtcblx0XHR9XG5cblx0XHRjb25zdCBsaW1pdCA9IG9wdHM/LmxpbWl0ID8/IDEwO1xuXHRcdGlmIChvcHRzPy5wYWdlKSB7XG5cdFx0XHRidWlsZGVyLnNraXAoKG9wdHMucGFnZSAtIDEpICogbGltaXQpO1xuXHRcdH1cblxuXHRcdGJ1aWxkZXIudGFrZShsaW1pdCk7XG5cblx0XHRjb25zdCBbZW1vamlzLCBjb3VudF0gPSBhd2FpdCBidWlsZGVyLmdldE1hbnlBbmRDb3VudCgpO1xuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGVtb2ppcyxcblx0XHRcdGNvdW50OiAoY291bnQgPiBsaW1pdCA/IGVtb2ppcy5sZW5ndGggOiBjb3VudCksXG5cdFx0XHRhbGxDb3VudDogY291bnQsXG5cdFx0XHRhbGxQYWdlczogTWF0aC5jZWlsKGNvdW50IC8gbGltaXQpLFxuXHRcdH07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG5cdFx0dGhpcy5lbW9qaXNDYWNoZS5kaXNwb3NlKCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcgfCB1bmRlZmluZWQpOiB2b2lkIHtcblx0XHR0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJSZWRpcyIsIkluIiwiSXNOdWxsIiwiRW1vamlFbnRpdHlTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiSWRTZXJ2aWNlIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJVdGlsaXR5U2VydmljZSIsImJpbmRUaGlzIiwiREkiLCJNZW1vcnlLVkNhY2hlIiwiUmVkaXNTaW5nbGVDYWNoZSIsInNxbExpa2VFc2NhcGUiLCJwYXJzZUVtb2ppU3RyUmVnZXhwIiwiZmV0Y2hFbW9qaXNIb3N0VHlwZXMiLCJmZXRjaEVtb2ppc1NvcnRLZXlzIiwiQ3VzdG9tRW1vamlTZXJ2aWNlIiwiZW1vamlzQ2FjaGUiLCJsb2NhbEVtb2ppc0NhY2hlIiwicmVkaXNDbGllbnQiLCJlbW9qaXNSZXBvc2l0b3J5IiwidXRpbGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJlbW9qaUVudGl0eVNlcnZpY2UiLCJtb2RlcmF0aW9uTG9nU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsImxpZmV0aW1lIiwibWVtb3J5Q2FjaGVMaWZldGltZSIsImZldGNoZXIiLCJmaW5kIiwid2hlcmUiLCJob3N0IiwidGhlbiIsImVtb2ppcyIsIk1hcCIsIm1hcCIsImVtb2ppIiwibmFtZSIsInRvUmVkaXNDb252ZXJ0ZXIiLCJ2YWx1ZSIsIkpTT04iLCJzdHJpbmdpZnkiLCJBcnJheSIsImZyb20iLCJ2YWx1ZXMiLCJmcm9tUmVkaXNDb252ZXJ0ZXIiLCJwYXJzZSIsIngiLCJ1cGRhdGVkQXQiLCJEYXRlIiwiYWRkIiwiZGF0YSIsIm1vZGVyYXRvciIsImluc2VydE9uZSIsImlkIiwiZ2VuIiwiY2F0ZWdvcnkiLCJhbGlhc2VzIiwib3JpZ2luYWxVcmwiLCJwdWJsaWNVcmwiLCJ0eXBlIiwiZmlsZVR5cGUiLCJsaWNlbnNlIiwiaXNTZW5zaXRpdmUiLCJsb2NhbE9ubHkiLCJyb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24iLCJyZWZyZXNoIiwicHVibGlzaEJyb2FkY2FzdFN0cmVhbSIsInBhY2tEZXRhaWxlZCIsImxvZyIsImVtb2ppSWQiLCJ1cGRhdGUiLCJnZXRFbW9qaUJ5SWQiLCJnZXRFbW9qaUJ5TmFtZSIsImRvTmFtZVVwZGF0ZSIsImlzRHVwbGljYXRlIiwiY2hlY2tEdXBsaWNhdGUiLCJ1bmRlZmluZWQiLCJwYWNrZWQiLCJ1cGRhdGVkIiwiZmluZE9uZUJ5T3JGYWlsIiwiYmVmb3JlIiwiYWZ0ZXIiLCJhZGRBbGlhc2VzQnVsayIsImlkcyIsImZpbmRCeSIsIlNldCIsImNvbmNhdCIsInBhY2tEZXRhaWxlZE1hbnkiLCJzZXRBbGlhc2VzQnVsayIsInJlbW92ZUFsaWFzZXNCdWxrIiwiZmlsdGVyIiwiaW5jbHVkZXMiLCJzZXRDYXRlZ29yeUJ1bGsiLCJzZXRMaWNlbnNlQnVsayIsImRlbGV0ZSIsImRlbGV0ZUJ1bGsiLCJub3JtYWxpemVIb3N0Iiwic3JjIiwibm90ZVVzZXJIb3N0IiwiaXNTZWxmSG9zdCIsInRvUHVueU51bGxhYmxlIiwicGFyc2VFbW9qaVN0ciIsImVtb2ppTmFtZSIsIm1hdGNoIiwicG9wdWxhdGVFbW9qaSIsInF1ZXJ5T3JOdWxsIiwiZmluZE9uZUJ5IiwiZmV0Y2giLCJwb3B1bGF0ZUVtb2ppcyIsImVtb2ppTmFtZXMiLCJQcm9taXNlIiwiYWxsIiwicmVzIiwiaSIsImxlbmd0aCIsInJlc29sdmVkRW1vamkiLCJwcmVmZXRjaEVtb2ppcyIsIm5vdENhY2hlZEVtb2ppcyIsImdldCIsImVtb2ppc1F1ZXJ5IiwiaG9zdHMiLCJlIiwicHVzaCIsIl9lbW9qaXMiLCJzZWxlY3QiLCJzZXQiLCJleGlzdHMiLCJmZXRjaEVtb2ppcyIsInBhcmFtcyIsIm9wdHMiLCJtdWx0aXBsZVdvcmRzVG9RdWVyeSIsIndvcmRzIiwic3BsaXQiLCJidWlsZGVyIiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwicXVlcnkiLCJxIiwidXBkYXRlZEF0RnJvbSIsImFuZFdoZXJlIiwidXBkYXRlQXRGcm9tIiwidXBkYXRlZEF0VG8iLCJ1cGRhdGVBdFRvIiwiaG9zdFR5cGUiLCJ1cmkiLCJzdWJRdWVyeUJ1aWxkZXIiLCJzdWJRdWVyeSIsInNxMiIsImFkZFNlbGVjdCIsImdldFF1ZXJ5Iiwicm9sZUlkcyIsInNpbmNlSWQiLCJ1bnRpbElkIiwic29ydEtleXMiLCJzb3J0S2V5IiwiZGlyZWN0aW9uIiwic3RhcnRzV2l0aCIsImtleSIsInJlcGxhY2UiLCJhZGRPcmRlckJ5IiwibGltaXQiLCJwYWdlIiwic2tpcCIsInRha2UiLCJjb3VudCIsImdldE1hbnlBbmRDb3VudCIsImFsbENvdW50IiwiYWxsUGFnZXMiLCJNYXRoIiwiY2VpbCIsImRpc3Bvc2UiLCJvbkFwcGxpY2F0aW9uU2h1dGRvd24iLCJzaWduYWwiLCJyZWRpcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBK0IsaUJBQWlCO0FBQzNFLFlBQVlDLFdBQVcsVUFBVTtBQUNqQyxTQUFTQyxFQUFFLEVBQUVDLE1BQU0sUUFBUSxVQUFVO0FBQ3JDLFNBQVNDLGtCQUFrQixRQUFRLG1DQUF3QztBQUMzRSxTQUFTQyxrQkFBa0IsUUFBUSwwQkFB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