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
 */ import * as crypto from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { IdService } from "../../../../core/IdService.js";
import { secureRndstr } from "../../../../misc/secure-rndstr.js";
import { DI } from "../../../../di-symbols.js";
import { ApiError } from "../../error.js";
export const meta = {
    tags: [
        'auth'
    ],
    requireCredential: true,
    secure: true,
    errors: {
        noSuchSession: {
            message: 'No such session.',
            code: 'NO_SUCH_SESSION',
            id: '9c72d8de-391a-43c1-9d06-08d29efde8df'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        token: {
            type: 'string'
        }
    },
    required: [
        'token'
    ]
};
export default class _class extends Endpoint {
    appsRepository;
    authSessionsRepository;
    accessTokensRepository;
    idService;
    constructor(appsRepository, authSessionsRepository, accessTokensRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            // Fetch token
            const session = await this.authSessionsRepository.findOneBy({
                token: ps.token
            });
            if (session == null) {
                throw new ApiError(meta.errors.noSuchSession);
            }
            const accessToken = secureRndstr(32);
            // Fetch exist access token
            const exist = await this.accessTokensRepository.exists({
                where: {
                    appId: session.appId,
                    userId: me.id
                }
            });
            if (!exist) {
                const app = await this.appsRepository.findOneByOrFail({
                    id: session.appId
                });
                // Generate Hash
                const sha256 = crypto.createHash('sha256');
                sha256.update(accessToken + app.secret);
                const hash = sha256.digest('hex');
                const now = new Date();
                await this.accessTokensRepository.insert({
                    id: this.idService.gen(now.getTime()),
                    lastUsedAt: now,
                    appId: session.appId,
                    userId: me.id,
                    token: accessToken,
                    hash: hash
                });
            }
            // Update session
            await this.authSessionsRepository.update(session.id, {
                userId: me.id
            });
        }), this.appsRepository = appsRepository, this.authSessionsRepository = authSessionsRepository, this.accessTokensRepository = accessTokensRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.appsRepository)),
    _ts_param(1, Inject(DI.authSessionsRepository)),
    _ts_param(2, Inject(DI.accessTokensRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AppsRepository === "undefined" ? Object : AppsRepository,
        typeof AuthSessionsRepository === "undefined" ? Object : AuthSessionsRepository,
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9hdXRoL2FjY2VwdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgY3J5cHRvIGZyb20gJ25vZGU6Y3J5cHRvJztcbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBdXRoU2Vzc2lvbnNSZXBvc2l0b3J5LCBBcHBzUmVwb3NpdG9yeSwgQWNjZXNzVG9rZW5zUmVwb3NpdG9yeSB9IGZyb20gJ0AvbW9kZWxzL18uanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBzZWN1cmVSbmRzdHIgfSBmcm9tICdAL21pc2Mvc2VjdXJlLXJuZHN0ci5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBBcGlFcnJvciB9IGZyb20gJy4uLy4uL2Vycm9yLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHRhZ3M6IFsnYXV0aCddLFxuXG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHNlY3VyZTogdHJ1ZSxcblxuXHRlcnJvcnM6IHtcblx0XHRub1N1Y2hTZXNzaW9uOiB7XG5cdFx0XHRtZXNzYWdlOiAnTm8gc3VjaCBzZXNzaW9uLicsXG5cdFx0XHRjb2RlOiAnTk9fU1VDSF9TRVNTSU9OJyxcblx0XHRcdGlkOiAnOWM3MmQ4ZGUtMzkxYS00M2MxLTlkMDYtMDhkMjllZmRlOGRmJyxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHRva2VuOiB7IHR5cGU6ICdzdHJpbmcnIH0sXG5cdH0sXG5cdHJlcXVpcmVkOiBbJ3Rva2VuJ10sXG59IGFzIGNvbnN0O1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgZGVmYXVsdCBjbGFzcyBleHRlbmRzIEVuZHBvaW50PHR5cGVvZiBtZXRhLCB0eXBlb2YgcGFyYW1EZWY+IHsgLy8gZXNsaW50LWRpc2FibGUtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcblx0Y29uc3RydWN0b3IoXG5cdFx0QEluamVjdChESS5hcHBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFwcHNSZXBvc2l0b3J5OiBBcHBzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYXV0aFNlc3Npb25zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGF1dGhTZXNzaW9uc1JlcG9zaXRvcnk6IEF1dGhTZXNzaW9uc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBhY2Nlc3NUb2tlbnNSZXBvc2l0b3J5OiBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdC8vIEZldGNoIHRva2VuXG5cdFx0XHRjb25zdCBzZXNzaW9uID0gYXdhaXQgdGhpcy5hdXRoU2Vzc2lvbnNSZXBvc2l0b3J5XG5cdFx0XHRcdC5maW5kT25lQnkoeyB0b2tlbjogcHMudG9rZW4gfSk7XG5cblx0XHRcdGlmIChzZXNzaW9uID09IG51bGwpIHtcblx0XHRcdFx0dGhyb3cgbmV3IEFwaUVycm9yKG1ldGEuZXJyb3JzLm5vU3VjaFNlc3Npb24pO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBhY2Nlc3NUb2tlbiA9IHNlY3VyZVJuZHN0cigzMik7XG5cblx0XHRcdC8vIEZldGNoIGV4aXN0IGFjY2VzcyB0b2tlblxuXHRcdFx0Y29uc3QgZXhpc3QgPSBhd2FpdCB0aGlzLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuZXhpc3RzKHtcblx0XHRcdFx0d2hlcmU6IHtcblx0XHRcdFx0XHRhcHBJZDogc2Vzc2lvbi5hcHBJZCxcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSk7XG5cblx0XHRcdGlmICghZXhpc3QpIHtcblx0XHRcdFx0Y29uc3QgYXBwID0gYXdhaXQgdGhpcy5hcHBzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc2Vzc2lvbi5hcHBJZCB9KTtcblxuXHRcdFx0XHQvLyBHZW5lcmF0ZSBIYXNoXG5cdFx0XHRcdGNvbnN0IHNoYTI1NiA9IGNyeXB0by5jcmVhdGVIYXNoKCdzaGEyNTYnKTtcblx0XHRcdFx0c2hhMjU2LnVwZGF0ZShhY2Nlc3NUb2tlbiArIGFwcC5zZWNyZXQpO1xuXHRcdFx0XHRjb25zdCBoYXNoID0gc2hhMjU2LmRpZ2VzdCgnaGV4Jyk7XG5cblx0XHRcdFx0Y29uc3Qgbm93ID0gbmV3IERhdGUoKTtcblxuXHRcdFx0XHRhd2FpdCB0aGlzLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuaW5zZXJ0KHtcblx0XHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKG5vdy5nZXRUaW1lKCkpLFxuXHRcdFx0XHRcdGxhc3RVc2VkQXQ6IG5vdyxcblx0XHRcdFx0XHRhcHBJZDogc2Vzc2lvbi5hcHBJZCxcblx0XHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0XHRcdHRva2VuOiBhY2Nlc3NUb2tlbixcblx0XHRcdFx0XHRoYXNoOiBoYXNoLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblxuXHRcdFx0Ly8gVXBkYXRlIHNlc3Npb25cblx0XHRcdGF3YWl0IHRoaXMuYXV0aFNlc3Npb25zUmVwb3NpdG9yeS51cGRhdGUoc2Vzc2lvbi5pZCwge1xuXHRcdFx0XHR1c2VySWQ6IG1lLmlkLFxuXHRcdFx0fSk7XG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJjcnlwdG8iLCJJbmplY3QiLCJJbmplY3RhYmxlIiwiRW5kcG9pbnQiLCJJZFNlcnZpY2UiLCJzZWN1cmVSbmRzdHIiLCJESSIsIkFwaUVycm9yIiwibWV0YSIsInRhZ3MiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInNlY3VyZSIsImVycm9ycyIsIm5vU3VjaFNlc3Npb24iLCJtZXNzYWdlIiwiY29kZSIsImlkIiwicGFyYW1EZWYiLCJ0eXBlIiwicHJvcGVydGllcyIsInRva2VuIiwicmVxdWlyZWQiLCJhcHBzUmVwb3NpdG9yeSIsImF1dGhTZXNzaW9uc1JlcG9zaXRvcnkiLCJhY2Nlc3NUb2tlbnNSZXBvc2l0b3J5IiwiaWRTZXJ2aWNlIiwicHMiLCJtZSIsInNlc3Npb24iLCJmaW5kT25lQnkiLCJhY2Nlc3NUb2tlbiIsImV4aXN0IiwiZXhpc3RzIiwid2hlcmUiLCJhcHBJZCIsInVzZXJJZCIsImFwcCIsImZpbmRPbmVCeU9yRmFpbCIsInNoYTI1NiIsImNyZWF0ZUhhc2giLCJ1cGRhdGUiLCJzZWNyZXQiLCJoYXNoIiwiZGlnZXN0Iiwibm93IiwiRGF0ZSIsImluc2VydCIsImdlbiIsImdldFRpbWUiLCJsYXN0VXNlZEF0Il0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLFlBQVksY0FBYztBQUN0QyxTQUFTQyxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsUUFBUSxRQUFRLHlCQUFnQztBQUV6RCxTQUFTQyxTQUFTLFFBQVEsZ0NBQXNCO0FBQ2hELFNBQVNDLFlBQVksUUFBUSxvQ0FBMEI7QUFDdkQsU0FBU0MsRUFBRSxRQUFRLDRCQUFrQjtBQUNyQyxTQUFTQyxRQUFRLFFBQVEsaUJBQWlCO0FBRTFDLE9BQU8sTUFBTUMsT0FBTztJQUNuQkMsTUFBTTtRQUFDO0tBQU87SUFFZEMsbUJBQW1CO0lBRW5CQyxRQUFRO0lBRVJDLFFBQVE7UUFDUEMsZUFBZTtZQUNkQyxTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtRQUNMO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCQyxNQUFNO0lBQ05DLFlBQVk7UUFDWEMsT0FBTztZQUFFRixNQUFNO1FBQVM7SUFDekI7SUFDQUcsVUFBVTtRQUFDO0tBQVE7QUFDcEIsRUFBVztBQUdYLGVBQWUscUJBQWNsQjs7Ozs7SUFDNUIsWUFDQyxBQUNRbUIsY0FBOEIsRUFFdEMsQUFDUUMsc0JBQThDLEVBRXRELEFBQ1FDLHNCQUE4QyxFQUV0RCxBQUFRQyxTQUFvQixDQUMzQjtRQUNELEtBQUssQ0FBQ2pCLE1BQU1TLFVBQVUsT0FBT1MsSUFBSUM7WUFDaEMsY0FBYztZQUNkLE1BQU1DLFVBQVUsTUFBTSxJQUFJLENBQUNMLHNCQUFzQixDQUMvQ00sU0FBUyxDQUFDO2dCQUFFVCxPQUFPTSxHQUFHTixLQUFLO1lBQUM7WUFFOUIsSUFBSVEsV0FBVyxNQUFNO2dCQUNwQixNQUFNLElBQUlyQixTQUFTQyxLQUFLSSxNQUFNLENBQUNDLGFBQWE7WUFDN0M7WUFFQSxNQUFNaUIsY0FBY3pCLGFBQWE7WUFFakMsMkJBQTJCO1lBQzNCLE1BQU0wQixRQUFRLE1BQU0sSUFBSSxDQUFDUCxzQkFBc0IsQ0FBQ1EsTUFBTSxDQUFDO2dCQUN0REMsT0FBTztvQkFDTkMsT0FBT04sUUFBUU0sS0FBSztvQkFDcEJDLFFBQVFSLEdBQUdYLEVBQUU7Z0JBQ2Q7WUFDRDtZQUVBLElBQUksQ0FBQ2UsT0FBTztnQkFDWCxNQUFNSyxNQUFNLE1BQU0sSUFBSSxDQUFDZCxjQUFjLENBQUNlLGVBQWUsQ0FBQztvQkFBRXJCLElBQUlZLFFBQVFNLEtBQUs7Z0JBQUM7Z0JBRTFFLGdCQUFnQjtnQkFDaEIsTUFBTUksU0FBU3RDLE9BQU91QyxVQUFVLENBQUM7Z0JBQ2pDRCxPQUFPRSxNQUFNLENBQUNWLGNBQWNNLElBQUlLLE1BQU07Z0JBQ3RDLE1BQU1DLE9BQU9KLE9BQU9LLE1BQU0sQ0FBQztnQkFFM0IsTUFBTUMsTUFBTSxJQUFJQztnQkFFaEIsTUFBTSxJQUFJLENBQUNyQixzQkFBc0IsQ0FBQ3NCLE1BQU0sQ0FBQztvQkFDeEM5QixJQUFJLElBQUksQ0FBQ1MsU0FBUyxDQUFDc0IsR0FBRyxDQUFDSCxJQUFJSSxPQUFPO29CQUNsQ0MsWUFBWUw7b0JBQ1pWLE9BQU9OLFFBQVFNLEtBQUs7b0JBQ3BCQyxRQUFRUixHQUFHWCxFQUFFO29CQUNiSSxPQUFPVTtvQkFDUFksTUFBTUE7Z0JBQ1A7WUFDRDtZQUVBLGlCQUFpQjtZQUNqQixNQUFNLElBQUksQ0FBQ25CLHNCQUFzQixDQUFDaUIsTUFBTSxDQUFDWixRQUFRWixFQUFFLEVBQUU7Z0JBQ3BEbUIsUUFBUVIsR0FBR1gsRUFBRTtZQUNkO1FBQ0QsU0FyRFFNLGlCQUFBQSxxQkFHQUMseUJBQUFBLDZCQUdBQyx5QkFBQUEsNkJBRUFDLFlBQUFBO0lBOENUO0FBQ0Q7OzsyQkF4RGFIOzJCQUdBQzsyQkFHQUMifQ==