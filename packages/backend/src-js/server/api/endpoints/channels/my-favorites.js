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
export const meta = {
    tags: [
        'channels',
        'account'
    ],
    requireCredential: true,
    kind: 'read:channels',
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
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    channelFavoritesRepository;
    channelEntityService;
    constructor(channelFavoritesRepository, channelEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.channelFavoritesRepository.createQueryBuilder('favorite').andWhere('favorite.userId = :meId', {
                meId: me.id
            }).leftJoinAndSelect('favorite.channel', 'channel');
            const favorites = await query.getMany();
            return await Promise.all(favorites.map((x)=>this.channelEntityService.pack(x.channel, me)));
        }), this.channelFavoritesRepository = channelFavoritesRepository, this.channelEntityService = channelEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.channelFavoritesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelFavoritesRepository === "undefined" ? Object : ChannelFavoritesRepository,
        typeof ChannelEntityService === "undefined" ? Object : ChannelEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9teS1mYXZvcml0ZXMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBDaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgQ2hhbm5lbEVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvQ2hhbm5lbEVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydjaGFubmVscycsICdhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3JlYWQ6Y2hhbm5lbHMnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdDaGFubmVsJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5jaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5OiBDaGFubmVsRmF2b3JpdGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgY2hhbm5lbEVudGl0eVNlcnZpY2U6IENoYW5uZWxFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLmNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignZmF2b3JpdGUnKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ2Zhdm9yaXRlLnVzZXJJZCA9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ2Zhdm9yaXRlLmNoYW5uZWwnLCAnY2hhbm5lbCcpO1xuXG5cdFx0XHRjb25zdCBmYXZvcml0ZXMgPSBhd2FpdCBxdWVyeVxuXHRcdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgUHJvbWlzZS5hbGwoZmF2b3JpdGVzLm1hcCh4ID0+IHRoaXMuY2hhbm5lbEVudGl0eVNlcnZpY2UucGFjayh4LmNoYW5uZWwhLCBtZSkpKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNoYW5uZWxFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyZXF1aXJlZCIsImNoYW5uZWxGYXZvcml0ZXNSZXBvc2l0b3J5IiwiY2hhbm5lbEVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJjcmVhdGVRdWVyeUJ1aWxkZXIiLCJhbmRXaGVyZSIsIm1lSWQiLCJpZCIsImxlZnRKb2luQW5kU2VsZWN0IiwiZmF2b3JpdGVzIiwiZ2V0TWFueSIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJ4IiwicGFjayIsImNoYW5uZWwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0Msb0JBQW9CLFFBQVEsb0RBQTBDO0FBQy9FLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBWTtLQUFVO0lBRTdCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVksQ0FDWjtJQUNBQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2Y7OztJQUM1QixZQUNDLEFBQ1FnQiwwQkFBc0QsRUFFOUQsQUFBUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDZCxNQUFNVSxVQUFVLE9BQU9LLElBQUlDO1lBQ2hDLE1BQU1DLFFBQVEsSUFBSSxDQUFDSiwwQkFBMEIsQ0FBQ0ssa0JBQWtCLENBQUMsWUFDL0RDLFFBQVEsQ0FBQywyQkFBMkI7Z0JBQUVDLE1BQU1KLEdBQUdLLEVBQUU7WUFBQyxHQUNsREMsaUJBQWlCLENBQUMsb0JBQW9CO1lBRXhDLE1BQU1DLFlBQVksTUFBTU4sTUFDdEJPLE9BQU87WUFFVCxPQUFPLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQ0gsVUFBVUksR0FBRyxDQUFDQyxDQUFBQSxJQUFLLElBQUksQ0FBQ2Qsb0JBQW9CLENBQUNlLElBQUksQ0FBQ0QsRUFBRUUsT0FBTyxFQUFHZDtRQUN4RixTQWJRSCw2QkFBQUEsaUNBRUFDLHVCQUFBQTtJQVlUO0FBQ0Q7OzsyQkFoQmFEIn0=