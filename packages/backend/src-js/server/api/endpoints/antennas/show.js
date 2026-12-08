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
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'antennas',
        'account'
    ],
    requireCredential: true,
    kind: 'read:account',
    errors: {
        noSuchAntenna: {
            message: 'No such antenna.',
            code: 'NO_SUCH_ANTENNA',
            id: 'c06569fb-b025-4f23-b22d-1fcd20d2816b'
        }
    },
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Antenna'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        antennaId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'antennaId'
    ]
};
export default class _class extends Endpoint {
    antennasRepository;
    antennaEntityService;
    constructor(antennasRepository, antennaEntityService){
        super(meta, paramDef, async (ps, me)=>{
            // Fetch the antenna
            const antenna = await this.antennasRepository.findOneBy({
                id: ps.antennaId,
                userId: me.id
            });
            if (antenna == null) {
                throw new ApiError(meta.errors.noSuchAntenna);
            }
            return await this.antennaEntityService.pack(antenna);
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

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hbnRlbm5hcy9zaG93LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgQW50ZW5uYXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBBbnRlbm5hRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9BbnRlbm5hRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYW50ZW5uYXMnLCAnYWNjb3VudCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHRcdG5vU3VjaEFudGVubmE6IHtcblx0XHRcdG1lc3NhZ2U6ICdObyBzdWNoIGFudGVubmEuJyxcblx0XHRcdGNvZGU6ICdOT19TVUNIX0FOVEVOTkEnLFxuXHRcdFx0aWQ6ICdjMDY1NjlmYi1iMDI1LTRmMjMtYjIyZC0xZmNkMjBkMjgxNmInLFxuXHRcdH0sXG5cdH0sXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0cmVmOiAnQW50ZW5uYScsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0YW50ZW5uYUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydhbnRlbm5hSWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmFudGVubmFzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFudGVubmFzUmVwb3NpdG9yeTogQW50ZW5uYXNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBhbnRlbm5hRW50aXR5U2VydmljZTogQW50ZW5uYUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHQvLyBGZXRjaCB0aGUgYW50ZW5uYVxuXHRcdFx0Y29uc3QgYW50ZW5uYSA9IGF3YWl0IHRoaXMuYW50ZW5uYXNSZXBvc2l0b3J5LmZpbmRPbmVCeSh7XG5cdFx0XHRcdGlkOiBwcy5hbnRlbm5hSWQsXG5cdFx0XHRcdHVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblxuXHRcdFx0aWYgKGFudGVubmEgPT0gbnVsbCkge1xuXHRcdFx0XHR0aHJvdyBuZXcgQXBpRXJyb3IobWV0YS5lcnJvcnMubm9TdWNoQW50ZW5uYSk7XG5cdFx0XHR9XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmFudGVubmFFbnRpdHlTZXJ2aWNlLnBhY2soYW50ZW5uYSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBbnRlbm5hRW50aXR5U2VydmljZSIsIkRJIiwiQXBpRXJyb3IiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImVycm9ycyIsIm5vU3VjaEFudGVubmEiLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJhbnRlbm5hSWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImFudGVubmFzUmVwb3NpdG9yeSIsImFudGVubmFFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImFudGVubmEiLCJmaW5kT25lQnkiLCJ1c2VySWQiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLG9CQUFvQixRQUFRLG9EQUEwQztBQUMvRSxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBQ3JDLFNBQVNDLFFBQVEsUUFBUSxpQkFBaUI7QUFFMUMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7UUFBWTtLQUFVO0lBRTdCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUTtRQUNQQyxlQUFlO1lBQ2RDLFNBQVM7WUFDVEMsTUFBTTtZQUNOQyxJQUFJO1FBQ0w7SUFDRDtJQUVBQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsV0FBVztZQUFFTixNQUFNO1lBQVVPLFFBQVE7UUFBYTtJQUNuRDtJQUNBQyxVQUFVO1FBQUM7S0FBWTtBQUN4QixFQUFXO0FBR1gsZUFBZSxxQkFBY3RCOzs7SUFDNUIsWUFDQyxBQUNRdUIsa0JBQXNDLEVBRTlDLEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ3BCLE1BQU1jLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsb0JBQW9CO1lBQ3BCLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNKLGtCQUFrQixDQUFDSyxTQUFTLENBQUM7Z0JBQ3ZEaEIsSUFBSWEsR0FBR0wsU0FBUztnQkFDaEJTLFFBQVFILEdBQUdkLEVBQUU7WUFDZDtZQUVBLElBQUllLFdBQVcsTUFBTTtnQkFDcEIsTUFBTSxJQUFJeEIsU0FBU0MsS0FBS0ksTUFBTSxDQUFDQyxhQUFhO1lBQzdDO1lBRUEsT0FBTyxNQUFNLElBQUksQ0FBQ2Usb0JBQW9CLENBQUNNLElBQUksQ0FBQ0g7UUFDN0MsU0FoQlFKLHFCQUFBQSx5QkFFQUMsdUJBQUFBO0lBZVQ7QUFDRDs7OzJCQW5CYUQifQ==