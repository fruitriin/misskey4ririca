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
export const meta = {
    errors: {
        noSuchGame: {
            message: 'No such game.',
            code: 'NO_SUCH_GAME',
            id: '8fb05624-b525-43dd-90f7-511852bdfeee'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        properties: {
            desynced: {
                type: 'boolean'
            },
            game: {
                type: 'object',
                optional: true,
                nullable: true,
                ref: 'ReversiGameDetailed'
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        gameId: {
            type: 'string',
            format: 'misskey:id'
        },
        crc32: {
            type: 'string'
        }
    },
    required: [
        'gameId',
        'crc32'
    ]
};
export default class _class extends Endpoint {
    reversiService;
    reversiGameEntityService;
    constructor(reversiService, reversiGameEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const game = await this.reversiService.checkCrc(ps.gameId, ps.crc32);
            if (game) {
                return {
                    desynced: true,
                    game: await this.reversiGameEntityService.packDetail(game)
                };
            } else {
                return {
                    desynced: false
                };
            }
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXZlcnNpL3ZlcmlmeS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUmV2ZXJzaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmV2ZXJzaVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1JldmVyc2lHYW1lRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEdhbWU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGdhbWUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0dBTUUnLFxuXHRcdFx0aWQ6ICc4ZmIwNTYyNC1iNTI1LTQzZGQtOTBmNy01MTE4NTJiZGZlZWUnLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cHJvcGVydGllczoge1xuXHRcdFx0ZGVzeW5jZWQ6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0XHRnYW1lOiB7XG5cdFx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdHJlZjogJ1JldmVyc2lHYW1lRGV0YWlsZWQnLFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGdhbWVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRjcmMzMjogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydnYW1lSWQnLCAnY3JjMzInXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHJldmVyc2lTZXJ2aWNlOiBSZXZlcnNpU2VydmljZSxcblx0XHRwcml2YXRlIHJldmVyc2lHYW1lRW50aXR5U2VydmljZTogUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgZ2FtZSA9IGF3YWl0IHRoaXMucmV2ZXJzaVNlcnZpY2UuY2hlY2tDcmMocHMuZ2FtZUlkLCBwcy5jcmMzMik7XG5cdFx0XHRpZiAoZ2FtZSkge1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdGRlc3luY2VkOiB0cnVlLFxuXHRcdFx0XHRcdGdhbWU6IGF3YWl0IHRoaXMucmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlLnBhY2tEZXRhaWwoZ2FtZSksXG5cdFx0XHRcdH07XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRyZXR1cm4ge1xuXHRcdFx0XHRcdGRlc3luY2VkOiBmYWxzZSxcblx0XHRcdFx0fTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlJldmVyc2lTZXJ2aWNlIiwiUmV2ZXJzaUdhbWVFbnRpdHlTZXJ2aWNlIiwibWV0YSIsImVycm9ycyIsIm5vU3VjaEdhbWUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJwcm9wZXJ0aWVzIiwiZGVzeW5jZWQiLCJnYW1lIiwicmVmIiwicGFyYW1EZWYiLCJnYW1lSWQiLCJmb3JtYXQiLCJjcmMzMiIsInJlcXVpcmVkIiwicmV2ZXJzaVNlcnZpY2UiLCJyZXZlcnNpR2FtZUVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDcmMiLCJwYWNrRGV0YWlsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBQzVDLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsY0FBYyxRQUFRLHFDQUEyQjtBQUMxRCxTQUFTQyx3QkFBd0IsUUFBUSx3REFBOEM7QUFHdkYsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLFlBQVk7WUFDWEMsVUFBVTtnQkFBRUosTUFBTTtZQUFVO1lBQzVCSyxNQUFNO2dCQUNMTCxNQUFNO2dCQUNOQyxVQUFVO2dCQUFNQyxVQUFVO2dCQUMxQkksS0FBSztZQUNOO1FBQ0Q7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJQLE1BQU07SUFDTkcsWUFBWTtRQUNYSyxRQUFRO1lBQUVSLE1BQU07WUFBVVMsUUFBUTtRQUFhO1FBQy9DQyxPQUFPO1lBQUVWLE1BQU07UUFBUztJQUN6QjtJQUNBVyxVQUFVO1FBQUM7UUFBVTtLQUFRO0FBQzlCLEVBQVc7QUFHWCxlQUFlLHFCQUFjckI7OztJQUM1QixZQUNDLEFBQVFzQixjQUE4QixFQUN0QyxBQUFRQyx3QkFBa0QsQ0FDekQ7UUFDRCxLQUFLLENBQUNwQixNQUFNYyxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU1WLE9BQU8sTUFBTSxJQUFJLENBQUNPLGNBQWMsQ0FBQ0ksUUFBUSxDQUFDRixHQUFHTixNQUFNLEVBQUVNLEdBQUdKLEtBQUs7WUFDbkUsSUFBSUwsTUFBTTtnQkFDVCxPQUFPO29CQUNORCxVQUFVO29CQUNWQyxNQUFNLE1BQU0sSUFBSSxDQUFDUSx3QkFBd0IsQ0FBQ0ksVUFBVSxDQUFDWjtnQkFDdEQ7WUFDRCxPQUFPO2dCQUNOLE9BQU87b0JBQ05ELFVBQVU7Z0JBQ1g7WUFDRDtRQUNELFNBZlFRLGlCQUFBQSxxQkFDQUMsMkJBQUFBO0lBZVQ7QUFDRCJ9