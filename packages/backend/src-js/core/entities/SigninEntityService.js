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
import { bindThis } from "../../decorators.js";
import { IdService } from "../IdService.js";
export class SigninEntityService {
    idService;
    constructor(idService){
        this.idService = idService;
    }
    async pack(src) {
        return {
            id: src.id,
            createdAt: this.idService.parse(src.id).date.toISOString(),
            ip: src.ip,
            headers: src.headers,
            success: src.success
        };
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiSignin === "undefined" ? Object : MiSignin
    ]),
    _ts_metadata("design:returntype", Promise)
], SigninEntityService.prototype, "pack", null);
SigninEntityService = _ts_decorate([
    Injectable(),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof IdService === "undefined" ? Object : IdService
    ])
], SigninEntityService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9jb3JlL2VudGl0aWVzL1NpZ25pbkVudGl0eVNlcnZpY2UudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgdHlwZSB7IH0gZnJvbSAnQC9tb2RlbHMvQmxvY2tpbmcuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVNpZ25pbiB9IGZyb20gJ0AvbW9kZWxzL1NpZ25pbi5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFNpZ25pbkVudGl0eVNlcnZpY2Uge1xuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcGFjayhcblx0XHRzcmM6IE1pU2lnbmluLFxuXHQpIHtcblx0XHRyZXR1cm4ge1xuXHRcdFx0aWQ6IHNyYy5pZCxcblx0XHRcdGNyZWF0ZWRBdDogdGhpcy5pZFNlcnZpY2UucGFyc2Uoc3JjLmlkKS5kYXRlLnRvSVNPU3RyaW5nKCksXG5cdFx0XHRpcDogc3JjLmlwLFxuXHRcdFx0aGVhZGVyczogc3JjLmhlYWRlcnMsXG5cdFx0XHRzdWNjZXNzOiBzcmMuc3VjY2Vzcyxcblx0XHR9O1xuXHR9XG59XG5cbiJdLCJuYW1lcyI6WyJJbmplY3RhYmxlIiwiYmluZFRoaXMiLCJJZFNlcnZpY2UiLCJTaWduaW5FbnRpdHlTZXJ2aWNlIiwiaWRTZXJ2aWNlIiwicGFjayIsInNyYyIsImlkIiwiY3JlYXRlZEF0IiwicGFyc2UiLCJkYXRlIiwidG9JU09TdHJpbmciLCJpcCIsImhlYWRlcnMiLCJzdWNjZXNzIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxVQUFVLFFBQVEsaUJBQWlCO0FBRzVDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsU0FBUyxRQUFRLGtCQUFzQjtBQUdoRCxPQUFPLE1BQU1DOztJQUNaLFlBQ0MsQUFBUUMsU0FBb0IsQ0FDM0I7YUFET0EsWUFBQUE7SUFFVDtJQUVBLE1BQ2FDLEtBQ1pDLEdBQWEsRUFDWjtRQUNELE9BQU87WUFDTkMsSUFBSUQsSUFBSUMsRUFBRTtZQUNWQyxXQUFXLElBQUksQ0FBQ0osU0FBUyxDQUFDSyxLQUFLLENBQUNILElBQUlDLEVBQUUsRUFBRUcsSUFBSSxDQUFDQyxXQUFXO1lBQ3hEQyxJQUFJTixJQUFJTSxFQUFFO1lBQ1ZDLFNBQVNQLElBQUlPLE9BQU87WUFDcEJDLFNBQVNSLElBQUlRLE9BQU87UUFDckI7SUFDRDtBQUNEIn0=