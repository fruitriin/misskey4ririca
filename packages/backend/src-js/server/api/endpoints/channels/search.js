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
import { Brackets } from "typeorm";
import { Endpoint } from "../../endpoint-base.js";
import { QueryService } from "../../../../core/QueryService.js";
import { ChannelEntityService } from "../../../../core/entities/ChannelEntityService.js";
import { DI } from "../../../../di-symbols.js";
import { sqlLikeEscape } from "../../../../misc/sql-like-escape.js";
export const meta = {
    tags: [
        'channels'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Channel'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        query: {
            type: 'string'
        },
        type: {
            type: 'string',
            enum: [
                'nameAndDescription',
                'nameOnly'
            ],
            default: 'nameAndDescription'
        },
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
            default: 5
        }
    },
    required: [
        'query'
    ]
};
export default class _class extends Endpoint {
    channelsRepository;
    channelEntityService;
    queryService;
    constructor(channelsRepository, channelEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.channelsRepository.createQueryBuilder('channel'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('channel.isArchived = FALSE');
            if (ps.query !== '') {
                if (ps.type === 'nameAndDescription') {
                    query.andWhere(new Brackets((qb)=>{
                        qb.where('channel.name ILIKE :q', {
                            q: `%${sqlLikeEscape(ps.query)}%`
                        }).orWhere('channel.description ILIKE :q', {
                            q: `%${sqlLikeEscape(ps.query)}%`
                        });
                    }));
                } else {
                    query.andWhere('channel.name ILIKE :q', {
                        q: `%${sqlLikeEscape(ps.query)}%`
                    });
                }
            }
            const channels = await query.limit(ps.limit).getMany();
            return await Promise.all(channels.map((x)=>this.channelEntityService.pack(x, me)));
        }), this.channelsRepository = channelsRepository, this.channelEntityService = channelEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelsRepository === "undefined" ? Object : ChannelsRepository,
        typeof ChannelEntityService === "undefined" ? Object : ChannelEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9zZWFyY2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEJyYWNrZXRzIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDaGFubmVsc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IENoYW5uZWxFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NoYW5uZWxFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IHNxbExpa2VFc2NhcGUgfSBmcm9tICdAL21pc2Mvc3FsLWxpa2UtZXNjYXBlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2hhbm5lbHMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0NoYW5uZWwnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cXVlcnk6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHR0eXBlOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBbJ25hbWVBbmREZXNjcmlwdGlvbicsICduYW1lT25seSddLCBkZWZhdWx0OiAnbmFtZUFuZERlc2NyaXB0aW9uJyB9LFxuXHRcdHNpbmNlSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0dW50aWxJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0XHRzaW5jZURhdGU6IHsgdHlwZTogJ2ludGVnZXInIH0sXG5cdFx0dW50aWxEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdGxpbWl0OiB7IHR5cGU6ICdpbnRlZ2VyJywgbWluaW11bTogMSwgbWF4aW11bTogMTAwLCBkZWZhdWx0OiA1IH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3F1ZXJ5J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jaGFubmVsc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBjaGFubmVsc1JlcG9zaXRvcnk6IENoYW5uZWxzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgY2hhbm5lbEVudGl0eVNlcnZpY2U6IENoYW5uZWxFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcXVlcnlTZXJ2aWNlOiBRdWVyeVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBxdWVyeSA9IHRoaXMucXVlcnlTZXJ2aWNlLm1ha2VQYWdpbmF0aW9uUXVlcnkodGhpcy5jaGFubmVsc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdjaGFubmVsJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2NoYW5uZWwuaXNBcmNoaXZlZCA9IEZBTFNFJyk7XG5cblx0XHRcdGlmIChwcy5xdWVyeSAhPT0gJycpIHtcblx0XHRcdFx0aWYgKHBzLnR5cGUgPT09ICduYW1lQW5kRGVzY3JpcHRpb24nKSB7XG5cdFx0XHRcdFx0cXVlcnkuYW5kV2hlcmUobmV3IEJyYWNrZXRzKHFiID0+IHtcblx0XHRcdFx0XHRcdHFiXG5cdFx0XHRcdFx0XHRcdC53aGVyZSgnY2hhbm5lbC5uYW1lIElMSUtFIDpxJywgeyBxOiBgJSR7IHNxbExpa2VFc2NhcGUocHMucXVlcnkpIH0lYCB9KVxuXHRcdFx0XHRcdFx0XHQub3JXaGVyZSgnY2hhbm5lbC5kZXNjcmlwdGlvbiBJTElLRSA6cScsIHsgcTogYCUkeyBzcWxMaWtlRXNjYXBlKHBzLnF1ZXJ5KSB9JWAgfSk7XG5cdFx0XHRcdFx0fSkpO1xuXHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdHF1ZXJ5LmFuZFdoZXJlKCdjaGFubmVsLm5hbWUgSUxJS0UgOnEnLCB7IHE6IGAlJHsgc3FsTGlrZUVzY2FwZShwcy5xdWVyeSkgfSVgIH0pO1xuXHRcdFx0XHR9XG5cdFx0XHR9XG5cblx0XHRcdGNvbnN0IGNoYW5uZWxzID0gYXdhaXQgcXVlcnlcblx0XHRcdFx0LmxpbWl0KHBzLmxpbWl0KVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgUHJvbWlzZS5hbGwoY2hhbm5lbHMubWFwKHggPT4gdGhpcy5jaGFubmVsRW50aXR5U2VydmljZS5wYWNrKHgsIG1lKSkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkJyYWNrZXRzIiwiRW5kcG9pbnQiLCJRdWVyeVNlcnZpY2UiLCJDaGFubmVsRW50aXR5U2VydmljZSIsIkRJIiwic3FsTGlrZUVzY2FwZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicXVlcnkiLCJlbnVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwibGltaXQiLCJtaW5pbXVtIiwibWF4aW11bSIsInJlcXVpcmVkIiwiY2hhbm5lbHNSZXBvc2l0b3J5IiwiY2hhbm5lbEVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwibWFrZVBhZ2luYXRpb25RdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsImFuZFdoZXJlIiwicWIiLCJ3aGVyZSIsInEiLCJvcldoZXJlIiwiY2hhbm5lbHMiLCJnZXRNYW55IiwiUHJvbWlzZSIsImFsbCIsIm1hcCIsIngiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsVUFBVTtBQUNuQyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFFdEQsU0FBU0Msb0JBQW9CLFFBQVEsb0RBQTBDO0FBQy9FLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFDckMsU0FBU0MsYUFBYSxRQUFRLHNDQUE0QjtBQUUxRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFXO0lBRWxCQyxtQkFBbUI7SUFFbkJDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLE9BQU87WUFDTkgsTUFBTTtZQUNOQyxVQUFVO1lBQU9DLFVBQVU7WUFDM0JFLEtBQUs7UUFDTjtJQUNEO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkwsTUFBTTtJQUNOTSxZQUFZO1FBQ1hDLE9BQU87WUFBRVAsTUFBTTtRQUFTO1FBQ3hCQSxNQUFNO1lBQUVBLE1BQU07WUFBVVEsTUFBTTtnQkFBQztnQkFBc0I7YUFBVztZQUFFQyxTQUFTO1FBQXFCO1FBQ2hHQyxTQUFTO1lBQUVWLE1BQU07WUFBVVcsUUFBUTtRQUFhO1FBQ2hEQyxTQUFTO1lBQUVaLE1BQU07WUFBVVcsUUFBUTtRQUFhO1FBQ2hERSxXQUFXO1lBQUViLE1BQU07UUFBVTtRQUM3QmMsV0FBVztZQUFFZCxNQUFNO1FBQVU7UUFDN0JlLE9BQU87WUFBRWYsTUFBTTtZQUFXZ0IsU0FBUztZQUFHQyxTQUFTO1lBQUtSLFNBQVM7UUFBRTtJQUNoRTtJQUNBUyxVQUFVO1FBQUM7S0FBUTtBQUNwQixFQUFXO0FBR1gsZUFBZSxxQkFBYzNCOzs7O0lBQzVCLFlBQ0MsQUFDUTRCLGtCQUFzQyxFQUU5QyxBQUFRQyxvQkFBMEMsRUFDbEQsQUFBUUMsWUFBMEIsQ0FDakM7UUFDRCxLQUFLLENBQUN6QixNQUFNUyxVQUFVLE9BQU9pQixJQUFJQztZQUNoQyxNQUFNaEIsUUFBUSxJQUFJLENBQUNjLFlBQVksQ0FBQ0csbUJBQW1CLENBQUMsSUFBSSxDQUFDTCxrQkFBa0IsQ0FBQ00sa0JBQWtCLENBQUMsWUFBWUgsR0FBR1osT0FBTyxFQUFFWSxHQUFHVixPQUFPLEVBQUVVLEdBQUdULFNBQVMsRUFBRVMsR0FBR1IsU0FBUyxFQUMzSlksUUFBUSxDQUFDO1lBRVgsSUFBSUosR0FBR2YsS0FBSyxLQUFLLElBQUk7Z0JBQ3BCLElBQUllLEdBQUd0QixJQUFJLEtBQUssc0JBQXNCO29CQUNyQ08sTUFBTW1CLFFBQVEsQ0FBQyxJQUFJcEMsU0FBU3FDLENBQUFBO3dCQUMzQkEsR0FDRUMsS0FBSyxDQUFDLHlCQUF5Qjs0QkFBRUMsR0FBRyxDQUFDLENBQUMsRUFBR2xDLGNBQWMyQixHQUFHZixLQUFLLEVBQUcsQ0FBQyxDQUFDO3dCQUFDLEdBQ3JFdUIsT0FBTyxDQUFDLGdDQUFnQzs0QkFBRUQsR0FBRyxDQUFDLENBQUMsRUFBR2xDLGNBQWMyQixHQUFHZixLQUFLLEVBQUcsQ0FBQyxDQUFDO3dCQUFDO29CQUNqRjtnQkFDRCxPQUFPO29CQUNOQSxNQUFNbUIsUUFBUSxDQUFDLHlCQUF5Qjt3QkFBRUcsR0FBRyxDQUFDLENBQUMsRUFBR2xDLGNBQWMyQixHQUFHZixLQUFLLEVBQUcsQ0FBQyxDQUFDO29CQUFDO2dCQUMvRTtZQUNEO1lBRUEsTUFBTXdCLFdBQVcsTUFBTXhCLE1BQ3JCUSxLQUFLLENBQUNPLEdBQUdQLEtBQUssRUFDZGlCLE9BQU87WUFFVCxPQUFPLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQ0gsU0FBU0ksR0FBRyxDQUFDQyxDQUFBQSxJQUFLLElBQUksQ0FBQ2hCLG9CQUFvQixDQUFDaUIsSUFBSSxDQUFDRCxHQUFHYjtRQUM5RSxTQTFCUUoscUJBQUFBLHlCQUVBQyx1QkFBQUEsMkJBQ0FDLGVBQUFBO0lBd0JUO0FBQ0Q7OzsyQkE3QmFGIn0=