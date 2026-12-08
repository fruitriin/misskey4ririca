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
import { AnnouncementService } from "../../../../core/AnnouncementService.js";
export const meta = {
    tags: [
        'account'
    ],
    requireCredential: true,
    kind: 'write:account',
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        announcementId: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'announcementId'
    ]
};
export default class _class extends Endpoint {
    announcementService;
    constructor(announcementService){
        super(meta, paramDef, async (ps, me)=>{
            await this.announcementService.read(me, ps.announcementId);
        }), this.announcementService = announcementService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AnnouncementService === "undefined" ? Object : AnnouncementService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlYWQtYW5ub3VuY2VtZW50LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBBbm5vdW5jZW1lbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0Fubm91bmNlbWVudFNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhY2NvdW50J10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmFjY291bnQnLFxuXG5cdGVycm9yczoge1xuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGFubm91bmNlbWVudElkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydhbm5vdW5jZW1lbnRJZCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgYW5ub3VuY2VtZW50U2VydmljZTogQW5ub3VuY2VtZW50U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuYW5ub3VuY2VtZW50U2VydmljZS5yZWFkKG1lLCBwcy5hbm5vdW5jZW1lbnRJZCk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBbm5vdW5jZW1lbnRTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJlcnJvcnMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiYW5ub3VuY2VtZW50SWQiLCJmb3JtYXQiLCJyZXF1aXJlZCIsImFubm91bmNlbWVudFNlcnZpY2UiLCJwcyIsIm1lIiwicmVhZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLG1CQUFtQixRQUFRLDBDQUFnQztBQUVwRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFVO0lBRWpCQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsUUFBUSxDQUNSO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLGdCQUFnQjtZQUFFRixNQUFNO1lBQVVHLFFBQVE7UUFBYTtJQUN4RDtJQUNBQyxVQUFVO1FBQUM7S0FBaUI7QUFDN0IsRUFBVztBQUdYLGVBQWUscUJBQWNaOztJQUM1QixZQUNDLEFBQVFhLG1CQUF3QyxDQUMvQztRQUNELEtBQUssQ0FBQ1gsTUFBTUssVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsbUJBQW1CLENBQUNHLElBQUksQ0FBQ0QsSUFBSUQsR0FBR0osY0FBYztRQUMxRCxTQUpRRyxzQkFBQUE7SUFLVDtBQUNEIn0=