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
import { In, LessThan } from "typeorm";
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { IdService } from "../../core/IdService.js";
import { ReversiService } from "../../core/ReversiService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class CleanProcessorService {
    config;
    userIpsRepository;
    antennasRepository;
    roleAssignmentsRepository;
    queueLoggerService;
    reversiService;
    idService;
    logger;
    constructor(config, userIpsRepository, antennasRepository, roleAssignmentsRepository, queueLoggerService, reversiService, idService){
        this.config = config;
        this.userIpsRepository = userIpsRepository;
        this.antennasRepository = antennasRepository;
        this.roleAssignmentsRepository = roleAssignmentsRepository;
        this.queueLoggerService = queueLoggerService;
        this.reversiService = reversiService;
        this.idService = idService;
        this.logger = this.queueLoggerService.logger.createSubLogger('clean');
    }
    async process() {
        this.logger.info('Cleaning...');
        this.userIpsRepository.delete({
            createdAt: LessThan(new Date(Date.now() - 1000 * 60 * 60 * 24 * 90))
        });
        // 使われてないアンテナを停止
        if (this.config.deactivateAntennaThreshold > 0) {
            this.antennasRepository.update({
                lastUsedAt: LessThan(new Date(Date.now() - this.config.deactivateAntennaThreshold))
            }, {
                isActive: false
            });
        }
        const expiredRoleAssignments = await this.roleAssignmentsRepository.createQueryBuilder('assign').where('assign.expiresAt IS NOT NULL').andWhere('assign.expiresAt < :now', {
            now: new Date()
        }).getMany();
        if (expiredRoleAssignments.length > 0) {
            await this.roleAssignmentsRepository.delete({
                id: In(expiredRoleAssignments.map((x)=>x.id))
            });
        }
        this.reversiService.cleanOutdatedGames();
        this.logger.succ('Cleaned.');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CleanProcessorService.prototype, "process", null);
CleanProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_param(1, Inject(DI.userIpsRepository)),
    _ts_param(2, Inject(DI.antennasRepository)),
    _ts_param(3, Inject(DI.roleAssignmentsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof UserIpsRepository === "undefined" ? Object : UserIpsRepository,
        typeof AntennasRepository === "undefined" ? Object : AntennasRepository,
        typeof RoleAssignmentsRepository === "undefined" ? Object : RoleAssignmentsRepository,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService,
        typeof ReversiService === "undefined" ? Object : ReversiService,
        typeof IdService === "undefined" ? Object : IdService
    ])
], CleanProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0NsZWFuUHJvY2Vzc29yU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgSW4sIExlc3NUaGFuIH0gZnJvbSAndHlwZW9ybSc7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IEFudGVubmFzUmVwb3NpdG9yeSwgUm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeSwgVXNlcklwc1JlcG9zaXRvcnkgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB0eXBlIExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBJZFNlcnZpY2UgfSBmcm9tICdAL2NvcmUvSWRTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgUmV2ZXJzaVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUmV2ZXJzaVNlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB0eXBlICogYXMgQnVsbCBmcm9tICdidWxsbXEnO1xuXG5ASW5qZWN0YWJsZSgpXG5leHBvcnQgY2xhc3MgQ2xlYW5Qcm9jZXNzb3JTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0QEluamVjdChESS51c2VySXBzUmVwb3NpdG9yeSlcblx0XHRwcml2YXRlIHVzZXJJcHNSZXBvc2l0b3J5OiBVc2VySXBzUmVwb3NpdG9yeSxcblxuXHRcdEBJbmplY3QoREkuYW50ZW5uYXNSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgYW50ZW5uYXNSZXBvc2l0b3J5OiBBbnRlbm5hc1JlcG9zaXRvcnksXG5cblx0XHRASW5qZWN0KERJLnJvbGVBc3NpZ25tZW50c1JlcG9zaXRvcnkpXG5cdFx0cHJpdmF0ZSByb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5OiBSb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0XHRwcml2YXRlIHJldmVyc2lTZXJ2aWNlOiBSZXZlcnNpU2VydmljZSxcblx0XHRwcml2YXRlIGlkU2VydmljZTogSWRTZXJ2aWNlLFxuXHQpIHtcblx0XHR0aGlzLmxvZ2dlciA9IHRoaXMucXVldWVMb2dnZXJTZXJ2aWNlLmxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2NsZWFuJyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHByb2Nlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG5cdFx0dGhpcy5sb2dnZXIuaW5mbygnQ2xlYW5pbmcuLi4nKTtcblxuXHRcdHRoaXMudXNlcklwc1JlcG9zaXRvcnkuZGVsZXRlKHtcblx0XHRcdGNyZWF0ZWRBdDogTGVzc1RoYW4obmV3IERhdGUoRGF0ZS5ub3coKSAtICgxMDAwICogNjAgKiA2MCAqIDI0ICogOTApKSksXG5cdFx0fSk7XG5cblx0XHQvLyDkvb/jgo/jgozjgabjgarjgYTjgqLjg7Pjg4bjg4rjgpLlgZzmraJcblx0XHRpZiAodGhpcy5jb25maWcuZGVhY3RpdmF0ZUFudGVubmFUaHJlc2hvbGQgPiAwKSB7XG5cdFx0XHR0aGlzLmFudGVubmFzUmVwb3NpdG9yeS51cGRhdGUoe1xuXHRcdFx0XHRsYXN0VXNlZEF0OiBMZXNzVGhhbihuZXcgRGF0ZShEYXRlLm5vdygpIC0gdGhpcy5jb25maWcuZGVhY3RpdmF0ZUFudGVubmFUaHJlc2hvbGQpKSxcblx0XHRcdH0sIHtcblx0XHRcdFx0aXNBY3RpdmU6IGZhbHNlLFxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgZXhwaXJlZFJvbGVBc3NpZ25tZW50cyA9IGF3YWl0IHRoaXMucm9sZUFzc2lnbm1lbnRzUmVwb3NpdG9yeS5jcmVhdGVRdWVyeUJ1aWxkZXIoJ2Fzc2lnbicpXG5cdFx0XHQud2hlcmUoJ2Fzc2lnbi5leHBpcmVzQXQgSVMgTk9UIE5VTEwnKVxuXHRcdFx0LmFuZFdoZXJlKCdhc3NpZ24uZXhwaXJlc0F0IDwgOm5vdycsIHsgbm93OiBuZXcgRGF0ZSgpIH0pXG5cdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0aWYgKGV4cGlyZWRSb2xlQXNzaWdubWVudHMubGVuZ3RoID4gMCkge1xuXHRcdFx0YXdhaXQgdGhpcy5yb2xlQXNzaWdubWVudHNSZXBvc2l0b3J5LmRlbGV0ZSh7XG5cdFx0XHRcdGlkOiBJbihleHBpcmVkUm9sZUFzc2lnbm1lbnRzLm1hcCh4ID0+IHguaWQpKSxcblx0XHRcdH0pO1xuXHRcdH1cblxuXHRcdHRoaXMucmV2ZXJzaVNlcnZpY2UuY2xlYW5PdXRkYXRlZEdhbWVzKCk7XG5cblx0XHR0aGlzLmxvZ2dlci5zdWNjKCdDbGVhbmVkLicpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSW5qZWN0IiwiSW5qZWN0YWJsZSIsIkluIiwiTGVzc1RoYW4iLCJESSIsImJpbmRUaGlzIiwiSWRTZXJ2aWNlIiwiUmV2ZXJzaVNlcnZpY2UiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJDbGVhblByb2Nlc3NvclNlcnZpY2UiLCJsb2dnZXIiLCJjb25maWciLCJ1c2VySXBzUmVwb3NpdG9yeSIsImFudGVubmFzUmVwb3NpdG9yeSIsInJvbGVBc3NpZ25tZW50c1JlcG9zaXRvcnkiLCJxdWV1ZUxvZ2dlclNlcnZpY2UiLCJyZXZlcnNpU2VydmljZSIsImlkU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJpbmZvIiwiZGVsZXRlIiwiY3JlYXRlZEF0IiwiRGF0ZSIsIm5vdyIsImRlYWN0aXZhdGVBbnRlbm5hVGhyZXNob2xkIiwidXBkYXRlIiwibGFzdFVzZWRBdCIsImlzQWN0aXZlIiwiZXhwaXJlZFJvbGVBc3NpZ25tZW50cyIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwiYW5kV2hlcmUiLCJnZXRNYW55IiwibGVuZ3RoIiwiaWQiLCJtYXAiLCJ4IiwiY2xlYW5PdXRkYXRlZEdhbWVzIiwic3VjYyJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxNQUFNLEVBQUVDLFVBQVUsUUFBUSxpQkFBaUI7QUFDcEQsU0FBU0MsRUFBRSxFQUFFQyxRQUFRLFFBQVEsVUFBVTtBQUN2QyxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsU0FBUyxRQUFRLDBCQUFzQjtBQUVoRCxTQUFTQyxjQUFjLFFBQVEsK0JBQTJCO0FBQzFELFNBQVNDLGtCQUFrQixRQUFRLDJCQUEyQjtBQUk5RCxPQUFPLE1BQU1DOzs7Ozs7OztJQUNKQyxPQUFlO0lBRXZCLFlBQ0MsQUFDUUMsTUFBYyxFQUV0QixBQUNRQyxpQkFBb0MsRUFFNUMsQUFDUUMsa0JBQXNDLEVBRTlDLEFBQ1FDLHlCQUFvRCxFQUU1RCxBQUFRQyxrQkFBc0MsRUFDOUMsQUFBUUMsY0FBOEIsRUFDdEMsQUFBUUMsU0FBb0IsQ0FDM0I7YUFkT04sU0FBQUE7YUFHQUMsb0JBQUFBO2FBR0FDLHFCQUFBQTthQUdBQyw0QkFBQUE7YUFFQUMscUJBQUFBO2FBQ0FDLGlCQUFBQTthQUNBQyxZQUFBQTtRQUVSLElBQUksQ0FBQ1AsTUFBTSxHQUFHLElBQUksQ0FBQ0ssa0JBQWtCLENBQUNMLE1BQU0sQ0FBQ1EsZUFBZSxDQUFDO0lBQzlEO0lBRUEsTUFDYUMsVUFBeUI7UUFDckMsSUFBSSxDQUFDVCxNQUFNLENBQUNVLElBQUksQ0FBQztRQUVqQixJQUFJLENBQUNSLGlCQUFpQixDQUFDUyxNQUFNLENBQUM7WUFDN0JDLFdBQVduQixTQUFTLElBQUlvQixLQUFLQSxLQUFLQyxHQUFHLEtBQU0sT0FBTyxLQUFLLEtBQUssS0FBSztRQUNsRTtRQUVBLGdCQUFnQjtRQUNoQixJQUFJLElBQUksQ0FBQ2IsTUFBTSxDQUFDYywwQkFBMEIsR0FBRyxHQUFHO1lBQy9DLElBQUksQ0FBQ1osa0JBQWtCLENBQUNhLE1BQU0sQ0FBQztnQkFDOUJDLFlBQVl4QixTQUFTLElBQUlvQixLQUFLQSxLQUFLQyxHQUFHLEtBQUssSUFBSSxDQUFDYixNQUFNLENBQUNjLDBCQUEwQjtZQUNsRixHQUFHO2dCQUNGRyxVQUFVO1lBQ1g7UUFDRDtRQUVBLE1BQU1DLHlCQUF5QixNQUFNLElBQUksQ0FBQ2YseUJBQXlCLENBQUNnQixrQkFBa0IsQ0FBQyxVQUNyRkMsS0FBSyxDQUFDLGdDQUNOQyxRQUFRLENBQUMsMkJBQTJCO1lBQUVSLEtBQUssSUFBSUQ7UUFBTyxHQUN0RFUsT0FBTztRQUVULElBQUlKLHVCQUF1QkssTUFBTSxHQUFHLEdBQUc7WUFDdEMsTUFBTSxJQUFJLENBQUNwQix5QkFBeUIsQ0FBQ08sTUFBTSxDQUFDO2dCQUMzQ2MsSUFBSWpDLEdBQUcyQix1QkFBdUJPLEdBQUcsQ0FBQ0MsQ0FBQUEsSUFBS0EsRUFBRUYsRUFBRTtZQUM1QztRQUNEO1FBRUEsSUFBSSxDQUFDbkIsY0FBYyxDQUFDc0Isa0JBQWtCO1FBRXRDLElBQUksQ0FBQzVCLE1BQU0sQ0FBQzZCLElBQUksQ0FBQztJQUNsQjtBQUNEOzs7Ozs7Ozs7MkJBbkRhNUI7MkJBR0FDOzJCQUdBQzsyQkFHQUMifQ==