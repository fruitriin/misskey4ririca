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
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { NotePiningService } from "../../../../core/NotePiningService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'account',
        'notes'
    ],
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '454170ce-9d63-4a43-9da1-ea10afe81e21'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'MeDetailed'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        noteId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'noteId'
    ]
};
export default class _class extends Endpoint {
    userEntityService;
    notePiningService;
    constructor(userEntityService, notePiningService){
        super(meta, paramDef, async (ps, me)=>{
            await this.notePiningService.removePinned(me, ps.noteId).catch((err)=>{
                if (err.id === 'b302d4cf-c050-400a-bbb3-be208681f40c') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            return await this.userEntityService.pack(me.id, me, {
                schema: 'MeDetailed'
            });
        }), this.userEntityService = userEntityService, this.notePiningService = notePiningService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof NotePiningService === "undefined" ? Object : NotePiningService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3VucGluLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBOb3RlUGluaW5nU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RlUGluaW5nU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWNjb3VudCcsICdub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50JyxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hOb3RlOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBub3RlLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9OT1RFJyxcblx0XHRcdGlkOiAnNDU0MTcwY2UtOWQ2My00YTQzLTlkYTEtZWExMGFmZTgxZTIxJyxcblx0XHR9LFxuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ01lRGV0YWlsZWQnLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdG5vdGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbm90ZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBub3RlUGluaW5nU2VydmljZTogTm90ZVBpbmluZ1NlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLm5vdGVQaW5pbmdTZXJ2aWNlLnJlbW92ZVBpbm5lZChtZSwgcHMubm90ZUlkKS5jYXRjaChlcnIgPT4ge1xuXHRcdFx0XHRpZiAoZXJyLmlkID09PSAnYjMwMmQ0Y2YtYzA1MC00MDBhLWJiYjMtYmUyMDg2ODFmNDBjJykgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaE5vdGUpO1xuXHRcdFx0XHR0aHJvdyBlcnI7XG5cdFx0XHR9KTtcblxuXHRcdFx0cmV0dXJuIGF3YWl0IHRoaXMudXNlckVudGl0eVNlcnZpY2UucGFjayhtZS5pZCwgbWUsIHtcblx0XHRcdFx0c2NoZW1hOiAnTWVEZXRhaWxlZCcsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiTm90ZVBpbmluZ1NlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsIm5vdGVJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwidXNlckVudGl0eVNlcnZpY2UiLCJub3RlUGluaW5nU2VydmljZSIsInBzIiwibWUiLCJyZW1vdmVQaW5uZWQiLCJjYXRjaCIsImVyciIsInBhY2siLCJzY2hlbWEiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsaUJBQWlCLFFBQVEsd0NBQThCO0FBQ2hFLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBVztLQUFRO0lBRTFCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsUUFBUTtZQUFFTixNQUFNO1lBQVVPLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3RCOzs7SUFDNUIsWUFDQyxBQUFRdUIsaUJBQW9DLEVBQzVDLEFBQVFDLGlCQUFvQyxDQUMzQztRQUNELEtBQUssQ0FBQ3BCLE1BQU1jLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTSxJQUFJLENBQUNGLGlCQUFpQixDQUFDRyxZQUFZLENBQUNELElBQUlELEdBQUdMLE1BQU0sRUFBRVEsS0FBSyxDQUFDQyxDQUFBQTtnQkFDOUQsSUFBSUEsSUFBSWpCLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVCxTQUFTQyxLQUFLSSxNQUFNLENBQUNDLFVBQVU7Z0JBQ2hHLE1BQU1vQjtZQUNQO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ04saUJBQWlCLENBQUNPLElBQUksQ0FBQ0osR0FBR2QsRUFBRSxFQUFFYyxJQUFJO2dCQUNuREssUUFBUTtZQUNUO1FBQ0QsU0FaUVIsb0JBQUFBLHdCQUNBQyxvQkFBQUE7SUFZVDtBQUNEIn0=