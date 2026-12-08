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
import { Endpoint } from "../../../endpoint-base.js";
import { DI } from "../../../../../di-symbols.js";
import { ModerationLogService } from "../../../../../core/ModerationLogService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:ad',
    errors: {
        noSuchAd: {
            message: 'No such ad.',
            code: 'NO_SUCH_AD',
            id: 'ccac9863-3a03-416e-b899-8a64041118b1'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'id'
    ]
};
export default class _class extends Endpoint {
    adsRepository;
    moderationLogService;
    constructor(adsRepository, moderationLogService){
        super(meta, paramDef, async (ps, me)=>{
            const ad = await this.adsRepository.findOneBy({
                id: ps.id
            });
            if (ad == null) throw new ApiError(meta.errors.noSuchAd);
            await this.adsRepository.delete(ad.id);
            this.moderationLogService.log(me, 'deleteAd', {
                adId: ad.id,
                ad: ad
            });
        }), this.adsRepository = adsRepository, this.moderationLogService = moderationLogService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.adsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AdsRepository === "undefined" ? Object : AdsRepository,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hZC9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBZHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBNb2RlcmF0aW9uTG9nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Nb2RlcmF0aW9uTG9nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOmFkJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hBZDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggYWQuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0FEJyxcblx0XHRcdGlkOiAnY2NhYzk4NjMtM2EwMy00MTZlLWI4OTktOGE2NDA0MTExOGIxJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydpZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYWRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFkc1JlcG9zaXRvcnk6IEFkc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGFkID0gYXdhaXQgdGhpcy5hZHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5pZCB9KTtcblxuXHRcdFx0aWYgKGFkID09IG51bGwpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hBZCk7XG5cblx0XHRcdGF3YWl0IHRoaXMuYWRzUmVwb3NpdG9yeS5kZWxldGUoYWQuaWQpO1xuXG5cdFx0XHR0aGlzLm1vZGVyYXRpb25Mb2dTZXJ2aWNlLmxvZyhtZSwgJ2RlbGV0ZUFkJywge1xuXHRcdFx0XHRhZElkOiBhZC5pZCxcblx0XHRcdFx0YWQ6IGFkLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hBZCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJhZHNSZXBvc2l0b3J5IiwibW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJwcyIsIm1lIiwiYWQiLCJmaW5kT25lQnkiLCJkZWxldGUiLCJsb2ciLCJhZElkIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBRXpELFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFDckMsU0FBU0Msb0JBQW9CLFFBQVEsOENBQWlDO0FBQ3RFLFNBQVNDLFFBQVEsUUFBUSxvQkFBb0I7QUFFN0MsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLFVBQVU7WUFDVEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hILElBQUk7WUFBRUUsTUFBTTtZQUFVRSxRQUFRO1FBQWE7SUFDNUM7SUFDQUMsVUFBVTtRQUFDO0tBQUs7QUFDakIsRUFBVztBQUdYLGVBQWUscUJBQWNsQjs7O0lBQzVCLFlBQ0MsQUFDUW1CLGFBQTRCLEVBRXBDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ2hCLE1BQU1VLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTUMsS0FBSyxNQUFNLElBQUksQ0FBQ0osYUFBYSxDQUFDSyxTQUFTLENBQUM7Z0JBQUVYLElBQUlRLEdBQUdSLEVBQUU7WUFBQztZQUUxRCxJQUFJVSxNQUFNLE1BQU0sTUFBTSxJQUFJcEIsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxRQUFRO1lBRXZELE1BQU0sSUFBSSxDQUFDUyxhQUFhLENBQUNNLE1BQU0sQ0FBQ0YsR0FBR1YsRUFBRTtZQUVyQyxJQUFJLENBQUNPLG9CQUFvQixDQUFDTSxHQUFHLENBQUNKLElBQUksWUFBWTtnQkFDN0NLLE1BQU1KLEdBQUdWLEVBQUU7Z0JBQ1hVLElBQUlBO1lBQ0w7UUFDRCxTQWZRSixnQkFBQUEsb0JBRUFDLHVCQUFBQTtJQWNUO0FBQ0Q7OzsyQkFsQmFEIn0=