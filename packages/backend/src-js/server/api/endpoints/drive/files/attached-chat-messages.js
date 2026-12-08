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
import { QueryService } from "../../../../../core/QueryService.js";
import { DI } from "../../../../../di-symbols.js";
import { RoleService } from "../../../../../core/RoleService.js";
import { ChatEntityService } from "../../../../../core/entities/ChatEntityService.js";
import { ChatService } from "../../../../../core/ChatService.js";
import { ApiError } from "../../../error.js";
export const meta = {
    tags: [
        'drive',
        'chat'
    ],
    requireCredential: true,
    kind: 'read:drive',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'ChatMessage'
        }
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: '485ce26d-f5d2-4313-9783-e689d131eafb'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        },
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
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
    chatMessagesRepository;
    chatService;
    chatEntityService;
    queryService;
    roleService;
    constructor(driveFilesRepository, chatMessagesRepository, chatService, chatEntityService, queryService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const isModerator = await this.roleService.isModerator(me);
            if (!isModerator) {
                await this.chatService.checkChatAvailability(me.id, 'read');
            }
            const file = await this.driveFilesRepository.findOneBy({
                id: ps.fileId,
                userId: isModerator ? undefined : me.id
            });
            if (file == null) {
                throw new ApiError(meta.errors.noSuchFile);
            }
            const query = this.queryService.makePaginationQuery(this.chatMessagesRepository.createQueryBuilder('message'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate);
            query.andWhere('message.fileId = :fileId', {
                fileId: file.id
            });
            const messages = await query.limit(ps.limit).getMany();
            return await this.chatEntityService.packMessagesDetailed(messages, me);
        }), this.driveFilesRepository = driveFilesRepository, this.chatMessagesRepository = chatMessagesRepository, this.chatService = chatService, this.chatEntityService = chatEntityService, this.queryService = queryService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_param(1, Inject(DI.chatMessagesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof ChatMessagesRepository === "undefined" ? Object : ChatMessagesRepository,
        typeof ChatService === "undefined" ? Object : ChatService,
        typeof ChatEntityService === "undefined" ? Object : ChatEntityService,
        typeof QueryService === "undefined" ? Object : QueryService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy9hdHRhY2hlZC1jaGF0LW1lc3NhZ2VzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGaWxlc1JlcG9zaXRvcnksIENoYXRNZXNzYWdlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhdEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhdEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2RyaXZlJywgJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpkcml2ZScsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NoYXRNZXNzYWdlJyxcblx0XHR9LFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEZpbGU6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGZpbGUuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0ZJTEUnLFxuXHRcdFx0aWQ6ICc0ODVjZTI2ZC1mNWQyLTQzMTMtOTc4My1lNjg5ZDEzMWVhZmInLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0c2luY2VJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR1bnRpbElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHNpbmNlRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0XHR1bnRpbERhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0bGltaXQ6IHsgdHlwZTogJ2ludGVnZXInLCBtaW5pbXVtOiAxLCBtYXhpbXVtOiAxMDAsIGRlZmF1bHQ6IDEwIH0sXG5cdFx0ZmlsZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydmaWxlSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5jaGF0TWVzc2FnZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhdE1lc3NhZ2VzUmVwb3NpdG9yeTogQ2hhdE1lc3NhZ2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhdEVudGl0eVNlcnZpY2U6IENoYXRFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBpc01vZGVyYXRvciA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuaXNNb2RlcmF0b3IobWUpO1xuXG5cdFx0XHRpZiAoIWlzTW9kZXJhdG9yKSB7XG5cdFx0XHRcdGF3YWl0IHRoaXMuY2hhdFNlcnZpY2UuY2hlY2tDaGF0QXZhaWxhYmlsaXR5KG1lLmlkLCAncmVhZCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRpZDogcHMuZmlsZUlkLFxuXHRcdFx0XHR1c2VySWQ6IGlzTW9kZXJhdG9yID8gdW5kZWZpbmVkIDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGZpbGUgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoRmlsZSk7XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLmNoYXRNZXNzYWdlc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdtZXNzYWdlJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKTtcblx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdtZXNzYWdlLmZpbGVJZCA9IDpmaWxlSWQnLCB7IGZpbGVJZDogZmlsZS5pZCB9KTtcblxuXHRcdFx0Y29uc3QgbWVzc2FnZXMgPSBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5jaGF0RW50aXR5U2VydmljZS5wYWNrTWVzc2FnZXNEZXRhaWxlZChtZXNzYWdlcywgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUXVlcnlTZXJ2aWNlIiwiREkiLCJSb2xlU2VydmljZSIsIkNoYXRFbnRpdHlTZXJ2aWNlIiwiQ2hhdFNlcnZpY2UiLCJBcGlFcnJvciIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsImVycm9ycyIsIm5vU3VjaEZpbGUiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwic2luY2VJZCIsImZvcm1hdCIsInVudGlsSWQiLCJzaW5jZURhdGUiLCJ1bnRpbERhdGUiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsImZpbGVJZCIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJjaGF0TWVzc2FnZXNSZXBvc2l0b3J5IiwiY2hhdFNlcnZpY2UiLCJjaGF0RW50aXR5U2VydmljZSIsInF1ZXJ5U2VydmljZSIsInJvbGVTZXJ2aWNlIiwicHMiLCJtZSIsImlzTW9kZXJhdG9yIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5IiwiZmlsZSIsImZpbmRPbmVCeSIsInVzZXJJZCIsInVuZGVmaW5lZCIsInF1ZXJ5IiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwibWVzc2FnZXMiLCJnZXRNYW55IiwicGFja01lc3NhZ2VzRGV0YWlsZWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsWUFBWSxRQUFRLHNDQUF5QjtBQUN0RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFDcEQsU0FBU0MsaUJBQWlCLFFBQVEsb0RBQXVDO0FBQ3pFLFNBQVNDLFdBQVcsUUFBUSxxQ0FBd0I7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLG9CQUFvQjtBQUU3QyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQU87SUFFdkJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtJQUVBQyxRQUFRO1FBQ1BDLFlBQVk7WUFDWEMsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QlYsTUFBTTtJQUNOVyxZQUFZO1FBQ1hDLFNBQVM7WUFBRVosTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDaERDLFNBQVM7WUFBRWQsTUFBTTtZQUFVYSxRQUFRO1FBQWE7UUFDaERFLFdBQVc7WUFBRWYsTUFBTTtRQUFVO1FBQzdCZ0IsV0FBVztZQUFFaEIsTUFBTTtRQUFVO1FBQzdCaUIsT0FBTztZQUFFakIsTUFBTTtZQUFXa0IsU0FBUztZQUFHQyxTQUFTO1lBQUtDLFNBQVM7UUFBRztRQUNoRUMsUUFBUTtZQUFFckIsTUFBTTtZQUFVYSxRQUFRO1FBQWE7SUFDaEQ7SUFDQVMsVUFBVTtRQUFDO0tBQVM7QUFDckIsRUFBVztBQUdYLGVBQWUscUJBQWNsQzs7Ozs7OztJQUM1QixZQUNDLEFBQ1FtQyxvQkFBMEMsRUFFbEQsQUFDUUMsc0JBQThDLEVBRXRELEFBQVFDLFdBQXdCLEVBQ2hDLEFBQVFDLGlCQUFvQyxFQUM1QyxBQUFRQyxZQUEwQixFQUNsQyxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQ2pDLE1BQU1lLFVBQVUsT0FBT21CLElBQUlDO1lBQ2hDLE1BQU1DLGNBQWMsTUFBTSxJQUFJLENBQUNILFdBQVcsQ0FBQ0csV0FBVyxDQUFDRDtZQUV2RCxJQUFJLENBQUNDLGFBQWE7Z0JBQ2pCLE1BQU0sSUFBSSxDQUFDTixXQUFXLENBQUNPLHFCQUFxQixDQUFDRixHQUFHckIsRUFBRSxFQUFFO1lBQ3JEO1lBRUEsTUFBTXdCLE9BQU8sTUFBTSxJQUFJLENBQUNWLG9CQUFvQixDQUFDVyxTQUFTLENBQUM7Z0JBQ3REekIsSUFBSW9CLEdBQUdSLE1BQU07Z0JBQ2JjLFFBQVFKLGNBQWNLLFlBQVlOLEdBQUdyQixFQUFFO1lBQ3hDO1lBRUEsSUFBSXdCLFFBQVEsTUFBTTtnQkFDakIsTUFBTSxJQUFJdkMsU0FBU0MsS0FBS1UsTUFBTSxDQUFDQyxVQUFVO1lBQzFDO1lBRUEsTUFBTStCLFFBQVEsSUFBSSxDQUFDVixZQUFZLENBQUNXLG1CQUFtQixDQUFDLElBQUksQ0FBQ2Qsc0JBQXNCLENBQUNlLGtCQUFrQixDQUFDLFlBQVlWLEdBQUdqQixPQUFPLEVBQUVpQixHQUFHZixPQUFPLEVBQUVlLEdBQUdkLFNBQVMsRUFBRWMsR0FBR2IsU0FBUztZQUNqS3FCLE1BQU1HLFFBQVEsQ0FBQyw0QkFBNEI7Z0JBQUVuQixRQUFRWSxLQUFLeEIsRUFBRTtZQUFDO1lBRTdELE1BQU1nQyxXQUFXLE1BQU1KLE1BQU1wQixLQUFLLENBQUNZLEdBQUdaLEtBQUssRUFBRXlCLE9BQU87WUFFcEQsT0FBTyxNQUFNLElBQUksQ0FBQ2hCLGlCQUFpQixDQUFDaUIsb0JBQW9CLENBQUNGLFVBQVVYO1FBQ3BFLFNBaENRUCx1QkFBQUEsMkJBR0FDLHlCQUFBQSw2QkFFQUMsY0FBQUEsa0JBQ0FDLG9CQUFBQSx3QkFDQUMsZUFBQUEsbUJBQ0FDLGNBQUFBO0lBeUJUO0FBQ0Q7OzsyQkFuQ2FMOzJCQUdBQyJ9