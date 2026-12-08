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
import { captchaErrorCodes, CaptchaService, supportedCaptchaProviders } from "../../../../../core/CaptchaService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin',
        'captcha'
    ],
    requireCredential: true,
    requireAdmin: true,
    // 実態はmetaの更新であるため
    kind: 'write:admin:meta',
    errors: {
        invalidProvider: {
            message: 'Invalid provider.',
            code: 'INVALID_PROVIDER',
            id: '14bf7ae1-80cc-4363-acb2-4fd61d086af0',
            httpStatusCode: 400
        },
        invalidParameters: {
            message: 'Invalid parameters.',
            code: 'INVALID_PARAMETERS',
            id: '26654194-410e-44e2-b42e-460ff6f92476',
            httpStatusCode: 400
        },
        noResponseProvided: {
            message: 'No response provided.',
            code: 'NO_RESPONSE_PROVIDED',
            id: '40acbba8-0937-41fb-bb3f-474514d40afe',
            httpStatusCode: 400
        },
        requestFailed: {
            message: 'Request failed.',
            code: 'REQUEST_FAILED',
            id: '0f4fe2f1-2c15-4d6e-b714-efbfcde231cd',
            httpStatusCode: 500
        },
        verificationFailed: {
            message: 'Verification failed.',
            code: 'VERIFICATION_FAILED',
            id: 'c41c067f-24f3-4150-84b2-b5a3ae8c2214',
            httpStatusCode: 400
        },
        unknown: {
            message: 'unknown',
            code: 'UNKNOWN',
            id: 'f868d509-e257-42a9-99c1-42614b031a97',
            httpStatusCode: 500
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        provider: {
            type: 'string',
            enum: supportedCaptchaProviders
        },
        captchaResult: {
            type: 'string',
            nullable: true
        },
        sitekey: {
            type: 'string',
            nullable: true
        },
        secret: {
            type: 'string',
            nullable: true
        },
        instanceUrl: {
            type: 'string',
            nullable: true
        }
    },
    required: [
        'provider'
    ]
};
export default class _class extends Endpoint {
    captchaService;
    constructor(captchaService){
        super(meta, paramDef, async (ps)=>{
            const result = await this.captchaService.save(ps.provider, {
                sitekey: ps.sitekey,
                secret: ps.secret,
                instanceUrl: ps.instanceUrl,
                captchaResult: ps.captchaResult
            });
            if (!result.success) {
                switch(result.error.code){
                    case captchaErrorCodes.invalidProvider:
                        throw new ApiError({
                            ...meta.errors.invalidProvider,
                            message: result.error.message
                        });
                    case captchaErrorCodes.invalidParameters:
                        throw new ApiError({
                            ...meta.errors.invalidParameters,
                            message: result.error.message
                        });
                    case captchaErrorCodes.noResponseProvided:
                        throw new ApiError({
                            ...meta.errors.noResponseProvided,
                            message: result.error.message
                        });
                    case captchaErrorCodes.requestFailed:
                        throw new ApiError({
                            ...meta.errors.requestFailed,
                            message: result.error.message
                        });
                    case captchaErrorCodes.verificationFailed:
                        throw new ApiError({
                            ...meta.errors.verificationFailed,
                            message: result.error.message
                        });
                    default:
                        throw new ApiError(meta.errors.unknown);
                }
            }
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9jYXB0Y2hhL3NhdmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IGNhcHRjaGFFcnJvckNvZGVzLCBDYXB0Y2hhU2VydmljZSwgc3VwcG9ydGVkQ2FwdGNoYVByb3ZpZGVycyB9IGZyb20gJ0AvY29yZS9DYXB0Y2hhU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJ0Avc2VydmVyL2FwaS9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJywgJ2NhcHRjaGEnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZUFkbWluOiB0cnVlLFxuXG5cdC8vIOWun+aFi+OBr21ldGHjga7mm7TmlrDjgafjgYLjgovjgZ/jgoFcblx0a2luZDogJ3dyaXRlOmFkbWluOm1ldGEnLFxuXG5cdGVycm9yczoge1xuXHRcdGludmFsaWRQcm92aWRlcjoge1xuXHRcdFx0bWVzc2FnZTogJ0ludmFsaWQgcHJvdmlkZXIuJyxcblx0XHRcdGNvZGU6ICdJTlZBTElEX1BST1ZJREVSJyxcblx0XHRcdGlkOiAnMTRiZjdhZTEtODBjYy00MzYzLWFjYjItNGZkNjFkMDg2YWYwJyxcblx0XHRcdGh0dHBTdGF0dXNDb2RlOiA0MDAsXG5cdFx0fSxcblx0XHRpbnZhbGlkUGFyYW1ldGVyczoge1xuXHRcdFx0bWVzc2FnZTogJ0ludmFsaWQgcGFyYW1ldGVycy4nLFxuXHRcdFx0Y29kZTogJ0lOVkFMSURfUEFSQU1FVEVSUycsXG5cdFx0XHRpZDogJzI2NjU0MTk0LTQxMGUtNDRlMi1iNDJlLTQ2MGZmNmY5MjQ3NicsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNDAwLFxuXHRcdH0sXG5cdFx0bm9SZXNwb25zZVByb3ZpZGVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gcmVzcG9uc2UgcHJvdmlkZWQuJyxcblx0XHRcdGNvZGU6ICdOT19SRVNQT05TRV9QUk9WSURFRCcsXG5cdFx0XHRpZDogJzQwYWNiYmE4LTA5MzctNDFmYi1iYjNmLTQ3NDUxNGQ0MGFmZScsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNDAwLFxuXHRcdH0sXG5cdFx0cmVxdWVzdEZhaWxlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1JlcXVlc3QgZmFpbGVkLicsXG5cdFx0XHRjb2RlOiAnUkVRVUVTVF9GQUlMRUQnLFxuXHRcdFx0aWQ6ICcwZjRmZTJmMS0yYzE1LTRkNmUtYjcxNC1lZmJmY2RlMjMxY2QnLFxuXHRcdFx0aHR0cFN0YXR1c0NvZGU6IDUwMCxcblx0XHR9LFxuXHRcdHZlcmlmaWNhdGlvbkZhaWxlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1ZlcmlmaWNhdGlvbiBmYWlsZWQuJyxcblx0XHRcdGNvZGU6ICdWRVJJRklDQVRJT05fRkFJTEVEJyxcblx0XHRcdGlkOiAnYzQxYzA2N2YtMjRmMy00MTUwLTg0YjItYjVhM2FlOGMyMjE0Jyxcblx0XHRcdGh0dHBTdGF0dXNDb2RlOiA0MDAsXG5cdFx0fSxcblx0XHR1bmtub3duOiB7XG5cdFx0XHRtZXNzYWdlOiAndW5rbm93bicsXG5cdFx0XHRjb2RlOiAnVU5LTk9XTicsXG5cdFx0XHRpZDogJ2Y4NjhkNTA5LWUyNTctNDJhOS05OWMxLTQyNjE0YjAzMWE5NycsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNTAwLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cHJvdmlkZXI6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0ZW51bTogc3VwcG9ydGVkQ2FwdGNoYVByb3ZpZGVycyxcblx0XHR9LFxuXHRcdGNhcHRjaGFSZXN1bHQ6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHNpdGVrZXk6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHRcdHNlY3JldDoge1xuXHRcdFx0dHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLFxuXHRcdH0sXG5cdFx0aW5zdGFuY2VVcmw6IHtcblx0XHRcdHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydwcm92aWRlciddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgY2FwdGNoYVNlcnZpY2U6IENhcHRjaGFTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzKSA9PiB7XG5cdFx0XHRjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLmNhcHRjaGFTZXJ2aWNlLnNhdmUocHMucHJvdmlkZXIsIHtcblx0XHRcdFx0c2l0ZWtleTogcHMuc2l0ZWtleSxcblx0XHRcdFx0c2VjcmV0OiBwcy5zZWNyZXQsXG5cdFx0XHRcdGluc3RhbmNlVXJsOiBwcy5pbnN0YW5jZVVybCxcblx0XHRcdFx0Y2FwdGNoYVJlc3VsdDogcHMuY2FwdGNoYVJlc3VsdCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoIXJlc3VsdC5zdWNjZXNzKSB7XG5cdFx0XHRcdHN3aXRjaCAocmVzdWx0LmVycm9yLmNvZGUpIHtcblx0XHRcdFx0XHRjYXNlIGNhcHRjaGFFcnJvckNvZGVzLmludmFsaWRQcm92aWRlcjpcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcih7XG5cdFx0XHRcdFx0XHRcdC4uLm1ldGEuZXJyb3JzLmludmFsaWRQcm92aWRlcixcblx0XHRcdFx0XHRcdFx0bWVzc2FnZTogcmVzdWx0LmVycm9yLm1lc3NhZ2UsXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHRjYXNlIGNhcHRjaGFFcnJvckNvZGVzLmludmFsaWRQYXJhbWV0ZXJzOlxuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKHtcblx0XHRcdFx0XHRcdFx0Li4ubWV0YS5lcnJvcnMuaW52YWxpZFBhcmFtZXRlcnMsXG5cdFx0XHRcdFx0XHRcdG1lc3NhZ2U6IHJlc3VsdC5lcnJvci5tZXNzYWdlLFxuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0Y2FzZSBjYXB0Y2hhRXJyb3JDb2Rlcy5ub1Jlc3BvbnNlUHJvdmlkZWQ6XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3Ioe1xuXHRcdFx0XHRcdFx0XHQuLi5tZXRhLmVycm9ycy5ub1Jlc3BvbnNlUHJvdmlkZWQsXG5cdFx0XHRcdFx0XHRcdG1lc3NhZ2U6IHJlc3VsdC5lcnJvci5tZXNzYWdlLFxuXHRcdFx0XHRcdFx0fSk7XG5cdFx0XHRcdFx0Y2FzZSBjYXB0Y2hhRXJyb3JDb2Rlcy5yZXF1ZXN0RmFpbGVkOlxuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKHtcblx0XHRcdFx0XHRcdFx0Li4ubWV0YS5lcnJvcnMucmVxdWVzdEZhaWxlZCxcblx0XHRcdFx0XHRcdFx0bWVzc2FnZTogcmVzdWx0LmVycm9yLm1lc3NhZ2UsXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHRjYXNlIGNhcHRjaGFFcnJvckNvZGVzLnZlcmlmaWNhdGlvbkZhaWxlZDpcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcih7XG5cdFx0XHRcdFx0XHRcdC4uLm1ldGEuZXJyb3JzLnZlcmlmaWNhdGlvbkZhaWxlZCxcblx0XHRcdFx0XHRcdFx0bWVzc2FnZTogcmVzdWx0LmVycm9yLm1lc3NhZ2UsXG5cdFx0XHRcdFx0XHR9KTtcblx0XHRcdFx0XHRkZWZhdWx0OlxuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnVua25vd24pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJjYXB0Y2hhRXJyb3JDb2RlcyIsIkNhcHRjaGFTZXJ2aWNlIiwic3VwcG9ydGVkQ2FwdGNoYVByb3ZpZGVycyIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVBZG1pbiIsImtpbmQiLCJlcnJvcnMiLCJpbnZhbGlkUHJvdmlkZXIiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiaHR0cFN0YXR1c0NvZGUiLCJpbnZhbGlkUGFyYW1ldGVycyIsIm5vUmVzcG9uc2VQcm92aWRlZCIsInJlcXVlc3RGYWlsZWQiLCJ2ZXJpZmljYXRpb25GYWlsZWQiLCJ1bmtub3duIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInByb3ZpZGVyIiwiZW51bSIsImNhcHRjaGFSZXN1bHQiLCJudWxsYWJsZSIsInNpdGVrZXkiLCJzZWNyZXQiLCJpbnN0YW5jZVVybCIsInJlcXVpcmVkIiwiY2FwdGNoYVNlcnZpY2UiLCJwcyIsInJlc3VsdCIsInNhdmUiLCJzdWNjZXNzIiwiZXJyb3IiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsRUFBRUMsY0FBYyxFQUFFQyx5QkFBeUIsUUFBUSx3Q0FBMkI7QUFDeEcsU0FBU0MsUUFBUSxRQUFRLG9CQUF3QjtBQUVqRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVU7SUFFMUJDLG1CQUFtQjtJQUNuQkMsY0FBYztJQUVkLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGlCQUFpQjtZQUNoQkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7WUFDSkMsZ0JBQWdCO1FBQ2pCO1FBQ0FDLG1CQUFtQjtZQUNsQkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7WUFDSkMsZ0JBQWdCO1FBQ2pCO1FBQ0FFLG9CQUFvQjtZQUNuQkwsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7WUFDSkMsZ0JBQWdCO1FBQ2pCO1FBQ0FHLGVBQWU7WUFDZE4sU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7WUFDSkMsZ0JBQWdCO1FBQ2pCO1FBQ0FJLG9CQUFvQjtZQUNuQlAsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7WUFDSkMsZ0JBQWdCO1FBQ2pCO1FBQ0FLLFNBQVM7WUFDUlIsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7WUFDSkMsZ0JBQWdCO1FBQ2pCO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNTSxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsVUFBVTtZQUNURixNQUFNO1lBQ05HLE1BQU10QjtRQUNQO1FBQ0F1QixlQUFlO1lBQ2RKLE1BQU07WUFBVUssVUFBVTtRQUMzQjtRQUNBQyxTQUFTO1lBQ1JOLE1BQU07WUFBVUssVUFBVTtRQUMzQjtRQUNBRSxRQUFRO1lBQ1BQLE1BQU07WUFBVUssVUFBVTtRQUMzQjtRQUNBRyxhQUFhO1lBQ1pSLE1BQU07WUFBVUssVUFBVTtRQUMzQjtJQUNEO0lBQ0FJLFVBQVU7UUFBQztLQUFXO0FBQ3ZCLEVBQVc7QUFHWCxlQUFlLHFCQUFjL0I7O0lBQzVCLFlBQ0MsQUFBUWdDLGNBQThCLENBQ3JDO1FBQ0QsS0FBSyxDQUFDM0IsTUFBTWdCLFVBQVUsT0FBT1k7WUFDNUIsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ0YsY0FBYyxDQUFDRyxJQUFJLENBQUNGLEdBQUdULFFBQVEsRUFBRTtnQkFDMURJLFNBQVNLLEdBQUdMLE9BQU87Z0JBQ25CQyxRQUFRSSxHQUFHSixNQUFNO2dCQUNqQkMsYUFBYUcsR0FBR0gsV0FBVztnQkFDM0JKLGVBQWVPLEdBQUdQLGFBQWE7WUFDaEM7WUFFQSxJQUFJLENBQUNRLE9BQU9FLE9BQU8sRUFBRTtnQkFDcEIsT0FBUUYsT0FBT0csS0FBSyxDQUFDeEIsSUFBSTtvQkFDeEIsS0FBS1osa0JBQWtCVSxlQUFlO3dCQUNyQyxNQUFNLElBQUlQLFNBQVM7NEJBQ2xCLEdBQUdDLEtBQUtLLE1BQU0sQ0FBQ0MsZUFBZTs0QkFDOUJDLFNBQVNzQixPQUFPRyxLQUFLLENBQUN6QixPQUFPO3dCQUM5QjtvQkFDRCxLQUFLWCxrQkFBa0JlLGlCQUFpQjt3QkFDdkMsTUFBTSxJQUFJWixTQUFTOzRCQUNsQixHQUFHQyxLQUFLSyxNQUFNLENBQUNNLGlCQUFpQjs0QkFDaENKLFNBQVNzQixPQUFPRyxLQUFLLENBQUN6QixPQUFPO3dCQUM5QjtvQkFDRCxLQUFLWCxrQkFBa0JnQixrQkFBa0I7d0JBQ3hDLE1BQU0sSUFBSWIsU0FBUzs0QkFDbEIsR0FBR0MsS0FBS0ssTUFBTSxDQUFDTyxrQkFBa0I7NEJBQ2pDTCxTQUFTc0IsT0FBT0csS0FBSyxDQUFDekIsT0FBTzt3QkFDOUI7b0JBQ0QsS0FBS1gsa0JBQWtCaUIsYUFBYTt3QkFDbkMsTUFBTSxJQUFJZCxTQUFTOzRCQUNsQixHQUFHQyxLQUFLSyxNQUFNLENBQUNRLGFBQWE7NEJBQzVCTixTQUFTc0IsT0FBT0csS0FBSyxDQUFDekIsT0FBTzt3QkFDOUI7b0JBQ0QsS0FBS1gsa0JBQWtCa0Isa0JBQWtCO3dCQUN4QyxNQUFNLElBQUlmLFNBQVM7NEJBQ2xCLEdBQUdDLEtBQUtLLE1BQU0sQ0FBQ1Msa0JBQWtCOzRCQUNqQ1AsU0FBU3NCLE9BQU9HLEtBQUssQ0FBQ3pCLE9BQU87d0JBQzlCO29CQUNEO3dCQUNDLE1BQU0sSUFBSVIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDVSxPQUFPO2dCQUN4QztZQUNEO1FBQ0QsU0F6Q1FZLGlCQUFBQTtJQTBDVDtBQUNEIn0=