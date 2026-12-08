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
 * SPDX-FileCopyrightText: syuilo and other misskey contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../../endpoint-base.js";
import { EmojiEntityService } from "../../../../../../core/entities/EmojiEntityService.js";
import { CustomEmojiService, fetchEmojisHostTypes, fetchEmojisSortKeys } from "../../../../../../core/CustomEmojiService.js";
import { IdService } from "../../../../../../core/IdService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageCustomEmojis',
    kind: 'read:admin:emoji',
    res: {
        type: 'object',
        properties: {
            emojis: {
                type: 'array',
                items: {
                    type: 'object',
                    ref: 'EmojiDetailedAdmin'
                }
            },
            count: {
                type: 'integer'
            },
            allCount: {
                type: 'integer'
            },
            allPages: {
                type: 'integer'
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        query: {
            type: 'object',
            nullable: true,
            properties: {
                updatedAtFrom: {
                    type: 'string'
                },
                updatedAtTo: {
                    type: 'string'
                },
                name: {
                    type: 'string'
                },
                host: {
                    type: 'string'
                },
                uri: {
                    type: 'string'
                },
                publicUrl: {
                    type: 'string'
                },
                originalUrl: {
                    type: 'string'
                },
                type: {
                    type: 'string'
                },
                aliases: {
                    type: 'string'
                },
                category: {
                    type: 'string'
                },
                license: {
                    type: 'string'
                },
                isSensitive: {
                    type: 'boolean'
                },
                localOnly: {
                    type: 'boolean'
                },
                hostType: {
                    type: 'string',
                    enum: fetchEmojisHostTypes,
                    default: 'all'
                },
                roleIds: {
                    type: 'array',
                    items: {
                        type: 'string',
                        format: 'misskey:id'
                    }
                }
            }
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        page: {
            type: 'integer'
        },
        sortKeys: {
            type: 'array',
            default: [
                '-id'
            ],
            items: {
                type: 'string',
                enum: fetchEmojisSortKeys
            }
        }
    },
    required: []
};
export default class _class extends Endpoint {
    customEmojiService;
    emojiEntityService;
    idService;
    constructor(customEmojiService, emojiEntityService, idService){
        super(meta, paramDef, async (ps, me)=>{
            const untilId = ps.untilId ?? (ps.untilDate ? this.idService.gen(ps.untilDate) : undefined);
            const sinceId = ps.sinceId ?? (ps.sinceDate ? this.idService.gen(ps.sinceDate) : undefined);
            const q = ps.query;
            const result = await this.customEmojiService.fetchEmojis({
                query: {
                    updatedAtFrom: q?.updatedAtFrom,
                    updatedAtTo: q?.updatedAtTo,
                    name: q?.name,
                    host: q?.host,
                    uri: q?.uri,
                    publicUrl: q?.publicUrl,
                    type: q?.type,
                    aliases: q?.aliases,
                    category: q?.category,
                    license: q?.license,
                    isSensitive: q?.isSensitive,
                    localOnly: q?.localOnly,
                    hostType: q?.hostType,
                    roleIds: q?.roleIds
                },
                sinceId: sinceId,
                untilId: untilId
            }, {
                limit: ps.limit,
                page: ps.page,
                sortKeys: ps.sortKeys
            });
            return {
                emojis: await this.emojiEntityService.packDetailedAdminMany(result.emojis),
                count: result.count,
                allCount: result.allCount,
                allPages: result.allPages
            };
        }), this.customEmojiService = customEmojiService, this.emojiEntityService = emojiEntityService, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof CustomEmojiService === "undefined" ? Object : CustomEmojiService,
        typeof EmojiEntityService === "undefined" ? Object : EmojiEntityService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy92Mi9hZG1pbi9lbW9qaS9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG90aGVyIG1pc3NrZXkgY29udHJpYnV0b3JzXG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEVtb2ppRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9FbW9qaUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ3VzdG9tRW1vamlTZXJ2aWNlLCBmZXRjaEVtb2ppc0hvc3RUeXBlcywgZmV0Y2hFbW9qaXNTb3J0S2V5cyB9IGZyb20gJ0AvY29yZS9DdXN0b21FbW9qaVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2Nhbk1hbmFnZUN1c3RvbUVtb2ppcycsXG5cdGtpbmQ6ICdyZWFkOmFkbWluOmVtb2ppJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRlbW9qaXM6IHtcblx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRyZWY6ICdFbW9qaURldGFpbGVkQWRtaW4nLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdGNvdW50OiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdFx0YWxsQ291bnQ6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0XHRhbGxQYWdlczogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHF1ZXJ5OiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHR1cGRhdGVkQXRGcm9tOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHRcdHVwZGF0ZWRBdFRvOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdFx0aG9zdDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHR1cmk6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdFx0cHVibGljVXJsOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHRcdG9yaWdpbmFsVXJsOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHRcdHR5cGU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRcdFx0YWxpYXNlczogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHRjYXRlZ29yeTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdFx0XHRsaWNlbnNlOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0XHRcdGlzU2Vuc2l0aXZlOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdFx0XHRsb2NhbE9ubHk6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0XHRcdGhvc3RUeXBlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0ZW51bTogZmV0Y2hFbW9qaXNIb3N0VHlwZXMsXG5cdFx0XHRcdFx0ZGVmYXVsdDogJ2FsbCcsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJvbGVJZHM6IHtcblx0XHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRcdGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiAxMCB9LFxuXHRcdHBhZ2U6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0c29ydEtleXM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRkZWZhdWx0OiBbJy1pZCddLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdGVudW06IGZldGNoRW1vamlzU29ydEtleXMsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGN1c3RvbUVtb2ppU2VydmljZTogQ3VzdG9tRW1vamlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZW1vamlFbnRpdHlTZXJ2aWNlOiBFbW9qaUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHVudGlsSWQgPSBwcy51bnRpbElkID8/IChwcy51bnRpbERhdGUgPyB0aGlzLmlkU2VydmljZS5nZW4ocHMudW50aWxEYXRlISkgOiB1bmRlZmluZWQpO1xuXHRcdFx0Y29uc3Qgc2luY2VJZCA9IHBzLnNpbmNlSWQgPz8gKHBzLnNpbmNlRGF0ZSA/IHRoaXMuaWRTZXJ2aWNlLmdlbihwcy5zaW5jZURhdGUhKSA6IHVuZGVmaW5lZCk7XG5cblx0XHRcdGNvbnN0IHEgPSBwcy5xdWVyeTtcblx0XHRcdGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMuY3VzdG9tRW1vamlTZXJ2aWNlLmZldGNoRW1vamlzKFxuXHRcdFx0XHR7XG5cdFx0XHRcdFx0cXVlcnk6IHtcblx0XHRcdFx0XHRcdHVwZGF0ZWRBdEZyb206IHE/LnVwZGF0ZWRBdEZyb20sXG5cdFx0XHRcdFx0XHR1cGRhdGVkQXRUbzogcT8udXBkYXRlZEF0VG8sXG5cdFx0XHRcdFx0XHRuYW1lOiBxPy5uYW1lLFxuXHRcdFx0XHRcdFx0aG9zdDogcT8uaG9zdCxcblx0XHRcdFx0XHRcdHVyaTogcT8udXJpLFxuXHRcdFx0XHRcdFx0cHVibGljVXJsOiBxPy5wdWJsaWNVcmwsXG5cdFx0XHRcdFx0XHR0eXBlOiBxPy50eXBlLFxuXHRcdFx0XHRcdFx0YWxpYXNlczogcT8uYWxpYXNlcyxcblx0XHRcdFx0XHRcdGNhdGVnb3J5OiBxPy5jYXRlZ29yeSxcblx0XHRcdFx0XHRcdGxpY2Vuc2U6IHE/LmxpY2Vuc2UsXG5cdFx0XHRcdFx0XHRpc1NlbnNpdGl2ZTogcT8uaXNTZW5zaXRpdmUsXG5cdFx0XHRcdFx0XHRsb2NhbE9ubHk6IHE/LmxvY2FsT25seSxcblx0XHRcdFx0XHRcdGhvc3RUeXBlOiBxPy5ob3N0VHlwZSxcblx0XHRcdFx0XHRcdHJvbGVJZHM6IHE/LnJvbGVJZHMsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRzaW5jZUlkOiBzaW5jZUlkLFxuXHRcdFx0XHRcdHVudGlsSWQ6IHVudGlsSWQsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHtcblx0XHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHRcdFx0cGFnZTogcHMucGFnZSxcblx0XHRcdFx0XHRzb3J0S2V5czogcHMuc29ydEtleXMsXG5cdFx0XHRcdH0sXG5cdFx0XHQpO1xuXG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRlbW9qaXM6IGF3YWl0IHRoaXMuZW1vamlFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWxlZEFkbWluTWFueShyZXN1bHQuZW1vamlzKSxcblx0XHRcdFx0Y291bnQ6IHJlc3VsdC5jb3VudCxcblx0XHRcdFx0YWxsQ291bnQ6IHJlc3VsdC5hbGxDb3VudCxcblx0XHRcdFx0YWxsUGFnZXM6IHJlc3VsdC5hbGxQYWdlcyxcblx0XHRcdH07XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJFbW9qaUVudGl0eVNlcnZpY2UiLCJDdXN0b21FbW9qaVNlcnZpY2UiLCJmZXRjaEVtb2ppc0hvc3RUeXBlcyIsImZldGNoRW1vamlzU29ydEtleXMiLCJJZFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZWRSb2xlUG9saWN5Iiwia2luZCIsInJlcyIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZW1vamlzIiwiaXRlbXMiLCJyZWYiLCJjb3VudCIsImFsbENvdW50IiwiYWxsUGFnZXMiLCJwYXJhbURlZiIsInF1ZXJ5IiwibnVsbGFibGUiLCJ1cGRhdGVkQXRGcm9tIiwidXBkYXRlZEF0VG8iLCJuYW1lIiwiaG9zdCIsInVyaSIsInB1YmxpY1VybCIsIm9yaWdpbmFsVXJsIiwiYWxpYXNlcyIsImNhdGVnb3J5IiwibGljZW5zZSIsImlzU2Vuc2l0aXZlIiwibG9jYWxPbmx5IiwiaG9zdFR5cGUiLCJlbnVtIiwiZGVmYXVsdCIsInJvbGVJZHMiLCJmb3JtYXQiLCJzaW5jZUlkIiwidW50aWxJZCIsInNpbmNlRGF0ZSIsInVudGlsRGF0ZSIsImxpbWl0IiwibWluaW11bSIsIm1heGltdW0iLCJwYWdlIiwic29ydEtleXMiLCJyZXF1aXJlZCIsImN1c3RvbUVtb2ppU2VydmljZSIsImVtb2ppRW50aXR5U2VydmljZSIsImlkU2VydmljZSIsInBzIiwibWUiLCJnZW4iLCJ1bmRlZmluZWQiLCJxIiwicmVzdWx0IiwiZmV0Y2hFbW9qaXMiLCJwYWNrRGV0YWlsZWRBZG1pbk1hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLCtCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSx3REFBd0M7QUFDM0UsU0FBU0Msa0JBQWtCLEVBQUVDLG9CQUFvQixFQUFFQyxtQkFBbUIsUUFBUSwrQ0FBK0I7QUFDN0csU0FBU0MsU0FBUyxRQUFRLHNDQUFzQjtBQUVoRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxZQUFZO1lBQ1hDLFFBQVE7Z0JBQ1BGLE1BQU07Z0JBQ05HLE9BQU87b0JBQ05ILE1BQU07b0JBQ05JLEtBQUs7Z0JBQ047WUFDRDtZQUNBQyxPQUFPO2dCQUFFTCxNQUFNO1lBQVU7WUFDekJNLFVBQVU7Z0JBQUVOLE1BQU07WUFBVTtZQUM1Qk8sVUFBVTtnQkFBRVAsTUFBTTtZQUFVO1FBQzdCO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNUSxXQUFXO0lBQ3ZCUixNQUFNO0lBQ05DLFlBQVk7UUFDWFEsT0FBTztZQUNOVCxNQUFNO1lBQ05VLFVBQVU7WUFDVlQsWUFBWTtnQkFDWFUsZUFBZTtvQkFBRVgsTUFBTTtnQkFBUztnQkFDaENZLGFBQWE7b0JBQUVaLE1BQU07Z0JBQVM7Z0JBQzlCYSxNQUFNO29CQUFFYixNQUFNO2dCQUFTO2dCQUN2QmMsTUFBTTtvQkFBRWQsTUFBTTtnQkFBUztnQkFDdkJlLEtBQUs7b0JBQUVmLE1BQU07Z0JBQVM7Z0JBQ3RCZ0IsV0FBVztvQkFBRWhCLE1BQU07Z0JBQVM7Z0JBQzVCaUIsYUFBYTtvQkFBRWpCLE1BQU07Z0JBQVM7Z0JBQzlCQSxNQUFNO29CQUFFQSxNQUFNO2dCQUFTO2dCQUN2QmtCLFNBQVM7b0JBQUVsQixNQUFNO2dCQUFTO2dCQUMxQm1CLFVBQVU7b0JBQUVuQixNQUFNO2dCQUFTO2dCQUMzQm9CLFNBQVM7b0JBQUVwQixNQUFNO2dCQUFTO2dCQUMxQnFCLGFBQWE7b0JBQUVyQixNQUFNO2dCQUFVO2dCQUMvQnNCLFdBQVc7b0JBQUV0QixNQUFNO2dCQUFVO2dCQUM3QnVCLFVBQVU7b0JBQ1R2QixNQUFNO29CQUNOd0IsTUFBTWpDO29CQUNOa0MsU0FBUztnQkFDVjtnQkFDQUMsU0FBUztvQkFDUjFCLE1BQU07b0JBQ05HLE9BQU87d0JBQUVILE1BQU07d0JBQVUyQixRQUFRO29CQUFhO2dCQUMvQztZQUNEO1FBQ0Q7UUFDQUMsU0FBUztZQUFFNUIsTUFBTTtZQUFVMkIsUUFBUTtRQUFhO1FBQ2hERSxTQUFTO1lBQUU3QixNQUFNO1lBQVUyQixRQUFRO1FBQWE7UUFDaERHLFdBQVc7WUFBRTlCLE1BQU07UUFBVTtRQUM3QitCLFdBQVc7WUFBRS9CLE1BQU07UUFBVTtRQUM3QmdDLE9BQU87WUFBRWhDLE1BQU07WUFBV2lDLFNBQVM7WUFBR0MsU0FBUztZQUFLVCxTQUFTO1FBQUc7UUFDaEVVLE1BQU07WUFBRW5DLE1BQU07UUFBVTtRQUN4Qm9DLFVBQVU7WUFDVHBDLE1BQU07WUFDTnlCLFNBQVM7Z0JBQUM7YUFBTTtZQUNoQnRCLE9BQU87Z0JBQ05ILE1BQU07Z0JBQ053QixNQUFNaEM7WUFDUDtRQUNEO0lBQ0Q7SUFDQTZDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjakQ7Ozs7SUFDNUIsWUFDQyxBQUFRa0Qsa0JBQXNDLEVBQzlDLEFBQVFDLGtCQUFzQyxFQUM5QyxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQzlDLE1BQU1jLFVBQVUsT0FBT2lDLElBQUlDO1lBQ2hDLE1BQU1iLFVBQVVZLEdBQUdaLE9BQU8sSUFBS1ksQ0FBQUEsR0FBR1YsU0FBUyxHQUFHLElBQUksQ0FBQ1MsU0FBUyxDQUFDRyxHQUFHLENBQUNGLEdBQUdWLFNBQVMsSUFBS2EsU0FBUTtZQUMxRixNQUFNaEIsVUFBVWEsR0FBR2IsT0FBTyxJQUFLYSxDQUFBQSxHQUFHWCxTQUFTLEdBQUcsSUFBSSxDQUFDVSxTQUFTLENBQUNHLEdBQUcsQ0FBQ0YsR0FBR1gsU0FBUyxJQUFLYyxTQUFRO1lBRTFGLE1BQU1DLElBQUlKLEdBQUdoQyxLQUFLO1lBQ2xCLE1BQU1xQyxTQUFTLE1BQU0sSUFBSSxDQUFDUixrQkFBa0IsQ0FBQ1MsV0FBVyxDQUN2RDtnQkFDQ3RDLE9BQU87b0JBQ05FLGVBQWVrQyxHQUFHbEM7b0JBQ2xCQyxhQUFhaUMsR0FBR2pDO29CQUNoQkMsTUFBTWdDLEdBQUdoQztvQkFDVEMsTUFBTStCLEdBQUcvQjtvQkFDVEMsS0FBSzhCLEdBQUc5QjtvQkFDUkMsV0FBVzZCLEdBQUc3QjtvQkFDZGhCLE1BQU02QyxHQUFHN0M7b0JBQ1RrQixTQUFTMkIsR0FBRzNCO29CQUNaQyxVQUFVMEIsR0FBRzFCO29CQUNiQyxTQUFTeUIsR0FBR3pCO29CQUNaQyxhQUFhd0IsR0FBR3hCO29CQUNoQkMsV0FBV3VCLEdBQUd2QjtvQkFDZEMsVUFBVXNCLEdBQUd0QjtvQkFDYkcsU0FBU21CLEdBQUduQjtnQkFDYjtnQkFDQUUsU0FBU0E7Z0JBQ1RDLFNBQVNBO1lBQ1YsR0FDQTtnQkFDQ0csT0FBT1MsR0FBR1QsS0FBSztnQkFDZkcsTUFBTU0sR0FBR04sSUFBSTtnQkFDYkMsVUFBVUssR0FBR0wsUUFBUTtZQUN0QjtZQUdELE9BQU87Z0JBQ05sQyxRQUFRLE1BQU0sSUFBSSxDQUFDcUMsa0JBQWtCLENBQUNTLHFCQUFxQixDQUFDRixPQUFPNUMsTUFBTTtnQkFDekVHLE9BQU95QyxPQUFPekMsS0FBSztnQkFDbkJDLFVBQVV3QyxPQUFPeEMsUUFBUTtnQkFDekJDLFVBQVV1QyxPQUFPdkMsUUFBUTtZQUMxQjtRQUNELFNBM0NRK0IscUJBQUFBLHlCQUNBQyxxQkFBQUEseUJBQ0FDLFlBQUFBO0lBMENUO0FBQ0QifQ==