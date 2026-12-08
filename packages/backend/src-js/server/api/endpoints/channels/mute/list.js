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
import { Endpoint } from "../../../endpoint-base.js";
import { ChannelMutingService } from "../../../../../core/ChannelMutingService.js";
import { ChannelEntityService } from "../../../../../core/entities/ChannelEntityService.js";
export const meta = {
    tags: [
        'channels',
        'mute'
    ],
    requireCredential: true,
    prohibitMoved: true,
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
    channelMutingService;
    channelEntityService;
    constructor(channelMutingService, channelEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const mutings = await this.channelMutingService.list({
                requestUserId: me.id
            });
            return await this.channelEntityService.packMany(mutings, me);
        }), this.channelMutingService = channelMutingService, this.channelEntityService = channelEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService,
        typeof ChannelEntityService === "undefined" ? Object : ChannelEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9jaGFubmVscy9tdXRlL2xpc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IENoYW5uZWxNdXRpbmdTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0NoYW5uZWxNdXRpbmdTZXJ2aWNlLmpzJztcbmltcG9ydCB7IENoYW5uZWxFbnRpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL2VudGl0aWVzL0NoYW5uZWxFbnRpdHlTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnY2hhbm5lbHMnLCAnbXV0ZSddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRwcm9oaWJpdE1vdmVkOiB0cnVlLFxuXG5cdGtpbmQ6ICdyZWFkOmNoYW5uZWxzJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHRcdFx0cmVmOiAnQ2hhbm5lbCcsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHt9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBjaGFubmVsTXV0aW5nU2VydmljZTogQ2hhbm5lbE11dGluZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGFubmVsRW50aXR5U2VydmljZTogQ2hhbm5lbEVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBtdXRpbmdzID0gYXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZS5saXN0KHtcblx0XHRcdFx0cmVxdWVzdFVzZXJJZDogbWUuaWQsXG5cdFx0XHR9KTtcblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLmNoYW5uZWxFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KG11dGluZ3MsIG1lKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkNoYW5uZWxNdXRpbmdTZXJ2aWNlIiwiQ2hhbm5lbEVudGl0eVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsIml0ZW1zIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwicmVxdWlyZWQiLCJjaGFubmVsTXV0aW5nU2VydmljZSIsImNoYW5uZWxFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsIm11dGluZ3MiLCJsaXN0IiwicmVxdWVzdFVzZXJJZCIsImlkIiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxvQkFBb0IsUUFBUSw4Q0FBaUM7QUFDdEUsU0FBU0Msb0JBQW9CLFFBQVEsdURBQTBDO0FBRS9FLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVk7S0FBTztJQUUxQkMsbUJBQW1CO0lBQ25CQyxlQUFlO0lBRWZDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVksQ0FBQztJQUNiQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2hCOzs7SUFDNUIsWUFDQyxBQUFRaUIsb0JBQTBDLEVBQ2xELEFBQVFDLG9CQUEwQyxDQUNqRDtRQUNELEtBQUssQ0FBQ2YsTUFBTVcsVUFBVSxPQUFPSyxJQUFJQztZQUNoQyxNQUFNQyxVQUFVLE1BQU0sSUFBSSxDQUFDSixvQkFBb0IsQ0FBQ0ssSUFBSSxDQUFDO2dCQUNwREMsZUFBZUgsR0FBR0ksRUFBRTtZQUNyQjtZQUNBLE9BQU8sTUFBTSxJQUFJLENBQUNOLG9CQUFvQixDQUFDTyxRQUFRLENBQUNKLFNBQVNEO1FBQzFELFNBUlFILHVCQUFBQSwyQkFDQUMsdUJBQUFBO0lBUVQ7QUFDRCJ9