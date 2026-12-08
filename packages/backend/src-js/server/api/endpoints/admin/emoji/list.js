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
import { Endpoint } from "../../../endpoint-base.js";
import { QueryService } from "../../../../../core/QueryService.js";
import { DI } from "../../../../../di-symbols.js";
import { EmojiEntityService } from "../../../../../core/entities/EmojiEntityService.js";
//import { sqlLikeEscape } from '@/misc/sql-like-escape.js';
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageCustomEmojis',
    kind: 'read:admin:emoji',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            ref: 'EmojiDetailed'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        query: {
            type: 'string',
            nullable: true,
            default: null
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    emojisRepository;
    emojiEntityService;
    queryService;
    constructor(emojisRepository, emojiEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const q = this.queryService.makePaginationQuery(this.emojisRepository.createQueryBuilder('emoji'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('emoji.host IS NULL');
            let emojis;
            if (ps.query) {
                //q.andWhere('emoji.name ILIKE :q', { q: `%${ sqlLikeEscape(ps.query) }%` });
                //const emojis = await q.limit(ps.limit).getMany();
                emojis = await q.getMany();
                const queryarry = ps.query.match(/\:([a-z0-9_]*)\:/g);
                if (queryarry) {
                    emojis = emojis.filter((emoji)=>queryarry.includes(`:${emoji.name}:`));
                } else {
                    emojis = emojis.filter((emoji)=>emoji.name.includes(ps.query) || emoji.aliases.some((a)=>a.includes(ps.query)) || emoji.category?.includes(ps.query));
                }
                emojis.splice(ps.limit + 1);
            } else {
                emojis = await q.limit(ps.limit).getMany();
            }
            return this.emojiEntityService.packDetailedMany(emojis);
        }), this.emojisRepository = emojisRepository, this.emojiEntityService = emojiEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof EmojiEntityService === "undefined" ? Object : EmojiEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgRW1vamlzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaUVtb2ppIH0gZnJvbSAnQC9tb2RlbHMvRW1vamkuanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBFbW9qaUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRW1vamlFbnRpdHlTZXJ2aWNlLmpzJztcbi8vaW1wb3J0IHsgc3FsTGlrZUVzY2FwZSB9IGZyb20gJ0AvbWlzYy9zcWwtbGlrZS1lc2NhcGUuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlZFJvbGVQb2xpY3k6ICdjYW5NYW5hZ2VDdXN0b21FbW9qaXMnLFxuXHRraW5kOiAncmVhZDphZG1pbjplbW9qaScsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRyZWY6ICdFbW9qaURldGFpbGVkJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHF1ZXJ5OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgZGVmYXVsdDogbnVsbCB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5lbW9qaXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZW1vamlzUmVwb3NpdG9yeTogRW1vamlzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZW1vamlFbnRpdHlTZXJ2aWNlOiBFbW9qaUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHEgPSB0aGlzLnF1ZXJ5U2VydmljZS5tYWtlUGFnaW5hdGlvblF1ZXJ5KHRoaXMuZW1vamlzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2Vtb2ppJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2Vtb2ppLmhvc3QgSVMgTlVMTCcpO1xuXG5cdFx0XHRsZXQgZW1vamlzOiBNaUVtb2ppW107XG5cblx0XHRcdGlmIChwcy5xdWVyeSkge1xuXHRcdFx0XHQvL3EuYW5kV2hlcmUoJ2Vtb2ppLm5hbWUgSUxJS0UgOnEnLCB7IHE6IGAlJHsgc3FsTGlrZUVzY2FwZShwcy5xdWVyeSkgfSVgIH0pO1xuXHRcdFx0XHQvL2NvbnN0IGVtb2ppcyA9IGF3YWl0IHEubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0XHRlbW9qaXMgPSBhd2FpdCBxLmdldE1hbnkoKTtcblx0XHRcdFx0Y29uc3QgcXVlcnlhcnJ5ID0gcHMucXVlcnkubWF0Y2goL1xcOihbYS16MC05X10qKVxcOi9nKTtcblxuXHRcdFx0XHRpZiAocXVlcnlhcnJ5KSB7XG5cdFx0XHRcdFx0ZW1vamlzID0gZW1vamlzLmZpbHRlcihlbW9qaSA9PlxuXHRcdFx0XHRcdFx0cXVlcnlhcnJ5LmluY2x1ZGVzKGA6JHtlbW9qaS5uYW1lfTpgKSxcblx0XHRcdFx0XHQpO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdGVtb2ppcyA9IGVtb2ppcy5maWx0ZXIoZW1vamkgPT5cblx0XHRcdFx0XHRcdGVtb2ppLm5hbWUuaW5jbHVkZXMocHMucXVlcnkhKSB8fFxuXHRcdFx0XHRcdFx0ZW1vamkuYWxpYXNlcy5zb21lKGEgPT4gYS5pbmNsdWRlcyhwcy5xdWVyeSEpKSB8fFxuXHRcdFx0XHRcdFx0ZW1vamkuY2F0ZWdvcnk/LmluY2x1ZGVzKHBzLnF1ZXJ5ISkpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdGVtb2ppcy5zcGxpY2UocHMubGltaXQgKyAxKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdGVtb2ppcyA9IGF3YWl0IHEubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZE1hbnkoZW1vamlzKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIkRJIiwiRW1vamlFbnRpdHlTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVkUm9sZVBvbGljeSIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicXVlcnkiLCJkZWZhdWx0IiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwicmVxdWlyZWQiLCJlbW9qaXNSZXBvc2l0b3J5IiwiZW1vamlFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInEiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJlbW9qaXMiLCJnZXRNYW55IiwicXVlcnlhcnJ5IiwibWF0Y2giLCJmaWx0ZXIiLCJlbW9qaSIsImluY2x1ZGVzIiwibmFtZSIsImFsaWFzZXMiLCJzb21lIiwiYSIsImNhdGVnb3J5Iiwic3BsaWNlIiwicGFja0RldGFpbGVkTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUd6RCxTQUFTQyxZQUFZLFFBQVEsc0NBQXlCO0FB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