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
import { DI } from "../di-symbols.js";
import { IdService } from "./IdService.js";
import { GlobalEventService } from "./GlobalEventService.js";
import { bindThis } from "../decorators.js";
export class RegistryApiService {
    registryItemsRepository;
    idService;
    globalEventService;
    constructor(registryItemsRepository, idService, globalEventService){
        this.registryItemsRepository = registryItemsRepository;
        this.idService = idService;
        this.globalEventService = globalEventService;
    }
    async set(userId, domain, scope, key, value) {
        // TODO: 作成できるキーの数を制限する
        const query = this.registryItemsRepository.createQueryBuilder('item');
        if (domain) {
            query.where('item.domain = :domain', {
                domain: domain
            });
        } else {
            query.where('item.domain IS NULL');
        }
        query.andWhere('item.userId = :userId', {
            userId: userId
        });
        query.andWhere('item.key = :key', {
            key: key
        });
        query.andWhere('item.scope = :scope', {
            scope: scope
        });
        const existingItem = await query.getOne();
        if (existingItem) {
            await this.registryItemsRepository.update(existingItem.id, {
                updatedAt: new Date(),
                value: value
            });
        } else {
            await this.registryItemsRepository.insert({
                id: this.idService.gen(),
                updatedAt: new Date(),
                userId: userId,
                domain: domain,
                scope: scope,
                key: key,
                value: value
            });
        }
        if (domain == null) {
            // TODO: サードパーティアプリが傍受出来てしまうのでどうにかする
            this.globalEventService.publishMainStream(userId, 'registryUpdated', {
                scope: scope,
                key: key,
                value: value
            });
        }
    }
    async getItem(userId, domain, scope, key) {
        const query = this.registryItemsRepository.createQueryBuilder('item').where(domain == null ? 'item.domain IS NULL' : 'item.domain = :domain', {
            domain: domain
        }).andWhere('item.userId = :userId', {
            userId: userId
        }).andWhere('item.key = :key', {
            key: key
        }).andWhere('item.scope = :scope', {
            scope: scope
        });
        const item = await query.getOne();
        return item;
    }
    async getAllItemsOfScope(userId, domain, scope) {
        const query = this.registryItemsRepository.createQueryBuilder('item');
        query.where(domain == null ? 'item.domain IS NULL' : 'item.domain = :domain', {
            domain: domain
        });
        query.andWhere('item.userId = :userId', {
            userId: userId
        });
        query.andWhere('item.scope = :scope', {
            scope: scope
        });
        const items = await query.getMany();
        return items;
    }
    async getAllKeysOfScope(userId, domain, scope) {
        const query = this.registryItemsRepository.createQueryBuilder('item');
        query.select('item.key');
        query.where(domain == null ? 'item.domain IS NULL' : 'item.domain = :domain', {
            domain: domain
        });
        query.andWhere('item.userId = :userId', {
            userId: userId
        });
        query.andWhere('item.scope = :scope', {
            scope: scope
        });
        const items = await query.getMany();
        return items.map((x)=>x.key);
    }
    async getAllScopeAndDomains(userId) {
        const query = this.registryItemsRepository.createQueryBuilder('item').select([
            'item.scope',
            'item.domain'
        ]).where('item.userId = :userId', {
            userId: userId
        });
        const items = await query.getMany();
        const res = [];
        for (const item of items){
            const target = res.find((x)=>x.domain === item.domain);
            if (target) {
                if (target.scopes.some((scope)=>scope.join('.') === item.scope.join('.'))) continue;
                target.scopes.push(item.scope);
            } else {
                res.push({
                    domain: item.domain,
                    scopes: [
                        item.scope
                    ]
                });
            }
        }
        return res;
    }
    async remove(userId, domain, scope, key) {
        const query = this.registryItemsRepository.createQueryBuilder().delete();
        if (domain) {
            query.where('domain = :domain', {
                domain: domain
            });
        } else {
            query.where('domain IS NULL');
        }
        query.andWhere('userId = :userId', {
            userId: userId
        });
        query.andWhere('key = :key', {
            key: key
        });
        query.andWhere('scope = :scope', {
            scope: scope
        });
        await query.execute();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Array,
        String,
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RegistryApiService.prototype, "set", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Array,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RegistryApiService.prototype, "getItem", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], RegistryApiService.prototype, "getAllItemsOfScope", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Array
    ]),
    _ts_metadata("design:returntype", Promise)
], RegistryApiService.prototype, "getAllKeysOfScope", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", Promise)
], RegistryApiService.prototype, "getAllScopeAndDomains", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        Array,
        String
    ]),
    _ts_metadata("design:returntype", Promise)
], RegistryApiService.prototype, "remove", null);
RegistryApiService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.registryItemsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof RegistryItemsRepository === "undefined" ? Object : RegistryItemsRepository,
        typeof IdService === "undefined" ? Object : IdService,
        typeof GlobalEventService === "undefined" ? Object : GlobalEventService
    ])
], RegistryApiService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jb3JlL1JlZ2lzdHJ5QXBpU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgREkgfSBmcm9tICdAL2RpLXN5bWJvbHMuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVJlZ2lzdHJ5SXRlbSwgUmVnaXN0cnlJdGVtc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IElkZW50aWZpYWJsZUVycm9yIH0gZnJvbSAnQC9taXNjL2lkZW50aWZpYWJsZS1lcnJvci5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlciB9IGZyb20gJ0AvbW9kZWxzL1VzZXIuanMnO1xuaW1wb3J0IHsgSWRTZXJ2aWNlIH0gZnJvbSAnQC9jb3JlL0lkU2VydmljZS5qcyc7XG5pbXBvcnQgeyBHbG9iYWxFdmVudFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvR2xvYmFsRXZlbnRTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFJlZ2lzdHJ5QXBpU2VydmljZSB7XG5cdGNvbnN0cnVjdG9yKFxuXHRcdEBJbmplY3QoREkucmVnaXN0cnlJdGVtc1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByZWdpc3RyeUl0ZW1zUmVwb3NpdG9yeTogUmVnaXN0cnlJdGVtc1JlcG9zaXRvcnksXG5cblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHRcdHByaXZhdGUgZ2xvYmFsRXZlbnRTZXJ2aWNlOiBHbG9iYWxFdmVudFNlcnZpY2UsXG5cdCkge1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyBzZXQodXNlcklkOiBNaVVzZXJbJ2lkJ10sIGRvbWFpbjogc3RyaW5nIHwgbnVsbCwgc2NvcGU6IHN0cmluZ1tdLCBrZXk6IHN0cmluZywgdmFsdWU6IGFueSkge1xuXHRcdC8vIFRPRE86IOS9nOaIkOOBp+OBjeOCi+OCreODvOOBruaVsOOCkuWItumZkOOBmeOCi1xuXG5cdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnJlZ2lzdHJ5SXRlbXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignaXRlbScpO1xuXHRcdGlmIChkb21haW4pIHtcblx0XHRcdHF1ZXJ5LndoZXJlKCdpdGVtLmRvbWFpbiA9IDpkb21haW4nLCB7IGRvbWFpbjogZG9tYWluIH0pO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRxdWVyeS53aGVyZSgnaXRlbS5kb21haW4gSVMgTlVMTCcpO1xuXHRcdH1cblx0XHRxdWVyeS5hbmRXaGVyZSgnaXRlbS51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHVzZXJJZCB9KTtcblx0XHRxdWVyeS5hbmRXaGVyZSgnaXRlbS5rZXkgPSA6a2V5JywgeyBrZXk6IGtleSB9KTtcblx0XHRxdWVyeS5hbmRXaGVyZSgnaXRlbS5zY29wZSA9IDpzY29wZScsIHsgc2NvcGU6IHNjb3BlIH0pO1xuXG5cdFx0Y29uc3QgZXhpc3RpbmdJdGVtID0gYXdhaXQgcXVlcnkuZ2V0T25lKCk7XG5cblx0XHRpZiAoZXhpc3RpbmdJdGVtKSB7XG5cdFx0XHRhd2FpdCB0aGlzLnJlZ2lzdHJ5SXRlbXNSZXBvc2l0b3J5LnVwZGF0ZShleGlzdGluZ0l0ZW0uaWQsIHtcblx0XHRcdFx0dXBkYXRlZEF0OiBuZXcgRGF0ZSgpLFxuXHRcdFx0XHR2YWx1ZTogdmFsdWUsXG5cdFx0XHR9KTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0YXdhaXQgdGhpcy5yZWdpc3RyeUl0ZW1zUmVwb3NpdG9yeS5pbnNlcnQoe1xuXHRcdFx0XHRpZDogdGhpcy5pZFNlcnZpY2UuZ2VuKCksXG5cdFx0XHRcdHVwZGF0ZWRBdDogbmV3IERhdGUoKSxcblx0XHRcdFx0dXNlcklkOiB1c2VySWQsXG5cdFx0XHRcdGRvbWFpbjogZG9tYWluLFxuXHRcdFx0XHRzY29wZTogc2NvcGUsXG5cdFx0XHRcdGtleToga2V5LFxuXHRcdFx0XHR2YWx1ZTogdmFsdWUsXG5cdFx0XHR9KTtcblx0XHR9XG5cblx0XHRpZiAoZG9tYWluID09IG51bGwpIHtcblx0XHRcdC8vIFRPRE86IOOCteODvOODieODkeODvOODhuOCo+OCouODl+ODquOBjOWCjeWPl+WHuuadpeOBpuOBl+OBvuOBhuOBruOBp+OBqeOBhuOBq+OBi+OBmeOCi1xuXHRcdFx0dGhpcy5nbG9iYWxFdmVudFNlcnZpY2UucHVibGlzaE1haW5TdHJlYW0odXNlcklkLCAncmVnaXN0cnlVcGRhdGVkJywge1xuXHRcdFx0XHRzY29wZTogc2NvcGUsXG5cdFx0XHRcdGtleToga2V5LFxuXHRcdFx0XHR2YWx1ZTogdmFsdWUsXG5cdFx0XHR9KTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldEl0ZW0odXNlcklkOiBNaVVzZXJbJ2lkJ10sIGRvbWFpbjogc3RyaW5nIHwgbnVsbCwgc2NvcGU6IHN0cmluZ1tdLCBrZXk6IHN0cmluZyk6IFByb21pc2U8TWlSZWdpc3RyeUl0ZW0gfCBudWxsPiB7XG5cdFx0Y29uc3QgcXVlcnkgPSB0aGlzLnJlZ2lzdHJ5SXRlbXNSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignaXRlbScpXG5cdFx0XHQud2hlcmUoZG9tYWluID09IG51bGwgPyAnaXRlbS5kb21haW4gSVMgTlVMTCcgOiAnaXRlbS5kb21haW4gPSA6ZG9tYWluJywgeyBkb21haW46IGRvbWFpbiB9KVxuXHRcdFx0LmFuZFdoZXJlKCdpdGVtLnVzZXJJZCA9IDp1c2VySWQnLCB7IHVzZXJJZDogdXNlcklkIH0pXG5cdFx0XHQuYW5kV2hlcmUoJ2l0ZW0ua2V5ID0gOmtleScsIHsga2V5OiBrZXkgfSlcblx0XHRcdC5hbmRXaGVyZSgnaXRlbS5zY29wZSA9IDpzY29wZScsIHsgc2NvcGU6IHNjb3BlIH0pO1xuXG5cdFx0Y29uc3QgaXRlbSA9IGF3YWl0IHF1ZXJ5LmdldE9uZSgpO1xuXG5cdFx0cmV0dXJuIGl0ZW07XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldEFsbEl0ZW1zT2ZTY29wZSh1c2VySWQ6IE1pVXNlclsnaWQnXSwgZG9tYWluOiBzdHJpbmcgfCBudWxsLCBzY29wZTogc3RyaW5nW10pOiBQcm9taXNlPE1pUmVnaXN0cnlJdGVtW10+IHtcblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucmVnaXN0cnlJdGVtc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdpdGVtJyk7XG5cdFx0cXVlcnkud2hlcmUoZG9tYWluID09IG51bGwgPyAnaXRlbS5kb21haW4gSVMgTlVMTCcgOiAnaXRlbS5kb21haW4gPSA6ZG9tYWluJywgeyBkb21haW46IGRvbWFpbiB9KTtcblx0XHRxdWVyeS5hbmRXaGVyZSgnaXRlbS51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHVzZXJJZCB9KTtcblx0XHRxdWVyeS5hbmRXaGVyZSgnaXRlbS5zY29wZSA9IDpzY29wZScsIHsgc2NvcGU6IHNjb3BlIH0pO1xuXG5cdFx0Y29uc3QgaXRlbXMgPSBhd2FpdCBxdWVyeS5nZXRNYW55KCk7XG5cblx0XHRyZXR1cm4gaXRlbXM7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIGdldEFsbEtleXNPZlNjb3BlKHVzZXJJZDogTWlVc2VyWydpZCddLCBkb21haW46IHN0cmluZyB8IG51bGwsIHNjb3BlOiBzdHJpbmdbXSk6IFByb21pc2U8c3RyaW5nW10+IHtcblx0XHRjb25zdCBxdWVyeSA9IHRoaXMucmVnaXN0cnlJdGVtc1JlcG9zaXRvcnkuY3JlYXRlUXVlcnlCdWlsZGVyKCdpdGVtJyk7XG5cdFx0cXVlcnkuc2VsZWN0KCdpdGVtLmtleScpO1xuXHRcdHF1ZXJ5LndoZXJlKGRvbWFpbiA9PSBudWxsID8gJ2l0ZW0uZG9tYWluIElTIE5VTEwnIDogJ2l0ZW0uZG9tYWluID0gOmRvbWFpbicsIHsgZG9tYWluOiBkb21haW4gfSk7XG5cdFx0cXVlcnkuYW5kV2hlcmUoJ2l0ZW0udXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiB1c2VySWQgfSk7XG5cdFx0cXVlcnkuYW5kV2hlcmUoJ2l0ZW0uc2NvcGUgPSA6c2NvcGUnLCB7IHNjb3BlOiBzY29wZSB9KTtcblxuXHRcdGNvbnN0IGl0ZW1zID0gYXdhaXQgcXVlcnkuZ2V0TWFueSgpO1xuXG5cdFx0cmV0dXJuIGl0ZW1zLm1hcCh4ID0+IHgua2V5KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgZ2V0QWxsU2NvcGVBbmREb21haW5zKHVzZXJJZDogTWlVc2VyWydpZCddKTogUHJvbWlzZTx7IGRvbWFpbjogc3RyaW5nIHwgbnVsbDsgc2NvcGVzOiBzdHJpbmdbXVtdIH1bXT4ge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5yZWdpc3RyeUl0ZW1zUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2l0ZW0nKVxuXHRcdFx0LnNlbGVjdChbJ2l0ZW0uc2NvcGUnLCAnaXRlbS5kb21haW4nXSlcblx0XHRcdC53aGVyZSgnaXRlbS51c2VySWQgPSA6dXNlcklkJywgeyB1c2VySWQ6IHVzZXJJZCB9KTtcblxuXHRcdGNvbnN0IGl0ZW1zID0gYXdhaXQgcXVlcnkuZ2V0TWFueSgpO1xuXG5cdFx0Y29uc3QgcmVzID0gW10gYXMgeyBkb21haW46IHN0cmluZyB8IG51bGw7IHNjb3Blczogc3RyaW5nW11bXSB9W107XG5cblx0XHRmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlbXMpIHtcblx0XHRcdGNvbnN0IHRhcmdldCA9IHJlcy5maW5kKHggPT4geC5kb21haW4gPT09IGl0ZW0uZG9tYWluKTtcblx0XHRcdGlmICh0YXJnZXQpIHtcblx0XHRcdFx0aWYgKHRhcmdldC5zY29wZXMuc29tZShzY29wZSA9PiBzY29wZS5qb2luKCcuJykgPT09IGl0ZW0uc2NvcGUuam9pbignLicpKSkgY29udGludWU7XG5cdFx0XHRcdHRhcmdldC5zY29wZXMucHVzaChpdGVtLnNjb3BlKTtcblx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdHJlcy5wdXNoKHtcblx0XHRcdFx0XHRkb21haW46IGl0ZW0uZG9tYWluLFxuXHRcdFx0XHRcdHNjb3BlczogW2l0ZW0uc2NvcGVdLFxuXHRcdFx0XHR9KTtcblx0XHRcdH1cblx0XHR9XG5cblx0XHRyZXR1cm4gcmVzO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBhc3luYyByZW1vdmUodXNlcklkOiBNaVVzZXJbJ2lkJ10sIGRvbWFpbjogc3RyaW5nIHwgbnVsbCwgc2NvcGU6IHN0cmluZ1tdLCBrZXk6IHN0cmluZykge1xuXHRcdGNvbnN0IHF1ZXJ5ID0gdGhpcy5yZWdpc3RyeUl0ZW1zUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoKS5kZWxldGUoKTtcblx0XHRpZiAoZG9tYWluKSB7XG5cdFx0XHRxdWVyeS53aGVyZSgnZG9tYWluID0gOmRvbWFpbicsIHsgZG9tYWluOiBkb21haW4gfSk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHF1ZXJ5LndoZXJlKCdkb21haW4gSVMgTlVMTCcpO1xuXHRcdH1cblx0XHRxdWVyeS5hbmRXaGVyZSgndXNlcklkID0gOnVzZXJJZCcsIHsgdXNlcklkOiB1c2VySWQgfSk7XG5cdFx0cXVlcnkuYW5kV2hlcmUoJ2tleSA9IDprZXknLCB7IGtleToga2V5IH0pO1xuXHRcdHF1ZXJ5LmFuZFdoZXJlKCdzY29wZSA9IDpzY29wZScsIHsgc2NvcGU6IHNjb3BlIH0pO1xuXG5cdFx0YXdhaXQgcXVlcnkuZXhlY3V0ZSgpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkRJIiwiSWRTZXJ2aWNlIiwiR2xvYmFsRXZlbnRTZXJ2aWNlIiwiYmluZFRoaXMiLCJSZWdpc3RyeUFwaVNlcnZpY2UiLCJyZWdpc3RyeUl0ZW1zUmVwb3NpdG9yeSIsImlkU2VydmljZSIsImdsb2JhbEV2ZW50U2VydmljZSIsInNldCIsInVzZXJJZCIsImRvbWFpbiIsInNjb3BlIiwia2V5IiwidmFsdWUiLCJxdWVyeSIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwiYW5kV2hlcmUiLCJleGlzdGluZ0l0ZW0iLCJnZXRPbmUiLCJ1cGRhdGUiLCJpZCIsInVwZGF0ZWRBdCIsIkRhdGUiLCJpbnNlcnQiLCJnZW4iLCJwdWJsaXNoTWFpblN0cmVhbSIsImdldEl0ZW0iLCJpdGVtIiwiZ2V0QWxsSXRlbXNPZlNjb3BlIiwiaXRlbXMiLCJnZXRNYW55IiwiZ2V0QWxsS2V5c09mU2NvcGUiLCJzZWxlY3QiLCJtYXAiLCJ4IiwiZ2V0QWxsU2NvcGVBbmREb21haW5zIiwicmVzIiwidGFyZ2V0IiwiZmluZCIsInNjb3BlcyIsInNvbWUiLCJqb2luIiwicHVzaCIsInJlbW92ZSIsImRlbGV0ZSIsImV4ZWN1dGUiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFJckMsU0FBU0MsU0FBUyxRQUFRLGlCQUFzQjtBQUNoRCxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBK0I7QUFDbEUsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUczQyxPQUFPLE1BQU1DOzs7O0lBQ1osWUFDQyxBQUNRQyx1QkFBZ0QsRUFFeEQsQUFBUUMsU0FBb0IsRUFDNUIsQUFBUUMsa0JBQXNDLENBQzdDO2FBSk9GLDBCQUFBQTthQUVBQyxZQUFBQTthQUNBQyxxQkFBQUE7SUFFVDtJQUVBLE1BQ2FDLElBQUlDLE1BQW9CLEVBQUVDLE1BQXFCLEVBQUVDLEtBQWUsRUFBRUMsR0FBVyxFQUFFQyxLQUFVLEVBQUU7UUFDdkcsdUJBQXVCO1FBRXZCLE1BQU1DLFFBQVEsSUFBSSxDQUFDVCx1QkFBdUIsQ0FBQ1Usa0JBQWtCLENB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QixzQkFBc0IzQixNQUFvQixFQUE0RDtRQUNsSCxNQUFNSyxRQUFRLElBQUksQ0FBQ1QsdUJBQXVCLENBQUNVLGtCQUFrQixDQUFDLFFBQzVEa0IsTUFBTSxDQUFDO1lBQUM7WUFBYztTQUFjLEVBQ3BDakIsS0FBSyxDQUFDLHlCQUF5QjtZQUFFUCxRQUFRQTtRQUFPO1FBRWxELE1BQU1xQixRQUFRLE1BQU1oQixNQUFNaUIsT0FBTztRQUVqQyxNQUFNTSxNQUFNLEVBQUU7UUFFZCxLQUFLLE1BQU1ULFFBQVFFLE1BQU87WUFDekIsTUFBTVEsU0FBU0QsSUFBSUUsSUFBSSxDQUFDSixDQUFBQSxJQUFLQSxFQUFFekIsTUFBTSxLQUFLa0IsS0FBS2xCLE1BQU07WUFDckQsSUFBSTRCLFFBQVE7Z0JBQ1gsSUFBSUEsT0FBT0UsTUFBTSxDQUFDQyxJQUFJLENBQUM5QixDQUFBQSxRQUFTQSxNQUFNK0IsSUFBSSxDQUFDLFNBQVNkLEtBQUtqQixLQUFLLENBQUMrQixJQUFJLENBQUMsT0FBTztnQkFDM0VKLE9BQU9FLE1BQU0sQ0FBQ0csSUFBSSxDQUFDZixLQUFLakIsS0FBSztZQUM5QixPQUFPO2dCQUNOMEIsSUFBSU0sSUFBSSxDQUFDO29CQUNSakMsUUFBUWtCLEtBQUtsQixNQUFNO29CQUNuQjhCLFFBQVE7d0JBQUNaLEtBQUtqQixLQUFLO3FCQUFDO2dCQUNyQjtZQUNEO1FBQ0Q7UUFFQSxPQUFPMEI7SUFDUjtJQUVBLE1BQ2FPLE9BQU9uQyxNQUFvQixFQUFFQyxNQUFxQixFQUFFQyxLQUFlLEVBQUVDLEdBQVcsRUFBRTtRQUM5RixNQUFNRSxRQUFRLElBQUksQ0FBQ1QsdUJBQXVCLENBQUNVLGtCQUFrQixHQUFHOEIsTUFBTTtRQUN0RSxJQUFJbkMsUUFBUTtZQUNYSSxNQUFNRSxLQUFLLENBQUMsb0JBQW9CO2dCQUFFTixRQUFRQTtZQUFPO1FBQ2xELE9BQU87WUFDTkksTUFBTUUsS0FBSyxDQUFDO1FBQ2I7UUFDQUYsTUFBTUcsUUFBUSxDQUFDLG9CQUFvQjtZQUFFUixRQUFRQTtRQUFPO1FBQ3BESyxNQUFNRyxRQUFRLENBQUMsY0FBYztZQUFFTCxLQUFLQTtRQUFJO1FBQ3hDRSxNQUFNRyxRQUFRLENBQUMsa0JBQWtCO1lBQUVOLE9BQU9BO1FBQU07UUFFaEQsTUFBTUcsTUFBTWdDLE9BQU87SUFDcEI7QUFDRDs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7MkJBaklhekMifQ==