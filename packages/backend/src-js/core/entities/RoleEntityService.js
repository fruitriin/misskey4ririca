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
import { Brackets } from "typeorm";
import { DI } from "../../di-symbols.js";
import { awaitAll } from "../../misc/prelude/await-all.js";
import { bindThis } from "../../decorators.js";
import { DEFAULT_POLICIES } from "../RoleService.js";
import { IdService } from "../IdService.js";
export class RoleEntityService {
    rolesRepository;
    roleAssignmentsRepository;
    idService;
    constructor(rolesRepository, roleAssignmentsRepository, idService){
        this.rolesRepository = rolesRepository;
        this.roleAssignmentsRepository = roleAssignmentsRepository;
        this.idService = idService;
    }
    async pack(src, me) {
        const role = typeof src === 'object' ? src : await this.rolesRepository.findOneByOrFail({
            id: src
        });
        const assignedCount = await this.roleAssignmentsRepository.createQueryBuilder('assign').where('assign.roleId = :roleId', {
            roleId: role.id
        }).andWhere(new Brackets((qb)=>{
            qb.where('assign.expiresAt IS NULL').orWhere('assign.expiresAt > :now', {
                now: new Date()
            });
        })).getCount();
        const policies = {
            ...role.policies
        };
        for (const [k, v] of Object.entries(DEFAULT_POLICIES)){
            if (policies[k] == null) policies[k] = {
                useDefault: true,
                priority: 0,
                value: v
            };
        }
        return await awaitAll({
            id: role.id,
            createdAt: this.idService.parse(role.id).date.toISOString(),
            updatedAt: role.updatedAt.toISOString(),
            name: role.name,
            description: role.description,
            color: role.color,
            iconUrl: role.iconUrl,
            target: role.target,
            condFormula: role.condFormula,
            isPublic: role.isPublic,
            isAdministrator: role.isAdministrator,
            isModerator: role.isModerator,
            isExplorable: role.isExplorable,
            asBadge: role.asBadge,
            preserveAssignmentOnMoveAccount: role.preserveAssignmentOnMoveAccount,
            canEditMembersByModerator: role.canEditMembersByModerator,
            displayOrder: role.displayOrder,
            policies: policies,
            usersCount: assignedCount
        });
    }
    packMany(roles, me) {
        return Promise.all(roles.map((x)=>this.pack(x, me)));
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RoleEntityService.prototype, "pack", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Array,
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], RoleEntityService.prototype, "packMany", null);
RoleEntityService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.rolesRepository)),
    _ts_param(1, Inject(DI.roleAssignmentsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RolesRepository === "undefined" ? Object : RolesRepository,
        typeof RoleAssignmentsRepository === "undefined" ? Object : RoleAssignmentsRepository,
        typeof IdService === "undefined" ? Object : IdService
    ])
], RoleEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1JvbGVFbnRpdHlTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBCcmFja2V0cyB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBSb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LCBSb2xlc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IGF3YWl0QWxsIH0gZnJvbSAnQC9taXNjL3ByZWx1ZGUvYXdhaXQtYWxsLmpzJztcbmltcG9ydCB0eXBlIHsgTWlVc2VyIH0gZnJvbSAnQC9tb2RlbHMvVXNlci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pUm9sZSB9IGZyb20gJ0AvbW9kZWxzL1JvbGUuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgREVGQVVMVF9QT0xJQ0lFUyB9IGZyb20gJ0AvY29yZS9Sb2xlU2VydmljZS5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5cbkBJbmplY3RhYmxlKClcbmV4cG9ydCBjbGFzcyBSb2xlRW50aXR5U2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucm9sZXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgcm9sZXNSZXBvc2l0b3J5OiBSb2xlc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJvbGVBc3NpZ25tZW50c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5OiBSb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBpZFNlcnZpY2U6IElkU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHBhY2soXG5cdFx0c3JjOiBNaVJvbGVbJ2lkJ10gfCBNaVJvbGUsXG5cdFx0bWU/OiB7IGlkOiBNaVVzZXJbJ2lkJ10gfSB8IG51bGwgfCB1bmRlZmluZWQsXG5cdCk6IFByb21pc2U8UGFja2VkPCdSb2xlJz4+IHtcblx0XHRjb25zdCByb2xlID0gdHlwZW9mIHNyYyA9PT0gJ29iamVjdCcgPyBzcmMgOiBhd2FpdCB0aGlzLnJvbGVzUmVwb3NpdG9yeS5maW5kT25lQnlPckZhaWwoeyBpZDogc3JjIH0pO1xuXG5cdFx0Y29uc3QgYXNzaWduZWRDb3VudCA9IGF3YWl0IHRoaXMucm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2Fzc2lnbicpXG5cdFx0XHQud2hlcmUoJ2Fzc2lnbi5yb2xlSWQgPSA6cm9sZUlkJywgeyByb2xlSWQ6IHJvbGUuaWQgfSlcblx0XHRcdC5hbmRXaGVyZShuZXcgQnJhY2tldHMocWIgPT4ge1xuXHRcdFx0XHRxYlxuXHRcdFx0XHRcdC53aGVyZSgnYXNzaWduLmV4cGlyZXNBdCBJUyBOVUxMJylcblx0XHRcdFx0XHQub3JXaGVyZSgnYXNzaWduLmV4cGlyZXNBdCA+IDpub3cnLCB7IG5vdzogbmV3IERhdGUoKSB9KTtcblx0XHRcdH0pKVxuXHRcdFx0LmdldENvdW50KCk7XG5cblx0XHRjb25zdCBwb2xpY2llcyA9IHsgLi4ucm9sZS5wb2xpY2llcyB9O1xuXHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKERFRkFVTFRfUE9MSUNJRVMpKSB7XG5cdFx0XHRpZiAocG9saWNpZXNba10gPT0gbnVsbCkgcG9saWNpZXNba10gPSB7XG5cdFx0XHRcdHVzZURlZmF1bHQ6IHRydWUsXG5cdFx0XHRcdHByaW9yaXR5OiAwLFxuXHRcdFx0XHR2YWx1ZTogdixcblx0XHRcdH07XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGF3YWl0IGF3YWl0QWxsKHtcblx0XHRcdGlkOiByb2xlLmlkLFxuXHRcdFx0Y3JlYXRlZEF0OiB0aGlzLmlkU2VydmljZS5wYXJzZShyb2xlLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHR1cGRhdGVkQXQ6IHJvbGUudXBkYXRlZEF0LnRvSVNPU3RyaW5nKCksXG5cdFx0XHRuYW1lOiByb2xlLm5hbWUsXG5cdFx0XHRkZXNjcmlwdGlvbjogcm9sZS5kZXNjcmlwdGlvbixcblx0XHRcdGNvbG9yOiByb2xlLmNvbG9yLFxuXHRcdFx0aWNvblVybDogcm9sZS5pY29uVXJsLFxuXHRcdFx0dGFyZ2V0OiByb2xlLnRhcmdldCxcblx0XHRcdGNvbmRGb3JtdWxhOiByb2xlLmNvbmRGb3JtdWxhLFxuXHRcdFx0aXNQdWJsaWM6IHJvbGUuaXNQdWJsaWMsXG5cdFx0XHRpc0FkbWluaXN0cmF0b3I6IHJvbGUuaXNBZG1pbmlzdHJhdG9yLFxuXHRcdFx0aXNNb2RlcmF0b3I6IHJvbGUuaXNNb2RlcmF0b3IsXG5cdFx0XHRpc0V4cGxvcmFibGU6IHJvbGUuaXNFeHBsb3JhYmxlLFxuXHRcdFx0YXNCYWRnZTogcm9sZS5hc0JhZGdlLFxuXHRcdFx0cHJlc2VydmVBc3NpZ25tZW50T25Nb3ZlQWNjb3VudDogcm9sZS5wcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50LFxuXHRcdFx0Y2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvcjogcm9sZS5jYW5FZGl0TWVtYmVyc0J5TW9kZXJhdG9yLFxuXHRcdFx0ZGlzcGxheU9yZGVyOiByb2xlLmRpc3BsYXlPcmRlcixcblx0XHRcdHBvbGljaWVzOiBwb2xpY2llcyxcblx0XHRcdHVzZXJzQ291bnQ6IGFzc2lnbmVkQ291bnQsXG5cdFx0fSk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHBhY2tNYW55KFxuXHRcdHJvbGVzOiBhbnlbXSxcblx0XHRtZTogeyBpZDogTWlVc2VyWydpZCddIH0sXG5cdCkge1xuXHRcdHJldHVybiBQcm9taXNlLmFsbChyb2xlcy5tYXAoeCA9PiB0aGlzLnBhY2soeCwgbWUpKSk7XG5cdH1cbn1cblxuIl0sIm5hbWVzIjpbIkluamVjdCIsIkluamVjdGFibGUiLCJCcmFja2V0cyIsIkRJIiwiYXdhaXRBbGwiLCJiaW5kVGhpcyIsIkRFRkFVTFRfUE9MSUNJRVMiLCJJZFNlcnZpY2UiLCJSb2xlRW50aXR5U2VydmljZSIsInJvbGVzUmVwb3NpdG9yeSIsInJvbGVBc3NpZ25tZW50c1JlcG9zaXRvcnkiLCJpZFNlcnZpY2UiLCJwYWNrIiwic3JjIiwibWUiLCJyb2xlIiwiZmluZE9uZUJ5T3JGYWlsIiwiaWQiLCJhc3NpZ25lZENvdW50IiwiY3JlYXRlUXVlcnlCdWlsZGVyIiwid2hlcmUiLCJyb2xlSWQiLCJhbmRXaGVyZSIsInFiIiwib3JXaGVyZSIsIm5vdyIsIkRhdGUiLCJnZXRDb3VudCIsInBvbGljaWVzIiwiayIsInYiLCJPYmplY3QiLCJlbnRyaWVzIiwidXNlRGVmYXVsdCIsInByaW9yaXR5IiwidmFsdWUiLCJjcmVhdGVkQXQiLCJwYXJzZSIsImRhdGUiLCJ0b0lTT1N0cmluZyIsInVwZGF0ZWRBdCIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImNvbG9yIiwiaWNvblVybCIsInRhcmdldCIsImNvbmRGb3JtdWxhIiwiaXNQdWJsaWMiLCJpc0FkbWluaXN0cmF0b3IiLCJpc01vZGVyYXRvciIsImlzRXhwbG9yYWJsZSIsImFzQmFkZ2UiLCJwcmVzZXJ2ZUFzc2lnbm1lbnRPbk1vdmVBY2NvdW50IiwiY2FuRWRpdE1lbWJlcnNCeU1vZGVyYXRvciIsImRpc3BsYXlPcmRlciIsInVzZXJzQ291bnQiLCJwYWNrTWFueSIsInJvbGVzIiwiUHJvbWlzZSIsImFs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