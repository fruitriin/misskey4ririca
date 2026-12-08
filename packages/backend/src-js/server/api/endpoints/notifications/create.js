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
import { Endpoint } from "../../endpoint-base.js";
import { NotificationService } from "../../../../core/NotificationService.js";
export const meta = {
    tags: [
        'notifications'
    ],
    requireCredential: true,
    kind: 'write:notifications',
    limit: {
        duration: 1000 * 60,
        max: 10
    },
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        body: {
            type: 'string'
        },
        header: {
            type: 'string',
            nullable: true
        },
        icon: {
            type: 'string',
            nullable: true
        }
    },
    required: [
        'body'
    ]
};
export default class _class extends Endpoint {
    notificationService;
    constructor(notificationService){
        super(meta, paramDef, async (ps, user, token)=>{
            this.notificationService.createNotification(user.id, 'app', {
                appAccessTokenId: token ? token.id : null,
                customBody: ps.body,
                customHeader: ps.header ?? token?.name ?? null,
                customIcon: ps.icon ?? token?.iconUrl ?? null
            });
        }), this.notificationService = notificationService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof NotificationService === "undefined" ? Object : NotificationService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3RpZmljYXRpb25zL2NyZWF0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgTm90aWZpY2F0aW9uU2VydmljZSB9IGZyb20gJ0AvY29yZS9Ob3RpZmljYXRpb25TZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnbm90aWZpY2F0aW9ucyddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdGtpbmQ6ICd3cml0ZTpub3RpZmljYXRpb25zJyxcblxuXHRsaW1pdDoge1xuXHRcdGR1cmF0aW9uOiAxMDAwICogNjAsXG5cdFx0bWF4OiAxMCxcblx0fSxcblxuXHRlcnJvcnM6IHtcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRib2R5OiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdFx0aGVhZGVyOiB7IHR5cGU6ICdzdHJpbmcnLCBudWxsYWJsZTogdHJ1ZSB9LFxuXHRcdGljb246IHsgdHlwZTogJ3N0cmluZycsIG51bGxhYmxlOiB0cnVlIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ2JvZHknXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIG5vdGlmaWNhdGlvblNlcnZpY2U6IE5vdGlmaWNhdGlvblNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIHVzZXIsIHRva2VuKSA9PiB7XG5cdFx0XHR0aGlzLm5vdGlmaWNhdGlvblNlcnZpY2UuY3JlYXRlTm90aWZpY2F0aW9uKHVzZXIuaWQsICdhcHAnLCB7XG5cdFx0XHRcdGFwcEFjY2Vzc1Rva2VuSWQ6IHRva2VuID8gdG9rZW4uaWQgOiBudWxsLFxuXHRcdFx0XHRjdXN0b21Cb2R5OiBwcy5ib2R5LFxuXHRcdFx0XHRjdXN0b21IZWFkZXI6IHBzLmhlYWRlciA/PyB0b2tlbj8ubmFtZSA/PyBudWxsLFxuXHRcdFx0XHRjdXN0b21JY29uOiBwcy5pY29uID8/IHRva2VuPy5pY29uVXJsID8/IG51bGwsXG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdGFibGUiLCJFbmRwb2ludCIsIk5vdGlmaWNhdGlvblNlcnZpY2UiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwia2luZCIsImxpbWl0IiwiZHVyYXRpb24iLCJtYXgiLCJlcnJvcnMiLCJwYXJhbURlZiIsInR5cGUiLCJwcm9wZXJ0aWVzIiwiYm9keSIsImhlYWRlciIsIm51bGxhYmxlIiwiaWNvbiIsInJlcXVpcmVkIiwibm90aWZpY2F0aW9uU2VydmljZSIsInBzIiwidXNlciIsInRva2VuIiwiY3JlYXRlTm90aWZpY2F0aW9uIiwiaWQiLCJhcHBBY2Nlc3NUb2tlbklkIiwiY3VzdG9tQm9keSIsImN1c3RvbUhlYWRlciIsIm5hbWUiLCJjdXN0b21JY29uIiwiaWNvblVybCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsVUFBVSxRQUFRLGlCQUFpQjtBQUM1QyxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBQ3pELFNBQVNDLG1CQUFtQixRQUFRLDBDQUFnQztBQUVwRSxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFnQjtJQUV2QkMsbUJBQW1CO0lBRW5CQyxNQUFNO0lBRU5DLE9BQU87UUFDTkMsVUFBVSxPQUFPO1FBQ2pCQyxLQUFLO0lBQ047SUFFQUMsUUFBUSxDQUNSO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE1BQU07WUFBRUYsTUFBTTtRQUFTO1FBQ3ZCRyxRQUFRO1lBQUVILE1BQU07WUFBVUksVUFBVTtRQUFLO1FBQ3pDQyxNQUFNO1lBQUVMLE1BQU07WUFBVUksVUFBVTtRQUFLO0lBQ3hDO0lBQ0FFLFVBQVU7UUFBQztLQUFPO0FBQ25CLEVBQVc7QUFHWCxlQUFlLHFCQUFjakI7O0lBQzVCLFlBQ0MsQUFBUWtCLG1CQUF3QyxDQUMvQztRQUNELEtBQUssQ0FBQ2hCLE1BQU1RLFVBQVUsT0FBT1MsSUFBSUMsTUFBTUM7WUFDdEMsSUFBSSxDQUFDSCxtQkFBbUIsQ0FBQ0ksa0JBQWtCLENBQUNGLEtBQUtHLEVBQUUsRUFBRSxPQUFPO2dCQUMzREMsa0JBQWtCSCxRQUFRQSxNQUFNRSxFQUFFLEdBQUc7Z0JBQ3JDRSxZQUFZTixHQUFHTixJQUFJO2dCQUNuQmEsY0FBY1AsR0FBR0wsTUFBTSxJQUFJTyxPQUFPTSxRQUFRO2dCQUMxQ0MsWUFBWVQsR0FBR0gsSUFBSSxJQUFJSyxPQUFPUSxXQUFXO1lBQzFDO1FBQ0QsU0FUUVgsc0JBQUFBO0lBVVQ7QUFDRCJ9