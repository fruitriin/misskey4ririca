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
import { ChannelEntityService } from "../../../../core/entities/ChannelEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { RoleService } from "../../../../core/RoleService.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'channels'
    ],
    requireCredential: true,
    kind: 'write:channels',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Channel'
    },
    errors: {
        noSuchChannel: {
            message: 'No such channel.',
            code: 'NO_SUCH_CHANNEL',
            id: 'f9c5467f-d492-4c3c-9a8d-a70dacc86512'
        },
        accessDenied: {
            message: 'You do not have edit privilege of the channel.',
            code: 'ACCESS_DENIED',
            id: '1fb7cb09-d46a-4fdf-b8df-057788cce513'
        },
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'e86c14a4-0da2-4032-8df3-e737a04c7f3b'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        channelId: {
            type: 'string',
            format: 'misskey:id'
        },
        name: {
            type: 'string',
            minLength: 1,
            maxLength: 128
        },
        description: {
            type: 'string',
            nullable: true,
            maxLength: 2048
        },
        bannerId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true
        },
        isArchived: {
            type: 'boolean',
            nullable: true
        },
        pinnedNoteIds: {
            type: 'array',
            items: {
                type: 'string',
                format: 'misskey:id'
            }
        },
        color: {
            type: 'string',
            minLength: 1,
            maxLength: 16
        },
        isSensitive: {
            type: 'boolean',
            nullable: true
        },
        allowRenoteToExternal: {
            type: 'boolean',
            nullable: true
        }
    },
    required: [
        'channelId'
    ]
};
export default class _class extends Endpoint {
    channelsRepository;
    driveFilesRepository;
    channelEntityService;
    roleService;
    constructor(channelsRepository, driveFilesRepository, channelEntityService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const channel = await this.channelsRepository.findOneBy({
                id: ps.channelId
            });
            if (channel == null) {
                throw new ApiError(meta.errors.noSuchChannel);
            }
            const iAmModerator = await this.roleService.isModerator(me);
            if (channel.userId !== me.id && !iAmModerator) {
                throw new ApiError(meta.errors.accessDenied);
            }
            // eslint:disable-next-line:no-unnecessary-initializer
            let banner = undefined;
            if (ps.bannerId != null) {
                banner = await this.driveFilesRepository.findOneBy({
                    id: ps.bannerId,
                    userId: me.id
                });
                if (banner == null) {
                    throw new ApiError(meta.errors.noSuchFile);
                }
            } else if (ps.bannerId === null) {
                banner = null;
            }
            await this.channelsRepository.update(channel.id, {
                ...ps.name !== undefined ? {
                    name: ps.name
                } : {},
                ...ps.description !== undefined ? {
                    description: ps.description
                } : {},
                ...ps.pinnedNoteIds !== undefined ? {
                    pinnedNoteIds: ps.pinnedNoteIds
                } : {},
                ...ps.color !== undefined ? {
                    color: ps.color
                } : {},
                ...typeof ps.isArchived === 'boolean' ? {
                    isArchived: ps.isArchived
                } : {},
                ...banner ? {
                    bannerId: banner.id
                } : {},
                ...typeof ps.isSensitive === 'boolean' ? {
                    isSensitive: ps.isSensitive
                } : {},
                ...typeof ps.allowRenoteToExternal === 'boolean' ? {
                    allowRenoteToExternal: ps.allowRenoteToExternal
                } : {}
            });
            return await this.channelEntityService.pack(channel.id, me);
        }), this.channelsRepository = channelsRepository, this.driveFilesRepository = driveFilesRepository, this.channelEntityService = channelEntityService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelsRepository)),
    _ts_param(1, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof ChannelEntityService === "undefined" ? Object : ChannelEntityService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy91cGRhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBEcml2ZUZpbGVzUmVwb3NpdG9yeSwgQ2hhbm5lbHNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBDaGFubmVsRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9DaGFubmVsRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBSb2xlU2VydmljZSB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2hhbm5lbHMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhbm5lbHMnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdHJlZjogJ0NoYW5uZWwnLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaENoYW5uZWw6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGNoYW5uZWwuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0NIQU5ORUwnLFxuXHRcdFx0aWQ6ICdmOWM1NDY3Zi1kNDkyLTRjM2MtOWE4ZC1hNzBkYWNjODY1MTInLFxuXHRcdH0sXG5cblx0XHRhY2Nlc3NEZW5pZWQ6IHtcblx0XHRcdG1lc3NhZ2U6ICdZb3UgZG8gbm90IGhhdmUgZWRpdCBwcml2aWxlZ2Ugb2YgdGhlIGNoYW5uZWwuJyxcblx0XHRcdGNvZGU6ICdBQ0NFU1NfREVOSUVEJyxcblx0XHRcdGlkOiAnMWZiN2NiMDktZDQ2YS00ZmRmLWI4ZGYtMDU3Nzg4Y2NlNTEzJyxcblx0XHR9LFxuXG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2U4NmMxNGE0LTBkYTItNDAzMi04ZGYzLWU3MzdhMDRjN2YzYicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRjaGFubmVsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0bmFtZTogeyB0eXBlOiAnc3RyaW5nJywgbWluTGVuZ3RoOiAxLCBtYXhMZW5ndGg6IDEyOCB9LFxuXHRcdGRlc2NyaXB0aW9uOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSwgbWF4TGVuZ3RoOiAyMDQ4IH0sXG5cdFx0YmFubmVySWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGlzQXJjaGl2ZWQ6IHsgdHlwZTogJ2Jvb2xlYW4nLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHBpbm5lZE5vdGVJZHM6IHtcblx0XHRcdHR5cGU6ICdhcnJheScsXG5cdFx0XHRpdGVtczoge1xuXHRcdFx0XHR0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0XHR9LFxuXHRcdH0sXG5cdFx0Y29sb3I6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiAxNiB9LFxuXHRcdGlzU2Vuc2l0aXZlOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRhbGxvd1Jlbm90ZVRvRXh0ZXJuYWw6IHsgdHlwZTogJ2Jvb2xlYW4nLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydjaGFubmVsSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNoYW5uZWxzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxzUmVwb3NpdG9yeTogQ2hhbm5lbHNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgY2hhbm5lbEVudGl0eVNlcnZpY2U6IENoYW5uZWxFbnRpdHlTZXJ2aWNlLFxuXG5cdFx0cHJpdmF0ZSByb2xlU2VydmljZTogUm9sZVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBjaGFubmVsID0gYXdhaXQgdGhpcy5jaGFubmVsc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0aWQ6IHBzLmNoYW5uZWxJZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRpZiAoY2hhbm5lbCA9PSBudWxsKSB7XG5cdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hDaGFubmVsKTtcblx0XHRcdH1cblxuXHRcdFx0Y29uc3QgaUFtTW9kZXJhdG9yID0gYXdhaXQgdGhpcy5yb2xlU2VydmljZS5pc01vZGVyYXRvcihtZSk7XG5cdFx0XHRpZiAoY2hhbm5lbC51c2VySWQgIT09IG1lLmlkICYmICFpQW1Nb2RlcmF0b3IpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLmFjY2Vzc0RlbmllZCk7XG5cdFx0XHR9XG5cblx0XHRcdC8vIGVzbGludDpkaXNhYmxlLW5leHQtbGluZTpuby11bm5lY2Vzc2FyeS1pbml0aWFsaXplclxuXHRcdFx0bGV0IGJhbm5lciA9IHVuZGVmaW5lZDtcblx0XHRcdGlmIChwcy5iYW5uZXJJZCAhPSBudWxsKSB7XG5cdFx0XHRcdGJhbm5lciA9IGF3YWl0IHRoaXMuZHJpdmVGaWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0XHRpZDogcHMuYmFubmVySWQsXG5cdFx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0aWYgKGJhbm5lciA9PSBudWxsKSB7XG5cdFx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaEZpbGUpO1xuXHRcdFx0XHR9XG5cdFx0XHR9IGVsc2UgaWYgKHBzLmJhbm5lcklkID09PSBudWxsKSB7XG5cdFx0XHRcdGJhbm5lciA9IG51bGw7XG5cdFx0XHR9XG5cblx0XHRcdGF3YWl0IHRoaXMuY2hhbm5lbHNSZXBvc2l0b3J5LnVwZGF0ZShjaGFubmVsLmlkLCB7XG5cdFx0XHRcdC4uLihwcy5uYW1lICE9PSB1bmRlZmluZWQgPyB7IG5hbWU6IHBzLm5hbWUgfSA6IHt9KSxcblx0XHRcdFx0Li4uKHBzLmRlc2NyaXB0aW9uICE9PSB1bmRlZmluZWQgPyB7IGRlc2NyaXB0aW9uOiBwcy5kZXNjcmlwdGlvbiB9IDoge30pLFxuXHRcdFx0XHQuLi4ocHMucGlubmVkTm90ZUlkcyAhPT0gdW5kZWZpbmVkID8geyBwaW5uZWROb3RlSWRzOiBwcy5waW5uZWROb3RlSWRzIH0gOiB7fSksXG5cdFx0XHRcdC4uLihwcy5jb2xvciAhPT0gdW5kZWZpbmVkID8geyBjb2xvcjogcHMuY29sb3IgfSA6IHt9KSxcblx0XHRcdFx0Li4uKHR5cGVvZiBwcy5pc0FyY2hpdmVkID09PSAnYm9vbGVhbicgPyB7IGlzQXJjaGl2ZWQ6IHBzLmlzQXJjaGl2ZWQgfSA6IHt9KSxcblx0XHRcdFx0Li4uKGJhbm5lciA/IHsgYmFubmVySWQ6IGJhbm5lci5pZCB9IDoge30pLFxuXHRcdFx0XHQuLi4odHlwZW9mIHBzLmlzU2Vuc2l0aXZlID09PSAnYm9vbGVhbicgPyB7IGlzU2Vuc2l0aXZlOiBwcy5pc1NlbnNpdGl2ZSB9IDoge30pLFxuXHRcdFx0XHQuLi4odHlwZW9mIHBzLmFsbG93UmVub3RlVG9FeHRlcm5hbCA9PT0gJ2Jvb2xlYW4nID8geyBhbGxvd1Jlbm90ZVRvRXh0ZXJuYWw6IHBzLmFsbG93UmVub3RlVG9FeHRlcm5hbCB9IDoge30pLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmNoYW5uZWxFbnRpdHlTZXJ2aWNlLnBhY2soY2hhbm5lbC5pZCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiQ2hhbm5lbEVudGl0eVNlcnZpY2UiLCJESSIsIlJvbGVTZXJ2aWNlIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoQ2hhbm5lbCIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJhY2Nlc3NEZW5pZWQiLCJub1N1Y2hGaWxlIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiY2hhbm5lbElkIiwiZm9ybWF0IiwibmFtZSIsIm1pbkxlbmd0aCIsIm1heExlbmd0aCIsImRlc2NyaXB0aW9uIiwiYmFubmVySWQiLCJpc0FyY2hpdmVkIiwicGlubmVkTm90ZUlkcyIsIml0ZW1zIiwiY29sb3IiLCJpc1NlbnNpdGl2ZSIsImFsbG93UmVub3RlVG9FeHRlcm5hbCIsInJlcXVpcmVkIiwiY2hhbm5lbHNSZXBvc2l0b3J5IiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJjaGFubmVsRW50aXR5U2VydmljZSIsInJvbGVTZXJ2aWNlIiwicHMiLCJtZSIsImNoYW5uZWwiLCJmaW5kT25lQnkiLCJpQW1Nb2RlcmF0b3IiLCJpc01vZGVyYXRvciIsInVzZXJJZCIsImJhbm5lciIsInVuZGVmaW5lZCIsInVwZGF0ZSIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0Msb0JBQW9CLFFBQVEsb0RBQTBDO0FBQy9FLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsV0FBVyxRQUFRLGtDQUF3QjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVc7SUFFbEJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047SUFFQUMsUUFBUTtRQUNQQyxlQUFlO1lBQ2RDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7UUFFQUMsY0FBYztZQUNiSCxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO1FBRUFFLFlBQVk7WUFDWEosU0FBUztZQUNUQyxNQUFNO1lBQ05DLElBQUk7UUFDTDtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUcsV0FBVztJQUN2QlgsTUFBTTtJQUNOWSxZQUFZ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