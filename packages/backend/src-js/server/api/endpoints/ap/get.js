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
import ms from "ms";
import { Endpoint } from "../../endpoint-base.js";
import { ApResolverService } from "../../../../core/activitypub/ApResolverService.js";
export const meta = {
    tags: [
        'federation'
    ],
    requireAdmin: true,
    requireCredential: true,
    kind: 'read:federation',
    limit: {
        duration: ms('1hour'),
        max: 30
    },
    errors: {},
    res: {
        type: 'object',
        optional: false,
        nullable: false
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        uri: {
            type: 'string'
        }
    },
    required: [
        'uri'
    ]
};
export default class _class extends Endpoint {
    apResolverService;
    constructor(apResolverService){
        super(meta, paramDef, async (ps, me)=>{
            const resolver = await this.apResolverService.createResolver();
            const object = await resolver.resolve(ps.uri);
            return object;
        }), this.apResolverService = apResolverService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof ApResolverService === "undefined" ? Object : ApResolverService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hcC9nZXQudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgbXMgZnJvbSAnbXMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBBcFJlc29sdmVyU2VydmljZSB9IGZyb20gJ0AvY29yZS9hY3Rpdml0eXB1Yi9BcFJlc29sdmVyU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ2ZlZGVyYXRpb24nXSxcblxuXHRyZXF1aXJlQWRtaW46IHRydWUsXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRraW5kOiAncmVhZDpmZWRlcmF0aW9uJyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiBtcygnMWhvdXInKSxcblx0XHRtYXg6IDMwLFxuXHR9LFxuXG5cdGVycm9yczoge1xuXHR9LFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdG9wdGlvbmFsOiBmYWxzZSwgbnVsbGFibGU6IGZhbHNlLFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHVyaTogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHR9LFxuXHRyZXF1aXJlZDogWyd1cmknXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGFwUmVzb2x2ZXJTZXJ2aWNlOiBBcFJlc29sdmVyU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHJlc29sdmVyID0gYXdhaXQgdGhpcy5hcFJlc29sdmVyU2VydmljZS5jcmVhdGVSZXNvbHZlcigpO1xuXHRcdFx0Y29uc3Qgb2JqZWN0ID0gYXdhaXQgcmVzb2x2ZXIucmVzb2x2ZShwcy51cmkpO1xuXHRcdFx0cmV0dXJuIG9iamVjdDtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJtcyIsIkVuZHBvaW50IiwiQXBSZXNvbHZlclNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVBZG1pbiIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJyZXMiLCJ0eXBlIiwib3B0aW9uYWwiLCJudWxsYWJsZSIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInVyaSIsInJlcXVpcmVkIiwiYXBSZXNvbHZlclNlcnZpY2UiLCJwcyIsIm1lIiwicmVzb2x2ZXIiLCJjcmVhdGVSZXNvbHZlciIsIm9iamVjdCIsInJlc29sdmUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLFVBQVUsUUFBUSxpQkFBaUI7QUFDNUMsT0FBT0MsUUFBUSxLQUFLO0FBQ3BCLFNBQVNDLFFBQVEsUUFBUSx5QkFBZ0M7QUFDekQsU0FBU0MsaUJBQWlCLFFBQVEsb0RBQTBDO0FBRTVFLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQWE7SUFFcEJDLGNBQWM7SUFDZEMsbUJBQW1CO0lBQ25CQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVVQsR0FBRztRQUNiVSxLQUFLO0lBQ047SUFFQUMsUUFBUSxDQUNSO0lBRUFDLEtBQUs7UUFDSkMsTUFBTTtRQUNOQyxVQUFVO1FBQU9DLFVBQVU7SUFDNUI7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCSCxNQUFNO0lBQ05JLFlBQVk7UUFDWEMsS0FBSztZQUFFTCxNQUFNO1FBQVM7SUFDdkI7SUFDQU0sVUFBVTtRQUFDO0tBQU07QUFDbEIsRUFBVztBQUdYLGVBQWUscUJBQWNsQjs7SUFDNUIsWUFDQyxBQUFRbUIsaUJBQW9DLENBQzNDO1FBQ0QsS0FBSyxDQUFDakIsTUFBTWEsVUFBVSxPQUFPSyxJQUFJQztZQUNoQyxNQUFNQyxXQUFXLE1BQU0sSUFBSSxDQUFDSCxpQkFBaUIsQ0FBQ0ksY0FBYztZQUM1RCxNQUFNQyxTQUFTLE1BQU1GLFNBQVNHLE9BQU8sQ0FBQ0wsR0FBR0gsR0FBRztZQUM1QyxPQUFPTztRQUNSLFNBTlFMLG9CQUFBQTtJQU9UO0FBQ0QifQ==