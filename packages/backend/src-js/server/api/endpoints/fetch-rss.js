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
 */ import Parser from "rss-parser";
import { Injectable } from "@nestjs/common";
import { Endpoint } from "../endpoint-base.js";
import { HttpRequestService } from "../../../core/HttpRequestService.js";
const rssParser = new Parser();
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 60 * 3,
    res: {
        type: 'object',
        properties: {
            image: {
                type: 'object',
                optional: true,
                properties: {
                    link: {
                        type: 'string',
                        optional: true
                    },
                    url: {
                        type: 'string',
                        optional: false
                    },
                    title: {
                        type: 'string',
                        optional: true
                    }
                }
            },
            paginationLinks: {
                type: 'object',
                optional: true,
                properties: {
                    self: {
                        type: 'string',
                        optional: true
                    },
                    first: {
                        type: 'string',
                        optional: true
                    },
                    next: {
                        type: 'string',
                        optional: true
                    },
                    last: {
                        type: 'string',
                        optional: true
                    },
                    prev: {
                        type: 'string',
                        optional: true
                    }
                }
            },
            link: {
                type: 'string',
                optional: true
            },
            title: {
                type: 'string',
                optional: true
            },
            items: {
                type: 'array',
                optional: false,
                items: {
                    type: 'object',
                    properties: {
                        link: {
                            type: 'string',
                            optional: true
                        },
                        guid: {
                            type: 'string',
                            optional: true
                        },
                        title: {
                            type: 'string',
                            optional: true
                        },
                        pubDate: {
                            type: 'string',
                            optional: true
                        },
                        creator: {
                            type: 'string',
                            optional: true
                        },
                        summary: {
                            type: 'string',
                            optional: true
                        },
                        content: {
                            type: 'string',
                            optional: true
                        },
                        isoDate: {
                            type: 'string',
                            optional: true
                        },
                        categories: {
                            type: 'array',
                            optional: true,
                            items: {
                                type: 'string'
                            }
                        },
                        contentSnippet: {
                            type: 'string',
                            optional: true
                        },
                        enclosure: {
                            type: 'object',
                            optional: true,
                            properties: {
                                url: {
                                    type: 'string',
                                    optional: false
                                },
                                length: {
                                    type: 'number',
                                    optional: true
                                },
                                type: {
                                    type: 'string',
                                    optional: true
                                }
                            }
                        }
                    }
                }
            },
            feedUrl: {
                type: 'string',
                optional: true
            },
            description: {
                type: 'string',
                optional: true
            },
            itunes: {
                type: 'object',
                optional: true,
                additionalProperties: true,
                properties: {
                    image: {
                        type: 'string',
                        optional: true
                    },
                    owner: {
                        type: 'object',
                        optional: true,
                        properties: {
                            name: {
                                type: 'string',
                                optional: true
                            },
                            email: {
                                type: 'string',
                                optional: true
                            }
                        }
                    },
                    author: {
                        type: 'string',
                        optional: true
                    },
                    summary: {
                        type: 'string',
                        optional: true
                    },
                    explicit: {
                        type: 'string',
                        optional: true
                    },
                    categories: {
                        type: 'array',
                        optional: true,
                        items: {
                            type: 'string'
                        }
                    },
                    keywords: {
                        type: 'array',
                        optional: true,
                        items: {
                            type: 'string'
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
        url: {
            type: 'string'
        }
    },
    required: [
        'url'
    ]
};
export default class _class extends Endpoint {
    httpRequestService;
    constructor(httpRequestService){
        super(meta, paramDef, async (ps, me)=>{
            const res = await this.httpRequestService.send(ps.url, {
                method: 'GET',
                headers: {
                    Accept: 'application/rss+xml, */*'
                },
                timeout: 5000
            });
            const text = await res.text();
            return rssParser.parseString(text);
        }), this.httpRequestService = httpRequestService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof HttpRequestService === "undefined" ? Object : HttpRequestService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mZXRjaC1yc3MudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBQYXJzZXIgZnJvbSAncnNzLXBhcnNlcic7XG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBIdHRwUmVxdWVzdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSHR0cFJlcXVlc3RTZXJ2aWNlLmpzJztcblxuY29uc3QgcnNzUGFyc2VyID0gbmV3IFBhcnNlcigpO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydtZXRhJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXHRhbGxvd0dldDogdHJ1ZSxcblx0Y2FjaGVTZWM6IDYwICogMyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRpbWFnZToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRsaW5rOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dXJsOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHRpdGxlOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0cGFnaW5hdGlvbkxpbmtzOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdHNlbGY6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRmaXJzdDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdG5leHQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRsYXN0OiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0cHJldjoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdGxpbms6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdHRpdGxlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdFx0bGluazoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0Z3VpZDoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0dGl0bGU6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHB1YkRhdGU6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGNyZWF0b3I6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdHN1bW1hcnk6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGNvbnRlbnQ6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGlzb0RhdGU6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGNhdGVnb3JpZXM6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0Y29udGVudFNuaXBwZXQ6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGVuY2xvc3VyZToge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdFx0XHR1cmw6IHtcblx0XHRcdFx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHRcdFx0bGVuZ3RoOiB7XG5cdFx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHRcdFx0dHlwZToge1xuXHRcdFx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdGZlZWRVcmw6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdGRlc2NyaXB0aW9uOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRpdHVuZXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRhZGRpdGlvbmFsUHJvcGVydGllczogdHJ1ZSxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdGltYWdlOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0b3duZXI6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHRcdG5hbWU6IHtcblx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdFx0ZW1haWw6IHtcblx0XHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRhdXRob3I6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRzdW1tYXJ5OiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0ZXhwbGljaXQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRjYXRlZ29yaWVzOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRrZXl3b3Jkczoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXJsOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VybCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgaHR0cFJlcXVlc3RTZXJ2aWNlOiBIdHRwUmVxdWVzdFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCByZXMgPSBhd2FpdCB0aGlzLmh0dHBSZXF1ZXN0U2VydmljZS5zZW5kKHBzLnVybCwge1xuXHRcdFx0XHRtZXRob2Q6ICdHRVQnLFxuXHRcdFx0XHRoZWFkZXJzOiB7XG5cdFx0XHRcdFx0QWNjZXB0OiAnYXBwbGljYXRpb24vcnNzK3htbCwgKi8qJyxcblx0XHRcdFx0fSxcblx0XHRcdFx0dGltZW91dDogNTAwMCxcblx0XHRcdH0pO1xuXG5cdFx0XHRjb25zdCB0ZXh0ID0gYXdhaXQgcmVzLnRleHQoKTtcblxuXHRcdFx0cmV0dXJuIHJzc1BhcnNlci5wYXJzZVN0cmluZyh0ZXh0KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIlBhcnNlciIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkh0dHBSZXF1ZXN0U2VydmljZSIsInJzc1BhcnNlciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJhbGxvd0dldCIsImNhY2hlU2VjIiwicmVzIiwidHlwZSIsInByb3BlcnRpZXMiLCJpbWFnZSIsIm9wdGlvbmFsIiwibGluayIsInVybCIsInRpdGxlIiwicGFnaW5hdGlvbkxpbmtzIiwic2VsZiIsImZpcnN0IiwibmV4dCIsImxhc3QiLCJwcmV2IiwiaXRlbXMiLCJndWlkIiwicHViRGF0ZSIsImNyZWF0b3IiLCJzdW1tYXJ5IiwiY29udGVudCIsImlzb0RhdGUiLCJjYXRlZ29yaWVzIiwiY29udGVudFNuaXBwZXQiLCJlbmNsb3N1cmUiLCJsZW5ndGgiLCJmZWVkVXJsIiwiZGVzY3JpcHRpb24iLCJpdHVuZXMiLCJhZGRpdGlvbmFsUHJvcGVydGllcyIsIm93bmVyIiwibmFtZSIsImVtYWlsIiwiYXV0aG9yIiwiZXhwbGljaXQiLCJrZXl3b3JkcyIsInBhcmFtRGVmIiwicmVxdWlyZWQiLCJodHRwUmVxdWVzdFNlcnZpY2UiLCJwcyIsIm1lIiwic2VuZCIsIm1ldGhvZCIsImhlYWRlcnMiLCJBY2NlcHQiLCJ0aW1lb3V0IiwidGV4dCIsInBhcnNlU3RyaW5nIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxZQUFZLGFBQWE7QUFDaEMsU0FBU0MsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsc0JBQWdDO0FBQ3pELFNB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