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
import * as osUtils from "os-utils";
import { bindThis } from "../decorators.js";
import { MiMeta } from "../models/_.js";
import { DI } from "../di-symbols.js";
const ev = new Xev();
const interval = 2000;
const roundCpu = (num)=>Math.round(num * 1000) / 1000;
const round = (num)=>Math.round(num * 10) / 10;
export class ServerStatsService {
    meta;
    intervalId = null;
    constructor(meta){
        this.meta = meta;
    }
    /**
	 * Report server stats regularly
	 */ async start() {
        if (!this.meta.enableServerMachineStats) return;
        const log = [];
        ev.on('requestServerStatsLog', (x)=>{
            ev.emit(`serverStatsLog:${x.id}`, log.slice(0, x.length));
        });
        const tick = async ()=>{
            const cpu = await cpuUsage();
            const memStats = await mem();
            const netStats = await net();
            const fsStats = await fs();
            const stats = {
                cpu: roundCpu(cpu),
                mem: {
                    used: round(memStats.total - memStats.available),
                    active: round(memStats.active)
                },
                net: {
                    rx: round(Math.max(0, netStats.rx_sec)),
                    tx: round(Math.max(0, netStats.tx_sec))
                },
                fs: {
                    r: round(Math.max(0, fsStats.rIO_sec ?? 0)),
                    w: round(Math.max(0, fsStats.wIO_sec ?? 0))
                }
            };
            ev.emit('serverStats', stats);
            log.unshift(stats);
            if (log.length > 200) log.pop();
        };
        tick();
        this.intervalId = setInterval(tick, interval);
    }
    dispose() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
        }
    }
    onApplicationShutdown(signal) {
        this.dispose();
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", Promise)
], ServerStatsService.prototype, "start", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", []),
    _ts_metadata("design:returntype", void 0)
], ServerStatsService.prototype, "dispose", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object
    ]),
    _ts_metadata("design:returntype", void 0)
], ServerStatsService.prototype, "onApplicationShutdown", null);
ServerStatsService = _ts_decorate([
    Injectable(),
    _ts_param(0, Inject(DI.meta)),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof MiMeta === "undefined" ? Object : MiMeta
    ])
], ServerStatsService);
// CPU STAT
function cpuUsage() {
    return new Promise((res, rej)=>{
        osUtils.cpuUsage((cpuUsage)=>{
            res(cpuUsage);
        });
    });
}
// MEMORY STAT
async function mem() {
    const si = await import("systeminformation");
    const data = await si.mem();
    return data;
}
// NETWORK STAT
async function net() {
    const si = await import("systeminformation");
    const iface = await si.networkInterfaceDefault();
    const data = await si.networkStats(iface);
    return data[0];
}
// FS STAT
async function fs() {
    const si = await import("systeminformation");
    return await si.disksIO().catch(()=>({
            rIO_sec: 0,
            wIO_sec: 0
        }));
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9kYWVtb25zL1NlcnZlclN0YXRzU2VydmljZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgSW5qZWN0LCBJbmplY3RhYmxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IFhldiBmcm9tICd4ZXYnO1xuaW1wb3J0ICogYXMgb3NVdGlscyBmcm9tICdvcy11dGlscyc7XG5pbXBvcnQgeyBiaW5kVGhpcyB9IGZyb20gJ0AvZGVjb3JhdG9ycy5qcyc7XG5pbXBvcnQgeyBNaU1ldGEgfSBmcm9tICdAL21vZGVscy9fLmpzJztcbmltcG9ydCB7IERJIH0gZnJvbSAnQC9kaS1zeW1ib2xzLmpzJztcbmltcG9ydCB0eXBlIHsgT25BcHBsaWNhdGlvblNodXRkb3duIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuXG5jb25zdCBldiA9IG5ldyBYZXYoKTtcblxuY29uc3QgaW50ZXJ2YWwgPSAyMDAwO1xuXG5jb25zdCByb3VuZENwdSA9IChudW06IG51bWJlcikgPT4gTWF0aC5yb3VuZChudW0gKiAxMDAwKSAvIDEwMDA7XG5jb25zdCByb3VuZCA9IChudW06IG51bWJlcikgPT4gTWF0aC5yb3VuZChudW0gKiAxMCkgLyAxMDtcblxuQEluamVjdGFibGUoKVxuZXhwb3J0IGNsYXNzIFNlcnZlclN0YXRzU2VydmljZSBpbXBsZW1lbnRzIE9uQXBwbGljYXRpb25TaHV0ZG93biB7XG5cdHByaXZhdGUgaW50ZXJ2YWxJZDogTm9kZUpTLlRpbWVvdXQgfCBudWxsID0gbnVsbDtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRASW5qZWN0KERJLm1ldGEpXG5cdFx0cHJpdmF0ZSBtZXRhOiBNaU1ldGEsXG5cdCkge1xuXHR9XG5cblx0LyoqXG5cdCAqIFJlcG9ydCBzZXJ2ZXIgc3RhdHMgcmVndWxhcmx5XG5cdCAqL1xuXHRAYmluZFRoaXNcblx0cHVibGljIGFzeW5jIHN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuXHRcdGlmICghdGhpcy5tZXRhLmVuYWJsZVNlcnZlck1hY2hpbmVTdGF0cykgcmV0dXJuO1xuXG5cdFx0Y29uc3QgbG9nID0gW10gYXMgYW55W107XG5cblx0XHRldi5vbigncmVxdWVzdFNlcnZlclN0YXRzTG9nJywgeCA9PiB7XG5cdFx0XHRldi5lbWl0KGBzZXJ2ZXJTdGF0c0xvZzoke3guaWR9YCwgbG9nLnNsaWNlKDAsIHgubGVuZ3RoKSk7XG5cdFx0fSk7XG5cblx0XHRjb25zdCB0aWNrID0gYXN5bmMgKCkgPT4ge1xuXHRcdFx0Y29uc3QgY3B1ID0gYXdhaXQgY3B1VXNhZ2UoKTtcblx0XHRcdGNvbnN0IG1lbVN0YXRzID0gYXdhaXQgbWVtKCk7XG5cdFx0XHRjb25zdCBuZXRTdGF0cyA9IGF3YWl0IG5ldCgpO1xuXHRcdFx0Y29uc3QgZnNTdGF0cyA9IGF3YWl0IGZzKCk7XG5cblx0XHRcdGNvbnN0IHN0YXRzID0ge1xuXHRcdFx0XHRjcHU6IHJvdW5kQ3B1KGNwdSksXG5cdFx0XHRcdG1lbToge1xuXHRcdFx0XHRcdHVzZWQ6IHJvdW5kKG1lbVN0YXRzLnRvdGFsIC0gbWVtU3RhdHMuYXZhaWxhYmxlKSxcblx0XHRcdFx0XHRhY3RpdmU6IHJvdW5kKG1lbVN0YXRzLmFjdGl2ZSksXG5cdFx0XHRcdH0sXG5cdFx0XHRcdG5ldDoge1xuXHRcdFx0XHRcdHJ4OiByb3VuZChNYXRoLm1heCgwLCBuZXRTdGF0cy5yeF9zZWMpKSxcblx0XHRcdFx0XHR0eDogcm91bmQoTWF0aC5tYXgoMCwgbmV0U3RhdHMudHhfc2VjKSksXG5cdFx0XHRcdH0sXG5cdFx0XHRcdGZzOiB7XG5cdFx0XHRcdFx0cjogcm91bmQoTWF0aC5tYXgoMCwgZnNTdGF0cy5ySU9fc2VjID8/IDApKSxcblx0XHRcdFx0XHR3OiByb3VuZChNYXRoLm1heCgwLCBmc1N0YXRzLndJT19zZWMgPz8gMCkpLFxuXHRcdFx0XHR9LFxuXHRcdFx0fTtcblx0XHRcdGV2LmVtaXQoJ3NlcnZlclN0YXRzJywgc3RhdHMpO1xuXHRcdFx0bG9nLnVuc2hpZnQoc3RhdHMpO1xuXHRcdFx0aWYgKGxvZy5sZW5ndGggPiAyMDApIGxvZy5wb3AoKTtcblx0XHR9O1xuXG5cdFx0dGljaygpO1xuXG5cdFx0dGhpcy5pbnRlcnZhbElkID0gc2V0SW50ZXJ2YWwodGljaywgaW50ZXJ2YWwpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuXHRcdGlmICh0aGlzLmludGVydmFsSWQpIHtcblx0XHRcdGNsZWFySW50ZXJ2YWwodGhpcy5pbnRlcnZhbElkKTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIG9uQXBwbGljYXRpb25TaHV0ZG93bihzaWduYWw/OiBzdHJpbmcgfCB1bmRlZmluZWQpOiB2b2lkIHtcblx0XHR0aGlzLmRpc3Bvc2UoKTtcblx0fVxufVxuXG4vLyBDUFUgU1RBVFxuZnVuY3Rpb24gY3B1VXNhZ2UoKTogUHJvbWlzZTxudW1iZXI+IHtcblx0cmV0dXJuIG5ldyBQcm9taXNlKChyZXMsIHJlaikgPT4ge1xuXHRcdG9zVXRpbHMuY3B1VXNhZ2UoKGNwdVVzYWdlKSA9PiB7XG5cdFx0XHRyZXMoY3B1VXNhZ2UpO1xuXHRcdH0pO1xuXHR9KTtcbn1cblxuLy8gTUVNT1JZIFNUQVRcbmFzeW5jIGZ1bmN0aW9uIG1lbSgpIHtcblx0Y29uc3Qgc2kgPSBhd2FpdCBpbXBvcnQoJ3N5c3RlbWluZm9ybWF0aW9uJyk7XG5cdGNvbnN0IGRhdGEgPSBhd2FpdCBzaS5tZW0oKTtcblx0cmV0dXJuIGRhdGE7XG59XG5cbi8vIE5FVFdPUksgU1RBVFxuYXN5bmMgZnVuY3Rpb24gbmV0KCkge1xuXHRjb25zdCBzaSA9IGF3YWl0IGltcG9ydCgnc3lzdGVtaW5mb3JtYXRpb24nKTtcblx0Y29uc3QgaWZhY2UgPSBhd2FpdCBzaS5uZXR3b3JrSW50ZXJmYWNlRGVmYXVsdCgpO1xuXHRjb25zdCBkYXRhID0gYXdhaXQgc2kubmV0d29ya1N0YXRzKGlmYWNlKTtcblx0cmV0dXJuIGRhdGFbMF07XG59XG5cbi8vIEZTIFNUQVRcbmFzeW5jIGZ1bmN0aW9uIGZzKCkge1xuXHRjb25zdCBzaSA9IGF3YWl0IGltcG9ydCgnc3lzdGVtaW5mb3JtYXRpb24nKTtcblx0cmV0dXJuIGF3YWl0IHNpLmRpc2tzSU8oKS5jYXRjaCgoKSA9PiAoeyBySU9fc2VjOiAwLCB3SU9fc2VjOiAwIH0pKTtcbn1cbiJdLCJuYW1lcyI6WyJJbmplY3QiLCJJbmplY3RhYmxlIiwiWGV2Iiwib3NVdGlscyIsImJpbmRUaGlzIiwiTWlNZXRhIiwiREkiLCJldiIsImludGVydmFsIiwicm91bmRDcHUiLCJudW0iLCJNYXRoIiwicm91bmQiLCJTZXJ2ZXJTdGF0c1NlcnZpY2UiLCJpbnRlcnZhbElkIiwibWV0YSIsInN0YXJ0IiwiZW5hYmxlU2VydmVyTWFjaGluZVN0YXRzIiwibG9nIiwib24iLCJ4IiwiZW1pdCIsImlkIiwic2xpY2UiLCJsZW5ndGgiLCJ0aWNrIiwiY3B1IiwiY3B1VXNhZ2UiLCJtZW1TdGF0cyIsIm1lbSIsIm5ldFN0YXRzIiwibmV0IiwiZnNTdGF0cyIsImZzIiwic3RhdHMiLCJ1c2VkIiwidG90YWwiLCJhdmFpbGFibGUiLCJhY3RpdmUiLCJyeCIsIm1heCIsInJ4X3NlYyIsInR4IiwidHhfc2VjIiwiciIsInJJT19zZWMiLCJ3Iiwid0lPX3NlYyIsInVuc2hpZnQiLCJwb3AiLCJzZXRJbnRlcnZhbCIsImRpc3Bvc2UiLCJjbGVhckludGVydmFsIiwib25BcHBsaWNhdGlvblNodXRkb3duIiwic2lnbmFsIiwiUHJvbWlzZSIsInJlcyIsInJlaiIsInNpIiwiZGF0YSIsImlmYWNlIiwibmV0d29ya0ludGVyZmFjZURlZmF1bHQiLCJuZXR3b3JrU3RhdHMiLCJkaXNrc0lPIiwiY2F0Y2giXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxFQUFFQyxVQUFVLFFBQVEsaUJBQWlCO0FBQ3BELE9BQU9DLFNBQVMsTUFBTTtBQUN0QixZQUFZQyxhQUFhLFdBQVc7QUFDcEMsU0FBU0MsUUFBUSxRQUFRLG1CQUFrQjtBQUMzQyxTQUFTQyxNQUFNLFFBQVEsaUJBQWdCO0FBQ3ZDLFNBQVNDLEVBQUUsUUFBUSxtQkFBa0I7QUFHckMsTUFBTUMsS0FBSyxJQUFJTDtBQUVmLE1BQU1NLFdBQVc7QUFFakIsTUFBTUMsV0FBVyxDQUFDQyxNQUFnQkMsS0FBS0MsS0FBSyxDQUFDRixNQUFNLFFBQVE7QUFDM0QsTUFBTUUsUUFBUSxDQUFDRixNQUFnQkMsS0FBS0MsS0FBSyxDQUFDRixNQUFNLE1BQU07QUFHdEQsT0FBTyxNQUFNRzs7SUFDSkMsYUFBb0MsS0FBSztJQUVqRCxZQUNDLEFBQ1FDLElBQVksQ0FDbkI7YUFET0EsT0FBQUE7SUFFVDtJQUVBOztFQUVDLEdBQ0QsTUFDYUMsUUFBdUI7UUFDbkMsSUFBSSxDQUFDLElBQUksQ0FBQ0QsSUFBSSxDQUFDRSx3QkFBd0IsRUFBRTtRQUV6QyxNQUFNQyxNQUFNLEVBQUU7UUFFZFgsR0FBR1ksRUFBRSxDQUFDLHlCQUF5QkMsQ0FBQUE7WUFDOUJiLEdBQUdjLElBQUksQ0FBQyxDQUFDLGVBQWUsRUFBRUQsRUFBRUUsRUFBRSxFQUFFLEVBQUVKLElBQUlLLEtBQUssQ0FBQyxHQUFHSCxFQUFFSSxNQUFNO1FBQ3hEO1FBRUEsTUFBTUMsT0FBTztZQUNaLE1BQU1DLE1BQU0sTUFBTUM7WUFDbEIsTUFBTUMsV0FBVyxNQUFNQztZQUN2QixNQUFNQyxXQUFXLE1BQU1DO1lBQ3ZCLE1BQU1DLFVBQVUsTUFBTUM7WUFFdEIsTUFBTUMsUUFBUTtnQkFDYlIsS0FBS2pCLFNBQVNpQjtnQkFDZEcsS0FBSztvQkFDSk0sTUFBTXZCLE1BQU1nQixTQUFTUSxLQUFLLEdBQUdSLFNBQVNTLFNBQVM7b0JBQy9DQyxRQUFRMUIsTUFBTWdCLFNBQVNVLE1BQU07Z0JBQzlCO2dCQUNBUCxLQUFLO29CQUNKUSxJQUFJM0IsTUFBTUQsS0FBSzZCLEdBQUcsQ0FBQyxHQUFHVixTQUFTVyxNQUFNO29CQUNyQ0MsSUFBSTlCLE1BQU1ELEtBQUs2QixHQUFHLENBQUMsR0FBR1YsU0FBU2EsTUFBTTtnQkFDdEM7Z0JBQ0FWLElBQUk7b0JBQ0hXLEdBQUdoQyxNQUFNRCxLQUFLNkIsR0FBRyxDQUFDLEdBQUdSLFFBQVFhLE9BQU8sSUFBSTtvQkFDeENDLEdBQUdsQyxNQUFNRCxLQUFLNkIsR0FBRyxDQUFDLEdBQUdSLFFBQVFlLE9BQU8sSUFBSTtnQkFDekM7WUFDRDtZQUNBeEMsR0FBR2MsSUFBSSxDQUFDLGVBQWVhO1lBQ3ZCaEIsSUFBSThCLE9BQU8sQ0FBQ2Q7WUFDWixJQUFJaEIsSUFBSU0sTUFBTSxHQUFHLEtBQUtOLElBQUkrQixHQUFHO1FBQzlCO1FBRUF4QjtRQUVBLElBQUksQ0FBQ1gsVUFBVSxHQUFHb0MsWUFBWXpCLE1BQU1qQjtJQUNyQztJQUdPMkMsVUFBZ0I7UUFDdEIsSUFBSSxJQUFJLENBQUNyQyxVQUFVLEVBQUU7WUFDcEJzQyxjQUFjLElBQUksQ0FBQ3RDLFVBQVU7UUFDOUI7SUFDRDtJQUdPdUMsc0JBQXNCQyxNQUEyQixFQUFRO1FBQy9ELElBQUksQ0FBQ0gsT0FBTztJQUNiO0FBQ0Q7Ozs7Ozs7Ozs7OzJDQVZtQjs7Ozs7Ozs7MkNBT3lDOzs7OzJCQXpEL0NwQzs7Ozs7O0FBOERiLFdBQVc7QUFDWCxTQUFTWTtJQUNSLE9BQU8sSUFBSTRCLFFBQVEsQ0FBQ0MsS0FBS0M7UUFDeEJ0RCxRQUFRd0IsUUFBUSxDQUFDLENBQUNBO1lBQ2pCNkIsSUFBSTdCO1FBQ0w7SUFDRDtBQUNEO0FBRUEsY0FBYztBQUNkLGVBQWVFO0lBQ2QsTUFBTTZCLEtBQUssTUFBTSxNQUFNLENBQUM7SUFDeEIsTUFBTUMsT0FBTyxNQUFNRCxHQUFHN0IsR0FBRztJQUN6QixPQUFPOEI7QUFDUjtBQUVBLGVBQWU7QUFDZixlQUFlNUI7SUFDZCxNQUFNMkIsS0FBSyxNQUFNLE1BQU0sQ0FBQztJQUN4QixNQUFNRSxRQUFRLE1BQU1GLEdBQUdHLHVCQUF1QjtJQUM5QyxNQUFNRixPQUFPLE1BQU1ELEdBQUdJLFlBQVksQ0FBQ0Y7SUFDbkMsT0FBT0QsSUFBSSxDQUFDLEVBQUU7QUFDZjtBQUVBLFVBQVU7QUFDVixlQUFlMUI7SUFDZCxNQUFNeUIsS0FBSyxNQUFNLE1BQU0sQ0FBQztJQUN4QixPQUFPLE1BQU1BLEdBQUdLLE9BQU8sR0FBR0MsS0FBSyxDQUFDLElBQU8sQ0FBQTtZQUFFbkIsU0FBUztZQUFHRSxTQUFTO1FBQUUsQ0FBQTtBQUNqRSJ9