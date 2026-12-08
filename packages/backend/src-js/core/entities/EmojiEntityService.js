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
export class EmojiEntityService {
    emojisRepository;
    rolesRepository;
    constructor(emojisRepository, rolesRepository){
        this.emojisRepository = emojisRepository;
        this.rolesRepository = rolesRepository;
    }
    async packSimple(src) {
        const emoji = typeof src === 'object' ? src : await this.emojisRepository.findOneByOrFail({
            id: src
        });
        return {
            aliases: emoji.aliases,
            name: emoji.name,
            category: emoji.category,
            // || emoji.originalUrl してるのは後方互換性のため（publicUrlはstringなので??はだめ）
            url: emoji.publicUrl || emoji.originalUrl,
            localOnly: emoji.localOnly ? true : undefined,
            isSensitive: emoji.isSensitive ? true : undefined,
            roleIdsThatCanBeUsedThisEmojiAsReaction: emoji.roleIdsThatCanBeUsedThisEmojiAsReaction.length > 0 ? emoji.roleIdsThatCanBeUsedThisEmojiAsReaction : undefined
        };
    }
    packSimpleMany(emojis) {
        return Promise.all(emojis.map((x)=>this.packSimple(x)));
    }
    async packDetailed(src) {
        const emoji = typeof src === 'object' ? src : await this.emojisRepository.findOneByOrFail({
            id: src
        });
        return {
            id: emoji.id,
            aliases: emoji.aliases,
            name: emoji.name,
            category: emoji.category,
            host: emoji.host,
            // || emoji.originalUrl してるのは後方互換性のため（publicUrlはstringなので??はだめ）
            url: emoji.publicUrl || emoji.originalUrl,
            license: emoji.license,
            isSensitive: emoji.isSensitive,
            localOnly: emoji.localOnly,
            roleIdsThatCanBeUsedThisEmojiAsReaction: emoji.roleIdsThatCanBeUsedThisEmojiAsReaction
        };
    }
    packDetailedMany(emojis) {
        return Promise.all(emojis.map((x)=>this.packDetailed(x)));
    }
    async packDetailedAdmin(src, hint) {
        const emoji = typeof src === 'object' ? src : await this.emojisRepository.findOneByOrFail({
            id: src
        });
        const roles = Array.of();
        if (emoji.roleIdsThatCanBeUsedThisEmojiAsReaction.length > 0) {
            if (hint?.roles) {
                const hintRoles = hint.roles;
                roles.push(...emoji.roleIdsThatCanBeUsedThisEmojiAsReaction.filter((x)=>hintRoles.has(x)).map((x)=>hintRoles.get(x)));
            } else {
                roles.push(...await this.rolesRepository.findBy({
                    id: In(emoji.roleIdsThatCanBeUsedThisEmojiAsReaction)
                }));
            }
            roles.sort((a, b)=>{
                if (a.displayOrder !== b.displayOrder) {
                    return b.displayOrder - a.displayOrder;
                }
                return a.id.localeCompare(b.id);
            });
        }
        return {
            id: emoji.id,
            updatedAt: emoji.updatedAt?.toISOString() ?? null,
            name: emoji.name,
            host: emoji.host,
            uri: emoji.uri,
            type: emoji.type,
            aliases: emoji.aliases,
            category: emoji.category,
            publicUrl: emoji.publicUrl,
            originalUrl: emoji.originalUrl,
            license: emoji.license,
            localOnly: emoji.localOnly,
            isSensitive: emoji.isSensitive,
            roleIdsThatCanBeUsedThisEmojiAsReaction: roles.map((it)=>({
                    id: it.id,
                    name: it.name
                }))
        };
    }
    async packDetailedAdminMany(emojis, hint) {
        // IDのみの要素をピックアップし、DBからレコードを取り出して他の値を補完する
        const emojiEntities = emojis.filter((x)=>typeof x === 'object');
        const emojiIdOnlyList = emojis.filter((x)=>typeof x === 'string');
        if (emojiIdOnlyList.length > 0) {
            emojiEntities.push(...await this.emojisRepository.findBy({
                id: In(emojiIdOnlyList)
            }));
        }
        // 特定ロール専用の絵文字である場合、そのロール情報をあらかじめまとめて取得しておく（pack側で都度取得も出来るが負荷が高いので）
        let hintRoles;
        if (hint?.roles) {
            hintRoles = hint.roles;
        } else {
            const roles = Array.of();
            const roleIds = [
                ...new Set(emojiEntities.flatMap((x)=>x.roleIdsThatCanBeUsedThisEmojiAsReaction))
            ];
            if (roleIds.length > 0) {
                roles.push(...await this.rolesRepository.findBy({
                    id: In(roleIds)
                }));
            }
            hintRoles = new Map(roles.map((x)=>[
                    x.id,
                    x
                ]));
        }
        return Promise.all(emojis.map((x)=>this.packDetailedAdmin(x, {
                roles: hintRoles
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
], EmojiEntityService.prototype, "packSimple", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], EmojiEntityService.prototype, "packSimpleMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], EmojiEntityService.prototype, "packDetailed", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array
    ]),
    _ts_metadata("design:returntype", typeof Promise === "undefined" ? Object : Promise)
], EmojiEntityService.prototype, "packDetailedMany", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], EmojiEntityService.prototype, "packDetailedAdmin", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], EmojiEntityService.prototype, "packDetailedAdminMany", null);
EmojiEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.emojisRepository)),
    _ts_param(1, Inject(DI.rolesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof RolesRepository === "undefined" ? Object : RolesRepository
    ])
], EmojiEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL0Vtb2ppRW50aXR5U2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSW4gfSBmcm9tICd0eXBlb3JtJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgRW1vamlzUmVwb3NpdG9yeSwgTWlSb2xlLCBSb2xlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnQC9taXNjL2pzb24tc2NoZW1hLmpzJztcbmltcG9ydCB0eXBlIHsgTWlFbW9qaSB9IGZyb20gJ0AvbW9kZWxzL0Vtb2ppLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIEVtb2ppRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZW1vamlzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGVtb2ppc1JlcG9zaXRvcnk6IEVtb2ppc1JlcG9zaXRvcnksXG5cdFx0QEluamVjdChESS5yb2xlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByb2xlc1JlcG9zaXRvcnk6IFJvbGVzUmVwb3NpdG9yeSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2tTaW1wbGUoXG5cdFx0c3JjOiBNaUVtb2ppWydpZCddIHwgTWlFbW9qaSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0Vtb2ppU2ltcGxlJz4+IHtcblx0XHRjb25zdCBlbW9qaSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0YWxpYXNlczogZW1vamkuYWxpYXNlcyxcblx0XHRcdG5hbWU6IGVtb2ppLm5hbWUsXG5cdFx0XHRjYXRlZ29yeTogZW1vamkuY2F0ZWdvcnksXG5cdFx0XHQvLyB8fCBlbW9qaS5vcmlnaW5hbFVybCDjgZfjgabjgovjga7jga/lvozmlrnkupLmj5vmgKfjga7jgZ/jgoHvvIhwdWJsaWNVcmzjga9zdHJpbmfjgarjga7jgac/P+OBr+OBoOOCge+8iVxuXHRcdFx0dXJsOiBlbW9qaS5wdWJsaWNVcmwgfHwgZW1vamkub3JpZ2luYWxVcmwsXG5cdFx0XHRsb2NhbE9ubHk6IGVtb2ppLmxvY2FsT25seSA/IHRydWUgOiB1bmRlZmluZWQsXG5cdFx0XHRpc1NlbnNpdGl2ZTogZW1vamkuaXNTZW5zaXRpdmUgPyB0cnVlIDogdW5kZWZpbmVkLFxuXHRcdFx0cm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uOiBlbW9qaS5yb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24ubGVuZ3RoID4gMCA/IGVtb2ppLnJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbiA6IHVuZGVmaW5lZCxcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBwYWNrU2ltcGxlTWFueShcblx0XHRlbW9qaXM6IChNaUVtb2ppWydpZCddIHwgTWlFbW9qaSlbXSxcblx0KSB7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKGVtb2ppcy5tYXAoeCA9PiB0aGlzLnBhY2tTaW1wbGUoeCkpKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja0RldGFpbGVkKFxuXHRcdHNyYzogTWlFbW9qaVsnaWQnXSB8IE1pRW1vamksXG5cdCk6IFByb21pc2U8UGFja2VkPCdFbW9qaURldGFpbGVkJz4+IHtcblx0XHRjb25zdCBlbW9qaSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IGVtb2ppLmlkLFxuXHRcdFx0YWxpYXNlczogZW1vamkuYWxpYXNlcyxcblx0XHRcdG5hbWU6IGVtb2ppLm5hbWUsXG5cdFx0XHRjYXRlZ29yeTogZW1vamkuY2F0ZWdvcnksXG5cdFx0XHRob3N0OiBlbW9qaS5ob3N0LFxuXHRcdFx0Ly8gfHwgZW1vamkub3JpZ2luYWxVcmwg44GX44Gm44KL44Gu44Gv5b6M5pa55LqS5o+b5oCn44Gu44Gf44KB77yIcHVibGljVXJs44Gvc3RyaW5n44Gq44Gu44GnPz/jga/jgaDjgoHvvIlcblx0XHRcdHVybDogZW1vamkucHVibGljVXJsIHx8IGVtb2ppLm9yaWdpbmFsVXJsLFxuXHRcdFx0bGljZW5zZTogZW1vamkubGljZW5zZSxcblx0XHRcdGlzU2Vuc2l0aXZlOiBlbW9qaS5pc1NlbnNpdGl2ZSxcblx0XHRcdGxvY2FsT25seTogZW1vamkubG9jYWxPbmx5LFxuXHRcdFx0cm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uOiBlbW9qaS5yb2xlSWRzVGhhdENhbkJlVXNlZFRoaXNFbW9qaUFzUmVhY3Rpb24sXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgcGFja0RldGFpbGVkTWFueShcblx0XHRlbW9qaXM6IChNaUVtb2ppWydpZCddIHwgTWlFbW9qaSlbXSxcblx0KTogUHJvbWlzZTxQYWNrZWQ8J0Vtb2ppRGV0YWlsZWQnPltdPiB7XG5cdFx0cmV0dXJuIFByb21pc2UuYWxsKGVtb2ppcy5tYXAoeCA9PiB0aGlzLnBhY2tEZXRhaWxlZCh4KSkpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBwYWNrRGV0YWlsZWRBZG1pbihcblx0XHRzcmM6IE1pRW1vamlbJ2lkJ10gfCBNaUVtb2ppLFxuXHRcdGhpbnQ/OiB7XG5cdFx0XHRyb2xlcz86IE1hcDxNaVJvbGVbJ2lkJ10sIE1pUm9sZT5cblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnRW1vamlEZXRhaWxlZEFkbWluJz4+IHtcblx0XHRjb25zdCBlbW9qaSA9IHR5cGVvZiBzcmMgPT09ICdvYmplY3QnID8gc3JjIDogYXdhaXQgdGhpcy5lbW9qaXNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7IGlkOiBzcmMgfSk7XG5cblx0XHRjb25zdCByb2xlcyA9IEFycmF5Lm9mPE1pUm9sZT4oKTtcblx0XHRpZiAoZW1vamkucm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uLmxlbmd0aCA+IDApIHtcblx0XHRcdGlmIChoaW50Py5yb2xlcykge1xuXHRcdFx0XHRjb25zdCBoaW50Um9sZXMgPSBoaW50LnJvbGVzO1xuXHRcdFx0XHRyb2xlcy5wdXNoKFxuXHRcdFx0XHRcdC4uLmVtb2ppLnJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvblxuXHRcdFx0XHRcdFx0LmZpbHRlcih4ID0+IGhpbnRSb2xlcy5oYXMoeCkpXG5cdFx0XHRcdFx0XHQubWFwKHggPT4gaGludFJvbGVzLmdldCh4KSEpLFxuXHRcdFx0XHQpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cm9sZXMucHVzaChcblx0XHRcdFx0XHQuLi5hd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kQnkoeyBpZDogSW4oZW1vamkucm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uKSB9KSxcblx0XHRcdFx0KTtcblx0XHRcdH1cblxuXHRcdFx0cm9sZXMuc29ydCgoYSwgYikgPT4ge1xuXHRcdFx0XHRpZiAoYS5kaXNwbGF5T3JkZXIgIT09IGIuZGlzcGxheU9yZGVyKSB7XG5cdFx0XHRcdFx0cmV0dXJuIGIuZGlzcGxheU9yZGVyIC0gYS5kaXNwbGF5T3JkZXI7XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRyZXR1cm4gYS5pZC5sb2NhbGVDb21wYXJlKGIuaWQpO1xuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIHtcblx0XHRcdGlkOiBlbW9qaS5pZCxcblx0XHRcdHVwZGF0ZWRBdDogZW1vamkudXBkYXRlZEF0Py50b0lTT1N0cmluZygpID8/IG51bGwsXG5cdFx0XHRuYW1lOiBlbW9qaS5uYW1lLFxuXHRcdFx0aG9zdDogZW1vamkuaG9zdCxcblx0XHRcdHVyaTogZW1vamkudXJpLFxuXHRcdFx0dHlwZTogZW1vamkudHlwZSxcblx0XHRcdGFsaWFzZXM6IGVtb2ppLmFsaWFzZXMsXG5cdFx0XHRjYXRlZ29yeTogZW1vamkuY2F0ZWdvcnksXG5cdFx0XHRwdWJsaWNVcmw6IGVtb2ppLnB1YmxpY1VybCxcblx0XHRcdG9yaWdpbmFsVXJsOiBlbW9qaS5vcmlnaW5hbFVybCxcblx0XHRcdGxpY2Vuc2U6IGVtb2ppLmxpY2Vuc2UsXG5cdFx0XHRsb2NhbE9ubHk6IGVtb2ppLmxvY2FsT25seSxcblx0XHRcdGlzU2Vuc2l0aXZlOiBlbW9qaS5pc1NlbnNpdGl2ZSxcblx0XHRcdHJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbjogcm9sZXMubWFwKGl0ID0+ICh7IGlkOiBpdC5pZCwgbmFtZTogaXQubmFtZSB9KSksXG5cdFx0fTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFja0RldGFpbGVkQWRtaW5NYW55KFxuXHRcdGVtb2ppczogTWlFbW9qaVsnaWQnXVtdIHwgTWlFbW9qaVtdLFxuXHRcdGhpbnQ/OiB7XG5cdFx0XHRyb2xlcz86IE1hcDxNaVJvbGVbJ2lkJ10sIE1pUm9sZT5cblx0XHR9LFxuXHQpOiBQcm9taXNlPFBhY2tlZDwnRW1vamlEZXRhaWxlZEFkbWluJz5bXT4ge1xuXHRcdC8vIElE44Gu44G/44Gu6KaB57Sg44KS44OU44OD44Kv44Ki44OD44OX44GX44CBRELjgYvjgonjg6zjgrPjg7zjg4njgpLlj5bjgorlh7rjgZfjgabku5bjga7lgKTjgpLoo5zlrozjgZnjgotcblx0XHRjb25zdCBlbW9qaUVudGl0aWVzID0gZW1vamlzLmZpbHRlcih4ID0+IHR5cGVvZiB4ID09PSAnb2JqZWN0JykgYXMgTWlFbW9qaVtdO1xuXHRcdGNvbnN0IGVtb2ppSWRPbmx5TGlzdCA9IGVtb2ppcy5maWx0ZXIoeCA9PiB0eXBlb2YgeCA9PT0gJ3N0cmluZycpIGFzIHN0cmluZ1tdO1xuXHRcdGlmIChlbW9qaUlkT25seUxpc3QubGVuZ3RoID4gMCkge1xuXHRcdFx0ZW1vamlFbnRpdGllcy5wdXNoKC4uLmF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS5maW5kQnkoeyBpZDogSW4oZW1vamlJZE9ubHlMaXN0KSB9KSk7XG5cdFx0fVxuXG5cdFx0Ly8g54m55a6a44Ot44O844Or5bCC55So44Gu57W15paH5a2X44Gn44GC44KL5aC05ZCI44CB44Gd44Gu44Ot44O844Or5oOF5aCx44KS44GC44KJ44GL44GY44KB44G+44Go44KB44Gm5Y+W5b6X44GX44Gm44GK44GP77yIcGFja+WBtOOBp+mDveW6puWPluW+l+OCguWHuuadpeOCi+OBjOiyoOiNt+OBjOmrmOOBhOOBruOBp++8iVxuXHRcdGxldCBoaW50Um9sZXM6IE1hcDxNaVJvbGVbJ2lkJ10sIE1pUm9sZT47XG5cdFx0aWYgKGhpbnQ/LnJvbGVzKSB7XG5cdFx0XHRoaW50Um9sZXMgPSBoaW50LnJvbGVzO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRjb25zdCByb2xlcyA9IEFycmF5Lm9mPE1pUm9sZT4oKTtcblx0XHRcdGNvbnN0IHJvbGVJZHMgPSBbLi4ubmV3IFNldChlbW9qaUVudGl0aWVzLmZsYXRNYXAoeCA9PiB4LnJvbGVJZHNUaGF0Q2FuQmVVc2VkVGhpc0Vtb2ppQXNSZWFjdGlvbikpXTtcblx0XHRcdGlmIChyb2xlSWRzLmxlbmd0aCA+IDApIHtcblx0XHRcdFx0cm9sZXMucHVzaCguLi5hd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kQnkoeyBpZDogSW4ocm9sZUlkcykgfSkpO1xuXHRcdFx0fVxuXG5cdFx0XHRoaW50Um9sZXMgPSBuZXcgTWFwKHJvbGVzLm1hcCh4ID0+IFt4LmlkLCB4XSkpO1xuXHRcdH1cblxuXHRcdHJldHVybiBQcm9taXNlLmFsbChlbW9qaXMubWFwKHggPT4gdGhpcy5wYWNrRGV0YWlsZWRBZG1pbih4LCB7IHJvbGVzOiBoaW50Um9sZXMgfSkpKTtcblx0fVxufVxuXG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkluIiwiREkiLCJiaW5kVGhpcyIsIkVtb2ppRW50aXR5U2VydmljZSIsImVtb2ppc1JlcG9zaXRvcnkiLCJyb2xlc1JlcG9zaXRvcnkiLCJwYWNrU2ltcGxlIiwic3JjIiwiZW1vamkiLCJmaW5kT25lQnlPckZhaWwiLCJpZCIsImFsaWFzZXMiLCJuYW1lIiwiY2F0ZWdvcnkiLCJ1cmwiLCJwdWJsaWNVcmwiLCJvcmlnaW5hbFVybCIsImxvY2FsT25seSIsInVuZGVmaW5lZCIsImlzU2Vuc2l0aXZlIiwicm9sZUlkc1RoYXRDYW5CZVVzZWRUaGlzRW1vamlBc1JlYWN0aW9uIiwibGVuZ3RoIiwicGFja1NpbXBsZU1hbnkiLCJlbW9qaXMiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwieCIsInBhY2tEZXRhaWxlZCIsImhvc3QiLCJsaWNlbnNlIiwicGFja0RldGFpbGVkTWFueSIsInBhY2tEZXRhaWxlZEFkbWluIiwiaGludCIsInJvbGVzIiwiQXJyYXkiLCJvZiIsImhpbnRSb2xlcyIsInB1c2giLCJmaWx0ZXIiLCJoYXMiLCJnZXQiLCJmaW5kQnkiLCJzb3J0IiwiYSIsImIiLCJkaXNwbGF5T3JkZXIiLCJsb2NhbGVDb21wYXJlIiwidXBkYXRlZEF0IiwidG9JU09TdHJpbmciLCJ1cmkiLCJ0eXBlIiwiaXQiLCJwYWNrRGV0YWlsZWRBZG1pbk1hbnkiLCJlbW9qaUVudGl0aWVzIiwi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