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
import { ReversiService } from "../../../../core/ReversiService.js";
import { ReversiGameEntityService } from "../../../../core/entities/ReversiGameEntityService.js";
import { ApiError } from "../../error.js";
export const meta = {
    requireCredential: false,
    errors: {
        noSuchGame: {
            message: 'No such game.',
            code: 'NO_SUCH_GAME',
            id: 'f13a03db-fae1-46c9-87f3-43c8165419e1'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'ReversiGameDetailed'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        gameId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'gameId'
    ]
};
export default class _class extends Endpoint {
    reversiService;
    reversiGameEntityService;
    constructor(reversiService, reversiGameEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const game = await this.reversiService.get(ps.gameId);
            if (game == null) {
                throw new ApiError(meta.errors.noSuchGame);
            }
            return await this.reversiGameEntityService.packDetail(game);
        }), this.reversiService = reversiService, this.reversiGameEntityService = reversiGameEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ReversiService === "undefined" ? Object : ReversiService,
        typeof ReversiGameEntityService === "undefined" ? Object : ReversiGameEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXZlcnNpL3Nob3ctZ2FtZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUmV2ZXJzaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmV2ZXJzaVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1JldmVyc2lHYW1lRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hHYW1lOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBnYW1lLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9HQU1FJyxcblx0XHRcdGlkOiAnZjEzYTAzZGItZmFlMS00NmM5LTg3ZjMtNDNjODE2NTQxOWUxJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ1JldmVyc2lHYW1lRGV0YWlsZWQnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGdhbWVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZ2FtZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSByZXZlcnNpU2VydmljZTogUmV2ZXJzaVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZXZlcnNpR2FtZUVudGl0eVNlcnZpY2U6IFJldmVyc2lHYW1lRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGdhbWUgPSBhd2FpdCB0aGlzLnJldmVyc2lTZXJ2aWNlLmdldChwcy5nYW1lSWQpO1xuXG5cdFx0XHRpZiAoZ2FtZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hHYW1lKTtcblx0XHRcdH1cblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMucmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWwoZ2FtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJSZXZlcnNpU2VydmljZSIsIlJldmVyc2lHYW1lRW50aXR5U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwiZXJyb3JzIiwibm9TdWNoR2FtZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImdhbWVJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwicmV2ZXJzaVNlcnZpY2UiLCJyZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiZ2FtZSIsImdldCIsInBhY2tEZXRhaWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxjQUFjLFFBQVEscUNBQTJCO0FBQzFELFNBQVNDLHdCQUF3QixRQUFRLHdEQUE4QztBQUN2RixTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBRW5CQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLEtBQUs7SUFDTjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJKLE1BQU07SUFDTkssWUFBWTtRQUNYQyxRQUFRO1lBQUVOLE1BQU07WUFBVU8sUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjcEI7OztJQUM1QixZQUNDLEFBQVFxQixjQUE4QixFQUN0QyxBQUFRQyx3QkFBa0QsQ0FDekQ7UUFDRCxLQUFLLENBQUNsQixNQUFNWSxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNKLGNBQWMsQ0FBQ0ssR0FBRyxDQUFDSCxHQUFHTCxNQUFNO1lBRXBELElBQUlPLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJdEIsU0FBU0MsS0FBS0UsTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ2Usd0JBQXdCLENBQUNLLFVBQVUsQ0FBQ0Y7UUFDdkQsU0FYUUosaUJBQUFBLHFCQUNBQywyQkFBQUE7SUFXVDtBQUNEIn0=