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
import { RoleEntityService } from "../../../../../core/entities/RoleEntityService.js";
import { RoleService } from "../../../../../core/RoleService.js";
export const meta = {
    tags: [
        'admin',
        'role'
    ],
    requireCredential: true,
    requireAdmin: true,
    kind: 'write:admin:roles',
    res: {
        type: 'object',
        optional: false,
        nullable: false,
        ref: 'Role'
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        name: {
            type: 'string'
        },
        description: {
            type: 'string'
        },
        color: {
            type: 'string',
            nullable: true
        },
        iconUrl: {
            type: 'string',
            nullable: true
        },
        target: {
            type: 'string',
            enum: [
                'manual',
                'conditional'
            ]
        },
        condFormula: {
            type: 'object'
        },
        isPublic: {
            type: 'boolean'
        },
        isModerator: {
            type: 'boolean'
        },
        isAdministrator: {
            type: 'boolean'
        },
        isExplorable: {
            type: 'boolean',
            default: false
        },
        asBadge: {
            type: 'boolean'
        },
        preserveAssignmentOnMoveAccount: {
            type: 'boolean'
        },
        canEditMembersByModerator: {
            type: 'boolean'
        },
        displayOrder: {
            type: 'number'
        },
        policies: {
            type: 'object'
        }
    },
    required: [
        'name',
        'description',
        'color',
        'iconUrl',
        'target',
        'condFormula',
        'isPublic',
        'isModerator',
        'isAdministrator',
        'asBadge',
        'canEditMembersByModerator',
        'displayOrder',
        'policies'
    ]
};
export default class _class extends Endpoint {
    roleEntityService;
    roleService;
    constructor(roleEntityService, roleService){
        super(meta, paramDef, async (ps, me)=>{
            const created = await this.roleService.create(ps, me);
            return await this.roleEntityService.pack(created, me);
        }), this.roleEntityService = roleEntityService, this.roleService = roleService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RoleEntityService === "undefined" ? Object : RoleEntityService,
        typeof RoleService === "undefined" ? Object : RoleService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9yb2xlcy9jcmVhdGUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgUm9sZUVudGl0eVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvZW50aXRpZXMvUm9sZUVudGl0eVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUm9sZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUm9sZVNlcnZpY2UuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbicsICdyb2xlJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IHRydWUsXG5cdHJlcXVpcmVBZG1pbjogdHJ1ZSxcblx0a2luZDogJ3dyaXRlOmFkbWluOnJvbGVzJyxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRyZWY6ICdSb2xlJyxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRuYW1lOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0ZGVzY3JpcHRpb246IHsgdHlwZTogJ3N0cmluZycgfSxcblx0XHRjb2xvcjogeyB0eXBlOiAnc3RyaW5nJywgbnVsbGFibGU6IHRydWUgfSxcblx0XHRpY29uVXJsOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdHRhcmdldDogeyB0eXBlOiAnc3RyaW5nJywgZW51bTogWydtYW51YWwnLCAnY29uZGl0aW9uYWwnXSB9LFxuXHRcdGNvbmRGb3JtdWxhOiB7IHR5cGU6ICdvYmplY3QnIH0sXG5cdFx0aXNQdWJsaWM6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0aXNNb2RlcmF0b3I6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0aXNBZG1pbmlzdHJhdG9yOiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGlzRXhwbG9yYWJsZTogeyB0eXBlOiAnYm9vbGVhbicsIGRlZmF1bHQ6IGZhbHNlIH0sIC8vIG9wdGlvbmFsIGZvciBiYWNrd2FyZCBjb21wYXRpYmlsaXR5XG5cdFx0YXNCYWRnZTogeyB0eXBlOiAnYm9vbGVhbicgfSxcblx0XHRwcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50OiB7IHR5cGU6ICdib29sZWFuJyB9LFxuXHRcdGNhbkVkaXRNZW1iZXJzQnlNb2RlcmF0b3I6IHsgdHlwZTogJ2Jvb2xlYW4nIH0sXG5cdFx0ZGlzcGxheU9yZGVyOiB7IHR5cGU6ICdudW1iZXInIH0sXG5cdFx0cG9saWNpZXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbXG5cdFx0J25hbWUnLFxuXHRcdCdkZXNjcmlwdGlvbicsXG5cdFx0J2NvbG9yJyxcblx0XHQnaWNvblVybCcsXG5cdFx0J3RhcmdldCcsXG5cdFx0J2NvbmRGb3JtdWxhJyxcblx0XHQnaXNQdWJsaWMnLFxuXHRcdCdpc01vZGVyYXRvcicsXG5cdFx0J2lzQWRtaW5pc3RyYXRvcicsXG5cdFx0J2FzQmFkZ2UnLFxuXHRcdCdjYW5FZGl0TWVtYmVyc0J5TW9kZXJhdG9yJyxcblx0XHQnZGlzcGxheU9yZGVyJyxcblx0XHQncG9saWNpZXMnLFxuXHRdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdHByaXZhdGUgcm9sZUVudGl0eVNlcnZpY2U6IFJvbGVFbnRpdHlTZXJ2aWNlLFxuXHRcdHByaXZhdGUgcm9sZVNlcnZpY2U6IFJvbGVTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgY3JlYXRlZCA9IGF3YWl0IHRoaXMucm9sZVNlcnZpY2UuY3JlYXRlKHBzLCBtZSk7XG5cblx0XHRcdHJldHVybiBhd2FpdCB0aGlzLnJvbGVFbnRpdHlTZXJ2aWNlLnBhY2soY3JlYXRlZCwgbWUpO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0YWJsZSIsIkVuZHBvaW50IiwiUm9sZUVudGl0eVNlcnZpY2UiLCJSb2xlU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlQWRtaW4iLCJraW5kIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJuYW1lIiwiZGVzY3JpcHRpb24iLCJjb2xvciIsImljb25VcmwiLCJ0YXJnZXQiLCJlbnVtIiwiY29uZEZvcm11bGEiLCJpc1B1YmxpYyIsImlzTW9kZXJhdG9yIiwiaXNBZG1pbmlzdHJhdG9yIiwiaXNFeHBsb3JhYmxlIiwiZGVmYXVsdCIsImFzQmFkZ2UiLCJwcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50IiwiY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvciIsImRpc3BsYXlPcmRlciIsInBvbGljaWVzIiwicmVxdWlyZWQiLCJyb2xlRW50aXR5U2VydmljZSIsInJvbGVTZXJ2aWNlIiwicHMiLCJtZSIsImNyZWF0ZWQiLCJjcmVhdGUiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFpQkEsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEsNEJBQWdDO0FBQ3pELFNBQVNDLGlCQUFpQixRQUFRLG9EQUF1QztBQUN6RSxTQUFTQyxXQUFXLFFBQVEscUNBQXdCO0FBRXBELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO1FBQVM7S0FBTztJQUV2QkMsbUJBQW1CO0lBQ25CQyxjQUFjO0lBQ2RDLE1BQU07SUFFTkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsS0FBSztJQUNOO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkosTUFBTTtJQUNOSyxZQUFZO1FBQ1hDLE1BQU07WUFBRU4sTUFBTTtRQUFTO1FBQ3ZCTyxhQUFhO1lBQUVQLE1BQU07UUFBUztRQUM5QlEsT0FBTztZQUFFUixNQUFNO1lBQVVFLFVBQVU7UUFBSztRQUN4Q08sU0FBUztZQUFFVCxNQUFNO1lBQVVFLFVBQVU7UUFBSztRQUMxQ1EsUUFBUTtZQUFFVixNQUFNO1lBQVVXLE1BQU07Z0JBQUM7Z0JBQVU7YUFBYztRQUFDO1FBQzFEQyxhQUFhO1lBQUVaLE1BQU07UUFBUztRQUM5QmEsVUFBVTtZQUFFYixNQUFNO1FBQVU7UUFDNUJjLGFBQWE7WUFBRWQsTUFBTTtRQUFVO1FBQy9CZSxpQkFBaUI7WUFBRWYsTUFBTTtRQUFVO1FBQ25DZ0IsY0FBYztZQUFFaEIsTUFBTTtZQUFXaUIsU0FBUztRQUFNO1FBQ2hEQyxTQUFTO1lBQUVsQixNQUFNO1FBQVU7UUFDM0JtQixpQ0FBaUM7WUFBRW5CLE1BQU07UUFBVTtRQUNuRG9CLDJCQUEyQjtZQUFFcEIsTUFBTTtRQUFVO1FBQzdDcUIsY0FBYztZQUFFckIsTUFBTTtRQUFTO1FBQy9Cc0IsVUFBVTtZQUNUdEIsTUFBTTtRQUNQO0lBQ0Q7SUFDQXVCLFVBQVU7UUFDVDtRQUNBO1FBQ0E7UUFDQTtRQUNBO1FBQ0E7UUFDQTtRQUNBO1FBQ0E7UUFDQTtRQUNBO1FBQ0E7UUFDQTtLQUNBO0FBQ0YsRUFBVztBQUdYLGVBQWUscUJBQWNoQzs7O0lBQzVCLFlBQ0MsQUFBUWlDLGlCQUFvQyxFQUM1QyxBQUFRQyxXQUF3QixDQUMvQjtRQUNELEtBQUssQ0FBQy9CLE1BQU1VLFVBQVUsT0FBT3NCLElBQUlDO1lBQ2hDLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNILFdBQVcsQ0FBQ0ksTUFBTSxDQUFDSCxJQUFJQztZQUVsRCxPQUFPLE1BQU0sSUFBSSxDQUFDSCxpQkFBaUIsQ0FBQ00sSUFBSSxDQUFDRixTQUFTRDtRQUNuRCxTQVBRSCxvQkFBQUEsd0JBQ0FDLGNBQUFBO0lBT1Q7QUFDRCJ9