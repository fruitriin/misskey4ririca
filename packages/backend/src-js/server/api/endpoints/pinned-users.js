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
 */ import { IsNull } from "typeorm";
import { Inject, Injectable } from "@nestjs/common";
import * as Acct from "../../../misc/acct.js";
import { Endpoint } from "../endpoint-base.js";
import { UserEntityService } from "../../../core/entities/UserEntityService.js";
import { DI } from "../../../di-symbols.js";
export const meta = {
    tags: [
        'users'
    ],
    requireCredential: false,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'UserDetailed'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {},
    required: []
};
export default class _class extends Endpoint {
    serverSettings;
    usersRepository;
    userEntityService;
    constructor(serverSettings, usersRepository, userEntityService){
        super(meta, paramDef, async (ps, me)=>{
            const users = await Promise.all(this.serverSettings.pinnedUsers.map((acct)=>Acct.parse(acct)).map((acct)=>this.usersRepository.findOneBy({
                    usernameLower: acct.username.toLowerCase(),
                    host: acct.host ?? IsNull()
                })));
            return await this.userEntityService.packMany(users.filter((x)=>x != null), me, {
                schema: 'UserDetailed'
            });
        }), this.serverSettings = serverSettings, this.usersRepository = usersRepository, this.userEntityService = userEntityService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_param(1, Inject(DI.usersRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta,
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserEntityService === "undefined" ? Object : UserEntityService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9waW5uZWQtdXNlcnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IElzTnVsbCB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHR5cGUgeyBNaU1ldGEsIFVzZXJzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0ICogYXMgQWNjdCBmcm9tICdAL21pc2MvYWNjdC5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgeyBVc2VyRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9Vc2VyRW50aXR5U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3VzZXJzJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdHJlczoge1xuXHRcdHR5cGU6ICdhcnJheScsXG5cdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0aXRlbXM6IHtcblx0XHRcdHR5cGU6ICdvYmplY3QnLFxuXHRcdFx0b3B0aW9uYWw6IGZhbHNlLCBudWxsYWJsZTogZmFsc2UsXG5cdFx0XHRyZWY6ICdVc2VyRGV0YWlsZWQnLFxuXHRcdH0sXG5cdH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkubWV0YSlcblx0XHRwcml2YXRlIHNlcnZlclNldHRpbmdzOiBNaU1ldGEsXG5cblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyRW50aXR5U2VydmljZTogVXNlckVudGl0eVNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCB1c2VycyA9IGF3YWl0IFByb21pc2UuYWxsKHRoaXMuc2VydmVyU2V0dGluZ3MucGlubmVkVXNlcnMubWFwKGFjY3QgPT4gQWNjdC5wYXJzZShhY2N0KSkubWFwKGFjY3QgPT4gdGhpcy51c2Vyc1JlcG9zaXRvcnkuZmluZE9uZUJ5KHtcblx0XHRcdFx0dXNlcm5hbWVMb3dlcjogYWNjdC51c2VybmFtZS50b0xvd2VyQ2FzZSgpLFxuXHRcdFx0XHRob3N0OiBhY2N0Lmhvc3QgPz8gSXNOdWxsKCksXG5cdFx0XHR9KSkpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgdGhpcy51c2VyRW50aXR5U2VydmljZS5wYWNrTWFueSh1c2Vycy5maWx0ZXIoeCA9PiB4ICE9IG51bGwpLCBtZSwgeyBzY2hlbWE6ICdVc2VyRGV0YWlsZWQnIH0pO1xuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSXNOdWxsIiwiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkFjY3QiLCJFbmRwb2ludCIsIlVzZXJFbnRpdHlTZXJ2aWNlIiwiREkiLCJtZXRhIiwidGFncyIsInJlcXVpcmVDcmVkZW50aWFsIiwicmVzIiwidHlwZSIsIm9wdGlvbmFsIiwibnVsbGFibGUiLCJpdGVtcyIsInJlZiIsInBhcmFtRGVmIiwicHJvcGVydGllcyIsInJlcXVpcmVkIiwic2VydmVyU2V0dGluZ3MiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyRW50aXR5U2VydmljZSIsInBzIiwibWUiLCJ1c2VycyIsIlByb21pc2UiLCJhbGwiLCJwaW5uZWRVc2VycyIsIm1hcCIsImFjY3QiLCJwYXJzZSIsImZpbmRPbmVCeSIsInVzZXJuYW1lTG93ZXIiLCJ1c2VybmFtZSIsInRvTG93ZXJDYXNlIiwiaG9zdCIsInBhY2tNYW55IiwiZmlsdGVyIiwieCIsInNjaGVtYSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLFFBQVEsVUFBVTtBQUNqQyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFFcEQsWUFBWUMsVUFBVSx3QkFBaUI7QUFFdkMsU0FBU0MsUUFBUSxRQUFRLHNCQUFnQztBQUN6RCxTQUFTQyxpQkFBaUIsUUFBUSw4Q0FBdUM7QUFDekUsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUVyQyxPQUFPLE1BQU1DLE9BQU87SUFDbkJDLE1BQU07UUFBQztLQUFRO0lBRWZDLG1CQUFtQjtJQUVuQkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVksQ0FBQztJQUNiQyxVQUFVLEVBQUU7QUFDYixFQUFXO0FBR1gsZUFBZSxxQkFBY2Q7Ozs7SUFDNUIsWUFDQyxBQUNRZSxjQUFzQixFQUU5QixBQUNRQyxlQUFnQyxFQUV4QyxBQUFRQyxpQkFBb0MsQ0FDM0M7UUFDRCxLQUFLLENBQUNkLE1BQU1TLFVBQVUsT0FBT00sSUFBSUM7WUFDaEMsTUFBTUMsUUFBUSxNQUFNQyxRQUFRQyxHQUFHLENBQUMsSUFBSSxDQUFDUCxjQUFjLENBQUNRLFdBQVcsQ0FBQ0MsR0FBRyxDQUFDQyxDQUFBQSxPQUFRMUIsS0FBSzJCLEtBQUssQ0FBQ0QsT0FBT0QsR0FBRyxDQUFDQyxDQUFBQSxPQUFRLElBQUksQ0FBQ1QsZUFBZSxDQUFDVyxTQUFTLENBQUM7b0JBQ3hJQyxlQUFlSCxLQUFLSSxRQUFRLENBQUNDLFdBQVc7b0JBQ3hDQyxNQUFNTixLQUFLTSxJQUFJLElBQUluQztnQkFDcEI7WUFFQSxPQUFPLE1BQU0sSUFBSSxDQUFDcUIsaUJBQWlCLENBQUNlLFFBQVEsQ0FBQ1osTUFBTWEsTUFBTSxDQUFDQyxDQUFBQSxJQUFLQSxLQUFLLE9BQU9mLElBQUk7Z0JBQUVnQixRQUFRO1lBQWU7UUFDekcsU0FkUXBCLGlCQUFBQSxxQkFHQUMsa0JBQUFBLHNCQUVBQyxvQkFBQUE7SUFVVDtBQUNEOzs7MkJBakJhZDsyQkFHQWEifQ==