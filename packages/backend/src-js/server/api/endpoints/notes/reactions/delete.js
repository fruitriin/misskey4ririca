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
 */ import ms from "ms";
import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { ReactionService } from "../../../../../core/ReactionService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'reactions',
        'notes'
    ],
    requireCredential: true,
    kind: 'write:reactions',
    limit: {
        duration: ms('1hour'),
        max: 60,
        minInterval: ms('3sec')
    },
    errors: {
        noSuchNote: {
            message: 'No such note.',
            code: 'NO_SUCH_NOTE',
            id: '764d9fce-f9f2-4a0e-92b1-6ceac9a7ad37'
        },
        notReacted: {
            message: 'You are not reacting to that note.',
            code: 'NOT_REACTED',
            id: '92f4426d-4196-4125-aa5b-02943e2ec8fc'
        }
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
    getterService;
    reactionService;
    constructor(getterService, reactionService){
        super(meta, paramDef, async (ps, me)=>{
            const note = await this.getterService.getNote(ps.noteId).catch((err)=>{
                if (err.id === '9725d0ce-ba28-4dde-95a7-2cbb2c15de24') throw new ApiError(meta.errors.noSuchNote);
                throw err;
            });
            await this.reactionService.delete(me, note).catch((err)=>{
                if (err.id === '60527ec9-b4cb-4a88-a6bd-32d3ad26817d') throw new ApiError(meta.errors.notReacted);
                throw err;
            });
        }), this.getterService = getterService, this.reactionService = reactionService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof ReactionService === "undefined" ? Object : ReactionService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9yZWFjdGlvbnMvZGVsZXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgR2V0dGVyU2VydmljZSB9IGZyb20gJ0Avc2VydmVyL2FwaS9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJlYWN0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9SZWFjdGlvblNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3JlYWN0aW9ucycsICdub3RlcyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpyZWFjdGlvbnMnLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogNjAsXG5cdFx0bWluSW50ZXJ2YWw6IG1zKCczc2VjJyksXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoTm90ZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggbm90ZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfTk9URScsXG5cdFx0XHRpZDogJzc2NGQ5ZmNlLWY5ZjItNGEwZS05MmIxLTZjZWFjOWE3YWQzNycsXG5cdFx0fSxcblxuXHRcdG5vdFJlYWN0ZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgYXJlIG5vdCByZWFjdGluZyB0byB0aGF0IG5vdGUuJyxcblx0XHRcdGNvZGU6ICdOT1RfUkVBQ1RFRCcsXG5cdFx0XHRpZDogJzkyZjQ0MjZkLTQxOTYtNDEyNS1hYTViLTAyOTQzZTJlYzhmYycsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRub3RlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ25vdGVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgZ2V0dGVyU2VydmljZTogR2V0dGVyU2VydmljZSxcblx0XHRwcml2YXRlIHJlYWN0aW9uU2VydmljZTogUmVhY3Rpb25TZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3Qgbm90ZSA9IGF3YWl0IHRoaXMuZ2V0dGVyU2VydmljZS5nZXROb3RlKHBzLm5vdGVJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzk3MjVkMGNlLWJhMjgtNGRkZS05NWE3LTJjYmIyYzE1ZGUyNCcpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hOb3RlKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cdFx0XHRhd2FpdCB0aGlzLnJlYWN0aW9uU2VydmljZS5kZWxldGUobWUsIG5vdGUpLmNhdGNoKGVyciA9PiB7XG5cdFx0XHRcdGlmIChlcnIuaWQgPT09ICc2MDUyN2VjOS1iNGNiLTRhODgtYTZiZC0zMmQzYWQyNjgxN2QnKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm90UmVhY3RlZCk7XG5cdFx0XHRcdHRocm93IGVycjtcblx0XHRcdH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsibXMiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJHZXR0ZXJTZXJ2aWNlIiwiUmVhY3Rpb25TZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJtaW5JbnRlcnZhbCIsImVycm9ycyIsIm5vU3VjaE5vdGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwibm90UmVhY3RlZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJub3RlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImdldHRlclNlcnZpY2UiLCJyZWFjdGlvblNlcnZpY2UiLCJwcyIsIm1lIiwibm90ZSIsImdldE5vdGUiLCJjYXRjaCIsImVyciIsImRlbGV0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxhQUFhLFFBQVEsNEJBQWdDO0FBQzlELFNBQVNDLGVBQWUsUUFBUSx5Q0FBNEI7QUFDNUQsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFhO0tBQVE7SUFFNUJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxPQUFPO1FBQ05DLFVBQVVYLEdBQUc7UUFDYlksS0FBSztRQUNMQyxhQUFhYixHQUFHO0lBQ2pCO0lBRUFjLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFlBQVk7WUFDWEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUUsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWN2Qjs7O0lBQzVCLFlBQ0MsQUFBUXdCLGFBQTRCLEVBQ3BDLEFBQVFDLGVBQWdDLENBQ3ZDO1FBQ0QsS0FBSyxDQUFDckIsTUFBTWMsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDSixhQUFhLENBQUNLLE9BQU8sQ0FBQ0gsR0FBR0wsTUFBTSxFQUFFUyxLQUFLLENBQUNDLENBQUFBO2dCQUM5RCxJQUFJQSxJQUFJZixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSWIsU0FBU0MsS0FBS1EsTUFBTSxDQUFDQyxVQUFVO2dCQUNoRyxNQUFNa0I7WUFDUDtZQUNBLE1BQU0sSUFBSSxDQUFDTixlQUFlLENBQUNPLE1BQU0sQ0FBQ0wsSUFBSUMsTUFBTUUsS0FBSyxDQUFDQyxDQUFBQTtnQkFDakQsSUFBSUEsSUFBSWYsRUFBRSxLQUFLLHdDQUF3QyxNQUFNLElBQUliLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ0ssVUFBVTtnQkFDaEcsTUFBTWM7WUFDUDtRQUNELFNBWlFQLGdCQUFBQSxvQkFDQUMsa0JBQUFBO0lBWVQ7QUFDRCJ9