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
import { Endpoint } from "../../endpoint-base.js";
import { FlashEntityService } from "../../../../core/entities/FlashEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'flashs'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Flash'
    },
    errors: {
        noSuchFlash: {
            message: 'No such flash.',
            code: 'NO_SUCH_FLASH',
            id: 'f0d34a1a-d29a-401d-90ba-1982122b5630'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        flashId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'flashId'
    ]
};
export default class _class extends Endpoint {
    flashsRepository;
    flashEntityService;
    constructor(flashsRepository, flashEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const flash = await this.flashsRepository.findOneBy({
                id: ps.flashId
            });
            if (flash == null) {
                throw new ApiError(meta.errors.noSuchFlash);
            }
            return await this.flashEntityService.pack(flash, me);
        }), this.flashsRepository = flashsRepository, this.flashEntityService = flashEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository,
        typeof FlashEntityService === "undefined" ? Object : FlashEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IEZsYXNoc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgRmxhc2hFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0ZsYXNoRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZmxhc2hzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0ZsYXNoJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hGbGFzaDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmxhc2guJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZMQVNIJyxcblx0XHRcdGlkOiAnZjBkMzRhMWEtZDI5YS00MDFkLTkwYmEtMTk4MjEyMmI1NjMwJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGZsYXNoSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2ZsYXNoSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmZsYXNoc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBmbGFzaHNSZXBvc2l0b3J5OiBGbGFzaHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBmbGFzaEVudGl0eVNlcnZpY2U6IEZsYXNoRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZsYXNoID0gYXdhaXQgdGhpcy5mbGFzaHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5mbGFzaElkIH0pO1xuXG5cdFx0XHRpZiAoZmxhc2ggPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmxhc2gpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5mbGFzaEVudGl0eVNlcnZpY2UucGFjayhmbGFzaCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRmxhc2hFbnRpdHlTZXJ2aWNlIiwiREkiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsImVycm9ycyIsIm5vU3VjaEZsYXNoIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsImZsYXNoSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImZsYXNoc1JlcG9zaXRvcnkiLCJmbGFzaEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiZmxhc2giLCJmaW5kT25lQnkiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUVwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGtCQUFrQixRQUFRLGtEQUF3QztBQUMzRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUztJQUVoQkMsbUJBQW1CO0lBRW5CQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxhQUFhO1lBQ1pDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJULE1BQU07SUFDTlUsWUFBWTtRQUNYQyxTQUFTO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO0lBQ2pEO0lBQ0FDLFVBQVU7UUFBQztLQUFVO0FBQ3RCLEVBQVc7QUFHWCxlQUFlLHFCQUFjckI7OztJQUM1QixZQUNDLEFBQ1FzQixnQkFBa0MsRUFFMUMsQUFBUUMsa0JBQXNDLENBQzdDO1FBQ0QsS0FBSyxDQUFDbkIsTUFBTWEsVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDSixnQkFBZ0IsQ0FBQ0ssU0FBUyxDQUFDO2dCQUFFWCxJQUFJUSxHQUFHTCxPQUFPO1lBQUM7WUFFckUsSUFBSU8sU0FBUyxNQUFNO2dCQUNsQixNQUFNLElBQUl2QixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFdBQVc7WUFDM0M7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDVSxrQkFBa0IsQ0FBQ0ssSUFBSSxDQUFDRixPQUFPRDtRQUNsRCxTQVpRSCxtQkFBQUEsdUJBRUFDLHFCQUFBQTtJQVdUO0FBQ0Q7OzsyQkFmYUQifQ==