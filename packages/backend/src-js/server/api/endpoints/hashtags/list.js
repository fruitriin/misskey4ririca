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
import { Endpoint } from "../../endpoint-base.js";
import { HashtagEntityService } from "../../../../core/entities/HashtagEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'hashtags'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Hashtag'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        attachedToUserOnly: {
            type: 'boolean',
            default: false
        },
        attachedToLocalUserOnly: {
            type: 'boolean',
            default: false
        },
        attachedToRemoteUserOnly: {
            type: 'boolean',
            default: false
        },
        sort: {
            type: 'string',
            enum: [
                '+mentionedUsers',
                '-mentionedUsers',
                '+mentionedLocalUsers',
                '-mentionedLocalUsers',
                '+mentionedRemoteUsers',
                '-mentionedRemoteUsers',
                '+attachedUsers',
                '-attachedUsers',
                '+attachedLocalUsers',
                '-attachedLocalUsers',
                '+attachedRemoteUsers',
                '-attachedRemoteUsers'
            ]
        }
    },
    required: [
        'sort'
    ]
};
export default class _class extends Endpoint {
    hashtagsRepository;
    hashtagEntityService;
    constructor(hashtagsRepository, hashtagEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.hashtagsRepository.createQueryBuilder('tag');
            if (ps.attachedToUserOnly) query.andWhere('tag.attachedUsersCount != 0');
            if (ps.attachedToLocalUserOnly) query.andWhere('tag.attachedLocalUsersCount != 0');
            if (ps.attachedToRemoteUserOnly) query.andWhere('tag.attachedRemoteUsersCount != 0');
            switch(ps.sort){
                case '+mentionedUsers':
                    query.orderBy('tag.mentionedUsersCount', 'DESC');
                    break;
                case '-mentionedUsers':
                    query.orderBy('tag.mentionedUsersCount', 'ASC');
                    break;
                case '+mentionedLocalUsers':
                    query.orderBy('tag.mentionedLocalUsersCount', 'DESC');
                    break;
                case '-mentionedLocalUsers':
                    query.orderBy('tag.mentionedLocalUsersCount', 'ASC');
                    break;
                case '+mentionedRemoteUsers':
                    query.orderBy('tag.mentionedRemoteUsersCount', 'DESC');
                    break;
                case '-mentionedRemoteUsers':
                    query.orderBy('tag.mentionedRemoteUsersCount', 'ASC');
                    break;
                case '+attachedUsers':
                    query.orderBy('tag.attachedUsersCount', 'DESC');
                    break;
                case '-attachedUsers':
                    query.orderBy('tag.attachedUsersCount', 'ASC');
                    break;
                case '+attachedLocalUsers':
                    query.orderBy('tag.attachedLocalUsersCount', 'DESC');
                    break;
                case '-attachedLocalUsers':
                    query.orderBy('tag.attachedLocalUsersCount', 'ASC');
                    break;
                case '+attachedRemoteUsers':
                    query.orderBy('tag.attachedRemoteUsersCount', 'DESC');
                    break;
                case '-attachedRemoteUsers':
                    query.orderBy('tag.attachedRemoteUsersCount', 'ASC');
                    break;
            }
            query.select([
                'tag.name',
                'tag.mentionedUsersCount',
                'tag.mentionedLocalUsersCount',
                'tag.mentionedRemoteUsersCount',
                'tag.attachedUsersCount',
                'tag.attachedLocalUsersCount',
                'tag.attachedRemoteUsersCount'
            ]);
            const tags = await query.limit(ps.limit).getMany();
            return this.hashtagEntityService.packMany(tags);
        }), this.hashtagsRepository = hashtagsRepository, this.hashtagEntityService = hashtagEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.hashtagsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HashtagsRepository === "undefined" ? Object : HashtagsRepository,
        typeof HashtagEntityService === "undefined" ? Object : HashtagEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9oYXNodGFncy9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgSGFzaHRhZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBIYXNodGFnRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9IYXNodGFnRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2hhc2h0YWdzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdIYXNodGFnJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdGF0dGFjaGVkVG9Vc2VyT25seTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0YXR0YWNoZWRUb0xvY2FsVXNlck9ubHk6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdGF0dGFjaGVkVG9SZW1vdGVVc2VyT25seTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0c29ydDogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWycrbWVudGlvbmVkVXNlcnMnLCAnLW1lbnRpb25lZFVzZXJzJywgJyttZW50aW9uZWRMb2NhbFVzZXJzJywgJy1tZW50aW9uZWRMb2NhbFVzZXJzJywgJyttZW50aW9uZWRSZW1vdGVVc2VycycsICctbWVudGlvbmVkUmVtb3RlVXNlcnMnLCAnK2F0dGFjaGVkVXNlcnMnLCAnLWF0dGFjaGVkVXNlcnMnLCAnK2F0dGFjaGVkTG9jYWxVc2VycycsICctYXR0YWNoZWRMb2NhbFVzZXJzJywgJythdHRhY2hlZFJlbW90ZVVzZXJzJywgJy1hdHRhY2hlZFJlbW90ZVVzZXJzJ10gfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnc29ydCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuaGFzaHRhZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaGFzaHRhZ3NSZXBvc2l0b3J5OiBIYXNodGFnc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGhhc2h0YWdFbnRpdHlTZXJ2aWNlOiBIYXNodGFnRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5oYXNodGFnc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd0YWcnKTtcblxuXHRcdFx0aWYgKHBzLmF0dGFjaGVkVG9Vc2VyT25seSkgcXVlcnkuYW5kV2hlcmUoJ3RhZy5hdHRhY2hlZFVzZXJzQ291bnQgIT0gMCcpO1xuXHRcdFx0aWYgKHBzLmF0dGFjaGVkVG9Mb2NhbFVzZXJPbmx5KSBxdWVyeS5hbmRXaGVyZSgndGFnLmF0dGFjaGVkTG9jYWxVc2Vyc0NvdW50ICE9IDAnKTtcblx0XHRcdGlmIChwcy5hdHRhY2hlZFRvUmVtb3RlVXNlck9ubHkpIHF1ZXJ5LmFuZFdoZXJlKCd0YWcuYXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50ICE9IDAnKTtcblxuXHRcdFx0c3dpdGNoIChwcy5zb3J0KSB7XG5cdFx0XHRcdGNhc2UgJyttZW50aW9uZWRVc2Vycyc6IHF1ZXJ5Lm9yZGVyQnkoJ3RhZy5tZW50aW9uZWRVc2Vyc0NvdW50JywgJ0RFU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJy1tZW50aW9uZWRVc2Vycyc6IHF1ZXJ5Lm9yZGVyQnkoJ3RhZy5tZW50aW9uZWRVc2Vyc0NvdW50JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnK21lbnRpb25lZExvY2FsVXNlcnMnOiBxdWVyeS5vcmRlckJ5KCd0YWcubWVudGlvbmVkTG9jYWxVc2Vyc0NvdW50JywgJ0RFU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJy1tZW50aW9uZWRMb2NhbFVzZXJzJzogcXVlcnkub3JkZXJCeSgndGFnLm1lbnRpb25lZExvY2FsVXNlcnNDb3VudCcsICdBU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJyttZW50aW9uZWRSZW1vdGVVc2Vycyc6IHF1ZXJ5Lm9yZGVyQnkoJ3RhZy5tZW50aW9uZWRSZW1vdGVVc2Vyc0NvdW50JywgJ0RFU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJy1tZW50aW9uZWRSZW1vdGVVc2Vycyc6IHF1ZXJ5Lm9yZGVyQnkoJ3RhZy5tZW50aW9uZWRSZW1vdGVVc2Vyc0NvdW50JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnK2F0dGFjaGVkVXNlcnMnOiBxdWVyeS5vcmRlckJ5KCd0YWcuYXR0YWNoZWRVc2Vyc0NvdW50JywgJ0RFU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJy1hdHRhY2hlZFVzZXJzJzogcXVlcnkub3JkZXJCeSgndGFnLmF0dGFjaGVkVXNlcnNDb3VudCcsICdBU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJythdHRhY2hlZExvY2FsVXNlcnMnOiBxdWVyeS5vcmRlckJ5KCd0YWcuYXR0YWNoZWRMb2NhbFVzZXJzQ291bnQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLWF0dGFjaGVkTG9jYWxVc2Vycyc6IHF1ZXJ5Lm9yZGVyQnkoJ3RhZy5hdHRhY2hlZExvY2FsVXNlcnNDb3VudCcsICdBU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJythdHRhY2hlZFJlbW90ZVVzZXJzJzogcXVlcnkub3JkZXJCeSgndGFnLmF0dGFjaGVkUmVtb3RlVXNlcnNDb3VudCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctYXR0YWNoZWRSZW1vdGVVc2Vycyc6IHF1ZXJ5Lm9yZGVyQnkoJ3RhZy5hdHRhY2hlZFJlbW90ZVVzZXJzQ291bnQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0fVxuXG5cdFx0XHRxdWVyeS5zZWxlY3QoW1xuXHRcdFx0XHQndGFnLm5hbWUnLFxuXHRcdFx0XHQndGFnLm1lbnRpb25lZFVzZXJzQ291bnQnLFxuXHRcdFx0XHQndGFnLm1lbnRpb25lZExvY2FsVXNlcnNDb3VudCcsXG5cdFx0XHRcdCd0YWcubWVudGlvbmVkUmVtb3RlVXNlcnNDb3VudCcsXG5cdFx0XHRcdCd0YWcuYXR0YWNoZWRVc2Vyc0NvdW50Jyxcblx0XHRcdFx0J3RhZy5hdHRhY2hlZExvY2FsVXNlcnNDb3VudCcsXG5cdFx0XHRcdCd0YWcuYXR0YWNoZWRSZW1vdGVVc2Vyc0NvdW50Jyxcblx0XHRcdF0pO1xuXG5cdFx0XHRjb25zdCB0YWdzID0gYXdhaXQgcXVlcnkubGltaXQocHMubGltaXQpLmdldE1hbnkoKTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuaGFzaHRhZ0VudGl0eVNlcnZpY2UucGFja01hbnkodGFncyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJIYXNodGFnRW50aXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsImF0dGFjaGVkVG9Vc2VyT25seSIsImF0dGFjaGVkVG9Mb2NhbFVzZXJPbmx5IiwiYXR0YWNoZWRUb1JlbW90ZVVzZXJPbmx5Iiwic29ydCIsImVudW0iLCJyZXF1aXJlZCIsImhhc2h0YWdzUmVwb3NpdG9yeSIsImhhc2h0YWdFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJvcmRlckJ5Iiwic2VsZWN0IiwiZ2V0TWFueSIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLG9CQUFvQixRQUFRLG9EQUEwQztBQUMvRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVc7SUFFbEJDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FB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