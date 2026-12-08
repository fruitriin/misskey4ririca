/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ function _ts_decorate(decorators, target, key, desc) {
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
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { UserEntityService } from "../../../../../core/entities/UserEntityService.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
export const meta = {
    requireCredential: true,
    secure: true,
    errors: {
        noSuchKey: {
            message: 'No such key.',
            code: 'NO_SUCH_KEY',
            id: 'f9c5467f-d492-4d3c-9a8g-a70dacc86512'
        },
        accessDenied: {
            message: 'You do not have edit privilege of this key.',
            code: 'ACCESS_DENIED',
            id: '1fb7cb09-d46a-4fff-b8df-057708cce513'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 30
        },
        credentialId: {
            type: 'string'
        }
    },
    required: [
        'name',
        'credentialId'
    ]
};
export default class _class extends Endpoint {
    userSecurityKeysRepository;
    userEntityService;
    globalEventService;
    constructor(userSecurityKeysRepository, userEntityService, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            const key = await this.userSecurityKeysRepository.findOneBy({
                id: ps.credentialId
            });
            if (key == null) {
                throw new ApiError(meta.errors.noSuchKey);
            }
            if (key.userId !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            await this.userSecurityKeysRepository.update(key.id, {
                name: ps.name
            });
            // Publish meUpdated event
            this.globalEventService.publishMainStream(me.id, 'meUpdated', await this.userEntityService.pack(me.id, me, {
                schema: 'MeDetailed',
                includeSecrets: true
            }));
            return {};
        }), this.userSecurityKeysRepository = userSecurityKeysRepository, this.userEntityService = userEntityService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.userSecurityKeysRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserSecurityKeysRepository === "undefined" ? Object : UserSecurityKeysRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pLzJmYS91cGRhdGUta2V5LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgYmNyeXB0IGZyb20gJ2JjcnlwdGpzJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBVc2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHNlY3VyZTogdHJ1ZSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hLZXk6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGtleS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfS0VZJyxcblx0XHRcdGlkOiAnZjljNTQ2N2YtZDQ5Mi00ZDNjLTlhOGctYTcwZGFjYzg2NTEyJyxcblx0XHR9LFxuXG5cdFx0YWNjZXNzRGVuaWVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGRvIG5vdCBoYXZlIGVkaXQgcHJpdmlsZWdlIG9mIHRoaXMga2V5LicsXG5cdFx0XHRjb2RlOiAnQUNDRVNTX0RFTklFRCcsXG5cdFx0XHRpZDogJzFmYjdjYjA5LWQ0NmEtNGZmZi1iOGRmLTA1NzcwOGNjZTUxMycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMzAgfSxcblx0XHRjcmVkZW50aWFsSWQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbmFtZScsICdjcmVkZW50aWFsSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnk6IFVzZXJTZWN1cml0eUtleXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBnbG9iYWxFdmVudFNlcnZpY2U6IEdsb2JhbEV2ZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGtleSA9IGF3YWl0IHRoaXMudXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmNyZWRlbnRpYWxJZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoa2V5ID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEtleSk7XG5cdFx0XHR9XG5cblx0XHRcdGlmIChrZXkudXNlcklkICE9PSBtZS5pZCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWNjZXNzRGVuaWVkKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy51c2VyU2VjdXJpdHlLZXlzUmVwb3NpdG9yeS51cGRhdGUoa2V5LmlkLCB7XG5cdFx0XHRcdG5hbWU6IHBzLm5hbWUsXG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8gUHVibGlzaCBtZVVwZGF0ZWQgZXZlbnRcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKG1lLmlkLCAnbWVVcGRhdGVkJywgYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKG1lLmlkLCBtZSwge1xuXHRcdFx0XHRzY2hlbWE6ICdNZURldGFpbGVkJyxcblx0XHRcdFx0aW5jbHVkZVNlY3JldHM6IHRydWUsXG5cdFx0XHR9KSk7XG5cblx0XHRcdHJldHVybiB7fTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInNlY3VyZSIsImVycm9ycyIsIm5vU3VjaEtleSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhY2Nlc3NEZW5pZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwibmFtZSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsImNyZWRlbnRpYWxJZCIsInJlcXVpcmVkIiwidXNlclNlY3VyaXR5S2V5c1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwibWUiLCJrZXkiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJ1cGRhdGUiLCJwdWJsaXNoTWFpblN0cmVhbSIsInBhY2siLCJzY2hlbWEiLCJpbmNsdWRlU2VjcmV0cyJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDOzs7Ozs7Ozs7Ozs7OztBQUdELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUN6RSxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBRW5CQyxRQUFRO0lBRVJDLFFBQVE7UUFDUEMsV0FBVztZQUNWQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGNBQWM7WUFDYkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE1BQU07WUFBRUYsTUFBTTtZQUFVRyxXQUFXO1lBQUdDLFdBQVc7UUFBRztRQUNwREMsY0FBYztZQUFFTCxNQUFNO1FBQVM7SUFDaEM7SUFDQU0sVUFBVTtRQUFDO1FBQVE7S0FBZTtBQUNuQyxFQUFXO0FBR1gsZUFBZSxxQkFBY3JCOzs7O0lBQzVCLFlBQ0MsQUFDUXNCLDBCQUFzRCxFQUU5RCxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDbkIsTUFBTVMsVUFBVSxPQUFPVyxJQUFJQztZQUNoQyxNQUFNQyxNQUFNLE1BQU0sSUFBSSxDQUFDTCwwQkFBMEIsQ0FBQ00sU0FBUyxDQUFDO2dCQUMzRGhCLElBQUlhLEdBQUdMLFlBQVk7WUFDcEI7WUFFQSxJQUFJTyxPQUFPLE1BQU07Z0JBQ2hCLE1BQU0sSUFBSXZCLFNBQVNDLEtBQUtHLE1BQU0sQ0FBQ0MsU0FBUztZQUN6QztZQUVBLElBQUlrQixJQUFJRSxNQUFNLEtBQUtILEdBQUdkLEVBQUUsRUFBRTtnQkFDekIsTUFBTSxJQUFJUixTQUFTQyxLQUFLRyxNQUFNLENBQUNLLFlBQVk7WUFDNUM7WUFFQSxNQUFNLElBQUksQ0FBQ1MsMEJBQTBCLENBQUNRLE1BQU0sQ0FBQ0gsSUFBSWYsRUFBRSxFQUFFO2dCQUNwREssTUFBTVEsR0FBR1IsSUFBSTtZQUNkO1lBRUEsMEJBQTBCO1lBQzFCLElBQUksQ0FBQ08sa0JBQWtCLENBQUNPLGlCQUFpQixDQUFDTCxHQUFHZCxFQUFFLEVBQUUsYUFBYSxNQUFNLElBQUksQ0FBQ1csaUJBQWlCLENBQUNTLElBQUksQ0FBQ04sR0FBR2QsRUFBRSxFQUFFYyxJQUFJO2dCQUMxR08sUUFBUTtnQkFDUkMsZ0JBQWdCO1lBQ2pCO1lBRUEsT0FBTyxDQUFDO1FBQ1QsU0E3QlFaLDZCQUFBQSxpQ0FFQUMsb0JBQUFBLHdCQUNBQyxxQkFBQUE7SUEyQlQ7QUFDRDs7OzJCQWhDYUYifQ==