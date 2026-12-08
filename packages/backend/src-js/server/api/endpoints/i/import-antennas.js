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
import { DI } from "../../../../di-symbols.js";
import { RoleService } from "../../../../core/RoleService.js";
import { DownloadService } from "../../../../core/DownloadService.js";
import { ApiError } from "../../error.js";
export const meta = {
    secure: true,
    requireCredential: true,
    requiredRolePolicy: 'canImportAntennas',
    prohibitMoved: true,
    limit: {
        duration: ms('1hour'),
        max: 1
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: '3b71d086-c3fa-431c-b01d-ded65a777172'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: 'e842c379-8ac7-4cf7-b07a-4d4de7e4671c'
        },
        emptyFile: {
            message: 'That file is empty.',
            code: 'EMPTY_FILE',
            id: '7f60115d-8d93-4b0f-bd0e-3815dcbb389f'
        },
        tooManyAntennas: {
            message: 'You cannot create antenna any more.',
            code: 'TOO_MANY_ANTENNAS',
            id: '600917d4-a4cb-4cc5-8ba8-7ac8ea3c7779'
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
    antennasRepository;
    usersRepository;
    roleService;
    queueService;
    downloadService;
    constructor(driveFilesRepository, antennasRepository, usersRepository, roleService, queueService, downloadService){
        super(meta, paramDef, async (ps, me)=>{
            const userExist = await this.usersRepository.exists({
                where: {
                    id: me.id
                }
            });
            if (!userExist) throw new ApiError(meta.errors.noSuchUser);
            const file = await this.driveFilesRepository.findOneBy({
                id: ps.fileId,
                userId: me.id
            });
            if (file === null) throw new ApiError(meta.errors.noSuchFile);
            if (file.size === 0) throw new ApiError(meta.errors.emptyFile);
            const antennas = JSON.parse(await this.downloadService.downloadTextFile(file.url));
            const currentAntennasCount = await this.antennasRepository.countBy({
                userId: me.id
            });
            if (currentAntennasCount + antennas.length >= (await this.roleService.getUserPolicies(me.id)).antennaLimit) {
                throw new ApiError(meta.errors.tooManyAntennas);
            }
            this.queueService.createImportAntennasJob(me, antennas);
        }), this.driveFilesRepository = driveFilesRepository, this.antennasRepository = antennasRepository, this.usersRepository = usersRepository, this.roleService = roleService, this.queueService = queueService, this.downloadService = downloadService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_param(1, Inject(DI.antennasRepository)),
    _ts_param(2, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof RoleService === "undefined" ? Object : RoleService,
        typeof QueueService === "undefined" ? Object : QueueService,
        typeof DownloadService === "undefined" ? Object : DownloadService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2ltcG9ydC1hbnRlbm5hcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IG1zIGZyb20gJ21zJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUXVldWVTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1F1ZXVlU2VydmljZS5qcyc7XG5pbXBvcnQgdHlwZSB7IEFudGVubmFzUmVwb3NpdG9yeSwgRHJpdmVGaWxlc1JlcG9zaXRvcnksIFVzZXJzUmVwb3NpdG9yeSwgTWlBbnRlbm5hIGFzIF9BbnRlbm5hIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBEb3dubG9hZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRG93bmxvYWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0c2VjdXJlOiB0cnVlLFxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZWRSb2xlUG9saWN5OiAnY2FuSW1wb3J0QW50ZW5uYXMnLFxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMSxcblx0fSxcblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJzNiNzFkMDg2LWMzZmEtNDMxYy1iMDFkLWRlZDY1YTc3NzE3MicsXG5cdFx0fSxcblx0XHRub1N1Y2hVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9VU0VSJyxcblx0XHRcdGlkOiAnZTg0MmMzNzktOGFjNy00Y2Y3LWIwN2EtNGQ0ZGU3ZTQ2NzFjJyxcblx0XHR9LFxuXHRcdGVtcHR5RmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ1RoYXQgZmlsZSBpcyBlbXB0eS4nLFxuXHRcdFx0Y29kZTogJ0VNUFRZX0ZJTEUnLFxuXHRcdFx0aWQ6ICc3ZjYwMTE1ZC04ZDkzLTRiMGYtYmQwZS0zODE1ZGNiYjM4OWYnLFxuXHRcdH0sXG5cdFx0dG9vTWFueUFudGVubmFzOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbm5vdCBjcmVhdGUgYW50ZW5uYSBhbnkgbW9yZS4nLFxuXHRcdFx0Y29kZTogJ1RPT19NQU5ZX0FOVEVOTkFTJyxcblx0XHRcdGlkOiAnNjAwOTE3ZDQtYTRjYi00Y2M1LThiYTgtN2FjOGVhM2M3Nzc5Jyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGZpbGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnZmlsZUlkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4ge1xuXHRjb25zdHJ1Y3RvciAoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYW50ZW5uYXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYW50ZW5uYXNSZXBvc2l0b3J5OiBBbnRlbm5hc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0XHRwcml2YXRlIGRvd25sb2FkU2VydmljZTogRG93bmxvYWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgdXNlckV4aXN0ID0gYXdhaXQgdGhpcy51c2Vyc1JlcG9zaXRvcnkuZXhpc3RzKHsgd2hlcmU6IHsgaWQ6IG1lLmlkIH0gfSk7XG5cdFx0XHRpZiAoIXVzZXJFeGlzdCkgdGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFVzZXIpO1xuXHRcdFx0Y29uc3QgZmlsZSA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHsgaWQ6IHBzLmZpbGVJZCwgdXNlcklkOiBtZS5pZCB9KTtcblx0XHRcdGlmIChmaWxlID09PSBudWxsKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmlsZSk7XG5cdFx0XHRpZiAoZmlsZS5zaXplID09PSAwKSB0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMuZW1wdHlGaWxlKTtcblx0XHRcdGNvbnN0IGFudGVubmFzOiAoX0FudGVubmEgJiB7IHVzZXJMaXN0QWNjdHM6IHN0cmluZ1tdIHwgbnVsbCB9KVtdID0gSlNPTi5wYXJzZShhd2FpdCB0aGlzLmRvd25sb2FkU2VydmljZS5kb3dubG9hZFRleHRGaWxlKGZpbGUudXJsKSk7XG5cdFx0XHRjb25zdCBjdXJyZW50QW50ZW5uYXNDb3VudCA9IGF3YWl0IHRoaXMuYW50ZW5uYXNSZXBvc2l0b3J5LmNvdW50QnkoeyB1c2VySWQ6IG1lLmlkIH0pO1xuXHRcdFx0aWYgKGN1cnJlbnRBbnRlbm5hc0NvdW50ICsgYW50ZW5uYXMubGVuZ3RoID49IChhd2FpdCB0aGlzLnJvbGVTZXJ2aWNlLmdldFVzZXJQb2xpY2llcyhtZS5pZCkpLmFudGVubmFMaW1pdCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMudG9vTWFueUFudGVubmFzKTtcblx0XHRcdH1cblx0XHRcdHRoaXMucXVldWVTZXJ2aWNlLmNyZWF0ZUltcG9ydEFudGVubmFzSm9iKG1lLCBhbnRlbm5hcyk7XG5cdFx0fSk7XG5cdH1cbn1cblxuZXhwb3J0IHR5cGUgQW50ZW5uYSA9IChfQW50ZW5uYSAmIHsgdXNlckxpc3RBY2N0czogc3RyaW5nW10gfCBudWxsIH0pW107XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIm1zIiwiRW5kcG9pbnQiLCJRdWV1ZVNlcnZpY2UiLCJESSIsIlJvbGVTZXJ2aWNlIiwiRG93bmxvYWRTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwic2VjdXJlIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlZFJvbGVQb2xpY3kiLCJwcm9oaWJpdE1vdmVkIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsImVycm9ycyIsIm5vU3VjaEZpbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwibm9TdWNoVXNlciIsImVtcHR5RmlsZSIsInRvb01hbnlBbnRlbm5hcyIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJmaWxlSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiYW50ZW5uYXNSZXBvc2l0b3J5IiwidXNlcnNSZXBvc2l0b3J5Iiwicm9sZVNlcnZpY2UiLCJxdWV1ZVNlcnZpY2UiLCJkb3dubG9hZFNlcnZpY2UiLCJwcyIsIm1lIiwidXNlckV4aXN0IiwiZXhpc3RzIiwid2hlcmUiLCJmaWxlIiwiZmluZE9uZUJ5IiwidXNlcklkIiwic2l6ZSIsImFudGVubmFzIiwiSlNPTiIsInBhcnNlIiwiZG93bmxvYWRUZXh0RmlsZSIsInVybCIsImN1cnJlbnRBbnRlbm5hc0NvdW50IiwiY291bnRCeSIsImxlbmd0aCIsImdldFVzZXJQb2xpY2llcyIsImFudGVubmFMaW1pdCIsImNyZWF0ZUltcG9ydEFudGVubmFzSm9iIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxRQUFRLEtBQUs7QUFDcEIsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxZQUFZLFFBQVEsbUNBQXlCO0FBRXRELFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxlQUFlLFFBQVEsc0NBQTRCO0FBQzVELFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxRQUFRO0lBQ1JDLG1CQUFtQjtJQUNuQkMsb0JBQW9CO0lBQ3BCQyxlQUFlO0lBRWZDLE9BQU87UUFDTkMsVUFBVWIsR0FBRztRQUNiYyxLQUFLO0lBQ047SUFDQUMsUUFBUTtRQUNQQyxZQUFZO1lBQ1hDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFDQUMsWUFBWTtZQUNYSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBQ0FFLFdBQVc7WUFDVkosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUNBRyxpQkFBaUI7WUFDaEJMLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1JLFdBQVc7SUFDdkJDLE1BQU07SUFDTkMsWUFBWTtRQUNYQyxRQUFRO1lBQUVGLE1BQU07WUFBVUcsUUFBUTtRQUFhO0lBQ2hEO0lBQ0FDLFVBQVU7UUFBQztLQUFTO0FBQ3JCLEVBQVc7QUFHWCxlQUFlLHFCQUFjM0I7Ozs7Ozs7SUFDNUIsWUFDQyxBQUNRNEIsb0JBQTBDLEVBRWxELEFBQ1FDLGtCQUFzQyxFQUU5QyxBQUNRQyxlQUFnQyxFQUV4QyxBQUFRQyxXQUF3QixFQUNoQyxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyxlQUFnQyxDQUN2QztRQUNELEtBQUssQ0FBQzNCLE1BQU1nQixVQUFVLE9BQU9ZLElBQUlDO1lBQ2hDLE1BQU1DLFlBQVksTUFBTSxJQUFJLENBQUNOLGVBQWUsQ0FBQ08sTUFBTSxDQUFDO2dCQUFFQyxPQUFPO29CQUFFcEIsSUFBSWlCLEdBQUdqQixFQUFFO2dCQUFDO1lBQUU7WUFDM0UsSUFBSSxDQUFDa0IsV0FBVyxNQUFNLElBQUkvQixTQUFTQyxLQUFLUSxNQUFNLENBQUNLLFVBQVU7WUFDekQsTUFBTW9CLE9BQU8sTUFBTSxJQUFJLENBQUNYLG9CQUFvQixDQUFDWSxTQUFTLENBQUM7Z0JBQUV0QixJQUFJZ0IsR0FBR1QsTUFBTTtnQkFBRWdCLFFBQVFOLEdBQUdqQixFQUFFO1lBQUM7WUFDdEYsSUFBSXFCLFNBQVMsTUFBTSxNQUFNLElBQUlsQyxTQUFTQyxLQUFLUSxNQUFNLENBQUNDLFVBQVU7WUFDNUQsSUFBSXdCLEtBQUtHLElBQUksS0FBSyxHQUFHLE1BQU0sSUFBSXJDLFNBQVNDLEtBQUtRLE1BQU0sQ0FBQ00sU0FBUztZQUM3RCxNQUFNdUIsV0FBOERDLEtBQUtDLEtBQUssQ0FBQyxNQUFNLElBQUksQ0FBQ1osZUFBZSxDQUFDYSxnQkFBZ0IsQ0FBQ1AsS0FBS1EsR0FBRztZQUNuSSxNQUFNQyx1QkFBdUIsTUFBTSxJQUFJLENBQUNuQixrQkFBa0IsQ0FBQ29CLE9BQU8sQ0FBQztnQkFBRVIsUUFBUU4sR0FBR2pCLEVBQUU7WUFBQztZQUNuRixJQUFJOEIsdUJBQXVCTCxTQUFTTyxNQUFNLElBQUksQUFBQyxDQUFBLE1BQU0sSUFBSSxDQUFDbkIsV0FBVyxDQUFDb0IsZUFBZSxDQUFDaEIsR0FBR2pCLEVBQUUsQ0FBQSxFQUFHa0MsWUFBWSxFQUFFO2dCQUMzRyxNQUFNLElBQUkvQyxTQUFTQyxLQUFLUSxNQUFNLENBQUNPLGVBQWU7WUFDL0M7WUFDQSxJQUFJLENBQUNXLFlBQVksQ0FBQ3FCLHVCQUF1QixDQUFDbEIsSUFBSVE7UUFDL0MsU0F4QlFmLHVCQUFBQSwyQkFHQUMscUJBQUFBLHlCQUdBQyxrQkFBQUEsc0JBRUFDLGNBQUFBLGtCQUNBQyxlQUFBQSxtQkFDQUMsa0JBQUFBO0lBZVQ7QUFDRDs7OzJCQTNCYUw7MkJBR0FDOzJCQUdBQyJ9