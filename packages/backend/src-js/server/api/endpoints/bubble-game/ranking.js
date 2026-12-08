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
import { MoreThan } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
export const meta = {
    allowGet: true,
    cacheSec: 60,
    errors: {},
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                id: {
                    type: 'string',
                    format: 'misskey:id',
                    optional: false,
                    nullable: false
                },
                score: {
                    type: 'integer',
                    optional: false,
                    nullable: false
                },
                user: {
                    type: 'object',
                    optional: true,
                    nullable: false,
                    ref: 'UserLite'
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        gameMode: {
            type: 'string'
        }
    },
    required: [
        'gameMode'
    ]
};
export default class _class extends Endpoint {
    bubbleGameRecordsRepository;
    userEntityService;
    constructor(bubbleGameRecordsRepository, userEntityService){
        super(meta, paramDef, async (ps)=>{
            const records = await this.bubbleGameRecordsRepository.find({
                where: {
                    gameMode: ps.gameMode,
                    seededAt: MoreThan(new Date(Date.now() - 1000 * 60 * 60 * 24 * 7))
                },
                order: {
                    score: 'DESC'
                },
                take: 10,
                relations: [
                    'user'
                ]
            });
            const users = await this.userEntityService.packMany(records.map((r)=>r.user), null);
            return records.map((r)=>({
                    id: r.id,
                    score: r.score,
                    user: users.find((u)=>u.id === r.user.id)
                }));
        }), this.bubbleGameRecordsRepository = bubbleGameRecordsRepository, this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.bubbleGameRecordsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof BubbleGameRecordsRepository === "undefined" ? Object : BubbleGameRecordsRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9idWJibGUtZ2FtZS9yYW5raW5nLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBNb3JlVGhhbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEJ1YmJsZUdhbWVSZWNvcmRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0YWxsb3dHZXQ6IHRydWUsXG5cdGNhY2hlU2VjOiA2MCxcblxuXHRlcnJvcnM6IHtcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0c2NvcmU6IHtcblx0XHRcdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHVzZXI6IHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRnYW1lTW9kZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydnYW1lTW9kZSddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYnViYmxlR2FtZVJlY29yZHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYnViYmxlR2FtZVJlY29yZHNSZXBvc2l0b3J5OiBCdWJibGVHYW1lUmVjb3Jkc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcykgPT4ge1xuXHRcdFx0Y29uc3QgcmVjb3JkcyA9IGF3YWl0IHRoaXMuYnViYmxlR2FtZVJlY29yZHNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHR3aGVyZToge1xuXHRcdFx0XHRcdGdhbWVNb2RlOiBwcy5nYW1lTW9kZSxcblx0XHRcdFx0XHRzZWVkZWRBdDogTW9yZVRoYW4obmV3IERhdGUoRGF0ZS5ub3coKSAtIDEwMDAgKiA2MCAqIDYwICogMjQgKiA3KSksXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG9yZGVyOiB7XG5cdFx0XHRcdFx0c2NvcmU6ICdERVNDJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dGFrZTogMTAsXG5cdFx0XHRcdHJlbGF0aW9uczogWyd1c2VyJ10sXG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgdXNlcnMgPSBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHJlY29yZHMubWFwKHIgPT4gci51c2VyISksIG51bGwpO1xuXG5cdFx0XHRyZXR1cm4gcmVjb3Jkcy5tYXAociA9PiAoe1xuXHRcdFx0XHRpZDogci5pZCxcblx0XHRcdFx0c2NvcmU6IHIuc2NvcmUsXG5cdFx0XHRcdHVzZXI6IHVzZXJzLmZpbmQodSA9PiB1LmlkID09PSByLnVzZXIhLmlkKSxcblx0XHRcdH0pKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJNb3JlVGhhbiIsIkVuZHBvaW50IiwiREkiLCJVc2VyRW50aXR5U2VydmljZSIsIm1ldGEiLCJhbGxvd0dldCIsImNhY2hlU2VjIiwiZXJyb3JzIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInByb3BlcnRpZXMiLCJpZCIsImZvcm1hdCIsInNjb3JlIiwidXNlciIsInJlZiIsInBhcmFtRGVmIiwiZ2FtZU1vZGUiLCJyZXF1aXJlZCIsImJ1YmJsZUdhbWVSZWNvcmRzUmVwb3NpdG9yeSIsInVzZXJFbnRpdHlTZXJ2aWNlIiwicHMiLCJyZWNvcmRzIiwiZmluZCIsIndoZXJlIiwic2VlZGVkQXQiLCJEYXRlIiwibm93Iiwib3JkZXIiLCJ0YWtlIiwicmVsYXRpb25zIiwidXNlcnMiLCJwYWNrTWFueSIsIm1hcCIsInIiLCJ1Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsVUFBVTtBQUNuQyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsaUJBQWlCLFFBQVEsaURBQXVDO0FBRXpFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsVUFBVTtJQUNWQyxVQUFVO0lBRVZDLFFBQVEsQ0FDUjtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxZQUFZO2dCQUNYQyxJQUFJO29CQUNITCxNQUFNO29CQUFVTSxRQUFRO29CQUN4QkwsVUFBVTtvQkFBT0MsVUFBVTtnQkFDNUI7Z0JBQ0FLLE9BQU87b0JBQ05QLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7Z0JBQzVCO2dCQUNBTSxNQUFNO29CQUNMUixNQUFNO29CQUNOQyxVQUFVO29CQUFNQyxVQUFVO29CQUMxQk8sS0FBSztnQkFDTjtZQUNEO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJWLE1BQU07SUFDTkksWUFBWTtRQUNYTyxVQUFVO1lBQUVYLE1BQU07UUFBUztJQUM1QjtJQUNBWSxVQUFVO1FBQUM7S0FBVztBQUN2QixFQUFXO0FBR1gsZUFBZSxxQkFBY3BCOzs7SUFDNUIsWUFDQyxBQUNRcUIsMkJBQXdELEVBRWhFLEFBQVFDLGlCQUFvQyxDQUMzQztRQUNELEtBQUssQ0FBQ25CLE1BQU1lLFVBQVUsT0FBT0s7WUFDNUIsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ0gsMkJBQTJCLENBQUNJLElBQUksQ0FBQztnQkFDM0RDLE9BQU87b0JBQ05QLFVBQVVJLEdBQUdKLFFBQVE7b0JBQ3JCUSxVQUFVNUIsU0FBUyxJQUFJNkIsS0FBS0EsS0FBS0MsR0FBRyxLQUFLLE9BQU8sS0FBSyxLQUFLLEtBQUs7Z0JBQ2hFO2dCQUNBQyxPQUFPO29CQUNOZixPQUFPO2dCQUNSO2dCQUNBZ0IsTUFBTTtnQkFDTkMsV0FBVztvQkFBQztpQkFBTztZQUNwQjtZQUVBLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNYLGlCQUFpQixDQUFDWSxRQUFRLENBQUNWLFFBQVFXLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRXBCLElBQUksR0FBSTtZQUUvRSxPQUFPUSxRQUFRVyxHQUFHLENBQUNDLENBQUFBLElBQU0sQ0FBQTtvQkFDeEJ2QixJQUFJdUIsRUFBRXZCLEVBQUU7b0JBQ1JFLE9BQU9xQixFQUFFckIsS0FBSztvQkFDZEMsTUFBTWlCLE1BQU1SLElBQUksQ0FBQ1ksQ0FBQUEsSUFBS0EsRUFBRXhCLEVBQUUsS0FBS3VCLEVBQUVwQixJQUFJLENBQUVILEVBQUU7Z0JBQzFDLENBQUE7UUFDRCxTQXhCUVEsOEJBQUFBLGtDQUVBQyxvQkFBQUE7SUF1QlQ7QUFDRDs7OzJCQTNCYUQifQ==