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
import { Endpoint } from "../../endpoint-base.js";
import { ClipEntityService } from "../../../../core/entities/ClipEntityService.js";
import { ApiError } from "../../error.js";
import { ClipService } from "../../../../core/ClipService.js";
export const meta = {
    tags: [
        'clips'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Clip'
    },
    errors: {
        tooManyClips: {
            message: 'You cannot create clip any more.',
            code: 'TOO_MANY_CLIPS',
            id: '920f7c2d-6208-4b76-8082-e632020f5883'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
        },
        isPublic: {
            type: 'boolean',
            default: false
        },
        description: {
            type: 'string',
            nullable: true,
            maxLength: 2048
        }
    },
    required: [
        'name'
    ]
};
export default class _class extends Endpoint {
    clipEntityService;
    clipService;
    constructor(clipEntityService, clipService){
        super(meta, paramDef, async (ps, me)=>{
            let clip;
            try {
                // 空文字列をnullにしたいので??は使わない
                // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
                clip = await this.clipService.create(me, ps.name, ps.isPublic, ps.description || null);
            } catch (e) {
                if (e instanceof ClipService.TooManyClipsError) {
                    throw new ApiError(meta.errors.tooManyClips);
                }
                throw e;
            }
            return await this.clipEntityService.pack(clip, me);
        }), this.clipEntityService = clipEntityService, this.clipService = clipService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipEntityService === "undefined" ? Object : ClipEntityService,
        typeof ClipService === "undefined" ? Object : ClipService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBNaUNsaXAgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IENsaXBFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NsaXBFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2Vycm9yLmpzJztcbmltcG9ydCB7IENsaXBTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NsaXBTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2xpcHMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdDbGlwJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHR0b29NYW55Q2xpcHM6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2Fubm90IGNyZWF0ZSBjbGlwIGFueSBtb3JlLicsXG5cdFx0XHRjb2RlOiAnVE9PX01BTllfQ0xJUFMnLFxuXHRcdFx0aWQ6ICc5MjBmN2MyZC02MjA4LTRiNzYtODA4Mi1lNjMyMDIwZjU4ODMnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDEwMCB9LFxuXHRcdGlzUHVibGljOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSxcblx0XHRkZXNjcmlwdGlvbjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIG1heExlbmd0aDogMjA0OCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjbGlwRW50aXR5U2VydmljZTogQ2xpcEVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjbGlwU2VydmljZTogQ2xpcFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRsZXQgY2xpcDogTWlDbGlwO1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0Ly8g56m65paH5a2X5YiX44KSbnVsbOOBq+OBl+OBn+OBhOOBruOBpz8/44Gv5L2/44KP44Gq44GEXG5cdFx0XHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvcHJlZmVyLW51bGxpc2gtY29hbGVzY2luZ1xuXHRcdFx0XHRjbGlwID0gYXdhaXQgdGhpcy5jbGlwU2VydmljZS5jcmVhdGUobWUsIHBzLm5hbWUsIHBzLmlzUHVibGljLCBwcy5kZXNjcmlwdGlvbiB8fCBudWxsKTtcblx0XHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdFx0aWYgKGUgaW5zdGFuY2VvZiBDbGlwU2VydmljZS5Ub29NYW55Q2xpcHNFcnJvcikge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy50b29NYW55Q2xpcHMpO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9XG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5jbGlwRW50aXR5U2VydmljZS5wYWNrKGNsaXAsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNsaXBFbnRpdHlTZXJ2aWNlIiwiQXBpRXJyb3IiLCJDbGlwU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwidG9vTWFueUNsaXBzIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsIm5hbWUiLCJtaW5MZW5ndGgiLCJtYXhMZW5ndGgiLCJpc1B1YmxpYyIsImRlZmF1bHQiLCJkZXNjcmlwdGlvbiIsInJlcXVpcmVkIiwiY2xpcEVudGl0eVNlcnZpY2UiLCJjbGlwU2VydmljZSIsInBzIiwibWUiLCJjbGlwIiwiY3JlYXRlIiwiZSIsIlRvb01hbnlDbGlwc0Vycm9yIiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsUUFBUSxRQUFRLGlCQUF3QjtBQUNqRCxTQUFTQyxXQUFXLFFBQVEsa0NBQXdCO0FBRXBELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsY0FBYztZQUNiQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVCxNQUFNO0lBQ05VLFlBQVk7UUFDWEMsTUFBTTtZQUFFWCxNQUFNO1lBQVVZLFdBQVc7WUFBR0MsV0FBVztRQUFJO1FBQ3JEQyxVQUFVO1lBQUVkLE1BQU07WUFBV2UsU0FBUztRQUFNO1FBQzVDQyxhQUFhO1lBQUVoQixNQUFNO1lBQVVFLFVBQVU7WUFBTVcsV0FBVztRQUFLO0lBQ2hFO0lBQ0FJLFVBQVU7UUFBQztLQUFPO0FBQ25CLEVBQVc7QUFHWCxlQUFlLHFCQUFjM0I7OztJQUM1QixZQUNDLEFBQVE0QixpQkFBb0MsRUFDNUMsQUFBUUMsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUN6QixNQUFNZSxVQUFVLE9BQU9XLElBQUlDO1lBQ2hDLElBQUlDO1lBQ0osSUFBSTtnQkFDSCx5QkFBeUI7Z0JBQ3pCLHdFQUF3RTtnQkFDeEVBLE9BQU8sTUFBTSxJQUFJLENBQUNILFdBQVcsQ0FBQ0ksTUFBTSxDQUFDRixJQUFJRCxHQUFHVCxJQUFJLEVBQUVTLEdBQUdOLFFBQVEsRUFBRU0sR0FBR0osV0FBVyxJQUFJO1lBQ2xGLEVBQUUsT0FBT1EsR0FBRztnQkFDWCxJQUFJQSxhQUFhL0IsWUFBWWdDLGlCQUFpQixFQUFFO29CQUMvQyxNQUFNLElBQUlqQyxTQUFTRSxLQUFLVSxNQUFNLENBQUNDLFlBQVk7Z0JBQzVDO2dCQUNBLE1BQU1tQjtZQUNQO1lBQ0EsT0FBTyxNQUFNLElBQUksQ0FBQ04saUJBQWlCLENBQUNRLElBQUksQ0FBQ0osTUFBTUQ7UUFDaEQsU0FoQlFILG9CQUFBQSx3QkFDQUMsY0FBQUE7SUFnQlQ7QUFDRCJ9