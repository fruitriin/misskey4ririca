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
import { AvatarDecorationService } from "../../../../../core/AvatarDecorationService.js";
export const meta = {
    tags: [
        'admin'
    ],
    requireCredential: true,
    requiredRolePolicy: 'canManageAvatarDecorations',
    kind: 'write:admin:avatar-decorations',
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        id: {
            type: 'string',
            format: 'misskey:id'
        }
    },
    required: [
        'id'
    ]
};
export default class _class extends Endpoint {
    avatarDecorationService;
    constructor(avatarDecorationService){
        super(meta, paramDef, async (ps, me)=>{
            await this.avatarDecorationService.delete(ps.id, me);
        }), this.avatarDecorationService = avatarDecorationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AvatarDecorationService === "undefined" ? Object : AvatarDecorationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hZG1pbi9hdmF0YXItZGVjb3JhdGlvbnMvZGVsZXRlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB7IEF2YXRhckRlY29yYXRpb25TZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0F2YXRhckRlY29yYXRpb25TZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUVycm9yIH0gZnJvbSAnLi4vLi4vLi4vZXJyb3IuanMnO1xuXG5leHBvcnQgY29uc3QgbWV0YSA9IHtcblx0dGFnczogWydhZG1pbiddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRyZXF1aXJlZFJvbGVQb2xpY3k6ICdjYW5NYW5hZ2VBdmF0YXJEZWNvcmF0aW9ucycsXG5cdGtpbmQ6ICd3cml0ZTphZG1pbjphdmF0YXItZGVjb3JhdGlvbnMnLFxuXHRlcnJvcnM6IHtcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRpZDogeyB0eXBlOiAnc3RyaW5nJywgZm9ybWF0OiAnbWlzc2tleTppZCcgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsnaWQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGF2YXRhckRlY29yYXRpb25TZXJ2aWNlOiBBdmF0YXJEZWNvcmF0aW9uU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGF3YWl0IHRoaXMuYXZhdGFyRGVjb3JhdGlvblNlcnZpY2UuZGVsZXRlKHBzLmlkLCBtZSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJBdmF0YXJEZWNvcmF0aW9uU2VydmljZSIsIm1ldGEiLCJ0YWdzIiwicmVxdWlyZUNyZWRlbnRpYWwiLCJyZXF1aXJlZFJvbGVQb2xpY3kiLCJraW5kIiwiZXJyb3JzIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsImlkIiwiZm9ybWF0IiwicmVxdWlyZWQiLCJhdmF0YXJEZWNvcmF0aW9uU2VydmljZSIsInBzIiwibWUiLCJkZWxldGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQWlCQSxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLFFBQVEsUUFBUSw0QkFBZ0M7QUFFekQsU0FBU0MsdUJBQXVCLFFBQVEsaURBQW9DO0FBRzVFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQVE7SUFFZkMsbUJBQW1CO0lBQ25CQyxvQkFBb0I7SUFDcEJDLE1BQU07SUFDTkMsUUFBUSxDQUNSO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLElBQUk7WUFBRUYsTUFBTTtZQUFVRyxRQUFRO1FBQWE7SUFDNUM7SUFDQUMsVUFBVTtRQUFDO0tBQUs7QUFDakIsRUFBVztBQUdYLGVBQWUscUJBQWNiOztJQUM1QixZQUNDLEFBQVFjLHVCQUFnRCxDQUN2RDtRQUNELEtBQUssQ0FBQ1osTUFBTU0sVUFBVSxPQUFPTyxJQUFJQztZQUNoQyxNQUFNLElBQUksQ0FBQ0YsdUJBQXVCLENBQUNHLE1BQU0sQ0FBQ0YsR0FBR0osRUFBRSxFQUFFSztRQUNsRCxTQUpRRiwwQkFBQUE7SUFLVDtBQUNEIn0=