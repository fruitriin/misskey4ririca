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
        ref: 'ChatMessageLiteForRoom'
    },
    errors: {
        noSuchRoom: {
            message: 'No such room.',
            code: 'NO_SUCH_ROOM',
            id: '8098520d-2da5-4e8f-8ee1-df78b55a4ec6'
        },
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'b6accbd3-1d7b-4d9f-bdb7-eb185bac06db'
        },
        contentRequired: {
            message: 'Content required. You need to set text or fileId.',
            code: 'CONTENT_REQUIRED',
            id: '340517b7-6d04-42c0-bac1-37ee804e3594'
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
        toRoomId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'toRoomId'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    getterService;
    chatService;
    constructor(driveFilesRepository, getterService, chatService){
        super(meta, paramDef, async (ps, me)=>{
            await this.chatService.checkChatAvailability(me.id, 'write');
            const room = await this.chatService.findRoomById(ps.toRoomId);
            if (room == null) {
                throw new ApiError(meta.errors.noSuchRoom);
            }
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
            return await this.chatService.createMessageToRoom(me, room, {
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGF0L21lc3NhZ2VzL2NyZWF0ZS10by1yb29tLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL0dldHRlclNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICdAL3NlcnZlci9hcGkvZXJyb3IuanMnO1xuaW1wb3J0IHsgQ2hhdFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhdFNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYXQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpjaGF0JyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDUwMCxcblx0fSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdDaGF0TWVzc2FnZUxpdGVGb3JSb29tJyxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hSb29tOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCByb29tLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9ST09NJyxcblx0XHRcdGlkOiAnODA5ODUyMGQtMmRhNS00ZThmLThlZTEtZGY3OGI1NWE0ZWM2Jyxcblx0XHR9LFxuXG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2I2YWNjYmQzLTFkN2ItNGQ5Zi1iZGI3LWViMTg1YmFjMDZkYicsXG5cdFx0fSxcblxuXHRcdGNvbnRlbnRSZXF1aXJlZDoge1xuXHRcdFx0bWVzc2FnZTogJ0NvbnRlbnQgcmVxdWlyZWQuIFlvdSBuZWVkIHRvIHNldCB0ZXh0IG9yIGZpbGVJZC4nLFxuXHRcdFx0Y29kZTogJ0NPTlRFTlRfUkVRVUlSRUQnLFxuXHRcdFx0aWQ6ICczNDA1MTdiNy02ZDA0LTQyYzAtYmFjMS0zN2VlODA0ZTM1OTQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0dGV4dDogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIG1heExlbmd0aDogMjAwMCB9LFxuXHRcdGZpbGVJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHR0b1Jvb21JZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsndG9Sb29tSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmRyaXZlRmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZHJpdmVGaWxlc1JlcG9zaXRvcnk6IERyaXZlRmlsZXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBnZXR0ZXJTZXJ2aWNlOiBHZXR0ZXJTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhdFNlcnZpY2U6IENoYXRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0YXdhaXQgdGhpcy5jaGF0U2VydmljZS5jaGVja0NoYXRBdmFpbGFiaWxpdHkobWUuaWQsICd3cml0ZScpO1xuXG5cdFx0XHRjb25zdCByb29tID0gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5maW5kUm9vbUJ5SWQocHMudG9Sb29tSWQpO1xuXHRcdFx0aWYgKHJvb20gPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoUm9vbSk7XG5cdFx0XHR9XG5cblx0XHRcdGxldCBmaWxlID0gbnVsbDtcblx0XHRcdGlmIChwcy5maWxlSWQgIT0gbnVsbCkge1xuXHRcdFx0XHRmaWxlID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kT25lQnkoe1xuXHRcdFx0XHRcdGlkOiBwcy5maWxlSWQsXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKGZpbGUgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGaWxlKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHQvLyDjg4bjgq3jgrnjg4jjgYznhKHjgYTjgYvjgaTmt7vku5jjg5XjgqHjgqTjg6vjgoLnhKHjgYvjgaPjgZ/jgonjgqjjg6njg7xcblx0XHRcdGlmIChwcy50ZXh0ID09IG51bGwgJiYgZmlsZSA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5jb250ZW50UmVxdWlyZWQpO1xuXHRcdFx0fVxuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5jaGF0U2VydmljZS5jcmVhdGVNZXNzYWdlVG9Sb29tKG1lLCByb29tLCB7XG5cdFx0XHRcdHRleHQ6IHBzLnRleHQsXG5cdFx0XHRcdGZpbGU6IGZpbGUsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiR2V0dGVyU2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJDaGF0U2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJwcm9oaWJpdE1vdmVkIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInJlZiIsImVycm9ycyIsIm5vU3VjaFJvb20iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwibm9TdWNoRmlsZSIsImNvbnRlbnRSZXF1aXJlZCIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInRleHQiLCJtYXhMZW5ndGgiLCJmaWxlSWQiLCJmb3JtYXQiLCJ0b1Jvb21JZCIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJnZXR0ZXJTZXJ2aWNlIiwiY2hhdFNlcnZpY2UiLCJwcyIsIm1lIiwiY2hlY2tDaGF0QXZhaWxhYmlsaXR5Iiwicm9vbSIsImZpbmRSb29tQnlJZCIsImZpbGUiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJjcmVhdGVNZXNzYWdlVG9Sb29tIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxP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