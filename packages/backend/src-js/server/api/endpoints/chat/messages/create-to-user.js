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
import { Endpoint } from "../../../endpoint-base.js";
import { GetterService } from "../../../GetterService.js";
import { DI } from "../../../../../di-symbols.js";
import { ApiError } from "../../../error.js";
import { ChatService } from "../../../../../core/ChatService.js";
export const meta = {
    tags: [
        'chat'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:chat',
    limit: {
        duration: ms('1hour'),
        max: 500
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'ChatMessageLiteFor1on1'
    },
    errors: {
        recipientIsYourself: {
            message: 'You can not send a message to yourself.',
            code: 'RECIPIENT_IS_YOURSELF',
            id: '17e2ba79-e22a-4cbc-bf91-d327643f4a7e'
        },
        noSuchUser: {
            message: 'No such user.',
            code: 'NO_SUCH_USER',
            id: '11795c64-40ea-4198-b06e-3c873ed9039d'
        },
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: '4372b8e2-185d-4146-8749-2f68864a3e5f'
        },
        contentRequired: {
            message: 'Content required. You need to set text or fileId.',
            code: 'CONTENT_REQUIRED',
            id: '25587321-b0e6-449c-9239-f8925092942c'
        },
        youHaveBeenBlocked: {
            message: 'You cannot send a message because you have been blocked by this user.',
            code: 'YOU_HAVE_BEEN_BLOCKED',
            id: 'c15a5199-7422-4968-941a-2a462c478f7d'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        text: {
            type: 'string',
            nullable: true,
            maxLength: 2000
        },
        fileId: {
            type: 'string',
            format: 'misskey:id'
        },
        toUserId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'toUserId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    getterService;
    chatService;
    constructor(driveFilesRepository, getterService, chatService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'write');
            let file = null;
            if (ps.fileId != null) {
                file = await this.driveFilesRepository.findOneBy({
                    id: ps.fileId,
                    userId: me.id
                });
                if (file == null) {
                    throw new ApiError(meta.errors.noSuchFile);
                }
            }
            // テキストが無いかつ添付ファイルも無かったらエラー
            if (ps.text == null && file == null) {
                throw new ApiError(meta.errors.contentRequired);
            }
            // Myself
            if (ps.toUserId === me.id) {
                throw new ApiError(meta.errors.recipientIsYourself);
            }
            const toUser = await this.getterService.getUser(ps.toUserId).catch((err)=>{
                if (err.id === '15348ddd-432d-49c2-8a5a-8069753becff') throw new ApiError(meta.errors.noSuchUser);
                throw err;
            });
            return await this.chatService.createMessageToUser(me, toUser, {
                text: ps.text,
                file: file
            });
        }), this.driveFilesRepository = driveFilesRepository, this.getterService = getterService, this.chatService = chatService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof GetterService === "undefined" ? Object : GetterService,
        typeof ChatService === "undefined" ? Object : ChatService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L21lc3NhZ2VzL2NyZWF0ZS10by11c2VyLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpjaGF0JyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDUwMCxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdDaGF0TWVzc2FnZUxpdGVGb3Ixb24xJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRyZWNpcGllbnRJc1lvdXJzZWxmOiB7XG5cdFx0XHRtZXNzYWdlOiAnWW91IGNhbiBub3Qgc2VuZCBhIG1lc3NhZ2UgdG8geW91cnNlbGYuJyxcblx0XHRcdGNvZGU6ICdSRUNJUElFTlRfSVNfWU9VUlNFTEYnLFxuXHRcdFx0aWQ6ICcxN2UyYmE3OS1lMjJhLTRjYmMtYmY5MS1kMzI3NjQzZjRhN2UnLFxuXHRcdH0sXG5cblx0XHRub1N1Y2hVc2VyOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCB1c2VyLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9VU0VSJyxcblx0XHRcdGlkOiAnMTE3OTVjNjQtNDBlYS00MTk4LWIwNmUtM2M4NzNlZDkwMzlkJyxcblx0XHR9LFxuXG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJzQzNzJiOGUyLTE4NWQtNDE0Ni04NzQ5LTJmNjg4NjRhM2U1ZicsXG5cdFx0fSxcblxuXHRcdGNvbnRlbnRSZXF1aXJlZDoge1xuXHRcdFx0bWVzc2FnZTogJ0NvbnRlbnQgcmVxdWlyZWQuIFlvdSBuZWVkIHRvIHNldCB0ZXh0IG9yIGZpbGVJZC4nLFxuXHRcdFx0Y29kZTogJ0NPTlRFTlRfUkVRVUlSRUQnLFxuXHRcdFx0aWQ6ICcyNTU4NzMyMS1iMGU2LTQ0OWMtOTIzOS1mODkyNTA5Mjk0MmMnLFxuXHRcdH0sXG5cblx0XHR5b3VIYXZlQmVlbkJsb2NrZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgY2Fubm90IHNlbmQgYSBtZXNzYWdlIGJlY2F1c2UgeW91IGhhdmUgYmVlbiBibG9ja2VkIGJ5IHRoaXMgdXNlci4nLFxuXHRcdFx0Y29kZTogJ1lPVV9IQVZFX0JFRU5fQkxPQ0tFRCcsXG5cdFx0XHRpZDogJ2MxNWE1MTk5LTc0MjItNDk2OC05NDFhLTJhNDYyYzQ3OGY3ZCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR0ZXh0OiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgbWF4TGVuZ3RoOiAyMDAwIH0sXG5cdFx0ZmlsZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHRvVXNlcklkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd0b1VzZXJJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuZHJpdmVGaWxlc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBkcml2ZUZpbGVzUmVwb3NpdG9yeTogRHJpdmVGaWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGdldHRlclNlcnZpY2U6IEdldHRlclNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGF0U2VydmljZTogQ2hhdFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNoZWNrQ2hhdEF2YWlsYWJpbGl0eShtZS5pZCwgJ3dyaXRlJyk7XG5cblx0XHRcdGxldCBmaWxlID0gbnVsbDtcblx0XHRcdGlmIChwcy5maWxlSWQgIT0gbnVsbCkge1xuXHRcdFx0XHRmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGlkOiBwcy5maWxlSWQsXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKGZpbGUgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGaWxlKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHQvLyDjg4bjgq3jgrnjg4jjgYznhKHjgYTjgYvjgaTmt7vku5jjg5XjgqHjgqTjg6vjgoLnhKHjgYvjgaPjgZ/jgonjgqjjg6njg7xcblx0XHRcdGlmIChwcy50ZXh0ID09IG51bGwgJiYgZmlsZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jb250ZW50UmVxdWlyZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHQvLyBNeXNlbGZcblx0XHRcdGlmIChwcy50b1VzZXJJZCA9PT0gbWUuaWQpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLnJlY2lwaWVudElzWW91cnNlbGYpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB0b1VzZXIgPSBhd2FpdCB0aGlzLmdldHRlclNlcnZpY2UuZ2V0VXNlcihwcy50b1VzZXJJZCkuY2F0Y2goZXJyID0+IHtcblx0XHRcdFx0aWYgKGVyci5pZCA9PT0gJzE1MzQ4ZGRkLTQzMmQtNDljMi04YTVhLTgwNjk3NTNiZWNmZicpIHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hVc2VyKTtcblx0XHRcdFx0dGhyb3cgZXJyO1xuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmNoYXRTZXJ2aWNlLmNyZWF0ZU1lc3NhZ2VUb1VzZXIobWUsIHRvVXNlciwge1xuXHRcdFx0XHR0ZXh0OiBwcy50ZXh0LFxuXHRcdFx0XHRmaWxlOiBmaWxlLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwibXMiLCJFbmRwb2ludCIsIkdldHRlclNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwiQ2hhdFNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJsaW1pdCIsImR1cmF0aW9uIiwibWF4IiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJlcnJvcnMiLCJyZWNpcGllbnRJc1lvdXJzZWxmIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsIm5vU3VjaFVzZXIiLCJub1N1Y2hGaWxlIiwiY29udGVudFJlcXVpcmVkIiwieW91SGF2ZUJlZW5CbG9ja2VkIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwidGV4dCIsIm1heExlbmd0aCIsImZpbGVJZCIsImZvcm1hdCIsInRvVXNlcklkIiwicmVxdWlyZWQiLCJkcml2ZUZpbGVzUmVwb3NpdG9yeSIsImdldHRlclNlcnZpY2UiLCJjaGF0U2VydmljZSIsInBzIiwibWUiLCJjaGVja0NoYXRBdmFpbGFiaWxpdHkiLCJmaWxlIiwiZmluZE9uZUJ5IiwidXNlcklkIiwidG9Vc2VyIiwiZ2V0VXNlciIsImNhdGNoIiwiZXJyIiwiY3JlYXRlTWVzc2FnZVRvVXNlciJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0MsYUFBYSxRQUFRLDRCQUFnQztBQUM5RCxTQUFTQyxFQUFFLFFBQVEsK0JBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxvQkFBd0I7QUFDakQsU0FBU0MsV0FBVyxRQUFRLHFDQUF3QjtBQUdwRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVVosR0FBRztRQUNiYSxLQUFLO0lBQ047SUFFQUMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0lBRUFDLFFBQVE7UUFDUEMscUJBQXFCO1lBQ3BCQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFDLFlBQVk7WUFDWEgsU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtRQUVBRSxZQUFZO1lBQ1hKLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUcsaUJBQWlCO1lBQ2hCTCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFJLG9CQUFvQjtZQUNuQk4sU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUssV0FBVztJQUN2QmIsTUFBTTtJQUNOYyxZQUFZO1FBQ1hDLE1BQU07WUFBRWYsTUFBTTtZQUFVRSxVQUFVO1lBQU1jLFdBQVc7UUFBSztRQUN4REMsUUFBUTtZQUFFakIsTUFBTTtZQUFVa0IsUUFBUTtRQUFhO1FBQy9DQyxVQUFVO1lBQUVuQixNQUFNO1lBQVVrQixRQUFRO1FBQWE7SUFDbEQ7SUFDQUUsVUFBVTtRQUFDO0tBQVc7QUFDdkIsRUFBVztBQUdYLGVBQWUscUJBQWNsQzs7OztJQUM1QixZQUNDLEFBQ1FtQyxvQkFBMEMsRUFFbEQsQUFBUUMsYUFBNEIsRUFDcEMsQUFBUUMsV0FBd0IsQ0FDL0I7UUFDRCxLQUFLLENBQUNoQyxNQUFNc0IsVUFBVSxPQUFPVyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsV0FBVyxDQUFDRyxxQkFBcUIsQ0FBQ0QsR0FBR2pCLEVBQUUsRUFBRTtZQUVwRCxJQUFJbUIsT0FBTztZQUNYLElBQUlILEdBQUdQLE1BQU0sSUFBSSxNQUFNO2dCQUN0QlUsT0FBTyxNQUFNLElBQUksQ0FBQ04sb0JBQW9CLENBQUNPLFNBQVMsQ0FBQztvQkFDaERwQixJQUFJZ0IsR0FBR1AsTUFBTTtvQkFDYlksUUFBUUosR0FBR2pCLEVBQUU7Z0JBQ2Q7Z0JBRUEsSUFBSW1CLFFBQVEsTUFBTTtvQkFDakIsTUFBTSxJQUFJdEMsU0FBU0UsS0FBS2EsTUFBTSxDQUFDTSxVQUFVO2dCQUMxQztZQUNEO1lBRUEsMkJBQTJCO1lBQzNCLElBQUljLEdBQUdULElBQUksSUFBSSxRQUFRWSxRQUFRLE1BQU07Z0JBQ3BDLE1BQU0sSUFBSXRDLFNBQVNFLEtBQUthLE1BQU0sQ0FBQ08sZUFBZTtZQUMvQztZQUVBLFNBQVM7WUFDVCxJQUFJYSxHQUFHTCxRQUFRLEtBQUtNLEdBQUdqQixFQUFFLEVBQUU7Z0JBQzFCLE1BQU0sSUFBSW5CLFNBQVNFLEtBQUthLE1BQU0sQ0FBQ0MsbUJBQW1CO1lBQ25EO1lBRUEsTUFBTXlCLFNBQVMsTUFBTSxJQUFJLENBQUNSLGFBQWEsQ0FBQ1MsT0FBTyxDQUFDUCxHQUFHTCxRQUFRLEVBQUVhLEtBQUssQ0FBQ0MsQ0FBQUE7Z0JBQ2xFLElBQUlBLElBQUl6QixFQUFFLEtBQUssd0NBQXdDLE1BQU0sSUFBSW5CLFNBQVNFLEtBQUthLE1BQU0sQ0FBQ0ssVUFBVTtnQkFDaEcsTUFBTXdCO1lBQ1A7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDVixXQUFXLENBQUNXLG1CQUFtQixDQUFDVCxJQUFJSyxRQUFRO2dCQUM3RGYsTUFBTVMsR0FBR1QsSUFBSTtnQkFDYlksTUFBTUE7WUFDUDtRQUNELFNBdkNRTix1QkFBQUEsMkJBRUFDLGdCQUFBQSxvQkFDQUMsY0FBQUE7SUFxQ1Q7QUFDRDs7OzJCQTFDYUYifQ==