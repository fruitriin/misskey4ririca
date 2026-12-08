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
 */ import ms from "ms";
import { Injectable } from "@nestjs/common";
import { MAX_NOTE_TEXT_LENGTH } from "../../../../const.js";
import { Endpoint } from "../../endpoint-base.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { NoteCreateService } from "../../../../core/NoteCreateService.js";
import { IdentifiableError } from "../../../../misc/identifiable-error.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'notes'
    ],
    requireCredential: true,
    prohibitMoved: true,
    limit: {
        duration: ms('1hour'),
        max: 300
    },
    kind: 'write:notes',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            createdNote: {
                type: 'object',
                optional: false,
                nullable: false,
                ref: 'Note'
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
        }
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
        noExtractMentions: {
            type: 'boolean',
            default: false
        },
        noExtractHashtags: {
            type: 'boolean',
            default: false
        },
        noExtractEmojis: {
            type: 'boolean',
            default: false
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
            minLength: 1,
            maxLength: MAX_NOTE_TEXT_LENGTH,
            nullable: true
        },
        fileIds: {
            type: 'array',
            uniqueItems: true,
            minItems: 1,
            maxItems: 16,
            items: {
                type: 'string',
                format: 'misskey:id'
            }
        },
        mediaIds: {
            type: 'array',
            uniqueItems: true,
            minItems: 1,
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
                    minItems: 2,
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
        }
    },
    // (re)note with text, files and poll are optional
    if: {
        properties: {
            renoteId: {
                type: 'null'
            },
            fileIds: {
                type: 'null'
            },
            mediaIds: {
                type: 'null'
            },
            poll: {
                type: 'null'
            }
        }
    },
    then: {
        properties: {
            text: {
                type: 'string',
                minLength: 1,
                maxLength: MAX_NOTE_TEXT_LENGTH,
                pattern: '[^\\s]+'
            }
        },
        required: [
            'text'
        ]
    }
};
export default class _class extends Endpoint {
    noteEntityService;
    noteCreateService;
    constructor(noteEntityService, noteCreateService){
        super(meta, paramDef, async (ps, me)=>{
            try {
                const note = await this.noteCreateService.fetchAndCreate(me, {
                    createdAt: new Date(),
                    fileIds: ps.fileIds ?? ps.mediaIds ?? [],
                    poll: ps.poll ? {
                        choices: ps.poll.choices,
                        multiple: ps.poll.multiple ?? false,
                        expiresAt: ps.poll.expiredAfter ? new Date(Date.now() + ps.poll.expiredAfter) : ps.poll.expiresAt ? new Date(ps.poll.expiresAt) : null
                    } : null,
                    text: ps.text ?? null,
                    replyId: ps.replyId ?? null,
                    renoteId: ps.renoteId ?? null,
                    cw: ps.cw ?? null,
                    localOnly: ps.localOnly,
                    reactionAcceptance: ps.reactionAcceptance,
                    visibility: ps.visibility,
                    visibleUserIds: ps.visibleUserIds ?? [],
                    channelId: ps.channelId ?? null,
                    apMentions: ps.noExtractMentions ? [] : undefined,
                    apHashtags: ps.noExtractHashtags ? [] : undefined,
                    apEmojis: ps.noExtractEmojis ? [] : undefined
                });
                return {
                    createdNote: await this.noteEntityService.pack(note, me)
                };
            } catch (err) {
                // TODO: 他のErrorもここでキャッチしてエラーメッセージを当てるようにしたい
                if (err instanceof IdentifiableError) {
                    if (err.id === '689ee33f-f97c-479a-ac49-1b9f8140af99') {
                        throw new ApiError(meta.errors.containsProhibitedWords);
                    } else if (err.id === '9f466dab-c856-48cd-9e65-ff90ff750580') {
                        throw new ApiError(meta.errors.containsTooManyMentions);
                    } else if (err.id === '801c046c-5bf5-4234-ad2b-e78fc20a2ac7') {
                        throw new ApiError(meta.errors.noSuchFile);
                    } else if (err.id === '53983c56-e163-45a6-942f-4ddc485d4290') {
                        throw new ApiError(meta.errors.noSuchRenoteTarget);
                    } else if (err.id === 'bde24c37-121f-4e7d-980d-cec52f599f02') {
                        throw new ApiError(meta.errors.cannotReRenote);
                    } else if (err.id === '2b4fe776-4414-4a2d-ae39-f3418b8fd4d3') {
                        throw new ApiError(meta.errors.youHaveBeenBlocked);
                    } else if (err.id === '90b9d6f0-893a-4fef-b0f1-e9a33989f71a') {
                        throw new ApiError(meta.errors.cannotRenoteDueToVisibility);
                    } else if (err.id === '48d7a997-da5c-4716-b3c3-92db3f37bf7d') {
                        throw new ApiError(meta.errors.cannotRenoteDueToVisibility);
                    } else if (err.id === 'b060f9a6-8909-4080-9e0b-94d9fa6f6a77') {
                        throw new ApiError(meta.errors.noSuchChannel);
                    } else if (err.id === '7e435f4a-780d-4cfc-a15a-42519bd6fb67') {
                        throw new ApiError(meta.errors.cannotRenoteOutsideOfChannel);
                    } else if (err.id === '60142edb-1519-408e-926d-4f108d27bee0') {
                        throw new ApiError(meta.errors.noSuchReplyTarget);
                    } else if (err.id === 'f089e4e2-c0e7-4f60-8a23-e5a6bf786b36') {
                        throw new ApiError(meta.errors.cannotReplyToPureRenote);
                    } else if (err.id === '11cd37b3-a411-4f77-8633-c580ce6a8dce') {
                        throw new ApiError(meta.errors.cannotReplyToInvisibleNote);
                    } else if (err.id === 'ced780a1-2012-4caf-bc7e-a95a291294cb') {
                        throw new ApiError(meta.errors.cannotReplyToSpecifiedVisibilityNoteWithExtendedVisibility);
                    } else if (err.id === 'b0df6025-f2e8-44b4-a26a-17ad99104612') {
                        throw new ApiError(meta.errors.youHaveBeenBlocked);
                    } else if (err.id === '0c11c11e-0c8d-48e7-822c-76ccef660068') {
                        throw new ApiError(meta.errors.cannotCreateAlreadyExpiredPoll);
                    } else if (err.id === 'bfa3905b-25f5-4894-b430-da331a490e4b') {
                        throw new ApiError(meta.errors.noSuchChannel);
                    }
                }
                throw err;
            }
        }), this.noteEntityService = noteEntityService, this.noteCreateService = noteCreateService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof NoteCreateService === "undefined" ? Object : NoteCreateService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbiB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgTUFYX05PVEVfVEVYVF9MRU5HVEggfSBmcm9tICdAL2NvbnN0LmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZUNyZWF0ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90ZUNyZWF0ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAzMDAsXG5cdH0sXG5cblx0a2luZDogJ3dyaXRlOm5vdGVzJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRjcmVhdGVkTm90ZToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHJlZjogJ05vdGUnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFJlbm90ZVRhcmdldDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggcmVub3RlIHRhcmdldC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfUkVOT1RFX1RBUkdFVCcsXG5cdFx0XHRpZDogJ2I1YzkwMTg2LTRhYjAtNDljOC05YmJhLWExZjc2YzI4MmJhNCcsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlUmVub3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbiBub3QgUmVub3RlIGEgcHVyZSBSZW5vdGUuJyxcblx0XHRcdGNvZGU6ICdDQU5OT1RfUkVOT1RFX1RPX0FfUFVSRV9SRU5PVEUnLFxuXHRcdFx0aWQ6ICdmZDRjYzMzZS0yYTM3LTQ4ZGQtOTljYy05YjgwNmViMjAzMWEnLFxuXHRcdH0sXG5cblx0XHRjYW5ub3RSZW5vdGVEdWVUb1Zpc2liaWxpdHk6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2FuIG5vdCBSZW5vdGUgZHVlIHRvIHRhcmdldCB2aXNpYmlsaXR5LicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX1JFTk9URV9EVUVfVE9fVklTSUJJTElUWScsXG5cdFx0XHRpZDogJ2JlOTUyOWU5LWZlNzItNGRlMC1hZTQzLTBiMzYzYzQ5MzhhZicsXG5cdFx0fSxcblxuXHRcdG5vU3VjaFJlcGx5VGFyZ2V0OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByZXBseSB0YXJnZXQuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1JFUExZX1RBUkdFVCcsXG5cdFx0XHRpZDogJzc0OWVlMGY2LWQzZGEtNDU5YS1iZjAyLTI4MmUyZGE0MjkyYycsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlcGx5VG9JbnZpc2libGVOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCByZXBseSB0byBhbiBpbnZpc2libGUgTm90ZS4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9SRVBMWV9UT19BTl9JTlZJU0lCTEVfTk9URScsXG5cdFx0XHRpZDogJ2I5ODk4MGZhLTM3ODAtNDA2Yy1hOTM1LWI2ZDBlZWVlMTBkMScsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlcGx5VG9QdXJlUmVub3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbiBub3QgcmVwbHkgdG8gYSBwdXJlIFJlbm90ZS4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9SRVBMWV9UT19BX1BVUkVfUkVOT1RFJyxcblx0XHRcdGlkOiAnM2FjNzRhODQtOGZkNS00YmIwLTg3MGYtMDE4MDRmODJjZTE1Jyxcblx0XHR9LFxuXG5cdFx0Y2Fubm90UmVwbHlUb1NwZWNpZmllZFZpc2liaWxpdHlOb3RlV2l0aEV4dGVuZGVkVmlzaWJpbGl0eToge1xuXHRcdFx0bWVzc2FnZTogJ1lvdSBjYW5ub3QgcmVwbHkgdG8gYSBzcGVjaWZpZWQgdmlzaWJpbGl0eSBub3RlIHdpdGggZXh0ZW5kZWQgdmlzaWJpbGl0eS4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9SRVBMWV9UT19TUEVDSUZJRURfVklTSUJJTElUWV9OT1RFX1dJVEhfRVhURU5ERURfVklTSUJJTElUWScsXG5cdFx0XHRpZDogJ2VkOTQwNDEwLTUzNWMtNGQ1ZS1iZmEzLWFmNzk4NjcxZTkzYycsXG5cdFx0fSxcblxuXHRcdGNhbm5vdENyZWF0ZUFscmVhZHlFeHBpcmVkUG9sbDoge1xuXHRcdFx0bWVzc2FnZTogJ1BvbGwgaXMgYWxyZWFkeSBleHBpcmVkLicsXG5cdFx0XHRjb2RlOiAnQ0FOTk9UX0NSRUFURV9BTFJFQURZX0VYUElSRURfUE9MTCcsXG5cdFx0XHRpZDogJzA0ZGE0NTdkLWIwODMtNDA1NS05MDgyLTk1NTUyNWVkYTVhNScsXG5cdFx0fSxcblxuXHRcdG5vU3VjaENoYW5uZWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNoYW5uZWwuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NIQU5ORUwnLFxuXHRcdFx0aWQ6ICdiMTY1MzkyMy01NDUzLTRlZGMtYjc4Ni03YzRmMzliYjBiYmInLFxuXHRcdH0sXG5cblx0XHR5b3VIYXZlQmVlbkJsb2NrZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgaGF2ZSBiZWVuIGJsb2NrZWQgYnkgdGhpcyB1c2VyLicsXG5cdFx0XHRjb2RlOiAnWU9VX0hBVkVfQkVFTl9CTE9DS0VEJyxcblx0XHRcdGlkOiAnYjM5MGQ3ZTEtOGE1ZS00NmVkLWI2MjUtMDYyNzFjYWZkM2QzJyxcblx0XHR9LFxuXG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ1NvbWUgZmlsZXMgYXJlIG5vdCBmb3VuZC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2I2OTkyNTQ0LTYzZTctNjdmMC1mYTdmLTMyNDQ0YjFiNTMwNicsXG5cdFx0fSxcblxuXHRcdGNhbm5vdFJlbm90ZU91dHNpZGVPZkNoYW5uZWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgcmVub3RlIG91dHNpZGUgb2YgY2hhbm5lbC4nLFxuXHRcdFx0Y29kZTogJ0NBTk5PVF9SRU5PVEVfT1VUU0lERV9PRl9DSEFOTkVMJyxcblx0XHRcdGlkOiAnMzM1MTAyMTAtODQ1Mi0wOTRjLTYyMjctNGE2YzA1ZDk5ZjAwJyxcblx0XHR9LFxuXG5cdFx0Y29udGFpbnNQcm9oaWJpdGVkV29yZHM6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgcG9zdCBiZWNhdXNlIGl0IGNvbnRhaW5zIHByb2hpYml0ZWQgd29yZHMuJyxcblx0XHRcdGNvZGU6ICdDT05UQUlOU19QUk9ISUJJVEVEX1dPUkRTJyxcblx0XHRcdGlkOiAnYWE2ZTAxZDMtYTg1Yy02NjlkLTc1OGEtNzZhYWI0M2FmMzM0Jyxcblx0XHR9LFxuXG5cdFx0Y29udGFpbnNUb29NYW55TWVudGlvbnM6IHtcblx0XHRcdG1lc3NhZ2U6ICdDYW5ub3QgcG9zdCBiZWNhdXNlIGl0IGV4Y2VlZHMgdGhlIGFsbG93ZWQgbnVtYmVyIG9mIG1lbnRpb25zLicsXG5cdFx0XHRjb2RlOiAnQ09OVEFJTlNfVE9PX01BTllfTUVOVElPTlMnLFxuXHRcdFx0aWQ6ICc0ZGUwMzYzYS0zMDQ2LTQ4MWItOWIwZi1mZWZmM2UyMTEwMjUnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dmlzaWJpbGl0eTogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydwdWJsaWMnLCAnaG9tZScsICdmb2xsb3dlcnMnLCAnc3BlY2lmaWVkJ10sIGRlZmF1bHQ6ICdwdWJsaWMnIH0sXG5cdFx0dmlzaWJsZVVzZXJJZHM6IHsgdHlwZTogJ2FycmF5JywgdW5pcXVlSXRlbXM6IHRydWUsIGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0fSB9LFxuXHRcdGN3OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDEwMCB9LFxuXHRcdGxvY2FsT25seTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgZW51bTogW251bGwsICdsaWtlT25seScsICdsaWtlT25seUZvclJlbW90ZScsICdub25TZW5zaXRpdmVPbmx5JywgJ25vblNlbnNpdGl2ZU9ubHlGb3JMb2NhbExpa2VPbmx5Rm9yUmVtb3RlJ10sIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRub0V4dHJhY3RNZW50aW9uczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0bm9FeHRyYWN0SGFzaHRhZ3M6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdG5vRXh0cmFjdEVtb2ppczogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdFx0cmVwbHlJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0cmVub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGNoYW5uZWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cblx0XHQvLyBhbnlPZuWGheOBq+ODkOODquODh+ODvOOCt+ODp+ODs+OCkuabuOOBhOOBpuOCguacgOWIneOBruS4gOOBpOOBl+OBi+ODgeOCp+ODg+OCr+OBleOCjOOBquOBhFxuXHRcdC8vIFNlZSBodHRwczovL2dpdGh1Yi5jb20vbWlzc2tleS1kZXYvbWlzc2tleS9wdWxsLzEwMDgyXG5cdFx0dGV4dDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRtaW5MZW5ndGg6IDEsXG5cdFx0XHRtYXhMZW5ndGg6IE1BWF9OT1RFX1RFWFRfTEVOR1RILFxuXHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRmaWxlSWRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0dW5pcXVlSXRlbXM6IHRydWUsXG5cdFx0XHRtaW5JdGVtczogMSxcblx0XHRcdG1heEl0ZW1zOiAxNixcblx0XHRcdGl0ZW1zOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdH0sXG5cdFx0bWVkaWFJZHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHR1bmlxdWVJdGVtczogdHJ1ZSxcblx0XHRcdG1pbkl0ZW1zOiAxLFxuXHRcdFx0bWF4SXRlbXM6IDE2LFxuXHRcdFx0aXRlbXM6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0fSxcblx0XHRwb2xsOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRjaG9pY2VzOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0XHR1bmlxdWVJdGVtczogdHJ1ZSxcblx0XHRcdFx0XHRtaW5JdGVtczogMixcblx0XHRcdFx0XHRtYXhJdGVtczogMTAsXG5cdFx0XHRcdFx0aXRlbXM6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiA1MCB9LFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRtdWx0aXBsZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRcdFx0ZXhwaXJlc0F0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdFx0ZXhwaXJlZEFmdGVyOiB7IHR5cGU6ICdpbnRlZ2VyJywgbnVsbGFibGU6IHRydWUsIG1pbmltdW06IDEgfSxcblx0XHRcdH0sXG5cdFx0XHRyZXF1aXJlZDogWydjaG9pY2VzJ10sXG5cdFx0fSxcblx0fSxcblx0Ly8gKHJlKW5vdGUgd2l0aCB0ZXh0LCBmaWxlcyBhbmQgcG9sbCBhcmUgb3B0aW9uYWxcblx0aWY6IHtcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRyZW5vdGVJZDoge1xuXHRcdFx0XHR0eXBlOiAnbnVsbCcsXG5cdFx0XHR9LFxuXHRcdFx0ZmlsZUlkczoge1xuXHRcdFx0XHR0eXBlOiAnbnVsbCcsXG5cdFx0XHR9LFxuXHRcdFx0bWVkaWFJZHM6IHtcblx0XHRcdFx0dHlwZTogJ251bGwnLFxuXHRcdFx0fSxcblx0XHRcdHBvbGw6IHtcblx0XHRcdFx0dHlwZTogJ251bGwnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxuXHR0aGVuOiB7XG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0dGV4dDoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0bWluTGVuZ3RoOiAxLFxuXHRcdFx0XHRtYXhMZW5ndGg6IE1BWF9OT1RFX1RFWFRfTEVOR1RILFxuXHRcdFx0XHRwYXR0ZXJuOiAnW15cXFxcc10rJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRyZXF1aXJlZDogWyd0ZXh0J10sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBub3RlRW50aXR5U2VydmljZTogTm90ZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlQ3JlYXRlU2VydmljZTogTm90ZUNyZWF0ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHR0cnkge1xuXHRcdFx0XHRjb25zdCBub3RlID0gYXdhaXQgdGhpcy5ub3RlQ3JlYXRlU2VydmljZS5mZXRjaEFuZENyZWF0ZShtZSwge1xuXHRcdFx0XHRcdGNyZWF0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0XHRmaWxlSWRzOiBwcy5maWxlSWRzID8/IHBzLm1lZGlhSWRzID8/IFtdLFxuXHRcdFx0XHRcdHBvbGw6IHBzLnBvbGwgPyB7XG5cdFx0XHRcdFx0XHRjaG9pY2VzOiBwcy5wb2xsLmNob2ljZXMsXG5cdFx0XHRcdFx0XHRtdWx0aXBsZTogcHMucG9sbC5tdWx0aXBsZSA/PyBmYWxzZSxcblx0XHRcdFx0XHRcdGV4cGlyZXNBdDogcHMucG9sbC5leHBpcmVkQWZ0ZXIgPyBuZXcgRGF0ZShEYXRlLm5vdygpICsgcHMucG9sbC5leHBpcmVkQWZ0ZXIpIDogcHMucG9sbC5leHBpcmVzQXQgPyBuZXcgRGF0ZShwcy5wb2xsLmV4cGlyZXNBdCkgOiBudWxsLFxuXHRcdFx0XHRcdH0gOiBudWxsLFxuXHRcdFx0XHRcdHRleHQ6IHBzLnRleHQgPz8gbnVsbCxcblx0XHRcdFx0XHRyZXBseUlkOiBwcy5yZXBseUlkID8/IG51bGwsXG5cdFx0XHRcdFx0cmVub3RlSWQ6IHBzLnJlbm90ZUlkID8/IG51bGwsXG5cdFx0XHRcdFx0Y3c6IHBzLmN3ID8/IG51bGwsXG5cdFx0XHRcdFx0bG9jYWxPbmx5OiBwcy5sb2NhbE9ubHksXG5cdFx0XHRcdFx0cmVhY3Rpb25BY2NlcHRhbmNlOiBwcy5yZWFjdGlvbkFjY2VwdGFuY2UsXG5cdFx0XHRcdFx0dmlzaWJpbGl0eTogcHMudmlzaWJpbGl0eSxcblx0XHRcdFx0XHR2aXNpYmxlVXNlcklkczogcHMudmlzaWJsZVVzZXJJZHMgPz8gW10sXG5cdFx0XHRcdFx0Y2hhbm5lbElkOiBwcy5jaGFubmVsSWQgPz8gbnVsbCxcblx0XHRcdFx0XHRhcE1lbnRpb25zOiBwcy5ub0V4dHJhY3RNZW50aW9ucyA/IFtdIDogdW5kZWZpbmVkLFxuXHRcdFx0XHRcdGFwSGFzaHRhZ3M6IHBzLm5vRXh0cmFjdEhhc2h0YWdzID8gW10gOiB1bmRlZmluZWQsXG5cdFx0XHRcdFx0YXBFbW9qaXM6IHBzLm5vRXh0cmFjdEVtb2ppcyA/IFtdIDogdW5kZWZpbmVkLFxuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdGNyZWF0ZWROb3RlOiBhd2FpdCB0aGlzLm5vdGVFbnRpdHlTZXJ2aWNlLnBhY2sobm90ZSwgbWUpLFxuXHRcdFx0XHR9O1xuXHRcdFx0fSBjYXRjaCAoZXJyKSB7XG5cdFx0XHRcdC8vIFRPRE86IOS7luOBrkVycm9y44KC44GT44GT44Gn44Kt44Oj44OD44OB44GX44Gm44Ko44Op44O844Oh44OD44K744O844K444KS5b2T44Gm44KL44KI44GG44Gr44GX44Gf44GEXG5cdFx0XHRcdGlmIChlcnIgaW5zdGFuY2VvZiBJZGVudGlmaWFibGVFcnJvcikge1xuXHRcdFx0XHRcdGlmIChlcnIuaWQgPT09ICc2ODllZTMzZi1mOTdjLTQ3OWEtYWM0OS0xYjlmODE0MGFmOTknKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY29udGFpbnNQcm9oaWJpdGVkV29yZHMpO1xuXHRcdFx0XHRcdH0gZWxzZSBpZiAoZXJyLmlkID09PSAnOWY0NjZkYWItYzg1Ni00OGNkLTllNjUtZmY5MGZmNzUwNTgwJykge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNvbnRhaW5zVG9vTWFueU1lbnRpb25zKTtcblx0XHRcdFx0XHR9IGVsc2UgaWYgKGVyci5pZCA9PT0gJzgwMWMwNDZjLTViZjUtNDIzNC1hZDJiLWU3OGZjMjBhMmFjNycpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGaWxlKTtcblx0XHRcdFx0XHR9IGVsc2UgaWYgKGVyci5pZCA9PT0gJzUzOTgzYzU2LWUxNjMtNDVhNi05NDJmLTRkZGM0ODVkNDI5MCcpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSZW5vdGVUYXJnZXQpO1xuXHRcdFx0XHRcdH0gZWxzZSBpZiAoZXJyLmlkID09PSAnYmRlMjRjMzctMTIxZi00ZTdkLTk4MGQtY2VjNTJmNTk5ZjAyJykge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNhbm5vdFJlUmVub3RlKTtcblx0XHRcdFx0XHR9IGVsc2UgaWYgKGVyci5pZCA9PT0gJzJiNGZlNzc2LTQ0MTQtNGEyZC1hZTM5LWYzNDE4YjhmZDRkMycpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy55b3VIYXZlQmVlbkJsb2NrZWQpO1xuXHRcdFx0XHRcdH0gZWxzZSBpZiAoZXJyLmlkID09PSAnOTBiOWQ2ZjAtODkzYS00ZmVmLWIwZjEtZTlhMzM5ODlmNzFhJykge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNhbm5vdFJlbm90ZUR1ZVRvVmlzaWJpbGl0eSk7XG5cdFx0XHRcdFx0fSBlbHNlIGlmIChlcnIuaWQgPT09ICc0OGQ3YTk5Ny1kYTVjLTQ3MTYtYjNjMy05MmRiM2YzN2JmN2QnKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVub3RlRHVlVG9WaXNpYmlsaXR5KTtcblx0XHRcdFx0XHR9IGVsc2UgaWYgKGVyci5pZCA9PT0gJ2IwNjBmOWE2LTg5MDktNDA4MC05ZTBiLTk0ZDlmYTZmNmE3NycpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDaGFubmVsKTtcblx0XHRcdFx0XHR9IGVsc2UgaWYgKGVyci5pZCA9PT0gJzdlNDM1ZjRhLTc4MGQtNGNmYy1hMTVhLTQyNTE5YmQ2ZmI2NycpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jYW5ub3RSZW5vdGVPdXRzaWRlT2ZDaGFubmVsKTtcblx0XHRcdFx0XHR9IGVsc2UgaWYgKGVyci5pZCA9PT0gJzYwMTQyZWRiLTE1MTktNDA4ZS05MjZkLTRmMTA4ZDI3YmVlMCcpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hSZXBseVRhcmdldCk7XG5cdFx0XHRcdFx0fSBlbHNlIGlmIChlcnIuaWQgPT09ICdmMDg5ZTRlMi1jMGU3LTRmNjAtOGEyMy1lNWE2YmY3ODZiMzYnKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuY2Fubm90UmVwbHlUb1B1cmVSZW5vdGUpO1xuXHRcdFx0XHRcdH0gZWxzZSBpZiAoZXJyLmlkID09PSAnMTFjZDM3YjMtYTQxMS00Zjc3LTg2MzMtYzU4MGNlNmE4ZGNlJykge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNhbm5vdFJlcGx5VG9JbnZpc2libGVOb3RlKTtcblx0XHRcdFx0XHR9IGVsc2UgaWYgKGVyci5pZCA9PT0gJ2NlZDc4MGExLTIwMTItNGNhZi1iYzdlLWE5NWEyOTEyOTRjYicpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jYW5ub3RSZXBseVRvU3BlY2lmaWVkVmlzaWJpbGl0eU5vdGVXaXRoRXh0ZW5kZWRWaXNpYmlsaXR5KTtcblx0XHRcdFx0XHR9IGVsc2UgaWYgKGVyci5pZCA9PT0gJ2IwZGY2MDI1LWYyZTgtNDRiNC1hMjZhLTE3YWQ5OTEwNDYxMicpIHtcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy55b3VIYXZlQmVlbkJsb2NrZWQpO1xuXHRcdFx0XHRcdH0gZWxzZSBpZiAoZXJyLmlkID09PSAnMGMxMWMxMWUtMGM4ZC00OGU3LTgyMmMtNzZjY2VmNjYwMDY4Jykge1xuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmNhbm5vdENyZWF0ZUFscmVhZHlFeHBpcmVkUG9sbCk7XG5cdFx0XHRcdFx0fSBlbHNlIGlmIChlcnIuaWQgPT09ICdiZmEzOTA1Yi0yNWY1LTQ4OTQtYjQzMC1kYTMzMWE0OTBlNGInKSB7XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQ2hhbm5lbCk7XG5cdFx0XHRcdFx0fVxuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIm1zIiwiSW5qZWN0YWJsZSIsIk1BWF9OT1RFX1RFWFRfTEVOR1RIIiwiRW5kcG9pbnQiLCJOb3RlRW50aXR5U2VydmljZSIsIk5vdGVDcmVhdGVTZXJ2aWNlIiwiSWRlbnRpZmlhYmxlRXJyb3IiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJjcmVhdGVkTm90ZSIsInJlZiIsImVycm9ycyIsIm5vU3VjaFJlbm90ZVRhcmdldCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJjYW5ub3RSZVJlbm90ZSIsImNhbm5vdFJlbm90ZUR1ZVRvVmlzaWJpbGl0eSIsIm5vU3VjaFJlcGx5VGFyZ2V0IiwiY2Fubm90UmVwbHlUb0ludmlzaWJsZU5vdGUiLCJjYW5ub3RSZXBseVRvUHVyZVJlbm90ZSIsImNhbm5vdFJlcGx5VG9TcGVjaWZpZWRWaXNpYmlsaXR5Tm90ZVdpdGhFeHRlbmRlZFZpc2liaWxpdHkiLCJjYW5ub3RDcmVhdGVBbHJlYWR5RXhwaXJlZFBvbGwiLCJub1N1Y2hDaGFubmVsIiwieW91SGF2ZUJlZW5CbG9ja2VkIiwibm9TdWNoRmlsZSIsImNhbm5vdFJlbm90ZU91dHNpZGVPZkNoYW5uZWwiLCJjb250YWluc1Byb2hpYml0ZWRXb3JkcyIsImNvbnRhaW5zVG9vTWFueU1lbnRpb25zIiwicGFyYW1EZWYiLCJ2aXNpYmlsaXR5IiwiZW51bSIsImRlZmF1bHQiLCJ2aXNpYmxlVXNlcklkcyIsInVuaXF1ZUl0ZW1zIiwiaXRlbXMiLCJmb3JtYXQiLCJjdyIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsImxvY2FsT25seSIsInJlYWN0aW9uQWNjZXB0YW5jZSIsIm5vRXh0cmFjdE1lbnRpb25zIiwibm9FeHRyYWN0SGFzaHRhZ3MiLCJub0V4dHJhY3RFbW9qaXMiLCJyZXBseUlkIiwicmVub3RlSWQiLCJjaGFubmVsSWQiLCJ0ZXh0IiwiZmlsZUlkcyIsIm1pbkl0ZW1zIiwibWF4SXRlbXMiLCJtZWRpYUlkcyIsInBvbGwiLCJjaG9pY2VzIiwibXVsdGlwbGUiLCJleHBpcmVzQXQiLCJleHBpcmVkQWZ0ZXIiLCJtaW5pbXVtIiwicmVxdWlyZWQiLCJpZiIsInRoZW4iLCJwYXR0ZXJuIiwibm90ZUVudGl0eVNlcnZpY2UiLCJub3RlQ3JlYXRlU2VydmljZSIsInBzIiwibWUiLCJub3RlIiwiZmV0Y2hBbmRDcmVhdGUiLCJjcmVhdGVkQXQiLCJEYXRlIiwibm93IiwiYXBNZW50aW9ucyIsInVuZGVmaW5lZCIsImFwSGFzaHRhZ3MiLCJhcEVtb2ppcyIsInBhY2siLCJlcnIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFFBQVEsS0FBSztBQUVwQixTQUFpQkMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxvQkFBb0IsUUFBUSx1QkFBYTtBQUNsRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxpQkFBaUIsUUFBUSx3Q0FBOEI7QUFDaEUsU0FBU0MsaUJBQWlCLFFBQVEseUNBQStCO0FBQ2pFLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLGVBQWU7SUFFZkMsT0FBTztRQUNOQyxVQUFVYixHQUFHO1FBQ2JjLEtBQUs7SUFDTjtJQUVBQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsYUFBYTtnQkFDWkosTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtnQkFDM0JHLEtBQUs7WUFDTjtRQUNEO0lBQ0Q7SUFFQUMsUUFBUTtRQUNQQyxvQkFBb0I7WUFDbkJDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsZ0JBQWdCO1lBQ2ZILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUUsNkJBQTZCO1lBQzVCSixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtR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