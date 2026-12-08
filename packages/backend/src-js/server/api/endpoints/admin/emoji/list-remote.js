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
import { UtilityService } from "../../../../../core/UtilityService.js";
import { EmojiEntityService } from "../../../../../core/entities/EmojiEntityService.js";
import { DI } from "../../../../../di-symbols.js";
import { sqlLikeEscape } from "../../../../../misc/sql-like-escape.js";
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
        host: {
            type: 'string',
            nullable: true,
            default: null,
            description: 'Use `null` to represent the local host.'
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
    utilityService;
    queryService;
    emojiEntityService;
    constructor(emojisRepository, utilityService, queryService, emojiEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const q = this.queryService.makePaginationQuery(this.emojisRepository.createQueryBuilder('emoji'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate);
            if (ps.host == null) {
                q.andWhere('emoji.host IS NOT NULL');
            } else {
                q.andWhere('emoji.host = :host', {
                    host: this.utilityService.toPuny(ps.host)
                });
            }
            if (ps.query) {
                q.andWhere('emoji.name like :query', {
                    query: '%' + sqlLikeEscape(ps.query) + '%'
                });
            }
            const emojis = await q.orderBy('emoji.id', 'DESC').limit(ps.limit).getMany();
            return this.emojiEntityService.packDetailedMany(emojis);
        }), this.emojisRepository = emojisRepository, this.utilityService = utilityService, this.queryService = queryService, this.emojiEntityService = emojiEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof EmojiEntityService === "undefined" ? Object : EmojiEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9lbW9qaS9saXN0LXJlbW90ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEVtb2ppc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgRW1vamlFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0Vtb2ppRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBzcWxMaWtlRXNjYXBlIH0gZnJvbSAnQC9taXNjL3NxbC1saWtlLWVzY2FwZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2Nhbk1hbmFnZUN1c3RvbUVtb2ppcycsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOmVtb2ppJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHJlZjogJ0Vtb2ppRGV0YWlsZWQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cXVlcnk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBkZWZhdWx0OiBudWxsIH0sXG5cdFx0aG9zdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGRlZmF1bHQ6IG51bGwsXG5cdFx0XHRkZXNjcmlwdGlvbjogJ1VzZSBgbnVsbGAgdG8gcmVwcmVzZW50IHRoZSBsb2NhbCBob3N0LicsXG5cdFx0fSxcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZW1vamlzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGVtb2ppc1JlcG9zaXRvcnk6IEVtb2ppc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZW1vamlFbnRpdHlTZXJ2aWNlOiBFbW9qaUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLmVtb2ppc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdlbW9qaScpLCBwcy5zaW5jZUlkLCBwcy51bnRpbElkLCBwcy5zaW5jZURhdGUsIHBzLnVudGlsRGF0ZSk7XG5cblx0XHRcdGlmIChwcy5ob3N0ID09IG51bGwpIHtcblx0XHRcdFx0cS5hbmRXaGVyZSgnZW1vamkuaG9zdCBJUyBOT1QgTlVMTCcpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0cS5hbmRXaGVyZSgnZW1vamkuaG9zdCA9IDpob3N0JywgeyBob3N0OiB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShwcy5ob3N0KSB9KTtcblx0XHRcdH1cblxuXHRcdFx0aWYgKHBzLnF1ZXJ5KSB7XG5cdFx0XHRcdHEuYW5kV2hlcmUoJ2Vtb2ppLm5hbWUgbGlrZSA6cXVlcnknLCB7IHF1ZXJ5OiAnJScgKyBzcWxMaWtlRXNjYXBlKHBzLnF1ZXJ5KSArICclJyB9KTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgZW1vamlzID0gYXdhaXQgcVxuXHRcdFx0XHQub3JkZXJCeSgnZW1vamkuaWQnLCAnREVTQycpXG5cdFx0XHRcdC5saW1pdChwcy5saW1pdClcblx0XHRcdFx0LmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZE1hbnkoZW1vamlzKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIlV0aWxpdHlTZXJ2aWNlIiwiRW1vamlFbnRpdHlTZXJ2aWNlIiwiREkiLCJzcWxMaWtlRXNjYXBlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVkUm9sZVBvbGljeSIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicXVlcnkiLCJkZWZhdWx0IiwiaG9zdCIsImRlc2NyaXB0aW9uIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwicmVxdWlyZWQiLCJlbW9qaXNSZXBvc2l0b3J5IiwidXRpbGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJlbW9qaUVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicSIsIm1ha2VQYWdpbmF0aW9uUXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsInRvUHVueSIsImVtb2ppcyIsIm9yZGVyQnkiLCJnZXRNYW55IiwicGFja0RldGFpbGVkTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxZQUFZLFFBQVEsc0NBQXlCO0FBQ3RELFNBQVNDLGNBQWMsUUFBUSx3Q0FBMkI7QUFDMUQsU0FBU0Msa0JBQWtCLFFBQVEscURBQXdDO0FBQzNFLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsYUFBYSxRQUFRLHlDQUE0QjtBQUUxRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOSSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxPQUFPO1lBQUVQLE1BQU07WUFBVUUsVUFBVTtZQUFNTSxTQUFTO1FBQUs7UUFDdkRDLE1BQU07WUFDTFQsTUFBTTtZQUNORSxVQUFVO1lBQ1ZNLFNBQVM7WUFDVEUsYUFBYTtRQUNkO1FBQ0FDLE9BQU87WUFBRVgsTUFBTTtZQUFXWSxTQUFTO1lBQUdDLFNBQVM7WUFBS0wsU0FBUztRQUFHO1FBQ2hFTSxTQUFTO1lBQUVkLE1BQU07WUFBVWUsUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUVoQixNQUFNO1lBQVVlLFFBQVE7UUFBYTtRQUNoREUsV0FBVztZQUFFakIsTUFBTTtRQUFVO1FBQzdCa0IsV0FBVztZQUFFbEIsTUFBTTtRQUFVO0lBQzlCO0lBQ0FtQixVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBYy9COzs7OztJQUM1QixZQUNDLEFBQ1FnQyxnQkFBa0MsRUFFMUMsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMsWUFBMEIsRUFDbEMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDN0IsTUFBTVcsVUFBVSxPQUFPbUIsSUFBSUM7WUFDaEMsTUFBTUMsSUFBSSxJQUFJLENBQUNKLFlBQVksQ0FBQ0ssbUJBQW1CLENBQUMsSUFBSSxDQUFDUCxnQkFBZ0IsQ0FBQ1Esa0JBQWtCLENBQUMsVUFBVUosR0FBR1YsT0FBTyxFQUFFVSxHQUFHUixPQUFPLEVBQUVRLEdBQUdQLFNBQVMsRUFBRU8sR0FBR04sU0FBUztZQUVySixJQUFJTSxHQUFHZixJQUFJLElBQUksTUFBTTtnQkFDcEJpQixFQUFFRyxRQUFRLENBQUM7WUFDWixPQUFPO2dCQUNOSCxFQUFFRyxRQUFRLENBQUMsc0JBQXNCO29CQUFFcEIsTUFBTSxJQUFJLENBQUNZLGNBQWMsQ0FBQ1MsTUFBTSxDQUFDTixHQUFHZixJQUFJO2dCQUFFO1lBQzlFO1lBRUEsSUFBSWUsR0FBR2pCLEtBQUssRUFBRTtnQkFDYm1CLEVBQUVHLFFBQVEsQ0FBQywwQkFBMEI7b0JBQUV0QixPQUFPLE1BQU1kLGNBQWMrQixHQUFHakIsS0FBSyxJQUFJO2dCQUFJO1lBQ25GO1lBRUEsTUFBTXdCLFNBQVMsTUFBTUwsRUFDbkJNLE9BQU8sQ0FBQyxZQUFZLFFBQ3BCckIsS0FBSyxDQUFDYSxHQUFHYixLQUFLLEVBQ2RzQixPQUFPO1lBRVQsT0FBTyxJQUFJLENBQUNWLGtCQUFrQixDQUFDVyxnQkFBZ0IsQ0FBQ0g7UUFDakQsU0F6QlFYLG1CQUFBQSx1QkFFQUMsaUJBQUFBLHFCQUNBQyxlQUFBQSxtQkFDQUMscUJBQUFBO0lBc0JUO0FBQ0Q7OzsyQkE1QmFIIn0=