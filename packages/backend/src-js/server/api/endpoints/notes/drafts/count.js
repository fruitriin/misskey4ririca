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
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'notes',
        'drafts'
    ],
    requireCredential: true,
    prohibitMoved: true,
    kind: 'read:account',
    res: {
        type: 'number',
        optional: false,
        nullable: false,
        description: 'The number of drafts'
    },
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    noteDraftsRepository;
    constructor(noteDraftsRepository){
        super(meta, paramDef, async (ps, me)=>{
            const count = await this.noteDraftsRepository.createQueryBuilder('drafts').where('drafts.userId = :meId', {
                meId: me.id
            }).getCount();
            return count;
        }), this.noteDraftsRepository = noteDraftsRepository;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.noteDraftsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NoteDraftsRepository === "undefined" ? Object : NoteDraftsRepository
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9kcmFmdHMvY291bnQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBOb3RlRHJhZnRzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydub3RlcycsICdkcmFmdHMnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdudW1iZXInLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGRlc2NyaXB0aW9uOiAnVGhlIG51bWJlciBvZiBkcmFmdHMnLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5ub3RlRHJhZnRzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIG5vdGVEcmFmdHNSZXBvc2l0b3J5OiBOb3RlRHJhZnRzUmVwb3NpdG9yeSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGNvdW50ID0gYXdhaXQgdGhpcy5ub3RlRHJhZnRzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2RyYWZ0cycpXG5cdFx0XHRcdC53aGVyZSgnZHJhZnRzLnVzZXJJZCA9IDptZUlkJywgeyBtZUlkOiBtZS5pZCB9KVxuXHRcdFx0XHQuZ2V0Q291bnQoKTtcblxuXHRcdFx0cmV0dXJuIGNvdW50O1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsImRlc2NyaXB0aW9uIiwiZXJyb3JzIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJub3RlRHJhZnRzUmVwb3NpdG9yeSIsInBzIiwibWUiLCJjb3VudCIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwibWVJZCIsImlkIiwiZ2V0Q291bnQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQVM7SUFFekJDLG1CQUFtQjtJQUVuQkMsZUFBZTtJQUVmQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7UUFDM0JDLGFBQWE7SUFDZDtJQUVBQyxRQUFRLENBQ1I7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVksQ0FDWjtJQUNBQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2Y7O0lBQzVCLFlBQ0MsQUFDUWdCLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ2QsTUFBTVcsVUFBVSxPQUFPSSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDSCxvQkFBb0IsQ0FBQ0ksa0JBQWtCLENBQUMsVUFDL0RDLEtBQUssQ0FBQyx5QkFBeUI7Z0JBQUVDLE1BQU1KLEdBQUdLLEVBQUU7WUFBQyxHQUM3Q0MsUUFBUTtZQUVWLE9BQU9MO1FBQ1IsU0FSUUgsdUJBQUFBO0lBU1Q7QUFDRDs7OzJCQVhhQSJ9