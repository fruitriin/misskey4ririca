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
import { DI } from "../../di-symbols.js";
import { bindThis } from "../../decorators.js";
import { UserMutingService } from "../../core/UserMutingService.js";
import { ChannelMutingService } from "../../core/ChannelMutingService.js";
import { QueueLoggerService } from "../QueueLoggerService.js";
export class CheckExpiredMutingsProcessorService {
    mutingsRepository;
    userMutingService;
    channelMutingService;
    queueLoggerService;
    logger;
    constructor(mutingsRepository, userMutingService, channelMutingService, queueLoggerService){
        this.mutingsRepository = mutingsRepository;
        this.userMutingService = userMutingService;
        this.channelMutingService = channelMutingService;
        this.queueLoggerService = queueLoggerService;
        this.logger = this.queueLoggerService.logger.createSubLogger('check-expired-mutings');
    }
    async process() {
        this.logger.info('Checking expired mutings...');
        const expired = await this.mutingsRepository.createQueryBuilder('muting').where('muting.expiresAt IS NOT NULL').andWhere('muting.expiresAt < :now', {
            now: new Date()
        }).innerJoinAndSelect('muting.mutee', 'mutee').getMany();
        if (expired.length > 0) {
            await this.userMutingService.unmute(expired);
        }
        await this.channelMutingService.eraseExpiredMutings();
        this.logger.succ('All expired mutings checked.');
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], CheckExpiredMutingsProcessorService.prototype, "process", null);
CheckExpiredMutingsProcessorService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.mutingsRepository)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MutingsRepository === "undefined" ? Object : MutingsRepository,
        typeof UserMutingService === "undefined" ? Object : UserMutingService,
        typeof ChannelMutingService === "undefined" ? Object : ChannelMutingService,
        typeof QueueLoggerService === "undefined" ? Object : QueueLoggerService
    ])
], CheckExpiredMutingsProcessorService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9xdWV1ZS9wcm9jZXNzb3JzL0NoZWNrRXhwaXJlZE11dGluZ3NQcm9jZXNzb3JTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBESSB9IGZyb20gJ0AvZGktc3ltYm9scy5qcyc7XG5pbXBvcnQgdHlwZSB7IE11dGluZ3NSZXBvc2l0b3J5IH0gZnJvbSAnQC9tb2RlbHMvXy5qcyc7XG5pbXBvcnQgdHlwZSBMb2dnZXIgZnJvbSAnQC9sb2dnZXIuanMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgVXNlck11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvVXNlck11dGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgQ2hhbm5lbE11dGluZ1NlcnZpY2UgfSBmcm9tICdAL2NvcmUvQ2hhbm5lbE11dGluZ1NlcnZpY2UuanMnO1xuaW1wb3J0IHsgUXVldWVMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnLi4vUXVldWVMb2dnZXJTZXJ2aWNlLmpzJztcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIENoZWNrRXhwaXJlZE11dGluZ3NQcm9jZXNzb3JTZXJ2aWNlIHtcblx0cHJpdmF0ZSBsb2dnZXI6IExvZ2dlcjtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm11dGluZ3NSZXBvc2l0b3J5KVxuXHRcdHByaXZhdGUgbXV0aW5nc1JlcG9zaXRvcnk6IE11dGluZ3NSZXBvc2l0b3J5LFxuXG5cdFx0cHJpdmF0ZSB1c2VyTXV0aW5nU2VydmljZTogVXNlck11dGluZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBjaGFubmVsTXV0aW5nU2VydmljZTogQ2hhbm5lbE11dGluZ1NlcnZpY2UsXG5cdFx0cHJpdmF0ZSBxdWV1ZUxvZ2dlclNlcnZpY2U6IFF1ZXVlTG9nZ2VyU2VydmljZSxcblx0KSB7XG5cdFx0dGhpcy5sb2dnZXIgPSB0aGlzLnF1ZXVlTG9nZ2VyU2VydmljZS5sb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdjaGVjay1leHBpcmVkLW11dGluZ3MnKTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgYXN5bmMgcHJvY2VzcygpOiBQcm9taXNlPHZvaWQ+IHtcblx0XHR0aGlzLmxvZ2dlci5pbmZvKCdDaGVja2luZyBleHBpcmVkIG11dGluZ3MuLi4nKTtcblxuXHRcdGNvbnN0IGV4cGlyZWQgPSBhd2FpdCB0aGlzLm11dGluZ3NSZXBvc2l0b3J5LmNyZWF0ZVF1ZXJ5QnVpbGRlcignbXV0aW5nJylcblx0XHRcdC53aGVyZSgnbXV0aW5nLmV4cGlyZXNBdCBJUyBOT1QgTlVMTCcpXG5cdFx0XHQuYW5kV2hlcmUoJ211dGluZy5leHBpcmVzQXQgPCA6bm93JywgeyBub3c6IG5ldyBEYXRlKCkgfSlcblx0XHRcdC5pbm5lckpvaW5BbmRTZWxlY3QoJ211dGluZy5tdXRlZScsICdtdXRlZScpXG5cdFx0XHQuZ2V0TWFueSgpO1xuXG5cdFx0aWYgKGV4cGlyZWQubGVuZ3RoID4gMCkge1xuXHRcdFx0YXdhaXQgdGhpcy51c2VyTXV0aW5nU2VydmljZS51bm11dGUoZXhwaXJlZCk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgdGhpcy5jaGFubmVsTXV0aW5nU2VydmljZS5lcmFzZUV4cGlyZWRNdXRpbmdzKCk7XG5cblx0XHR0aGlzLmxvZ2dlci5zdWNjKCdBbGwgZXhwaXJlZCBtdXRpbmdzIGNoZWNrZWQuJyk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiREkiLCJiaW5kVGhpcyIsIlVzZXJNdXRpbmdTZXJ2aWNlIiwiQ2hhbm5lbE11dGluZ1NlcnZpY2UiLCJRdWV1ZUxvZ2dlclNlcnZpY2UiLCJDaGVja0V4cGlyZWRNdXRpbmdzUHJvY2Vzc29yU2VydmljZSIsImxvZ2dlciIsIm11dGluZ3NSZXBvc2l0b3J5IiwidXNlck11dGluZ1NlcnZpY2UiLCJjaGFubmVsTXV0aW5nU2VydmljZSIsInF1ZXVlTG9nZ2VyU2VydmljZSIsImNyZWF0ZVN1YkxvZ2dlciIsInByb2Nlc3MiLCJpbmZvIiwiZXhwaXJlZCIsImNyZWF0ZVF1ZXJ5QnVpbGRlciIsIndoZXJlIiwiYW5kV2hlcmUiLCJub3ciLCJEYXRlIiwiaW5uZXJKb2luQW5kU2VsZWN0IiwiZ2V0TWFueSIsImxlbmd0aCIsInVubXV0ZSIsImVyYXNlRXhwaXJlZE11dGluZ3MiLCJzdWNjIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxTQUFTQyxFQUFFLFFBQVEsc0JBQWtCO0FBR3JDLFNBQVNDLFFBQVEsUUFBUSxzQkFBa0I7QUFDM0MsU0FBU0MsaUJBQWlCLFFBQVEsa0NBQThCO0FBQ2hFLFNBQVNDLG9CQUFvQixRQUFRLHFDQUFpQztBQUN0RSxTQUFTQyxrQkFBa0IsUUFBUSwyQkFBMkI7QUFHOUQsT0FBTyxNQUFNQzs7Ozs7SUFDSkMsT0FBZTtJQUV2QixZQUNDLEFBQ1FDLGlCQUFvQyxFQUU1QyxBQUFRQyxpQkFBb0MsRUFDNUMsQUFBUUMsb0JBQTBDLEVBQ2xELEFBQVFDLGtCQUFzQyxDQUM3QzthQUxPSCxvQkFBQUE7YUFFQUMsb0JBQUFBO2FBQ0FDLHVCQUFBQTthQUNBQyxxQkFBQUE7UUFFUixJQUFJLENBQUNKLE1BQU0sR0FBRyxJQUFJLENBQUNJLGtCQUFrQixDQUFDSixNQUFNLENBQUNLLGVBQWUsQ0FBQztJQUM5RDtJQUVBLE1BQ2FDLFVBQXlCO1FBQ3JDLElBQUksQ0FBQ04sTUFBTSxDQUFDTyxJQUFJLENBQUM7UUFFakIsTUFBTUMsVUFBVSxNQUFNLElBQUksQ0FBQ1AsaUJBQWlCLENBQUNRLGtCQUFrQixDQUFDLFVBQzlEQyxLQUFLLENBQUMsZ0NBQ05DLFFBQVEsQ0FBQywyQkFBMkI7WUFBRUMsS0FBSyxJQUFJQztRQUFPLEdBQ3REQyxrQkFBa0IsQ0FBQyxnQkFBZ0IsU0FDbkNDLE9BQU87UUFFVCxJQUFJUCxRQUFRUSxNQUFNLEdBQUcsR0FBRztZQUN2QixNQUFNLElBQUksQ0FBQ2QsaUJBQWlCLENBQUNlLE1BQU0sQ0FBQ1Q7UUFDckM7UUFFQSxNQUFNLElBQUksQ0FBQ0wsb0JBQW9CLENBQUNlLG1CQUFtQjtRQUVuRCxJQUFJLENBQUNsQixNQUFNLENBQUNtQixJQUFJLENBQUM7SUFDbEI7QUFDRDs7Ozs7Ozs7OzJCQTVCYWxCIn0=