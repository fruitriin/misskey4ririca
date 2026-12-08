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
import { InstanceEntityService } from "../../../../core/entities/InstanceEntityService.js";
import { UtilityService } from "../../../../core/UtilityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    tags: [
        'federation'
    ],
    requireCredential: false,
    res: {
        type: 'object',
        optional: false,
        nullable: true,
        ref: 'FederationInstance'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        host: {
            type: 'string'
        }
    },
    required: [
        'host'
    ]
};
export default class _class extends Endpoint {
    instancesRepository;
    utilityService;
    instanceEntityService;
    constructor(instancesRepository, utilityService, instanceEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const instance = await this.instancesRepository.findOneBy({
                host: this.utilityService.toPuny(ps.host)
            });
            return instance ? await this.instanceEntityService.pack(instance, me) : null;
        }), this.instancesRepository = instancesRepository, this.utilityService = utilityService, this.instanceEntityService = instanceEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof InstanceEntityService === "undefined" ? Object : InstanceEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9mZWRlcmF0aW9uL3Nob3ctaW5zdGFuY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBJbnN0YW5jZXNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBJbnN0YW5jZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvSW5zdGFuY2VFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZmVkZXJhdGlvbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiBmYWxzZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiB0cnVlLFxuXHRcdHJlZjogJ0ZlZGVyYXRpb25JbnN0YW5jZScsXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0aG9zdDogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWydob3N0J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5pbnN0YW5jZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgaW5zdGFuY2VzUmVwb3NpdG9yeTogSW5zdGFuY2VzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgdXRpbGl0eVNlcnZpY2U6IFV0aWxpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgaW5zdGFuY2VFbnRpdHlTZXJ2aWNlOiBJbnN0YW5jZUVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBpbnN0YW5jZSA9IGF3YWl0IHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeVxuXHRcdFx0XHQuZmluZE9uZUJ5KHsgaG9zdDogdGhpcy51dGlsaXR5U2VydmljZS50b1B1bnkocHMuaG9zdCkgfSk7XG5cblx0XHRcdHJldHVybiBpbnN0YW5jZSA/IGF3YWl0IHRoaXMuaW5zdGFuY2VFbnRpdHlTZXJ2aWNlLnBhY2soaW5zdGFuY2UsIG1lKSA6IG51bGw7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJJbnN0YW5jZUVudGl0eVNlcnZpY2UiLCJVdGlsaXR5U2VydmljZSIsIkRJIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwicmVmIiwicGFyYW1EZWYiLCJwcm9wZXJ0aWVzIiwiaG9zdCIsInJlcXVpcmVkIiwiaW5zdGFuY2VzUmVwb3NpdG9yeSIsInV0aWxpdHlTZXJ2aWNlIiwiaW5zdGFuY2VFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImluc3RhbmNlIiwiZmluZE9uZUJ5IiwidG9QdW55IiwicGFjayJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxxQkFBcUIsUUFBUSxxREFBMkM7QUFDakYsU0FBU0MsY0FBYyxRQUFRLHFDQUEyQjtBQUMxRCxTQUFTQyxFQUFFLFFBQVEsNEJBQWtCO0FBRXJDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQWE7SUFFcEJDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkosTUFBTTtJQUNOSyxZQUFZO1FBQ1hDLE1BQU07WUFBRU4sTUFBTTtRQUFTO0lBQ3hCO0lBQ0FPLFVBQVU7UUFBQztLQUFPO0FBQ25CLEVBQVc7QUFHWCxlQUFlLHFCQUFjZjs7OztJQUM1QixZQUNDLEFBQ1FnQixtQkFBd0MsRUFFaEQsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMscUJBQTRDLENBQ25EO1FBQ0QsS0FBSyxDQUFDZCxNQUFNUSxVQUFVLE9BQU9PLElBQUlDO1lBQ2hDLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNMLG1CQUFtQixDQUM3Q00sU0FBUyxDQUFDO2dCQUFFUixNQUFNLElBQUksQ0FBQ0csY0FBYyxDQUFDTSxNQUFNLENBQUNKLEdBQUdMLElBQUk7WUFBRTtZQUV4RCxPQUFPTyxXQUFXLE1BQU0sSUFBSSxDQUFDSCxxQkFBcUIsQ0FBQ00sSUFBSSxDQUFDSCxVQUFVRCxNQUFNO1FBQ3pFLFNBVlFKLHNCQUFBQSwwQkFFQUMsaUJBQUFBLHFCQUNBQyx3QkFBQUE7SUFRVDtBQUNEOzs7MkJBYmFGIn0=