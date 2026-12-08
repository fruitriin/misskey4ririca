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
import { DI } from "../../../../di-symbols.js";
import { IdService } from "../../../../core/IdService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'read:admin:user-ips',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                ip: {
                    type: 'string'
                },
                createdAt: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'date-time'
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    userIpsRepository;
    idService;
    constructor(userIpsRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            const ips = await this.userIpsRepository.find({
                where: {
                    userId: ps.userId
                },
                order: {
                    id: 'DESC'
                },
                take: 30
            });
            return ips.map((x)=>({
                    ip: x.ip,
                    createdAt: x.createdAt.toISOString()
                }));
        }), this.userIpsRepository = userIpsRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userIpsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserIpsRepository === "undefined" ? Object : UserIpsRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9nZXQtdXNlci1pcHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgVXNlcklwc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVBZG1pbjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46dXNlci1pcHMnLFxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRpcDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJJcHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcklwc1JlcG9zaXRvcnk6IFVzZXJJcHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGlwcyA9IGF3YWl0IHRoaXMudXNlcklwc1JlcG9zaXRvcnkuZmluZCh7XG5cdFx0XHRcdHdoZXJlOiB7IHVzZXJJZDogcHMudXNlcklkIH0sXG5cdFx0XHRcdG9yZGVyOiB7IGlkOiAnREVTQycgfSxcblx0XHRcdFx0dGFrZTogMzAsXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIGlwcy5tYXAoeCA9PiAoe1xuXHRcdFx0XHRpcDogeC5pcCxcblx0XHRcdFx0Y3JlYXRlZEF0OiB4LmNyZWF0ZWRBdC50b0lTT1N0cmluZygpLFxuXHRcdFx0fSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJJZFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZUFkbWluIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJwcm9wZXJ0aWVzIiwiaXAiLCJjcmVhdGVkQXQiLCJmb3JtYXQiLCJwYXJhbURlZiIsInVzZXJJZCIsInJlcXVpcmVkIiwidXNlcklwc1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJwcyIsIm1lIiwiaXBzIiwiZmluZCIsIndoZXJlIiwib3JkZXIiLCJpZCIsInRha2UiLCJtYXAiLCJ4IiwidG9JU09TdHJpbmciXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxTQUFTLFFBQVEsZ0NBQXNCO0FBRWhELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxjQUFjO0lBQ2RDLE1BQU07SUFDTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFDVkMsVUFBVTtRQUNWQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUNWQyxVQUFVO1lBQ1ZFLFlBQVk7Z0JBQ1hDLElBQUk7b0JBQUVMLE1BQU07Z0JBQVM7Z0JBQ3JCTSxXQUFXO29CQUNWTixNQUFNO29CQUNOQyxVQUFVO29CQUNWQyxVQUFVO29CQUNWSyxRQUFRO2dCQUNUO1lBQ0Q7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlIsTUFBTTtJQUNOSSxZQUFZO1FBQ1hLLFFBQVE7WUFBRVQsTUFBTTtZQUFVTyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUcsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7O0lBQzVCLFlBQ0MsQUFDUW9CLGlCQUFvQyxFQUU1QyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ2xCLE1BQU1jLFVBQVUsT0FBT0ssSUFBSUM7WUFDaEMsTUFBTUMsTUFBTSxNQUFNLElBQUksQ0FBQ0osaUJBQWlCLENBQUNLLElBQUksQ0FBQztnQkFDN0NDLE9BQU87b0JBQUVSLFFBQVFJLEdBQUdKLE1BQU07Z0JBQUM7Z0JBQzNCUyxPQUFPO29CQUFFQyxJQUFJO2dCQUFPO2dCQUNwQkMsTUFBTTtZQUNQO1lBRUEsT0FBT0wsSUFBSU0sR0FBRyxDQUFDQyxDQUFBQSxJQUFNLENBQUE7b0JBQ3BCakIsSUFBSWlCLEVBQUVqQixFQUFFO29CQUNSQyxXQUFXZ0IsRUFBRWhCLFNBQVMsQ0FBQ2lCLFdBQVc7Z0JBQ25DLENBQUE7UUFDRCxTQWZRWixvQkFBQUEsd0JBRUFDLFlBQUFBO0lBY1Q7QUFDRDs7OzJCQWxCYUQifQ==