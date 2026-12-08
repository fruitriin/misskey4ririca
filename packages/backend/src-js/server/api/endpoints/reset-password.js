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
import { Endpoint } from "../endpoint-base.js";
import { DI } from "../../../di-symbols.js";
import { IdService } from "../../../core/IdService.js";
export const meta = {
    tags: [
        'reset password'
    ],
    requireCredential: false,
    description: 'Complete the password reset that was previously requested.',
    errors: {}
};
export const paramDef = {
    type: 'object',
    properties: {
        token: {
            type: 'string'
        },
        password: {
            type: 'string'
        }
    },
    required: [
        'token',
        'password'
    ]
};
export default class _class extends Endpoint {
    passwordResetRequestsRepository;
    userProfilesRepository;
    idService;
    constructor(passwordResetRequestsRepository, userProfilesRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            const req = await this.passwordResetRequestsRepository.findOneByOrFail({
                token: ps.token
            });
            // 発行してから30分以上経過していたら無効
            if (Date.now() - this.idService.parse(req.id).date.getTime() > 1000 * 60 * 30) {
                throw new Error(); // TODO
            }
            // Generate hash of password
            const salt = await bcrypt.genSalt(8);
            const hash = await bcrypt.hash(ps.password, salt);
            await this.userProfilesRepository.update(req.userId, {
                password: hash
            });
            this.passwordResetRequestsRepository.delete(req.id);
        }), this.passwordResetRequestsRepository = passwordResetRequestsRepository, this.userProfilesRepository = userProfilesRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.passwordResetRequestsRepository)),
    _ts_param(1, Inject(DI.userProfilesRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof PasswordResetRequestsRepository === "undefined" ? Object : PasswordResetRequestsRepository,
        typeof UserProfilesRepository === "undefined" ? Object : UserProfilesRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9yZXNldC1wYXNzd29yZC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IGJjcnlwdCBmcm9tICdiY3J5cHRqcyc7XG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksIFBhc3N3b3JkUmVzZXRSZXF1ZXN0c1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBtZXRhID0ge1xuXHR0YWdzOiBbJ3Jlc2V0IHBhc3N3b3JkJ10sXG5cblx0cmVxdWlyZUNyZWRlbnRpYWw6IGZhbHNlLFxuXG5cdGRlc2NyaXB0aW9uOiAnQ29tcGxldGUgdGhlIHBhc3N3b3JkIHJlc2V0IHRoYXQgd2FzIHByZXZpb3VzbHkgcmVxdWVzdGVkLicsXG5cblx0ZXJyb3JzOiB7XG5cblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHR0b2tlbjogeyB0eXBlOiAnc3RyaW5nJyB9LFxuXHRcdHBhc3N3b3JkOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3Rva2VuJywgJ3Bhc3N3b3JkJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5wYXNzd29yZFJlc2V0UmVxdWVzdHNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcGFzc3dvcmRSZXNldFJlcXVlc3RzUmVwb3NpdG9yeTogUGFzc3dvcmRSZXNldFJlcXVlc3RzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkudXNlclByb2ZpbGVzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJQcm9maWxlc1JlcG9zaXRvcnk6IFVzZXJQcm9maWxlc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcmVxID0gYXdhaXQgdGhpcy5wYXNzd29yZFJlc2V0UmVxdWVzdHNSZXBvc2l0b3J5LmZpbmRPbmVCeU9yRmFpbCh7XG5cdFx0XHRcdHRva2VuOiBwcy50b2tlbixcblx0XHRcdH0pO1xuXG5cdFx0XHQvLyDnmbrooYzjgZfjgabjgYvjgokzMOWIhuS7peS4iue1jOmBjuOBl+OBpuOBhOOBn+OCieeEoeWKuVxuXHRcdFx0aWYgKERhdGUubm93KCkgLSB0aGlzLmlkU2VydmljZS5wYXJzZShyZXEuaWQpLmRhdGUuZ2V0VGltZSgpID4gMTAwMCAqIDYwICogMzApIHtcblx0XHRcdFx0dGhyb3cgbmV3IEVycm9yKCk7IC8vIFRPRE9cblx0XHRcdH1cblxuXHRcdFx0Ly8gR2VuZXJhdGUgaGFzaCBvZiBwYXNzd29yZFxuXHRcdFx0Y29uc3Qgc2FsdCA9IGF3YWl0IGJjcnlwdC5nZW5TYWx0KDgpO1xuXHRcdFx0Y29uc3QgaGFzaCA9IGF3YWl0IGJjcnlwdC5oYXNoKHBzLnBhc3N3b3JkLCBzYWx0KTtcblxuXHRcdFx0YXdhaXQgdGhpcy51c2VyUHJvZmlsZXNSZXBvc2l0b3J5LnVwZGF0ZShyZXEudXNlcklkLCB7XG5cdFx0XHRcdHBhc3N3b3JkOiBoYXNoLFxuXHRcdFx0fSk7XG5cblx0XHRcdHRoaXMucGFzc3dvcmRSZXNldFJlcXVlc3RzUmVwb3NpdG9yeS5kZWxldGUocmVxLmlkKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImJjcnlwdCIsIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiSWRTZXJ2aWNlIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsImRlc2NyaXB0aW9uIiwiZXJyb3JzIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInRva2VuIiwicGFzc3dvcmQiLCJyZXF1aXJlZCIsInBhc3N3b3JkUmVzZXRSZXF1ZXN0c1JlcG9zaXRvcnkiLCJ1c2VyUHJvZmlsZXNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicHMiLCJtZSIsInJlcSIsImZpbmRPbmVCeU9yRmFpbCIsIkRhdGUiLCJub3ciLCJwYXJzZSIsImlkIiwiZGF0ZSIsImdldFRpbWUiLCJFcnJvciIsInNhbHQiLCJnZW5TYWx0IiwiaGFzaCIsInVwZGF0ZSIsInVzZXJJZCIsImRlbGV0ZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxZQUFZLFdBQVc7QUFDOUIsU0FBU0MsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBRXBELFNBQVNDLFFBQVEsUUFBUSxzQkFBZ0M7QUFDekQsU0FBU0MsRUFBRSxRQUFRLHlCQUFrQjtBQUNyQyxTQUFTQyxTQUFTLFFBQVEsNkJBQXNCO0FBRWhELE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQWlCO0lBRXhCQyxtQkFBbUI7SUFFbkJDLGFBQWE7SUFFYkMsUUFBUSxDQUVSO0FBQ0QsRUFBVztBQUVYLE9BQU8sTUFBTUMsV0FBVztJQUN2QkMsTUFBTTtJQUNOQyxZQUFZO1FBQ1hDLE9BQU87WUFBRUYsTUFBTTtRQUFTO1FBQ3hCRyxVQUFVO1lBQUVILE1BQU07UUFBUztJQUM1QjtJQUNBSSxVQUFVO1FBQUM7UUFBUztLQUFXO0FBQ2hDLEVBQVc7QUFHWCxlQUFlLHFCQUFjYjs7OztJQUM1QixZQUNDLEFBQ1FjLCtCQUFnRSxFQUV4RSxBQUNRQyxzQkFBOEMsRUFFdEQsQUFBUUMsU0FBb0IsQ0FDM0I7UUFDRCxLQUFLLENBQUNiLE1BQU1LLFVBQVUsT0FBT1MsSUFBSUM7WUFDaEMsTUFBTUMsTUFBTSxNQUFNLElBQUksQ0FBQ0wsK0JBQStCLENBQUNNLGVBQWUsQ0FBQztnQkFDdEVULE9BQU9NLEdBQUdOLEtBQUs7WUFDaEI7WUFFQSx1QkFBdUI7WUFDdkIsSUFBSVUsS0FBS0MsR0FBRyxLQUFLLElBQUksQ0FBQ04sU0FBUyxDQUFDTyxLQUFLLENBQUNKLElBQUlLLEVBQUUsRUFBRUMsSUFBSSxDQUFDQyxPQUFPLEtBQUssT0FBTyxLQUFLLElBQUk7Z0JBQzlFLE1BQU0sSUFBSUMsU0FBUyxPQUFPO1lBQzNCO1lBRUEsNEJBQTRCO1lBQzVCLE1BQU1DLE9BQU8sTUFBTS9CLE9BQU9nQyxPQUFPLENBQUM7WUFDbEMsTUFBTUMsT0FBTyxNQUFNakMsT0FBT2lDLElBQUksQ0FBQ2IsR0FBR0wsUUFBUSxFQUFFZ0I7WUFFNUMsTUFBTSxJQUFJLENBQUNiLHNCQUFzQixDQUFDZ0IsTUFBTSxDQUFDWixJQUFJYSxNQUFNLEVBQUU7Z0JBQ3BEcEIsVUFBVWtCO1lBQ1g7WUFFQSxJQUFJLENBQUNoQiwrQkFBK0IsQ0FBQ21CLE1BQU0sQ0FBQ2QsSUFBSUssRUFBRTtRQUNuRCxTQTFCUVYsa0NBQUFBLHNDQUdBQyx5QkFBQUEsNkJBRUFDLFlBQUFBO0lBc0JUO0FBQ0Q7OzsyQkE3QmFGOzJCQUdBQyJ9