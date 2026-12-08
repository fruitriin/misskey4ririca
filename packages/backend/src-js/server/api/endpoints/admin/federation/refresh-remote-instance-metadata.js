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
import { FetchInstanceMetadataService } from "../../../../../core/FetchInstanceMetadataService.js";
import { UtilityService } from "../../../../../core/UtilityService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requireModerator: true,
    kind: 'write:admin:federation'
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
    fetchInstanceMetadataService;
    constructor(instancesRepository, utilityService, fetchInstanceMetadataService){
        super(meta, paramDef, async (ps, me)=>{
            const instance = await this.instancesRepository.findOneBy({
                host: this.utilityService.toPuny(ps.host)
            });
            if (instance == null) {
                throw new Error('instance not found');
            }
            this.fetchInstanceMetadataService.fetchInstanceMetadata(instance, true);
        }), this.instancesRepository = instancesRepository, this.utilityService = utilityService, this.fetchInstanceMetadataService = fetchInstanceMetadataService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.instancesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof InstancesRepository === "undefined" ? Object : InstancesRepository,
        typeof UtilityService === "undefined" ? Object : UtilityService,
        typeof FetchInstanceMetadataService === "undefined" ? Object : FetchInstanceMetadataService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9mZWRlcmF0aW9uL3JlZnJlc2gtcmVtb3RlLWluc3RhbmNlLW1ldGFkYXRhLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgSW5zdGFuY2VzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgRmV0Y2hJbnN0YW5jZU1ldGFkYXRhU2VydmljZSB9IGZyb20gJ0AvY29yZS9GZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFV0aWxpdHlTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL1V0aWxpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYWRtaW4nXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblx0cmVxdWlyZU1vZGVyYXRvcjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOmZlZGVyYXRpb24nLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGhvc3Q6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnaG9zdCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuaW5zdGFuY2VzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGluc3RhbmNlc1JlcG9zaXRvcnk6IEluc3RhbmNlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHV0aWxpdHlTZXJ2aWNlOiBVdGlsaXR5U2VydmljZSxcblx0XHRwcml2YXRlIGZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2U6IEZldGNoSW5zdGFuY2VNZXRhZGF0YVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBpbnN0YW5jZSA9IGF3YWl0IHRoaXMuaW5zdGFuY2VzUmVwb3NpdG9yeS5maW5kT25lQnkoeyBob3N0OiB0aGlzLnV0aWxpdHlTZXJ2aWNlLnRvUHVueShwcy5ob3N0KSB9KTtcblxuXHRcdFx0aWYgKGluc3RhbmNlID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCdpbnN0YW5jZSBub3QgZm91bmQnKTtcblx0XHRcdH1cblxuXHRcdFx0dGhpcy5mZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlLmZldGNoSW5zdGFuY2VNZXRhZGF0YShpbnN0YW5jZSwgdHJ1ZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJGZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlIiwiVXRpbGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlTW9kZXJhdG9yIiwia2luZCIsInBhcmFtRGVmIiwidHlwZSIsInByb3BlcnRpZXMiLCJob3N0IiwicmVxdWlyZWQiLCJpbnN0YW5jZXNSZXBvc2l0b3J5IiwidXRpbGl0eVNlcnZpY2UiLCJmZXRjaEluc3RhbmNlTWV0YWRhdGFTZXJ2aWNlIiwicHMiLCJtZSIsImluc3RhbmNlIiwiZmluZE9uZUJ5IiwidG9QdW55IiwiRXJyb3IiLCJmZXRjaEluc3RhbmNlTWV0YWRhdGEiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsNEJBQTRCLFFBQVEsc0RBQXlDO0FBQ3RGLFNBQVNDLGNBQWMsUUFBUSx3Q0FBMkI7QUFDMUQsU0FBU0MsRUFBRSxRQUFRLCtCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUNuQkMsa0JBQWtCO0lBQ2xCQyxNQUFNO0FBQ1AsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE1BQU07WUFBRUYsTUFBTTtRQUFTO0lBQ3hCO0lBQ0FHLFVBQVU7UUFBQztLQUFPO0FBQ25CLEVBQVc7QUFHWCxlQUFlLHFCQUFjYjs7OztJQUM1QixZQUNDLEFBQ1FjLG1CQUF3QyxFQUVoRCxBQUFRQyxjQUE4QixFQUN0QyxBQUFRQyw0QkFBMEQsQ0FDakU7UUFDRCxLQUFLLENBQUNaLE1BQU1LLFVBQVUsT0FBT1EsSUFBSUM7WUFDaEMsTUFBTUMsV0FBVyxNQUFNLElBQUksQ0FBQ0wsbUJBQW1CLENBQUNNLFNBQVMsQ0FBQztnQkFBRVIsTUFBTSxJQUFJLENBQUNHLGNBQWMsQ0FBQ00sTUFBTSxDQUFDSixHQUFHTCxJQUFJO1lBQUU7WUFFdEcsSUFBSU8sWUFBWSxNQUFNO2dCQUNyQixNQUFNLElBQUlHLE1BQU07WUFDakI7WUFFQSxJQUFJLENBQUNOLDRCQUE0QixDQUFDTyxxQkFBcUIsQ0FBQ0osVUFBVTtRQUNuRSxTQWJRTCxzQkFBQUEsMEJBRUFDLGlCQUFBQSxxQkFDQUMsK0JBQUFBO0lBV1Q7QUFDRDs7OzJCQWhCYUYifQ==