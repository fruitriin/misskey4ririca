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
 */ import { Inject, Injectable } from "@nestjs/common";
import ms from "ms";
import { Endpoint } from "../../endpoint-base.js";
import { ApiError } from "../../error.js";
import { AccountMoveService } from "../../../../core/AccountMoveService.js";
import { RemoteUserResolveService } from "../../../../core/RemoteUserResolveService.js";
import { ApiLoggerService } from "../../ApiLoggerService.js";
import { GetterService } from "../../GetterService.js";
import { ApPersonService } from "../../../../core/activitypub/models/ApPersonService.js";
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import * as Acct from "../../../../misc/acct.js";
import { DI } from "../../../../di-symbols.js";
import { MiMeta } from "../../../../models/_.js";
export const meta = {
    tags: [
        'users'
    ],
    secure: true,
    requireCredential: true,
    prohibitMoved: true,
    limit: {
        duration: ms('1day'),
        max: 5
    },
    errors: {
        destinationAccountForbids: {
            message: 'Destination account doesn\'t have proper \'Known As\' alias, or has already moved.',
            code: 'DESTINATION_ACCOUNT_FORBIDS',
            id: 'b5c90186-4ab0-49c8-9bba-a1f766282ba4'
        },
        rootForbidden: {
            message: 'The root can\'t migrate.',
            code: 'NOT_ROOT_FORBIDDEN',
            id: '4362e8dc-731f-4ad8-a694-be2a88922a24'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'fcd2eef9-a9b2-4c4f-8624-038099e90aa5'
        },
        uriNull: {
            message: 'User ActivityPup URI is null.',
            code: 'URI_NULL',
            id: 'bf326f31-d430-4f97-9933-5d61e4d48a23'
        },
        localUriNull: {
            message: 'Local User ActivityPup URI is null.',
            code: 'URI_NULL',
            id: '95ba11b9-90e8-43a5-ba16-7acc1ab32e71'
        },
        alreadyMoved: {
            message: 'Account was already moved to another account.',
            code: 'ALREADY_MOVED',
            id: 'b234a14e-9ebe-4581-8000-074b3c215962'
        }
    },
    res: {
        type: 'object'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        moveToAccount: {
            type: 'string'
        }
    },
    required: [
        'moveToAccount'
    ]
};
export default class _class extends Endpoint {
    serverSettings;
    remoteUserResolveService;
    apiLoggerService;
    accountMoveService;
    getterService;
    apPersonService;
    userEntityService;
    constructor(serverSettings, remoteUserResolveService, apiLoggerService, accountMoveService, getterService, apPersonService, userEntityService){
        super(meta, paramDef, async (ps, me)=>{
            // check parameter
            if (!ps.moveToAccount) throw new ApiError(meta.errors.noSuchUser);
            // abort if user is the root
            if (this.serverSettings.rootUserId === me.id) throw new ApiError(meta.errors.rootForbidden);
            // abort if user has already moved
            if (me.movedToUri) throw new ApiError(meta.errors.alreadyMoved);
            // parse user's input into the destination account
            const { username, host } = Acct.parse(ps.moveToAccount);
            // retrieve the destination account
            let moveTo = await this.remoteUserResolveService.resolveUser(username, host).catch((e)=>{
                this.apiLoggerService.logger.warn(`failed to resolve remote user: ${e}`);
                throw new ApiError(meta.errors.noSuchUser);
            });
            const destination = await this.getterService.getUser(moveTo.id);
            const newUri = this.userEntityService.getUserUri(destination);
            // update local db
            await this.apPersonService.updatePerson(newUri);
            // retrieve updated user
            moveTo = await this.apPersonService.resolvePerson(newUri);
            // make sure that the user has indicated the old account as an alias
            const fromUrl = this.userEntityService.genLocalUserUri(me.id);
            let allowed = false;
            if (moveTo.alsoKnownAs) {
                for (const knownAs of moveTo.alsoKnownAs){
                    if (knownAs.includes(fromUrl)) {
                        allowed = true;
                        break;
                    }
                }
            }
            // abort if unintended
            if (!allowed || moveTo.movedToUri) throw new ApiError(meta.errors.destinationAccountForbids);
            return await this.accountMoveService.moveFromLocal(me, moveTo);
        }), this.serverSettings = serverSettings, this.remoteUserResolveService = remoteUserResolveService, this.apiLoggerService = apiLoggerService, this.accountMoveService = accountMoveService, this.getterService = getterService, this.apPersonService = apPersonService, this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof RemoteUserResolveService === "undefined" ? Object : RemoteUserResolveService,
        typeof ApiLoggerService === "undefined" ? Object : ApiLoggerService,
        typeof AccountMoveService === "undefined" ? Object : AccountMoveService,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof ApPersonService === "undefined" ? Object : ApPersonService,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL21vdmUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBtcyBmcm9tICdtcyc7XG5cbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuXG5pbXBvcnQgeyBNaUxvY2FsVXNlciwgTWlSZW1vdGVVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5cbmltcG9ydCB7IEFjY291bnRNb3ZlU2VydmljZSB9IGZyb20gJ0AvY29yZS9BY2NvdW50TW92ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JlbW90ZVVzZXJSZXNvbHZlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0FwaUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwUGVyc29uU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9tb2RlbHMvQXBQZXJzb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcblxuaW1wb3J0ICogYXMgQWNjdCBmcm9tICdAL21pc2MvYWNjdC5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsndXNlcnMnXSxcblxuXHRzZWN1cmU6IHRydWUsXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWRheScpLFxuXHRcdG1heDogNSxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRkZXN0aW5hdGlvbkFjY291bnRGb3JiaWRzOiB7XG5cdFx0XHRtZXNzYWdlOlxuXHRcdFx0XHQnRGVzdGluYXRpb24gYWNjb3VudCBkb2VzblxcJ3QgaGF2ZSBwcm9wZXIgXFwnS25vd24gQXNcXCcgYWxpYXMsIG9yIGhhcyBhbHJlYWR5IG1vdmVkLicsXG5cdFx0XHRjb2RlOiAnREVTVElOQVRJT05fQUNDT1VOVF9GT1JCSURTJyxcblx0XHRcdGlkOiAnYjVjOTAxODYtNGFiMC00OWM4LTliYmEtYTFmNzY2MjgyYmE0Jyxcblx0XHR9LFxuXHRcdHJvb3RGb3JiaWRkZW46IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGUgcm9vdCBjYW5cXCd0IG1pZ3JhdGUuJyxcblx0XHRcdGNvZGU6ICdOT1RfUk9PVF9GT1JCSURERU4nLFxuXHRcdFx0aWQ6ICc0MzYyZThkYy03MzFmLTRhZDgtYTY5NC1iZTJhODg5MjJhMjQnLFxuXHRcdH0sXG5cdFx0bm9TdWNoVXNlcjoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggdXNlci4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfVVNFUicsXG5cdFx0XHRpZDogJ2ZjZDJlZWY5LWE5YjItNGM0Zi04NjI0LTAzODA5OWU5MGFhNScsXG5cdFx0fSxcblx0XHR1cmlOdWxsOiB7XG5cdFx0XHRtZXNzYWdlOiAnVXNlciBBY3Rpdml0eVB1cCBVUkkgaXMgbnVsbC4nLFxuXHRcdFx0Y29kZTogJ1VSSV9OVUxMJyxcblx0XHRcdGlkOiAnYmYzMjZmMzEtZDQzMC00Zjk3LTk5MzMtNWQ2MWU0ZDQ4YTIzJyxcblx0XHR9LFxuXHRcdGxvY2FsVXJpTnVsbDoge1xuXHRcdFx0bWVzc2FnZTogJ0xvY2FsIFVzZXIgQWN0aXZpdHlQdXAgVVJJIGlzIG51bGwuJyxcblx0XHRcdGNvZGU6ICdVUklfTlVMTCcsXG5cdFx0XHRpZDogJzk1YmExMWI5LTkwZTgtNDNhNS1iYTE2LTdhY2MxYWIzMmU3MScsXG5cdFx0fSxcblx0XHRhbHJlYWR5TW92ZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdBY2NvdW50IHdhcyBhbHJlYWR5IG1vdmVkIHRvIGFub3RoZXIgYWNjb3VudC4nLFxuXHRcdFx0Y29kZTogJ0FMUkVBRFlfTU9WRUQnLFxuXHRcdFx0aWQ6ICdiMjM0YTE0ZS05ZWJlLTQ1ODEtODAwMC0wNzRiM2MyMTU5NjInLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bW92ZVRvQWNjb3VudDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydtb3ZlVG9BY2NvdW50J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5tZXRhKVxuXHRcdHByaXZhdGUgc2VydmVyU2V0dGluZ3M6IE1pTWV0YSxcblxuXHRcdHByaXZhdGUgcmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlOiBSZW1vdGVVc2VyUmVzb2x2ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhcGlMb2dnZXJTZXJ2aWNlOiBBcGlMb2dnZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYWNjb3VudE1vdmVTZXJ2aWNlOiBBY2NvdW50TW92ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgYXBQZXJzb25TZXJ2aWNlOiBBcFBlcnNvblNlcnZpY2UsXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBjaGVjayBwYXJhbWV0ZXJcblx0XHRcdGlmICghcHMubW92ZVRvQWNjb3VudCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0Ly8gYWJvcnQgaWYgdXNlciBpcyB0aGUgcm9vdFxuXHRcdFx0aWYgKHRoaXMuc2VydmVyU2V0dGluZ3Mucm9vdFVzZXJJZCA9PT0gbWUuaWQpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5yb290Rm9yYmlkZGVuKTtcblx0XHRcdC8vIGFib3J0IGlmIHVzZXIgaGFzIGFscmVhZHkgbW92ZWRcblx0XHRcdGlmIChtZS5tb3ZlZFRvVXJpKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWxyZWFkeU1vdmVkKTtcblxuXHRcdFx0Ly8gcGFyc2UgdXNlcidzIGlucHV0IGludG8gdGhlIGRlc3RpbmF0aW9uIGFjY291bnRcblx0XHRcdGNvbnN0IHsgdXNlcm5hbWUsIGhvc3QgfSA9IEFjY3QucGFyc2UocHMubW92ZVRvQWNjb3VudCk7XG5cdFx0XHQvLyByZXRyaWV2ZSB0aGUgZGVzdGluYXRpb24gYWNjb3VudFxuXHRcdFx0bGV0IG1vdmVUbyA9IGF3YWl0IHRoaXMucmVtb3RlVXNlclJlc29sdmVTZXJ2aWNlLnJlc29sdmVVc2VyKHVzZXJuYW1lLCBob3N0KS5jYXRjaCgoZSkgPT4ge1xuXHRcdFx0XHR0aGlzLmFwaUxvZ2dlclNlcnZpY2UubG9nZ2VyLndhcm4oYGZhaWxlZCB0byByZXNvbHZlIHJlbW90ZSB1c2VyOiAke2V9YCk7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdH0pO1xuXHRcdFx0Y29uc3QgZGVzdGluYXRpb24gPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihtb3ZlVG8uaWQpIGFzIE1pTG9jYWxVc2VyIHwgTWlSZW1vdGVVc2VyO1xuXHRcdFx0Y29uc3QgbmV3VXJpID0gdGhpcy51c2VyRW50aXR5U2VydmljZS5nZXRVc2VyVXJpKGRlc3RpbmF0aW9uKTtcblxuXHRcdFx0Ly8gdXBkYXRlIGxvY2FsIGRiXG5cdFx0XHRhd2FpdCB0aGlzLmFwUGVyc29uU2VydmljZS51cGRhdGVQZXJzb24obmV3VXJpKTtcblx0XHRcdC8vIHJldHJpZXZlIHVwZGF0ZWQgdXNlclxuXHRcdFx0bW92ZVRvID0gYXdhaXQgdGhpcy5hcFBlcnNvblNlcnZpY2UucmVzb2x2ZVBlcnNvbihuZXdVcmkpO1xuXG5cdFx0XHQvLyBtYWtlIHN1cmUgdGhhdCB0aGUgdXNlciBoYXMgaW5kaWNhdGVkIHRoZSBvbGQgYWNjb3VudCBhcyBhbiBhbGlhc1xuXHRcdFx0Y29uc3QgZnJvbVVybCA9IHRoaXMudXNlckVudGl0eVNlcnZpY2UuZ2VuTG9jYWxVc2VyVXJpKG1lLmlkKTtcblx0XHRcdGxldCBhbGxvd2VkID0gZmFsc2U7XG5cdFx0XHRpZiAobW92ZVRvLmFsc29Lbm93bkFzKSB7XG5cdFx0XHRcdGZvciAoY29uc3Qga25vd25BcyBvZiBtb3ZlVG8uYWxzb0tub3duQXMpIHtcblx0XHRcdFx0XHRpZiAoa25vd25Bcy5pbmNsdWRlcyhmcm9tVXJsKSkge1xuXHRcdFx0XHRcdFx0YWxsb3dlZCA9IHRydWU7XG5cdFx0XHRcdFx0XHRicmVhaztcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblx0XHRcdH1cblxuXHRcdFx0Ly8gYWJvcnQgaWYgdW5pbnRlbmRlZFxuXHRcdFx0aWYgKCFhbGxvd2VkIHx8IG1vdmVUby5tb3ZlZFRvVXJpKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZGVzdGluYXRpb25BY2NvdW50Rm9yYmlkcyk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmFjY291bnRNb3ZlU2VydmljZS5tb3ZlRnJvbUxvY2FsKG1lLCBtb3ZlVG8pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1zIiwiRW5kcG9pbnQiLCJBcGlFcnJvciIsIkFjY291bnRNb3ZlU2VydmljZSIsIlJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsIkFwaUxvZ2dlclNlcnZpY2UiLCJHZXR0ZXJTZXJ2aWNlIiwiQXBQZXJzb25TZXJ2aWNlIiwiVXNlckVudGl0eVNlcnZpY2UiLCJBY2N0IiwiREkiLCJNaU1ldGEiLCJtZXRhIiwidGFncyIsInNlY3VyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJkZXN0aW5hdGlvbkFjY291bnRGb3JiaWRzIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInJvb3RGb3JiaWRkZW4iLCJub1N1Y2hVc2VyIiwidXJpTnVsbCIsImxvY2FsVXJpTnVsbCIsImFscmVhZHlNb3ZlZCIsInJlcyIsInR5cGUiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJtb3ZlVG9BY2NvdW50IiwicmVxdWlyZWQiLCJzZXJ2ZXJTZXR0aW5ncyIsInJlbW90ZVVzZXJSZXNvbHZlU2VydmljZSIsImFwaUxvZ2dlclNlcnZpY2UiLCJhY2NvdW50TW92ZVNlcnZpY2UiLCJnZXR0ZXJTZXJ2aWNlIiwiYXBQZXJzb25TZXJ2aWNlIiwidXNlckVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicm9vdFVzZXJJZCIsIm1vdmVkVG9VcmkiLCJ1c2VybmFtZSIsImhvc3QiLCJwYXJzZSIsIm1vdmVUbyIsInJlc29sdmVVc2VyIiwiY2F0Y2giLCJlIiwibG9nZ2VyIiwid2FybiIsImRlc3RpbmF0aW9uIiwiZ2V0VXNlciIsIm5ld1VyaSIsImdldFVzZXJVcmkiLCJ1cGRhdGVQZXJzb24iLCJyZXNvbHZlUGVyc29uIiwiZnJvbVVybCIsImdlbkxvY2FsVXNlclVyaSIsImFsbG93ZWQiLCJhbHNvS25vd25BcyIsImtub3duQXMiLCJpbmNsdWRlcyIsIm1vdmVGcm9tTG9jYWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFFBQVEsS0FBSztBQUVwQixTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFFBQVEsUUFBUSxpQkFBd0I7QUFJakQsU0FBU0Msa0JBQWtCLFFBQVEseUNBQStCO0FBQ2xFLFNBQVNDLHdCQUF3QixRQUFRLCtDQUFxQztBQUM5RSxTQUFTQyxnQkFBZ0IsUUFBUSw0QkFBbUM7QUFDcEUsU0FBU0MsYUFBYSxRQUFRLHlCQUFnQztBQUM5RCxTQUFTQyxlQUFlLFFBQVEseURBQStDO0FBQy9FLFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUV6RSxZQUFZQyxVQUFVLDJCQUFpQjtBQUN2QyxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLE1BQU0sUUFBUSwwQkFBZ0I7QUFFdkMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxRQUFRO0lBQ1JDLG1CQUFtQjtJQUNuQkMsZUFBZTtJQUNmQyxPQUFPO1FBQ05DLFVBQVVsQixHQUFHO1FBQ2JtQixLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQywyQkFBMkI7WUFDMUJDLFNBQ0M7WUFDREMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFDQUMsZUFBZTtZQUNkSCxTQUFTO1lBQ1RDLE1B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