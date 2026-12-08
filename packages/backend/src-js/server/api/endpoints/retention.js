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
import { DI } from "../../../di-symbols.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        items: {
            type: 'object',
            properties: {
                createdAt: {
                    type: 'string',
                    format: 'date-time'
                },
                users: {
                    type: 'number'
                },
                data: {
                    type: 'object',
                    additionalProperties: {
                        anyOf: [
                            {
                                type: 'number'
                            }
                        ]
                    }
                }
            },
            required: [
                'createdAt',
                'users',
                'data'
            ]
        }
    },
    allowGet: true,
    cacheSec: 60 * 60
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    retentionAggregationsRepository;
    constructor(retentionAggregationsRepository){
        super(meta, paramDef, async (ps, me)=>{
            const records = await this.retentionAggregationsRepository.find({
                order: {
                    id: 'DESC'
                },
                take: 30
            });
            return records.map((record)=>({
                    createdAt: record.createdAt.toISOString(),
                    users: record.usersCount,
                    data: record.data
                }));
        }), this.retentionAggregationsRepository = retentionAggregationsRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.retentionAggregationsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RetentionAggregationsRepository === "undefined" ? Object : RetentionAggregationsRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXRlbnRpb24udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgUmV0ZW50aW9uQWdncmVnYXRpb25zUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3VzZXJzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRjcmVhdGVkQXQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR1c2Vyczoge1xuXHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRkYXRhOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0YWRkaXRpb25hbFByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdGFueU9mOiBbe1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdH1dLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVxdWlyZWQ6IFtcblx0XHRcdFx0J2NyZWF0ZWRBdCcsXG5cdFx0XHRcdCd1c2VycycsXG5cdFx0XHRcdCdkYXRhJyxcblx0XHRcdF0sXG5cdFx0fSxcblx0fSxcblxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDYwICogNjAsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmV0ZW50aW9uQWdncmVnYXRpb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHJldGVudGlvbkFnZ3JlZ2F0aW9uc1JlcG9zaXRvcnk6IFJldGVudGlvbkFnZ3JlZ2F0aW9uc1JlcG9zaXRvcnksXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCByZWNvcmRzID0gYXdhaXQgdGhpcy5yZXRlbnRpb25BZ2dyZWdhdGlvbnNSZXBvc2l0b3J5LmZpbmQoe1xuXHRcdFx0XHRvcmRlcjoge1xuXHRcdFx0XHRcdGlkOiAnREVTQycsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHRha2U6IDMwLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiByZWNvcmRzLm1hcChyZWNvcmQgPT4gKHtcblx0XHRcdFx0Y3JlYXRlZEF0OiByZWNvcmQuY3JlYXRlZEF0LnRvSVNPU3RyaW5nKCksXG5cdFx0XHRcdHVzZXJzOiByZWNvcmQudXNlcnNDb3VudCxcblx0XHRcdFx0ZGF0YTogcmVjb3JkLmRhdGEsXG5cdFx0XHR9KSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwiaXRlbXMiLCJwcm9wZXJ0aWVzIiwiY3JlYXRlZEF0IiwiZm9ybWF0IiwidXNlcnMiLCJkYXRhIiwiYWRkaXRpb25hbFByb3BlcnRpZXMiLCJhbnlPZiIsInJlcXVpcmVkIiwiYWxsb3dHZXQiLCJjYWNoZVNlYyIsInBhcmFtRGVmIiwicmV0ZW50aW9uQWdncmVnYXRpb25zUmVwb3NpdG9yeSIsInBzIiwibWUiLCJyZWNvcmRzIiwiZmluZCIsIm9yZGVyIiwiaWQiLCJ0YWtlIiwibWFwIiwicmVjb3JkIiwidG9JU09TdHJpbmciLCJ1c2Vyc0NvdW50Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEsc0JBQWdDO0FBQ3pELFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxPQUFPO1lBQ05ELE1BQU07WUFDTkUsWUFBWTtnQkFDWEMsV0FBVztvQkFDVkgsTUFBTTtvQkFDTkksUUFBUTtnQkFDVDtnQkFDQUMsT0FBTztvQkFDTkwsTUFBTTtnQkFDUDtnQkFDQU0sTUFBTTtvQkFDTE4sTUFBTTtvQkFDTk8sc0JBQXNCO3dCQUNyQkMsT0FBTzs0QkFBQztnQ0FDUFIsTUFBTTs0QkFDUDt5QkFBRTtvQkFDSDtnQkFDRDtZQUNEO1lBQ0FTLFVBQVU7Z0JBQ1Q7Z0JBQ0E7Z0JBQ0E7YUFDQTtRQUNGO0lBQ0Q7SUFFQUMsVUFBVTtJQUNWQyxVQUFVLEtBQUs7QUFDaEIsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlosTUFBTTtJQUNORSxZQUFZLENBQUM7SUFDYk8sVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNmOztJQUM1QixZQUNDLEFBQ1FtQiwrQkFBZ0UsQ0FDdkU7UUFDRCxLQUFLLENBQUNqQixNQUFNZ0IsVUFBVSxPQUFPRSxJQUFJQztZQUNoQyxNQUFNQyxVQUFVLE1BQU0sSUFBSSxDQUFDSCwrQkFBK0IsQ0FBQ0ksSUFBSSxDQUFDO2dCQUMvREMsT0FBTztvQkFDTkMsSUFBSTtnQkFDTDtnQkFDQUMsTUFBTTtZQUNQO1lBRUEsT0FBT0osUUFBUUssR0FBRyxDQUFDQyxDQUFBQSxTQUFXLENBQUE7b0JBQzdCbkIsV0FBV21CLE9BQU9uQixTQUFTLENBQUNvQixXQUFXO29CQUN2Q2xCLE9BQU9pQixPQUFPRSxVQUFVO29CQUN4QmxCLE1BQU1nQixPQUFPaEIsSUFBSTtnQkFDbEIsQ0FBQTtRQUNELFNBZlFPLGtDQUFBQTtJQWdCVDtBQUNEOzs7MkJBbEJhQSJ9