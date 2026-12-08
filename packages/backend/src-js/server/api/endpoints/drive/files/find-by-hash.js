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
import { DriveFileEntityService } from "../../../../../core/entities/DriveFileEntityService.js";
import { DI } from "../../../../../di-symbols.js";
export const meta = {
    tags: [
        'drive'
    ],
    requireCredential: true,
    kind: 'read:drive',
    description: 'Search for a drive file by a hash of the contents.',
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'DriveFile'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        md5: {
            type: 'string'
        }
    },
    required: [
        'md5'
    ]
};
export default class _class extends Endpoint {
    driveFilesRepository;
    driveFileEntityService;
    constructor(driveFilesRepository, driveFileEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const files = await this.driveFilesRepository.findBy({
                md5: ps.md5,
                userId: me.id
            });
            return await this.driveFileEntityService.packMany(files, {
                self: true
            });
        }), this.driveFilesRepository = driveFilesRepository, this.driveFileEntityService = driveFileEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.driveFilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFilesRepository === "undefined" ? Object : DriveFilesRepository,
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy9maW5kLWJ5LWhhc2gudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB0eXBlIHsgRHJpdmVGaWxlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgRHJpdmVGaWxlRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Ecml2ZUZpbGVFbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZHJpdmUnXSxcblxuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRraW5kOiAncmVhZDpkcml2ZScsXG5cblx0ZGVzY3JpcHRpb246ICdTZWFyY2ggZm9yIGEgZHJpdmUgZmlsZSBieSBhIGhhc2ggb2YgdGhlIGNvbnRlbnRzLicsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ0RyaXZlRmlsZScsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRtZDU6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnbWQ1J10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5kcml2ZUZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGRyaXZlRmlsZXNSZXBvc2l0b3J5OiBEcml2ZUZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IGZpbGVzID0gYXdhaXQgdGhpcy5kcml2ZUZpbGVzUmVwb3NpdG9yeS5maW5kQnkoe1xuXHRcdFx0XHRtZDU6IHBzLm1kNSxcblx0XHRcdFx0dXNlcklkOiBtZS5pZCxcblx0XHRcdH0pO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy5kcml2ZUZpbGVFbnRpdHlTZXJ2aWNlLnBhY2tNYW55KGZpbGVzLCB7IHNlbGY6IHRydWUgfSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJEcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImRlc2NyaXB0aW9uIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsIm1kNSIsInJlcXVpcmVkIiwiZHJpdmVGaWxlc1JlcG9zaXRvcnkiLCJkcml2ZUZpbGVFbnRpdHlTZXJ2aWNlIiwicHMiLCJtZSIsImZpbGVzIiwiZmluZEJ5IiwidXNlcklkIiwiaWQiLCJwYWNrTWFueSIsInNlbGYiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFDekQsU0FBU0Msc0JBQXNCLFFBQVEseURBQTRDO0FBQ25GLFNBQVNDLEVBQUUsUUFBUSwrQkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxtQkFBbUI7SUFFbkJDLE1BQU07SUFFTkMsYUFBYTtJQUViQyxLQUFLO1FBQ0pDLE1BQU07UUFDTkMsVUFBVTtRQUFPQyxVQUFVO1FBQzNCQyxPQUFPO1lBQ05ILE1BQU07WUFDTkMsVUFBVTtZQUFPQyxVQUFVO1lBQzNCRSxLQUFLO1FBQ047SUFDRDtBQUNELEVBQVc7QUFFWCxPQUFPLE1BQU1DLFdBQVc7SUFDdkJMLE1BQU07SUFDTk0sWUFBWTtRQUNYQyxLQUFLO1lBQUVQLE1BQU07UUFBUztJQUN2QjtJQUNBUSxVQUFVO1FBQUM7S0FBTTtBQUNsQixFQUFXO0FBR1gsZUFBZSxxQkFBY2pCOzs7SUFDNUIsWUFDQyxBQUNRa0Isb0JBQTBDLEVBRWxELEFBQVFDLHNCQUE4QyxDQUNyRDtRQUNELEtBQUssQ0FBQ2hCLE1BQU1XLFVBQVUsT0FBT00sSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxNQUFNLElBQUksQ0FBQ0osb0JBQW9CLENBQUNLLE1BQU0sQ0FBQztnQkFDcERQLEtBQUtJLEdBQUdKLEdBQUc7Z0JBQ1hRLFFBQVFILEdBQUdJLEVBQUU7WUFDZDtZQUVBLE9BQU8sTUFBTSxJQUFJLENBQUNOLHNCQUFzQixDQUFDTyxRQUFRLENBQUNKLE9BQU87Z0JBQUVLLE1BQU07WUFBSztRQUN2RSxTQVhRVCx1QkFBQUEsMkJBRUFDLHlCQUFBQTtJQVVUO0FBQ0Q7OzsyQkFkYUQifQ==