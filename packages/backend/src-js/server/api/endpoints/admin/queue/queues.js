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
import { Endpoint } from "../../../endpoint-base.js";
import { QUEUE_TYPES, QueueService } from "../../../../../core/QueueService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'read:admin:queue',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            properties: {
                name: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    enum: QUEUE_TYPES
                },
                counts: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    additionalProperties: {
                        type: 'number'
                    }
                },
                isPaused: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                metrics: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    properties: {
                        completed: {
                            optional: false,
                            nullable: false,
                            ref: 'QueueMetrics'
                        },
                        failed: {
                            optional: false,
                            nullable: false,
                            ref: 'QueueMetrics'
                        }
                    }
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    queueService;
    constructor(queueService){
        super(meta, paramDef, async (ps, me)=>{
            return this.queueService.queueGetQueues();
        }), this.queueService = queueService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9xdWV1ZXMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFFVRVVFX1RZUEVTLCBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3JlYWQ6YWRtaW46cXVldWUnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdG5hbWU6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRlbnVtOiBRVUVVRV9UWVBFUyxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y291bnRzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0YWRkaXRpb25hbFByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGlzUGF1c2VkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRtZXRyaWNzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdFx0Y29tcGxldGVkOiB7XG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0XHRyZWY6ICdRdWV1ZU1ldHJpY3MnLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGZhaWxlZDoge1xuXHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdFx0cmVmOiAnUXVldWVNZXRyaWNzJyxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRyZXR1cm4gdGhpcy5xdWV1ZVNlcnZpY2UucXVldWVHZXRRdWV1ZXMoKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlFVRVVFX1RZUEVTIiwiUXVldWVTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInByb3BlcnRpZXMiLCJuYW1lIiwiZW51bSIsImNvdW50cyIsImFkZGl0aW9uYWxQcm9wZXJ0aWVzIiwiaXNQYXVzZWQiLCJtZXRyaWNzIiwiY29tcGxldGVkIiwicmVmIiwiZmFpbGVkIiwicGFyYW1EZWYiLCJyZXF1aXJlZCIsInF1ZXVlU2VydmljZSIsInBzIiwibWUiLCJxdWV1ZUdldFF1ZXVlcyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLFdBQVcsRUFBRUMsWUFBWSxRQUFRLHNDQUF5QjtBQUVuRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLFlBQVk7Z0JBQ1hDLE1BQU07b0JBQ0xMLE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7b0JBQzNCSSxNQUFNZDtnQkFDUDtnQkFDQWUsUUFBUTtvQkFDUFAsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtvQkFDM0JNLHNCQUFzQjt3QkFDckJSLE1BQU07b0JBQ1A7Z0JBQ0Q7Z0JBQ0FTLFVBQVU7b0JBQ1RULE1BQU07b0JBQ05DLFVBQVU7b0JBQU9DLFVBQVU7Z0JBQzVCO2dCQUNBUSxTQUFTO29CQUNSVixNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkUsWUFBWTt3QkFDWE8sV0FBVzs0QkFDVlYsVUFBVTs0QkFBT0MsVUFBVTs0QkFDM0JVLEtBQUs7d0JBQ047d0JBQ0FDLFFBQVE7NEJBQ1BaLFVBQVU7NEJBQU9DLFVBQVU7NEJBQzNCVSxLQUFLO3dCQUNOO29CQUNEO2dCQUNEO1lBQ0Q7UUFDRDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QmQsTUFBTTtJQUNOSSxZQUFZLENBQ1o7SUFDQVcsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWN4Qjs7SUFDNUIsWUFDQyxBQUFReUIsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUN0QixNQUFNb0IsVUFBVSxPQUFPRyxJQUFJQztZQUNoQyxPQUFPLElBQUksQ0FBQ0YsWUFBWSxDQUFDRyxjQUFjO1FBQ3hDLFNBSlFILGVBQUFBO0lBS1Q7QUFDRCJ9