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
import { AnnouncementService } from "../../../../../core/AnnouncementService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:announcements',
    errors: {
        noSuchAnnouncement: {
            message: 'No such announcement.',
            code: 'NO_SUCH_ANNOUNCEMENT',
            id: 'ecad8040-a276-4e85-bda9-015a708d291e'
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
    announcementsRepository;
    announcementService;
    constructor(announcementsRepository, announcementService){
        super(meta, paramDef, async (ps, me)=>{
            const announcement = await this.announcementsRepository.findOneBy({
                id: ps.id
            });
            if (announcement == null) throw new ApiError(meta.errors.noSuchAnnouncement);
            await this.announcementService.delete(announcement, me);
        }), this.announcementsRepository = announcementsRepository, this.announcementService = announcementService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.announcementsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementsRepository === "undefined" ? Object : AnnouncementsRepository,
        typeof AnnouncementService === "undefined" ? Object : AnnouncementService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hbm5vdW5jZW1lbnRzL2RlbGV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEFubm91bmNlbWVudHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBbm5vdW5jZW1lbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Fubm91bmNlbWVudFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FkbWluJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVNb2RlcmF0b3I6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjphbm5vdW5jZW1lbnRzJyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hBbm5vdW5jZW1lbnQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGFubm91bmNlbWVudC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfQU5OT1VOQ0VNRU5UJyxcblx0XHRcdGlkOiAnZWNhZDgwNDAtYTI3Ni00ZTg1LWJkYTktMDE1YTcwOGQyOTFlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydpZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYW5ub3VuY2VtZW50c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhbm5vdW5jZW1lbnRzUmVwb3NpdG9yeTogQW5ub3VuY2VtZW50c1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGFubm91bmNlbWVudFNlcnZpY2U6IEFubm91bmNlbWVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBhbm5vdW5jZW1lbnQgPSBhd2FpdCB0aGlzLmFubm91bmNlbWVudHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5pZCB9KTtcblxuXHRcdFx0aWYgKGFubm91bmNlbWVudCA9PSBudWxsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQW5ub3VuY2VtZW50KTtcblxuXHRcdFx0YXdhaXQgdGhpcy5hbm5vdW5jZW1lbnRTZXJ2aWNlLmRlbGV0ZShhbm5vdW5jZW1lbnQsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiQW5ub3VuY2VtZW50U2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcXVpcmVNb2RlcmF0b3IiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoQW5ub3VuY2VtZW50IiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImFubm91bmNlbWVudHNSZXBvc2l0b3J5IiwiYW5ub3VuY2VtZW50U2VydmljZSIsInBzIiwibWUiLCJhbm5vdW5jZW1lbnQiLCJmaW5kT25lQnkiLCJkZWxldGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUNyQyxTQUFTQyxtQkFBbUIsUUFBUSw2Q0FBZ0M7QUFDcEUsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsb0JBQW9CO1lBQ25CQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEgsSUFBSTtZQUFFRSxNQUFNO1lBQVVFLFFBQVE7UUFBYTtJQUM1QztJQUNBQyxVQUFVO1FBQUM7S0FBSztBQUNqQixFQUFXO0FBR1gsZUFBZSxxQkFBY2xCOzs7SUFDNUIsWUFDQyxBQUNRbUIsdUJBQWdELEVBRXhELEFBQVFDLG1CQUF3QyxDQUMvQztRQUNELEtBQUssQ0FBQ2hCLE1BQU1VLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTUMsZUFBZSxNQUFNLElBQUksQ0FBQ0osdUJBQXVCLENBQUNLLFNBQVMsQ0FBQztnQkFBRVgsSUFBSVEsR0FBR1IsRUFBRTtZQUFDO1lBRTlFLElBQUlVLGdCQUFnQixNQUFNLE1BQU0sSUFBSXBCLFNBQVNDLEtBQUtLLE1BQU0sQ0FBQ0Msa0JBQWtCO1lBRTNFLE1BQU0sSUFBSSxDQUFDVSxtQkFBbUIsQ0FBQ0ssTUFBTSxDQUFDRixjQUFjRDtRQUNyRCxTQVZRSCwwQkFBQUEsOEJBRUFDLHNCQUFBQTtJQVNUO0FBQ0Q7OzsyQkFiYUQifQ==