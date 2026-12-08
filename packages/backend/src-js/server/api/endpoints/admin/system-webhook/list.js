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
import { SystemWebhookEntityService } from "../../../../../core/entities/SystemWebhookEntityService.js";
import { systemWebhookEventTypes } from "../../../../../models/SystemWebhook.js";
import { SystemWebhookService } from "../../../../../core/SystemWebhookService.js";
export const meta = {
    tags: [
        'admin',
        'system-webhook'
    ],
    requireCredential: true,
    requireModerator: true,
    secure: true,
    kind: 'write:admin:system-webhook',
    res: {
        type: 'array',
        items: {
            type: 'object',
            ref: 'SystemWebhook'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        isActive: {
            type: 'boolean'
        },
        on: {
            type: 'array',
            items: {
                type: 'string',
                enum: systemWebhookEventTypes
            }
        }
    },
    required: []
};
export default class _class extends Endpoint {
    systemWebhookService;
    systemWebhookEntityService;
    constructor(systemWebhookService, systemWebhookEntityService){
        super(meta, paramDef, async (ps)=>{
            const webhooks = await this.systemWebhookService.fetchSystemWebhooks({
                isActive: ps.isActive,
                on: ps.on
            });
            return this.systemWebhookEntityService.packMany(webhooks);
        }), this.systemWebhookService = systemWebhookService, this.systemWebhookEntityService = systemWebhookEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SystemWebhookService === "undefined" ? Object : SystemWebhookService,
        typeof SystemWebhookEntityService === "undefined" ? Object : SystemWebhookEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9zeXN0ZW0td2ViaG9vay9saXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBTeXN0ZW1XZWJob29rRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9TeXN0ZW1XZWJob29rRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBzeXN0ZW1XZWJob29rRXZlbnRUeXBlcyB9IGZyb20gJ0AvbW9kZWxzL1N5c3RlbVdlYmhvb2suanMnO1xuaW1wb3J0IHsgU3lzdGVtV2ViaG9va1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvU3lzdGVtV2ViaG9va1NlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbicsICdzeXN0ZW0td2ViaG9vayddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlTW9kZXJhdG9yOiB0cnVlLFxuXHRzZWN1cmU6IHRydWUsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjpzeXN0ZW0td2ViaG9vaycsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRyZWY6ICdTeXN0ZW1XZWJob29rJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdGlzQWN0aXZlOiB7XG5cdFx0XHR0eXBlOiAnYm9vbGVhbicsXG5cdFx0fSxcblx0XHRvbjoge1xuXHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdGl0ZW1zOiB7XG5cdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRlbnVtOiBzeXN0ZW1XZWJob29rRXZlbnRUeXBlcyxcblx0XHRcdH0sXG5cdFx0fSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va1NlcnZpY2U6IFN5c3RlbVdlYmhvb2tTZXJ2aWNlLFxuXHRcdHByaXZhdGUgc3lzdGVtV2ViaG9va0VudGl0eVNlcnZpY2U6IFN5c3RlbVdlYmhvb2tFbnRpdHlTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzKSA9PiB7XG5cdFx0XHRjb25zdCB3ZWJob29rcyA9IGF3YWl0IHRoaXMuc3lzdGVtV2ViaG9va1NlcnZpY2UuZmV0Y2hTeXN0ZW1XZWJob29rcyh7XG5cdFx0XHRcdGlzQWN0aXZlOiBwcy5pc0FjdGl2ZSxcblx0XHRcdFx0b246IHBzLm9uLFxuXHRcdFx0fSk7XG5cdFx0XHRyZXR1cm4gdGhpcy5zeXN0ZW1XZWJob29rRW50aXR5U2VydmljZS5wYWNrTWFueSh3ZWJob29rcyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJTeXN0ZW1XZWJob29rRW50aXR5U2VydmljZSIsInN5c3RlbVdlYmhvb2tFdmVudFR5cGVzIiwiU3lzdGVtV2ViaG9va1NlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVxdWlyZU1vZGVyYXRvciIsInNlY3VyZSIsImtpbmQiLCJyZXMiLCJ0eXBlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJpc0FjdGl2ZSIsIm9uIiwiZW51bSIsInJlcXVpcmVkIiwic3lzdGVtV2ViaG9va1NlcnZpY2UiLCJzeXN0ZW1XZWJob29rRW50aXR5U2VydmljZSIsInBzIiwid2ViaG9va3MiLCJmZXRjaFN5c3RlbVdlYmhvb2tzIiwicGFja01hbnkiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsU0FBU0MsUUFBUSxRQUFRLDRCQUFnQztBQUN6RCxTQUFTQywwQkFBMEIsUUFBUSw2REFBZ0Q7QUFDM0YsU0FBU0MsdUJBQXVCLFFBQVEseUNBQTRCO0FBQ3BFLFNBQVNDLG9CQUFvQixRQUFRLDhDQUFpQztBQUV0RSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztRQUFTO0tBQWlCO0lBRWpDQyxtQkFBbUI7SUFDbkJDLGtCQUFrQjtJQUNsQkMsUUFBUTtJQUNSQyxNQUFNO0lBRU5DLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxPQUFPO1lBQ05ELE1BQU07WUFDTkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSCxNQUFNO0lBQ05JLFlBQVk7UUFDWEMsVUFBVTtZQUNUTCxNQUFNO1FBQ1A7UUFDQU0sSUFBSTtZQUNITixNQUFNO1lBQ05DLE9BQU87Z0JBQ05ELE1BQU07Z0JBQ05PLE1BQU1oQjtZQUNQO1FBQ0Q7SUFDRDtJQUNBaUIsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWNuQjs7O0lBQzVCLFlBQ0MsQUFBUW9CLG9CQUEwQyxFQUNsRCxBQUFRQywwQkFBc0QsQ0FDN0Q7UUFDRCxLQUFLLENBQUNqQixNQUFNVSxVQUFVLE9BQU9RO1lBQzVCLE1BQU1DLFdBQVcsTUFBTSxJQUFJLENBQUNILG9CQUFvQixDQUFDSSxtQkFBbUIsQ0FBQztnQkFDcEVSLFVBQVVNLEdBQUdOLFFBQVE7Z0JBQ3JCQyxJQUFJSyxHQUFHTCxFQUFFO1lBQ1Y7WUFDQSxPQUFPLElBQUksQ0FBQ0ksMEJBQTBCLENBQUNJLFFBQVEsQ0FBQ0Y7UUFDakQsU0FUUUgsdUJBQUFBLDJCQUNBQyw2QkFBQUE7SUFTVDtBQUNEIn0=