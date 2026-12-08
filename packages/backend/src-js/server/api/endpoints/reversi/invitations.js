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
import { UserEntityService } from "../../../../core/entities/UserEntityService.js";
import { ReversiService } from "../../../../core/ReversiService.js";
export const meta = {
    requireCredential: true,
    kind: 'read:account',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            ref: 'UserLite'
        }
    }
};
export const paramDef = {};
export default class _class extends Endpoint {
    userEntityService;
    reversiService;
    constructor(userEntityService, reversiService){
        super(meta, paramDef, async (ps, me)=>{
            const invitations = await this.reversiService.getInvitations(me);
            return await this.userEntityService.packMany(invitations, me);
        }), this.userEntityService = userEntityService, this.reversiService = reversiService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UserEntityService === "undefined" ? Object : UserEntityService,
        typeof ReversiService === "undefined" ? Object : ReversiService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXZlcnNpL2ludml0YXRpb25zLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IFVzZXJFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL1VzZXJFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFJldmVyc2lTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1JldmVyc2lTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmFjY291bnQnLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHsgcmVmOiAnVXNlckxpdGUnIH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSByZXZlcnNpU2VydmljZTogUmV2ZXJzaVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBpbnZpdGF0aW9ucyA9IGF3YWl0IHRoaXMucmV2ZXJzaVNlcnZpY2UuZ2V0SW52aXRhdGlvbnMobWUpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueShpbnZpdGF0aW9ucywgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiVXNlckVudGl0eVNlcnZpY2UiLCJSZXZlcnNpU2VydmljZSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJ1c2VyRW50aXR5U2VydmljZSIsInJldmVyc2lTZXJ2aWNlIiwicHMiLCJtZSIsImludml0YXRpb25zIiwiZ2V0SW52aXRhdGlvbnMiLCJwYWNrTWFueSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBaUJBLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxpQkFBaUIsUUFBUSxpREFBdUM7QUFDekUsU0FBU0MsY0FBYyxRQUFRLHFDQUEyQjtBQUUxRCxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLG1CQUFtQjtJQUVuQkMsTUFBTTtJQUVOQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQUVDLEtBQUs7UUFBVztJQUMxQjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVcsQ0FDeEIsRUFBVztBQUdYLGVBQWUscUJBQWNaOzs7SUFDNUIsWUFDQyxBQUFRYSxpQkFBb0MsRUFDNUMsQUFBUUMsY0FBOEIsQ0FDckM7UUFDRCxLQUFLLENBQUNYLE1BQU1TLFVBQVUsT0FBT0csSUFBSUM7WUFDaEMsTUFBTUMsY0FBYyxNQUFNLElBQUksQ0FBQ0gsY0FBYyxDQUFDSSxjQUFjLENBQUNGO1lBRTdELE9BQU8sTUFBTSxJQUFJLENBQUNILGlCQUFpQixDQUFDTSxRQUFRLENBQUNGLGFBQWFEO1FBQzNELFNBUFFILG9CQUFBQSx3QkFDQUMsaUJBQUFBO0lBT1Q7QUFDRCJ9