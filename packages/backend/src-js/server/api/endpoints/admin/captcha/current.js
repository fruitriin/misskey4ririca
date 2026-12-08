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
import { CaptchaService, supportedCaptchaProviders } from "../../../../../core/CaptchaService.js";
export const meta = {
    tags: [
        'admin',
        'captcha'
    ],
    requireCredential: true,
    requireAdmin: true,
    // 実態はmetaの取得であるため
    kind: 'read:admin:meta',
    res: {
        type: 'object',
        properties: {
            provider: {
                type: 'string',
                enum: supportedCaptchaProviders
            },
            hcaptcha: {
                type: 'object',
                properties: {
                    siteKey: {
                        type: 'string',
                        nullable: true
                    },
                    secretKey: {
                        type: 'string',
                        nullable: true
                    }
                }
            },
            mcaptcha: {
                type: 'object',
                properties: {
                    siteKey: {
                        type: 'string',
                        nullable: true
                    },
                    secretKey: {
                        type: 'string',
                        nullable: true
                    },
                    instanceUrl: {
                        type: 'string',
                        nullable: true
                    }
                }
            },
            recaptcha: {
                type: 'object',
                properties: {
                    siteKey: {
                        type: 'string',
                        nullable: true
                    },
                    secretKey: {
                        type: 'string',
                        nullable: true
                    }
                }
            },
            turnstile: {
                type: 'object',
                properties: {
                    siteKey: {
                        type: 'string',
                        nullable: true
                    },
                    secretKey: {
                        type: 'string',
                        nullable: true
                    }
                }
            }
        }
    }
};
export const paramDef = {};
export default class _class extends Endpoint {
    captchaService;
    constructor(captchaService){
        super(meta, paramDef, async ()=>{
            return this.captchaService.get();
        }), this.captchaService = captchaService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof CaptchaService === "undefined" ? Object : CaptchaService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9jYXB0Y2hhL2N1cnJlbnQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IENhcHRjaGFTZXJ2aWNlLCBzdXBwb3J0ZWRDYXB0Y2hhUHJvdmlkZXJzIH0gZnJvbSAnQC9jb3JlL0NhcHRjaGFTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nLCAnY2FwdGNoYSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlQWRtaW46IHRydWUsXG5cblx0Ly8g5a6f5oWL44GvbWV0YeOBruWPluW+l+OBp+OBguOCi+OBn+OCgVxuXHRraW5kOiAncmVhZDphZG1pbjptZXRhJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRwcm92aWRlcjoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0ZW51bTogc3VwcG9ydGVkQ2FwdGNoYVByb3ZpZGVycyxcblx0XHRcdH0sXG5cdFx0XHRoY2FwdGNoYToge1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdHNpdGVLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0XHRcdFx0c2VjcmV0S2V5OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdG1jYXB0Y2hhOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0c2l0ZUtleTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdFx0XHRzZWNyZXRLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0XHRcdFx0aW5zdGFuY2VVcmw6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0cmVjYXB0Y2hhOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0c2l0ZUtleTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdFx0XHRzZWNyZXRLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdFx0dHVybnN0aWxlOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdFx0c2l0ZUtleTogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRcdFx0XHRzZWNyZXRLZXk6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0XHRcdH0sXG5cdFx0XHR9LFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7fSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2FwdGNoYVNlcnZpY2U6IENhcHRjaGFTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKCkgPT4ge1xuXHRcdFx0cmV0dXJuIHRoaXMuY2FwdGNoYVNlcnZpY2UuZ2V0KCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDYXB0Y2hhU2VydmljZSIsInN1cHBvcnRlZENhcHRjaGFQcm92aWRlcnMiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZUFkbWluIiwia2luZCIsInJlcyIsInR5cGUiLCJwcm9wZXJ0aWVzIiwicHJvdmlkZXIiLCJlbnVtIiwiaGNhcHRjaGEiLCJzaXRlS2V5IiwibnVsbGFibGUiLCJzZWNyZXRLZXkiLCJtY2FwdGNoYSIsImluc3RhbmNlVXJsIiwicmVjYXB0Y2hhIiwidHVybnN0aWxlIiwicGFyYW1EZWYiLCJjYXB0Y2hhU2VydmljZSIsImdldCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGNBQWMsRUFBRUMseUJBQXlCLFFBQVEsd0NBQTJCO0FBRXJGLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBVTtJQUUxQkMsbUJBQW1CO0lBQ25CQyxjQUFjO0lBRWQsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxZQUFZO1lBQ1hDLFVBQVU7Z0JBQ1RGLE1BQU07Z0JBQ05HLE1BQU1WO1lBQ1A7WUFDQVcsVUFBVTtnQkFDVEosTUFBTTtnQkFDTkMsWUFBWTtvQkFDWEksU0FBUzt3QkFBRUwsTUFBTTt3QkFBVU0sVUFBVTtvQkFBSztvQkFDMUNDLFdBQVc7d0JBQUVQLE1BQU07d0JBQVVNLFVBQVU7b0JBQUs7Z0JBQzdDO1lBQ0Q7WUFDQUUsVUFBVTtnQkFDVFIsTUFBTTtnQkFDTkMsWUFBWTtvQkFDWEksU0FBUzt3QkFBRUwsTUFBTTt3QkFBVU0sVUFBVTtvQkFBSztvQkFDMUNDLFdBQVc7d0JBQUVQLE1BQU07d0JBQVVNLFVBQVU7b0JBQUs7b0JBQzVDRyxhQUFhO3dCQUFFVCxNQUFNO3dCQUFVTSxVQUFVO29CQUFLO2dCQUMvQztZQUNEO1lBQ0FJLFdBQVc7Z0JBQ1ZWLE1BQU07Z0JBQ05DLFlBQVk7b0JBQ1hJLFNBQVM7d0JBQUVMLE1BQU07d0JBQVVNLFVBQVU7b0JBQUs7b0JBQzFDQyxXQUFXO3dCQUFFUCxNQUFNO3dCQUFVTSxVQUFVO29CQUFLO2dCQUM3QztZQUNEO1lBQ0FLLFdBQVc7Z0JBQ1ZYLE1BQU07Z0JBQ05DLFlBQVk7b0JBQ1hJLFNBQVM7d0JBQUVMLE1BQU07d0JBQVVNLFVBQVU7b0JBQUs7b0JBQzFDQyxXQUFXO3dCQUFFUCxNQUFNO3dCQUFVTSxVQUFVO29CQUFLO2dCQUM3QztZQUNEO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1NLFdBQVcsQ0FBQyxFQUFXO0FBR3BDLGVBQWUscUJBQWNyQjs7SUFDNUIsWUFDQyxBQUFRc0IsY0FBOEIsQ0FDckM7UUFDRCxLQUFLLENBQUNuQixNQUFNa0IsVUFBVTtZQUNyQixPQUFPLElBQUksQ0FBQ0MsY0FBYyxDQUFDQyxHQUFHO1FBQy9CLFNBSlFELGlCQUFBQTtJQUtUO0FBQ0QifQ==