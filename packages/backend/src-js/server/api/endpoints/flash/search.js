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
import { FlashEntityService } from "../../../../core/entities/FlashEntityService.js";
import { FlashService } from "../../../../core/FlashService.js";
export const meta = {
    tags: [
        'flash'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Flash'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        query: {
            type: 'string',
            minLength: 1,
            maxLength: 100
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 5
        }
    },
    required: [
        'query'
    ]
};
export default class _class extends Endpoint {
    flashService;
    flashEntityService;
    constructor(flashService, flashEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const result = await this.flashService.search(ps.query, {
                sinceId: ps.sinceId,
                untilId: ps.untilId,
                sinceDate: ps.sinceDate,
                untilDate: ps.untilDate,
                limit: ps.limit
            });
            return await this.flashEntityService.packMany(result, me);
        }), this.flashService = flashService, this.flashEntityService = flashEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashService === "undefined" ? Object : FlashService,
        typeof FlashEntityService === "undefined" ? Object : FlashEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC9zZWFyY2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgRmxhc2hFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0ZsYXNoRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBGbGFzaFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRmxhc2hTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZmxhc2gnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0ZsYXNoJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHF1ZXJ5OiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTAwIH0sXG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDUgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncXVlcnknXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGZsYXNoU2VydmljZTogRmxhc2hTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZmxhc2hFbnRpdHlTZXJ2aWNlOiBGbGFzaEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLmZsYXNoU2VydmljZS5zZWFyY2gocHMucXVlcnksIHtcblx0XHRcdFx0c2luY2VJZDogcHMuc2luY2VJZCxcblx0XHRcdFx0dW50aWxJZDogcHMudW50aWxJZCxcblx0XHRcdFx0c2luY2VEYXRlOiBwcy5zaW5jZURhdGUsXG5cdFx0XHRcdHVudGlsRGF0ZTogcHMudW50aWxEYXRlLFxuXHRcdFx0XHRsaW1pdDogcHMubGltaXQsXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuZmxhc2hFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KHJlc3VsdCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRmxhc2hFbnRpdHlTZXJ2aWNlIiwiRmxhc2hTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJxdWVyeSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsImRlZmF1bHQiLCJyZXF1aXJlZCIsImZsYXNoU2VydmljZSIsImZsYXNoRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJyZXN1bHQiLCJzZWFyY2giLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSxrREFBd0M7QUFFM0UsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUV0RCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsT0FBTztZQUFFUCxNQUFNO1lBQVVRLFdBQVc7WUFBR0MsV0FBVztRQUFJO1FBQ3REQyxTQUFTO1lBQUVWLE1BQU07WUFBVVcsUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUVaLE1BQU07WUFBVVcsUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUViLE1BQU07UUFBVTtRQUM3QmMsV0FBVztZQUFFZCxNQUFNO1FBQVU7UUFDN0JlLE9BQU87WUFBRWYsTUFBTTtZQUFXZ0IsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRTtJQUNoRTtJQUNBQyxVQUFVO1FBQUM7S0FBUTtBQUNwQixFQUFXO0FBR1gsZUFBZSxxQkFBYzFCOzs7SUFDNUIsWUFDQyxBQUFRMkIsWUFBMEIsRUFDbEMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDekIsTUFBTVMsVUFBVSxPQUFPaUIsSUFBSUM7WUFDaEMsTUFBTUMsU0FBUyxNQUFNLElBQUksQ0FBQ0osWUFBWSxDQUFDSyxNQUFNLENBQUNILEdBQUdmLEtBQUssRUFBRTtnQkFDdkRHLFNBQVNZLEdBQUdaLE9BQU87Z0JBQ25CRSxTQUFTVSxHQUFHVixPQUFPO2dCQUNuQkMsV0FBV1MsR0FBR1QsU0FBUztnQkFDdkJDLFdBQVdRLEdBQUdSLFNBQVM7Z0JBQ3ZCQyxPQUFPTyxHQUFHUCxLQUFLO1lBQ2hCO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ00sa0JBQWtCLENBQUNLLFFBQVEsQ0FBQ0YsUUFBUUQ7UUFDdkQsU0FiUUgsZUFBQUEsbUJBQ0FDLHFCQUFBQTtJQWFUO0FBQ0QifQ==