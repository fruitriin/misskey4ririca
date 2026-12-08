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
import { DI } from "../../../../di-symbols.js";
import { ModerationLogService } from "../../../../core/ModerationLogService.js";
import { RoleService } from "../../../../core/RoleService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'flashs'
    ],
    requireCredential: true,
    kind: 'write:flash',
    errors: {
        noSuchFlash: {
            message: 'No such flash.',
            code: 'NO_SUCH_FLASH',
            id: 'de1623ef-bbb3-4289-a71e-14cfa83d9740'
        },
        accessDenied: {
            message: 'Access denied.',
            code: 'ACCESS_DENIED',
            id: '1036ad7b-9f92-4fff-89c3-0e50dc941704'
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
    usersRepository;
    moderationLogService;
    roleService;
    constructor(flashsRepository, usersRepository, moderationLogService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const flash = await this.flashsRepository.findOneBy({
                id: ps.flashId
            });
            if (flash == null) {
                throw new ApiError(meta.errors.noSuchFlash);
            }
            if (!await this.roleService.isModerator(me) && flash.userId !== me.id) {
                throw new ApiError(meta.errors.accessDenied);
            }
            await this.flashsRepository.delete(flash.id);
            if (flash.userId !== me.id) {
                const user = await this.usersRepository.findOneByOrFail({
                    id: flash.userId
                });
                this.moderationLogService.log(me, 'deleteFlash', {
                    flashId: flash.id,
                    flashUserId: flash.userId,
                    flashUserUsername: user.username,
                    flash
                });
            }
        }), this.flashsRepository = flashsRepository, this.usersRepository = usersRepository, this.moderationLogService = moderationLogService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.flashsRepository)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof FlashsRepository === "undefined" ? Object : FlashsRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof ModerationLogService === "undefined" ? Object : ModerationLogService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mbGFzaC9kZWxldGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgRmxhc2hzUmVwb3NpdG9yeSwgVXNlcnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IE1vZGVyYXRpb25Mb2dTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL01vZGVyYXRpb25Mb2dTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJvbGVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JvbGVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydmbGFzaHMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Zmxhc2gnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEZsYXNoOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBmbGFzaC4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRkxBU0gnLFxuXHRcdFx0aWQ6ICdkZTE2MjNlZi1iYmIzLTQyODktYTcxZS0xNGNmYTgzZDk3NDAnLFxuXHRcdH0sXG5cblx0XHRhY2Nlc3NEZW5pZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdBY2Nlc3MgZGVuaWVkLicsXG5cdFx0XHRjb2RlOiAnQUNDRVNTX0RFTklFRCcsXG5cdFx0XHRpZDogJzEwMzZhZDdiLTlmOTItNGZmZi04OWMzLTBlNTBkYzk0MTcwNCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRmbGFzaElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydmbGFzaElkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5mbGFzaHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZmxhc2hzUmVwb3NpdG9yeTogRmxhc2hzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlcnNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlcnNSZXBvc2l0b3J5OiBVc2Vyc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIG1vZGVyYXRpb25Mb2dTZXJ2aWNlOiBNb2RlcmF0aW9uTG9nU2VydmljZSxcblx0XHRwcml2YXRlIHJvbGVTZXJ2aWNlOiBSb2xlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZsYXNoID0gYXdhaXQgdGhpcy5mbGFzaHNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5mbGFzaElkIH0pO1xuXG5cdFx0XHRpZiAoZmxhc2ggPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmxhc2gpO1xuXHRcdFx0fVxuXG5cdFx0XHRpZiAoIWF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3IobWUpICYmIGZsYXNoLnVzZXJJZCAhPT0gbWUuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuZmxhc2hzUmVwb3NpdG9yeS5kZWxldGUoZmxhc2guaWQpO1xuXG5cdFx0XHRpZiAoZmxhc2gudXNlcklkICE9PSBtZS5pZCkge1xuXHRcdFx0XHRjb25zdCB1c2VyID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgaWQ6IGZsYXNoLnVzZXJJZCB9KTtcblx0XHRcdFx0dGhpcy5tb2RlcmF0aW9uTG9nU2VydmljZS5sb2cobWUsICdkZWxldGVGbGFzaCcsIHtcblx0XHRcdFx0XHRmbGFzaElkOiBmbGFzaC5pZCxcblx0XHRcdFx0XHRmbGFzaFVzZXJJZDogZmxhc2gudXNlcklkLFxuXHRcdFx0XHRcdGZsYXNoVXNlclVzZXJuYW1lOiB1c2VyLnVzZXJuYW1lLFxuXHRcdFx0XHRcdGZsYXNoLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiTW9kZXJhdGlvbkxvZ1NlcnZpY2UiLCJSb2xlU2VydmljZSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJub1N1Y2hGbGFzaCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhY2Nlc3NEZW5pZWQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZmxhc2hJZCIsImZvcm1hdCIsInJlcXVpcmVkIiwiZmxhc2hzUmVwb3NpdG9yeSIsInVzZXJzUmVwb3NpdG9yeSIsIm1vZGVyYXRpb25Mb2dTZXJ2aWNlIiwicm9sZVNlcnZpY2UiLCJwcyIsIm1lIiwiZmxhc2giLCJmaW5kT25lQnkiLCJpc01vZGVyYXRvciIsInVzZXJJZCIsImRlbGV0ZSIsInVzZXIiLCJmaW5kT25lQnlPckZhaWwiLCJsb2ciLCJmbGFzaFVzZXJJZCIsImZsYXNoVXNlclVzZXJuYW1lIiwidXNlcm5hbWUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxvQkFBb0IsUUFBUSwyQ0FBaUM7QUFDdEUsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVM7SUFFaEJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxRQUFRO1FBQ1BDLGFBQWE7WUFDWkMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBQyxjQUFjO1lBQ2JILFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxTQUFTO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2pEO0lBQ0FDLFVBQVU7UUFBQztLQUFVO0FBQ3RCLEVBQVc7QUFHWCxlQUFlLHFCQUFjcEI7Ozs7O0lBQzVCLFlBQ0MsQUFDUXFCLGdCQUFrQyxFQUUxQyxBQUNRQyxlQUFnQyxFQUV4QyxBQUFRQyxvQkFBMEMsRUFDbEQsQUFBUUMsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUNuQixNQUFNVSxVQUFVLE9BQU9VLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsTUFBTSxJQUFJLENBQUNOLGdCQUFnQixDQUFDTyxTQUFTLENBQUM7Z0JBQUVmLElBQUlZLEdBQUdQLE9BQU87WUFBQztZQUVyRSxJQUFJUyxTQUFTLE1BQU07Z0JBQ2xCLE1BQU0sSUFBSXZCLFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0MsV0FBVztZQUMzQztZQUVBLElBQUksQ0FBQyxNQUFNLElBQUksQ0FBQ2MsV0FBVyxDQUFDSyxXQUFXLENBQUNILE9BQU9DLE1BQU1HLE1BQU0sS0FBS0osR0FBR2IsRUFBRSxFQUFFO2dCQUN0RSxNQUFNLElBQUlULFNBQVNDLEtBQUtJLE1BQU0sQ0FBQ0ssWUFBWTtZQUM1QztZQUVBLE1BQU0sSUFBSSxDQUFDTyxnQkFBZ0IsQ0FBQ1UsTUFBTSxDQUFDSixNQUFNZCxFQUFFO1lBRTNDLElBQUljLE1BQU1HLE1BQU0sS0FBS0osR0FBR2IsRUFBRSxFQUFFO2dCQUMzQixNQUFNbUIsT0FBTyxNQUFNLElBQUksQ0FBQ1YsZUFBZSxDQUFDVyxlQUFlLENBQUM7b0JBQUVwQixJQUFJYyxNQUFNRyxNQUFNO2dCQUFDO2dCQUMzRSxJQUFJLENBQUNQLG9CQUFvQixDQUFDVyxHQUFHLENBQUNSLElBQUksZUFBZTtvQkFDaERSLFNBQVNTLE1BQU1kLEVBQUU7b0JBQ2pCc0IsYUFBYVIsTUFBTUcsTUFBTTtvQkFDekJNLG1CQUFtQkosS0FBS0ssUUFBUTtvQkFDaENWO2dCQUNEO1lBQ0Q7UUFDRCxTQTlCUU4sbUJBQUFBLHVCQUdBQyxrQkFBQUEsc0JBRUFDLHVCQUFBQSwyQkFDQUMsY0FBQUE7SUF5QlQ7QUFDRDs7OzJCQWpDYUg7MkJBR0FDIn0=