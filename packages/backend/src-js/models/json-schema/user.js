/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const notificationRecieveConfig = {
    type: 'object',
    oneOf: [
        {
            type: 'object',
            nullable: false,
            properties: {
                type: {
                    type: 'string',
                    nullable: false,
                    enum: [
                        'all',
                        'following',
                        'follower',
                        'mutualFollow',
                        'followingOrFollower',
                        'never'
                    ]
                }
            },
            required: [
                'type'
            ]
        },
        {
            type: 'object',
            nullable: false,
            properties: {
                type: {
                    type: 'string',
                    nullable: false,
                    enum: [
                        'list'
                    ]
                },
                userListId: {
                    type: 'string',
                    format: 'misskey:id'
                }
            },
            required: [
                'type',
                'userListId'
            ]
        }
    ]
};
export const packedUserLiteSchema = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            nullable: false,
            optional: false,
            format: 'id',
            example: 'xxxxxxxxxx'
        },
        name: {
            type: 'string',
            nullable: true,
            optional: false,
            example: '藍'
        },
        username: {
            type: 'string',
            nullable: false,
            optional: false,
            example: 'ai'
        },
        host: {
            type: 'string',
            nullable: true,
            optional: false,
            example: 'misskey.example.com',
            description: 'The local host is represented with `null`.'
        },
        avatarUrl: {
            type: 'string',
            format: 'url',
            nullable: false,
            optional: false
        },
        avatarBlurhash: {
            type: 'string',
            nullable: true,
            optional: false
        },
        avatarDecorations: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'object',
                nullable: false,
                optional: false,
                properties: {
                    id: {
                        type: 'string',
                        nullable: false,
                        optional: false,
                        format: 'id'
                    },
                    angle: {
                        type: 'number',
                        nullable: false,
                        optional: true
                    },
                    flipH: {
                        type: 'boolean',
                        nullable: false,
                        optional: true
                    },
                    url: {
                        type: 'string',
                        format: 'url',
                        nullable: false,
                        optional: false
                    },
                    offsetX: {
                        type: 'number',
                        nullable: false,
                        optional: true
                    },
                    offsetY: {
                        type: 'number',
                        nullable: false,
                        optional: true
                    }
                }
            }
        },
        isBot: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        isCat: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        requireSigninToViewContents: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        makeNotesFollowersOnlyBefore: {
            type: 'number',
            nullable: true,
            optional: true
        },
        makeNotesHiddenBefore: {
            type: 'number',
            nullable: true,
            optional: true
        },
        instance: {
            type: 'object',
            nullable: false,
            optional: true,
            properties: {
                name: {
                    type: 'string',
                    nullable: true,
                    optional: false
                },
                softwareName: {
                    type: 'string',
                    nullable: true,
                    optional: false
                },
                softwareVersion: {
                    type: 'string',
                    nullable: true,
                    optional: false
                },
                iconUrl: {
                    type: 'string',
                    nullable: true,
                    optional: false
                },
                faviconUrl: {
                    type: 'string',
                    nullable: true,
                    optional: false
                },
                themeColor: {
                    type: 'string',
                    nullable: true,
                    optional: false
                }
            }
        },
        emojis: {
            type: 'object',
            nullable: false,
            optional: false,
            additionalProperties: {
                type: 'string'
            }
        },
        onlineStatus: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'unknown',
                'online',
                'active',
                'offline'
            ]
        },
        badgeRoles: {
            type: 'array',
            nullable: false,
            optional: true,
            items: {
                type: 'object',
                nullable: false,
                optional: false,
                properties: {
                    name: {
                        type: 'string',
                        nullable: false,
                        optional: false
                    },
                    iconUrl: {
                        type: 'string',
                        nullable: true,
                        optional: false
                    },
                    displayOrder: {
                        type: 'number',
                        nullable: false,
                        optional: false
                    }
                }
            }
        }
    }
};
export const packedUserDetailedNotMeOnlySchema = {
    type: 'object',
    properties: {
        url: {
            type: 'string',
            format: 'url',
            nullable: true,
            optional: false
        },
        uri: {
            type: 'string',
            format: 'uri',
            nullable: true,
            optional: false
        },
        movedTo: {
            type: 'string',
            format: 'uri',
            nullable: true,
            optional: false
        },
        alsoKnownAs: {
            type: 'array',
            nullable: true,
            optional: false,
            items: {
                type: 'string',
                format: 'id',
                nullable: false,
                optional: false
            }
        },
        createdAt: {
            type: 'string',
            nullable: false,
            optional: false,
            format: 'date-time'
        },
        updatedAt: {
            type: 'string',
            nullable: true,
            optional: false,
            format: 'date-time'
        },
        lastFetchedAt: {
            type: 'string',
            nullable: true,
            optional: false,
            format: 'date-time'
        },
        bannerUrl: {
            type: 'string',
            format: 'url',
            nullable: true,
            optional: false
        },
        bannerBlurhash: {
            type: 'string',
            nullable: true,
            optional: false
        },
        isLocked: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        isSilenced: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        isSuspended: {
            type: 'boolean',
            nullable: false,
            optional: false,
            example: false
        },
        description: {
            type: 'string',
            nullable: true,
            optional: false,
            example: 'Hi masters, I am Ai!'
        },
        location: {
            type: 'string',
            nullable: true,
            optional: false
        },
        birthday: {
            type: 'string',
            nullable: true,
            optional: false,
            example: '2018-03-12'
        },
        lang: {
            type: 'string',
            nullable: true,
            optional: false,
            example: 'ja-JP'
        },
        fields: {
            type: 'array',
            nullable: false,
            optional: false,
            maxItems: 16,
            items: {
                type: 'object',
                nullable: false,
                optional: false,
                properties: {
                    name: {
                        type: 'string',
                        nullable: false,
                        optional: false
                    },
                    value: {
                        type: 'string',
                        nullable: false,
                        optional: false
                    }
                }
            }
        },
        verifiedLinks: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'string',
                nullable: false,
                optional: false,
                format: 'url'
            }
        },
        followersCount: {
            type: 'number',
            nullable: false,
            optional: false
        },
        followingCount: {
            type: 'number',
            nullable: false,
            optional: false
        },
        notesCount: {
            type: 'number',
            nullable: false,
            optional: false
        },
        pinnedNoteIds: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'string',
                nullable: false,
                optional: false,
                format: 'id'
            }
        },
        pinnedNotes: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'object',
                nullable: false,
                optional: false,
                ref: 'Note'
            }
        },
        pinnedPageId: {
            type: 'string',
            nullable: true,
            optional: false
        },
        pinnedPage: {
            type: 'object',
            nullable: true,
            optional: false,
            ref: 'Page'
        },
        publicReactions: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        followingVisibility: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'public',
                'followers',
                'private'
            ]
        },
        followersVisibility: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'public',
                'followers',
                'private'
            ]
        },
        chatScope: {
            type: 'string',
            nullable: false,
            optional: false,
            enum: [
                'everyone',
                'following',
                'followers',
                'mutual',
                'none'
            ]
        },
        canChat: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        roles: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'object',
                nullable: false,
                optional: false,
                ref: 'RoleLite'
            }
        },
        followedMessage: {
            type: 'string',
            nullable: true,
            optional: true
        },
        memo: {
            type: 'string',
            nullable: true,
            optional: false
        },
        moderationNote: {
            type: 'string',
            nullable: false,
            optional: true
        },
        twoFactorEnabled: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        usePasswordLessLogin: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        securityKeys: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        //#region relations
        isFollowing: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        isFollowed: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        hasPendingFollowRequestFromYou: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        hasPendingFollowRequestToYou: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        isBlocking: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        isBlocked: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        isMuted: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        isRenoteMuted: {
            type: 'boolean',
            nullable: false,
            optional: true
        },
        notify: {
            type: 'string',
            nullable: false,
            optional: true,
            enum: [
                'normal',
                'none'
            ]
        },
        withReplies: {
            type: 'boolean',
            nullable: false,
            optional: true
        }
    }
};
export const packedMeDetailedOnlySchema = {
    type: 'object',
    properties: {
        avatarId: {
            type: 'string',
            nullable: true,
            optional: false,
            format: 'id'
        },
        bannerId: {
            type: 'string',
            nullable: true,
            optional: false,
            format: 'id'
        },
        followedMessage: {
            type: 'string',
            nullable: true,
            optional: false
        },
        isModerator: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        isAdmin: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        injectFeaturedNote: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        receiveAnnouncementEmail: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        alwaysMarkNsfw: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        autoSensitive: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        carefulBot: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        autoAcceptFollowed: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        noCrawle: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        preventAiLearning: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        isExplorable: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        isDeleted: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        twoFactorBackupCodesStock: {
            type: 'string',
            enum: [
                'full',
                'partial',
                'none'
            ],
            nullable: false,
            optional: false
        },
        hideOnlineStatus: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        hasUnreadSpecifiedNotes: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        hasUnreadMentions: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        hasUnreadAnnouncement: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        unreadAnnouncements: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'object',
                nullable: false,
                optional: false,
                ref: 'Announcement'
            }
        },
        hasUnreadAntenna: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        hasUnreadChannel: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        hasUnreadChatMessages: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        hasUnreadNotification: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        hasPendingReceivedFollowRequest: {
            type: 'boolean',
            nullable: false,
            optional: false
        },
        unreadNotificationsCount: {
            type: 'number',
            nullable: false,
            optional: false
        },
        mutedWords: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'array',
                nullable: false,
                optional: false,
                items: {
                    type: 'string',
                    nullable: false,
                    optional: false
                }
            }
        },
        hardMutedWords: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'array',
                nullable: false,
                optional: false,
                items: {
                    type: 'string',
                    nullable: false,
                    optional: false
                }
            }
        },
        mutedInstances: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'string',
                nullable: false,
                optional: false
            }
        },
        notificationRecieveConfig: {
            type: 'object',
            nullable: false,
            optional: false,
            properties: {
                note: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                follow: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                mention: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                reply: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                renote: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                quote: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                reaction: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                pollEnded: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                scheduledNotePosted: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                scheduledNotePostFailed: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                receiveFollowRequest: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                followRequestAccepted: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                roleAssigned: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                chatRoomInvitationReceived: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                achievementEarned: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                app: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                test: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                login: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                createToken: {
                    optional: true,
                    ...notificationRecieveConfig
                },
                exportCompleted: {
                    optional: true,
                    ...notificationRecieveConfig
                }
            }
        },
        emailNotificationTypes: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                type: 'string',
                nullable: false,
                optional: false
            }
        },
        achievements: {
            type: 'array',
            nullable: false,
            optional: false,
            items: {
                ref: 'Achievement'
            }
        },
        loggedInDays: {
            type: 'number',
            nullable: false,
            optional: false
        },
        policies: {
            type: 'object',
            nullable: false,
            optional: false,
            ref: 'RolePolicies'
        },
        twoFactorEnabled: {
            type: 'boolean',
            nullable: false,
            optional: false,
            default: false
        },
        usePasswordLessLogin: {
            type: 'boolean',
            nullable: false,
            optional: false,
            default: false
        },
        securityKeys: {
            type: 'boolean',
            nullable: false,
            optional: false,
            default: false
        },
        //#region secrets
        email: {
            type: 'string',
            nullable: true,
            optional: true
        },
        emailVerified: {
            type: 'boolean',
            nullable: true,
            optional: true
        },
        securityKeysList: {
            type: 'array',
            nullable: false,
            optional: true,
            items: {
                type: 'object',
                nullable: false,
                optional: false,
                properties: {
                    id: {
                        type: 'string',
                        nullable: false,
                        optional: false,
                        format: 'id',
                        example: 'xxxxxxxxxx'
                    },
                    name: {
                        type: 'string',
                        nullable: false,
                        optional: false
                    },
                    lastUsed: {
                        type: 'string',
                        nullable: false,
                        optional: false,
                        format: 'date-time'
                    }
                }
            }
        }
    }
};
export const packedUserDetailedNotMeSchema = {
    type: 'object',
    allOf: [
        {
            type: 'object',
            ref: 'UserLite'
        },
        {
            type: 'object',
            ref: 'UserDetailedNotMeOnly'
        }
    ]
};
export const packedMeDetailedSchema = {
    type: 'object',
    allOf: [
        {
            type: 'object',
            ref: 'UserLite'
        },
        {
            type: 'object',
            ref: 'UserDetailedNotMeOnly'
        },
        {
            type: 'object',
            ref: 'MeDetailedOnly'
        }
    ]
};
export const packedUserDetailedSchema = {
    oneOf: [
        {
            type: 'object',
            ref: 'UserDetailedNotMe'
        },
        {
            type: 'object',
            ref: 'MeDetailed'
        }
    ]
};
export const packedUserSchema = {
    oneOf: [
        {
            type: 'object',
            ref: 'UserLite'
        },
        {
            type: 'object',
            ref: 'UserDetailed'
        }
    ]
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvdXNlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IG5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRvbmVPZjogW1xuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHR0eXBlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGVudW06IFsnYWxsJywgJ2ZvbGxvd2luZycsICdmb2xsb3dlcicsICdtdXR1YWxGb2xsb3cnLCAnZm9sbG93aW5nT3JGb2xsb3dlcicsICduZXZlciddLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdHJlcXVpcmVkOiBbJ3R5cGUnXSxcblx0XHR9LFxuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHR0eXBlOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdGVudW06IFsnbGlzdCddLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR1c2VyTGlzdElkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVxdWlyZWQ6IFsndHlwZScsICd1c2VyTGlzdElkJ10sXG5cdFx0fSxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRVc2VyTGl0ZVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHR9LFxuXHRcdG5hbWU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGV4YW1wbGU6ICfol40nLFxuXHRcdH0sXG5cdFx0dXNlcm5hbWU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRleGFtcGxlOiAnYWknLFxuXHRcdH0sXG5cdFx0aG9zdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0ZXhhbXBsZTogJ21pc3NrZXkuZXhhbXBsZS5jb20nLFxuXHRcdFx0ZGVzY3JpcHRpb246ICdUaGUgbG9jYWwgaG9zdCBpcyByZXByZXNlbnRlZCB3aXRoIGBudWxsYC4nLFxuXHRcdH0sXG5cdFx0YXZhdGFyVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdGZvcm1hdDogJ3VybCcsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGF2YXRhckJsdXJoYXNoOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRhdmF0YXJEZWNvcmF0aW9uczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0aWQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRhbmdsZToge1xuXHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0ZmxpcEg6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IHRydWUsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR1cmw6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0b2Zmc2V0WDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0b2Zmc2V0WToge1xuXHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0aXNCb3Q6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IHRydWUsXG5cdFx0fSxcblx0XHRpc0NhdDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogdHJ1ZSxcblx0XHR9LFxuXHRcdHJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50czoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogdHJ1ZSxcblx0XHR9LFxuXHRcdG1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmU6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0bWFrZU5vdGVzSGlkZGVuQmVmb3JlOiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogdHJ1ZSxcblx0XHR9LFxuXHRcdGluc3RhbmNlOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IHRydWUsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdG5hbWU6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRzb2Z0d2FyZU5hbWU6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRzb2Z0d2FyZVZlcnNpb246IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRpY29uVXJsOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0ZmF2aWNvblVybDoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHRoZW1lQ29sb3I6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGVtb2ppczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGFkZGl0aW9uYWxQcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdG9ubGluZVN0YXR1czoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGVudW06IFsndW5rbm93bicsICdvbmxpbmUnLCAnYWN0aXZlJywgJ29mZmxpbmUnXSxcblx0XHR9LFxuXHRcdGJhZGdlUm9sZXM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0bmFtZToge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGljb25Vcmw6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGRpc3BsYXlPcmRlcjoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFVzZXJEZXRhaWxlZE5vdE1lT25seVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1cmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHR1cmk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAndXJpJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRtb3ZlZFRvOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdGZvcm1hdDogJ3VyaScsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0YWxzb0tub3duQXM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdHVwZGF0ZWRBdDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAnZGF0ZS10aW1lJyxcblx0XHR9LFxuXHRcdGxhc3RGZXRjaGVkQXQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0fSxcblx0XHRiYW5uZXJVcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRiYW5uZXJCbHVyaGFzaDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNMb2NrZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aXNTaWxlbmNlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRpc1N1c3BlbmRlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRleGFtcGxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGRlc2NyaXB0aW9uOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRleGFtcGxlOiAnSGkgbWFzdGVycywgSSBhbSBBaSEnLFxuXHRcdH0sXG5cdFx0bG9jYXRpb246IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGJpcnRoZGF5OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRleGFtcGxlOiAnMjAxOC0wMy0xMicsXG5cdFx0fSxcblx0XHRsYW5nOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRleGFtcGxlOiAnamEtSlAnLFxuXHRcdH0sXG5cdFx0ZmllbGRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRtYXhJdGVtczogMTYsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRuYW1lOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dmFsdWU6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHR2ZXJpZmllZExpbmtzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ3VybCcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0Zm9sbG93ZXJzQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRmb2xsb3dpbmdDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdG5vdGVzQ291bnQ6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRwaW5uZWROb3RlSWRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRwaW5uZWROb3Rlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRyZWY6ICdOb3RlJyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRwaW5uZWRQYWdlSWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdHBpbm5lZFBhZ2U6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdHJlZjogJ1BhZ2UnLFxuXHRcdH0sXG5cdFx0cHVibGljUmVhY3Rpb25zOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGZvbGxvd2luZ1Zpc2liaWxpdHk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ3B1YmxpYycsICdmb2xsb3dlcnMnLCAncHJpdmF0ZSddLFxuXHRcdH0sXG5cdFx0Zm9sbG93ZXJzVmlzaWJpbGl0eToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGVudW06IFsncHVibGljJywgJ2ZvbGxvd2VycycsICdwcml2YXRlJ10sXG5cdFx0fSxcblx0XHRjaGF0U2NvcGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRlbnVtOiBbJ2V2ZXJ5b25lJywgJ2ZvbGxvd2luZycsICdmb2xsb3dlcnMnLCAnbXV0dWFsJywgJ25vbmUnXSxcblx0XHR9LFxuXHRcdGNhbkNoYXQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0cm9sZXM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0cmVmOiAnUm9sZUxpdGUnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGZvbGxvd2VkTWVzc2FnZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogdHJ1ZSwgb3B0aW9uYWw6IHRydWUsXG5cdFx0fSxcblx0XHRtZW1vOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRtb2RlcmF0aW9uTm90ZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0dHdvRmFjdG9yRW5hYmxlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogdHJ1ZSxcblx0XHR9LFxuXHRcdHVzZVBhc3N3b3JkTGVzc0xvZ2luOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0c2VjdXJpdHlLZXlzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0Ly8jcmVnaW9uIHJlbGF0aW9uc1xuXHRcdGlzRm9sbG93aW5nOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0aXNGb2xsb3dlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogdHJ1ZSxcblx0XHR9LFxuXHRcdGhhc1BlbmRpbmdGb2xsb3dSZXF1ZXN0RnJvbVlvdToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogdHJ1ZSxcblx0XHR9LFxuXHRcdGhhc1BlbmRpbmdGb2xsb3dSZXF1ZXN0VG9Zb3U6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IHRydWUsXG5cdFx0fSxcblx0XHRpc0Jsb2NraW5nOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0aXNCbG9ja2VkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0aXNNdXRlZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogdHJ1ZSxcblx0XHR9LFxuXHRcdGlzUmVub3RlTXV0ZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IHRydWUsXG5cdFx0fSxcblx0XHRub3RpZnk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogdHJ1ZSxcblx0XHRcdGVudW06IFsnbm9ybWFsJywgJ25vbmUnXSxcblx0XHR9LFxuXHRcdHdpdGhSZXBsaWVzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0Ly8jZW5kcmVnaW9uXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFja2VkTWVEZXRhaWxlZE9ubHlTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0YXZhdGFySWQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHR9LFxuXHRcdGJhbm5lcklkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG51bGxhYmxlOiB0cnVlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRmb3JtYXQ6ICdpZCcsXG5cdFx0fSxcblx0XHRmb2xsb3dlZE1lc3NhZ2U6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzTW9kZXJhdG9yOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzQWRtaW46IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aW5qZWN0RmVhdHVyZWROb3RlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdHJlY2VpdmVBbm5vdW5jZW1lbnRFbWFpbDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRhbHdheXNNYXJrTnNmdzoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRhdXRvU2Vuc2l0aXZlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNhcmVmdWxCb3Q6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0YXV0b0FjY2VwdEZvbGxvd2VkOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdG5vQ3Jhd2xlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdHByZXZlbnRBaUxlYXJuaW5nOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGlzRXhwbG9yYWJsZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRpc0RlbGV0ZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0dHdvRmFjdG9yQmFja3VwQ29kZXNTdG9jazoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRlbnVtOiBbJ2Z1bGwnLCAncGFydGlhbCcsICdub25lJ10sXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGhpZGVPbmxpbmVTdGF0dXM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aGFzVW5yZWFkU3BlY2lmaWVkTm90ZXM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aGFzVW5yZWFkTWVudGlvbnM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aGFzVW5yZWFkQW5ub3VuY2VtZW50OiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVucmVhZEFubm91bmNlbWVudHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0cmVmOiAnQW5ub3VuY2VtZW50Jyxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRoYXNVbnJlYWRBbnRlbm5hOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGhhc1VucmVhZENoYW5uZWw6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdH0sXG5cdFx0aGFzVW5yZWFkQ2hhdE1lc3NhZ2VzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdGhhc1VucmVhZE5vdGlmaWNhdGlvbjoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0fSxcblx0XHRoYXNQZW5kaW5nUmVjZWl2ZWRGb2xsb3dSZXF1ZXN0OiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdHVucmVhZE5vdGlmaWNhdGlvbnNDb3VudDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdG11dGVkV29yZHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRpdGVtczoge1xuXHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGhhcmRNdXRlZFdvcmRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRtdXRlZEluc3RhbmNlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdG5vdGlmaWNhdGlvblJlY2lldmVDb25maWc6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdG5vdGU6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0Zm9sbG93OiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdG1lbnRpb246IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0cmVwbHk6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0cmVub3RlOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdHF1b3RlOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdHJlYWN0aW9uOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdHBvbGxFbmRlZDogeyBvcHRpb25hbDogdHJ1ZSwgLi4ubm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyB9LFxuXHRcdFx0XHRzY2hlZHVsZWROb3RlUG9zdGVkOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdHNjaGVkdWxlZE5vdGVQb3N0RmFpbGVkOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdHJlY2VpdmVGb2xsb3dSZXF1ZXN0OiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdGZvbGxvd1JlcXVlc3RBY2NlcHRlZDogeyBvcHRpb25hbDogdHJ1ZSwgLi4ubm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyB9LFxuXHRcdFx0XHRyb2xlQXNzaWduZWQ6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0Y2hhdFJvb21JbnZpdGF0aW9uUmVjZWl2ZWQ6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0YWNoaWV2ZW1lbnRFYXJuZWQ6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0YXBwOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHRcdHRlc3Q6IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0bG9naW46IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0Y3JlYXRlVG9rZW46IHsgb3B0aW9uYWw6IHRydWUsIC4uLm5vdGlmaWNhdGlvblJlY2lldmVDb25maWcgfSxcblx0XHRcdFx0ZXhwb3J0Q29tcGxldGVkOiB7IG9wdGlvbmFsOiB0cnVlLCAuLi5ub3RpZmljYXRpb25SZWNpZXZlQ29uZmlnIH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0ZW1haWxOb3RpZmljYXRpb25UeXBlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGFjaGlldmVtZW50czoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0cmVmOiAnQWNoaWV2ZW1lbnQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHRcdGxvZ2dlZEluRGF5czoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHR9LFxuXHRcdHBvbGljaWVzOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0cmVmOiAnUm9sZVBvbGljaWVzJyxcblx0XHR9LFxuXHRcdHR3b0ZhY3RvckVuYWJsZWQ6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0ZGVmYXVsdDogZmFsc2UsXG5cdFx0fSxcblx0XHR1c2VQYXNzd29yZExlc3NMb2dpbjoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRkZWZhdWx0OiBmYWxzZSxcblx0XHR9LFxuXHRcdHNlY3VyaXR5S2V5czoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRkZWZhdWx0OiBmYWxzZSxcblx0XHR9LFxuXHRcdC8vI3JlZ2lvbiBzZWNyZXRzXG5cdFx0ZW1haWw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0ZW1haWxWZXJpZmllZDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0bnVsbGFibGU6IHRydWUsIG9wdGlvbmFsOiB0cnVlLFxuXHRcdH0sXG5cdFx0c2VjdXJpdHlLZXlzTGlzdDoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG51bGxhYmxlOiBmYWxzZSwgb3B0aW9uYWw6IHRydWUsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdG5hbWU6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IGZhbHNlLCBvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRsYXN0VXNlZDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRudWxsYWJsZTogZmFsc2UsIG9wdGlvbmFsOiBmYWxzZSxcblx0XHRcdFx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHQvLyNlbmRyZWdpb25cblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRVc2VyRGV0YWlsZWROb3RNZVNjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdGFsbE9mOiBbXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0fSxcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHJlZjogJ1VzZXJEZXRhaWxlZE5vdE1lT25seScsXG5cdFx0fSxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRNZURldGFpbGVkU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0YWxsT2Y6IFtcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHJlZjogJ1VzZXJMaXRlJyxcblx0XHR9LFxuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cmVmOiAnVXNlckRldGFpbGVkTm90TWVPbmx5Jyxcblx0XHR9LFxuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cmVmOiAnTWVEZXRhaWxlZE9ubHknLFxuXHRcdH0sXG5cdF0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFja2VkVXNlckRldGFpbGVkU2NoZW1hID0ge1xuXHRvbmVPZjogW1xuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cmVmOiAnVXNlckRldGFpbGVkTm90TWUnLFxuXHRcdH0sXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRyZWY6ICdNZURldGFpbGVkJyxcblx0XHR9LFxuXHRdLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZFVzZXJTY2hlbWEgPSB7XG5cdG9uZU9mOiBbXG5cdFx0e1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRyZWY6ICdVc2VyTGl0ZScsXG5cdFx0fSxcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHJlZjogJ1VzZXJEZXRhaWxlZCcsXG5cdFx0fSxcblx0XSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsibm90aWZpY2F0aW9uUmVjaWV2ZUNvbmZpZyIsInR5cGUiLCJvbmVPZiIsIm51bGxhYmxlIiwicHJvcGVydGllcyIsImVudW0iLCJyZXF1aXJlZCIsInVzZXJMaXN0SWQiLCJmb3JtYXQiLCJwYWNrZWRVc2VyTGl0ZVNjaGVtYSIsImlkIiwib3B0aW9uYWwiLCJleGFtcGxlIiwibmFtZSIsInVzZXJuYW1lIiwiaG9zdCIsImRlc2NyaXB0aW9uIiwiYXZhdGFyVXJsIiwiYXZhdGFyQmx1cmhhc2giLCJhdmF0YXJEZWNvcmF0aW9ucyIsIml0ZW1zIiwiYW5nbGUiLCJmbGlwSCIsInVybCIsIm9mZnNldFgiLCJvZmZzZXRZIiwiaXNCb3QiLCJpc0NhdCIsInJlcXVpcmVTaWduaW5Ub1ZpZXdDb250ZW50cyIsIm1ha2VOb3Rlc0ZvbGxvd2Vyc09ubHlCZWZvcmUiLCJtYWtlTm90ZXNIaWRkZW5CZWZvcmUiLCJpbnN0YW5jZSIsInNvZnR3YXJlTmFtZSIsInNvZnR3YXJlVmVyc2lvbiIsImljb25VcmwiLCJmYXZpY29uVXJsIiwidGhlbWVDb2xvciIsImVtb2ppcyIsImFkZGl0aW9uYWxQcm9wZXJ0aWVzIiwib25saW5lU3RhdHVzIiwiYmFkZ2VSb2xlcyIsImRpc3BsYXlPcmRlciIsInBhY2tlZFVzZXJEZXRhaWxlZE5vdE1lT25seVNjaGVtYSIsInVyaSIsIm1vdmVkVG8iLCJhbHNvS25vd25BcyIsImNyZWF0ZWRBdCIsInVwZGF0ZWRBdCIsImxhc3RGZXRjaGVkQXQiLCJiYW5uZXJVcmwiLCJiYW5uZXJCbHVyaGFzaCIsImlzTG9ja2VkIiwiaXNTaWxlbmNlZCIsImlzU3VzcGVuZGVkIiwibG9jYXRpb24iLCJiaXJ0aGRheSIsImxhbmciLCJmaWVsZHMiLCJtYXhJdGVtcyIsInZhbHVlIiwidmVyaWZpZWRMaW5rcyIsImZvbGxvd2Vyc0NvdW50IiwiZm9sbG93aW5nQ291bnQiLCJub3Rlc0NvdW50IiwicGlubmVkTm90ZUlkcyIsInBpbm5lZE5vdGVzIiwicmVmIiwicGlubmVkUGFnZUlkIiwicGlubmVkUGFnZSIsInB1YmxpY1JlYWN0aW9ucyIsImZvbGxvd2luZ1Zpc2liaWxpdHkiLCJmb2xsb3dlcnNWaXNpYmlsaXR5IiwiY2hhdFNjb3BlIiwiY2FuQ2hhdCIsInJvbGVzIiwiZm9sbG93ZWRNZXNzYWdlIiwibWVtbyIsIm1vZGVyYXRpb25Ob3RlIiwidHdvRmFjdG9yRW5hYmxlZCIsInVzZVBhc3N3b3JkTGVzc0xvZ2luIiwic2VjdXJpdHlLZXlzIiwiaXNGb2xsb3dpbmciLCJpc0ZvbGxvd2VkIiwiaGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RGcm9tWW91IiwiaGFzUGVuZGluZ0ZvbGxvd1JlcXVlc3RUb1lvdSIsImlzQmxvY2tpbmciLCJpc0Jsb2NrZWQiLCJpc011dGVkIiwiaXNSZW5vdGVNdXRlZCIsIm5vdGlmeSIsIndpdGhSZXBsaWVzIiwicGFja2VkTWVEZXRhaWxlZE9ubHlTY2hlbWEiLCJhdmF0YXJJZCIsImJhbm5lcklkIiwiaXNNb2RlcmF0b3IiLCJpc0FkbWluIiwiaW5qZWN0RmVhdHVyZWROb3RlIiwicmVjZWl2ZUFubm91bmNlbWVudEVtYWlsIiwiYWx3YXlzTWFya05zZnciLCJhdXRvU2Vuc2l0aXZlIiwiY2FyZWZ1bEJvdCIsImF1dG9BY2NlcHRGb2xsb3dlZCIsIm5vQ3Jhd2xlIiwicHJldmVudEFpTGVhcm5pbmciLCJpc0V4cGxvcmFibGUiLCJpc0RlbGV0ZWQiLCJ0d29GYWN0b3JCYWNrdXBDb2Rlc1N0b2NrIiwiaGlkZU9ubGluZVN0YXR1cyIsImhhc1VucmVhZFNwZWNpZmllZE5vdGVzIiwiaGFzVW5yZWFkTWVudGlvbnMiLCJoYXNVbnJlYWRBbm5vdW5jZW1lbnQiLCJ1bnJlYWRBbm5vdW5jZW1lbnRzIiwiaGFzVW5yZWFkQW50ZW5uYSIsImhhc1VucmVhZENoYW5uZWwiLCJoYXNVbnJlYWRDaGF0TWVzc2FnZXMiLCJoYXNVbnJlYWROb3RpZmljYXRpb24iLCJoYXNQZW5kaW5nUmVjZWl2ZWRGb2xsb3dSZXF1ZXN0IiwidW5yZWFkTm90aWZpY2F0aW9uc0NvdW50IiwibXV0ZWRXb3JkcyIsImhhcmRNdXRlZFdvcmRzIiwibXV0ZWRJbnN0YW5jZXMiLCJub3RlIiwiZm9sbG93IiwibWVudGlvbiIsInJlcGx5IiwicmVub3RlIiwicXVvdGUiLCJyZWFjdGlvbiIsInBvbGxFbmRlZCIsInNjaGVkdWxlZE5vdGVQb3N0ZWQiLCJzY2hlZHVsZWROb3RlUG9zdEZhaWxlZCIsInJlY2VpdmVGb2xsb3dSZXF1ZXN0IiwiZm9sbG93UmVxdWVzdEFjY2VwdGVkIiwicm9sZUFzc2lnbmVkIiwiY2hhdFJvb21JbnZpdGF0aW9uUmVjZWl2ZWQiLCJhY2hpZXZlbWVudEVhcm5lZCIsImFwcCIsInRlc3QiLCJsb2dpbiIsImNyZWF0ZVRva2VuIiwiZXhwb3J0Q29tcGxldGVkIiwiZW1haWxOb3RpZmljYXRpb25UeXBlcyIsImFjaGlldmVtZW50cyIsImxvZ2dlZEluRGF5cyIsInBvbGljaWVzIiwiZGVmYXVsdCIsImVtYWlsIiwiZW1haWxWZXJpZmllZCIsInNlY3VyaXR5S2V5c0xpc3QiLCJsYXN0VXNlZCIsInBhY2tlZFVzZXJEZXRhaWxlZE5vdE1lU2NoZW1hIiwiYWxsT2YiLCJwYWNrZWRNZURldGFpbGVkU2NoZW1hIiwicGFja2VkVXNlckRldGFpbGVkU2NoZW1hIiwicGFja2VkVXNlclNjaGVtYSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSw0QkFBNEI7SUFDeENDLE1BQU07SUFDTkMsT0FBTztRQUNOO1lBQ0NELE1BQU07WUFDTkUsVUFBVTtZQUNWQyxZQUFZO2dCQUNYSCxNQUFNO29CQUNMQSxNQUFNO29CQUNORSxVQUFVO29CQUNWRSxNQUFNO3dCQUFDO3dCQUFPO3dCQUFhO3dCQUFZO3dCQUFnQjt3QkFBdUI7cUJBQVE7Z0JBQ3ZGO1lBQ0Q7WUFDQUMsVUFBVTtnQkFBQzthQUFPO1FBQ25CO1FBQ0E7WUFDQ0wsTUFBTTtZQUNORSxVQUFVO1lBQ1ZDLFlBQVk7Z0JBQ1hILE1BQU07b0JBQ0xBLE1BQU07b0JBQ05FLFVBQVU7b0JBQ1ZFLE1BQU07d0JBQUM7cUJBQU87Z0JBQ2Y7Z0JBQ0FFLFlBQVk7b0JBQ1hOLE1BQU07b0JBQ05PLFFBQVE7Z0JBQ1Q7WUFDRDtZQUNBRixVQUFVO2dCQUFDO2dCQUFRO2FBQWE7UUFDakM7S0FDQTtBQUNGLEVBQVc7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