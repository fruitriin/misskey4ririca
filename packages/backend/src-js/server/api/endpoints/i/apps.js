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
 */ import { Inject, Injectable } from "@nestjs/common";
import { Endpoint } from "../../endpoint-base.js";
import { DI } from "../../../../di-symbols.js";
import { IdService } from "../../../../core/IdService.js";
export const meta = {
    requireCredential: true,
    secure: true,
    res: {
        type: 'array',
        items: {
            type: 'object',
            properties: {
                id: {
                    type: 'string',
                    optional: false,
                    format: 'misskey:id'
                },
                name: {
                    type: 'string',
                    optional: true
                },
                createdAt: {
                    type: 'string',
                    optional: false,
                    format: 'date-time'
                },
                lastUsedAt: {
                    type: 'string',
                    optional: true,
                    format: 'date-time'
                },
                permission: {
                    type: 'array',
                    optional: false,
                    uniqueItems: true,
                    items: {
                        type: 'string'
                    }
                },
                iconUrl: {
                    type: 'string',
                    optional: true,
                    nullable: true
                },
                description: {
                    type: 'string',
                    optional: true,
                    nullable: true
                }
            }
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        sort: {
            type: 'string',
            enum: [
                '+createdAt',
                '-createdAt',
                '+lastUsedAt',
                '-lastUsedAt'
            ]
        }
    },
    required: []
};
export default class _class extends Endpoint {
    accessTokensRepository;
    idService;
    constructor(accessTokensRepository, idService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.accessTokensRepository.createQueryBuilder('token').where('token.userId = :userId', {
                userId: me.id
            }).leftJoinAndSelect('token.app', 'app');
            switch(ps.sort){
                case '+createdAt':
                    query.orderBy('token.id', 'DESC');
                    break;
                case '-createdAt':
                    query.orderBy('token.id', 'ASC');
                    break;
                case '+lastUsedAt':
                    query.orderBy('token.lastUsedAt', 'DESC');
                    break;
                case '-lastUsedAt':
                    query.orderBy('token.lastUsedAt', 'ASC');
                    break;
                default:
                    query.orderBy('token.id', 'ASC');
                    break;
            }
            const tokens = await query.getMany();
            return await Promise.all(tokens.map((token)=>({
                    id: token.id,
                    name: token.name ?? token.app?.name,
                    createdAt: this.idService.parse(token.id).date.toISOString(),
                    lastUsedAt: token.lastUsedAt?.toISOString(),
                    permission: token.app ? token.app.permission : token.permission,
                    iconUrl: token.iconUrl,
                    description: token.description ?? token.app?.description ?? null
                })));
        }), this.accessTokensRepository = accessTokensRepository, this.idService = idService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.accessTokensRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof AccessTokensRepository === "undefined" ? Object : AccessTokensRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL2FwcHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdCwgSW5qZWN0YWJsZSB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcbmltcG9ydCB7IEVuZHBvaW50IH0gZnJvbSAnQC9zZXJ2ZXIvYXBpL2VuZHBvaW50LWJhc2UuanMnO1xuaW1wb3J0IHR5cGUgeyBBY2Nlc3NUb2tlbnNSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXG5cdHNlY3VyZTogdHJ1ZSxcblxuXHRyZXM6IHtcblx0XHR0eXBlOiAnYXJyYXknLFxuXHRcdGl0ZW1zOiB7XG5cdFx0XHR0eXBlOiAnb2JqZWN0Jyxcblx0XHRcdHByb3BlcnRpZXM6IHtcblx0XHRcdFx0aWQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0Zm9ybWF0OiAnbWlzc2tleTppZCcsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG5hbWU6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0fSxcblx0XHRcdFx0Y3JlYXRlZEF0OiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IGZhbHNlLFxuXHRcdFx0XHRcdGZvcm1hdDogJ2RhdGUtdGltZScsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGxhc3RVc2VkQXQ6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSxcblx0XHRcdFx0XHRmb3JtYXQ6ICdkYXRlLXRpbWUnLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRwZXJtaXNzaW9uOiB7XG5cdFx0XHRcdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRcdFx0XHRvcHRpb25hbDogZmFsc2UsXG5cdFx0XHRcdFx0dW5pcXVlSXRlbXM6IHRydWUsXG5cdFx0XHRcdFx0aXRlbXM6IHtcblx0XHRcdFx0XHRcdHR5cGU6ICdzdHJpbmcnLFxuXHRcdFx0XHRcdH0sXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGljb25Vcmw6IHtcblx0XHRcdFx0XHR0eXBlOiAnc3RyaW5nJyxcblx0XHRcdFx0XHRvcHRpb25hbDogdHJ1ZSwgbnVsbGFibGU6IHRydWUsXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGRlc2NyaXB0aW9uOiB7XG5cdFx0XHRcdFx0dHlwZTogJ3N0cmluZycsXG5cdFx0XHRcdFx0b3B0aW9uYWw6IHRydWUsIG51bGxhYmxlOiB0cnVlLFxuXHRcdFx0XHR9LFxuXHRcdFx0fSxcblx0XHR9LFxuXHR9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IHBhcmFtRGVmID0ge1xuXHR0eXBlOiAnb2JqZWN0Jyxcblx0cHJvcGVydGllczoge1xuXHRcdHNvcnQ6IHsgdHlwZTogJ3N0cmluZycsIGVudW06IFsnK2NyZWF0ZWRBdCcsICctY3JlYXRlZEF0JywgJytsYXN0VXNlZEF0JywgJy1sYXN0VXNlZEF0J10gfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuYWNjZXNzVG9rZW5zUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIGFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnk6IEFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHRzdXBlcihtZXRhLCBwYXJhbURlZiwgYXN5bmMgKHBzLCBtZSkgPT4ge1xuXHRcdFx0Y29uc3QgcXVlcnkgPSB0aGlzLmFjY2Vzc1Rva2Vuc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCd0b2tlbicpXG5cdFx0XHRcdC53aGVyZSgndG9rZW4udXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiBtZS5pZCB9KVxuXHRcdFx0XHQubGVmdEpvaW5BbmRTZWxlY3QoJ3Rva2VuLmFwcCcsICdhcHAnKTtcblxuXHRcdFx0c3dpdGNoIChwcy5zb3J0KSB7XG5cdFx0XHRcdGNhc2UgJytjcmVhdGVkQXQnOiBxdWVyeS5vcmRlckJ5KCd0b2tlbi5pZCcsICdERVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICctY3JlYXRlZEF0JzogcXVlcnkub3JkZXJCeSgndG9rZW4uaWQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0XHRjYXNlICcrbGFzdFVzZWRBdCc6IHF1ZXJ5Lm9yZGVyQnkoJ3Rva2VuLmxhc3RVc2VkQXQnLCAnREVTQycpOyBicmVhaztcblx0XHRcdFx0Y2FzZSAnLWxhc3RVc2VkQXQnOiBxdWVyeS5vcmRlckJ5KCd0b2tlbi5sYXN0VXNlZEF0JywgJ0FTQycpOyBicmVhaztcblx0XHRcdFx0ZGVmYXVsdDogcXVlcnkub3JkZXJCeSgndG9rZW4uaWQnLCAnQVNDJyk7IGJyZWFrO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCB0b2tlbnMgPSBhd2FpdCBxdWVyeS5nZXRNYW55KCk7XG5cblx0XHRcdHJldHVybiBhd2FpdCBQcm9taXNlLmFsbCh0b2tlbnMubWFwKHRva2VuID0+ICh7XG5cdFx0XHRcdGlkOiB0b2tlbi5pZCxcblx0XHRcdFx0bmFtZTogdG9rZW4ubmFtZSA/PyB0b2tlbi5hcHA/Lm5hbWUsXG5cdFx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2UodG9rZW4uaWQpLmRhdGUudG9JU09TdHJpbmcoKSxcblx0XHRcdFx0bGFzdFVzZWRBdDogdG9rZW4ubGFzdFVzZWRBdD8udG9JU09TdHJpbmcoKSxcblx0XHRcdFx0cGVybWlzc2lvbjogdG9rZW4uYXBwID8gdG9rZW4uYXBwLnBlcm1pc3Npb24gOiB0b2tlbi5wZXJtaXNzaW9uLFxuXHRcdFx0XHRpY29uVXJsOiB0b2tlbi5pY29uVXJsLFxuXHRcdFx0XHRkZXNjcmlwdGlvbjogdG9rZW4uZGVzY3JpcHRpb24gPz8gdG9rZW4uYXBwPy5kZXNjcmlwdGlvbiA/PyBudWxsLFxuXHRcdFx0fSkpKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIkRJIiwiSWRTZXJ2aWNlIiwibWV0YSIsInJlcXVpcmVDcmVkZW50aWFsIiwic2VjdXJlIiwicmVzIiwidHlwZSIsIml0ZW1zIiwicHJvcGVydGllcyIsImlkIiwib3B0aW9uYWwiLCJmb3JtYXQiLCJuYW1lIiwiY3JlYXRlZEF0IiwibGFzdFVzZWRBdCIsInBlcm1pc3Npb24iLCJ1bmlxdWVJdGVtcyIsImljb25VcmwiLCJudWxsYWJsZSIsImRlc2NyaXB0aW9uIiwicGFyYW1EZWYiLCJzb3J0IiwiZW51bSIsInJlcXVpcmVkIiwiYWNjZXNzVG9rZW5zUmVwb3NpdG9yeSIsImlkU2VydmljZSIsInBzIiwibWUiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwidXNlcklkIiwibGVmdEpvaW5BbmRTZWxlY3QiLCJvcmRlckJ5IiwidG9rZW5zIiwiZ2V0TWFueSIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJ0b2tlbiIsImFwcCIsInBhcnNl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