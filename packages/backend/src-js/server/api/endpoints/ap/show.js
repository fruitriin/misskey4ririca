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
import { Endpoint } from "../../endpoint-base.js";
import { isActor, isPost, getApId } from "../../../../core/activitypub/type.js";
import { ApResolverService } from "../../../../core/activitypub/ApResolverService.js";
import { ApDbResolverService } from "../../../../core/activitypub/ApDbResolverService.js";
import { ApPersonService } from "../../../../core/activitypub/models/ApPersonService.js";
import { ApNoteService } from "../../../../core/activitypub/models/ApNoteService.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { NoteEntityService } from "../../../../core/entities/NoteEntityService.js";
import { UtilityService } from "../../../../core/UtilityService.js";
import { bindThis } from "../../../../decorators.js";
import { IdentifiableError } from "../../../../misc/identifiable-error.js";
import { FetchAllowSoftFailMask } from "../../../../core/activitypub/misc/check-against-url.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'federation'
    ],
    requireCredential: true,
    kind: 'read:account',
    limit: {
        duration: ms('1hour'),
        max: 30
    },
    errors: {
        federationNotAllowed: {
            message: 'Federation for this host is not allowed.',
            code: 'FEDERATION_NOT_ALLOWED',
            id: '974b799e-1a29-4889-b706-18d4dd93e266'
        },
        uriInvalid: {
            message: 'URI is invalid.',
            code: 'URI_INVALID',
            id: '1a5eab56-e47b-48c2-8d5e-217b897d70db'
        },
        requestFailed: {
            message: 'Request failed.',
            code: 'REQUEST_FAILED',
            id: '81b539cf-4f57-4b29-bc98-032c33c0792e'
        },
        responseInvalid: {
            message: 'Response from remote server is invalid.',
            code: 'RESPONSE_INVALID',
            id: '70193c39-54f3-4813-82f0-70a680f7495b'
        },
        noSuchObject: {
            message: 'No such object.',
            code: 'NO_SUCH_OBJECT',
            id: 'dc94d745-1262-4e63-a17d-fecaa57efc82'
        }
    },
    res: {
        optional: false,
        nullable: false,
        oneOf: [
            {
                type: 'object',
                properties: {
                    type: {
                        type: 'string',
                        optional: false,
                        nullable: false,
                        enum: [
                            'User'
                        ]
                    },
                    object: {
                        type: 'object',
                        optional: false,
                        nullable: false,
                        ref: 'UserDetailedNotMe'
                    }
                }
            },
            {
                type: 'object',
                properties: {
                    type: {
                        type: 'string',
                        optional: false,
                        nullable: false,
                        enum: [
                            'Note'
                        ]
                    },
                    object: {
                        type: 'object',
                        optional: false,
                        nullable: false,
                        ref: 'Note'
                    }
                }
            }
        ]
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        uri: {
            type: 'string'
        }
    },
    required: [
        'uri'
    ]
};
export default class _class extends Endpoint {
    utilityService;
    userEntityService;
    noteEntityService;
    apResolverService;
    apDbResolverService;
    apPersonService;
    apNoteService;
    constructor(utilityService, userEntityService, noteEntityService, apResolverService, apDbResolverService, apPersonService, apNoteService){
        super(meta, paramDef, async (ps, me)=>{
            const object = await this.fetchAny(ps.uri, me);
            if (object) {
                return object;
            } else {
                throw new ApiError(meta.errors.noSuchObject);
            }
        }), this.utilityService = utilityService, this.userEntityService = userEntityService, this.noteEntityService = noteEntityService, this.apResolverService = apResolverService, this.apDbResolverService = apDbResolverService, this.apPersonService = apPersonService, this.apNoteService = apNoteService;
    }
    /***
	 * URIからUserかNoteを解決する
	 */ async fetchAny(uri, me) {
        if (!this.utilityService.isFederationAllowedUri(uri)) {
            throw new ApiError(meta.errors.federationNotAllowed);
        }
        let local = await this.mergePack(me, ...await Promise.all([
            this.apDbResolverService.getUserFromApId(uri),
            this.apDbResolverService.getNoteFromApId(uri)
        ]));
        if (local != null) return local;
        const host = this.utilityService.extractDbHost(uri);
        // local object, not found in db? fail
        if (this.utilityService.isSelfHost(host)) return null;
        // リモートから一旦オブジェクトフェッチ
        const resolver = await this.apResolverService.createResolver();
        // allow ap/show exclusively to lookup URLs that are cross-origin or non-canonical (like https://alice.example.com/@bob@bob.example.com -> https://bob.example.com/@bob)
        const object = await resolver.resolve(uri, FetchAllowSoftFailMask.CrossOrigin | FetchAllowSoftFailMask.NonCanonicalId).catch((err)=>{
            if (err instanceof IdentifiableError) {
                switch(err.id){
                    // resolve
                    case 'b94fd5b1-0e3b-4678-9df2-dad4cd515ab2':
                        throw new ApiError(meta.errors.uriInvalid);
                    case '0dc86cf6-7cd6-4e56-b1e6-5903d62d7ea5':
                    case 'd592da9f-822f-4d91-83d7-4ceefabcf3d2':
                        throw new ApiError(meta.errors.requestFailed);
                    case '09d79f9e-64f1-4316-9cfa-e75c4d091574':
                        throw new ApiError(meta.errors.federationNotAllowed);
                    case '72180409-793c-4973-868e-5a118eb5519b':
                        throw new ApiError(meta.errors.responseInvalid);
                    // resolveLocal
                    case '02b40cd0-fa92-4b0c-acc9-fb2ada952ab8':
                        throw new ApiError(meta.errors.uriInvalid);
                    case 'a9d946e5-d276-47f8-95fb-f04230289bb0':
                    case '06ae3170-1796-4d93-a697-2611ea6d83b6':
                        throw new ApiError(meta.errors.noSuchObject);
                    case '7a5d2fc0-94bc-4db6-b8b8-1bf24a2e23d0':
                        throw new ApiError(meta.errors.responseInvalid);
                }
            }
            throw new ApiError(meta.errors.requestFailed);
        });
        if (object.id == null) {
            throw new ApiError(meta.errors.responseInvalid);
        }
        // /@user のような正規id以外で取得できるURIが指定されていた場合、ここで初めて正規URIが確定する
        // これはDBに存在する可能性があるため再度DB検索
        if (uri !== object.id) {
            local = await this.mergePack(me, ...await Promise.all([
                this.apDbResolverService.getUserFromApId(object.id),
                this.apDbResolverService.getNoteFromApId(object.id)
            ]));
            if (local != null) return local;
        }
        // 同一ユーザーの情報を再度処理するので、使用済みのresolverを再利用してはいけない
        return await this.mergePack(me, isActor(object) ? await this.apPersonService.createPerson(getApId(object)) : null, isPost(object) ? await this.apNoteService.createNote(getApId(object), undefined, undefined, true) : null);
    }
    async mergePack(me, user, note) {
        if (user != null) {
            return {
                type: 'User',
                object: await this.userEntityService.pack(user, me, {
                    schema: 'UserDetailedNotMe'
                })
            };
        } else if (note != null) {
            try {
                const object = await this.noteEntityService.pack(note, me, {
                    detail: true
                });
                return {
                    type: 'Note',
                    object
                };
            } catch (_) {
                return null;
            }
        }
        return null;
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], _class.prototype, "fetchAny", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], _class.prototype, "mergePack", null);
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof NoteEntityService === "undefined" ? Object : NoteEntityService,
        typeof ApResolverService === "undefined" ? Object : ApResolverService,
        typeof ApDbResolverService === "undefined" ? Object : ApDbResolverService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService,
        typeof ApNoteService === "undefined" ? Object : ApNoteService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hcC9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZSB9IGZyb20gJ0AvbW9kZWxzL05vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUxvY2FsVXNlciwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgeyBpc0FjdG9yLCBpc1Bvc3QsIGdldEFwSWQgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvdHlwZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFNjaGVtYVR5cGUgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHsgQXBSZXNvbHZlclNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvQXBSZXNvbHZlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBEYlJlc29sdmVyU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcERiUmVzb2x2ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUGVyc29uU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9tb2RlbHMvQXBQZXJzb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwTm90ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvbW9kZWxzL0FwTm90ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvTm90ZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgVXRpbGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXRpbGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgSWRlbnRpZmlhYmxlRXJyb3IgfSBmcm9tICdAL21pc2MvaWRlbnRpZmlhYmxlLWVycm9yLmpzJztcbmltcG9ydCB7IEZldGNoQWxsb3dTb2Z0RmFpbE1hc2sgfSBmcm9tICdAL2NvcmUvYWN0aXZpdHlwdWIvbWlzYy9jaGVjay1hZ2FpbnN0LXVybC5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZmVkZXJhdGlvbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDMwLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdGZlZGVyYXRpb25Ob3RBbGxvd2VkOiB7XG5cdFx0XHRtZXNzYWdlOiAnRmVkZXJhdGlvbiBmb3IgdGhpcyBob3N0IGlzIG5vdCBhbGxvd2VkLicsXG5cdFx0XHRjb2RlOiAnRkVERVJBVElPTl9OT1RfQUxMT1dFRCcsXG5cdFx0XHRpZDogJzk3NGI3OTllLTFhMjktNDg4OS1iNzA2LTE4ZDRkZDkzZTI2NicsXG5cdFx0fSxcblx0XHR1cmlJbnZhbGlkOiB7XG5cdFx0XHRtZXNzYWdlOiAnVVJJIGlzIGludmFsaWQuJyxcblx0XHRcdGNvZGU6ICdVUklfSU5WQUxJRCcsXG5cdFx0XHRpZDogJzFhNWVhYjU2LWU0N2ItNDhjMi04ZDVlLTIxN2I4OTdkNzBkYicsXG5cdFx0fSxcblx0XHRyZXF1ZXN0RmFpbGVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnUmVxdWVzdCBmYWlsZWQuJyxcblx0XHRcdGNvZGU6ICdSRVFVRVNUX0ZBSUxFRCcsXG5cdFx0XHRpZDogJzgxYjUzOWNmLTRmNTctNGIyOS1iYzk4LTAzMmMzM2MwNzkyZScsXG5cdFx0fSxcblx0XHRyZXNwb25zZUludmFsaWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdSZXNwb25zZSBmcm9tIHJlbW90ZSBzZXJ2ZXIgaXMgaW52YWxpZC4nLFxuXHRcdFx0Y29kZTogJ1JFU1BPTlNFX0lOVkFMSUQnLFxuXHRcdFx0aWQ6ICc3MDE5M2MzOS01NGYzLTQ4MTMtODJmMC03MGE2ODBmNzQ5NWInLFxuXHRcdH0sXG5cdFx0bm9TdWNoT2JqZWN0OiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBvYmplY3QuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX09CSkVDVCcsXG5cdFx0XHRpZDogJ2RjOTRkNzQ1LTEyNjItNGU2My1hMTdkLWZlY2FhNTdlZmM4MicsXG5cdFx0fSxcblx0fSxcblxuXHRyZXM6IHtcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRvbmVPZjogW1xuXHRcdFx0e1xuXHRcdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdFx0cHJvcGVydGllczoge1xuXHRcdFx0XHRcdHR5cGU6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRlbnVtOiBbJ1VzZXInXSxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHRcdG9iamVjdDoge1xuXHRcdFx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdFx0XHRcdHJlZjogJ1VzZXJEZXRhaWxlZE5vdE1lJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRcdHtcblx0XHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0XHR0eXBlOiB7XG5cdFx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdFx0ZW51bTogWydOb3RlJ10sXG5cdFx0XHRcdFx0fSxcblx0XHRcdFx0XHRvYmplY3Q6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0XHRyZWY6ICdOb3RlJyxcblx0XHRcdFx0XHR9LFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHRdLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVyaTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1cmknXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVFbnRpdHlTZXJ2aWNlOiBOb3RlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGFwUmVzb2x2ZXJTZXJ2aWNlOiBBcFJlc29sdmVyU2VydmljZSxcblx0XHRwcml2YXRlIGFwRGJSZXNvbHZlclNlcnZpY2U6IEFwRGJSZXNvbHZlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcFBlcnNvblNlcnZpY2U6IEFwUGVyc29uU2VydmljZSxcblx0XHRwcml2YXRlIGFwTm90ZVNlcnZpY2U6IEFwTm90ZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBvYmplY3QgPSBhd2FpdCB0aGlzLmZldGNoQW55KHBzLnVyaSwgbWUpO1xuXHRcdFx0aWYgKG9iamVjdCkge1xuXHRcdFx0XHRyZXR1cm4gb2JqZWN0O1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE9iamVjdCk7XG5cdFx0XHR9XG5cdFx0fSk7XG5cdH1cblxuXHQvKioqXG5cdCAqIFVSSeOBi+OCiVVzZXLjgYtOb3Rl44KS6Kej5rG644GZ44KLXG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBhc3luYyBmZXRjaEFueSh1cmk6IHN0cmluZywgbWU6IE1pTG9jYWxVc2VyIHwgbnVsbCB8IHVuZGVmaW5lZCk6IFByb21pc2U8U2NoZW1hVHlwZTx0eXBlb2YgbWV0YVsncmVzJ10+IHwgbnVsbD4ge1xuXHRcdGlmICghdGhpcy51dGlsaXR5U2VydmljZS5pc0ZlZGVyYXRpb25BbGxvd2VkVXJpKHVyaSkpIHtcblx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5mZWRlcmF0aW9uTm90QWxsb3dlZCk7XG5cdFx0fVxuXG5cdFx0bGV0IGxvY2FsID0gYXdhaXQgdGhpcy5tZXJnZVBhY2sobWUsIC4uLmF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdHRoaXMuYXBEYlJlc29sdmVyU2VydmljZS5nZXRVc2VyRnJvbUFwSWQodXJpKSxcblx0XHRcdHRoaXMuYXBEYlJlc29sdmVyU2VydmljZS5nZXROb3RlRnJvbUFwSWQodXJpKSxcblx0XHRdKSk7XG5cdFx0aWYgKGxvY2FsICE9IG51bGwpIHJldHVybiBsb2NhbDtcblxuXHRcdGNvbnN0IGhvc3QgPSB0aGlzLnV0aWxpdHlTZXJ2aWNlLmV4dHJhY3REYkhvc3QodXJpKTtcblxuXHRcdC8vIGxvY2FsIG9iamVjdCwgbm90IGZvdW5kIGluIGRiPyBmYWlsXG5cdFx0aWYgKHRoaXMudXRpbGl0eVNlcnZpY2UuaXNTZWxmSG9zdChob3N0KSkgcmV0dXJuIG51bGw7XG5cblx0XHQvLyDjg6rjg6Ljg7zjg4jjgYvjgonkuIDml6bjgqrjg5bjgrjjgqfjgq/jg4jjg5Xjgqfjg4Pjg4Fcblx0XHRjb25zdCByZXNvbHZlciA9IGF3YWl0IHRoaXMuYXBSZXNvbHZlclNlcnZpY2UuY3JlYXRlUmVzb2x2ZXIoKTtcblx0XHQvLyBhbGxvdyBhcC9zaG93IGV4Y2x1c2l2ZWx5IHRvIGxvb2t1cCBVUkxzIHRoYXQgYXJlIGNyb3NzLW9yaWdpbiBvciBub24tY2Fub25pY2FsIChsaWtlIGh0dHBzOi8vYWxpY2UuZXhhbXBsZS5jb20vQGJvYkBib2IuZXhhbXBsZS5jb20gLT4gaHR0cHM6Ly9ib2IuZXhhbXBsZS5jb20vQGJvYilcblx0XHRjb25zdCBvYmplY3QgPSBhd2FpdCByZXNvbHZlci5yZXNvbHZlKHVyaSwgRmV0Y2hBbGxvd1NvZnRGYWlsTWFzay5Dcm9zc09yaWdpbiB8IEZldGNoQWxsb3dTb2Z0RmFpbE1hc2suTm9uQ2Fub25pY2FsSWQpLmNhdGNoKChlcnIpID0+IHtcblx0XHRcdGlmIChlcnIgaW5zdGFuY2VvZiBJZGVudGlmaWFibGVFcnJvcikge1xuXHRcdFx0XHRzd2l0Y2ggKGVyci5pZCkge1xuXHRcdFx0XHRcdC8vIHJlc29sdmVcblx0XHRcdFx0XHRjYXNlICdiOTRmZDViMS0wZTNiLTQ2NzgtOWRmMi1kYWQ0Y2Q1MTVhYjInOlxuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnVyaUludmFsaWQpO1xuXHRcdFx0XHRcdGNhc2UgJzBkYzg2Y2Y2LTdjZDYtNGU1Ni1iMWU2LTU5MDNkNjJkN2VhNSc6XG5cdFx0XHRcdFx0Y2FzZSAnZDU5MmRhOWYtODIyZi00ZDkxLTgzZDctNGNlZWZhYmNmM2QyJzpcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5yZXF1ZXN0RmFpbGVkKTtcblx0XHRcdFx0XHRjYXNlICcwOWQ3OWY5ZS02NGYxLTQzMTYtOWNmYS1lNzVjNGQwOTE1NzQnOlxuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmZlZGVyYXRpb25Ob3RBbGxvd2VkKTtcblx0XHRcdFx0XHRjYXNlICc3MjE4MDQwOS03OTNjLTQ5NzMtODY4ZS01YTExOGViNTUxOWInOlxuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnJlc3BvbnNlSW52YWxpZCk7XG5cblx0XHRcdFx0XHQvLyByZXNvbHZlTG9jYWxcblx0XHRcdFx0XHRjYXNlICcwMmI0MGNkMC1mYTkyLTRiMGMtYWNjOS1mYjJhZGE5NTJhYjgnOlxuXHRcdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnVyaUludmFsaWQpO1xuXHRcdFx0XHRcdGNhc2UgJ2E5ZDk0NmU1LWQyNzYtNDdmOC05NWZiLWYwNDIzMDI4OWJiMCc6XG5cdFx0XHRcdFx0Y2FzZSAnMDZhZTMxNzAtMTc5Ni00ZDkzLWE2OTctMjYxMWVhNmQ4M2I2Jzpcblx0XHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hPYmplY3QpO1xuXHRcdFx0XHRcdGNhc2UgJzdhNWQyZmMwLTk0YmMtNGRiNi1iOGI4LTFiZjI0YTJlMjNkMCc6XG5cdFx0XHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMucmVzcG9uc2VJbnZhbGlkKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMucmVxdWVzdEZhaWxlZCk7XG5cdFx0fSk7XG5cblx0XHRpZiAob2JqZWN0LmlkID09IG51bGwpIHtcblx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5yZXNwb25zZUludmFsaWQpO1xuXHRcdH1cblxuXHRcdC8vIC9AdXNlciDjga7jgojjgYbjgarmraPopo9pZOS7peWkluOBp+WPluW+l+OBp+OBjeOCi1VSSeOBjOaMh+WumuOBleOCjOOBpuOBhOOBn+WgtOWQiOOAgeOBk+OBk+OBp+WIneOCgeOBpuato+imj1VSSeOBjOeiuuWumuOBmeOCi1xuXHRcdC8vIOOBk+OCjOOBr0RC44Gr5a2Y5Zyo44GZ44KL5Y+v6IO95oCn44GM44GC44KL44Gf44KB5YaN5bqmRELmpJzntKJcblx0XHRpZiAodXJpICE9PSBvYmplY3QuaWQpIHtcblx0XHRcdGxvY2FsID0gYXdhaXQgdGhpcy5tZXJnZVBhY2sobWUsIC4uLmF3YWl0IFByb21pc2UuYWxsKFtcblx0XHRcdFx0dGhpcy5hcERiUmVzb2x2ZXJTZXJ2aWNlLmdldFVzZXJGcm9tQXBJZChvYmplY3QuaWQpLFxuXHRcdFx0XHR0aGlzLmFwRGJSZXNvbHZlclNlcnZpY2UuZ2V0Tm90ZUZyb21BcElkKG9iamVjdC5pZCksXG5cdFx0XHRdKSk7XG5cdFx0XHRpZiAobG9jYWwgIT0gbnVsbCkgcmV0dXJuIGxvY2FsO1xuXHRcdH1cblxuXHRcdC8vIOWQjOS4gOODpuODvOOCtuODvOOBruaDheWgseOCkuWGjeW6puWHpueQhuOBmeOCi+OBruOBp+OAgeS9v+eUqOa4iOOBv+OBrnJlc29sdmVy44KS5YaN5Yip55So44GX44Gm44Gv44GE44GR44Gq44GEXG5cdFx0cmV0dXJuIGF3YWl0IHRoaXMubWVyZ2VQYWNrKFxuXHRcdFx0bWUsXG5cdFx0XHRpc0FjdG9yKG9iamVjdCkgPyBhd2FpdCB0aGlzLmFwUGVyc29uU2VydmljZS5jcmVhdGVQZXJzb24oZ2V0QXBJZChvYmplY3QpKSA6IG51bGwsXG5cdFx0XHRpc1Bvc3Qob2JqZWN0KSA/IGF3YWl0IHRoaXMuYXBOb3RlU2VydmljZS5jcmVhdGVOb3RlKGdldEFwSWQob2JqZWN0KSwgdW5kZWZpbmVkLCB1bmRlZmluZWQsIHRydWUpIDogbnVsbCxcblx0XHQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHByaXZhdGUgYXN5bmMgbWVyZ2VQYWNrKG1lOiBNaUxvY2FsVXNlciB8IG51bGwgfCB1bmRlZmluZWQsIHVzZXI6IE1pVXNlciB8IG51bGwgfCB1bmRlZmluZWQsIG5vdGU6IE1pTm90ZSB8IG51bGwgfCB1bmRlZmluZWQpOiBQcm9taXNlPFNjaGVtYVR5cGU8dHlwZW9mIG1ldGEucmVzPiB8IG51bGw+IHtcblx0XHRpZiAodXNlciAhPSBudWxsKSB7XG5cdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHR0eXBlOiAnVXNlcicsXG5cdFx0XHRcdG9iamVjdDogYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKHVzZXIsIG1lLCB7IHNjaGVtYTogJ1VzZXJEZXRhaWxlZE5vdE1lJyB9KSxcblx0XHRcdH07XG5cdFx0fSBlbHNlIGlmIChub3RlICE9IG51bGwpIHtcblx0XHRcdHRyeSB7XG5cdFx0XHRcdGNvbnN0IG9iamVjdCA9IGF3YWl0IHRoaXMubm90ZUVudGl0eVNlcnZpY2UucGFjayhub3RlLCBtZSwgeyBkZXRhaWw6IHRydWUgfSk7XG5cblx0XHRcdFx0cmV0dXJuIHtcblx0XHRcdFx0XHR0eXBlOiAnTm90ZScsXG5cdFx0XHRcdFx0b2JqZWN0LFxuXHRcdFx0XHR9O1xuXHRcdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0XHRyZXR1cm4gbnVsbDtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gbnVsbDtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiaXNBY3RvciIsImlzUG9zdCIsImdldEFwSWQiLCJBcFJlc29sdmVyU2VydmljZSIsIkFwRGJSZXNvbHZlclNlcnZpY2UiLCJBcFBlcnNvblNlcnZpY2UiLCJBcE5vdGVTZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJOb3RlRW50aXR5U2VydmljZSIsIlV0aWxpdHlTZXJ2aWNlIiwiYmluZFRoaXMiLCJJZGVudGlmaWFibGVFcnJvciIsIkZldGNoQWxsb3dTb2Z0RmFpbE1hc2siLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsImZlZGVyYXRpb25Ob3RBbGxvd2VkIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInVyaUludmFsaWQiLCJyZXF1ZXN0RmFpbGVkIiwicmVzcG9uc2VJbnZhbGlkIiwibm9TdWNoT2JqZWN0IiwicmVzIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIm9uZU9mIiwidHlwZSIsInByb3BlcnRpZXMiLCJlbnVtIiwib2JqZWN0IiwicmVmIiwicGFyYW1EZWYiLCJ1cmkiLCJyZXF1aXJlZCIsInV0aWxpdHlTZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJub3RlRW50aXR5U2VydmljZSIsImFwUmVzb2x2ZXJTZXJ2aWNlIiwiYXBEYlJlc29sdmVyU2VydmljZSIsImFwUGVyc29uU2VydmljZSIsImFwTm90ZVNlcnZpY2UiLCJwcyIsIm1lIiwiZmV0Y2hBbnkiLCJpc0ZlZGVyYXRpb25BbGxvd2VkVXJpIiwibG9jYWwiLCJtZXJnZVBhY2siLCJQcm9taXNlIiwiYWxsIiwiZ2V0VXNlckZyb21BcElkIiwiZ2V0Tm90ZUZyb21BcElkIiwiaG9zdCIsImV4dHJhY3REYkhvc3QiLCJpc1NlbGZIb3N0IiwicmVzb2x2ZXIiLCJjcmVhdGVSZXNvbHZlciIsInJlc29sdmUiLCJDcm9zc09yaWdpbiIsIk5vbkNhbm9uaWNhbElkIiwiY2F0Y2giLCJlcnIiLCJjcmVhdGVQZXJzb24iLCJjcmVhdGVOb3RlIiwidW5kZWZpbmVkIiwidXNlciIsIm5vdGUiLCJwYWNrIiwic2NoZW1hIiwiZGV0YWlsIiwiXyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdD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