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
import { ApiError } from "../../error.js";
export const meta = {
    requireCredential: true,
    kind: 'write:account',
    errors: {
        noSuchGame: {
            message: 'No such game.',
            code: 'NO_SUCH_GAME',
            id: 'ace0b11f-e0a6-4076-a30d-e8284c81b2df'
        },
        alreadyEnded: {
            message: 'That game has already ended.',
            code: 'ALREADY_ENDED',
            id: '6c2ad4a6-cbf1-4a5b-b187-b772826cfc6d'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '6e04164b-a992-4c93-8489-2123069973e1'
        }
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
    constructor(reversiService){
        super(meta, paramDef, async (ps, me)=>{
            const game = await this.reversiService.get(ps.gameId);
            if (game == null) {
                throw new ApiError(meta.errors.noSuchGame);
            }
            if (game.isEnded) {
                throw new ApiError(meta.errors.alreadyEnded);
            }
            if (game.user1Id !== me.id && game.user2Id !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            await this.reversiService.surrender(game.id, me);
        }), this.reversiService = reversiService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ReversiService === "undefined" ? Object : ReversiService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXZlcnNpL3N1cnJlbmRlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUmV2ZXJzaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmV2ZXJzaVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6YWNjb3VudCcsXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoR2FtZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZ2FtZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfR0FNRScsXG5cdFx0XHRpZDogJ2FjZTBiMTFmLWUwYTYtNDA3Ni1hMzBkLWU4Mjg0YzgxYjJkZicsXG5cdFx0fSxcblxuXHRcdGFscmVhZHlFbmRlZDoge1xuXHRcdFx0bWVzc2FnZTogJ1RoYXQgZ2FtZSBoYXMgYWxyZWFkeSBlbmRlZC4nLFxuXHRcdFx0Y29kZTogJ0FMUkVBRFlfRU5ERUQnLFxuXHRcdFx0aWQ6ICc2YzJhZDRhNi1jYmYxLTRhNWItYjE4Ny1iNzcyODI2Y2ZjNmQnLFxuXHRcdH0sXG5cblx0XHRhY2Nlc3NEZW5pZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdBY2Nlc3MgZGVuaWVkLicsXG5cdFx0XHRjb2RlOiAnQUNDRVNTX0RFTklFRCcsXG5cdFx0XHRpZDogJzZlMDQxNjRiLWE5OTItNGM5My04NDg5LTIxMjMwNjk5NzNlMScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRnYW1lSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2dhbWVJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcmV2ZXJzaVNlcnZpY2U6IFJldmVyc2lTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZ2FtZSA9IGF3YWl0IHRoaXMucmV2ZXJzaVNlcnZpY2UuZ2V0KHBzLmdhbWVJZCk7XG5cblx0XHRcdGlmIChnYW1lID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEdhbWUpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoZ2FtZS5pc0VuZGVkKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5hbHJlYWR5RW5kZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoKGdhbWUudXNlcjFJZCAhPT0gbWUuaWQpICYmIChnYW1lLnVzZXIySWQgIT09IG1lLmlkKSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuYWNjZXNzRGVuaWVkKTtcblx0XHRcdH1cblxuXHRcdFx0YXdhaXQgdGhpcy5yZXZlcnNpU2VydmljZS5zdXJyZW5kZXIoZ2FtZS5pZCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUmV2ZXJzaVNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hHYW1lIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImFscmVhZHlFbmRlZCIsImFjY2Vzc0RlbmllZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJnYW1lSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsInJldmVyc2lTZXJ2aWNlIiwicHMiLCJtZSIsImdhbWUiLCJnZXQiLCJpc0VuZGVkIiwidXNlcjFJZCIsInVzZXIySWQiLCJzdXJyZW5kZXIiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxjQUFjLFFBQVEscUNBQTJCO0FBQzFELFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsY0FBYztZQUNiSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLGNBQWM7WUFDYkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUcsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLFFBQVE7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDaEQ7SUFDQUMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNsQjs7SUFDNUIsWUFDQyxBQUFRbUIsY0FBOEIsQ0FDckM7UUFDRCxLQUFLLENBQUNoQixNQUFNVSxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU1DLE9BQU8sTUFBTSxJQUFJLENBQUNILGNBQWMsQ0FBQ0ksR0FBRyxDQUFDSCxHQUFHSixNQUFNO1lBRXBELElBQUlNLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJcEIsU0FBU0MsS0FBS0csTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsSUFBSWUsS0FBS0UsT0FBTyxFQUFFO2dCQUNqQixNQUFNLElBQUl0QixTQUFTQyxLQUFLRyxNQUFNLENBQUNLLFlBQVk7WUFDNUM7WUFFQSxJQUFJLEFBQUNXLEtBQUtHLE9BQU8sS0FBS0osR0FBR1gsRUFBRSxJQUFNWSxLQUFLSSxPQUFPLEtBQUtMLEdBQUdYLEVBQUUsRUFBRztnQkFDekQsTUFBTSxJQUFJUixTQUFTQyxLQUFLRyxNQUFNLENBQUNNLFlBQVk7WUFDNUM7WUFFQSxNQUFNLElBQUksQ0FBQ08sY0FBYyxDQUFDUSxTQUFTLENBQUNMLEtBQUtaLEVBQUUsRUFBRVc7UUFDOUMsU0FsQlFGLGlCQUFBQTtJQW1CVDtBQUNEIn0=