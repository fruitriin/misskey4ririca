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
import { EntityNotFoundError } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { AnnouncementService } from "../../../../core/AnnouncementService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Announcement'
    },
    errors: {
        noSuchAnnouncement: {
            message: 'No such announcement.',
            code: 'NO_SUCH_ANNOUNCEMENT',
            id: 'b57b5e1d-4f49-404a-9edb-46b00268f121'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        announcementId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'announcementId'
    ]
};
export default class _class extends Endpoint {
    announcementService;
    constructor(announcementService){
        super(meta, paramDef, async (ps, me)=>{
            try {
                return await this.announcementService.getAnnouncement(ps.announcementId, me);
            } catch (err) {
                if (err instanceof EntityNotFoundError) throw new ApiError(meta.errors.noSuchAnnouncement);
                throw err;
            }
        }), this.announcementService = announcementService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementService === "undefined" ? Object : AnnouncementService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hbm5vdW5jZW1lbnRzL3Nob3cudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbnRpdHlOb3RGb3VuZEVycm9yIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IEFubm91bmNlbWVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQW5ub3VuY2VtZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbWV0YSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdBbm5vdW5jZW1lbnQnLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEFubm91bmNlbWVudDoge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggYW5ub3VuY2VtZW50LicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9BTk5PVU5DRU1FTlQnLFxuXHRcdFx0aWQ6ICdiNTdiNWUxZC00ZjQ5LTQwNGEtOWVkYi00NmIwMDI2OGYxMjEnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0YW5ub3VuY2VtZW50SWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2Fubm91bmNlbWVudElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBhbm5vdW5jZW1lbnRTZXJ2aWNlOiBBbm5vdW5jZW1lbnRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMuYW5ub3VuY2VtZW50U2VydmljZS5nZXRBbm5vdW5jZW1lbnQocHMuYW5ub3VuY2VtZW50SWQsIG1lKTtcblx0XHRcdH0gY2F0Y2ggKGVycikge1xuXHRcdFx0XHRpZiAoZXJyIGluc3RhbmNlb2YgRW50aXR5Tm90Rm91bmRFcnJvcikgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEFubm91bmNlbWVudCk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbnRpdHlOb3RGb3VuZEVycm9yIiwiRW5kcG9pbnQiLCJBbm5vdW5jZW1lbnRTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJlcnJvcnMiLCJub1N1Y2hBbm5vdW5jZW1lbnQiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiYW5ub3VuY2VtZW50SWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImFubm91bmNlbWVudFNlcnZpY2UiLCJwcyIsIm1lIiwiZ2V0QW5ub3VuY2VtZW50IiwiZXJyIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLG1CQUFtQixRQUFRLFVBQVU7QUFDOUMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxtQkFBbUIsUUFBUSwwQ0FBZ0M7QUFDcEUsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsb0JBQW9CO1lBQ25CQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCVCxNQUFNO0lBQ05VLFlBQVk7UUFDWEMsZ0JBQWdCO1lBQUVYLE1BQU07WUFBVVksUUFBUTtRQUFhO0lBQ3hEO0lBQ0FDLFVBQVU7UUFBQztLQUFpQjtBQUM3QixFQUFXO0FBR1gsZUFBZSxxQkFBY3BCOztJQUM1QixZQUNDLEFBQVFxQixtQkFBd0MsQ0FDL0M7UUFDRCxLQUFLLENBQUNsQixNQUFNYSxVQUFVLE9BQU9NLElBQUlDO1lBQ2hDLElBQUk7Z0JBQ0gsT0FBTyxNQUFNLElBQUksQ0FBQ0YsbUJBQW1CLENBQUNHLGVBQWUsQ0FBQ0YsR0FBR0osY0FBYyxFQUFFSztZQUMxRSxFQUFFLE9BQU9FLEtBQUs7Z0JBQ2IsSUFBSUEsZUFBZTFCLHFCQUFxQixNQUFNLElBQUlHLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ0Msa0JBQWtCO2dCQUN6RixNQUFNYTtZQUNQO1FBQ0QsU0FUUUosc0JBQUFBO0lBVVQ7QUFDRCJ9