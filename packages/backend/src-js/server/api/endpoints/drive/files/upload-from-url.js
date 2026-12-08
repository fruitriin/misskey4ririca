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
 */ import ms from "ms";
import { Injectable } from "@nestjs/common";
import { Endpoint } from "../../../endpoint-base.js";
import { GlobalEventService } from "../../../../../core/GlobalEventService.js";
import { DriveFileEntityService } from "../../../../../core/entities/DriveFileEntityService.js";
import { DriveService } from "../../../../../core/DriveService.js";
export const meta = {
    tags: [
        'drive'
    ],
    limit: {
        duration: ms('1hour'),
        max: 60
    },
    description: 'Request the server to download a new drive file from the specified URL.',
    requireCredential: true,
    prohibitMoved: true,
    kind: 'write:drive'
};
export const paramDef = {
    type: 'object',
    properties: {
        url: {
            type: 'string'
        },
        folderId: {
            type: 'string',
            format: 'misskey:id',
            nullable: true,
            default: null
        },
        isSensitive: {
            type: 'boolean',
            default: false
        },
        comment: {
            type: 'string',
            nullable: true,
            maxLength: 512,
            default: null
        },
        marker: {
            type: 'string',
            nullable: true,
            default: null
        },
        force: {
            type: 'boolean',
            default: false
        }
    },
    required: [
        'url'
    ]
};
export default class _class extends Endpoint {
    driveFileEntityService;
    driveService;
    globalEventService;
    constructor(driveFileEntityService, driveService, globalEventService){
        super(meta, paramDef, async (ps, user, _1, _2, _3, ip, headers)=>{
            this.driveService.uploadFromUrl({
                url: ps.url,
                user,
                folderId: ps.folderId,
                sensitive: ps.isSensitive,
                force: ps.force,
                comment: ps.comment,
                requestIp: ip,
                requestHeaders: headers
            }).then((file)=>{
                this.driveFileEntityService.pack(file, {
                    self: true
                }).then((packedFile)=>{
                    this.globalEventService.publishMainStream(user.id, 'urlUploadFinished', {
                        marker: ps.marker,
                        file: packedFile
                    });
                });
            });
        }), this.driveFileEntityService = driveFileEntityService, this.driveService = driveService, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof DriveFileEntityService === "undefined" ? Object : DriveFileEntityService,
        typeof DriveService === "undefined" ? Object : DriveService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9kcml2ZS9maWxlcy91cGxvYWQtZnJvbS11cmwudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBtcyBmcm9tICdtcyc7XG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERyaXZlRmlsZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvRHJpdmVGaWxlRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBEcml2ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvRHJpdmVTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnZHJpdmUnXSxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDYwLFxuXHR9LFxuXG5cdGRlc2NyaXB0aW9uOiAnUmVxdWVzdCB0aGUgc2VydmVyIHRvIGRvd25sb2FkIGEgbmV3IGRyaXZlIGZpbGUgZnJvbSB0aGUgc3BlY2lmaWVkIFVSTC4nLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHByb2hpYml0TW92ZWQ6IHRydWUsXG5cblx0a2luZDogJ3dyaXRlOmRyaXZlJyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR1cmw6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRmb2xkZXJJZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcsIG51bGxhYmxlOiB0cnVlLCBkZWZhdWx0OiBudWxsIH0sXG5cdFx0aXNTZW5zaXRpdmU6IHsgdHlwZTogJ2Jvb2xlYW4nLCBkZWZhdWx0OiBmYWxzZSB9LFxuXHRcdGNvbW1lbnQ6IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlLCBtYXhMZW5ndGg6IDUxMiwgZGVmYXVsdDogbnVsbCB9LFxuXHRcdG1hcmtlcjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUsIGRlZmF1bHQ6IG51bGwgfSxcblx0XHRmb3JjZTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3VybCddLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgZHJpdmVGaWxlRW50aXR5U2VydmljZTogRHJpdmVGaWxlRW50aXR5U2VydmljZSxcblx0XHRwcml2YXRlIGRyaXZlU2VydmljZTogRHJpdmVTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIHVzZXIsIF8xLCBfMiwgXzMsIGlwLCBoZWFkZXJzKSA9PiB7XG5cdFx0XHR0aGlzLmRyaXZlU2VydmljZS51cGxvYWRGcm9tVXJsKHsgdXJsOiBwcy51cmwsIHVzZXIsIGZvbGRlcklkOiBwcy5mb2xkZXJJZCwgc2Vuc2l0aXZlOiBwcy5pc1NlbnNpdGl2ZSwgZm9yY2U6IHBzLmZvcmNlLCBjb21tZW50OiBwcy5jb21tZW50LCByZXF1ZXN0SXA6IGlwLCByZXF1ZXN0SGVhZGVyczogaGVhZGVycyB9KS50aGVuKGZpbGUgPT4ge1xuXHRcdFx0XHR0aGlzLmRyaXZlRmlsZUVudGl0eVNlcnZpY2UucGFjayhmaWxlLCB7IHNlbGY6IHRydWUgfSkudGhlbihwYWNrZWRGaWxlID0+IHtcblx0XHRcdFx0XHR0aGlzLmdsb2JhbEV2ZW50U2VydmljZS5wdWJsaXNoTWFpblN0cmVhbSh1c2VyLmlkLCAndXJsVXBsb2FkRmluaXNoZWQnLCB7XG5cdFx0XHRcdFx0XHRtYXJrZXI6IHBzLm1hcmtlcixcblx0XHRcdFx0XHRcdGZpbGU6IHBhY2tlZEZpbGUsXG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH0pO1xuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJtcyIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkdsb2JhbEV2ZW50U2VydmljZSIsIkRyaXZlRmlsZUVudGl0eVNlcnZpY2UiLCJEcml2ZVNlcnZpY2UiLCJtZXRhIiwidGFncyIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJkZXNjcmlwdGlvbiIsInJlcXVpcmVDcmVkZW50aWFsIiwicHJvaGliaXRNb3ZlZCIsImtpbmQiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwidXJsIiwiZm9sZGVySWQiLCJmb3JtYXQiLCJudWxsYWJsZSIsImRlZmF1bHQiLCJpc1NlbnNpdGl2ZSIsImNvbW1lbnQiLCJtYXhMZW5ndGgiLCJtYXJrZXIiLCJmb3JjZSIsInJlcXVpcmVkIiwiZHJpdmVGaWxlRW50aXR5U2VydmljZSIsImRyaXZlU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInBzIiwidXNlciIsIl8xIiwiXzIiLCJfMyIsImlwIiwiaGVhZGVycyIsInVwbG9hZEZyb21VcmwiLCJzZW5zaXRpdmUiLCJyZXF1ZXN0SXAiLCJyZXF1ZXN0SGVhZGVycyIsInRoZW4iLCJmaWxlIiwicGFjayIsInNlbGYiLCJwYWNrZWRGaWxlIiwicHVibGlzaE1haW5TdHJlYW0iLCJpZCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsT0FBT0EsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQyxrQkFBa0IsUUFBUSw0Q0FBK0I7QUFDbEUsU0FBU0Msc0JBQXNCLFFBQVEseURBQTRDO0FBQ25GLFNBQVNDLFlBQVksUUFBUSxzQ0FBeUI7QUFFdEQsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxNQUFNO1FBQUM7S0FBUTtJQUVmQyxPQUFPO1FBQ05DLFVBQVVULEdBQUc7UUFDYlUsS0FBSztJQUNOO0lBRUFDLGFBQWE7SUFFYkMsbUJBQW1CO0lBRW5CQyxlQUFlO0lBRWZDLE1BQU07QUFDUCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsS0FBSztZQUFFRixNQUFNO1FBQVM7UUFDdEJHLFVBQVU7WUFBRUgsTUFBTTtZQUFVSSxRQUFRO1lBQWNDLFVBQVU7WUFBTUMsU0FBUztRQUFLO1FBQ2hGQyxhQUFhO1lBQUVQLE1BQU07WUFBV00sU0FBUztRQUFNO1FBQy9DRSxTQUFTO1lBQUVSLE1BQU07WUFBVUssVUFBVTtZQUFNSSxXQUFXO1lBQUtILFNBQVM7UUFBSztRQUN6RUksUUFBUTtZQUFFVixNQUFNO1lBQVVLLFVBQVU7WUFBTUMsU0FBUztRQUFLO1FBQ3hESyxPQUFPO1lBQUVYLE1BQU07WUFBV00sU0FBUztRQUFNO0lBQzFDO0lBQ0FNLFVBQVU7UUFBQztLQUFNO0FBQ2xCLEVBQVc7QUFHWCxlQUFlLHFCQUFjMUI7Ozs7SUFDNUIsWUFDQyxBQUFRMkIsc0JBQThDLEVBQ3RELEFBQVFDLFlBQTBCLEVBQ2xDLEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ3pCLE1BQU1TLFVBQVUsT0FBT2lCLElBQUlDLE1BQU1DLElBQUlDLElBQUlDLElBQUlDLElBQUlDO1lBQ3RELElBQUksQ0FBQ1IsWUFBWSxDQUFDUyxhQUFhLENBQUM7Z0JBQUVyQixLQUFLYyxHQUFHZCxHQUFHO2dCQUFFZTtnQkFBTWQsVUFBVWEsR0FBR2IsUUFBUTtnQkFBRXFCLFdBQVdSLEdBQUdULFdBQVc7Z0JBQUVJLE9BQU9LLEdBQUdMLEtBQUs7Z0JBQUVILFNBQVNRLEdBQUdSLE9BQU87Z0JBQUVpQixXQUFXSjtnQkFBSUssZ0JBQWdCSjtZQUFRLEdBQUdLLElBQUksQ0FBQ0MsQ0FBQUE7Z0JBQzNMLElBQUksQ0FBQ2Ysc0JBQXNCLENBQUNnQixJQUFJLENBQUNELE1BQU07b0JBQUVFLE1BQU07Z0JBQUssR0FBR0gsSUFBSSxDQUFDSSxDQUFBQTtvQkFDM0QsSUFBSSxDQUFDaEIsa0JBQWtCLENBQUNpQixpQkFBaUIsQ0FBQ2YsS0FBS2dCLEVBQUUsRUFBRSxxQkFBcUI7d0JBQ3ZFdkIsUUFBUU0sR0FBR04sTUFBTTt3QkFDakJrQixNQUFNRztvQkFDUDtnQkFDRDtZQUNEO1FBQ0QsU0FiUWxCLHlCQUFBQSw2QkFDQUMsZUFBQUEsbUJBQ0FDLHFCQUFBQTtJQVlUO0FBQ0QifQ==