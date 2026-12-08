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
import { AntennaEntityService } from "../../../../core/entities/AntennaEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'antennas',
        'account'
    ],
    requireCredential: true,
    kind: 'read:account',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Antenna'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    antennasRepository;
    antennaEntityService;
    constructor(antennasRepository, antennaEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const antennas = await this.antennasRepository.findBy({
                userId: me.id
            });
            return await Promise.all(antennas.map((x)=>this.antennaEntityService.pack(x)));
        }), this.antennasRepository = antennasRepository, this.antennaEntityService = antennaEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.antennasRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof AntennaEntityService === "undefined" ? Object : AntennaEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hbnRlbm5hcy9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQW50ZW5uYXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBBbnRlbm5hRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9BbnRlbm5hRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2FudGVubmFzJywgJ2FjY291bnQnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDphY2NvdW50JyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQW50ZW5uYScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHt9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hbnRlbm5hc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhbnRlbm5hc1JlcG9zaXRvcnk6IEFudGVubmFzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgYW50ZW5uYUVudGl0eVNlcnZpY2U6IEFudGVubmFFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgYW50ZW5uYXMgPSBhd2FpdCB0aGlzLmFudGVubmFzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCBQcm9taXNlLmFsbChhbnRlbm5hcy5tYXAoeCA9PiB0aGlzLmFudGVubmFFbnRpdHlTZXJ2aWNlLnBhY2soeCkpKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkFudGVubmFFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJyZXF1aXJlZCIsImFudGVubmFzUmVwb3NpdG9yeSIsImFudGVubmFFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImFudGVubmFzIiwiZmluZEJ5IiwidXNlcklkIiwiaWQiLCJQcm9taXNlIiwiYWxsIiwibWFwIiwieCIsInBhY2siXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFFekQsU0FBU0Msb0JBQW9CLFFBQVEsb0RBQTBDO0FBQy9FLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBWTtLQUFVO0lBRTdCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVksQ0FBQztJQUNiQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2Y7OztJQUM1QixZQUNDLEFBQ1FnQixrQkFBc0MsRUFFOUMsQUFBUUMsb0JBQTBDLENBQ2pEO1FBQ0QsS0FBSyxDQUFDZCxNQUFNVSxVQUFVLE9BQU9LLElBQUlDO1lBQ2hDLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNKLGtCQUFrQixDQUFDSyxNQUFNLENBQUM7Z0JBQ3JEQyxRQUFRSCxHQUFHSSxFQUFFO1lBQ2Q7WUFFQSxPQUFPLE1BQU1DLFFBQVFDLEdBQUcsQ0FBQ0wsU0FBU00sR0FBRyxDQUFDQyxDQUFBQSxJQUFLLElBQUksQ0FBQ1Ysb0JBQW9CLENBQUNXLElBQUksQ0FBQ0Q7UUFDM0UsU0FWUVgscUJBQUFBLHlCQUVBQyx1QkFBQUE7SUFTVDtBQUNEOzs7MkJBYmFEIn0=