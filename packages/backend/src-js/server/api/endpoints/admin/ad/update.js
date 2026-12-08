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
            id: 'b7aa1727-1354-47bc-a182-3a9c3973d300'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        },
        memo: {
            type: 'string'
        },
        url: {
            type: 'string',
            minLength: 1
        },
        imageUrl: {
            type: 'string',
            minLength: 1
        },
        place: {
            type: 'string'
        },
        priority: {
            type: 'string'
        },
        ratio: {
            type: 'integer'
        },
        expiresAt: {
            type: 'integer'
        },
        startsAt: {
            type: 'integer'
        },
        dayOfWeek: {
            type: 'integer'
        },
        isSensitive: {
            type: 'boolean'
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
            await this.adsRepository.update(ad.id, {
                url: ps.url,
                place: ps.place,
                priority: ps.priority,
                ratio: ps.ratio,
                memo: ps.memo,
                imageUrl: ps.imageUrl,
                expiresAt: ps.expiresAt ? new Date(ps.expiresAt) : undefined,
                startsAt: ps.startsAt ? new Date(ps.startsAt) : undefined,
                dayOfWeek: ps.dayOfWeek,
                isSensitive: ps.isSensitive
            });
            const updatedAd = await this.adsRepository.findOneByOrFail({
                id: ad.id
            });
            this.moderationLogService.log(me, 'updateAd', {
                adId: ad.id,
                before: ad,
                after: updatedAd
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hZC91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBZHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBNb2RlcmF0aW9uTG9nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Nb2RlcmF0aW9uTG9nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOmFkJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hBZDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggYWQuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0FEJyxcblx0XHRcdGlkOiAnYjdhYTE3MjctMTM1NC00N2JjLWExODItM2E5YzM5NzNkMzAwJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdG1lbW86IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHR1cmw6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSB9LFxuXHRcdGltYWdlVXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEgfSxcblx0XHRwbGFjZTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHByaW9yaXR5OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0cmF0aW86IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0ZXhwaXJlc0F0OiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHN0YXJ0c0F0OiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGRheU9mV2VlazogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRpc1NlbnNpdGl2ZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnaWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFkc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhZHNSZXBvc2l0b3J5OiBBZHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBtb2RlcmF0aW9uTG9nU2VydmljZTogTW9kZXJhdGlvbkxvZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBhZCA9IGF3YWl0IHRoaXMuYWRzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBpZDogcHMuaWQgfSk7XG5cblx0XHRcdGlmIChhZCA9PSBudWxsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQWQpO1xuXG5cdFx0XHRhd2FpdCB0aGlzLmFkc1JlcG9zaXRvcnkudXBkYXRlKGFkLmlkLCB7XG5cdFx0XHRcdHVybDogcHMudXJsLFxuXHRcdFx0XHRwbGFjZTogcHMucGxhY2UsXG5cdFx0XHRcdHByaW9yaXR5OiBwcy5wcmlvcml0eSxcblx0XHRcdFx0cmF0aW86IHBzLnJhdGlvLFxuXHRcdFx0XHRtZW1vOiBwcy5tZW1vLFxuXHRcdFx0XHRpbWFnZVVybDogcHMuaW1hZ2VVcmwsXG5cdFx0XHRcdGV4cGlyZXNBdDogcHMuZXhwaXJlc0F0ID8gbmV3IERhdGUocHMuZXhwaXJlc0F0KSA6IHVuZGVmaW5lZCxcblx0XHRcdFx0c3RhcnRzQXQ6IHBzLnN0YXJ0c0F0ID8gbmV3IERhdGUocHMuc3RhcnRzQXQpIDogdW5kZWZpbmVkLFxuXHRcdFx0XHRkYXlPZldlZWs6IHBzLmRheU9mV2Vlayxcblx0XHRcdFx0aXNTZW5zaXRpdmU6IHBzLmlzU2Vuc2l0aXZlLFxuXHRcdFx0fSk7XG5cblx0XHRcdGNvbnN0IHVwZGF0ZWRBZCA9IGF3YWl0IHRoaXMuYWRzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogYWQuaWQgfSk7XG5cblx0XHRcdHRoaXMubW9kZXJhdGlvbkxvZ1NlcnZpY2UubG9nKG1lLCAndXBkYXRlQWQnLCB7XG5cdFx0XHRcdGFkSWQ6IGFkLmlkLFxuXHRcdFx0XHRiZWZvcmU6IGFkLFxuXHRcdFx0XHRhZnRlcjogdXBkYXRlZEFkLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJESSIsIk1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hBZCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZm9ybWF0IiwibWVtbyIsInVybCIsIm1pbkxlbmd0aCIsImltYWdlVXJsIiwicGxhY2UiLCJwcmlvcml0eSIsInJhdGlvIiwiZXhwaXJlc0F0Iiwic3RhcnRzQXQiLCJkYXlPZldlZWsiLCJpc1NlbnNpdGl2ZSIsInJlcXVpcmVkIiwiYWRzUmVwb3NpdG9yeSIsIm1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwicHMiLCJtZSIsImFkIiwiZmluZE9uZUJ5IiwidXBkYXRlIiwiRGF0ZSIsInVuZGVmaW5lZCIsInVwZGF0ZWRBZCIsImZpbmRPbmVCeU9yRmFpbCIsImxvZyIsImFkSWQiLCJiZWZvcmUiLCJhZnRlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUV6RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLG9CQUFvQixRQUFRLDhDQUFpQztBQUN0RSxTQUFTQyxRQUFRLFFBQVEsb0JBQW9CO0FBRTdDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxrQkFBa0I7SUFDbEJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxVQUFVO1lBQ1RDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYSCxJQUFJO1lBQUVFLE1BQU07WUFBVUUsUUFBUTtRQUFhO1FBQzNDQyxNQUFNO1lBQUVILE1BQU07UUFBUztRQUN2QkksS0FBSztZQUFFSixNQUFNO1lBQVVLLFdBQVc7UUFBRTtRQUNwQ0MsVUFBVTtZQUFFTixNQUFNO1lBQVVLLFdBQVc7UUFBRTtRQUN6Q0UsT0FBTztZQUFFUCxNQUFNO1FBQVM7UUFDeEJRLFVBQVU7WUFBRVIsTUFBTTtRQUFTO1FBQzNCUyxPQUFPO1lBQUVULE1BQU07UUFBVTtRQUN6QlUsV0FBVztZQUFFVixNQUFNO1FBQVU7UUFDN0JXLFVBQVU7WUFBRVgsTUFBTTtRQUFVO1FBQzVCWSxXQUFXO1lBQUVaLE1BQU07UUFBVTtRQUM3QmEsYUFBYTtZQUFFYixNQUFNO1FBQVU7SUFDaEM7SUFDQWMsVUFBVTtRQUFDO0tBQUs7QUFDakIsRUFBVztBQUdYLGVBQWUscUJBQWM3Qjs7O0lBQzVCLFlBQ0MsQUFDUThCLGFBQTRCLEVBRXBDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQzNCLE1BQU1VLFVBQVUsT0FBT2tCLElBQUlDO1lBQ2hDLE1BQU1DLEtBQUssTUFBTSxJQUFJLENBQUNKLGFBQWEsQ0FBQ0ssU0FBUyxDQUFDO2dCQUFFdEIsSUFBSW1CLEdBQUduQixFQUFFO1lBQUM7WUFFMUQsSUFBSXFCLE1BQU0sTUFBTSxNQUFNLElBQUkvQixTQUFTQyxLQUFLSyxNQUFNLENBQUNDLFFBQVE7WUFFdkQsTUFBTSxJQUFJLENBQUNvQixhQUFhLENBQUNNLE1BQU0sQ0FBQ0YsR0FBR3JCLEVBQUUsRUFBRTtnQkFDdENNLEtBQUthLEdBQUdiLEdBQUc7Z0JBQ1hHLE9BQU9VLEdBQUdWLEtBQUs7Z0JBQ2ZDLFVBQVVTLEdBQUdULFFBQVE7Z0JBQ3JCQyxPQUFPUSxHQUFHUixLQUFLO2dCQUNmTixNQUFNYyxHQUFHZCxJQUFJO2dCQUNiRyxVQUFVVyxHQUFHWCxRQUFRO2dCQUNyQkksV0FBV08sR0FBR1AsU0FBUyxHQUFHLElBQUlZLEtBQUtMLEdBQUdQLFNBQVMsSUFBSWE7Z0JBQ25EWixVQUFVTSxHQUFHTixRQUFRLEdBQUcsSUFBSVcsS0FBS0wsR0FBR04sUUFBUSxJQUFJWTtnQkFDaERYLFdBQVdLLEdBQUdMLFNBQVM7Z0JBQ3ZCQyxhQUFhSSxHQUFHSixXQUFXO1lBQzVCO1lBRUEsTUFBTVcsWUFBWSxNQUFNLElBQUksQ0FBQ1QsYUFBYSxDQUFDVSxlQUFlLENBQUM7Z0JBQUUzQixJQUFJcUIsR0FBR3JCLEVBQUU7WUFBQztZQUV2RSxJQUFJLENBQUNrQixvQkFBb0IsQ0FBQ1UsR0FBRyxDQUFDUixJQUFJLFlBQVk7Z0JBQzdDUyxNQUFNUixHQUFHckIsRUFBRTtnQkFDWDhCLFFBQVFUO2dCQUNSVSxPQUFPTDtZQUNSO1FBQ0QsU0E3QlFULGdCQUFBQSxvQkFFQUMsdUJBQUFBO0lBNEJUO0FBQ0Q7OzsyQkFoQ2FEIn0=