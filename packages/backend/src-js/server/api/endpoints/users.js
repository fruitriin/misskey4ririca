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
import { Endpoint } from "../endpoint-base.js";
import { QueryService } from "../../../core/QueryService.js";
import { UserEntityService } from "../../../core/entities/UserEntityService.js";
import { DI } from "../../../di-symbols.js";
export const meta = {
    tags: [
        'users'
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
        },
        sort: {
            type: 'string',
            enum: [
                '+follower',
                '-follower',
                '+createdAt',
                '-createdAt',
                '+updatedAt',
                '-updatedAt'
            ]
        },
        state: {
            type: 'string',
            enum: [
                'all',
                'alive'
            ],
            default: 'all'
        },
        origin: {
            type: 'string',
            enum: [
                'combined',
                'local',
                'remote'
            ],
            default: 'local'
        },
        hostname: {
            type: 'string',
            nullable: true,
            default: null,
            description: 'The local host is represented with `null`.'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    usersRepository;
    userEntityService;
    queryService;
    constructor(usersRepository, userEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.usersRepository.createQueryBuilder('user').where('user.isExplorable = TRUE').andWhere('user.isSuspended = FALSE');
            switch(ps.state){
                case 'alive':
                    query.andWhere('user.updatedAt > :date', {
                        date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5)
                    });
                    break;
            }
            switch(ps.origin){
                case 'local':
                    query.andWhere('user.host IS NULL');
                    break;
                case 'remote':
                    query.andWhere('user.host IS NOT NULL');
                    break;
            }
            if (ps.hostname) {
                query.andWhere('user.host = :hostname', {
                    hostname: ps.hostname.toLowerCase()
                });
            }
            switch(ps.sort){
                case '+follower':
                    query.orderBy('user.followersCount', 'DESC');
                    break;
                case '-follower':
                    query.orderBy('user.followersCount', 'ASC');
                    break;
                case '+createdAt':
                    query.orderBy('user.id', 'DESC');
                    break;
                case '-createdAt':
                    query.orderBy('user.id', 'ASC');
                    break;
                case '+updatedAt':
                    query.andWhere('user.updatedAt IS NOT NULL').orderBy('user.updatedAt', 'DESC');
                    break;
                case '-updatedAt':
                    query.andWhere('user.updatedAt IS NOT NULL').orderBy('user.updatedAt', 'ASC');
                    break;
                default:
                    query.orderBy('user.id', 'ASC');
                    break;
            }
            if (me) this.queryService.generateMutedUserQueryForUsers(query, me);
            if (me) this.queryService.generateBlockQueryForUsers(query, me);
            query.limit(ps.limit);
            query.offset(ps.offset);
            const users = await query.getMany();
            return await this.userEntityService.packMany(users, me, {
                schema: 'UserDetailed'
            });
        }), this.usersRepository = usersRepository, this.userEntityService = userEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBVc2Vyc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUXVlcnlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXJ5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3VzZXJzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdVc2VyRGV0YWlsZWQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0b2Zmc2V0OiB7IHR5cGU6ICdpbnRlZ2VyJywgZGVmYXVsdDogMCB9LFxuXHRcdHNvcnQ6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnK2ZvbGxvd2VyJywgJy1mb2xsb3dlcicsICcrY3JlYXRlZEF0JywgJy1jcmVhdGVkQXQnLCAnK3VwZGF0ZWRBdCcsICctdXBkYXRlZEF0J10gfSxcblx0XHRzdGF0ZTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydhbGwnLCAnYWxpdmUnXSwgZGVmYXVsdDogJ2FsbCcgfSxcblx0XHRvcmlnaW46IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnY29tYmluZWQnLCAnbG9jYWwnLCAncmVtb3RlJ10sIGRlZmF1bHQ6ICdsb2NhbCcgfSxcblx0XHRob3N0bmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdGRlZmF1bHQ6IG51bGwsXG5cdFx0XHRkZXNjcmlwdGlvbjogJ1RoZSBsb2NhbCBob3N0IGlzIHJlcHJlc2VudGVkIHdpdGggYG51bGxgLicsXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIHF1ZXJ5U2VydmljZTogUXVlcnlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnVzZXJzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ3VzZXInKVxuXHRcdFx0XHQud2hlcmUoJ3VzZXIuaXNFeHBsb3JhYmxlID0gVFJVRScpXG5cdFx0XHRcdC5hbmRXaGVyZSgndXNlci5pc1N1c3BlbmRlZCA9IEZBTFNFJyk7XG5cblx0XHRcdHN3aXRjaCAocHMuc3RhdGUpIHtcblx0XHRcdFx0Y2FzZSAnYWxpdmUnOiBxdWVyeS5hbmRXaGVyZSgndXNlci51cGRhdGVkQXQgPiA6ZGF0ZScsIHsgZGF0ZTogbmV3IERhdGUoRGF0ZS5ub3coKSAtIDEwMDAgKiA2MCAqIDYwICogMjQgKiA1KSB9KTsgYnJlYWs7XG5cdFx0XHR9XG5cblx0XHRcdHN3aXRjaCAocHMub3JpZ2luKSB7XG5cdFx0XHRcdGNhc2UgJ2xvY2FsJzogcXVlcnkuYW5kV2hlcmUoJ3VzZXIuaG9zdCBJUyBOVUxMJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICdyZW1vdGUnOiBxdWVyeS5hbmRXaGVyZSgndXNlci5ob3N0IElTIE5PVCBOVUxMJyk7IGJyZWFrO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAocHMuaG9zdG5hbWUpIHtcblx0XHRcdFx0cXVlcnkuYW5kV2hlcmUoJ3VzZXIuaG9zdCA9IDpob3N0bmFtZScsIHsgaG9zdG5hbWU6IHBzLmhvc3RuYW1lLnRvTG93ZXJDYXNlKCkgfSk7XG5cdFx0XHR9XG5cblx0XHRcdHN3aXRjaCAocHMuc29ydCkge1xuXHRcdFx0XHRjYXNlICcrZm9sbG93ZXInOiBxdWVyeS5vcmRlckJ5KCd1c2VyLmZvbGxvd2Vyc0NvdW50JywgJ0RFU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJy1mb2xsb3dlcic6IHF1ZXJ5Lm9yZGVyQnkoJ3VzZXIuZm9sbG93ZXJzQ291bnQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICcrY3JlYXRlZEF0JzogcXVlcnkub3JkZXJCeSgndXNlci5pZCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctY3JlYXRlZEF0JzogcXVlcnkub3JkZXJCeSgndXNlci5pZCcsICdBU0MnKTsgYnJlYWs7XG5cdFx0XHRcdGNhc2UgJyt1cGRhdGVkQXQnOiBxdWVyeS5hbmRXaGVyZSgndXNlci51cGRhdGVkQXQgSVMgTk9UIE5VTEwnKS5vcmRlckJ5KCd1c2VyLnVwZGF0ZWRBdCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctdXBkYXRlZEF0JzogcXVlcnkuYW5kV2hlcmUoJ3VzZXIudXBkYXRlZEF0IElTIE5PVCBOVUxMJykub3JkZXJCeSgndXNlci51cGRhdGVkQXQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRkZWZhdWx0OiBxdWVyeS5vcmRlckJ5KCd1c2VyLmlkJywgJ0FTQycpOyBicmVhaztcblx0XHRcdH1cblxuXHRcdFx0aWYgKG1lKSB0aGlzLnF1ZXJ5U2VydmljZS5nZW5lcmF0ZU11dGVkVXNlclF1ZXJ5Rm9yVXNlcnMocXVlcnksIG1lKTtcblx0XHRcdGlmIChtZSkgdGhpcy5xdWVyeVNlcnZpY2UuZ2VuZXJhdGVCbG9ja1F1ZXJ5Rm9yVXNlcnMocXVlcnksIG1lKTtcblxuXHRcdFx0cXVlcnkubGltaXQocHMubGltaXQpO1xuXHRcdFx0cXVlcnkub2Zmc2V0KHBzLm9mZnNldCk7XG5cblx0XHRcdGNvbnN0IHVzZXJzID0gYXdhaXQgcXVlcnkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueSh1c2VycywgbWUsIHsgc2NoZW1hOiAnVXNlckRldGFpbGVkJyB9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJkZWZhdWx0Iiwib2Zmc2V0Iiwic29ydCIsImVudW0iLCJzdGF0ZSIsIm9yaWdpbiIsImhvc3RuYW1lIiwiZGVzY3JpcHRpb24iLCJyZXF1aXJlZCIsInVzZXJzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwicXVlcnlTZXJ2aWNlIiwicHMiLCJtZSIsInF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwid2hlcmUiLCJhbmRXaGVyZSIsImRhdGUiLCJEYXRlIiwibm93IiwidG9Mb3dlckNhc2UiLCJvcmRlckJ5IiwiZ2VuZXJhdGVNdXRlZFVzZXJRdWVyeUZvclVzZXJzIiwiZ2VuZXJhdGVCbG9ja1F1ZXJ5Rm9yVXNlcnMiLCJ1c2VycyIsImdldE1hbnkiLCJwYWNrTWFueSIsInNjaGVtYSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsU0FBU0MsUUFBUSxRQUFRLHNCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsZ0NBQXlCO0FBQ3RELFNBQVNDLGlCQUFpQixRQUFRLDhDQUF1QztBQUN6RSxTQUFTQyxFQUFFLFFBQVEseUJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxPQUFPO1lBQUVQLE1BQU07WUFBV1EsU0FBUztZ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