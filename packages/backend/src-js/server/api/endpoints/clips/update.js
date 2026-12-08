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
import { ClipService } from "../../../../core/ClipService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'clips'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account',
    errors: {
        noSuchClip: {
            message: 'No such clip.',
            code: 'NO_SUCH_CLIP',
            id: 'b4d92d70-b216-46fa-9a3f-a8c811699257'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Clip'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        clipId: {
            type: 'string',
            format: 'misskey:id'
        },
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 100
        },
        isPublic: {
            type: 'boolean'
        },
        description: {
            type: 'string',
            nullable: true,
            maxLength: 2048
        }
    },
    required: [
        'clipId'
    ]
};
export default class _class extends Endpoint {
    clipService;
    clipEntityService;
    constructor(clipService, clipEntityService){
        super(meta, paramDef, async (ps, me)=>{
            try {
                // 空文字列をnullにしたいので??は使わない
                // eslint-disable-next-line @typescript-eslint/prefer-nullish-coalescing
                await this.clipService.update(me, ps.clipId, ps.name, ps.isPublic, ps.description || null);
            } catch (e) {
                if (e instanceof ClipService.NoSuchClipError) {
                    throw new ApiError(meta.errors.noSuchClip);
                }
                throw e;
            }
            return await this.clipEntityService.pack(ps.clipId, me);
        }), this.clipService = clipService, this.clipEntityService = clipEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ClipService === "undefined" ? Object : ClipService,
        typeof ClipEntityService === "undefined" ? Object : ClipEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jbGlwcy91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IENsaXBFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NsaXBFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENsaXBTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NsaXBTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjbGlwcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENsaXA6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNsaXAuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NMSVAnLFxuXHRcdFx0aWQ6ICdiNGQ5MmQ3MC1iMjE2LTQ2ZmEtOWEzZi1hOGM4MTE2OTkyNTcnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnQ2xpcCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0Y2xpcElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdG5hbWU6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiAxMDAgfSxcblx0XHRpc1B1YmxpYzogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRkZXNjcmlwdGlvbjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIG1heExlbmd0aDogMjA0OCB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjbGlwSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGNsaXBTZXJ2aWNlOiBDbGlwU2VydmljZSxcblxuXHRcdHByaXZhdGUgY2xpcEVudGl0eVNlcnZpY2U6IENsaXBFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0Ly8g56m65paH5a2X5YiX44KSbnVsbOOBq+OBl+OBn+OBhOOBruOBpz8/44Gv5L2/44KP44Gq44GEXG5cdFx0XHRcdC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvcHJlZmVyLW51bGxpc2gtY29hbGVzY2luZ1xuXHRcdFx0XHRhd2FpdCB0aGlzLmNsaXBTZXJ2aWNlLnVwZGF0ZShtZSwgcHMuY2xpcElkLCBwcy5uYW1lLCBwcy5pc1B1YmxpYywgcHMuZGVzY3JpcHRpb24gfHwgbnVsbCk7XG5cdFx0XHR9IGNhdGNoIChlKSB7XG5cdFx0XHRcdGlmIChlIGluc3RhbmNlb2YgQ2xpcFNlcnZpY2UuTm9TdWNoQ2xpcEVycm9yKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaENsaXApO1xuXHRcdFx0XHR9XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmNsaXBFbnRpdHlTZXJ2aWNlLnBhY2socHMuY2xpcElkLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJDbGlwRW50aXR5U2VydmljZSIsIkNsaXBTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hDbGlwIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiY2xpcElkIiwiZm9ybWF0IiwibmFtZSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsImlzUHVibGljIiwiZGVzY3JpcHRpb24iLCJyZXF1aXJlZCIsImNsaXBTZXJ2aWNlIiwiY2xpcEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwidXBkYXRlIiwiZSIsIk5vU3VjaENsaXBFcnJvciIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBRW5CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsUUFBUTtZQUFFTixNQUFNO1lBQVVPLFFBQVE7UUFBYTtRQUMvQ0MsTUFBTTtZQUFFUixNQUFNO1lBQVVTLFdBQVc7WUFBR0MsV0FBVztRQUFJO1FBQ3JEQyxVQUFVO1lBQUVYLE1BQU07UUFBVTtRQUM1QlksYUFBYTtZQUFFWixNQUFNO1lBQVVFLFVBQVU7WUFBTVEsV0FBVztRQUFLO0lBQ2hFO0lBQ0FHLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjNUI7OztJQUM1QixZQUNDLEFBQVE2QixXQUF3QixFQUVoQyxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUMxQixNQUFNZSxVQUFVLE9BQU9ZLElBQUlDO1lBQ2hDLElBQUk7Z0JBQ0gseUJBQXlCO2dCQUN6Qix3RUFBd0U7Z0JBQ3hFLE1BQU0sSUFBSSxDQUFDSCxXQUFXLENBQUNJLE1BQU0sQ0FBQ0QsSUFBSUQsR0FBR1YsTUFBTSxFQUFFVSxHQUFHUixJQUFJLEVBQUVRLEdBQUdMLFFBQVEsRUFBRUssR0FBR0osV0FBVyxJQUFJO1lBQ3RGLEVBQUUsT0FBT08sR0FBRztnQkFDWCxJQUFJQSxhQUFhaEMsWUFBWWlDLGVBQWUsRUFBRTtvQkFDN0MsTUFBTSxJQUFJaEMsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxVQUFVO2dCQUMxQztnQkFDQSxNQUFNd0I7WUFDUDtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNKLGlCQUFpQixDQUFDTSxJQUFJLENBQUNMLEdBQUdWLE1BQU0sRUFBRVc7UUFDckQsU0FqQlFILGNBQUFBLGtCQUVBQyxvQkFBQUE7SUFnQlQ7QUFDRCJ9