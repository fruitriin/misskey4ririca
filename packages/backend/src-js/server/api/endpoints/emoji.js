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
 */ import { IsNull } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../endpoint-base.js";
import { EmojiEntityService } from "../../../core/entities/EmojiEntityService.js";
import { DI } from "../../../di-symbols.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: false,
    allowGet: true,
    cacheSec: 3600,
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'EmojiDetailed'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string'
        }
    },
    required: [
        'name'
    ]
};
export default class _class extends Endpoint {
    emojisRepository;
    emojiEntityService;
    constructor(emojisRepository, emojiEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const emoji = await this.emojisRepository.findOneOrFail({
                where: {
                    name: ps.name,
                    host: IsNull()
                }
            });
            return this.emojiEntityService.packDetailed(emoji);
        }), this.emojisRepository = emojisRepository, this.emojiEntityService = emojiEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.emojisRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof EmojisRepository === "undefined" ? Object : EmojisRepository,
        typeof EmojiEntityService === "undefined" ? Object : EmojiEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9lbW9qaS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSXNOdWxsIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IEVtb2ppc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgRW1vamlFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0Vtb2ppRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ21ldGEnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cdGFsbG93R2V0OiB0cnVlLFxuXHRjYWNoZVNlYzogMzYwMCxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdFbW9qaURldGFpbGVkJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7XG5cdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHR9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5lbW9qaXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgZW1vamlzUmVwb3NpdG9yeTogRW1vamlzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZW1vamlFbnRpdHlTZXJ2aWNlOiBFbW9qaUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBlbW9qaSA9IGF3YWl0IHRoaXMuZW1vamlzUmVwb3NpdG9yeS5maW5kT25lT3JGYWlsKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRuYW1lOiBwcy5uYW1lLFxuXHRcdFx0XHRcdGhvc3Q6IElzTnVsbCgpLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiB0aGlzLmVtb2ppRW50aXR5U2VydmljZS5wYWNrRGV0YWlsZWQoZW1vamkpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSXNOdWxsIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiRW1vamlFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwiYWxsb3dHZXQiLCJjYWNoZVNlYyIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwibmFtZSIsInJlcXVpcmVkIiwiZW1vamlzUmVwb3NpdG9yeSIsImVtb2ppRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJlbW9qaSIsImZpbmRPbmVPckZhaWwiLCJ3aGVyZSIsImhvc3QiLCJwYWNrRGV0YWlsZWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxRQUFRLFVBQVU7QUFDakMsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSxzQkFBZ0M7QUFDekQsU0FBU0Msa0JBQWtCLFFBQVEsK0NBQXdDO0FBQzNFLFNBQVNDLEVBQUUsUUFBUSx5QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBTztJQUVkQyxtQkFBbUI7SUFDbkJDLFVBQVU7SUFDVkMsVUFBVTtJQUVWQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxLQUFLO0lBQ047QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSixNQUFNO0lBQ05LLFlBQVk7UUFDWEMsTUFBTTtZQUNMTixNQUFNO1FBQ1A7SUFDRDtJQUNBTyxVQUFVO1FBQUM7S0FBTztBQUNuQixFQUFXO0FBR1gsZUFBZSxxQkFBY2hCOzs7SUFDNUIsWUFDQyxBQUNRaUIsZ0JBQWtDLEVBRTFDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ2YsTUFBTVUsVUFBVSxPQUFPTSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLE1BQU0sSUFBSSxDQUFDSixnQkFBZ0IsQ0FBQ0ssYUFBYSxDQUFDO2dCQUN2REMsT0FBTztvQkFDTlIsTUFBTUksR0FBR0osSUFBSTtvQkFDYlMsTUFBTTNCO2dCQUNQO1lBQ0Q7WUFFQSxPQUFPLElBQUksQ0FBQ3FCLGtCQUFrQixDQUFDTyxZQUFZLENBQUNKO1FBQzdDLFNBYlFKLG1CQUFBQSx1QkFFQUMscUJBQUFBO0lBWVQ7QUFDRDs7OzJCQWhCYUQifQ==