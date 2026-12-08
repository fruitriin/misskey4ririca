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
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: true,
    kind: 'read:account',
    description: 'Show the different kinds of relations between the authenticated user and the specified user(s).',
    res: {
        optional: false,
        nullable: false,
        oneOf: [
            {
                type: 'object',
                properties: {
                    id: {
                        type: 'string',
                        optional: false,
                        nullable: false,
                        format: 'id'
                    },
                    isFollowing: {
                        type: 'boolean',
                        optional: false,
                        nullable: false
                    },
                    hasPendingFollowRequestFromYou: {
                        type: 'boolean',
                        optional: false,
                        nullable: false
                    },
                    hasPendingFollowRequestToYou: {
                        type: 'boolean',
                        optional: false,
                        nullable: false
                    },
                    isFollowed: {
                        type: 'boolean',
                        optional: false,
                        nullable: false
                    },
                    isBlocking: {
                        type: 'boolean',
                        optional: false,
                        nullable: false
                    },
                    isBlocked: {
                        type: 'boolean',
                        optional: false,
                        nullable: false
                    },
                    isMuted: {
                        type: 'boolean',
                        optional: false,
                        nullable: false
                    },
                    isRenoteMuted: {
                        type: 'boolean',
                        optional: false,
                        nullable: false
                    }
                }
            },
            {
                type: 'array',
                items: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    properties: {
                        id: {
                            type: 'string',
                            optional: false,
                            nullable: false,
                            format: 'id'
                        },
                        isFollowing: {
                            type: 'boolean',
                            optional: false,
                            nullable: false
                        },
                        hasPendingFollowRequestFromYou: {
                            type: 'boolean',
                            optional: false,
                            nullable: false
                        },
                        hasPendingFollowRequestToYou: {
                            type: 'boolean',
                            optional: false,
                            nullable: false
                        },
                        isFollowed: {
                            type: 'boolean',
                            optional: false,
                            nullable: false
                        },
                        isBlocking: {
                            type: 'boolean',
                            optional: false,
                            nullable: false
                        },
                        isBlocked: {
                            type: 'boolean',
                            optional: false,
                            nullable: false
                        },
                        isMuted: {
                            type: 'boolean',
                            optional: false,
                            nullable: false
                        },
                        isRenoteMuted: {
                            type: 'boolean',
                            optional: false,
                            nullable: false
                        }
                    }
                }
            }
        ]
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            oneOf: [
                {
                    type: 'string',
                    format: 'misskey:id'
                },
                {
                    type: 'array',
                    items: {
                        type: 'string',
                        format: 'misskey:id'
                    }
                }
            ]
        }
    },
    required: [
        'userId'
    ]
};
export default class _class extends Endpoint {
    userEntityService;
    constructor(userEntityService){
        super(meta, paramDef, async (ps, me)=>{
            return Array.isArray(ps.userId) ? await this.userEntityService.getRelations(me.id, ps.userId).then((it)=>[
                    ...it.values()
                ]) : await this.userEntityService.getRelation(me.id, ps.userId).then((it)=>[
                    it
                ]);
        }), this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9yZWxhdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWyd1c2VycyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRkZXNjcmlwdGlvbjogJ1Nob3cgdGhlIGRpZmZlcmVudCBraW5kcyBvZiByZWxhdGlvbnMgYmV0d2VlbiB0aGUgYXV0aGVudGljYXRlZCB1c2VyIGFuZCB0aGUgc3BlY2lmaWVkIHVzZXIocykuJyxcblxuXHRyZXM6IHtcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRvbmVPZjogW1xuXHRcdFx0e1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0aXNGb2xsb3dpbmc6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0aGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RGcm9tWW91OiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGhhc1BlbmRpbmdGb2xsb3dSZXF1ZXN0VG9Zb3U6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0aXNGb2xsb3dlZDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRpc0Jsb2NraW5nOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGlzQmxvY2tlZDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRpc011dGVkOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGlzUmVub3RlTXV0ZWQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0e1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGlzRm9sbG93aW5nOiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0aGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RGcm9tWW91OiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0aGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RUb1lvdToge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGlzRm9sbG93ZWQ6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHRpc0Jsb2NraW5nOiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0aXNCbG9ja2VkOiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0aXNNdXRlZDoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGlzUmVub3RlTXV0ZWQ6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1c2VySWQ6IHtcblx0XHRcdG9uZU9mOiBbXG5cdFx0XHRcdHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0XHRcdHtcblx0XHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRcdGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdFx0XHR9LFxuXHRcdFx0XSxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1c2VySWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdHJldHVybiBBcnJheS5pc0FycmF5KHBzLnVzZXJJZClcblx0XHRcdFx0PyBhd2FpdCB0aGlzLnVzZXJFbnRpdHlTZXJ2aWNlLmdldFJlbGF0aW9ucyhtZS5pZCwgcHMudXNlcklkKS50aGVuKGl0ID0+IFsuLi5pdC52YWx1ZXMoKV0pXG5cdFx0XHRcdDogYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5nZXRSZWxhdGlvbihtZS5pZCwgcHMudXNlcklkKS50aGVuKGl0ID0+IFtpdF0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImRlc2NyaXB0aW9uIiwicmVzIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIm9uZU9mIiwidHlwZSIsInByb3BlcnRpZXMiLCJpZCIsImZvcm1hdCIsImlzRm9sbG93aW5nIiwiaGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RGcm9tWW91IiwiaGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RUb1lvdSIsImlzRm9sbG93ZWQiLCJpc0Jsb2NraW5nIiwiaXNCbG9ja2VkIiwiaXNNdXRlZCIsImlzUmVub3RlTXV0ZWQiLCJpdGVtcyIsInBhcmFtRGVmIiwidXNlcklkIiwicmVxdWlyZWQiLCJ1c2VyRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJBcnJheSIsImlzQXJyYXkiLCJnZXRSZWxhdGlvbnMiLCJ0aGVuIiwiaXQiLCJ2YWx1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