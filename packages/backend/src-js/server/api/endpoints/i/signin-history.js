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
import { QueryService } from "../../../../core/QueryService.js";
import { SigninEntityService } from "../../../../core/entities/SigninEntityService.js";
import { DI } from "../../../../di-symbols.js";
export const meta = {
    requireCredential: true,
    secure: true,
    res: {
        type: 'array',
        optional: false,
        nullable: false,
        items: {
            type: 'object',
            optional: false,
            nullable: false,
            ref: 'Signin'
        }
    }
};
export const paramDef = {
    type: 'object',
    properties: {
        limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 10
        },
        sinceId: {
            type: 'string',
            format: 'misskey:id'
        },
        untilId: {
            type: 'string',
            format: 'misskey:id'
        },
        sinceDate: {
            type: 'integer'
        },
        untilDate: {
            type: 'integer'
        }
    },
    required: []
};
export default class _class extends Endpoint {
    signinsRepository;
    signinEntityService;
    queryService;
    constructor(signinsRepository, signinEntityService, queryService){
        super(meta, paramDef, async (ps, me)=>{
            const query = this.queryService.makePaginationQuery(this.signinsRepository.createQueryBuilder('signin'), ps.sinceId, ps.untilId, ps.sinceDate, ps.untilDate).andWhere('signin.userId = :meId', {
                meId: me.id
            });
            const history = await query.limit(ps.limit).getMany();
            return await Promise.all(history.map((record)=>this.signinEntityService.pack(record)));
        }), this.signinsRepository = signinsRepository, this.signinEntityService = signinEntityService, this.queryService = queryService;
    }
}
_class = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.signinsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof SigninsRepository === "undefined" ? Object : SigninsRepository,
        typeof SigninEntityService === "undefined" ? Object : SigninEntityService,
        typeof QueryService === "undefined" ? Object : QueryService
    ])
], _class);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9pL3NpZ25pbi1oaXN0b3J5LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBFbmRwb2ludCB9IGZyb20gJ0Avc2VydmVyL2FwaS9lbmRwb2ludC1iYXNlLmpzJztcbmltcG9ydCB0eXBlIHsgU2lnbmluc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IFF1ZXJ5U2VydmljZSB9IGZyb20gJ0AvY29yZS9RdWVyeVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgU2lnbmluRW50aXR5U2VydmljZSB9IGZyb20gJ0AvY29yZS9lbnRpdGllcy9TaWduaW5FbnRpdHlTZXJ2aWNlLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcblxuZXhwb3J0IGNvbnN0IG1ldGEgPSB7XG5cdHJlcXVpcmVDcmVkZW50aWFsOiB0cnVlLFxuXHRzZWN1cmU6IHRydWUsXG5cblx0cmVzOiB7XG5cdFx0dHlwZTogJ2FycmF5Jyxcblx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRpdGVtczoge1xuXHRcdFx0dHlwZTogJ29iamVjdCcsXG5cdFx0XHRvcHRpb25hbDogZmFsc2UsIG51bGxhYmxlOiBmYWxzZSxcblx0XHRcdHJlZjogJ1NpZ25pbicsXG5cdFx0fSxcblx0fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBwYXJhbURlZiA9IHtcblx0dHlwZTogJ29iamVjdCcsXG5cdHByb3BlcnRpZXM6IHtcblx0XHRsaW1pdDogeyB0eXBlOiAnaW50ZWdlcicsIG1pbmltdW06IDEsIG1heGltdW06IDEwMCwgZGVmYXVsdDogMTAgfSxcblx0XHRzaW5jZUlkOiB7IHR5cGU6ICdzdHJpbmcnLCBmb3JtYXQ6ICdtaXNza2V5OmlkJyB9LFxuXHRcdHVudGlsSWQ6IHsgdHlwZTogJ3N0cmluZycsIGZvcm1hdDogJ21pc3NrZXk6aWQnIH0sXG5cdFx0c2luY2VEYXRlOiB7IHR5cGU6ICdpbnRlZ2VyJyB9LFxuXHRcdHVudGlsRGF0ZTogeyB0eXBlOiAnaW50ZWdlcicgfSxcblx0fSxcblx0cmVxdWlyZWQ6IFtdLFxufSBhcyBjb25zdDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGRlZmF1bHQgY2xhc3MgZXh0ZW5kcyBFbmRwb2ludDx0eXBlb2YgbWV0YSwgdHlwZW9mIHBhcmFtRGVmPiB7IC8vIGVzbGludC1kaXNhYmxlLWxpbmUgaW1wb3J0L25vLWRlZmF1bHQtZXhwb3J0XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkuc2lnbmluc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSBzaWduaW5zUmVwb3NpdG9yeTogU2lnbmluc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIHNpZ25pbkVudGl0eVNlcnZpY2U6IFNpZ25pbkVudGl0eVNlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWVyeVNlcnZpY2U6IFF1ZXJ5U2VydmljZSxcblx0KSB7XG5cdFx0c3VwZXIobWV0YSwgcGFyYW1EZWYsIGFzeW5jIChwcywgbWUpID0+IHtcblx0XHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5xdWVyeVNlcnZpY2UubWFrZVBhZ2luYXRpb25RdWVyeSh0aGlzLnNpZ25pbnNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignc2lnbmluJyksIHBzLnNpbmNlSWQsIHBzLnVudGlsSWQsIHBzLnNpbmNlRGF0ZSwgcHMudW50aWxEYXRlKVxuXHRcdFx0XHQuYW5kV2hlcmUoJ3NpZ25pbi51c2VySWQgPSA6bWVJZCcsIHsgbWVJZDogbWUuaWQgfSk7XG5cblx0XHRcdGNvbnN0IGhpc3RvcnkgPSBhd2FpdCBxdWVyeS5saW1pdChwcy5saW1pdCkuZ2V0TWFueSgpO1xuXG5cdFx0XHRyZXR1cm4gYXdhaXQgUHJvbWlzZS5hbGwoaGlzdG9yeS5tYXAocmVjb3JkID0+IHRoaXMuc2lnbmluRW50aXR5U2VydmljZS5wYWNrKHJlY29yZCkpKTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJFbmRwb2ludCIsIlF1ZXJ5U2VydmljZSIsIlNpZ25pbkVudGl0eVNlcnZpY2UiLCJESSIsIm1ldGEiLCJyZXF1aXJlQ3JlZGVudGlhbCIsInNlY3VyZSIsInJlcyIsInR5cGUiLCJvcHRpb25hbCIsIm51bGxhYmxlIiwiaXRlbXMiLCJyZWYiLCJwYXJhbURlZiIsInByb3BlcnRpZXMiLCJsaW1pdCIsIm1pbmltdW0iLCJtYXhpbXVtIiwiZGVmYXVsdCIsInNpbmNlSWQiLCJmb3JtYXQiLCJ1bnRpbElkIiwic2luY2VEYXRlIiwidW50aWxEYXRlIiwicmVxdWlyZWQiLCJzaWduaW5zUmVwb3NpdG9yeSIsInNpZ25pbkVudGl0eVNlcnZpY2UiLCJxdWVyeVNlcnZpY2UiLCJwcyIsIm1lIiwicXVlcnkiLCJtYWtlUGFnaW5hdGlvblF1ZXJ5IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwiYW5kV2hlcmUiLCJtZUlkIiwiaWQiLCJoaXN0b3J5IiwiZ2V0TWFueSIsIlByb21pc2UiLCJhbGwiLCJtYXAiLCJyZWNvcmQiLCJwYWNrIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxRQUFRLFFBQVEseUJBQWdDO0FBRXpELFNBQVNDLFlBQVksUUFBUSxtQ0FBeUI7QUFDdEQsU0FBU0MsbUJBQW1CLFFBQVEsbURBQXlDO0FBQzdFLFNBQVNDLEVBQUUsUUFBUSw0QkFBa0I7QUFFckMsT0FBTyxNQUFNQyxPQUFPO0lBQ25CQyxtQkFBbUI7SUFDbkJDLFFBQVE7SUFFUkMsS0FBSztRQUNKQyxNQUFNO1FBQ05DLFVBQVU7UUFBT0MsVUFBVTtRQUMzQkMsT0FBTztZQUNOSCxNQUFNO1lBQ05DLFVBQVU7WUFBT0MsVUFBVTtZQUMzQkUsS0FBSztRQUNOO0lBQ0Q7QUFDRCxFQUFXO0FBRVgsT0FBTyxNQUFNQyxXQUFXO0lBQ3ZCTCxNQUFNO0lBQ05NLFlBQVk7UUFDWEMsT0FBTztZQUFFUCxNQUFNO1lBQVdRLFNBQVM7WUFBR0MsU0FBUztZQUFLQyxTQUFTO1FBQUc7UUFDaEVDLFNBQVM7WUFBRVgsTUFBTTtZQUFVWSxRQUFRO1FBQWE7UUFDaERDLFNBQVM7WUFBRWIsTUFBTTtZQUFVWSxRQUFRO1FBQWE7UUFDaERFLFdBQVc7WUFBRWQsTUFBTTtRQUFVO1FBQzdCZSxXQUFXO1lBQUVmLE1BQU07UUFBVTtJQUM5QjtJQUNBZ0IsVUFBVSxFQUFFO0FBQ2IsRUFBVztBQUdYLGVBQWUscUJBQWN4Qjs7OztJQUM1QixZQUNDLEFBQ1F5QixpQkFBb0MsRUFFNUMsQUFBUUMsbUJBQXdDLEVBQ2hELEFBQVFDLFlBQTBCLENBQ2pDO1FBQ0QsS0FBSyxDQUFDdkIsTUFBTVMsVUFBVSxPQUFPZSxJQUFJQztZQUNoQyxNQUFNQyxRQUFRLElBQUksQ0FBQ0gsWUFBWSxDQUFDSSxtQkFBbUIsQ0FBQyxJQUFJLENBQUNOLGlCQUFpQixDQUFDTyxrQkFBa0IsQ0FBQyxXQUFXSixHQUFHVCxPQUFPLEVBQUVTLEdBQUdQLE9BQU8sRUFBRU8sR0FBR04sU0FBUyxFQUFFTSxHQUFHTCxTQUFTLEVBQ3pKVSxRQUFRLENBQUMseUJBQXlCO2dCQUFFQyxNQUFNTCxHQUFHTSxFQUFFO1lBQUM7WUFFbEQsTUFBTUMsVUFBVSxNQUFNTixNQUFNZixLQUFLLENBQUNhLEdBQUdiLEtBQUssRUFBRXNCLE9BQU87WUFFbkQsT0FBTyxNQUFNQyxRQUFRQyxHQUFHLENBQUNILFFBQVFJLEdBQUcsQ0FBQ0MsQ0FBQUEsU0FBVSxJQUFJLENBQUNmLG1CQUFtQixDQUFDZ0IsSUFBSSxDQUFDRDtRQUM5RSxTQVpRaEIsb0JBQUFBLHdCQUVBQyxzQkFBQUEsMEJBQ0FDLGVBQUFBO0lBVVQ7QUFDRDs7OzJCQWZhRiJ9