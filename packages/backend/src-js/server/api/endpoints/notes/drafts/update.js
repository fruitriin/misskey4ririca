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
import { NoteDraftEntityService } from "../../../../../core/entities/NoteDraftEntityService.js";
import { IdentifiableError } from "../../../../../misc/identifiable-error.js";
import { ApiError } from "../../../error.js";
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
            updatedDraft: {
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
        cannotReplyToSpecifiedNoteWithExtendedVisibility: {
            message: 'You cannot reply to a specified visibility note with extended visibility.',
            code: 'CANNOT_REPLY_TO_SPECIFIED_NOTE_WITH_EXTENDED_VISIBILITY',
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
        noSuchNoteDraft: {
            message: 'No such note draft.',
            code: 'NO_SUCH_NOTE_DRAFT',
            id: '49cd6b9d-848e-41ee-b0b9-adaca711a6b1'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '56f35758-7dd5-468b-8439-5d6fb8ec9b8e'
        },
        noSuchRenote: {
            message: 'No such renote.',
            code: 'NO_SUCH_RENOTE',
            id: '64929870-2540-4d11-af41-3b484d78c956'
        },
        cannotRenote: {
            message: 'Cannot renote.',
            code: 'CANNOT_RENOTE',
            id: '76cc5583-5a14-4ad3-8717-0298507e32db'
        },
        cannotRenoteToExternal: {
            message: 'Cannot Renote to External.',
            code: 'CANNOT_RENOTE_TO_EXTERNAL',
            id: 'ed1952ac-2d26-4957-8b30-2deda76bedf7'
        },
        noSuchReply: {
            message: 'No such reply.',
            code: 'NO_SUCH_REPLY',
            id: 'c4721841-22fc-4bb7-ad3d-897ef1d375b5'
        },
        cannotReplyToSpecifiedVisibilityNoteWithExtendedVisibility: {
            message: 'You cannot reply to a specified visibility note with extended visibility.',
            code: 'CANNOT_REPLY_TO_SPECIFIED_VISIBILITY_NOTE_WITH_EXTENDED_VISIBILITY',
            id: '215dbc76-336c-4d2a-9605-95766ba7dab0'
        },
        tooManyScheduledNotes: {
            message: 'You cannot create scheduled notes any more.',
            code: 'TOO_MANY_SCHEDULED_NOTES',
            id: '02f5df79-08ae-4a33-8524-f1503c8f6212'
        },
        scheduledAtRequired: {
            message: 'scheduledAt is required when isActuallyScheduled is true.',
            code: 'SCHEDULED_AT_REQUIRED',
            id: 'fe9737d5-cc41-498c-af9d-149207307530'
        },
        scheduledAtMustBeInFuture: {
            message: 'scheduledAt must be in the future.',
            code: 'SCHEDULED_AT_MUST_BE_IN_FUTURE',
            id: 'ed1a6673-d0d1-4364-aaae-9bf3f139cbc5'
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
        draftId: {
            type: 'string',
            nullable: false,
            format: 'misskey:id'
        },
        visibility: {
            type: 'string',
            enum: [
                'public',
                'home',
                'followers',
                'specified'
            ]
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
            type: 'boolean'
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
            ]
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
        // See https://github.com/misskey-dev/misskey/pull/10082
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
            type: 'boolean'
        }
    },
    required: [
        'draftId'
    ]
};
export default class _class extends Endpoint {
    noteDraftService;
    noteDraftEntityService;
    constructor(noteDraftService, noteDraftEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const draft = await this.noteDraftService.update(me, ps.draftId, {
                fileIds: ps.fileIds,
                pollChoices: ps.poll?.choices,
                pollMultiple: ps.poll?.multiple,
                pollExpiresAt: ps.poll?.expiresAt ? new Date(ps.poll.expiresAt) : null,
                pollExpiredAfter: ps.poll?.expiredAfter,
                text: ps.text,
                replyId: ps.replyId,
                renoteId: ps.renoteId,
                cw: ps.cw,
                hashtag: ps.hashtag,
                localOnly: ps.localOnly,
                reactionAcceptance: ps.reactionAcceptance,
                visibility: ps.visibility,
                visibleUserIds: ps.visibleUserIds,
                channelId: ps.channelId,
                scheduledAt: ps.scheduledAt ? new Date(ps.scheduledAt) : null,
                isActuallyScheduled: ps.isActuallyScheduled
            }).catch((err)=>{
                if (err instanceof IdentifiableError) {
                    switch(err.id){
                        case '49cd6b9d-848e-41ee-b0b9-adaca711a6b1':
                            throw new ApiError(meta.errors.noSuchNoteDraft);
                        case '04da457d-b083-4055-9082-955525eda5a5':
                            throw new ApiError(meta.errors.cannotCreateAlreadyExpiredPoll);
                        case 'b6992544-63e7-67f0-fa7f-32444b1b5306':
                            throw new ApiError(meta.errors.noSuchFile);
                        case '64929870-2540-4d11-af41-3b484d78c956':
                            throw new ApiError(meta.errors.noSuchRenote);
                        case '76cc5583-5a14-4ad3-8717-0298507e32db':
                            throw new ApiError(meta.errors.cannotRenote);
                        case '075ca298-e6e7-485a-b570-51a128bb5168':
                            throw new ApiError(meta.errors.youHaveBeenBlocked);
                        case '81eb8188-aea1-4e35-9a8f-3334a3be9855':
                            throw new ApiError(meta.errors.cannotRenoteDueToVisibility);
                        case '6815399a-6f13-4069-b60d-ed5156249d12':
                            throw new ApiError(meta.errors.noSuchChannel);
                        case 'ed1952ac-2d26-4957-8b30-2deda76bedf7':
                            throw new ApiError(meta.errors.cannotRenoteToExternal);
                        case 'c4721841-22fc-4bb7-ad3d-897ef1d375b5':
                            throw new ApiError(meta.errors.noSuchReply);
                        case 'e6c10b57-2c09-4da3-bd4d-eda05d51d140':
                            throw new ApiError(meta.errors.cannotReplyToPureRenote);
                        case '593c323c-6b6a-4501-a25c-2f36bd2a93d6':
                            throw new ApiError(meta.errors.cannotReplyToInvisibleNote);
                        case '215dbc76-336c-4d2a-9605-95766ba7dab0':
                            throw new ApiError(meta.errors.cannotReplyToSpecifiedNoteWithExtendedVisibility);
                        case 'b5c90186-4ab0-49c8-9bba-a1f76c282ba4':
                            throw new ApiError(meta.errors.noSuchRenoteTarget);
                        case 'fd4cc33e-2a37-48dd-99cc-9b806eb2031a':
                            throw new ApiError(meta.errors.cannotReRenote);
                        case '749ee0f6-d3da-459a-bf02-282e2da4292c':
                            throw new ApiError(meta.errors.noSuchReplyTarget);
                        case '33510210-8452-094c-6227-4a6c05d99f00':
                            throw new ApiError(meta.errors.cannotRenoteOutsideOfChannel);
                        case 'aa6e01d3-a85c-669d-758a-76aab43af334':
                            throw new ApiError(meta.errors.containsProhibitedWords);
                        case '4de0363a-3046-481b-9b0f-feff3e211025':
                            throw new ApiError(meta.errors.containsTooManyMentions);
                        case 'bacdf856-5c51-4159-b88a-804fa5103be5':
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
            const updatedDraft = await this.noteDraftEntityService.pack(draft, me);
            return {
                updatedDraft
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9kcmFmdHMvdXBkYXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZURyYWZ0U2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RlRHJhZnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IE1BWF9OT1RFX1RFWFRfTEVOR1RIIH0gZnJvbSAnQC9jb25zdC5qcyc7XG5pbXBvcnQgeyBOb3RlRHJhZnRFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL05vdGVEcmFmdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcycsICdkcmFmdHMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHR1cGRhdGVkRHJhZnQ6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRyZWY6ICdOb3RlRHJhZnQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJlbm90ZVRhcmdldDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcmVub3RlIHRhcmdldC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUkVOT1RFX1RBUkdFVCcsXG5cdFx0XHRpZDogJ2I1YzkwMTg2LTRhYjAtNDljOC05YmJhLWExZjc2YzI4MmJhNCcsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlUmVub3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbiBub3QgUmVub3RlIGEgcHVyZSBSZW5vdGUuJyxcblx0XHRcdGNvZGU6ICdDQU5OT1RfUkVOT1RFX1RPX0FfUFVSRV9SRU5PVEUnLFxuXHRcdFx0aWQ6ICdmZDRjYzMzZS0yYTM3LTQ4ZGQtOTljYy05YjgwNmViMjAzMWEnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RSZW5vdGVEdWVUb1Zpc2liaWxpdHk6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2FuIG5vdCBSZW5vdGUgZHVlIHRvIHRhcmdldCB2aXNpYmlsaXR5LicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFTk9URV9EVUVfVE9fVklTSUJJTElUWScsXG5cdFx0XHRpZDogJ2JlOTUyOWU5LWZlNzItNGRlMC1hZTQzLTBiMzYzYzQ5MzhhZicsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFJlcGx5VGFyZ2V0OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByZXBseSB0YXJnZXQuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JFUExZX1RBUkdFVCcsXG5cdFx0XHRpZDogJzc0OWVlMGY2LWQzZGEtNDU5YS1iZjAyLTI4MmUyZGE0MjkyYycsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlcGx5VG9JbnZpc2libGVOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCByZXBseSB0byBhbiBpbnZpc2libGUgTm90ZS4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9SRVBMWV9UT19BTl9JTlZJU0lCTEVfTk9URScsXG5cdFx0XHRpZDogJ2I5ODk4MGZhLTM3ODAtNDA2Yy1hOTM1LWI2ZDBlZWVlMTBkMScsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlcGx5VG9QdXJlUmVub3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbiBub3QgcmVwbHkgdG8gYSBwdXJlIFJlbm90ZS4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9SRVBMWV9UT19BX1BVUkVfUkVOT1RFJyxcblx0XHRcdGlkOiAnM2FjNzRhODQtOGZkNS00YmIwLTg3MGYtMDE4MDRmODJjZTE1Jyxcblx0XHR9LFxuXG5cdFx0Y2Fubm90UmVwbHlUb1NwZWNpZmllZE5vdGVXaXRoRXh0ZW5kZWRWaXNpYmlsaXR5OiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCByZXBseSB0byBhIHNwZWNpZmllZCB2aXNpYmlsaXR5IG5vdGUgd2l0aCBleHRlbmRlZCB2aXNpYmlsaXR5LicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFUExZX1RPX1NQRUNJRklFRF9OT1RFX1dJVEhfRVhURU5ERURfVklTSUJJTElUWScsXG5cdFx0XHRpZDogJ2VkOTQwNDEwLTUzNWMtNGQ1ZS1iZmEzLWFmNzk4NjcxZTkzYycsXG5cdFx0fSxcblxuXHRcdGNhbm5vdENyZWF0ZUFscmVhZHlFeHBpcmVkUG9sbDoge1xuXHRcdFx0bWVzc2FnZTogJ1BvbGwgaXMgYWxyZWFkeSBleHBpcmVkLicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX0NSRUFURV9BTFJFQURZX0VYUElSRURfUE9MTCcsXG5cdFx0XHRpZDogJzA0ZGE0NTdkLWIwODMtNDA1NS05MDgyLTk1NTUyNWVkYTVhNScsXG5cdFx0fSxcblxuXHRcdG5vU3VjaENoYW5uZWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNoYW5uZWwuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NIQU5ORUwnLFxuXHRcdFx0aWQ6ICdiMTY1MzkyMy01NDUzLTRlZGMtYjc4Ni03YzRmMzliYjBiYmInLFxuXHRcdH0sXG5cblx0XHR5b3VIYXZlQmVlbkJsb2NrZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgaGF2ZSBiZWVuIGJsb2NrZWQgYnkgdGhpcyB1c2VyLicsXG5cdFx0XHRjb2RlOiAnWU9VX0hBVkVfQkVFTl9CTE9DS0VEJyxcblx0XHRcdGlkOiAnYjM5MGQ3ZTEtOGE1ZS00NmVkLWI2MjUtMDYyNzFjYWZkM2QzJyxcblx0XHR9LFxuXG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ1NvbWUgZmlsZXMgYXJlIG5vdCBmb3VuZC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2I2OTkyNTQ0LTYzZTctNjdmMC1mYTdmLTMyNDQ0YjFiNTMwNicsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlbm90ZU91dHNpZGVPZkNoYW5uZWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgcmVub3RlIG91dHNpZGUgb2YgY2hhbm5lbC4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9SRU5PVEVfT1VUU0lERV9PRl9DSEFOTkVMJyxcblx0XHRcdGlkOiAnMzM1MTAyMTAtODQ1Mi0wOTRjLTYyMjctNGE2YzA1ZDk5ZjAwJyxcblx0XHR9LFxuXG5cdFx0Y29udGFpbnNQcm9oaWJpdGVkV29yZHM6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgcG9zdCBiZWNhdXNlIGl0IGNvbnRhaW5zIHByb2hpYml0ZWQgd29yZHMuJyxcblx0XHRcdGNvZGU6ICdDT05UQUlOU19QUk9ISUJJVEVEX1dPUkRTJyxcblx0XHRcdGlkOiAnYWE2ZTAxZDMtYTg1Yy02NjlkLTc1OGEtNzZhYWI0M2FmMzM0Jyxcblx0XHR9LFxuXG5cdFx0Y29udGFpbnNUb29NYW55TWVudGlvbnM6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgcG9zdCBiZWNhdXNlIGl0IGV4Y2VlZHMgdGhlIGFsbG93ZWQgbnVtYmVyIG9mIG1lbnRpb25zLicsXG5cdFx0XHRjb2RlOiAnQ09OVEFJTlNfVE9PX01BTllfTUVOVElPTlMnLFxuXHRcdFx0aWQ6ICc0ZGUwMzYzYS0zMDQ2LTQ4MWItOWIwZi1mZWZmM2UyMTEwMjUnLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hOb3RlRHJhZnQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIG5vdGUgZHJhZnQuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX05PVEVfRFJBRlQnLFxuXHRcdFx0aWQ6ICc0OWNkNmI5ZC04NDhlLTQxZWUtYjBiOS1hZGFjYTcxMWE2YjEnLFxuXHRcdH0sXG5cblx0XHRhY2Nlc3NEZW5pZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdBY2Nlc3MgZGVuaWVkLicsXG5cdFx0XHRjb2RlOiAnQUNDRVNTX0RFTklFRCcsXG5cdFx0XHRpZDogJzU2ZjM1NzU4LTdkZDUtNDY4Yi04NDM5LTVkNmZiOGVjOWI4ZScsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFJlbm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcmVub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9SRU5PVEUnLFxuXHRcdFx0aWQ6ICc2NDkyOTg3MC0yNTQwLTRkMTEtYWY0MS0zYjQ4NGQ3OGM5NTYnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RSZW5vdGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgcmVub3RlLicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFTk9URScsXG5cdFx0XHRpZDogJzc2Y2M1NTgzLTVhMTQtNGFkMy04NzE3LTAyOTg1MDdlMzJkYicsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlbm90ZVRvRXh0ZXJuYWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgUmVub3RlIHRvIEV4dGVybmFsLicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFTk9URV9UT19FWFRFUk5BTCcsXG5cdFx0XHRpZDogJ2VkMTk1MmFjLTJkMjYtNDk1Ny04YjMwLTJkZWRhNzZiZWRmNycsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFJlcGx5OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByZXBseS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUkVQTFknLFxuXHRcdFx0aWQ6ICdjNDcyMTg0MS0yMmZjLTRiYjctYWQzZC04OTdlZjFkMzc1YjUnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RSZXBseVRvU3BlY2lmaWVkVmlzaWJpbGl0eU5vdGVXaXRoRXh0ZW5kZWRWaXNpYmlsaXR5OiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCByZXBseSB0byBhIHNwZWNpZmllZCB2aXNpYmlsaXR5IG5vdGUgd2l0aCBleHRlbmRlZCB2aXNpYmlsaXR5LicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFUExZX1RPX1NQRUNJRklFRF9WSVNJQklMSVRZX05PVEVfV0lUSF9FWFRFTkRFRF9WSVNJQklMSVRZJyxcblx0XHRcdGlkOiAnMjE1ZGJjNzYtMzM2Yy00ZDJhLTk2MDUtOTU3NjZiYTdkYWIwJyxcblx0XHR9LFxuXG5cdFx0dG9vTWFueVNjaGVkdWxlZE5vdGVzOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCBjcmVhdGUgc2NoZWR1bGVkIG5vdGVzIGFueSBtb3JlLicsXG5cdFx0XHRjb2RlOiAnVE9PX01BTllfU0NIRURVTEVEX05PVEVTJyxcblx0XHRcdGlkOiAnMDJmNWRmNzktMDhhZS00YTMzLTg1MjQtZjE1MDNjOGY2MjEyJyxcblx0XHR9LFxuXG5cdFx0c2NoZWR1bGVkQXRSZXF1aXJlZDoge1xuXHRcdFx0bWVzc2FnZTogJ3NjaGVkdWxlZEF0IGlzIHJlcXVpcmVkIHdoZW4gaXNBY3R1YWxseVNjaGVkdWxlZCBpcyB0cnVlLicsXG5cdFx0XHRjb2RlOiAnU0NIRURVTEVEX0FUX1JFUVVJUkVEJyxcblx0XHRcdGlkOiAnZmU5NzM3ZDUtY2M0MS00OThjLWFmOWQtMTQ5MjA3MzA3NTMwJyxcblx0XHR9LFxuXG5cdFx0c2NoZWR1bGVkQXRNdXN0QmVJbkZ1dHVyZToge1xuXHRcdFx0bWVzc2FnZTogJ3NjaGVkdWxlZEF0IG11c3QgYmUgaW4gdGhlIGZ1dHVyZS4nLFxuXHRcdFx0Y29kZTogJ1NDSEVEVUxFRF9BVF9NVVNUX0JFX0lOX0ZVVFVSRScsXG5cdFx0XHRpZDogJ2VkMWE2NjczLWQwZDEtNDM2NC1hYWFlLTliZjNmMTM5Y2JjNScsXG5cdFx0fSxcblx0fSxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDMwMCxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRkcmFmdElkOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogZmFsc2UsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dmlzaWJpbGl0eTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydwdWJsaWMnLCAnaG9tZScsICdmb2xsb3dlcnMnLCAnc3BlY2lmaWVkJ10gfSxcblx0XHR2aXNpYmxlVXNlcklkczogeyB0eXBlOiAnYXJyYXknLCB1bmlxdWVJdGVtczogdHJ1ZSwgaXRlbXM6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyxcblx0XHR9IH0sXG5cdFx0Y3c6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTAwIH0sXG5cdFx0aGFzaHRhZzogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIG1heExlbmd0aDogMjAwIH0sXG5cdFx0bG9jYWxPbmx5OiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdHJlYWN0aW9uQWNjZXB0YW5jZTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIGVudW06IFtudWxsLCAnbGlrZU9ubHknLCAnbGlrZU9ubHlGb3JSZW1vdGUnLCAnbm9uU2Vuc2l0aXZlT25seScsICdub25TZW5zaXRpdmVPbmx5Rm9yTG9jYWxMaWtlT25seUZvclJlbW90ZSddIH0sXG5cdFx0cmVwbHlJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0cmVub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGNoYW5uZWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cblx0XHQvLyBhbnlPZuWGheOBq+ODkOODquODh+ODvOOCt+ODp+ODs+OCkuabuOOBhOOBpuOCguacgOWIneOBruS4gOOBpOOBl+OBi+ODgeOCp+ODg+OCr+OBleOCjOOBquOBhFxuXHRcdC8vIFNlZSBodHRwczovL2dpdGh1Yi5jb20vbWlzc2tleS1kZXYvbWlzc2tleS9wdWxsLzEwMDgyXG5cdFx0dGV4dDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRtaW5MZW5ndGg6IDAsXG5cdFx0XHRtYXhMZW5ndGg6IE1BWF9OT1RFX1RFWFRfTEVOR1RILFxuXHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRmaWxlSWRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0dW5pcXVlSXRlbXM6IHRydWUsXG5cdFx0XHRtaW5JdGVtczogMCxcblx0XHRcdG1heEl0ZW1zOiAxNixcblx0XHRcdGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdH0sXG5cdFx0cG9sbDoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0Y2hvaWNlczoge1xuXHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0dW5pcXVlSXRlbXM6IHRydWUsXG5cdFx0XHRcdFx0bWluSXRlbXM6IDAsXG5cdFx0XHRcdFx0bWF4SXRlbXM6IDEwLFxuXHRcdFx0XHRcdGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogNTAgfSxcblx0XHRcdFx0fSxcblx0XHRcdFx0bXVsdGlwbGU6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0XHRcdGV4cGlyZXNBdDogeyB0eXBlOiAnaW50ZWdlcicsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0XHRcdGV4cGlyZWRBZnRlcjogeyB0eXBlOiAnaW50ZWdlcicsIG51bGxhYmxlOiB0cnVlLCBtaW5pbXVtOiAxIH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVxdWlyZWQ6IFsnY2hvaWNlcyddLFxuXHRcdH0sXG5cdFx0c2NoZWR1bGVkQXQ6IHsgdHlwZTogJ2ludGVnZXInLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGlzQWN0dWFsbHlTY2hlZHVsZWQ6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2RyYWZ0SWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG5vdGVEcmFmdFNlcnZpY2U6IE5vdGVEcmFmdFNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlRHJhZnRFbnRpdHlTZXJ2aWNlOiBOb3RlRHJhZnRFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZHJhZnQgPSBhd2FpdCB0aGlzLm5vdGVEcmFmdFNlcnZpY2UudXBkYXRlKG1lLCBwcy5kcmFmdElkLCB7XG5cdFx0XHRcdGZpbGVJZHM6IHBzLmZpbGVJZHMsXG5cdFx0XHRcdHBvbGxDaG9pY2VzOiBwcy5wb2xsPy5jaG9pY2VzLFxuXHRcdFx0XHRwb2xsTXVsdGlwbGU6IHBzLnBvbGw/Lm11bHRpcGxlLFxuXHRcdFx0XHRwb2xsRXhwaXJlc0F0OiBwcy5wb2xsPy5leHBpcmVzQXQgPyBuZXcgRGF0ZShwcy5wb2xsLmV4cGlyZXNBdCkgOiBudWxsLFxuXHRcdFx0XHRwb2xsRXhwaXJlZEFmdGVyOiBwcy5wb2xsPy5leHBpcmVkQWZ0ZXIsXG5cdFx0XHRcdHRleHQ6IHBzLnRleHQsXG5cdFx0XHRcdHJlcGx5SWQ6IHBzLnJlcGx5SWQsXG5cdFx0XHRcdHJlbm90ZUlkOiBwcy5yZW5vdGVJZCxcblx0XHRcdFx0Y3c6IHBzLmN3LFxuXHRcdFx0XHRoYXNodGFnOiBwcy5oYXNodGFnLFxuXHRcdFx0XHRsb2NhbE9ubHk6IHBzLmxvY2FsT25seSxcblx0XHRcdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiBwcy5yZWFjdGlvbkFjY2VwdGFuY2UsXG5cdFx0XHRcdHZpc2liaWxpdHk6IHBzLnZpc2liaWxpdHksXG5cdFx0XHRcdHZpc2libGVVc2VySWRzOiBwcy52aXNpYmxlVXNlcklkcyxcblx0XHRcdFx0Y2hhbm5lbElkOiBwcy5jaGFubmVsSWQsXG5cdFx0XHRcdHNjaGVkdWxlZEF0OiBwcy5zY2hlZHVsZWRBdCA/IG5ldyBEYXRlKHBzLnNjaGVkdWxlZEF0KSA6IG51bGwsXG5cdFx0XHRcdGlzQWN0dWFsbHlTY2hlZHVsZWQ6IHBzLmlzQWN0dWFsbHlTY2hlZHVsZWQsXG5cdFx0XHR9KS5jYXRjaCgoZXJyKSA9PiB7XG5cdFx0XHRcdGlmIChlcnIgaW5zdGFuY2VvZiBJZGVudGlmaWFibGVFcnJvcikge1xuXHRcdFx0XHRcdHN3aXRjaCAoZXJyLmlkKSB7XG5cdFx0XHRcdFx0XHRjYXNlICc0OWNkNmI5ZC04NDhlLTQxZWUtYjBiOS1hZGFjYTcxMWE2YjEnOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZURyYWZ0KTtcblx0XHRcdFx0XHRcdGNhc2UgJzA0ZGE0NTdkLWIwODMtNDA1NS05MDgyLTk1NTUyNWVkYTVhNSc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jYW5ub3RDcmVhdGVBbHJlYWR5RXhwaXJlZFBvbGwpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnYjY5OTI1NDQtNjNlNy02N2YwLWZhN2YtMzI0NDRiMWI1MzA2Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZpbGUpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnNjQ5Mjk4NzAtMjU0MC00ZDExLWFmNDEtM2I0ODRkNzhjOTU2Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFJlbm90ZSk7XG5cdFx0XHRcdFx0XHRjYXNlICc3NmNjNTU4My01YTE0LTRhZDMtODcxNy0wMjk4NTA3ZTMyZGInOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVub3RlKTtcblx0XHRcdFx0XHRcdGNhc2UgJzA3NWNhMjk4LWU2ZTctNDg1YS1iNTcwLTUxYTEyOGJiNTE2OCc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy55b3VIYXZlQmVlbkJsb2NrZWQpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnODFlYjgxODgtYWVhMS00ZTM1LTlhOGYtMzMzNGEzYmU5ODU1Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNhbm5vdFJlbm90ZUR1ZVRvVmlzaWJpbGl0eSk7XG5cdFx0XHRcdFx0XHRjYXNlICc2ODE1Mzk5YS02ZjEzLTQwNjktYjYwZC1lZDUxNTYyNDlkMTInOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQ2hhbm5lbCk7XG5cdFx0XHRcdFx0XHRjYXNlICdlZDE5NTJhYy0yZDI2LTQ5NTctOGIzMC0yZGVkYTc2YmVkZjcnOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVub3RlVG9FeHRlcm5hbCk7XG5cdFx0XHRcdFx0XHRjYXNlICdjNDcyMTg0MS0yMmZjLTRiYjctYWQzZC04OTdlZjFkMzc1YjUnOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUmVwbHkpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnZTZjMTBiNTctMmMwOS00ZGEzLWJkNGQtZWRhMDVkNTFkMTQwJzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNhbm5vdFJlcGx5VG9QdXJlUmVub3RlKTtcblx0XHRcdFx0XHRcdGNhc2UgJzU5M2MzMjNjLTZiNmEtNDUwMS1hMjVjLTJmMzZiZDJhOTNkNic6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jYW5ub3RSZXBseVRvSW52aXNpYmxlTm90ZSk7XG5cdFx0XHRcdFx0XHRjYXNlICcyMTVkYmM3Ni0zMzZjLTRkMmEtOTYwNS05NTc2NmJhN2RhYjAnOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVwbHlUb1NwZWNpZmllZE5vdGVXaXRoRXh0ZW5kZWRWaXNpYmlsaXR5KTtcblx0XHRcdFx0XHRcdGNhc2UgJ2I1YzkwMTg2LTRhYjAtNDljOC05YmJhLWExZjc2YzI4MmJhNCc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSZW5vdGVUYXJnZXQpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnZmQ0Y2MzM2UtMmEzNy00OGRkLTk5Y2MtOWI4MDZlYjIwMzFhJzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNhbm5vdFJlUmVub3RlKTtcblx0XHRcdFx0XHRcdGNhc2UgJzc0OWVlMGY2LWQzZGEtNDU5YS1iZjAyLTI4MmUyZGE0MjkyYyc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSZXBseVRhcmdldCk7XG5cdFx0XHRcdFx0XHRjYXNlICczMzUxMDIxMC04NDUyLTA5NGMtNjIyNy00YTZjMDVkOTlmMDAnOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVub3RlT3V0c2lkZU9mQ2hhbm5lbCk7XG5cdFx0XHRcdFx0XHRjYXNlICdhYTZlMDFkMy1hODVjLTY2OWQtNzU4YS03NmFhYjQzYWYzMzQnOlxuXHRcdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY29udGFpbnNQcm9oaWJpdGVkV29yZHMpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnNGRlMDM2M2EtMzA0Ni00ODFiLTliMGYtZmVmZjNlMjExMDI1Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNvbnRhaW5zVG9vTWFueU1lbnRpb25zKTtcblx0XHRcdFx0XHRcdGNhc2UgJ2JhY2RmODU2LTVjNTEtNDE1OS1iODhhLTgwNGZhNTEwM2JlNSc6XG5cdFx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50b29NYW55U2NoZWR1bGVkTm90ZXMpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnOTRhODlhNDMtMzU5MS00MDBhLTljMTctZGQxNjZlNzFmZGZhJzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnNjaGVkdWxlZEF0UmVxdWlyZWQpO1xuXHRcdFx0XHRcdFx0Y2FzZSAnYjM0ZDBjMWItOTk2Zi00ZTM0LWE0MjgtYzYzNmQ5OGRmNDU3Jzpcblx0XHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnNjaGVkdWxlZEF0TXVzdEJlSW5GdXR1cmUpO1xuXHRcdFx0XHRcdFx0ZGVmYXVsdDpcblx0XHRcdFx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0XHRcdH1cblx0XHRcdFx0fVxuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0Y29uc3QgdXBkYXRlZERyYWZ0ID0gYXdhaXQgdGhpcy5ub3RlRHJhZnRFbnRpdHlTZXJ2aWNlLnBhY2soZHJhZnQsIG1lKTtcblxuXHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0dXBkYXRlZERyYWZ0LFxuXHRcdFx0fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiTm90ZURyYWZ0U2VydmljZSIsIk1BWF9OT1RFX1RFWFRfTEVOR1RIIiwiTm90ZURyYWZ0RW50aXR5U2VydmljZSIsIklkZW50aWZpYWJsZUVycm9yIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJ1cGRhdGVkRHJhZnQiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hSZW5vdGVUYXJnZXQiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiY2Fubm90UmVSZW5vdGUiLCJjYW5ub3RSZW5vdGVEdWVUb1Zpc2liaWxpdHkiLCJub1N1Y2hSZXBseVRhcmdldCIsImNhbm5vdFJlcGx5VG9JbnZpc2libGVOb3RlIiwiY2Fubm90UmVwbHlUb1B1cmVSZW5vdGUiLCJjYW5ub3RSZXBseVRvU3BlY2lmaWVkTm90ZVdpdGhFeHRlbmRlZFZpc2liaWxpdHkiLCJjYW5ub3RDcmVhdGVBbHJlYWR5RXhwaXJlZFBvbGwiLCJub1N1Y2hDaGFubmVsIiwieW91SGF2ZUJlZW5CbG9ja2VkIiwibm9TdWNoRmlsZSIsImNhbm5vdFJlbm90ZU91dHNpZGVPZkNoYW5uZWwiLCJjb250YWluc1Byb2hpYml0ZWRXb3JkcyIsImNvbnRhaW5zVG9vTWFueU1lbnRpb25zIiwibm9TdWNoTm90ZURyYWZ0IiwiYWNjZXNzRGVuaWVkIiwibm9TdWNoUmVub3RlIiwiY2Fubm90UmVub3RlIiwiY2Fubm90UmVub3RlVG9FeHRlcm5hbCIsIm5vU3VjaFJlcGx5IiwiY2Fubm90UmVwbHlUb1NwZWNpZmllZFZpc2liaWxpdHlOb3RlV2l0aEV4dGVuZGVkVmlzaWJpbGl0eSIsInRvb01hbnlTY2hlZHVsZWROb3RlcyIsInNjaGVkdWxlZEF0UmVxdWlyZWQiLCJzY2hlZHVsZWRBdE11c3RCZUluRnV0dXJlIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsInBhcmFtRGVmIiwiZHJhZnRJZCIsImZvcm1hdCIsInZpc2liaWxpdHkiLCJlbnVtIiwidmlzaWJsZVVzZXJJZHMiLCJ1bmlxdWVJdGVtcyIsIml0ZW1zIiwiY3ciLCJtaW5MZW5ndGgiLCJtYXhMZW5ndGgiLCJoYXNodGFnIiwibG9jYWxPbmx5IiwicmVhY3Rpb25BY2NlcHRhbmNlIiwicmVwbHlJZCIsInJlbm90ZUlkIiwiY2hhbm5lbElkIiwidGV4dCIsImZpbGVJZHMiLCJtaW5JdGVtcyIsIm1heEl0ZW1zIiwicG9sbCIsImNob2ljZXMiLCJtdWx0aXBsZSIsImV4cGlyZXNBdCIsImV4cGlyZWRBZnRlciIsIm1pbmltdW0iLCJyZXF1aXJlZCIsInNjaGVkdWxlZEF0IiwiaXNBY3R1YWxseVNjaGVkdWxlZCIsIm5vdGVEcmFmdFNlcnZpY2UiLCJub3RlRHJhZnRFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImRyYWZ0IiwidXBkYXRlIiwicG9sbENob2ljZXMiLCJwb2xsTXVsdGlwbGUiLCJwb2xsRXhwaXJlc0F0IiwiRGF0ZSIsInBvbGxFeHBpcmVkQWZ0ZXIiLCJjYXRjaCIsImVyciIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsZ0JBQWdCLFFBQVEsMENBQTZCO0FBQzlELFNBQVNDLG9CQUFvQixRQUFRLDBCQUFhO0FBQ2xELFNBQVNDLHNCQUFzQixRQUFRLHlEQUE0QztBQUNuRixTQUFTQyxpQkFBaUIsUUFBUSw0Q0FBK0I7QUFDakUsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVM7SUFFekJDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsY0FBYztnQkFDYkosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JHLEtBQUs7WUFDTjtRQUNEO0lBQ0Q7SUFFQUMsUUFBUTtRQUNQQyxvQkFBb0I7WUFDbkJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsZ0JBQWdCO1lBQ2ZILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsNkJBQTZCO1lBQzVCSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFHLG1CQUFtQjtZQUNsQkwsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBSSw0QkFBNEI7WUFDM0JOLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUsseUJBQXlCO1lBQ3hCUCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFNLGtEQUFrRDtZQUNqRFIsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBTyxnQ0FBZ0M7WUFDL0JULFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQVEsZUFBZTtZQUNkVixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFTLG9CQUFvQjtZQUNuQlgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBVSxZQUFZO1lBQ1haLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQVcsOEJBQThCO1lBQzdCYixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFZLHlCQUF5QjtZQUN4QmQsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBYSx5QkFBeUI7WUFDeEJmLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQWMsaUJBQWlCO1lBQ2hCaEIsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBZSxjQUFjO1lBQ2JqQixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFnQixjQUFjO1lBQ2JsQixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFpQixjQUFjO1lBQ2JuQixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFrQix3QkFBd0I7WUFDdkJwQixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFtQixhQUFhO1lBQ1pyQixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFvQiw0REFBNEQ7WUFDM0R0QixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFxQix1QkFBdUI7WUFDdEJ2QixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFzQixxQkFBcUI7WUFDcEJ4QixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUF1QiwyQkFBMkI7WUFDMUJ6QixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQXdCLE9BQU87UUFDTkMsVUFBVWhELEdBQUc7UUFDYmlELEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJyQyxNQUFNO0lBQ05HLFlBQVk7UUFDWG1DLFNBQVM7WUFBRXRDLE1BQU07WUFBVUUsVUFBVTtZQUFPcUMsUUFBUTtRQUFhO1FBQ2pFQyxZQUFZO1lBQUV4QyxNQUFNO1lBQVV5QyxNQUFNO2dCQUFDO2dCQUFVO2dCQUFRO2dCQUFhO2FBQVk7UUFBQztRQUNqRkMsZ0JBQWdCO1lBQUUxQyxNQUFNO1lBQVMyQyxhQUFhO1lBQU1DLE9BQU87Z0JBQzFENUMsTUFBTTtnQkFBVXVDLFFBQVE7WUFDekI7UUFBRTtRQUNGTSxJQUFJO1lBQUU3QyxNQUFNO1lBQVVFLFVBQVU7WUFBTTRDLFdBQVc7WUFBR0MsV0FBVztRQUFJO1FBQ25FQyxTQUFTO1lBQUVoRCxNQUFNO1lBQVVFLFVBQVU7WUFBTTZDLFdBQVc7UUFBSTtRQUMxREUsV0FBVztZQUFFakQsTUFBTTtRQUFVO1FBQzdCa0Qsb0JBQW9CO1lBQUVsRCxNQUFNO1lBQVVFLFVBQVU7WUFBTXVDLE1BQU07Z0JBQUM7Z0JBQU07Z0JBQVk7Z0JBQXFCO2dCQUFvQjthQUE0QztRQUFDO1FBQ3JLVSxTQUFTO1lBQUVuRCxNQUFNO1lBQVV1QyxRQUFRO1lBQWNyQyxVQUFVO1FBQUs7UUFDaEVrRCxVQUFVO1lBQUVwRCxNQUFNO1lBQVV1QyxRQUFRO1lBQWNyQyxVQUFVO1FBQUs7UUFDakVtRCxXQUFXO1lBQUVyRCxNQUFNO1lBQVV1QyxRQUFRO1lBQWNyQyxVQUFVO1FBQUs7UUFFbEUscUNBQXFDO1FBQ3JDLHdEQUF3RDtRQUN4RG9ELE1BQU07WUFDTHRELE1BQU07WUFDTjhDLFdBQVc7WUFDWEMsV0FBV3pEO1lBQ1hZLFVBQVU7UUFDWDtRQUNBcUQsU0FBUztZQUNSdkQsTUFBTTtZQUNOMkMsYUFBYTtZQUNiYSxVQUFVO1lBQ1ZDLFVBQVU7WUFDVmIsT0FBTztnQkFBRTVDLE1BQU07Z0JBQVV1QyxRQUFRO1lBQWE7UUFDL0M7UUFDQW1CLE1BQU07WUFDTDFELE1BQU07WUFDTkUsVUFBVTtZQUNWQyxZQUFZO2dCQUNYd0QsU0FBUztvQkFDUjNELE1BQU07b0JBQ04yQyxhQUFhO29CQUNiYSxVQUFVO29CQUNWQyxVQUFVO29CQUNWYixPQUFPO3dCQUFFNUMsTUFBTTt3QkFBVThDLFdBQVc7d0JBQUdDLFdBQVc7b0JBQUc7Z0JBQ3REO2dCQUNBYSxVQUFVO29CQUFFNUQsTUFBTTtnQkFBVTtnQkFDNUI2RCxXQUFXO29CQUFFN0QsTUFBTTtvQkFBV0UsVUFBVTtnQkFBSztnQkFDN0M0RCxjQUFjO29CQUFFOUQsTUFBTTtvQkFBV0UsVUFBVTtvQkFBTTZELFNBQVM7Z0JBQUU7WUFDN0Q7WUFDQUMsVUFBVTtnQkFBQzthQUFVO1FBQ3RCO1FBQ0FDLGFBQWE7WUFBRWpFLE1BQU07WUFBV0UsVUFBVTtRQUFLO1FBQy9DZ0UscUJBQXFCO1lBQUVsRSxNQUFNO1FBQVU7SUFDeEM7SUFDQWdFLFVBQVU7UUFBQztLQUFVO0FBQ3RCLEVBQVc7QUFHWCxlQUFlLHFCQUFjNUU7OztJQUM1QixZQUNDLEFBQVErRSxnQkFBa0MsRUFDMUMsQUFBUUMsc0JBQThDLENBQ3JEO1FBQ0QsS0FBSyxDQUFDMUUsTUFBTTJDLFVBQVUsT0FBT2dDLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNKLGdCQUFnQixDQUFDSyxNQUFNLENBQUNGLElBQUlELEdBQUcvQixPQUFPLEVBQUU7Z0JBQ2hFaUIsU0FBU2MsR0FBR2QsT0FBTztnQkFDbkJrQixhQUFhSixHQUFHWCxJQUFJLEVBQUVDO2dCQUN0QmUsY0FBY0wsR0FBR1gsSUFBSSxFQUFFRTtnQkFDdkJlLGVBQWVOLEdBQUdYLElBQUksRUFBRUcsWUFBWSxJQUFJZSxLQUFLUCxHQUFHWCxJQUFJLENBQUNHLFNBQVMsSUFBSTtnQkFDbEVnQixrQkFBa0JSLEdBQUdYLElBQUksRUFBRUk7Z0JBQzNCUixNQUFNZSxHQUFHZixJQUFJO2dCQUNiSCxTQUFTa0IsR0FBR2xCLE9BQU87Z0JBQ25CQyxVQUFVaUIsR0FBR2pCLFFBQVE7Z0JBQ3JCUCxJQUFJd0IsR0FBR3hCLEVBQUU7Z0JBQ1RHLFNBQVNxQixHQUFHckIsT0FBTztnQkFDbkJDLFdBQVdvQixHQUFHcEIsU0FBUztnQkFDdkJDLG9CQUFvQm1CLEdBQUduQixrQkFBa0I7Z0JBQ3pDVixZQUFZNkIsR0FBRzdCLFVBQVU7Z0JBQ3pCRSxnQkFBZ0IyQixHQUFHM0IsY0FBYztnQkFDakNXLFdBQVdnQixHQUFHaEIsU0FBUztnQkFDdkJZLGFBQWFJLEdBQUdKLFdBQVcsR0FBRyxJQUFJVyxLQUFLUCxHQUFHSixXQUFXLElBQUk7Z0JBQ3pEQyxxQkFBcUJHLEdBQUdILG1CQUFtQjtZQUM1QyxHQUFHWSxLQUFLLENBQUMsQ0FBQ0M7Z0JBQ1QsSUFBSUEsZUFBZXZGLG1CQUFtQjtvQkFDckMsT0FBUXVGLElBQUlyRSxFQUFFO3dCQUNiLEtBQUs7NEJBQ0osTUFBTSxJQUFJakIsU0FBU0MsS0FBS1ksTUFBTSxDQUFDa0IsZUFBZTt3QkFDL0MsS0FBSzs0QkFDSixNQUFNLElBQUkvQixTQUFTQyxLQUFLWSxNQUFNLENBQUNXLDhCQUE4Qjt3QkFDOUQsS0FBSzs0QkFDSixNQUFNLElBQUl4QixTQUFTQyxLQUFLWSxNQUFNLENBQUNjLFVBQVU7d0JBQzFDLEtBQUs7NEJBQ0osTUFBTSxJQUFJM0IsU0FBU0MsS0FBS1ksTUFBTSxDQUFDb0IsWUFBWTt3QkFDNUMsS0FBSzs0QkFDSixNQUFNLElBQUlqQyxTQUFTQyxLQUFLWSxNQUFNLENBQUNxQixZQUFZO3dCQUM1QyxLQUFLOzRCQUNKLE1BQU0sSUFBSWxDLFNBQVNDLEtBQUtZLE1BQU0sQ0FBQ2Esa0JBQWtCO3dCQUNsRCxLQUFLOzRCQUNKLE1BQU0sSUFBSTFCLFNBQVNDLEtBQUtZLE1BQU0sQ0FBQ00sMkJBQTJCO3dCQUMzRCxLQUFLOzRCQUNKLE1BQU0sSUFBSW5CLFNBQVNDLEtBQUtZLE1BQU0sQ0FBQ1ksYUFBYTt3QkFDN0MsS0FBSzs0QkFDSixNQUFNLElBQUl6QixTQUFTQyxLQUFLWSxNQUFNLENBQUNzQixzQkFBc0I7d0JBQ3RELEtBQUs7NEJBQ0osTUFBTSxJQUFJbkMsU0FBU0MsS0FBS1ksTUFBTSxDQUFDdUIsV0FBVzt3QkFDM0MsS0FBSzs0QkFDSixNQUFNLElBQUlwQyxTQUFTQyxLQUFLWSxNQUFNLENBQUNTLHVCQUF1Qjt3QkFDdkQsS0FBSzs0QkFDSixNQUFNLElBQUl0QixTQUFTQyxLQUFLWSxNQUFNLENBQUNRLDBCQUEwQjt3QkFDMUQsS0FBSzs0QkFDSixNQUFNLElBQUlyQixTQUFTQyxLQUFLWSxNQUFNLENBQUNVLGdEQUFnRDt3QkFDaEYsS0FBSzs0QkFDSixNQUFNLElBQUl2QixTQUFTQyxLQUFLWSxNQUFNLENBQUNDLGtCQUFrQjt3QkFDbEQsS0FBSzs0QkFDSixNQUFNLElBQUlkLFNBQVNDLEtBQUtZLE1BQU0sQ0FBQ0ssY0FBYzt3QkFDOUMsS0FBSzs0QkFDSixNQUFNLElBQUlsQixTQUFTQyxLQUFLWSxNQUFNLENBQUNPLGlCQUFpQjt3QkFDakQsS0FBSzs0QkFDSixNQUFNLElBQUlwQixTQUFTQyxLQUFLWSxNQUFNLENBQUNlLDRCQUE0Qjt3QkFDNUQsS0FBSzs0QkFDSixNQUFNLElBQUk1QixTQUFTQyxLQUFLWSxNQUFNLENBQUNnQix1QkFBdUI7d0JBQ3ZELEtBQUs7NEJBQ0osTUFBTSxJQUFJN0IsU0FBU0MsS0FBS1ksTUFBTSxDQUFDaUIsdUJBQXVCO3dCQUN2RCxLQUFLOzRCQUNKLE1BQU0sSUFBSTlCLFNBQVNDLEtBQUtZLE1BQU0sQ0FBQ3lCLHFCQUFxQjt3QkFDckQsS0FBSzs0QkFDSixNQUFNLElBQUl0QyxTQUFTQyxLQUFLWSxNQUFNLENBQUMwQixtQkFBbUI7d0JBQ25ELEtBQUs7NEJBQ0osTUFBTSxJQUFJdkMsU0FBU0MsS0FBS1ksTUFBTSxDQUFDMkIseUJBQXlCO3dCQUN6RDs0QkFDQyxNQUFNOEM7b0JBQ1I7Z0JBQ0Q7Z0JBQ0EsTUFBTUE7WUFDUDtZQUVBLE1BQU0zRSxlQUFlLE1BQU0sSUFBSSxDQUFDZ0Usc0JBQXNCLENBQUNZLElBQUksQ0FBQ1QsT0FBT0Q7WUFFbkUsT0FBTztnQkFDTmxFO1lBQ0Q7UUFDRCxTQWpGUStELG1CQUFBQSx1QkFDQUMseUJBQUFBO0lBaUZUO0FBQ0QifQ==