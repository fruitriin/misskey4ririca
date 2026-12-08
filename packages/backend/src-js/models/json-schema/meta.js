/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const packedMetaLiteSchema = {
    type: 'object',
    optional: false,
    nullable: false,
    properties: {
        maintainerName: {
            type: 'string',
            optional: false,
            nullable: true
        },
        maintainerEmail: {
            type: 'string',
            optional: false,
            nullable: true
        },
        version: {
            type: 'string',
            optional: false,
            nullable: false
        },
        providesTarball: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        name: {
            type: 'string',
            optional: false,
            nullable: true
        },
        shortName: {
            type: 'string',
            optional: false,
            nullable: true
        },
        uri: {
            type: 'string',
            optional: false,
            nullable: false,
            format: 'url',
            example: 'https://misskey.example.com'
        },
        description: {
            type: 'string',
            optional: false,
            nullable: true
        },
        langs: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string',
                optional: false,
                nullable: false
            }
        },
        tosUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        repositoryUrl: {
            type: 'string',
            optional: false,
            nullable: true,
            default: 'https://github.com/taiyme/misskey'
        },
        feedbackUrl: {
            type: 'string',
            optional: false,
            nullable: true,
            default: 'https://github.com/taiyme/misskey/issues/new'
        },
        defaultDarkTheme: {
            type: 'string',
            optional: false,
            nullable: true
        },
        defaultLightTheme: {
            type: 'string',
            optional: false,
            nullable: true
        },
        clientOptions: {
            ref: 'MetaClientOptions'
        },
        disableRegistration: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        emailRequiredForSignup: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        enableHcaptcha: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        hcaptchaSiteKey: {
            type: 'string',
            optional: false,
            nullable: true
        },
        enableMcaptcha: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        mcaptchaSiteKey: {
            type: 'string',
            optional: false,
            nullable: true
        },
        mcaptchaInstanceUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        enableRecaptcha: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        recaptchaSiteKey: {
            type: 'string',
            optional: false,
            nullable: true
        },
        enableTurnstile: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        turnstileSiteKey: {
            type: 'string',
            optional: false,
            nullable: true
        },
        enableTestcaptcha: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        googleAnalyticsMeasurementId: {
            type: 'string',
            optional: false,
            nullable: true
        },
        swPublickey: {
            type: 'string',
            optional: false,
            nullable: true
        },
        mascotImageUrl: {
            type: 'string',
            optional: false,
            nullable: false,
            default: '/assets/ai.png'
        },
        bannerUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        serverErrorImageUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        infoImageUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        notFoundImageUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        iconUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        maxNoteTextLength: {
            type: 'number',
            optional: false,
            nullable: false
        },
        ads: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'object',
                optional: false,
                nullable: false,
                properties: {
                    id: {
                        type: 'string',
                        optional: false,
                        nullable: false,
                        format: 'id',
                        example: 'xxxxxxxxxx'
                    },
                    url: {
                        type: 'string',
                        optional: false,
                        nullable: false,
                        format: 'url'
                    },
                    place: {
                        type: 'string',
                        optional: false,
                        nullable: false
                    },
                    ratio: {
                        type: 'number',
                        optional: false,
                        nullable: false
                    },
                    imageUrl: {
                        type: 'string',
                        optional: false,
                        nullable: false,
                        format: 'url'
                    },
                    dayOfWeek: {
                        type: 'integer',
                        optional: false,
                        nullable: false
                    },
                    isSensitive: {
                        type: 'boolean',
                        optional: true,
                        nullable: false
                    }
                }
            }
        },
        notesPerOneAd: {
            type: 'number',
            optional: false,
            nullable: false,
            default: 0
        },
        enableEmail: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        enableServiceWorker: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        translatorAvailable: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        sentryForFrontend: {
            type: 'object',
            optional: false,
            nullable: true,
            properties: {
                options: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    properties: {
                        dsn: {
                            type: 'string',
                            optional: false,
                            nullable: false
                        }
                    },
                    additionalProperties: true
                },
                vueIntegration: {
                    type: 'object',
                    optional: true,
                    nullable: true,
                    additionalProperties: true
                },
                browserTracingIntegration: {
                    type: 'object',
                    optional: true,
                    nullable: true,
                    additionalProperties: true
                },
                replayIntegration: {
                    type: 'object',
                    optional: true,
                    nullable: true,
                    additionalProperties: true
                }
            }
        },
        mediaProxy: {
            type: 'string',
            optional: false,
            nullable: false
        },
        enableUrlPreview: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        backgroundImageUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        impressumUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        logoImageUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        privacyPolicyUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        inquiryUrl: {
            type: 'string',
            optional: false,
            nullable: true
        },
        serverRules: {
            type: 'array',
            optional: false,
            nullable: false,
            items: {
                type: 'string'
            }
        },
        themeColor: {
            type: 'string',
            optional: false,
            nullable: true
        },
        policies: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'RolePolicies'
        },
        noteSearchableScope: {
            type: 'string',
            enum: [
                'local',
                'global'
            ],
            optional: false,
            nullable: false,
            default: 'local'
        },
        maxFileSize: {
            type: 'number',
            optional: false,
            nullable: false
        },
        federation: {
            type: 'string',
            enum: [
                'all',
                'specified',
                'none'
            ],
            optional: false,
            nullable: false
        }
    }
};
export const packedMetaDetailedOnlySchema = {
    type: 'object',
    optional: false,
    nullable: false,
    properties: {
        features: {
            type: 'object',
            optional: true,
            nullable: false,
            properties: {
                registration: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                emailRequiredForSignup: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                localTimeline: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                globalTimeline: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                hcaptcha: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                turnstile: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                recaptcha: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                objectStorage: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                serviceWorker: {
                    type: 'boolean',
                    optional: false,
                    nullable: false
                },
                miauth: {
                    type: 'boolean',
                    optional: true,
                    nullable: false,
                    default: true
                }
            }
        },
        proxyAccountName: {
            type: 'string',
            optional: false,
            nullable: true
        },
        requireSetup: {
            type: 'boolean',
            optional: false,
            nullable: false,
            example: false
        },
        cacheRemoteFiles: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        cacheRemoteSensitiveFiles: {
            type: 'boolean',
            optional: false,
            nullable: false
        }
    }
};
export const packedMetaDetailedSchema = {
    type: 'object',
    allOf: [
        {
            type: 'object',
            ref: 'MetaLite'
        },
        {
            type: 'object',
            ref: 'MetaDetailedOnly'
        }
    ]
};
export const packedMetaClientOptionsSchema = {
    type: 'object',
    optional: false,
    nullable: false,
    properties: {
        entrancePageStyle: {
            type: 'string',
            enum: [
                'classic',
                'simple'
            ],
            optional: false,
            nullable: false
        },
        showTimelineForVisitor: {
            type: 'boolean',
            optional: false,
            nullable: false
        },
        showActivitiesForVisitor: {
            type: 'boolean',
            optional: false,
            nullable: false
        }
    }
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9tb2RlbHMvanNvbi1zY2hlbWEvbWV0YS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IHBhY2tlZE1ldGFMaXRlU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRtYWludGFpbmVyTmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0bWFpbnRhaW5lckVtYWlsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHR2ZXJzaW9uOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0cHJvdmlkZXNUYXJiYWxsOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdG5hbWU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHNob3J0TmFtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0dXJpOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0Zm9ybWF0OiAndXJsJyxcblx0XHRcdGV4YW1wbGU6ICdodHRwczovL21pc3NrZXkuZXhhbXBsZS5jb20nLFxuXHRcdH0sXG5cdFx0ZGVzY3JpcHRpb246IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGxhbmdzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0dG9zVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRyZXBvc2l0b3J5VXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRkZWZhdWx0OiAnaHR0cHM6Ly9naXRodWIuY29tL3RhaXltZS9taXNza2V5Jyxcblx0XHR9LFxuXHRcdGZlZWRiYWNrVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRkZWZhdWx0OiAnaHR0cHM6Ly9naXRodWIuY29tL3RhaXltZS9taXNza2V5L2lzc3Vlcy9uZXcnLFxuXHRcdH0sXG5cdFx0ZGVmYXVsdERhcmtUaGVtZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0ZGVmYXVsdExpZ2h0VGhlbWU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGNsaWVudE9wdGlvbnM6IHtcblx0XHRcdHJlZjogJ01ldGFDbGllbnRPcHRpb25zJyxcblx0XHR9LFxuXHRcdGRpc2FibGVSZWdpc3RyYXRpb246IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZW1haWxSZXF1aXJlZEZvclNpZ251cDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRlbmFibGVIY2FwdGNoYToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRoY2FwdGNoYVNpdGVLZXk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGVuYWJsZU1jYXB0Y2hhOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdG1jYXB0Y2hhU2l0ZUtleToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0bWNhcHRjaGFJbnN0YW5jZVVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0ZW5hYmxlUmVjYXB0Y2hhOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHJlY2FwdGNoYVNpdGVLZXk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGVuYWJsZVR1cm5zdGlsZToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHR0dXJuc3RpbGVTaXRlS2V5OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRlbmFibGVUZXN0Y2FwdGNoYToge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRnb29nbGVBbmFseXRpY3NNZWFzdXJlbWVudElkOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRzd1B1YmxpY2tleToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0bWFzY290SW1hZ2VVcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRkZWZhdWx0OiAnL2Fzc2V0cy9haS5wbmcnLFxuXHRcdH0sXG5cdFx0YmFubmVyVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRzZXJ2ZXJFcnJvckltYWdlVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRpbmZvSW1hZ2VVcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdG5vdEZvdW5kSW1hZ2VVcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGljb25Vcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdG1heE5vdGVUZXh0TGVuZ3RoOiB7XG5cdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0YWRzOiB7XG5cdFx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRpZDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdGZvcm1hdDogJ2lkJyxcblx0XHRcdFx0XHRcdGV4YW1wbGU6ICd4eHh4eHh4eHh4Jyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHVybDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdGZvcm1hdDogJ3VybCcsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRwbGFjZToge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJhdGlvOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0aW1hZ2VVcmw6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRmb3JtYXQ6ICd1cmwnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0ZGF5T2ZXZWVrOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnaW50ZWdlcicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdGlzU2Vuc2l0aXZlOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0bm90ZXNQZXJPbmVBZDoge1xuXHRcdFx0dHlwZTogJ251bWJlcicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdGRlZmF1bHQ6IDAsXG5cdFx0fSxcblx0XHRlbmFibGVFbWFpbDoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRlbmFibGVTZXJ2aWNlV29ya2VyOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHRyYW5zbGF0b3JBdmFpbGFibGU6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0c2VudHJ5Rm9yRnJvbnRlbmQ6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0b3B0aW9uczoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHRcdGRzbjoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0YWRkaXRpb25hbFByb3BlcnRpZXM6IHRydWUsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHZ1ZUludGVncmF0aW9uOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHRcdGFkZGl0aW9uYWxQcm9wZXJ0aWVzOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRicm93c2VyVHJhY2luZ0ludGVncmF0aW9uOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHRcdGFkZGl0aW9uYWxQcm9wZXJ0aWVzOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyZXBsYXlJbnRlZ3JhdGlvbjoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0XHRhZGRpdGlvbmFsUHJvcGVydGllczogdHJ1ZSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRtZWRpYVByb3h5OiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdFx0ZW5hYmxlVXJsUHJldmlldzoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRiYWNrZ3JvdW5kSW1hZ2VVcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdGltcHJlc3N1bVVybDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0bG9nb0ltYWdlVXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRwcml2YWN5UG9saWN5VXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRpbnF1aXJ5VXJsOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRzZXJ2ZXJSdWxlczoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0dGhlbWVDb2xvcjoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0cG9saWNpZXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdSb2xlUG9saWNpZXMnLFxuXHRcdH0sXG5cdFx0bm90ZVNlYXJjaGFibGVTY29wZToge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRlbnVtOiBbJ2xvY2FsJywgJ2dsb2JhbCddLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRkZWZhdWx0OiAnbG9jYWwnLFxuXHRcdH0sXG5cdFx0bWF4RmlsZVNpemU6IHtcblx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRmZWRlcmF0aW9uOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdGVudW06IFsnYWxsJywgJ3NwZWNpZmllZCcsICdub25lJ10sXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhY2tlZE1ldGFEZXRhaWxlZE9ubHlTY2hlbWEgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0cHJvcGVydGllczoge1xuXHRcdGZlYXR1cmVzOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdHJlZ2lzdHJhdGlvbjoge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0ZW1haWxSZXF1aXJlZEZvclNpZ251cDoge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0bG9jYWxUaW1lbGluZToge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0Z2xvYmFsVGltZWxpbmU6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGhjYXB0Y2hhOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHR0dXJuc3RpbGU6IHtcblx0XHRcdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdHJlY2FwdGNoYToge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0b2JqZWN0U3RvcmFnZToge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0c2VydmljZVdvcmtlcjoge1xuXHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0bWlhdXRoOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0ZGVmYXVsdDogdHJ1ZSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0XHRwcm94eUFjY291bnROYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0fSxcblx0XHRyZXF1aXJlU2V0dXA6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0ZXhhbXBsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRjYWNoZVJlbW90ZUZpbGVzOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdGNhY2hlUmVtb3RlU2Vuc2l0aXZlRmlsZXM6IHtcblx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFja2VkTWV0YURldGFpbGVkU2NoZW1hID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0YWxsT2Y6IFtcblx0XHR7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHJlZjogJ01ldGFMaXRlJyxcblx0XHR9LFxuXHRcdHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0cmVmOiAnTWV0YURldGFpbGVkT25seScsXG5cdFx0fSxcblx0XSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYWNrZWRNZXRhQ2xpZW50T3B0aW9uc1NjaGVtYSA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0ZW50cmFuY2VQYWdlU3R5bGU6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0ZW51bTogWydjbGFzc2ljJywgJ3NpbXBsZSddLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0XHRzaG93VGltZWxpbmVGb3JWaXNpdG9yOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHR9LFxuXHRcdHNob3dBY3Rpdml0aWVzRm9yVmlzaXRvcjoge1xuXHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG4iXSwibmFtZXMiOlsicGFja2VkTWV0YUxpdGVTY2hlbWEiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInByb3BlcnRpZXMiLCJtYWludGFpbmVyTmFtZSIsIm1haW50YWluZXJFbWFpbCIsInZlcnNpb24iLCJwcm92aWRlc1RhcmJhbGwiLCJuYW1lIiwic2hvcnROYW1lIiwidXJpIiwiZm9ybWF0IiwiZXhhbXBsZSIsImRlc2NyaXB0aW9uIiwibGFuZ3MiLCJpdGVtcyIsInRvc1VybCIsInJlcG9zaXRvcnlVcmwiLCJkZWZhdWx0IiwiZmVlZGJhY2tVcmwiLCJkZWZhdWx0RGFya1RoZW1lIiwiZGVmYXVsdExpZ2h0VGhlbWUiLCJjbGllbnRPcHRpb25zIiwicmVmIiwiZGlzYWJsZVJlZ2lzdHJhdGlvbiIsImVtYWlsUmVxdWlyZWRGb3JTaWdudXAiLCJlbmFibGVIY2FwdGNoYSIsImhjYXB0Y2hhU2l0ZUtleSIsImVuYWJsZU1jYXB0Y2hhIiwibWNhcHRjaGFTaXRlS2V5IiwibWNhcHRjaGFJbnN0YW5jZVVybCIsImVuYWJsZVJlY2FwdGNoYSIsInJlY2FwdGNoYVNpdGVLZXkiLCJlbmFibGVUdXJuc3RpbGUiLCJ0dXJuc3RpbGVTaXRlS2V5IiwiZW5hYmxlVGVzdGNhcHRjaGEiLCJnb29nbGVBbmFseXRpY3NNZWFzdXJlbWVudElkIiwic3dQdWJsaWNrZXkiLCJtYXNjb3RJbWFnZVVybCIsImJhbm5lclVybCIsInNlcnZlckVycm9ySW1hZ2VVcmwiLCJpbmZvSW1hZ2VVcmwiLCJub3RGb3VuZEltYWdlVXJsIiwiaWNvblVybCIsIm1heE5vdGVUZXh0TGVuZ3RoIiwiYWRzIiwiaWQiLCJ1cmwiLCJwbGFjZSIsInJhdGlvIiwiaW1hZ2VVcmwiLCJkYXlPZldlZWsiLCJpc1NlbnNpdGl2ZSIsIm5vdGVzUGVyT25lQWQiLCJlbmFibGVFbWFpbCIsImVuYWJsZVNlcnZpY2VXb3JrZXIiLCJ0cmFuc2xhdG9yQXZhaWxhYmxlIiwic2VudHJ5Rm9yRnJvbnRlbmQiLCJvcHRpb25zIiwiZHNuIiwiYWRkaXRpb25hbFByb3BlcnRpZXMiLCJ2dWVJbnRlZ3JhdGlvbiIsImJyb3dzZXJUcmFjaW5nSW50ZWdyYXRpb24iLCJyZXBsYXlJbnRlZ3JhdGlvbiIsIm1lZGlhUHJveHkiLCJlbmFibGVVcmxQcmV2aWV3IiwiYmFja2dyb3VuZEltYWdlVXJsIiwiaW1wcmVzc3VtVXJsIiwibG9nb0ltYWdlVXJsIiwicHJpdmFjeVBvbGljeVVybCIsImlucXVpcnlVcmwiLCJzZXJ2ZXJSdWxlcyIsInRoZW1lQ29sb3IiLCJwb2xpY2llcyIsIm5vdGVTZWFyY2hhYmxlU2NvcGUiLCJlbnVtIiwibWF4RmlsZVNpemUiLCJmZWRlcmF0aW9uIiwicGFja2VkTWV0YURldGFpbGVkT25seVNjaGVtYSIsImZlYXR1cmVzIiwicmVnaXN0cmF0aW9uIiwibG9jYWxUaW1lbGluZSIsImdsb2JhbFRpbWVsaW5lIiwiaGNhcHRjaGEiLCJ0dXJuc3RpbGUiLCJyZWNhcHRjaGEiLCJvYmplY3RTdG9yYWdlIiwic2VydmljZVdvcmtlciIsIm1pYXV0aCIsInByb3h5QWNjb3VudE5hbWUiLCJyZXF1aXJlU2V0dXAiLCJjYWNoZVJlbW90ZUZpbGVzIiwiY2FjaGVSZW1vdGVTZW5zaXRpdmVGaWxlcyIsInBhY2tlZE1ldGFEZXRhaWxlZFNjaGVtYSIsImFsbE9mIiwicGFja2VkTWV0YUNsaWVudE9wdGlvbnNTY2hlbWEiLCJlbnRyYW5jZVBhZ2VTdHlsZSIsInNob3dUaW1lbGluZUZvclZpc2l0b3IiLCJzaG93QWN0aXZpdGllc0ZvclZpc2l0b3IiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU8sTUFBTUEsdUJBQXVCO0lBQ25DQyxNQUFNO0lBQ05DLFVBQVU7SUFBT0MsVUFBVTtJQUMzQkMsWUFBWTtRQUNYQyxnQkFBZ0I7WUFDZkosTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQUcsaUJBQWlCO1lBQ2hCTCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBSSxTQUFTO1lBQ1JOLE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FLLGlCQUFpQjtZQUNoQlAsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQU0sTUFBTTtZQUNMUixNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtRQUM1QjtRQUNBTyxXQUFXO1lBQ1ZULE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FRLEtBQUs7WUFDSlYsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JTLFFBQVE7WUFDUkMsU0FBUztRQUNWO1FBQ0FDLGFBQWE7WUFDWmIsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7UUFDNUI7UUFDQVksT0FBTztZQUNOZCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQmEsT0FBTztnQkFDTmYsTUFBTTtnQkFDTkMsVUFBVTtnQkFBT0MsVUFBVTtZQUM1QjtRQUNEO1FBQ0FjLFFBQVE7WUFDUGhCLE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1FBQzVCO1FBQ0FlLGVBQWU7WUFDZGpCLE1BQU07WUFDTkMsVUFBVTtZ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