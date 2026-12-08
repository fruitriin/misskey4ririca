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
import { IdService } from "../../../../core/IdService.js";
import { unique } from "../../../../misc/prelude/array.js";
import { secureRndstr } from "../../../../misc/secure-rndstr.js";
import { AppEntityService } from "../../../../core/entities/AppEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'app'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'App'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string'
        },
        description: {
            type: 'string'
        },
        permission: {
            type: 'array',
            uniqueItems: true,
            items: {
                type: 'string'
            }
        },
        callbackUrl: {
            type: 'string',
            nullable: true
        }
    },
    required: [
        'name',
        'description',
        'permission'
    ]
};
export default class _class extends Endpoint {
    appsRepository;
    appEntityService;
    idService;
    constructor(appsRepository, appEntityService, idService){
        super(meta, paramDef, async (ps, me)=>{
            // Generate secret
            const secret = secureRndstr(32);
            // for backward compatibility
            const permission = unique(ps.permission.map((v)=>v.replace(/^(.+)(\/|-)(read|write)$/, '$3:$1')));
            // Create account
            const app = await this.appsRepository.insertOne({
                id: this.idService.gen(),
                userId: me ? me.id : null,
                name: ps.name,
                description: ps.description,
                permission,
                callbackUrl: ps.callbackUrl,
                secret: secret
            });
            return await this.appEntityService.pack(app, null, {
                detail: true,
                includeSecret: true
            });
        }), this.appsRepository = appsRepository, this.appEntityService = appEntityService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.appsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AppsRepository === "undefined" ? Object : AppsRepository,
        typeof AppEntityService === "undefined" ? Object : AppEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hcHAvY3JlYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQXBwc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgdW5pcXVlIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXJyYXkuanMnO1xuaW1wb3J0IHsgc2VjdXJlUm5kc3RyIH0gZnJvbSAnQC9taXNjL3NlY3VyZS1ybmRzdHIuanMnO1xuaW1wb3J0IHsgQXBwRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9BcHBFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYXBwJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0FwcCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdGRlc2NyaXB0aW9uOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0cGVybWlzc2lvbjogeyB0eXBlOiAnYXJyYXknLCB1bmlxdWVJdGVtczogdHJ1ZSwgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdH0gfSxcblx0XHRjYWxsYmFja1VybDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbmFtZScsICdkZXNjcmlwdGlvbicsICdwZXJtaXNzaW9uJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hcHBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFwcHNSZXBvc2l0b3J5OiBBcHBzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgYXBwRW50aXR5U2VydmljZTogQXBwRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Ly8gR2VuZXJhdGUgc2VjcmV0XG5cdFx0XHRjb25zdCBzZWNyZXQgPSBzZWN1cmVSbmRzdHIoMzIpO1xuXG5cdFx0XHQvLyBmb3IgYmFja3dhcmQgY29tcGF0aWJpbGl0eVxuXHRcdFx0Y29uc3QgcGVybWlzc2lvbiA9IHVuaXF1ZShwcy5wZXJtaXNzaW9uLm1hcCh2ID0+IHYucmVwbGFjZSgvXiguKykoXFwvfC0pKHJlYWR8d3JpdGUpJC8sICckMzokMScpKSk7XG5cblx0XHRcdC8vIENyZWF0ZSBhY2NvdW50XG5cdFx0XHRjb25zdCBhcHAgPSBhd2FpdCB0aGlzLmFwcHNSZXBvc2l0b3J5Lmluc2VydE9uZSh7XG5cdFx0XHRcdGlkOiB0aGlzLmlkU2VydmljZS5nZW4oKSxcblx0XHRcdFx0dXNlcklkOiBtZSA/IG1lLmlkIDogbnVsbCxcblx0XHRcdFx0bmFtZTogcHMubmFtZSxcblx0XHRcdFx0ZGVzY3JpcHRpb246IHBzLmRlc2NyaXB0aW9uLFxuXHRcdFx0XHRwZXJtaXNzaW9uLFxuXHRcdFx0XHRjYWxsYmFja1VybDogcHMuY2FsbGJhY2tVcmwsXG5cdFx0XHRcdHNlY3JldDogc2VjcmV0LFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmFwcEVudGl0eVNlcnZpY2UucGFjayhhcHAsIG51bGwsIHtcblx0XHRcdFx0ZGV0YWlsOiB0cnVlLFxuXHRcdFx0XHRpbmNsdWRlU2VjcmV0OiB0cnVlLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJJZFNlcnZpY2UiLCJ1bmlxdWUiLCJzZWN1cmVSbmRzdHIiLCJBcHBFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJuYW1lIiwiZGVzY3JpcHRpb24iLCJwZXJtaXNzaW9uIiwidW5pcXVlSXRlbXMiLCJpdGVtcyIsImNhbGxiYWNrVXJsIiwicmVxdWlyZWQiLCJhcHBzUmVwb3NpdG9yeSIsImFwcEVudGl0eVNlcnZpY2UiLCJpZFNlcnZpY2UiLCJwcyIsIm1lIiwic2VjcmV0IiwibWFwIiwidiIsInJlcGxhY2UiLCJhcHAiLCJpbnNlcnRPbmUiLCJpZCIsImdlbiIsInVzZXJJZCIsInBhY2siLCJkZXRhaWwiLCJpbmNsdWRlU2VjcmV0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLFNBQVMsUUFBUSxnQ0FBc0I7QUFDaEQsU0FBU0MsTUFBTSxRQUFRLG9DQUEwQjtBQUNqRCxTQUFTQyxZQUFZLFFBQVEsb0NBQTBCO0FBQ3ZELFNBQVNDLGdCQUFnQixRQUFRLGdEQUFzQztBQUN2RSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU07SUFFYkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsTUFBTTtZQUFFTixNQUFNO1FBQVM7UUFDdkJPLGFBQWE7WUFBRVAsTUFBTTtRQUFTO1FBQzlCUSxZQUFZO1lBQUVSLE1BQU07WUFBU1MsYUFBYTtZQUFNQyxPQUFPO2dCQUN0RFYsTUFBTTtZQUNQO1FBQUU7UUFDRlcsYUFBYTtZQUFFWCxNQUFNO1lBQVVFLFVBQVU7UUFBSztJQUMvQztJQUNBVSxVQUFVO1FBQUM7UUFBUTtRQUFlO0tBQWE7QUFDaEQsRUFBVztBQUdYLGVBQWUscUJBQWN0Qjs7OztJQUM1QixZQUNDLEFBQ1F1QixjQUE4QixFQUV0QyxBQUFRQyxnQkFBa0MsRUFDMUMsQUFBUUMsU0FBb0IsQ0FDM0I7UUFDRCxLQUFLLENBQUNuQixNQUFNUSxVQUFVLE9BQU9ZLElBQUlDO1lBQ2hDLGtCQUFrQjtZQUNsQixNQUFNQyxTQUFTekIsYUFBYTtZQUU1Qiw2QkFBNkI7WUFDN0IsTUFBTWUsYUFBYWhCLE9BQU93QixHQUFHUixVQUFVLENBQUNXLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUMsT0FBTyxDQUFDLDRCQUE0QjtZQUV2RixpQkFBaUI7WUFDakIsTUFBTUMsTUFBTSxNQUFNLElBQUksQ0FBQ1QsY0FBYyxDQUFDVSxTQUFTLENBQUM7Z0JBQy9DQyxJQUFJLElBQUksQ0FBQ1QsU0FBUyxDQUFDVSxHQUFHO2dCQUN0QkMsUUFBUVQsS0FBS0EsR0FBR08sRUFBRSxHQUFHO2dCQUNyQmxCLE1BQU1VLEdBQUdWLElBQUk7Z0JBQ2JDLGFBQWFTLEdBQUdULFdBQVc7Z0JBQzNCQztnQkFDQUcsYUFBYUssR0FBR0wsV0FBVztnQkFDM0JPLFFBQVFBO1lBQ1Q7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDSixnQkFBZ0IsQ0FBQ2EsSUFBSSxDQUFDTCxLQUFLLE1BQU07Z0JBQ2xETSxRQUFRO2dCQUNSQyxlQUFlO1lBQ2hCO1FBQ0QsU0EzQlFoQixpQkFBQUEscUJBRUFDLG1CQUFBQSx1QkFDQUMsWUFBQUE7SUF5QlQ7QUFDRDs7OzJCQTlCYUYifQ==