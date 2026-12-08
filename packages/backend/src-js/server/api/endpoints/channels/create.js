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
import { IdService } from "../../../../core/IdService.js";
import { ChannelEntityService } from "../../../../core/entities/ChannelEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'channels'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:channels',
    limit: {
        duration: ms('1hour'),
        max: 10
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Channel'
    },
    errors: {
        noSuchFile: {
            message: 'No such file.',
            code: 'NO_SUCH_FILE',
            id: 'cd1e9f3e-5a12-4ab4-96f6-5d0a2cc32050'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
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
        'name'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    channelsRepository;
    idService;
    channelEntityService;
    constructor(driveFilesRepository, channelsRepository, idService, channelEntityService){
        super(meta, paramDef, async (ps, me)=>{
            let banner = null;
            if (ps.bannerId != null) {
                banner = await this.driveFilesRepository.findOneBy({
                    id: ps.bannerId,
                    userId: me.id
                });
                if (banner == null) {
                    throw new ApiError(meta.errors.noSuchFile);
                }
            }
            const channel = await this.channelsRepository.insertOne({
                id: this.idService.gen(),
                userId: me.id,
                name: ps.name,
                description: ps.description ?? null,
                bannerId: banner ? banner.id : null,
                isSensitive: ps.isSensitive ?? false,
                ...ps.color !== undefined ? {
                    color: ps.color
                } : {},
                allowRenoteToExternal: ps.allowRenoteToExternal ?? true
            });
            return await this.channelEntityService.pack(channel, me);
        }), this.driveFilesRepository = driveFilesRepository, this.channelsRepository = channelsRepository, this.idService = idService, this.channelEntityService = channelEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_param(1, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof ChannelEntityService === "undefined" ? Object : ChannelEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQ2hhbm5lbHNSZXBvc2l0b3J5LCBEcml2ZUZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHR5cGUgeyBNaUNoYW5uZWwgfSBmcm9tICdAL21vZGVscy9DaGFubmVsLmpzJztcbmltcG9ydCB7IElkU2VydmljZSB9IGZyb20gJ0AvY29yZS9JZFNlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhbm5lbEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgQXBpRXJyb3IgfSBmcm9tICcuLi8uLi9lcnJvci5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2NoYW5uZWxzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0cHJvaGliaXRNb3ZlZDogdHJ1ZSxcblxuXHRraW5kOiAnd3JpdGU6Y2hhbm5lbHMnLFxuXG5cdGxpbWl0OiB7XG5cdFx0ZHVyYXRpb246IG1zKCcxaG91cicpLFxuXHRcdG1heDogMTAsXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnQ2hhbm5lbCcsXG5cdH0sXG5cblx0ZXJyb3JzOiB7XG5cdFx0bm9TdWNoRmlsZToge1xuXHRcdFx0bWVzc2FnZTogJ05vIHN1Y2ggZmlsZS4nLFxuXHRcdFx0Y29kZTogJ05PX1NVQ0hfRklMRScsXG5cdFx0XHRpZDogJ2NkMWU5ZjNlLTVhMTItNGFiNC05NmY2LTVkMGEyY2MzMjA1MCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBtaW5MZW5ndGg6IDEsIG1heExlbmd0aDogMTI4IH0sXG5cdFx0ZGVzY3JpcHRpb246IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBtYXhMZW5ndGg6IDIwNDggfSxcblx0XHRiYW5uZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlIH0sXG5cdFx0Y29sb3I6IHsgdHlwZTogJ3N0cmluZycsIG1pbkxlbmd0aDogMSwgbWF4TGVuZ3RoOiAxNiB9LFxuXHRcdGlzU2Vuc2l0aXZlOiB7IHR5cGU6ICdib29sZWFuJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRhbGxvd1Jlbm90ZVRvRXh0ZXJuYWw6IHsgdHlwZTogJ2Jvb2xlYW4nLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuY2hhbm5lbHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgY2hhbm5lbHNSZXBvc2l0b3J5OiBDaGFubmVsc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgY2hhbm5lbEVudGl0eVNlcnZpY2U6IENoYW5uZWxFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0bGV0IGJhbm5lciA9IG51bGw7XG5cdFx0XHRpZiAocHMuYmFubmVySWQgIT0gbnVsbCkge1xuXHRcdFx0XHRiYW5uZXIgPSBhd2FpdCB0aGlzLmRyaXZlRmlsZXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdFx0aWQ6IHBzLmJhbm5lcklkLFxuXHRcdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdGlmIChiYW5uZXIgPT0gbnVsbCkge1xuXHRcdFx0XHRcdHRocm93IG5ldyBBcGlFcnJvcihtZXRhLmVycm9ycy5ub1N1Y2hGaWxlKTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBjaGFubmVsID0gYXdhaXQgdGhpcy5jaGFubmVsc1JlcG9zaXRvcnkuaW5zZXJ0T25lKHtcblx0XHRcdFx0aWQ6IHRoaXMuaWRTZXJ2aWNlLmdlbigpLFxuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0XHRkZXNjcmlwdGlvbjogcHMuZGVzY3JpcHRpb24gPz8gbnVsbCxcblx0XHRcdFx0YmFubmVySWQ6IGJhbm5lciA/IGJhbm5lci5pZCA6IG51bGwsXG5cdFx0XHRcdGlzU2Vuc2l0aXZlOiBwcy5pc1NlbnNpdGl2ZSA/PyBmYWxzZSxcblx0XHRcdFx0Li4uKHBzLmNvbG9yICE9PSB1bmRlZmluZWQgPyB7IGNvbG9yOiBwcy5jb2xvciB9IDoge30pLFxuXHRcdFx0XHRhbGxvd1Jlbm90ZVRvRXh0ZXJuYWw6IHBzLmFsbG93UmVub3RlVG9FeHRlcm5hbCA/PyB0cnVlLFxuXHRcdFx0fSBhcyBNaUNoYW5uZWwpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5jaGFubmVsRW50aXR5U2VydmljZS5wYWNrKGNoYW5uZWwsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiSWRTZXJ2aWNlIiwiQ2hhbm5lbEVudGl0eVNlcnZpY2UiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwibGltaXQiLCJkdXJhdGlvbiIsIm1heCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwiZXJyb3JzIiwibm9TdWNoRmlsZSIsIm1lc3NhZ2UiLCJjb2RlIiwiaWQiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJuYW1lIiwibWluTGVuZ3RoIiwibWF4TGVuZ3RoIiwiZGVzY3JpcHRpb24iLCJiYW5uZXJJZCIsImZvcm1hdCIsImNvbG9yIiwiaXNTZW5zaXRpdmUiLCJhbGxvd1Jlbm90ZVRvRXh0ZXJuYWwiLCJyZXF1aXJlZCIsImRyaXZlRmlsZXNSZXBvc2l0b3J5IiwiY2hhbm5lbHNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwiY2hhbm5lbEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwiYmFubmVyIiwiZmluZE9uZUJ5IiwidXNlcklkIiwiY2hhbm5lbCIsImluc2VydE9uZSIsImdlbiIsInVuZGVmaW5lZCIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0Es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