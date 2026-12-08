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
 */ import ms from "ms";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: true,
    kind: 'read:account',
    description: 'Show users that the authenticated user might be interested to follow.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserDetailed'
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
        offset: {
            type: 'integer',
            default: 0
        }
    },
    required: []
};
export default class _class extends Endpoint {
    usersRepository;
    followingsRepository;
    userEntityService;
    queryService;
    constructor(usersRepository, followingsRepository, userEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.usersRepository.createQueryBuilder('user').where('user.isLocked = FALSE').andWhere('user.isExplorable = TRUE').andWhere('user.host IS NULL').andWhere('user.updatedAt >= :date', {
                date: new Date(Date.now() - ms('7days'))
            }).andWhere('user.id != :meId', {
                meId: me.id
            }).orderBy('user.followersCount', 'DESC');
            this.queryService.generateMutedUserQueryForUsers(query, me);
            this.queryService.generateBlockQueryForUsers(query, me);
            this.queryService.generateBlockedUserQueryForNotes(query, me);
            this.queryService.generateBlockedUserQueryForNotes(query, me, {
                noteColumn: 'renote'
            });
            const followingQuery = this.followingsRepository.createQueryBuilder('following').select('following.followeeId').where('following.followerId = :followerId', {
                followerId: me.id
            });
            query.andWhere(`user.id NOT IN (${followingQuery.getQuery()})`);
            query.setParameters(followingQuery.getParameters());
            const users = await query.limit(ps.limit).offset(ps.offset).getMany();
            return await this.userEntityService.packMany(users, me, {
                schema: 'UserDetailed'
            });
        }), this.usersRepository = usersRepository, this.followingsRepository = followingsRepository, this.userEntityService = userEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.followingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof FollowingsRepository === "undefined" ? Object : FollowingsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9yZWNvbW1lbmRhdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlcnNSZXBvc2l0b3J5LCBGb2xsb3dpbmdzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBRdWVyeVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVlcnlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsndXNlcnMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRkZXNjcmlwdGlvbjogJ1Nob3cgdXNlcnMgdGhhdCB0aGUgYXV0aGVudGljYXRlZCB1c2VyIG1pZ2h0IGJlIGludGVyZXN0ZWQgdG8gZm9sbG93LicsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1VzZXJEZXRhaWxlZCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRvZmZzZXQ6IHsgdHlwZTogJ2ludGVnZXInLCBkZWZhdWx0OiAwIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5mb2xsb3dpbmdzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGZvbGxvd2luZ3NSZXBvc2l0b3J5OiBGb2xsb3dpbmdzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXNlckVudGl0eVNlcnZpY2U6IFVzZXJFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMudXNlcnNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcigndXNlcicpXG5cdFx0XHRcdC53aGVyZSgndXNlci5pc0xvY2tlZCA9IEZBTFNFJylcblx0XHRcdFx0LmFuZFdoZXJlKCd1c2VyLmlzRXhwbG9yYWJsZSA9IFRSVUUnKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ3VzZXIuaG9zdCBJUyBOVUxMJylcblx0XHRcdFx0LmFuZFdoZXJlKCd1c2VyLnVwZGF0ZWRBdCA+PSA6ZGF0ZScsIHsgZGF0ZTogbmV3IERhdGUoRGF0ZS5ub3coKSAtIG1zKCc3ZGF5cycpKSB9KVxuXHRcdFx0XHQuYW5kV2hlcmUoJ3VzZXIuaWQgIT0gOm1lSWQnLCB7IG1lSWQ6IG1lLmlkIH0pXG5cdFx0XHRcdC5vcmRlckJ5KCd1c2VyLmZvbGxvd2Vyc0NvdW50JywgJ0RFU0MnKTtcblxuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVNdXRlZFVzZXJRdWVyeUZvclVzZXJzKHF1ZXJ5LCBtZSk7XG5cdFx0XHR0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZUJsb2NrUXVlcnlGb3JVc2VycyhxdWVyeSwgbWUpO1xuXHRcdFx0dGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVCbG9ja2VkVXNlclF1ZXJ5Rm9yTm90ZXMocXVlcnksIG1lKTtcblx0XHRcdHRoaXMucXVlcnlTZXJ2aWNlLmdlbmVyYXRlQmxvY2tlZFVzZXJRdWVyeUZvck5vdGVzKHF1ZXJ5LCBtZSwgeyBub3RlQ29sdW1uOiAncmVub3RlJyB9KTtcblxuXHRcdFx0Y29uc3QgZm9sbG93aW5nUXVlcnkgPSB0aGlzLmZvbGxvd2luZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZm9sbG93aW5nJylcblx0XHRcdFx0LnNlbGVjdCgnZm9sbG93aW5nLmZvbGxvd2VlSWQnKVxuXHRcdFx0XHQud2hlcmUoJ2ZvbGxvd2luZy5mb2xsb3dlcklkID0gOmZvbGxvd2VySWQnLCB7IGZvbGxvd2VySWQ6IG1lLmlkIH0pO1xuXG5cdFx0XHRxdWVyeVxuXHRcdFx0XHQuYW5kV2hlcmUoYHVzZXIuaWQgTk9UIElOICgkeyBmb2xsb3dpbmdRdWVyeS5nZXRRdWVyeSgpIH0pYCk7XG5cblx0XHRcdHF1ZXJ5LnNldFBhcmFtZXRlcnMoZm9sbG93aW5nUXVlcnkuZ2V0UGFyYW1ldGVycygpKTtcblxuXHRcdFx0Y29uc3QgdXNlcnMgPSBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkub2Zmc2V0KHBzLm9mZnNldCkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueSh1c2VycywgbWUsIHsgc2NoZW1hOiAnVXNlckRldGFpbGVkJyB9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm1zIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJvZmZzZXQiLCJyZXF1aXJlZCIsInVzZXJzUmVwb3NpdG9yeSIsImZvbGxvd2luZ3NSZXBvc2l0b3J5IiwidXNlckVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJ3aGVyZSIsImFuZFdoZXJlIiwiZGF0ZSIsIkRhdGUiLCJub3ciLCJtZUlkIiwiaWQiLCJvcmRlckJ5IiwiZ2VuZXJhdGVNdXRlZFVzZXJRdWVyeUZvclVzZXJzIiwiZ2VuZXJhdGVCbG9ja1F1ZXJ5Rm9yVXNlcnMiLCJnZW5lcmF0ZUJsb2NrZWRVc2VyUXVlcnlGb3JOb3RlcyIsIm5vdGVDb2x1bW4iLCJmb2xsb3dpbmdRdWVyeSIsInNlbGVjdCIsImZvbGxvd2VySWQiLCJnZXRRdWVyeSIsInNldFBhcmFtZXRlcnMiLCJnZXRQYXJhbWV0ZXJzIiwidXNlcnMiLCJnZXRNYW55Iiwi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