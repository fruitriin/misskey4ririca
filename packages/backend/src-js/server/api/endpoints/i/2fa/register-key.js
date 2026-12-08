function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
function _ts_param(paramIndex, decorator) {
    return function(target, key) {
        decorator(target, key, paramIndex);
    };
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import bcrypt from "bcryptjs";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { DI } from "../../../../../di-symbols.js";
import { WebAuthnService } from "../../../../../core/WebAuthnService.js";
import { ApiError } from "../../../error.js";
import { UserAuthService } from "../../../../../core/UserAuthService.js";
export const meta = {
    requireCredential: true,
    secure: true,
    errors: {
        userNotFound: {
            message: 'User not found.',
            code: 'USER_NOT_FOUND',
            id: '652f899f-66d4-490e-993e-6606c8ec04c3'
        },
        incorrectPassword: {
            message: 'Incorrect password.',
            code: 'INCORRECT_PASSWORD',
            id: '38769596-efe2-4faf-9bec-abbb3f2cd9ba'
        },
        twoFactorNotEnabled: {
            message: '2fa not enabled.',
            code: 'TWO_FACTOR_NOT_ENABLED',
            id: 'bf32b864-449b-47b8-974e-f9a5468546f1'
        }
    },
    res: {
        type: 'object',
        nullable: false,
        optional: false,
        properties: {
            rp: {
                type: 'object',
                properties: {
                    id: {
                        type: 'string',
                        optional: true
                    }
                }
            },
            user: {
                type: 'object',
                properties: {
                    id: {
                        type: 'string'
                    },
                    name: {
                        type: 'string'
                    },
                    displayName: {
                        type: 'string'
                    }
                }
            },
            challenge: {
                type: 'string'
            },
            pubKeyCredParams: {
                type: 'array',
                items: {
                    type: 'object',
                    properties: {
                        type: {
                            type: 'string'
                        },
                        alg: {
                            type: 'number'
                        }
                    }
                }
            },
            timeout: {
                type: 'number',
                nullable: true
            },
            excludeCredentials: {
                type: 'array',
                nullable: true,
                items: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'string'
                        },
                        type: {
                            type: 'string'
                        },
                        transports: {
                            type: 'array',
                            items: {
                                type: 'string',
                                enum: [
                                    'ble',
                                    'cable',
                                    'hybrid',
                                    'internal',
                                    'nfc',
                                    'smart-card',
                                    'usb'
                                ]
                            }
                        }
                    }
                }
            },
            authenticatorSelection: {
                type: 'object',
                nullable: true,
                properties: {
                    authenticatorAttachment: {
                        type: 'string',
                        enum: [
                            'cross-platform',
                            'platform'
                        ]
                    },
                    requireResidentKey: {
                        type: 'boolean'
                    },
                    userVerification: {
                        type: 'string',
                        enum: [
                            'discouraged',
                            'preferred',
                            'required'
                        ]
                    }
                }
            },
            attestation: {
                type: 'string',
                nullable: true,
                enum: [
                    'direct',
                    'enterprise',
                    'indirect',
                    'none',
                    null
                ]
            },
            extensions: {
                type: 'object',
                nullable: true,
                properties: {
                    appid: {
                        type: 'string',
                        nullable: true
                    },
                    credProps: {
                        type: 'boolean',
                        nullable: true
                    },
                    hmacCreateSecret: {
                        type: 'boolean',
                        nullable: true
                    }
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        password: {
            type: 'string'
        },
        token: {
            type: 'string',
            nullable: true
        }
    },
    required: [
        'password'
    ]
};
export default class _class extends Endpoint {
    userProfilesRepository;
    webAuthnService;
    userAuthService;
    constructor(userProfilesRepository, webAuthnService, userAuthService){
        super(meta, paramDef, async (ps, me)=>{
            const token = ps.token;
            const profile = await this.userProfilesRepository.findOne({
                where: {
                    userId: me.id
                },
                relations: [
                    'user'
                ]
            });
            if (profile == null) {
                throw new ApiError(meta.errors.userNotFound);
            }
            if (profile.twoFactorEnabled) {
                if (token == null) {
                    throw new Error('authentication failed');
                }
                try {
                    await this.userAuthService.twoFactorAuthenticate(profile, token);
                } catch (_) {
                    throw new Error('authentication failed');
                }
            }
            const passwordMatched = await bcrypt.compare(ps.password, profile.password ?? '');
            if (!passwordMatched) {
                throw new ApiError(meta.errors.incorrectPassword);
            }
            if (!profile.twoFactorEnabled) {
                throw new ApiError(meta.errors.twoFactorNotEnabled);
            }
            return await this.webAuthnService.initiateRegistration(me.id, profile.user?.username ?? me.id, profile.user?.name ?? undefined);
        }), this.userProfilesRepository = userProfilesRepository, this.webAuthnService = webAuthnService, this.userAuthService = userAuthService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof WebAuthnService === "undefined" ? Object : WebAuthnService,
        typeof UserAuthService === "undefined" ? Object : UserAuthService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLzJmYS9yZWdpc3Rlci1rZXkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBiY3J5cHQgZnJvbSAnYmNyeXB0anMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJQcm9maWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFdlYkF1dGhuU2VydmljZSB9IGZyb20gJ0AvY29yZS9XZWJBdXRoblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgVXNlckF1dGhTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1VzZXJBdXRoU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRzZWN1cmU6IHRydWUsXG5cblx0ZXJyb3JzOiB7XG5cdFx0dXNlck5vdEZvdW5kOiB7XG5cdFx0XHRtZXNzYWdlOiAnVXNlciBub3QgZm91bmQuJyxcblx0XHRcdGNvZGU6ICdVU0VSX05PVF9GT1VORCcsXG5cdFx0XHRpZDogJzY1MmY4OTlmLTY2ZDQtNDkwZS05OTNlLTY2MDZjOGVjMDRjMycsXG5cdFx0fSxcblxuXHRcdGluY29ycmVjdFBhc3N3b3JkOiB7XG5cdFx0XHRtZXNzYWdlOiAnSW5jb3JyZWN0IHBhc3N3b3JkLicsXG5cdFx0XHRjb2RlOiAnSU5DT1JSRUNUX1BBU1NXT1JEJyxcblx0XHRcdGlkOiAnMzg3Njk1OTYtZWZlMi00ZmFmLTliZWMtYWJiYjNmMmNkOWJhJyxcblx0XHR9LFxuXG5cdFx0dHdvRmFjdG9yTm90RW5hYmxlZDoge1xuXHRcdFx0bWVzc2FnZTogJzJmYSBub3QgZW5hYmxlZC4nLFxuXHRcdFx0Y29kZTogJ1RXT19GQUNUT1JfTk9UX0VOQUJMRUQnLFxuXHRcdFx0aWQ6ICdiZjMyYjg2NC00NDliLTQ3YjgtOTc0ZS1mOWE1NDY4NTQ2ZjEnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0bnVsbGFibGU6IGZhbHNlLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRycDoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0dXNlcjoge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdG5hbWU6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0ZGlzcGxheU5hbWU6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0Y2hhbGxlbmdlOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0fSxcblx0XHRcdHB1YktleUNyZWRQYXJhbXM6IHtcblx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRcdGFsZzoge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnbnVtYmVyJyxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0XHR0aW1lb3V0OiB7XG5cdFx0XHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdH0sXG5cdFx0XHRleGNsdWRlQ3JlZGVudGlhbHM6IHtcblx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdFx0aWQ6IHtcblx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0dHlwZToge1xuXHRcdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0XHR0cmFuc3BvcnRzOiB7XG5cdFx0XHRcdFx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRcdFx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRcdFx0ZW51bTogW1xuXHRcdFx0XHRcdFx0XHRcdFx0J2JsZScsXG5cdFx0XHRcdFx0XHRcdFx0XHQnY2FibGUnLFxuXHRcdFx0XHRcdFx0XHRcdFx0J2h5YnJpZCcsXG5cdFx0XHRcdFx0XHRcdFx0XHQnaW50ZXJuYWwnLFxuXHRcdFx0XHRcdFx0XHRcdFx0J25mYycsXG5cdFx0XHRcdFx0XHRcdFx0XHQnc21hcnQtY2FyZCcsXG5cdFx0XHRcdFx0XHRcdFx0XHQndXNiJyxcblx0XHRcdFx0XHRcdFx0XHRdLFxuXHRcdFx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdFx0fSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdGF1dGhlbnRpY2F0b3JTZWxlY3Rpb246IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0YXV0aGVudGljYXRvckF0dGFjaG1lbnQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0ZW51bTogW1xuXHRcdFx0XHRcdFx0XHQnY3Jvc3MtcGxhdGZvcm0nLFxuXHRcdFx0XHRcdFx0XHQncGxhdGZvcm0nLFxuXHRcdFx0XHRcdFx0XSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdHJlcXVpcmVSZXNpZGVudEtleToge1xuXHRcdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0dXNlclZlcmlmaWNhdGlvbjoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0XHRlbnVtOiBbXG5cdFx0XHRcdFx0XHRcdCdkaXNjb3VyYWdlZCcsXG5cdFx0XHRcdFx0XHRcdCdwcmVmZXJyZWQnLFxuXHRcdFx0XHRcdFx0XHQncmVxdWlyZWQnLFxuXHRcdFx0XHRcdFx0XSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdGF0dGVzdGF0aW9uOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRudWxsYWJsZTogdHJ1ZSxcblx0XHRcdFx0ZW51bTogW1xuXHRcdFx0XHRcdCdkaXJlY3QnLFxuXHRcdFx0XHRcdCdlbnRlcnByaXNlJyxcblx0XHRcdFx0XHQnaW5kaXJlY3QnLFxuXHRcdFx0XHRcdCdub25lJyxcblx0XHRcdFx0XHRudWxsLFxuXHRcdFx0XHRdLFxuXHRcdFx0fSxcblx0XHRcdGV4dGVuc2lvbnM6IHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0YXBwaWQ6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRjcmVkUHJvcHM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdib29sZWFuJyxcblx0XHRcdFx0XHRcdG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdFx0aG1hY0NyZWF0ZVNlY3JldDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ2Jvb2xlYW4nLFxuXHRcdFx0XHRcdFx0bnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRwYXNzd29yZDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHRva2VuOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydwYXNzd29yZCddLFxufSBhcyBjb25zdDtcblxuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHdlYkF1dGhuU2VydmljZTogV2ViQXV0aG5TZXJ2aWNlLFxuXHRcdHByaXZhdGUgdXNlckF1dGhTZXJ2aWNlOiBVc2VyQXV0aFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB0b2tlbiA9IHBzLnRva2VuO1xuXHRcdFx0Y29uc3QgcHJvZmlsZSA9IGF3YWl0IHRoaXMudXNlclByb2ZpbGVzUmVwb3NpdG9yeS5maW5kT25lKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRyZWxhdGlvbnM6IFsndXNlciddLFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmIChwcm9maWxlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnVzZXJOb3RGb3VuZCk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChwcm9maWxlLnR3b0ZhY3RvckVuYWJsZWQpIHtcblx0XHRcdFx0aWYgKHRva2VuID09IG51bGwpIHtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2F1dGhlbnRpY2F0aW9uIGZhaWxlZCcpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRhd2FpdCB0aGlzLnVzZXJBdXRoU2VydmljZS50d29GYWN0b3JBdXRoZW50aWNhdGUocHJvZmlsZSwgdG9rZW4pO1xuXHRcdFx0XHR9IGNhdGNoIChfKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdhdXRoZW50aWNhdGlvbiBmYWlsZWQnKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBwYXNzd29yZE1hdGNoZWQgPSBhd2FpdCBiY3J5cHQuY29tcGFyZShwcy5wYXNzd29yZCwgcHJvZmlsZS5wYXNzd29yZCA/PyAnJyk7XG5cdFx0XHRpZiAoIXBhc3N3b3JkTWF0Y2hlZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuaW5jb3JyZWN0UGFzc3dvcmQpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIXByb2ZpbGUudHdvRmFjdG9yRW5hYmxlZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudHdvRmFjdG9yTm90RW5hYmxlZCk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLndlYkF1dGhuU2VydmljZS5pbml0aWF0ZVJlZ2lzdHJhdGlvbihcblx0XHRcdFx0bWUuaWQsXG5cdFx0XHRcdHByb2ZpbGUudXNlcj8udXNlcm5hbWUgPz8gbWUuaWQsXG5cdFx0XHRcdHByb2ZpbGUudXNlcj8ubmFtZSA/PyB1bmRlZmluZWQsXG5cdFx0XHQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiYmNyeXB0IiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJXZWJBdXRoblNlcnZpY2UiLCJBcGlFcnJvciIsIlVzZXJBdXRoU2VydmljZSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInNlY3VyZSIsImVycm9ycyIsInVzZXJOb3RGb3VuZCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJpbmNvcnJlY3RQYXNzd29yZCIsInR3b0ZhY3Rvck5vdEVuYWJsZWQiLCJyZXMiLCJ0eXBlIiwibnVsbGFibGUiLCJvcHRpb25hbCIsInByb3BlcnRpZXMiLCJycCIsInVzZXIiLCJuYW1lIiwiZGlzcGxheU5hbWUiLCJjaGFsbGVuZ2UiLCJwdWJLZXlDcmVkUGFyYW1zIiwiaXRlbXMiLCJhbGciLCJ0aW1lb3V0IiwiZXhjbHVkZUNyZWRlbnRpYWxzIiwidHJhbnNwb3J0cyIsImVudW0iLCJhdXRoZW50aWNhdG9yU2VsZWN0aW9uIiwiYXV0aGVudGljYXRvckF0dGFjaG1lbnQiLCJyZXF1aXJlUmVzaWRlbnRLZXkiLCJ1c2VyVmVyaWZpY2F0aW9uIiwiYXR0ZXN0YXRpb24iLCJleHRlbnNpb25zIiwiYXBwaWQiLCJjcmVkUHJvcHMiLCJobWFjQ3JlYXRlU2VjcmV0IiwicGFyYW1EZWYiLCJwYXNzd29yZCIsInRva2VuIiwicmVxdWlyZWQiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5Iiwid2ViQXV0aG5TZXJ2aWNlIiwidXNlckF1dGhTZXJ2aWNlIiwicHMiLCJtZSIsInByb2ZpbGUiLCJmaW5kT25lIiwid2hlcmUiLCJ1c2VySWQiLCJyZWxhdGlvbnMiLCJ0d29GYWN0b3JFbmFibGVkIiwiRXJyb3IiLCJ0d29GYWN0b3JBdXRoZW50aWNhdGUiLCJfIiwicGFzc3dvcmRNYXRjaGVkIiwiY29tcGFyZSIsImluaXRpYXRlUmVnaXN0cmF0aW9uIiwidXNlcm5hbWUiLCJ1bmRlZmluZWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsWUFBWSxXQUFXO0FBQzlCLFNBQVNDLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0MsZUFBZSxRQUFRLHlDQUE0QjtBQUM1RCxTQUFTQyxRQUFRLFFBQVEsb0JBQXdCO0FBQ2pELFNBQVNDLGVBQWUsUUFBUSx5Q0FBNEI7QUFFNUQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLFFBQVE7SUFFUkMsUUFBUTtRQUNQQyxjQUFjO1lBQ2JDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsbUJBQW1CO1lBQ2xCSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLHFCQUFxQjtZQUNwQkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFHLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQ1ZDLFVBQVU7UUFDVkMsWUFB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