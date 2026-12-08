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
import { GetterService } from "../../GetterService.js";
export const meta = {
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '0b4f0559-b484-4e31-9581-3f73cee89b28'
        },
        isYourself: {
            message: 'Target user is yourself.',
            code: 'TARGET_IS_YOURSELF',
            id: '96fd7bd6-d2bc-426c-a865-d055dcd2828e'
        }
    },
    res: {
        type: 'object',
        optional: true,
        ref: 'ReversiGameDetailed'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        userId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        noIrregularRules: {
            type: 'boolean',
            default: false
        },
        multiple: {
            type: 'boolean',
            default: false
        }
    },
    required: []
};
export default class _class extends Endpoint {
    getterService;
    reversiService;
    reversiGameEntityService;
    constructor(getterService, reversiService, reversiGameEntityService){
        super(meta, paramDef, async (ps, me)=>{
            if (ps.userId === me.id) throw new ApiError(meta.errors.isYourself);
            const target = ps.userId ? await this.getterService.getUser(ps.userId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            }) : null;
            const game = target ? await this.reversiService.matchSpecificUser(me, target, ps.multiple) : await this.reversiService.matchAnyUser(me, {
                noIrregularRules: ps.noIrregularRules
            }, ps.multiple);
            if (game == null) return;
            return await this.reversiGameEntityService.packDetail(game);
        }), this.getterService = getterService, this.reversiService = reversiService, this.reversiGameEntityService = reversiGameEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof ReversiService === "undefined" ? Object : ReversiService,
        typeof ReversiGameEntityService === "undefined" ? Object : ReversiGameEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXZlcnNpL21hdGNoLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBSZXZlcnNpU2VydmljZSB9IGZyb20gJ0AvY29yZS9SZXZlcnNpU2VydmljZS5qcyc7XG5pbXBvcnQgeyBSZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJy4uLy4uL0dldHRlclNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaFVzZXI6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIHVzZXIuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX1VTRVInLFxuXHRcdFx0aWQ6ICcwYjRmMDU1OS1iNDg0LTRlMzEtOTU4MS0zZjczY2VlODliMjgnLFxuXHRcdH0sXG5cblx0XHRpc1lvdXJzZWxmOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGFyZ2V0IHVzZXIgaXMgeW91cnNlbGYuJyxcblx0XHRcdGNvZGU6ICdUQVJHRVRfSVNfWU9VUlNFTEYnLFxuXHRcdFx0aWQ6ICc5NmZkN2JkNi1kMmJjLTQyNmMtYTg2NS1kMDU1ZGNkMjgyOGUnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IHRydWUsXG5cdFx0cmVmOiAnUmV2ZXJzaUdhbWVEZXRhaWxlZCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRub0lycmVndWxhclJ1bGVzOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogZmFsc2UgfSxcblx0XHRtdWx0aXBsZTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGdldHRlclNlcnZpY2U6IEdldHRlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZXZlcnNpU2VydmljZTogUmV2ZXJzaVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZXZlcnNpR2FtZUVudGl0eVNlcnZpY2U6IFJldmVyc2lHYW1lRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGlmIChwcy51c2VySWQgPT09IG1lLmlkKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuaXNZb3Vyc2VsZik7XG5cblx0XHRcdGNvbnN0IHRhcmdldCA9IHBzLnVzZXJJZCA/IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXRVc2VyKHBzLnVzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSkgOiBudWxsO1xuXG5cdFx0XHRjb25zdCBnYW1lID0gdGFyZ2V0XG5cdFx0XHRcdD8gYXdhaXQgdGhpcy5yZXZlcnNpU2VydmljZS5tYXRjaFNwZWNpZmljVXNlcihtZSwgdGFyZ2V0LCBwcy5tdWx0aXBsZSlcblx0XHRcdFx0OiBhd2FpdCB0aGlzLnJldmVyc2lTZXJ2aWNlLm1hdGNoQW55VXNlcihtZSwgeyBub0lycmVndWxhclJ1bGVzOiBwcy5ub0lycmVndWxhclJ1bGVzIH0sIHBzLm11bHRpcGxlKTtcblxuXHRcdFx0aWYgKGdhbWUgPT0gbnVsbCkgcmV0dXJuO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5yZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UucGFja0RldGFpbChnYW1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlJldmVyc2lTZXJ2aWNlIiwiUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlIiwiQXBpRXJyb3IiLCJHZXR0ZXJTZXJ2aWNlIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaFVzZXIiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwiaXNZb3Vyc2VsZiIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInVzZXJJZCIsImZvcm1hdCIsIm51bGxhYmxlIiwibm9JcnJlZ3VsYXJSdWxlcyIsImRlZmF1bHQiLCJtdWx0aXBsZSIsInJlcXVpcmVkIiwiZ2V0dGVyU2VydmljZSIsInJldmVyc2lTZXJ2aWNlIiwicmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsInRhcmdldCIsImdldFVzZXIiLCJjYXRjaCIsImVyciIsImdhbWUiLCJtYXRjaFNwZWNpZmljVXNlciIsIm1hdGNoQW55VXNlciIsInBhY2tEZXRhaWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxjQUFjLFFBQVEscUNBQTJCO0FBQzFELFNBQVNDLHdCQUF3QixRQUFRLHdEQUE4QztBQUN2RixTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBQzFDLFNBQVNDLGFBQWEsUUFBUSx5QkFBeUI7QUFFdkQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsWUFBWTtZQUNYSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7SUFFQUUsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFDVkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkgsTUFBTTtJQUNOSSxZQUFZO1FBQ1hDLFFBQVE7WUFBRUwsTUFBTTtZQUFVTSxRQUFRO1lBQWNDLFVBQVU7UUFBSztRQUMvREMsa0JBQWtCO1lBQUVSLE1BQU07WUFBV1MsU0FBUztRQUFNO1FBQ3BEQyxVQUFVO1lBQUVWLE1BQU07WUFBV1MsU0FBUztRQUFNO0lBQzdDO0lBQ0FFLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjMUI7Ozs7SUFDNUIsWUFDQyxBQUFRMkIsYUFBNEIsRUFDcEMsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMsd0JBQWtELENBQ3pEO1FBQ0QsS0FBSyxDQUFDeEIsTUFBTWEsVUFBVSxPQUFPWSxJQUFJQztZQUNoQyxJQUFJRCxHQUFHVixNQUFNLEtBQUtXLEdBQUduQixFQUFFLEVBQUUsTUFBTSxJQUFJVCxTQUFTRSxLQUFLRyxNQUFNLENBQUNLLFVBQVU7WUFFbEUsTUFBTW1CLFNBQVNGLEdBQUdWLE1BQU0sR0FBRyxNQUFNLElBQUksQ0FBQ08sYUFBYSxDQUFDTSxPQUFPLENBQUNILEdBQUdWLE1BQU0sRUFBRWMsS0FBSyxDQUFDQyxDQUFBQTtnQkFDNUUsSUFBSUEsSUFBSXZCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVCxTQUFTRSxLQUFLRyxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU0wQjtZQUNQLEtBQUs7WUFFTCxNQUFNQyxPQUFPSixTQUNWLE1BQU0sSUFBSSxDQUFDSixjQUFjLENBQUNTLGlCQUFpQixDQUFDTixJQUFJQyxRQUFRRixHQUFHTCxRQUFRLElBQ25FLE1BQU0sSUFBSSxDQUFDRyxjQUFjLENBQUNVLFlBQVksQ0FBQ1AsSUFBSTtnQkFBRVIsa0JBQWtCTyxHQUFHUCxnQkFBZ0I7WUFBQyxHQUFHTyxHQUFHTCxRQUFRO1lBRXBHLElBQUlXLFFBQVEsTUFBTTtZQUVsQixPQUFPLE1BQU0sSUFBSSxDQUFDUCx3QkFBd0IsQ0FBQ1UsVUFBVSxDQUFDSDtRQUN2RCxTQW5CUVQsZ0JBQUFBLG9CQUNBQyxpQkFBQUEscUJBQ0FDLDJCQUFBQTtJQWtCVDtBQUNEIn0=