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
import { Endpoint } from "../endpoint-base.js";
import { MetaEntityService } from "../../../core/entities/MetaEntityService.js";
export const meta = {
    tags: [
        'meta'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        oneOf: [
            {
                type: 'object',
                ref: 'MetaLite'
            },
            {
                type: 'object',
                ref: 'MetaDetailed'
            }
        ]
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        detail: {
            type: 'boolean',
            default: true
        }
    },
    required: []
};
export default class _class extends Endpoint {
    metaEntityService;
    constructor(metaEntityService){
        super(meta, paramDef, async (ps, me)=>{
            return ps.detail ? await this.metaEntityService.packDetailed() : await this.metaEntityService.pack();
        }), this.metaEntityService = metaEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MetaEntityService === "undefined" ? Object : MetaEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9tZXRhLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBNZXRhRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9NZXRhRW50aXR5U2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ21ldGEnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogZmFsc2UsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0b25lT2Y6IFtcblx0XHRcdHsgdHlwZTogJ29iamVjdCcsIHJlZjogJ01ldGFMaXRlJyB9LFxuXHRcdFx0eyB0eXBlOiAnb2JqZWN0JywgcmVmOiAnTWV0YURldGFpbGVkJyB9LFxuXHRcdF0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0ZGV0YWlsOiB7IHR5cGU6ICdib29sZWFuJywgZGVmYXVsdDogdHJ1ZSB9LFxuXHR9LFxuXHRyZXF1aXJlZDogW10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0cHJpdmF0ZSBtZXRhRW50aXR5U2VydmljZTogTWV0YUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRyZXR1cm4gcHMuZGV0YWlsID8gYXdhaXQgdGhpcy5tZXRhRW50aXR5U2VydmljZS5wYWNrRGV0YWlsZWQoKSA6IGF3YWl0IHRoaXMubWV0YUVudGl0eVNlcnZpY2UucGFjaygpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiTWV0YUVudGl0eVNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9uZU9mIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiZGV0YWlsIiwiZGVmYXVsdCIsInJlcXVpcmVkIiwibWV0YUVudGl0eVNlcnZpY2UiLCJwcyIsIm1lIiwicGFja0RldGFpbGVkIiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEsc0JBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLDhDQUF1QztBQUV6RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFPO0lBRWRDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLE9BQU87WUFDTjtnQkFBRUQsTUFBTTtnQkFBVUUsS0FBSztZQUFXO1lBQ2xDO2dCQUFFRixNQUFNO2dCQUFVRSxLQUFLO1lBQWU7U0FDdEM7SUFDRjtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJILE1BQU07SUFDTkksWUFBWTtRQUNYQyxRQUFRO1lBQUVMLE1BQU07WUFBV00sU0FBUztRQUFLO0lBQzFDO0lBQ0FDLFVBQVUsRUFBRTtBQUNiLEVBQVc7QUFHWCxlQUFlLHFCQUFjYjs7SUFDNUIsWUFDQyxBQUFRYyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNaLE1BQU1PLFVBQVUsT0FBT00sSUFBSUM7WUFDaEMsT0FBT0QsR0FBR0osTUFBTSxHQUFHLE1BQU0sSUFBSSxDQUFDRyxpQkFBaUIsQ0FBQ0csWUFBWSxLQUFLLE1BQU0sSUFBSSxDQUFDSCxpQkFBaUIsQ0FBQ0ksSUFBSTtRQUNuRyxTQUpRSixvQkFBQUE7SUFLVDtBQUNEIn0=