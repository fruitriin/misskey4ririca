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
import Xev from "xev";
import * as Bull from "bullmq";
import { QueueService } from "../core/QueueService.js";
import { bindThis } from "../decorators.js";
import { DI } from "../di-symbols.js";
import { QUEUE, baseQueueOptions } from "../queue/const.js";
const ev = new Xev();
const interval = 10000;
export class QueueStatsService {
    config;
    queueService;
    intervalId;
    constructor(config, queueService){
        this.config = config;
        this.queueService = queueService;
    }
    /**
	 * Report queue stats regularly
	 */ start() {
        const log = [];
        ev.on('requestQueueStatsLog', (x)=>{
            ev.emit(`queueStatsLog:${x.id}`, log.slice(0, x.length ?? 50));
        });
        let activeDeliverJobs = 0;
        let activeInboxJobs = 0;
        const deliverQueueEvents = new Bull.QueueEvents(QUEUE.DELIVER, baseQueueOptions(this.config, QUEUE.DELIVER));
        const inboxQueueEvents = new Bull.QueueEvents(QUEUE.INBOX, baseQueueOptions(this.config, QUEUE.INBOX));
        deliverQueueEvents.on('active', ()=>{
            activeDeliverJobs++;
        });
        inboxQueueEvents.on('active', ()=>{
            activeInboxJobs++;
        });
        const tick = async ()=>{
            const deliverJobCounts = await this.queueService.deliverQueue.getJobCounts();
            const inboxJobCounts = await this.queueService.inboxQueue.getJobCounts();
            const stats = {
                deliver: {
                    activeSincePrevTick: activeDeliverJobs,
                    active: deliverJobCounts.active,
                    waiting: deliverJobCounts.waiting,
                    delayed: deliverJobCounts.delayed
                },
                inbox: {
                    activeSincePrevTick: activeInboxJobs,
                    active: inboxJobCounts.active,
                    waiting: inboxJobCounts.waiting,
                    delayed: inboxJobCounts.delayed
                }
            };
            ev.emit('queueStats', stats);
            log.unshift(stats);
            if (log.length > 200) log.pop();
            activeDeliverJobs = 0;
            activeInboxJobs = 0;
        };
        tick();
        this.intervalId = setInterval(tick, interval);
    }
    dispose() {
        clearInterval(this.intervalId);
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], QueueStatsService.prototype, "start", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], QueueStatsService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], QueueStatsService.prototype, "onApplicationShutdown", null);
QueueStatsService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.config)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Config === "undefined" ? Object : Config,
        typeof QueueService === "undefined" ? Object : QueueService
    ])
], QueueStatsService);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9kYWVtb25zL1F1ZXVlU3RhdHNTZXJ2aWNlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBJbmplY3QsIEluamVjdGFibGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgWGV2IGZyb20gJ3hldic7XG5pbXBvcnQgKiBhcyBCdWxsIGZyb20gJ2J1bGxtcSc7XG5pbXBvcnQgeyBRdWV1ZVNlcnZpY2UgfSBmcm9tICdAL2NvcmUvUXVldWVTZXJ2aWNlLmpzJztcbmltcG9ydCB7IGJpbmRUaGlzIH0gZnJvbSAnQC9kZWNvcmF0b3JzLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHsgUVVFVUUsIGJhc2VRdWV1ZU9wdGlvbnMgfSBmcm9tICdAL3F1ZXVlL2NvbnN0LmpzJztcbmltcG9ydCB0eXBlIHsgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuXG5jb25zdCBldiA9IG5ldyBYZXYoKTtcblxuY29uc3QgaW50ZXJ2YWwgPSAxMDAwMDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFF1ZXVlU3RhdHNTZXJ2aWNlIGltcGxlbWVudHMgT25BcHBsaWNhdGlvblNodXRkb3duIHtcblx0cHJpdmF0ZSBpbnRlcnZhbElkOiBOb2RlSlMuVGltZW91dDtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLmNvbmZpZylcblx0XHRwcml2YXRlIGNvbmZpZzogQ29uZmlnLFxuXG5cdFx0cHJpdmF0ZSBxdWV1ZVNlcnZpY2U6IFF1ZXVlU2VydmljZSxcblx0KSB7XG5cdH1cblxuXHQvKipcblx0ICogUmVwb3J0IHF1ZXVlIHN0YXRzIHJlZ3VsYXJseVxuXHQgKi9cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBzdGFydCgpOiB2b2lkIHtcblx0XHRjb25zdCBsb2cgPSBbXSBhcyBhbnlbXTtcblxuXHRcdGV2Lm9uKCdyZXF1ZXN0UXVldWVTdGF0c0xvZycsIHggPT4ge1xuXHRcdFx0ZXYuZW1pdChgcXVldWVTdGF0c0xvZzoke3guaWR9YCwgbG9nLnNsaWNlKDAsIHgubGVuZ3RoID8/IDUwKSk7XG5cdFx0fSk7XG5cblx0XHRsZXQgYWN0aXZlRGVsaXZlckpvYnMgPSAwO1xuXHRcdGxldCBhY3RpdmVJbmJveEpvYnMgPSAwO1xuXG5cdFx0Y29uc3QgZGVsaXZlclF1ZXVlRXZlbnRzID0gbmV3IEJ1bGwuUXVldWVFdmVudHMoUVVFVUUuREVMSVZFUiwgYmFzZVF1ZXVlT3B0aW9ucyh0aGlzLmNvbmZpZywgUVVFVUUuREVMSVZFUikpO1xuXHRcdGNvbnN0IGluYm94UXVldWVFdmVudHMgPSBuZXcgQnVsbC5RdWV1ZUV2ZW50cyhRVUVVRS5JTkJPWCwgYmFzZVF1ZXVlT3B0aW9ucyh0aGlzLmNvbmZpZywgUVVFVUUuSU5CT1gpKTtcblxuXHRcdGRlbGl2ZXJRdWV1ZUV2ZW50cy5vbignYWN0aXZlJywgKCkgPT4ge1xuXHRcdFx0YWN0aXZlRGVsaXZlckpvYnMrKztcblx0XHR9KTtcblxuXHRcdGluYm94UXVldWVFdmVudHMub24oJ2FjdGl2ZScsICgpID0+IHtcblx0XHRcdGFjdGl2ZUluYm94Sm9icysrO1xuXHRcdH0pO1xuXG5cdFx0Y29uc3QgdGljayA9IGFzeW5jICgpID0+IHtcblx0XHRcdGNvbnN0IGRlbGl2ZXJKb2JDb3VudHMgPSBhd2FpdCB0aGlzLnF1ZXVlU2VydmljZS5kZWxpdmVyUXVldWUuZ2V0Sm9iQ291bnRzKCk7XG5cdFx0XHRjb25zdCBpbmJveEpvYkNvdW50cyA9IGF3YWl0IHRoaXMucXVldWVTZXJ2aWNlLmluYm94UXVldWUuZ2V0Sm9iQ291bnRzKCk7XG5cblx0XHRcdGNvbnN0IHN0YXRzID0ge1xuXHRcdFx0XHRkZWxpdmVyOiB7XG5cdFx0XHRcdFx0YWN0aXZlU2luY2VQcmV2VGljazogYWN0aXZlRGVsaXZlckpvYnMsXG5cdFx0XHRcdFx0YWN0aXZlOiBkZWxpdmVySm9iQ291bnRzLmFjdGl2ZSxcblx0XHRcdFx0XHR3YWl0aW5nOiBkZWxpdmVySm9iQ291bnRzLndhaXRpbmcsXG5cdFx0XHRcdFx0ZGVsYXllZDogZGVsaXZlckpvYkNvdW50cy5kZWxheWVkLFxuXHRcdFx0XHR9LFxuXHRcdFx0XHRpbmJveDoge1xuXHRcdFx0XHRcdGFjdGl2ZVNpbmNlUHJldlRpY2s6IGFjdGl2ZUluYm94Sm9icyxcblx0XHRcdFx0XHRhY3RpdmU6IGluYm94Sm9iQ291bnRzLmFjdGl2ZSxcblx0XHRcdFx0XHR3YWl0aW5nOiBpbmJveEpvYkNvdW50cy53YWl0aW5nLFxuXHRcdFx0XHRcdGRlbGF5ZWQ6IGluYm94Sm9iQ291bnRzLmRlbGF5ZWQsXG5cdFx0XHRcdH0sXG5cdFx0XHR9O1xuXG5cdFx0XHRldi5lbWl0KCdxdWV1ZVN0YXRzJywgc3RhdHMpO1xuXG5cdFx0XHRsb2cudW5zaGlmdChzdGF0cyk7XG5cdFx0XHRpZiAobG9nLmxlbmd0aCA+IDIwMCkgbG9nLnBvcCgpO1xuXG5cdFx0XHRhY3RpdmVEZWxpdmVySm9icyA9IDA7XG5cdFx0XHRhY3RpdmVJbmJveEpvYnMgPSAwO1xuXHRcdH07XG5cblx0XHR0aWNrKCk7XG5cblx0XHR0aGlzLmludGVydmFsSWQgPSBzZXRJbnRlcnZhbCh0aWNrLCBpbnRlcnZhbCk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG5cdFx0Y2xlYXJJbnRlcnZhbCh0aGlzLmludGVydmFsSWQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBvbkFwcGxpY2F0aW9uU2h1dGRvd24oc2lnbmFsPzogc3RyaW5nIHwgdW5kZWZpbmVkKTogdm9pZCB7XG5cdFx0dGhpcy5kaXNwb3NlKCk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiWGV2IiwiQnVsbCIsIlF1ZXVlU2VydmljZSIsImJpbmRUaGlzIiwiREkiLCJRVUVVRSIsImJhc2VRdWV1ZU9wdGlvbnMiLCJldiIsImludGVydmFsIiwiUXVldWVTdGF0c1NlcnZpY2UiLCJpbnRlcnZhbElkIiwiY29uZmlnIiwicXVldWVTZXJ2aWNlIiwic3RhcnQiLCJsb2ciLCJvbiIsIngiLCJlbWl0IiwiaWQiLCJzbGljZSIsImxlbmd0aCIsImFjdGl2ZURlbGl2ZXJKb2JzIiwiYWN0aXZlSW5ib3hKb2JzIiwiZGVsaXZlclF1ZXVlRXZlbnRzIiwiUXVldWVFdmVudHMiLCJERUxJVkVSIiwiaW5ib3hRdWV1ZUV2ZW50cyIsIklOQk9YIiwidGljayIsImRlbGl2ZXJKb2JDb3VudHMiLCJkZWxpdmVyUXVldWUiLCJnZXRKb2JDb3VudHMiLCJpbmJveEpvYkNvdW50cyIsImluYm94UXVldWUiLCJzdGF0cyIsImRlbGl2ZXIiLCJhY3RpdmVTaW5jZVByZXZUaWNrIiwiYWN0aXZlIiwid2FpdGluZyIsImRlbGF5ZWQiLCJpbmJveCIsInVuc2hpZnQiLCJwb3AiLCJzZXRJbnRlcnZhbCIsImRpc3Bvc2UiLCJjbGVhckludGVydmFsIiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sRUFBRUMsVUFBVSxRQUFRLGlCQUFpQjtBQUNwRCxPQUFPQyxTQUFTLE1BQU07QUFDdEIsWUFBWUMsVUFBVSxTQUFTO0FBQy9CLFNBQVNDLFlBQVksUUFBUSwwQkFBeUI7QUFDdEQsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxFQUFFLFFBQVEsbUJBQWtCO0FBRXJDLFNBQVNDLEtBQUssRUFBRUMsZ0JBQWdCLFFBQVEsb0JBQW1CO0FBRzNELE1BQU1DLEtBQUssSUFBSVA7QUFFZixNQUFNUSxXQUFXO0FBR2pCLE9BQU8sTUFBTUM7OztJQUNKQyxXQUEyQjtJQUVuQyxZQUNDLEFBQ1FDLE1BQWMsRUFFdEIsQUFBUUMsWUFBMEIsQ0FDakM7YUFIT0QsU0FBQUE7YUFFQUMsZUFBQUE7SUFFVDtJQUVBOztFQUVDLEdBQ0QsQUFDT0MsUUFBYztRQUNwQixNQUFNQyxNQUFNLEVBQUU7UUFFZFAsR0FBR1EsRUFBRSxDQUFDLHdCQUF3QkMsQ0FBQUE7WUFDN0JULEdBQUdVLElBQUksQ0FBQyxDQUFDLGNBQWMsRUFBRUQsRUFBRUUsRUFBRSxFQUFFLEVBQUVKLElBQUlLLEtBQUssQ0FBQyxHQUFHSCxFQUFFSSxNQUFNLElBQUk7UUFDM0Q7UUFFQSxJQUFJQyxvQkFBb0I7UUFDeEIsSUFBSUMsa0JBQWtCO1FBRXRCLE1BQU1DLHFCQUFxQixJQUFJdEIsS0FBS3VCLFdBQVcsQ0FBQ25CLE1BQU1vQixPQUFPLEVBQUVuQixpQkFBaUIsSUFBSSxDQUFDSyxNQUFNLEVBQUVOLE1BQU1vQixPQUFPO1FBQzFHLE1BQU1DLG1CQUFtQixJQUFJekIsS0FBS3VCLFdBQVcsQ0FBQ25CLE1BQU1zQixLQUFLLEVBQUVyQixpQkFBaUIsSUFBSSxDQUFDSyxNQUFNLEVBQUVOLE1BQU1zQixLQUFLO1FBRXBHSixtQkFBbUJSLEVBQUUsQ0FBQyxVQUFVO1lBQy9CTTtRQUNEO1FBRUFLLGlCQUFpQlgsRUFBRSxDQUFDLFVBQVU7WUFDN0JPO1FBQ0Q7UUFFQSxNQUFNTSxPQUFPO1lBQ1osTUFBTUMsbUJBQW1CLE1BQU0sSUFBSSxDQUFDakIsWUFBWSxDQUFDa0IsWUFBWSxDQUFDQyxZQUFZO1lBQzFFLE1BQU1DLGlCQUFpQixNQUFNLElBQUksQ0FBQ3BCLFlBQVksQ0FBQ3FCLFVBQVUsQ0FBQ0YsWUFBWTtZQUV0RSxNQUFNRyxRQUFRO2dCQUNiQyxTQUFTO29CQUNSQyxxQkFBcUJmO29CQUNyQmdCLFFBQVFSLGlCQUFpQlEsTUFBTTtvQkFDL0JDLFNBQVNULGlCQUFpQlMsT0FBTztvQkFDakNDLFNBQVNWLGlCQUFpQlUsT0FBTztnQkFDbEM7Z0JBQ0FDLE9BQU87b0JBQ05KLHFCQUFxQmQ7b0JBQ3JCZSxRQUFRTCxlQUFlSyxNQUFNO29CQUM3QkMsU0FBU04sZUFBZU0sT0FBTztvQkFDL0JDLFNBQVNQLGVBQWVPLE9BQU87Z0JBQ2hDO1lBQ0Q7WUFFQWhDLEdBQUdVLElBQUksQ0FBQyxjQUFjaUI7WUFFdEJwQixJQUFJMkIsT0FBTyxDQUFDUDtZQUNaLElBQUlwQixJQUFJTSxNQUFNLEdBQUcsS0FBS04sSUFBSTRCLEdBQUc7WUFFN0JyQixvQkFBb0I7WUFDcEJDLGtCQUFrQjtRQUNuQjtRQUVBTTtRQUVBLElBQUksQ0FBQ2xCLFVBQVUsR0FBR2lDLFlBQVlmLE1BQU1wQjtJQUNyQztJQUdPb0MsVUFBZ0I7UUFDdEJDLGNBQWMsSUFBSSxDQUFDbkMsVUFBVTtJQUM5QjtJQUdPb0Msc0JBQXNCQyxNQUEyQixFQUFRO1FBQy9ELElBQUksQ0FBQ0gsT0FBTztJQUNiO0FBQ0Q7Ozs7OzJDQS9EaUI7Ozs7OzsyQ0F1REU7Ozs7Ozs7OzJDQUt5Qzs7OzsyQkF2RS9DakMifQ==