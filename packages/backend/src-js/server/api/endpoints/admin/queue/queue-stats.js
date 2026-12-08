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
            qualifiedName: {
                type: 'string',
                optional: false,
                nullable: false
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
            },
            db: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    version: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    },
                    mode: {
                        type: 'string',
                        optional: false,
                        nullable: false,
                        enum: [
                            'cluster',
                            'standalone',
                            'sentinel'
                        ]
                    },
                    runId: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    },
                    processId: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    },
                    port: {
                        type: 'number',
                        optional: false,
                        nullable: false
                    },
                    os: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    },
                    uptime: {
                        type: 'number',
                        optional: false,
                        nullable: false
                    },
                    memory: {
                        type: 'object',
                        optional: false,
                        nullable: false,
                        properties: {
                            total: {
                                type: 'number',
                                optional: false,
                                nullable: false
                            },
                            used: {
                                type: 'number',
                                optional: false,
                                nullable: false
                            },
                            fragmentationRatio: {
                                type: 'number',
                                optional: false,
                                nullable: false
                            },
                            peak: {
                                type: 'number',
                                optional: false,
                                nullable: false
                            }
                        }
                    },
                    clients: {
                        type: 'object',
                        optional: false,
                        nullable: false,
                        properties: {
                            blocked: {
                                type: 'number',
                                optional: false,
                                nullable: false
                            },
                            connected: {
                                type: 'number',
                                optional: false,
                                nullable: false
                            }
                        }
                    }
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        queue: {
            type: 'string',
            enum: QUEUE_TYPES
        }
    },
    required: [
        'queue'
    ]
};
export default class _class extends Endpoint {
    queueService;
    constructor(queueService){
        super(meta, paramDef, async (ps, me)=>{
            return this.queueService.queueGetQueue(ps.queue);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9xdWV1ZS9xdWV1ZS1zdGF0cy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUVVFVUVfVFlQRVMsIFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRraW5kOiAncmVhZDphZG1pbjpxdWV1ZScsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0bmFtZToge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGVudW06IFFVRVVFX1RZUEVTLFxuXHRcdFx0fSxcblx0XHRcdHF1YWxpZmllZE5hbWU6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHRcdGNvdW50czoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdGFkZGl0aW9uYWxQcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0aXNQYXVzZWQ6IHtcblx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdH0sXG5cdFx0XHRtZXRyaWNzOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdGNvbXBsZXRlZDoge1xuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRyZWY6ICdRdWV1ZU1ldHJpY3MnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0ZmFpbGVkOiB7XG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdHJlZjogJ1F1ZXVlTWV0cmljcycsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHRkYjoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHR2ZXJzaW9uOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0bW9kZToge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdGVudW06IFsnY2x1c3RlcicsICdzdGFuZGFsb25lJywgJ3NlbnRpbmVsJ10sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRydW5JZDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHByb2Nlc3NJZDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHBvcnQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRvczoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHVwdGltZToge1xuXHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdG1lbW9yeToge1xuXHRcdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdFx0dG90YWw6IHtcblx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0dXNlZDoge1xuXHRcdFx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0XHRmcmFnbWVudGF0aW9uUmF0aW86IHtcblx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0cGVhazoge1xuXHRcdFx0XHRcdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGNsaWVudHM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHRcdGJsb2NrZWQ6IHtcblx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0Y29ubmVjdGVkOiB7XG5cdFx0XHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9XG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRxdWV1ZTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogUVVFVUVfVFlQRVMgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncXVldWUnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHF1ZXVlU2VydmljZTogUXVldWVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0cmV0dXJuIHRoaXMucXVldWVTZXJ2aWNlLnF1ZXVlR2V0UXVldWUocHMucXVldWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUVVFVUVfVFlQRVMiLCJRdWV1ZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJuYW1lIiwiZW51bSIsInF1YWxpZmllZE5hbWUiLCJjb3VudHMiLCJhZGRpdGlvbmFsUHJvcGVydGllcyIsImlzUGF1c2VkIiwibWV0cmljcyIsImNvbXBsZXRlZCIsInJlZiIsImZhaWxlZCIsImRiIiwidmVyc2lvbiIsIm1vZGUiLCJydW5JZCIsInByb2Nlc3NJZCIsInBvcnQiLCJvcyIsInVwdGltZSIsIm1lbW9yeSIsInRvdGFsIiwidXNlZCIsImZyYWdtZW50YXRpb25SYXRpbyIsInBlYWsiLCJjbGllbnRzIiwiYmxvY2tlZCIsImNvbm5lY3RlZCIsInBhcmFtRGVmIiwicXVldWUiLCJyZXF1aXJlZCIsInF1ZXVlU2VydmljZSIsInBzIiwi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