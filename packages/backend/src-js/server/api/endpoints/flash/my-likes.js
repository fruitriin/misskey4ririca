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
import { FlashLikeEntityService } from "../../../../core/entities/FlashLikeEntityService.js";
import { FlashService } from "../../../../core/FlashService.js";
export const meta = {
    tags: [
        'account',
        'flash'
    ],
    requireCredential: true,
    kind: 'read:flash-likes',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    nullable: false,
                    format: 'id'
                },
                flash: {
                    type: 'object',
                    optional: false,
                    nullable: false,
                    ref: 'Flash'
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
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
        search: {
            type: 'string',
            minLength: 1,
            maxLength: 100,
            nullable: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    flashLikeEntityService;
    flashService;
    constructor(flashLikeEntityService, flashService){
        super(meta, paramDef, async (ps, me)=>{
            const likes = await this.flashService.myLikes(me.id, {
                sinceId: ps.sinceId,
                untilId: ps.untilId,
                sinceDate: ps.sinceDate,
                untilDate: ps.untilDate,
                limit: ps.limit,
                search: ps.search
            });
            return this.flashLikeEntityService.packMany(likes, me);
        }), this.flashLikeEntityService = flashLikeEntityService, this.flashService = flashService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashLikeEntityService === "undefined" ? Object : FlashLikeEntityService,
        typeof FlashService === "undefined" ? Object : FlashService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC9teS1saWtlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBGbGFzaExpa2VFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0ZsYXNoTGlrZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgRmxhc2hTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0ZsYXNoU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnLCAnZmxhc2gnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpmbGFzaC1saWtlcycsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRwcm9wZXJ0aWVzOiB7XG5cdFx0XHRcdGlkOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnaWQnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRmbGFzaDoge1xuXHRcdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0XHRcdHJlZjogJ0ZsYXNoJyxcblx0XHRcdFx0fSxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHRzZWFyY2g6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiAxMDAsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGZsYXNoTGlrZUVudGl0eVNlcnZpY2U6IEZsYXNoTGlrZUVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBmbGFzaFNlcnZpY2U6IEZsYXNoU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGxpa2VzID0gYXdhaXQgdGhpcy5mbGFzaFNlcnZpY2UubXlMaWtlcyhtZS5pZCwge1xuXHRcdFx0XHRzaW5jZUlkOiBwcy5zaW5jZUlkLFxuXHRcdFx0XHR1bnRpbElkOiBwcy51bnRpbElkLFxuXHRcdFx0XHRzaW5jZURhdGU6IHBzLnNpbmNlRGF0ZSxcblx0XHRcdFx0dW50aWxEYXRlOiBwcy51bnRpbERhdGUsXG5cdFx0XHRcdGxpbWl0OiBwcy5saW1pdCxcblx0XHRcdFx0c2VhcmNoOiBwcy5zZWFyY2gsXG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIHRoaXMuZmxhc2hMaWtlRW50aXR5U2VydmljZS5wYWNrTWFueShsaWtlcywgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRmxhc2hMaWtlRW50aXR5U2VydmljZSIsIkZsYXNoU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInByb3BlcnRpZXMiLCJpZCIsImZvcm1hdCIsImZsYXNoIiwicmVmIiwicGFyYW1EZWYiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwic2VhcmNoIiwibWluTGVuZ3RoIiwibWF4TGVuZ3RoIiwicmVxdWlyZWQiLCJmbGFzaExpa2VFbnRpdHlTZXJ2aWNlIiwiZmxhc2hTZXJ2aWNlIiwicHMiLCJtZSIsImxpa2VzIiwibXlMaWtlcyIsInBhY2tNYW55Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLHNCQUFzQixRQUFRLHNEQUE0QztBQUVuRixTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBRXRELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVc7S0FBUTtJQUUxQkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOSSxZQUFZO2dCQUNYQyxJQUFJO29CQUNITCxNQUFNO29CQUNOQyxVQUFVO29CQUFPQyxVQUFVO29CQUMzQkksUUFBUTtnQkFDVDtnQkFDQUMsT0FBTztvQkFDTlAsTUFBTTtvQkFDTkMsVUFBVTtvQkFBT0MsVUFBVTtvQkFDM0JNLEtBQUs7Z0JBQ047WUFDRDtRQUNEO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVCxNQUFNO0lBQ05JLFlBQVk7UUFDWE0sT0FBTztZQUFFVixNQUFNO1lBQVdXLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRWQsTUFBTTtZQUFVTSxRQUFRO1FBQWE7UUFDaERTLFNBQVM7WUFBRWYsTUFBTTtZQUFVTSxRQUFRO1FBQWE7UUFDaERVLFdBQVc7WUFBRWhCLE1BQU07UUFBVTtRQUM3QmlCLFdBQVc7WUFBRWpCLE1BQU07UUFBVTtRQUM3QmtCLFFBQVE7WUFBRWxCLE1BQU07WUFBVW1CLFdBQVc7WUFBR0MsV0FBVztZQUFLbEIsVUFBVTtRQUFLO0lBQ3hFO0lBQ0FtQixVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBYzdCOzs7SUFDNUIsWUFDQyxBQUFROEIsc0JBQThDLEVBQ3RELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDNUIsTUFBTWMsVUFBVSxPQUFPZSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDSCxZQUFZLENBQUNJLE9BQU8sQ0FBQ0YsR0FBR3BCLEVBQUUsRUFBRTtnQkFDcERTLFNBQVNVLEdBQUdWLE9BQU87Z0JBQ25CQyxTQUFTUyxHQUFHVCxPQUFPO2dCQUNuQkMsV0FBV1EsR0FBR1IsU0FBUztnQkFDdkJDLFdBQVdPLEdBQUdQLFNBQVM7Z0JBQ3ZCUCxPQUFPYyxHQUFHZCxLQUFLO2dCQUNmUSxRQUFRTSxHQUFHTixNQUFNO1lBQ2xCO1lBRUEsT0FBTyxJQUFJLENBQUNJLHNCQUFzQixDQUFDTSxRQUFRLENBQUNGLE9BQU9EO1FBQ3BELFNBZFFILHlCQUFBQSw2QkFDQUMsZUFBQUE7SUFjVDtBQUNEIn0=