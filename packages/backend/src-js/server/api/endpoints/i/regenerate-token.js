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
 */ import bcrypt from "bcryptjs";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { generateNativeUserToken } from "../../../../misc/token.js";
import { GlobalEventService } from "../../../../core/GlobalEventService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    secure: true
};
export const paramDef = {
    type: 'object',
    properties: {
        password: {
            type: 'string'
        }
    },
    required: [
        'password'
    ]
};
export default class _class extends Endpoint {
    usersRepository;
    userProfilesRepository;
    globalEventService;
    constructor(usersRepository, userProfilesRepository, globalEventService){
        super(meta, paramDef, async (ps, me)=>{
            const freshUser = await this.usersRepository.findOneByOrFail({
                id: me.id
            });
            const oldToken = freshUser.token;
            const profile = await this.userProfilesRepository.findOneByOrFail({
                userId: me.id
            });
            // Compare password
            const same = await bcrypt.compare(ps.password, profile.password);
            if (!same) {
                throw new Error('incorrect password');
            }
            const newToken = generateNativeUserToken();
            await this.usersRepository.update(me.id, {
                token: newToken
            });
            // Publish event
            this.globalEventService.publishInternalEvent('userTokenRegenerated', {
                id: me.id,
                oldToken,
                newToken
            });
            this.globalEventService.publishMainStream(me.id, 'myTokenRegenerated');
        }), this.usersRepository = usersRepository, this.userProfilesRepository = userProfilesRepository, this.globalEventService = globalEventService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.usersRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof UsersRepository === "undefined" ? Object : UsersRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3JlZ2VuZXJhdGUtdG9rZW4udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBiY3J5cHQgZnJvbSAnYmNyeXB0anMnO1xuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgRW5kcG9pbnQgfSBmcm9tICdAL3NlcnZlci9hcGkvZW5kcG9pbnQtYmFzZS5qcyc7XG5pbXBvcnQgdHlwZSB7IFVzZXJzUmVwb3NpdG9yeSwgVXNlclByb2ZpbGVzUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgZ2VuZXJhdGVOYXRpdmVVc2VyVG9rZW4gfSBmcm9tICdAL21pc2MvdG9rZW4uanMnO1xuaW1wb3J0IHsgR2xvYmFsRXZlbnRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0dsb2JhbEV2ZW50U2VydmljZS5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHRyZXF1aXJlQ3JlZGVudGlhbDogdHJ1ZSxcblxuXHRzZWN1cmU6IHRydWUsXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgcGFyYW1EZWYgPSB7XG5cdHR5cGU6ICdvYmplY3QnLFxuXHRwcm9wZXJ0aWVzOiB7XG5cdFx0cGFzc3dvcmQ6IHsgdHlwZTogJ3N0cmluZycgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFsncGFzc3dvcmQnXSxcbn0gYXMgY29uc3Q7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIGV4dGVuZHMgRW5kcG9pbnQ8dHlwZW9mIG1ldGEsIHR5cGVvZiBwYXJhbURlZj4geyAvLyBlc2xpbnQtZGlzYWJsZS1saW5lIGltcG9ydC9uby1kZWZhdWx0LWV4cG9ydFxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLnVzZXJzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJzUmVwb3NpdG9yeTogVXNlcnNSZXBvc2l0b3J5LFxuXG5cdFx0QEluamVjdChESS51c2VyUHJvZmlsZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgdXNlclByb2ZpbGVzUmVwb3NpdG9yeTogVXNlclByb2ZpbGVzUmVwb3NpdG9yeSxcblxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHRcdHN1cGVyKG1ldGEsIHBhcmFtRGVmLCBhc3luYyAocHMsIG1lKSA9PiB7XG5cdFx0XHRjb25zdCBmcmVzaFVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogbWUuaWQgfSk7XG5cdFx0XHRjb25zdCBvbGRUb2tlbiA9IGZyZXNoVXNlci50b2tlbiE7XG5cblx0XHRcdGNvbnN0IHByb2ZpbGUgPSBhd2FpdCB0aGlzLnVzZXJQcm9maWxlc1JlcG9zaXRvcnkuZmluZE9uZUJ5T3JGYWlsKHsgdXNlcklkOiBtZS5pZCB9KTtcblxuXHRcdFx0Ly8gQ29tcGFyZSBwYXNzd29yZFxuXHRcdFx0Y29uc3Qgc2FtZSA9IGF3YWl0IGJjcnlwdC5jb21wYXJlKHBzLnBhc3N3b3JkLCBwcm9maWxlLnBhc3N3b3JkISk7XG5cblx0XHRcdGlmICghc2FtZSkge1xuXHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoJ2luY29ycmVjdCBwYXNzd29yZCcpO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBuZXdUb2tlbiA9IGdlbmVyYXRlTmF0aXZlVXNlclRva2VuKCk7XG5cblx0XHRcdGF3YWl0IHRoaXMudXNlcnNSZXBvc2l0b3J5LnVwZGF0ZShtZS5pZCwge1xuXHRcdFx0XHR0b2tlbjogbmV3VG9rZW4sXG5cdFx0XHR9KTtcblxuXHRcdFx0Ly8gUHVibGlzaCBldmVudFxuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaEludGVybmFsRXZlbnQoJ3VzZXJUb2tlblJlZ2VuZXJhdGVkJywgeyBpZDogbWUuaWQsIG9sZFRva2VuLCBuZXdUb2tlbiB9KTtcblx0XHRcdHRoaXMuZ2xvYmFsRXZlbnRTZXJ2aWNlLnB1Ymxpc2hNYWluU3RyZWFtKG1lLmlkLCAnbXlUb2tlblJlZ2VuZXJhdGVkJyk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJiY3J5cHQiLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJnZW5lcmF0ZU5hdGl2ZVVzZXJUb2tlbiIsIkdsb2JhbEV2ZW50U2VydmljZSIsIkRJIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInBhc3N3b3JkIiwicmVxdWlyZWQiLCJ1c2Vyc1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwiZ2xvYmFsRXZlbnRTZXJ2aWNlIiwicHMiLCJtZSIsImZyZXNoVXNlciIsImZpbmRPbmVCeU9yRmFpbCIsImlkIiwib2xkVG9rZW4iLCJ0b2tlbiIsInByb2ZpbGUiLCJ1c2VySWQiLCJzYW1lIiwiY29tcGFyZSIsIkVycm9yIiwibmV3VG9rZW4iLCJ1cGRhdGUiLCJwdWJsaXNoSW50ZXJuYWxFdmVudCIsInB1Ymxpc2hNYWluU3RyZWFtIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFlBQVksV0FBVztBQUM5QixTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyx1QkFBdUIsUUFBUSw0QkFBa0I7QUFDMUQsU0FBU0Msa0JBQWtCLFFBQVEseUNBQStCO0FBQ2xFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFFbkJDLFFBQVE7QUFDVCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsVUFBVTtZQUFFRixNQUFNO1FBQVM7SUFDNUI7SUFDQUcsVUFBVTtRQUFDO0tBQVc7QUFDdkIsRUFBVztBQUdYLGVBQWUscUJBQWNYOzs7O0lBQzVCLFlBQ0MsQUFDUVksZUFBZ0MsRUFFeEMsQUFDUUMsc0JBQThDLEVBRXRELEFBQVFDLGtCQUFzQyxDQUM3QztRQUNELEtBQUssQ0FBQ1YsTUFBTUcsVUFBVSxPQUFPUSxJQUFJQztZQUNoQyxNQUFNQyxZQUFZLE1BQU0sSUFBSSxDQUFDTCxlQUFlLENBQUNNLGVBQWUsQ0FBQztnQkFBRUMsSUFBSUgsR0FBR0csRUFBRTtZQUFDO1lBQ3pFLE1BQU1DLFdBQVdILFVBQVVJLEtBQUs7WUFFaEMsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ1Qsc0JBQXNCLENBQUNLLGVBQWUsQ0FBQztnQkFBRUssUUFBUVAsR0FBR0csRUFBRTtZQUFDO1lBRWxGLG1CQUFtQjtZQUNuQixNQUFNSyxPQUFPLE1BQU0zQixPQUFPNEIsT0FBTyxDQUFDVixHQUFHTCxRQUFRLEVBQUVZLFFBQVFaLFFBQVE7WUFFL0QsSUFBSSxDQUFDYyxNQUFNO2dCQUNWLE1BQU0sSUFBSUUsTUFBTTtZQUNqQjtZQUVBLE1BQU1DLFdBQVcxQjtZQUVqQixNQUFNLElBQUksQ0FBQ1csZUFBZSxDQUFDZ0IsTUFBTSxDQUFDWixHQUFHRyxFQUFFLEVBQUU7Z0JBQ3hDRSxPQUFPTTtZQUNSO1lBRUEsZ0JBQWdCO1lBQ2hCLElBQUksQ0FBQ2Isa0JBQWtCLENBQUNlLG9CQUFvQixDQUFDLHdCQUF3QjtnQkFBRVYsSUFBSUgsR0FBR0csRUFBRTtnQkFBRUM7Z0JBQVVPO1lBQVM7WUFDckcsSUFBSSxDQUFDYixrQkFBa0IsQ0FBQ2dCLGlCQUFpQixDQUFDZCxHQUFHRyxFQUFFLEVBQUU7UUFDbEQsU0E3QlFQLGtCQUFBQSxzQkFHQUMseUJBQUFBLDZCQUVBQyxxQkFBQUE7SUF5QlQ7QUFDRDs7OzJCQWhDYUY7MkJBR0FDIn0=