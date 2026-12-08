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
import ms from "ms";
import { Endpoint } from "../../../endpoint-base.js";
import { NoteDraftService } from "../../../../../core/NoteDraftService.js";
import { MAX_NOTE_TEXT_LENGTH } from "../../../../../const.js";
import { ApiError } from "../../../error.js";
import { NoteDraftEntityService } from "../../../../../core/entities/NoteDraftEntityService.js";
import { IdentifiableError } from "../../../../../misc/identifiable-error.js";
export const meta = {
    tags: [
        'notes',
        'drafts'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            createdDraft: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'NoteDraft'
            }
        }
    },
    errors: {
        noSuchRenoteTarget: {
            message: 'No such renote target.',
            code: 'NO_SUCH_RENOTE_TARGET',
            id: 'b5c90186-4ab0-49c8-9bba-a1f76c282ba4'
        },
        cannotReRenote: {
            message: 'You can not Renote a pure Renote.',
            code: 'CANNOT_RENOTE_TO_A_PURE_RENOTE',
            id: 'fd4cc33e-2a37-48dd-99cc-9b806eb2031a'
        },
        cannotRenoteDueToVisibility: {
            message: 'You can not Renote due to target visibility.',
            code: 'CANNOT_RENOTE_DUE_TO_VISIBILITY',
            id: 'be9529e9-fe72-4de0-ae43-0b363c4938af'
        },
        noSuchReplyTarget: {
            message: 'No such reply target.',
            code: 'NO_SUCH_REPLY_TARGET',
            id: '749ee0f6-d3da-459a-bf02-282e2da4292c'
        },
        cannotReplyToInvisibleNote: {
            message: 'You cannot reply to an invisible Note.',
            code: 'CANNOT_REPLY_TO_AN_INVISIBLE_NOTE',
            id: 'b98980fa-3780-406c-a935-b6d0eeee10d1'
        },
        cannotReplyToPureRenote: {
            message: 'You can not reply to a pure Renote.',
            code: 'CANNOT_REPLY_TO_A_PURE_RENOTE',
            id: '3ac74a84-8fd5-4bb0-870f-01804f82ce15'
        },
        cannotReplyToSpecifiedVisibilityNoteWithExtendedVisibility: {
            message: 'You cannot reply to a specified visibility note with extended visibility.',
            code: 'CANNOT_REPLY_TO_SPECIFIED_VISIBILITY_NOTE_WITH_EXTENDED_VISIBILITY',
            id: 'ed940410-535c-4d5e-bfa3-af798671e93c'
        },
        cannotCreateAlreadyExpiredPoll: {
            message: 'Poll is already expired.',
            code: 'CANNOT_CREATE_ALREADY_EXPIRED_POLL',
            id: '04da457d-b083-4055-9082-955525eda5a5'
        },
        noSuchChannel: {
            message: 'No such channel.',
            code: 'NO_SUCH_CHANNEL',
            id: 'b1653923-5453-4edc-b786-7c4f39bb0bbb'
        },
        youHaveBeenBlocked: {
            message: 'You have been blocked by this user.',
            code: 'YOU_HAVE_BEEN_BLOCKED',
            id: 'b390d7e1-8a5e-46ed-b625-06271cafd3d3'
        },
        noSuchFile: {
            message: 'Some files are not found.',
            code: 'NO_SUCH_FILE',
            id: 'b6992544-63e7-67f0-fa7f-32444b1b5306'
        },
        cannotRenoteOutsideOfChannel: {
            message: 'Cannot renote outside of channel.',
            code: 'CANNOT_RENOTE_OUTSIDE_OF_CHANNEL',
            id: '33510210-8452-094c-6227-4a6c05d99f00'
        },
        containsProhibitedWords: {
            message: 'Cannot post because it contains prohibited words.',
            code: 'CONTAINS_PROHIBITED_WORDS',
            id: 'aa6e01d3-a85c-669d-758a-76aab43af334'
        },
        containsTooManyMentions: {
            message: 'Cannot post because it exceeds the allowed number of mentions.',
            code: 'CONTAINS_TOO_MANY_MENTIONS',
            id: '4de0363a-3046-481b-9b0f-feff3e211025'
        },
        tooManyDrafts: {
            message: 'You cannot create drafts any more.',
            code: 'TOO_MANY_DRAFTS',
            id: '9ee33bbe-fde3-4c71-9b51-e50492c6b9c8'
        },
        tooManyScheduledNotes: {
            message: 'You cannot create scheduled notes any more.',
            code: 'TOO_MANY_SCHEDULED_NOTES',
            id: '22ae69eb-09e3-4541-a850-773cfa45e693'
        },
        cannotRenoteToExternal: {
            message: 'Cannot Renote to External.',
            code: 'CANNOT_RENOTE_TO_EXTERNAL',
            id: 'ed1952ac-2d26-4957-8b30-2deda76bedf7'
        },
        scheduledAtRequired: {
            message: 'scheduledAt is required when isActuallyScheduled is true.',
            code: 'SCHEDULED_AT_REQUIRED',
            id: '15e28a55-e74c-4d65-89b7-8880cdaaa87d'
        },
        scheduledAtMustBeInFuture: {
            message: 'scheduledAt must be in the future.',
            code: 'SCHEDULED_AT_MUST_BE_IN_FUTURE',
            id: 'e4bed6c9-017e-4934-aed0-01c22cc60ec1'
        }
    },
    limit: {
        duration: ms('1hour'),
        max: 300
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        visibility: {
            type: 'string',
            enum: [
                'public',
                'home',
                'followers',
                'specified'
            ],
            default: 'public'
        },
        visibleUserIds: {
            type: 'array',
            uniqueItems: true,
            items: {
                type: 'string',
                format: 'misskey:id'
            }
        },
        cw: {
            type: 'string',
            nullable: true,
            minLength: 1,
            maxLength: 100
        },
        hashtag: {
            type: 'string',
            nullable: true,
            maxLength: 200
        },
        localOnly: {
            type: 'boolean',
            default: false
        },
        reactionAcceptance: {
            type: 'string',
            nullable: true,
            enum: [
                null,
                'likeOnly',
                'likeOnlyForRemote',
                'nonSensitiveOnly',
                'nonSensitiveOnlyForLocalLikeOnlyForRemote'
            ],
            default: null
        },
        replyId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        renoteId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        channelId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        // anyOf内にバリデーションを書いても最初の一つしかチェックされない
        text: {
            type: 'string',
            minLength: 0,
            maxLength: MAX_NOTE_TEXT_LENGTH,
            nullable: true
        },
        fileIds: {
            type: 'array',
            uniqueItems: true,
            minItems: 0,
            maxItems: 16,
            items: {
                type: 'string',
                format: 'misskey:id'
            }
        },
        poll: {
            type: 'object',
            nullable: true,
            properties: {
                choices: {
                    type: 'array',
                    uniqueItems: true,
                    minItems: 0,
                    maxItems: 10,
                    items: {
                        type: 'string',
                        minLength: 1,
                        maxLength: 50
                    }
                },
                multiple: {
                    type: 'boolean'
                },
                expiresAt: {
                    type: 'integer',
                    nullable: true
                },
                expiredAfter: {
                    type: 'integer',
                    nullable: true,
                    minimum: 1
                }
            },
            required: [
                'choices'
            ]
        },
        scheduledAt: {
            type: 'integer',
            nullable: true
        },
        isActuallyScheduled: {
            type: 'boolean',
            default: false
        }
    },
    required: []
};
export default class _class extends Endpoint {
    noteDraftService;
    noteDraftEntityService;
    constructor(noteDraftService, noteDraftEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const draft = await this.noteDraftService.create(me, {
                fileIds: ps.fileIds ?? [],
                pollChoices: ps.poll?.choices ?? [],
                pollMultiple: ps.poll?.multiple ?? false,
                pollExpiresAt: ps.poll?.expiresAt ? new Date(ps.poll.expiresAt) : null,
                pollExpiredAfter: ps.poll?.expiredAfter ?? null,
                hasPoll: ps.poll != null,
                text: ps.text ?? null,
                replyId: ps.replyId ?? null,
                renoteId: ps.renoteId ?? null,
                cw: ps.cw ?? null,
                hashtag: ps.hashtag ?? null,
                localOnly: ps.localOnly,
                reactionAcceptance: ps.reactionAcceptance,
                visibility: ps.visibility,
                visibleUserIds: ps.visibleUserIds ?? [],
                channelId: ps.channelId ?? null,
                scheduledAt: ps.scheduledAt ? new Date(ps.scheduledAt) : null,
                isActuallyScheduled: ps.isActuallyScheduled
            }).catch((err)=>{
                if (err instanceof IdentifiableError) {
                    switch(err.id){
                        case '9ee33bbe-fde3-4c71-9b51-e50492c6b9c8':
                            throw new ApiError(meta.errors.tooManyDrafts);
                        case '04da457d-b083-4055-9082-955525eda5a5':
                            throw new ApiError(meta.errors.cannotCreateAlreadyExpiredPoll);
                        case 'b6992544-63e7-67f0-fa7f-32444b1b5306':
                            throw new ApiError(meta.errors.noSuchFile);
                        case '64929870-2540-4d11-af41-3b484d78c956':
                            throw new ApiError(meta.errors.noSuchRenoteTarget);
                        case '76cc5583-5a14-4ad3-8717-0298507e32db':
                            throw new ApiError(meta.errors.cannotReRenote);
                        case '075ca298-e6e7-485a-b570-51a128bb5168':
                            throw new ApiError(meta.errors.youHaveBeenBlocked);
                        case '81eb8188-aea1-4e35-9a8f-3334a3be9855':
                            throw new ApiError(meta.errors.cannotRenoteDueToVisibility);
                        case '6815399a-6f13-4069-b60d-ed5156249d12':
                            throw new ApiError(meta.errors.noSuchChannel);
                        case 'ed1952ac-2d26-4957-8b30-2deda76bedf7':
                            throw new ApiError(meta.errors.cannotRenoteToExternal);
                        case 'c4721841-22fc-4bb7-ad3d-897ef1d375b5':
                            throw new ApiError(meta.errors.noSuchReplyTarget);
                        case 'e6c10b57-2c09-4da3-bd4d-eda05d51d140':
                            throw new ApiError(meta.errors.cannotReplyToPureRenote);
                        case '593c323c-6b6a-4501-a25c-2f36bd2a93d6':
                            throw new ApiError(meta.errors.cannotReplyToInvisibleNote);
                        case '215dbc76-336c-4d2a-9605-95766ba7dab0':
                            throw new ApiError(meta.errors.cannotReplyToSpecifiedVisibilityNoteWithExtendedVisibility);
                        case 'c3275f19-4558-4c59-83e1-4f684b5fab66':
                            throw new ApiError(meta.errors.tooManyScheduledNotes);
                        case '94a89a43-3591-400a-9c17-dd166e71fdfa':
                            throw new ApiError(meta.errors.scheduledAtRequired);
                        case 'b34d0c1b-996f-4e34-a428-c636d98df457':
                            throw new ApiError(meta.errors.scheduledAtMustBeInFuture);
                        default:
                            throw err;
                    }
                }
                throw err;
            });
            const createdDraft = await this.noteDraftEntityService.pack(draft, me);
            return {
                createdDraft
            };
        }), this.noteDraftService = noteDraftService, this.noteDraftEntityService = noteDraftEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteDraftService === "undefined" ? Object : NoteDraftService,
        typeof NoteDraftEntityService === "undefined" ? Object : NoteDraftEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9kcmFmdHMvY3JlYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZURyYWZ0U2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RlRHJhZnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1BWF9OT1RFX1RFWFRfTEVOR1RIIH0gZnJvbSAnQC9jb25zdC5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5pbXBvcnQgeyBOb3RlRHJhZnRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVEcmFmdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90ZXMnLCAnZHJhZnRzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0Y3JlYXRlZERyYWZ0OiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0cmVmOiAnTm90ZURyYWZ0Jyxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSZW5vdGVUYXJnZXQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHJlbm90ZSB0YXJnZXQuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JFTk9URV9UQVJHRVQnLFxuXHRcdFx0aWQ6ICdiNWM5MDE4Ni00YWIwLTQ5YzgtOWJiYS1hMWY3NmMyODJiYTQnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RSZVJlbm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW4gbm90IFJlbm90ZSBhIHB1cmUgUmVub3RlLicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFTk9URV9UT19BX1BVUkVfUkVOT1RFJyxcblx0XHRcdGlkOiAnZmQ0Y2MzM2UtMmEzNy00OGRkLTk5Y2MtOWI4MDZlYjIwMzFhJyxcblx0XHR9LFxuXG5cdFx0Y2Fubm90UmVub3RlRHVlVG9WaXNpYmlsaXR5OiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbiBub3QgUmVub3RlIGR1ZSB0byB0YXJnZXQgdmlzaWJpbGl0eS4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9SRU5PVEVfRFVFX1RPX1ZJU0lCSUxJVFknLFxuXHRcdFx0aWQ6ICdiZTk1MjllOS1mZTcyLTRkZTAtYWU0My0wYjM2M2M0OTM4YWYnLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hSZXBseVRhcmdldDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcmVwbHkgdGFyZ2V0LicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9SRVBMWV9UQVJHRVQnLFxuXHRcdFx0aWQ6ICc3NDllZTBmNi1kM2RhLTQ1OWEtYmYwMi0yODJlMmRhNDI5MmMnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RSZXBseVRvSW52aXNpYmxlTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW5ub3QgcmVwbHkgdG8gYW4gaW52aXNpYmxlIE5vdGUuJyxcblx0XHRcdGNvZGU6ICdDQU5OT1RfUkVQTFlfVE9fQU5fSU5WSVNJQkxFX05PVEUnLFxuXHRcdFx0aWQ6ICdiOTg5ODBmYS0zNzgwLTQwNmMtYTkzNS1iNmQwZWVlZTEwZDEnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RSZXBseVRvUHVyZVJlbm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW4gbm90IHJlcGx5IHRvIGEgcHVyZSBSZW5vdGUuJyxcblx0XHRcdGNvZGU6ICdDQU5OT1RfUkVQTFlfVE9fQV9QVVJFX1JFTk9URScsXG5cdFx0XHRpZDogJzNhYzc0YTg0LThmZDUtNGJiMC04NzBmLTAxODA0ZjgyY2UxNScsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlcGx5VG9TcGVjaWZpZWRWaXNpYmlsaXR5Tm90ZVdpdGhFeHRlbmRlZFZpc2liaWxpdHk6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2Fubm90IHJlcGx5IHRvIGEgc3BlY2lmaWVkIHZpc2liaWxpdHkgbm90ZSB3aXRoIGV4dGVuZGVkIHZpc2liaWxpdHkuJyxcblx0XHRcdGNvZGU6ICdDQU5OT1RfUkVQTFlfVE9fU1BFQ0lGSUVEX1ZJU0lCSUxJVFlfTk9URV9XSVRIX0VYVEVOREVEX1ZJU0lCSUxJVFknLFxuXHRcdFx0aWQ6ICdlZDk0MDQxMC01MzVjLTRkNWUtYmZhMy1hZjc5ODY3MWU5M2MnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RDcmVhdGVBbHJlYWR5RXhwaXJlZFBvbGw6IHtcblx0XHRcdG1lc3NhZ2U6ICdQb2xsIGlzIGFscmVhZHkgZXhwaXJlZC4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9DUkVBVEVfQUxSRUFEWV9FWFBJUkVEX1BPTEwnLFxuXHRcdFx0aWQ6ICcwNGRhNDU3ZC1iMDgzLTQwNTUtOTA4Mi05NTU1MjVlZGE1YTUnLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hDaGFubmVsOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBjaGFubmVsLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9DSEFOTkVMJyxcblx0XHRcdGlkOiAnYjE2NTM5MjMtNTQ1My00ZWRjLWI3ODYtN2M0ZjM5YmIwYmJiJyxcblx0XHR9LFxuXG5cdFx0eW91SGF2ZUJlZW5CbG9ja2VkOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGhhdmUgYmVlbiBibG9ja2VkIGJ5IHRoaXMgdXNlci4nLFxuXHRcdFx0Y29kZTogJ1lPVV9IQVZFX0JFRU5fQkxPQ0tFRCcsXG5cdFx0XHRpZDogJ2IzOTBkN2UxLThhNWUtNDZlZC1iNjI1LTA2MjcxY2FmZDNkMycsXG5cdFx0fSxcblxuXHRcdG5vU3VjaEZpbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdTb21lIGZpbGVzIGFyZSBub3QgZm91bmQuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZJTEUnLFxuXHRcdFx0aWQ6ICdiNjk5MjU0NC02M2U3LTY3ZjAtZmE3Zi0zMjQ0NGIxYjUzMDYnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RSZW5vdGVPdXRzaWRlT2ZDaGFubmVsOiB7XG5cdFx0XHRtZXNzYWdlOiAnQ2Fubm90IHJlbm90ZSBvdXRzaWRlIG9mIGNoYW5uZWwuJyxcblx0XHRcdGNvZGU6ICdDQU5OT1RfUkVOT1RFX09VVFNJREVfT0ZfQ0hBTk5FTCcsXG5cdFx0XHRpZDogJzMzNTEwMjEwLTg0NTItMDk0Yy02MjI3LTRhNmMwNWQ5OWYwMCcsXG5cdFx0fSxcblxuXHRcdGNvbnRhaW5zUHJvaGliaXRlZFdvcmRzOiB7XG5cdFx0XHRtZXNzYWdlOiAnQ2Fubm90IHBvc3QgYmVjYXVzZSBpdCBjb250YWlucyBwcm9oaWJpdGVkIHdvcmRzLicsXG5cdFx0XHRjb2RlOiAnQ09OVEFJTlNfUFJPSElCSVRFRF9XT1JEUycsXG5cdFx0XHRpZDogJ2FhNmUwMWQzLWE4NWMtNjY5ZC03NThhLTc2YWFiNDNhZjMzNCcsXG5cdFx0fSxcblxuXHRcdGNvbnRhaW5zVG9vTWFueU1lbnRpb25zOiB7XG5cdFx0XHRtZXNzYWdlOiAnQ2Fubm90IHBvc3QgYmVjYXVzZSBpdCBleGNlZWRzIHRoZSBhbGxvd2VkIG51bWJlciBvZiBtZW50aW9ucy4nLFxuXHRcdFx0Y29kZTogJ0NPTlRBSU5TX1RPT19NQU5ZX01FTlRJT05TJyxcblx0XHRcdGlkOiAnNGRlMDM2M2EtMzA0Ni00ODFiLTliMGYtZmVmZjNlMjExMDI1Jyxcblx0XHR9LFxuXG5cdFx0dG9vTWFueURyYWZ0czoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW5ub3QgY3JlYXRlIGRyYWZ0cyBhbnkgbW9yZS4nLFxuXHRcdFx0Y29kZTogJ1RPT19NQU5ZX0RSQUZUUycsXG5cdFx0XHRpZDogJzllZTMzYmJlLWZkZTMtNGM3MS05YjUxLWU1MDQ5MmM2YjljOCcsXG5cdFx0fSxcblxuXHRcdHRvb01hbnlTY2hlZHVsZWROb3Rlczoge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW5ub3QgY3JlYXRlIHNjaGVkdWxlZCBub3RlcyBhbnkgbW9yZS4nLFxuXHRcdFx0Y29kZTogJ1RPT19NQU5ZX1NDSEVEVUxFRF9OT1RFUycsXG5cdFx0XHRpZDogJzIyYWU2OWViLTA5ZTMtNDU0MS1hODUwLTc3M2NmYTQ1ZTY5MycsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlbm90ZVRvRXh0ZXJuYWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgUmVub3RlIHRvIEV4dGVybmFsLicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFTk9URV9UT19FWFRFUk5BTCcsXG5cdFx0XHRpZDogJ2VkMTk1MmFjLTJkMjYtNDk1Ny04YjMwLTJkZWRhNzZiZWRmNycsXG5cdFx0fSxcblxuXHRcdHNjaGVkdWxlZEF0UmVxdWlyZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdzY2hlZHVsZWRBdCBpcyByZXF1aXJlZCB3aGVuIGlzQWN0dWFsbHlTY2hlZHVsZWQgaXMgdHJ1ZS4nLFxuXHRcdFx0Y29kZTogJ1NDSEVEVUxFRF9BVF9SRVFVSVJFRCcsXG5cdFx0XHRpZDogJzE1ZTI4YTU1LWU3NGMtNGQ2NS04OWI3LTg4ODBjZGFhYTg3ZCcsXG5cdFx0fSxcblxuXHRcdHNjaGVkdWxlZEF0TXVzdEJlSW5GdXR1cmU6IHtcblx0XHRcdG1lc3NhZ2U6ICdzY2hlZHVsZWRBdCBtdXN0IGJlIGluIHRoZSBmdXR1cmUuJyxcblx0XHRcdGNvZGU6ICdTQ0hFRFVMRURfQVRfTVVTVF9CRV9JTl9GVVRVUkUnLFxuXHRcdFx0aWQ6ICdlNGJlZDZjOS0wMTdlLTQ5MzQtYWVkMC0wMWMyMmNjNjBlYzEnLFxuXHRcdH0sXG5cdH0sXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAzMDAsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dmlzaWJpbGl0eTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydwdWJsaWMnLCAnaG9tZScsICdmb2xsb3dlcnMnLCAnc3BlY2lmaWVkJ10sIGRlZmF1bHQ6ICdwdWJsaWMnIH0sXG5cdFx0dmlzaWJsZVVzZXJJZHM6IHsgdHlwZTogJ2FycmF5JywgdW5pcXVlSXRlbXM6IHRydWUsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSB9LFxuXHRcdGN3OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDEwMCB9LFxuXHRcdGhhc2h0YWc6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBtYXhMZW5ndGg6IDIwMCB9LFxuXHRcdGxvY2FsT25seTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgZW51bTogW251bGwsICdsaWtlT25seScsICdsaWtlT25seUZvclJlbW90ZScsICdub25TZW5zaXRpdmVPbmx5JywgJ25vblNlbnNpdGl2ZU9ubHlGb3JMb2NhbExpa2VPbmx5Rm9yUmVtb3RlJ10sIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRyZXBseUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRyZW5vdGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0Y2hhbm5lbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblxuXHRcdC8vIGFueU9m5YaF44Gr44OQ44Oq44OH44O844K344On44Oz44KS5pu444GE44Gm44KC5pyA5Yid44Gu5LiA44Gk44GX44GL44OB44Kn44OD44Kv44GV44KM44Gq44GEXG5cdFx0dGV4dDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRtaW5MZW5ndGg6IDAsXG5cdFx0XHRtYXhMZW5ndGg6IE1BWF9OT1RFX1RFWFRfTEVOR1RILFxuXHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRmaWxlSWRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0dW5pcXVlSXRlbXM6IHRydWUsXG5cdFx0XHRtaW5JdGVtczogMCxcblx0XHRcdG1heEl0ZW1zOiAxNixcblx0XHRcdGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdH0sXG5cdFx0cG9sbDoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0Y2hvaWNlczoge1xuXHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0dW5pcXVlSXRlbXM6IHRydWUsXG5cdFx0XHRcdFx0bWluSXRlbXM6IDAsXG5cdFx0XHRcdFx0bWF4SXRlbXM6IDEwLFxuXHRcdFx0XHRcdGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogNTAgfSxcblx0XHRcdFx0fSxcblx0XHRcdFx0bXVsdGlwbGU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0XHRcdGV4cGlyZXNBdDogeyB0eXBlOiAnaW50ZWdlcicsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0XHRcdGV4cGlyZWRBZnRlcjogeyB0eXBlOiAnaW50ZWdlcicsIG51bGxhYmxlOiB0cnVlLCBtaW5pbXVtOiAxIH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVxdWlyZWQ6IFsnY2hvaWNlcyddLFxuXHRcdH0sXG5cdFx0c2NoZWR1bGVkQXQ6IHsgdHlwZTogJ2ludGVnZXInLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGlzQWN0dWFsbHlTY2hlZHVsZWQ6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBub3RlRHJhZnRTZXJ2aWNlOiBOb3RlRHJhZnRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgbm90ZURyYWZ0RW50aXR5U2VydmljZTogTm90ZURyYWZ0RW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGRyYWZ0ID0gYXdhaXQgdGhpcy5ub3RlRHJhZnRTZXJ2aWNlLmNyZWF0ZShtZSwge1xuXHRcdFx0XHRmaWxlSWRzOiBwcy5maWxlSWRzID8/IFtdLFxuXHRcdFx0XHRwb2xsQ2hvaWNlczogcHMucG9sbD8uY2hvaWNlcyA/PyBbXSxcblx0XHRcdFx0cG9sbE11bHRpcGxlOiBwcy5wb2xsPy5tdWx0aXBsZSA/PyBmYWxzZSxcblx0XHRcdFx0cG9sbEV4cGlyZXNBdDogcHMucG9sbD8uZXhwaXJlc0F0ID8gbmV3IERhdGUocHMucG9sbC5leHBpcmVzQXQpIDogbnVsbCxcblx0XHRcdFx0cG9sbEV4cGlyZWRBZnRlcjogcHMucG9sbD8uZXhwaXJlZEFmdGVyID8/IG51bGwsXG5cdFx0XHRcdGhhc1BvbGw6IHBzLnBvbGwgIT0gbnVsbCxcblx0XHRcdFx0dGV4dDogcHMudGV4dCA/PyBudWxsLFxuXHRcdFx0XHRyZXBseUlkOiBwcy5yZXBseUlkID8/IG51bGwsXG5cdFx0XHRcdHJlbm90ZUlkOiBwcy5yZW5vdGVJZCA/PyBudWxsLFxuXHRcdFx0XHRjdzogcHMuY3cgPz8gbnVsbCxcblx0XHRcdFx0aGFzaHRhZzogcHMuaGFzaHRhZyA/PyBudWxsLFxuXHRcdFx0XHRsb2NhbE9ubHk6IHBzLmxvY2FsT25seSxcblx0XHRcdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiBwcy5yZWFjdGlvbkFjY2VwdGFuY2UsXG5cdFx0XHRcdHZpc2liaWxpdHk6IHBzLnZpc2liaWxpdHksXG5cdFx0XHRcdHZpc2libGVVc2VySWRzOiBwcy52aXNpYmxlVXNlcklkcyA/PyBbXSxcblx0XHRcdFx0Y2hhbm5lbElkOiBwcy5jaGFubmVsSWQgPz8gbnVsbCxcblx0XHRcdFx0c2NoZWR1bGVkQXQ6IHBzLnNjaGVkdWxlZEF0ID8gbmV3IERhdGUocHMuc2NoZWR1bGVkQXQpIDogbnVsbCxcblx0XHRcdFx0aXNBY3R1YWxseVNjaGVkdWxlZDogcHMuaXNBY3R1YWxseVNjaGVkdWxlZCxcblx0XHRcdH0pLmNhdGNoKChlcnIpID0+IHtcblx0XHRcdFx0aWYgKGVyciBpbnN0YW5jZW9mIElkZW50aWZpYWJsZUVycm9yKSB7XG5cdFx0XHRcdFx0c3dpdGNoIChlcnIuaWQpIHtcblx0XHRcdFx0XHRcdGNhc2UgJzllZTMzYmJlLWZkZTMtNGM3MS05YjUxLWU1MDQ5MmM2YjljOCc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50b29NYW55RHJhZnRzKTtcblx0XHRcdFx0XHRcdGNhc2UgJzA0ZGE0NTdkLWIwODMtNDA1NS05MDgyLTk1NTUyNWVkYTVhNSc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jYW5ub3RDcmVhdGVBbHJlYWR5RXhwaXJlZFBvbGwpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnYjY5OTI1NDQtNjNlNy02N2YwLWZhN2YtMzI0NDRiMWI1MzA2Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZpbGUpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnNjQ5Mjk4NzAtMjU0MC00ZDExLWFmNDEtM2I0ODRkNzhjOTU2Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJlbm90ZVRhcmdldCk7XG5cdFx0XHRcdFx0XHRjYXNlICc3NmNjNTU4My01YTE0LTRhZDMtODcxNy0wMjk4NTA3ZTMyZGInOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVSZW5vdGUpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnMDc1Y2EyOTgtZTZlNy00ODVhLWI1NzAtNTFhMTI4YmI1MTY4Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnlvdUhhdmVCZWVuQmxvY2tlZCk7XG5cdFx0XHRcdFx0XHRjYXNlICc4MWViODE4OC1hZWExLTRlMzUtOWE4Zi0zMzM0YTNiZTk4NTUnOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVub3RlRHVlVG9WaXNpYmlsaXR5KTtcblx0XHRcdFx0XHRcdGNhc2UgJzY4MTUzOTlhLTZmMTMtNDA2OS1iNjBkLWVkNTE1NjI0OWQxMic6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDaGFubmVsKTtcblx0XHRcdFx0XHRcdGNhc2UgJ2VkMTk1MmFjLTJkMjYtNDk1Ny04YjMwLTJkZWRhNzZiZWRmNyc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jYW5ub3RSZW5vdGVUb0V4dGVybmFsKTtcblx0XHRcdFx0XHRcdGNhc2UgJ2M0NzIxODQxLTIyZmMtNGJiNy1hZDNkLTg5N2VmMWQzNzViNSc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSZXBseVRhcmdldCk7XG5cdFx0XHRcdFx0XHRjYXNlICdlNmMxMGI1Ny0yYzA5LTRkYTMtYmQ0ZC1lZGEwNWQ1MWQxNDAnOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVwbHlUb1B1cmVSZW5vdGUpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnNTkzYzMyM2MtNmI2YS00NTAxLWEyNWMtMmYzNmJkMmE5M2Q2Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNhbm5vdFJlcGx5VG9JbnZpc2libGVOb3RlKTtcblx0XHRcdFx0XHRcdGNhc2UgJzIxNWRiYzc2LTMzNmMtNGQyYS05NjA1LTk1NzY2YmE3ZGFiMCc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jYW5ub3RSZXBseVRvU3BlY2lmaWVkVmlzaWJpbGl0eU5vdGVXaXRoRXh0ZW5kZWRWaXNpYmlsaXR5KTtcblx0XHRcdFx0XHRcdGNhc2UgJ2MzMjc1ZjE5LTQ1NTgtNGM1OS04M2UxLTRmNjg0YjVmYWI2Nic6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50b29NYW55U2NoZWR1bGVkTm90ZXMpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnOTRhODlhNDMtMzU5MS00MDBhLTljMTctZGQxNjZlNzFmZGZhJzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnNjaGVkdWxlZEF0UmVxdWlyZWQpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnYjM0ZDBjMWItOTk2Zi00ZTM0LWE0MjgtYzYzNmQ5OGRmNDU3Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnNjaGVkdWxlZEF0TXVzdEJlSW5GdXR1cmUpO1xuXHRcdFx0XHRcdFx0ZGVmYXVsdDpcblx0XHRcdFx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fVxuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgY3JlYXRlZERyYWZ0ID0gYXdhaXQgdGhpcy5ub3RlRHJhZnRFbnRpdHlTZXJ2aWNlLnBhY2soZHJhZnQsIG1lKTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0Y3JlYXRlZERyYWZ0LFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiTm90ZURyYWZ0U2VydmljZSIsIk1BWF9OT1RFX1RFWFRfTEVOR1RIIiwiQXBpRXJyb3IiLCJOb3RlRHJhZnRFbnRpdHlTZXJ2aWNlIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJjcmVhdGVkRHJhZnQiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hSZW5vdGVUYXJnZXQiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiY2Fubm90UmVSZW5vdGUiLCJjYW5ub3RSZW5vdGVEdWVUb1Zpc2liaWxpdHkiLCJub1N1Y2hSZXBseVRhcmdldCIsImNhbm5vdFJlcGx5VG9JbnZpc2libGVOb3RlIiwiY2Fubm90UmVwbHlUb1B1cmVSZW5vdGUiLCJjYW5ub3RSZXBseVRvU3BlY2lmaWVkVmlzaWJpbGl0eU5vdGVXaXRoRXh0ZW5kZWRWaXNpYmlsaXR5IiwiY2Fubm90Q3JlYXRlQWxyZWFkeUV4cGlyZWRQb2xsIiwibm9TdWNoQ2hhbm5lbCIsInlvdUhhdmVCZWVuQmxvY2tlZCIsIm5vU3VjaEZpbGUiLCJjYW5ub3RSZW5vdGVPdXRzaWRlT2ZDaGFubmVsIiwiY29udGFpbnNQcm9oaWJpdGVkV29yZHMiLCJjb250YWluc1Rvb01hbnlNZW50aW9ucyIsInRvb01hbnlEcmFmdHMiLCJ0b29NYW55U2NoZWR1bGVkTm90ZXMiLCJjYW5ub3RSZW5vdGVUb0V4dGVybmFsIiwic2NoZWR1bGVkQXRSZXF1aXJlZCIsInNjaGVkdWxlZEF0TXVzdEJlSW5GdXR1cmUiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwicGFyYW1EZWYiLCJ2aXNpYmlsaXR5IiwiZW51bSIsImRlZmF1bHQiLCJ2aXNpYmxlVXNlcklkcyIsInVuaXF1ZUl0ZW1zIiwiaXRlbXMiLCJmb3JtYXQiLCJjdyIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsImhhc2h0YWciLCJsb2NhbE9ubHkiLCJyZWFjdGlvbkFjY2VwdGFuY2UiLCJyZXBseUlkIiwicmVub3RlSWQiLCJjaGFubmVsSWQiLCJ0ZXh0IiwiZmlsZUlkcyIsIm1pbkl0ZW1zIiwibWF4SXRlbXMiLCJwb2xsIiwiY2hvaWNlcyIsIm11bHRpcGxlIiwiZXhwaXJlc0F0IiwiZXhwaXJlZEFmdGVyIiwibWluaW11bSIsInJlcXVpcmVkIiwic2NoZWR1bGVkQXQiLCJpc0FjdHVhbGx5U2NoZWR1bGVkIiwibm90ZURyYWZ0U2VydmljZSIsIm5vdGVEcmFmdEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiZHJhZnQiLCJjcmVhdGUiLCJwb2xsQ2hvaWNlcyIsInBvbGxNdWx0aXBsZSIsInBvbGxFeHBpcmVzQXQiLCJEYXRlIiwicG9sbEV4cGlyZWRBZnRlciIsImhhc1BvbGwiLCJjYXRjaCIsImVyciIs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