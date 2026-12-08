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
import ms from "ms";
import { Endpoint } from "../../endpoint-base.js";
import { QueueService } from "../../../../core/QueueService.js";
import { AccountMoveService } from "../../../../core/AccountMoveService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    secure: true,
    requireCredential: true,
    requiredRolePolicy: 'canImportMuting',
    prohibitMoved: true,
    limit: {
        duration: ms('1hour'),
        max: 1
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'e674141e-bd2a-ba85-e616-aefb187c9c2a'
        },
        unexpectedFileType: {
            message: 'We need csv file.',
            code: 'UNEXPECTED_FILE_TYPE',
            id: '568c6e42-c86c-ba09-c004-517f83f9f1a8'
        },
        tooBigFile: {
            message: 'That file is too big.',
            code: 'TOO_BIG_FILE',
            id: '9b4ada6d-d7f7-0472-0713-4f558bd1ec9c'
        },
        emptyFile: {
            message: 'That file is empty.',
            code: 'EMPTY_FILE',
            id: 'd2f12af1-e7b4-feac-86a3-519548f2728e'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        fileId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'fileId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    queueService;
    accountMoveService;
    constructor(driveFilesRepository, queueService, accountMoveService){
        super(meta, paramDef, async (ps, me)=>{
            const file = await this.driveFilesRepository.findOneBy({
                id: ps.fileId,
                userId: me.id
            });
            if (file == null) throw new ApiError(meta.errors.noSuchFile);
            //if (!file.type.endsWith('/csv')) throw new ApiError(meta.errors.unexpectedFileType);
            if (file.size === 0) throw new ApiError(meta.errors.emptyFile);
            const checkMoving = await this.accountMoveService.validateAlsoKnownAs(me, (old, src)=>!!src.movedAt && src.movedAt.getTime() + 1000 * 60 * 60 * 2 > Date.now(), true);
            if (checkMoving ? file.size > 32 * 1024 * 1024 : file.size > 64 * 1024) throw new ApiError(meta.errors.tooBigFile);
            this.queueService.createImportMutingJob(me, file.id);
        }), this.driveFilesRepository = driveFilesRepository, this.queueService = queueService, this.accountMoveService = accountMoveService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof AccountMoveService === "undefined" ? Object : AccountMoveService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2ltcG9ydC1tdXRpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXVlU2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWV1ZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQWNjb3VudE1vdmVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0FjY291bnRNb3ZlU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IERyaXZlRmlsZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHNlY3VyZTogdHJ1ZSxcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVkUm9sZVBvbGljeTogJ2NhbkltcG9ydE11dGluZycsXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0bGltaXQ6IHtcblx0XHRkdXJhdGlvbjogbXMoJzFob3VyJyksXG5cdFx0bWF4OiAxLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEZpbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGZpbGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZJTEUnLFxuXHRcdFx0aWQ6ICdlNjc0MTQxZS1iZDJhLWJhODUtZTYxNi1hZWZiMTg3YzljMmEnLFxuXHRcdH0sXG5cblx0XHR1bmV4cGVjdGVkRmlsZVR5cGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdXZSBuZWVkIGNzdiBmaWxlLicsXG5cdFx0XHRjb2RlOiAnVU5FWFBFQ1RFRF9GSUxFX1RZUEUnLFxuXHRcdFx0aWQ6ICc1NjhjNmU0Mi1jODZjLWJhMDktYzAwNC01MTdmODNmOWYxYTgnLFxuXHRcdH0sXG5cblx0XHR0b29CaWdGaWxlOiB7XG5cdFx0XHRtZXNzYWdlOiAnVGhhdCBmaWxlIGlzIHRvbyBiaWcuJyxcblx0XHRcdGNvZGU6ICdUT09fQklHX0ZJTEUnLFxuXHRcdFx0aWQ6ICc5YjRhZGE2ZC1kN2Y3LTA0NzItMDcxMy00ZjU1OGJkMWVjOWMnLFxuXHRcdH0sXG5cblx0XHRlbXB0eUZpbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdUaGF0IGZpbGUgaXMgZW1wdHkuJyxcblx0XHRcdGNvZGU6ICdFTVBUWV9GSUxFJyxcblx0XHRcdGlkOiAnZDJmMTJhZjEtZTdiNC1mZWFjLTg2YTMtNTE5NTQ4ZjI3MjhlJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGZpbGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZmlsZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgcXVldWVTZXJ2aWNlOiBRdWV1ZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBhY2NvdW50TW92ZVNlcnZpY2U6IEFjY291bnRNb3ZlU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZpbGUgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7IGlkOiBwcy5maWxlSWQsIHVzZXJJZDogbWUuaWQgfSk7XG5cblx0XHRcdGlmIChmaWxlID09IG51bGwpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGaWxlKTtcblx0XHRcdC8vaWYgKCFmaWxlLnR5cGUuZW5kc1dpdGgoJy9jc3YnKSkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnVuZXhwZWN0ZWRGaWxlVHlwZSk7XG5cdFx0XHRpZiAoZmlsZS5zaXplID09PSAwKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZW1wdHlGaWxlKTtcblxuXHRcdFx0Y29uc3QgY2hlY2tNb3ZpbmcgPSBhd2FpdCB0aGlzLmFjY291bnRNb3ZlU2VydmljZS52YWxpZGF0ZUFsc29Lbm93bkFzKFxuXHRcdFx0XHRtZSxcblx0XHRcdFx0KG9sZCwgc3JjKSA9PiAhIXNyYy5tb3ZlZEF0ICYmIHNyYy5tb3ZlZEF0LmdldFRpbWUoKSArIDEwMDAgKiA2MCAqIDYwICogMiA+IERhdGUubm93KCksXG5cdFx0XHRcdHRydWUsXG5cdFx0XHQpO1xuXHRcdFx0aWYgKGNoZWNrTW92aW5nID8gZmlsZS5zaXplID4gMzIgKiAxMDI0ICogMTAyNCA6IGZpbGUuc2l6ZSA+IDY0ICogMTAyNCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnRvb0JpZ0ZpbGUpO1xuXG5cdFx0XHR0aGlzLnF1ZXVlU2VydmljZS5jcmVhdGVJbXBvcnRNdXRpbmdKb2IobWUsIGZpbGUuaWQpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1zIiwiRW5kcG9pbnQiLCJRdWV1ZVNlcnZpY2UiLCJBY2NvdW50TW92ZVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInNlY3VyZSIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZWRSb2xlUG9saWN5IiwicHJvaGliaXRNb3ZlZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJub1N1Y2hGaWxlIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsInVuZXhwZWN0ZWRGaWxlVHlwZSIsInRvb0JpZ0ZpbGUiLCJlbXB0eUZpbGUiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiZmlsZUlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsInF1ZXVlU2VydmljZSIsImFjY291bnRNb3ZlU2VydmljZSIsInBzIiwibWUiLCJmaWxlIiwiZmluZE9uZUJ5IiwidXNlcklkIiwic2l6ZSIsImNoZWNrTW92aW5nIiwidmFsaWRhdGVBbHNvS25vd25BcyIsIm9sZCIsInNyYyIsIm1vdmVkQXQiLCJnZXRUaW1lIiwiRGF0ZSIsIm5vdyIsImNyZWF0ZUltcG9ydE11dGluZ0pvYiJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsWUFBWSxRQUFRLG1DQUF5QjtBQUN0RCxTQUFTQyxrQkFBa0IsUUFBUSx5Q0FBK0I7QUFFbEUsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsUUFBUTtJQUNSQyxtQkFBbUI7SUFDbkJDLG9CQUFvQjtJQUNwQkMsZUFBZTtJQUVmQyxPQUFPO1FBQ05DLFVBQVVaLEdBQUc7UUFDYmEsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMsWUFBWTtZQUNYQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLG9CQUFvQjtZQUNuQkgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxZQUFZO1lBQ1hKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUcsV0FBVztZQUNWTCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNSSxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsUUFBUTtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUNoRDtJQUNBQyxVQUFVO1FBQUM7S0FBUztBQUNyQixFQUFXO0FBR1gsZUFBZSxxQkFBYzFCOzs7O0lBQzVCLFlBQ0MsQUFDUTJCLG9CQUEwQyxFQUVsRCxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUN4QixNQUFNZ0IsVUFBVSxPQUFPUyxJQUFJQztZQUNoQyxNQUFNQyxPQUFPLE1BQU0sSUFBSSxDQUFDTCxvQkFBb0IsQ0FBQ00sU0FBUyxDQUFDO2dCQUFFaEIsSUFBSWEsR0FBR04sTUFBTTtnQkFBRVUsUUFBUUgsR0FBR2QsRUFBRTtZQUFDO1lBRXRGLElBQUllLFFBQVEsTUFBTSxNQUFNLElBQUk1QixTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFVBQVU7WUFDM0Qsc0ZBQXNGO1lBQ3RGLElBQUlrQixLQUFLRyxJQUFJLEtBQUssR0FBRyxNQUFNLElBQUkvQixTQUFTQyxLQUFLUSxNQUFNLENBQUNPLFNBQVM7WUFFN0QsTUFBTWdCLGNBQWMsTUFBTSxJQUFJLENBQUNQLGtCQUFrQixDQUFDUSxtQkFBbUIsQ0FDcEVOLElBQ0EsQ0FBQ08sS0FBS0MsTUFBUSxDQUFDLENBQUNBLElBQUlDLE9BQU8sSUFBSUQsSUFBSUMsT0FBTyxDQUFDQyxPQUFPLEtBQUssT0FBTyxLQUFLLEtBQUssSUFBSUMsS0FBS0MsR0FBRyxJQUNwRjtZQUVELElBQUlQLGNBQWNKLEtBQUtHLElBQUksR0FBRyxLQUFLLE9BQU8sT0FBT0gsS0FBS0csSUFBSSxHQUFHLEtBQUssTUFBTSxNQUFNLElBQUkvQixTQUFTQyxLQUFLUSxNQUFNLENBQUNNLFVBQVU7WUFFakgsSUFBSSxDQUFDUyxZQUFZLENBQUNnQixxQkFBcUIsQ0FBQ2IsSUFBSUMsS0FBS2YsRUFBRTtRQUNwRCxTQXBCUVUsdUJBQUFBLDJCQUVBQyxlQUFBQSxtQkFDQUMscUJBQUFBO0lBa0JUO0FBQ0Q7OzsyQkF2QmFGIn0=