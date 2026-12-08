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
    prohibitMoved: true,
    kind: 'write:account',
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '56734f8b-3928-431e-bf80-6ff87df40cb3'
        },
        pinLimitExceeded: {
            message: 'You can not pin notes any more.',
            code: 'PIN_LIMIT_EXCEEDED',
            id: '72dab508-c64d-498f-8740-a8eec1ba385a'
        },
        alreadyPinned: {
            message: 'That note has already been pinned.',
            code: 'ALREADY_PINNED',
            id: '8b18c2b7-68fe-4edb-9892-c0cbaeb6c913'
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
            await this.notePiningService.addPinned(me, ps.noteId).catch((err)=>{
                if (err.id === '70c4e51f-5bea-449c-a030-53bee3cce202') throw new ApiError(meta.errors.noSuchNote);
                if (err.id === '15a018eb-58e5-4da1-93be-330fcc5e4e1a') throw new ApiError(meta.errors.pinLimitExceeded);
                if (err.id === '23f0cf4e-59a3-4276-a91d-61a5891c1514') throw new ApiError(meta.errors.alreadyPinned);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3Bpbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgVXNlckVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvVXNlckVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgTm90ZVBpbmluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvTm90ZVBpbmluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FjY291bnQnLCAnbm90ZXMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URScsXG5cdFx0XHRpZDogJzU2NzM0ZjhiLTM5MjgtNDMxZS1iZjgwLTZmZjg3ZGY0MGNiMycsXG5cdFx0fSxcblxuXHRcdHBpbkxpbWl0RXhjZWVkZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2FuIG5vdCBwaW4gbm90ZXMgYW55IG1vcmUuJyxcblx0XHRcdGNvZGU6ICdQSU5fTElNSVRfRVhDRUVERUQnLFxuXHRcdFx0aWQ6ICc3MmRhYjUwOC1jNjRkLTQ5OGYtODc0MC1hOGVlYzFiYTM4NWEnLFxuXHRcdH0sXG5cblx0XHRhbHJlYWR5UGlubmVkOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGhhdCBub3RlIGhhcyBhbHJlYWR5IGJlZW4gcGlubmVkLicsXG5cdFx0XHRjb2RlOiAnQUxSRUFEWV9QSU5ORUQnLFxuXHRcdFx0aWQ6ICc4YjE4YzJiNy02OGZlLTRlZGItOTg5Mi1jMGNiYWViNmM5MTMnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnTWVEZXRhaWxlZCcsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0bm90ZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydub3RlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHVzZXJFbnRpdHlTZXJ2aWNlOiBVc2VyRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIG5vdGVQaW5pbmdTZXJ2aWNlOiBOb3RlUGluaW5nU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMubm90ZVBpbmluZ1NlcnZpY2UuYWRkUGlubmVkKG1lLCBwcy5ub3RlSWQpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICc3MGM0ZTUxZi01YmVhLTQ0OWMtYTAzMC01M2JlZTNjY2UyMDInKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoTm90ZSk7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcxNWEwMThlYi01OGU1LTRkYTEtOTNiZS0zMzBmY2M1ZTRlMWEnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMucGluTGltaXRFeGNlZWRlZCk7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICcyM2YwY2Y0ZS01OWEzLTQyNzYtYTkxZC02MWE1ODkxYzE1MTQnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWxyZWFkeVBpbm5lZCk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrKG1lLmlkLCBtZSwge1xuXHRcdFx0XHRzY2hlbWE6ICdNZURldGFpbGVkJyxcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJOb3RlUGluaW5nU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwiZXJyb3JzIiwibm9TdWNoTm90ZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwaW5MaW1pdEV4Y2VlZGVkIiwiYWxyZWFkeVBpbm5lZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibm90ZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJ1c2VyRW50aXR5U2VydmljZSIsIm5vdGVQaW5pbmdTZXJ2aWNlIiwicHMiLCJtZSIsImFkZFBpbm5lZCIsImNhdGNoIiwiZXJyIiwicGFjayIsInNjaGVtYSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLGlEQUF1QztBQUN6RSxTQUFTQyxpQkFBaUIsUUFBUSx3Q0FBOEI7QUFDaEUsU0FBU0MsUUFBUSxRQUFRLGlCQUFpQjtBQUUxQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFXO0tBQVE7SUFFMUJDLG1CQUFtQjtJQUNuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLGtCQUFrQjtZQUNqQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxlQUFlO1lBQ2RKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBRyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsUUFBUTtZQUFFTixNQUFNO1lBQVVPLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBY3pCOzs7SUFDNUIsWUFDQyxBQUFRMEIsaUJBQW9DLEVBQzVDLEFBQVFDLGlCQUFvQyxDQUMzQztRQUNELEtBQUssQ0FBQ3ZCLE1BQU1pQixVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU0sSUFBSSxDQUFDRixpQkFBaUIsQ0FBQ0csU0FBUyxDQUFDRCxJQUFJRCxHQUFHTCxNQUFNLEVBQUVRLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQzNELElBQUlBLElBQUluQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVYsU0FBU0MsS0FBS0ssTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxJQUFJc0IsSUFBSW5CLEVBQUUsS0FBSyx3Q0FBd0MsTUFBTSxJQUFJVixTQUFTQyxLQUFLSyxNQUFNLENBQUNLLGdCQUFnQjtnQkFDdEcsSUFBSWtCLElBQUluQixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSVYsU0FBU0MsS0FBS0ssTUFBTSxDQUFDTSxhQUFhO2dCQUNuRyxNQUFNaUI7WUFDUDtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNOLGlCQUFpQixDQUFDTyxJQUFJLENBQUNKLEdBQUdoQixFQUFFLEVBQUVnQixJQUFJO2dCQUNuREssUUFBUTtZQUNUO1FBQ0QsU0FkUVIsb0JBQUFBLHdCQUNBQyxvQkFBQUE7SUFjVDtBQUNEIn0=