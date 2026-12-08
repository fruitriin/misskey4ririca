function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { AchievementService } from "../../../../core/AchievementService.js";
import { ACHIEVEMENT_TYPES } from "../../../../models/UserProfile.js";
export const meta = {
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:account'
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string',
            enum: ACHIEVEMENT_TYPES
        }
    },
    required: [
        'name'
    ]
};
export default class _class extends Endpoint {
    achievementService;
    constructor(achievementService){
        super(meta, paramDef, async (ps, me)=>{
            await this.achievementService.create(me.id, ps.name);
        }), this.achievementService = achievementService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AchievementService === "undefined" ? Object : AchievementService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2NsYWltLWFjaGlldmVtZW50LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBBY2hpZXZlbWVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvQWNoaWV2ZW1lbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFDSElFVkVNRU5UX1RZUEVTIH0gZnJvbSAnQC9tb2RlbHMvVXNlclByb2ZpbGUuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphY2NvdW50Jyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnLCBlbnVtOiBBQ0hJRVZFTUVOVF9UWVBFUyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyduYW1lJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBhY2hpZXZlbWVudFNlcnZpY2U6IEFjaGlldmVtZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuYWNoaWV2ZW1lbnRTZXJ2aWNlLmNyZWF0ZShtZS5pZCwgcHMubmFtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBY2hpZXZlbWVudFNlcnZpY2UiLCJBQ0hJRVZFTUVOVF9UWVBFUyIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInByb2hpYml0TW92ZWQiLCJraW5kIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsIm5hbWUiLCJlbnVtIiwicmVxdWlyZWQiLCJhY2hpZXZlbWVudFNlcnZpY2UiLCJwcyIsIm1lIiwiY3JlYXRlIiwiaWQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSx5Q0FBK0I7QUFDbEUsU0FBU0MsaUJBQWlCLFFBQVEsb0NBQTBCO0FBRTVELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsbUJBQW1CO0lBQ25CQyxlQUFlO0lBQ2ZDLE1BQU07QUFDUCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsTUFBTTtZQUFFRixNQUFNO1lBQVVHLE1BQU1UO1FBQWtCO0lBQ2pEO0lBQ0FVLFVBQVU7UUFBQztLQUFPO0FBQ25CLEVBQVc7QUFHWCxlQUFlLHFCQUFjWjs7SUFDNUIsWUFDQyxBQUFRYSxrQkFBc0MsQ0FDN0M7UUFDRCxLQUFLLENBQUNWLE1BQU1JLFVBQVUsT0FBT08sSUFBSUM7WUFDaEMsTUFBTSxJQUFJLENBQUNGLGtCQUFrQixDQUFDRyxNQUFNLENBQUNELEdBQUdFLEVBQUUsRUFBRUgsR0FBR0osSUFBSTtRQUNwRCxTQUpRRyxxQkFBQUE7SUFLVDtBQUNEIn0=