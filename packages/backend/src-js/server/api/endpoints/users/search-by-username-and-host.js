function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { UserSearchService } from "../../../../core/UserSearchService.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    description: 'Search for a user by username and/or host.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'User'
        }
    }
};
export const paramDef = {
    allOf: [
        {
            anyOf: [
                {
                    type: 'object',
                    properties: {
                        username: {
                            type: 'string',
                            nullable: true
                        }
                    },
                    required: [
                        'username'
                    ]
                },
                {
                    type: 'object',
                    properties: {
                        host: {
                            type: 'string',
                            nullable: true
                        }
                    },
                    required: [
                        'host'
                    ]
                }
            ]
        },
        {
            type: 'object',
            properties: {
                limit: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 100,
                    default: 10
                },
                detail: {
                    type: 'boolean',
                    default: true
                }
            }
        }
    ]
};
export default class _class extends Endpoint {
    userSearchService;
    constructor(userSearchService){
        super(meta, paramDef, (ps, me)=>{
            return this.userSearchService.searchByUsernameAndHost({
                username: 'username' in ps ? ps.username : undefined,
                host: 'host' in ps ? ps.host : undefined
            }, {
                limit: ps.limit,
                detail: ps.detail
            }, me);
        }), this.userSearchService = userSearchService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserSearchService === "undefined" ? Object : UserSearchService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9zZWFyY2gtYnktdXNlcm5hbWUtYW5kLWhvc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFVzZXJTZWFyY2hTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJTZWFyY2hTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsndXNlcnMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0ZGVzY3JpcHRpb246ICdTZWFyY2ggZm9yIGEgdXNlciBieSB1c2VybmFtZSBhbmQvb3IgaG9zdC4nLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdVc2VyJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHRhbGxPZjogW1xuXHRcdHtcblx0XHRcdGFueU9mOiBbXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHR1c2VybmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJlcXVpcmVkOiBbJ3VzZXJuYW1lJ10sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHRob3N0OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0cmVxdWlyZWQ6IFsnaG9zdCddLFxuXHRcdFx0XHR9LFxuXHRcdFx0XSxcblx0XHR9LFxuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRcdFx0ZGV0YWlsOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogdHJ1ZSB9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgdXNlclNlYXJjaFNlcnZpY2U6IFVzZXJTZWFyY2hTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgKHBzLCBtZSkgPT4ge1xuXHRcdFx0cmV0dXJuIHRoaXMudXNlclNlYXJjaFNlcnZpY2Uuc2VhcmNoQnlVc2VybmFtZUFuZEhvc3Qoe1xuXHRcdFx0XHR1c2VybmFtZTogJ3VzZXJuYW1lJyBpbiBwcyA/IHBzLnVzZXJuYW1lIDogdW5kZWZpbmVkLFxuXHRcdFx0XHRob3N0OiAnaG9zdCcgaW4gcHMgPyBwcy5ob3N0IDogdW5kZWZpbmVkLFxuXHRcdFx0fSwge1xuXHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdGRldGFpbDogcHMuZGV0YWlsLFxuXHRcdFx0fSwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlclNlYXJjaFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwiZGVzY3JpcHRpb24iLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJhbGxPZiIsImFueU9mIiwicHJvcGVydGllcyIsInVzZXJuYW1lIiwicmVxdWlyZWQiLCJob3N0IiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJkZXRhaWwiLCJ1c2VyU2VhcmNoU2VydmljZSIsInBzIiwibWUiLCJzZWFyY2hCeVVzZXJuYW1lQW5kSG9zdCIsInVuZGVmaW5lZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLHdDQUE4QjtBQUVoRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsYUFBYTtJQUViQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE9BQU87UUFDTjtZQUNDQyxPQUFPO2dCQUNOO29CQUNDUCxNQUFNO29CQUNOUSxZQUFZO3dCQUNYQyxVQUFVOzRCQUFFVCxNQUFNOzRCQUFVRSxVQUFVO3dCQUFLO29CQUM1QztvQkFDQVEsVUFBVTt3QkFBQztxQkFBVztnQkFDdkI7Z0JBQ0E7b0JBQ0NWLE1BQU07b0JBQ05RLFlBQVk7d0JBQ1hHLE1BQU07NEJBQUVYLE1BQU07NEJBQVVFLFVBQVU7d0JBQUs7b0JBQ3hDO29CQUNBUSxVQUFVO3dCQUFDO3FCQUFPO2dCQUNuQjthQUNBO1FBQ0Y7UUFDQTtZQUNDVixNQUFNO1lBQ05RLFlBQVk7Z0JBQ1hJLE9BQU87b0JBQUVaLE1BQU07b0JBQVdhLFNBQVM7b0JBQUdDLFNBQVM7b0JBQUtDLFNBQVM7Z0JBQUc7Z0JBQ2hFQyxRQUFRO29CQUFFaEIsTUFBTTtvQkFBV2UsU0FBUztnQkFBSztZQUMxQztRQUNEO0tBQ0E7QUFDRixFQUFXO0FBR1gsZUFBZSxxQkFBY3RCOztJQUM1QixZQUNDLEFBQVF3QixpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUN0QixNQUFNVSxVQUFVLENBQUNhLElBQUlDO1lBQzFCLE9BQU8sSUFBSSxDQUFDRixpQkFBaUIsQ0FBQ0csdUJBQXVCLENBQUM7Z0JBQ3JEWCxVQUFVLGNBQWNTLEtBQUtBLEdBQUdULFFBQVEsR0FBR1k7Z0JBQzNDVixNQUFNLFVBQVVPLEtBQUtBLEdBQUdQLElBQUksR0FBR1U7WUFDaEMsR0FBRztnQkFDRlQsT0FBT00sR0FBR04sS0FBSztnQkFDZkksUUFBUUUsR0FBR0YsTUFBTTtZQUNsQixHQUFHRztRQUNKLFNBVlFGLG9CQUFBQTtJQVdUO0FBQ0QifQ==