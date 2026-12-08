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
 */ import cluster from "node:cluster";
import chalk from "chalk";
import { default as convertColor } from "color-convert";
import { format as dateFormat } from "date-fns";
import { bindThis } from "./decorators.js";
import { envOption } from "./env.js";
// eslint-disable-next-line import/no-default-export
export default class Logger {
    context;
    parentLogger = null;
    constructor(context, color){
        this.context = {
            name: context,
            color: color
        };
    }
    createSubLogger(context, color) {
        const logger = new Logger(context, color);
        logger.parentLogger = this;
        return logger;
    }
    log(level, message, data, important = false, subContexts = []) {
        if (envOption.quiet) return;
        if (this.parentLogger) {
            this.parentLogger.log(level, message, data, important, [
                this.context
            ].concat(subContexts));
            return;
        }
        const time = dateFormat(new Date(), 'HH:mm:ss');
        const worker = cluster.isPrimary ? '*' : cluster.worker.id;
        const l = level === 'error' ? important ? chalk.bgRed.white('ERR ') : chalk.red('ERR ') : level === 'warning' ? chalk.yellow('WARN') : level === 'success' ? important ? chalk.bgGreen.white('DONE') : chalk.green('DONE') : level === 'debug' ? chalk.gray('VERB') : level === 'info' ? chalk.blue('INFO') : null;
        const contexts = [
            this.context
        ].concat(subContexts).map((d)=>d.color ? chalk.rgb(...convertColor.keyword.rgb(d.color))(d.name) : chalk.white(d.name));
        const m = level === 'error' ? chalk.red(message) : level === 'warning' ? chalk.yellow(message) : level === 'success' ? chalk.green(message) : level === 'debug' ? chalk.gray(message) : level === 'info' ? message : null;
        let log = `${l} ${worker}\t[${contexts.join(' ')}]\t${m}`;
        if (envOption.withLogTime) log = chalk.gray(time) + ' ' + log;
        const args = [
            important ? chalk.bold(log) : log
        ];
        if (data != null) {
            args.push(data);
        }
        console.log(...args);
    }
    error(x, data, important = false) {
        if (x instanceof Error) {
            data = data ?? {};
            data.e = x;
            this.log('error', x.toString(), data, important);
        } else if (typeof x === 'object') {
            this.log('error', `${x.message ?? x.name ?? x}`, data, important);
        } else {
            this.log('error', `${x}`, data, important);
        }
    }
    warn(message, data, important = false) {
        this.log('warning', message, data, important);
    }
    succ(message, data, important = false) {
        this.log('success', message, data, important);
    }
    debug(message, data, important = false) {
        if (process.env.NODE_ENV !== 'production' || envOption.verbose) {
            this.log('debug', message, data, important);
        }
    }
    info(message, data, important = false) {
        this.log('info', message, data, important);
    }
}
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        typeof KEYWORD === "undefined" ? Object : KEYWORD
    ]),
    _ts_metadata("design:returntype", Object)
], Logger.prototype, "createSubLogger", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Level === "undefined" ? Object : Level,
        String,
        Object,
        void 0,
        Array
    ]),
    _ts_metadata("design:returntype", void 0)
], Logger.prototype, "log", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        Object,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", void 0)
], Logger.prototype, "error", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", void 0)
], Logger.prototype, "warn", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", void 0)
], Logger.prototype, "succ", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", void 0)
], Logger.prototype, "debug", null);
_ts_decorate([
    bindThis,
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        String,
        Object,
        void 0
    ]),
    _ts_metadata("design:returntype", void 0)
], Logger.prototype, "info", null);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uL3NyYy9sb2dnZXIudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBjbHVzdGVyIGZyb20gJ25vZGU6Y2x1c3Rlcic7XG5pbXBvcnQgY2hhbGsgZnJvbSAnY2hhbGsnO1xuaW1wb3J0IHsgZGVmYXVsdCBhcyBjb252ZXJ0Q29sb3IgfSBmcm9tICdjb2xvci1jb252ZXJ0JztcbmltcG9ydCB7IGZvcm1hdCBhcyBkYXRlRm9ybWF0IH0gZnJvbSAnZGF0ZS1mbnMnO1xuaW1wb3J0IHsgYmluZFRoaXMgfSBmcm9tICdAL2RlY29yYXRvcnMuanMnO1xuaW1wb3J0IHsgZW52T3B0aW9uIH0gZnJvbSAnLi9lbnYuanMnO1xuaW1wb3J0IHR5cGUgeyBLRVlXT1JEIH0gZnJvbSAnY29sb3ItY29udmVydC9jb252ZXJzaW9ucy5qcyc7XG5cbnR5cGUgQ29udGV4dCA9IHtcblx0bmFtZTogc3RyaW5nO1xuXHRjb2xvcj86IEtFWVdPUkQ7XG59O1xuXG50eXBlIExldmVsID0gJ2Vycm9yJyB8ICdzdWNjZXNzJyB8ICd3YXJuaW5nJyB8ICdkZWJ1ZycgfCAnaW5mbyc7XG5cbi8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBpbXBvcnQvbm8tZGVmYXVsdC1leHBvcnRcbmV4cG9ydCBkZWZhdWx0IGNsYXNzIExvZ2dlciB7XG5cdHByaXZhdGUgY29udGV4dDogQ29udGV4dDtcblx0cHJpdmF0ZSBwYXJlbnRMb2dnZXI6IExvZ2dlciB8IG51bGwgPSBudWxsO1xuXG5cdGNvbnN0cnVjdG9yKGNvbnRleHQ6IHN0cmluZywgY29sb3I/OiBLRVlXT1JEKSB7XG5cdFx0dGhpcy5jb250ZXh0ID0ge1xuXHRcdFx0bmFtZTogY29udGV4dCxcblx0XHRcdGNvbG9yOiBjb2xvcixcblx0XHR9O1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBjcmVhdGVTdWJMb2dnZXIoY29udGV4dDogc3RyaW5nLCBjb2xvcj86IEtFWVdPUkQpOiBMb2dnZXIge1xuXHRcdGNvbnN0IGxvZ2dlciA9IG5ldyBMb2dnZXIoY29udGV4dCwgY29sb3IpO1xuXHRcdGxvZ2dlci5wYXJlbnRMb2dnZXIgPSB0aGlzO1xuXHRcdHJldHVybiBsb2dnZXI7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHJpdmF0ZSBsb2cobGV2ZWw6IExldmVsLCBtZXNzYWdlOiBzdHJpbmcsIGRhdGE/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCwgaW1wb3J0YW50ID0gZmFsc2UsIHN1YkNvbnRleHRzOiBDb250ZXh0W10gPSBbXSk6IHZvaWQge1xuXHRcdGlmIChlbnZPcHRpb24ucXVpZXQpIHJldHVybjtcblxuXHRcdGlmICh0aGlzLnBhcmVudExvZ2dlcikge1xuXHRcdFx0dGhpcy5wYXJlbnRMb2dnZXIubG9nKGxldmVsLCBtZXNzYWdlLCBkYXRhLCBpbXBvcnRhbnQsIFt0aGlzLmNvbnRleHRdLmNvbmNhdChzdWJDb250ZXh0cykpO1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblxuXHRcdGNvbnN0IHRpbWUgPSBkYXRlRm9ybWF0KG5ldyBEYXRlKCksICdISDptbTpzcycpO1xuXHRcdGNvbnN0IHdvcmtlciA9IGNsdXN0ZXIuaXNQcmltYXJ5ID8gJyonIDogY2x1c3Rlci53b3JrZXIhLmlkO1xuXHRcdGNvbnN0IGwgPVxuXHRcdFx0bGV2ZWwgPT09ICdlcnJvcicgPyBpbXBvcnRhbnQgPyBjaGFsay5iZ1JlZC53aGl0ZSgnRVJSICcpIDogY2hhbGsucmVkKCdFUlIgJykgOlxuXHRcdFx0bGV2ZWwgPT09ICd3YXJuaW5nJyA/IGNoYWxrLnllbGxvdygnV0FSTicpIDpcblx0XHRcdGxldmVsID09PSAnc3VjY2VzcycgPyBpbXBvcnRhbnQgPyBjaGFsay5iZ0dyZWVuLndoaXRlKCdET05FJykgOiBjaGFsay5ncmVlbignRE9ORScpIDpcblx0XHRcdGxldmVsID09PSAnZGVidWcnID8gY2hhbGsuZ3JheSgnVkVSQicpIDpcblx0XHRcdGxldmVsID09PSAnaW5mbycgPyBjaGFsay5ibHVlKCdJTkZPJykgOlxuXHRcdFx0bnVsbDtcblx0XHRjb25zdCBjb250ZXh0cyA9IFt0aGlzLmNvbnRleHRdLmNvbmNhdChzdWJDb250ZXh0cykubWFwKGQgPT4gZC5jb2xvciA/IGNoYWxrLnJnYiguLi5jb252ZXJ0Q29sb3Iua2V5d29yZC5yZ2IoZC5jb2xvcikpKGQubmFtZSkgOiBjaGFsay53aGl0ZShkLm5hbWUpKTtcblx0XHRjb25zdCBtID1cblx0XHRcdGxldmVsID09PSAnZXJyb3InID8gY2hhbGsucmVkKG1lc3NhZ2UpIDpcblx0XHRcdGxldmVsID09PSAnd2FybmluZycgPyBjaGFsay55ZWxsb3cobWVzc2FnZSkgOlxuXHRcdFx0bGV2ZWwgPT09ICdzdWNjZXNzJyA/IGNoYWxrLmdyZWVuKG1lc3NhZ2UpIDpcblx0XHRcdGxldmVsID09PSAnZGVidWcnID8gY2hhbGsuZ3JheShtZXNzYWdlKSA6XG5cdFx0XHRsZXZlbCA9PT0gJ2luZm8nID8gbWVzc2FnZSA6XG5cdFx0XHRudWxsO1xuXG5cdFx0bGV0IGxvZyA9IGAke2x9ICR7d29ya2VyfVxcdFske2NvbnRleHRzLmpvaW4oJyAnKX1dXFx0JHttfWA7XG5cdFx0aWYgKGVudk9wdGlvbi53aXRoTG9nVGltZSkgbG9nID0gY2hhbGsuZ3JheSh0aW1lKSArICcgJyArIGxvZztcblxuXHRcdGNvbnN0IGFyZ3M6IHVua25vd25bXSA9IFtpbXBvcnRhbnQgPyBjaGFsay5ib2xkKGxvZykgOiBsb2ddO1xuXHRcdGlmIChkYXRhICE9IG51bGwpIHtcblx0XHRcdGFyZ3MucHVzaChkYXRhKTtcblx0XHR9XG5cdFx0Y29uc29sZS5sb2coLi4uYXJncyk7XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGVycm9yKHg6IHN0cmluZyB8IEVycm9yLCBkYXRhPzogUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwsIGltcG9ydGFudCA9IGZhbHNlKTogdm9pZCB7IC8vIOWun+ihjOOCkue2mee2muOBp+OBjeOBquOBhOeKtuazgeOBp+S9v+OBhlxuXHRcdGlmICh4IGluc3RhbmNlb2YgRXJyb3IpIHtcblx0XHRcdGRhdGEgPSBkYXRhID8/IHt9O1xuXHRcdFx0ZGF0YS5lID0geDtcblx0XHRcdHRoaXMubG9nKCdlcnJvcicsIHgudG9TdHJpbmcoKSwgZGF0YSwgaW1wb3J0YW50KTtcblx0XHR9IGVsc2UgaWYgKHR5cGVvZiB4ID09PSAnb2JqZWN0Jykge1xuXHRcdFx0dGhpcy5sb2coJ2Vycm9yJywgYCR7KHggYXMgYW55KS5tZXNzYWdlID8/ICh4IGFzIGFueSkubmFtZSA/PyB4fWAsIGRhdGEsIGltcG9ydGFudCk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHRoaXMubG9nKCdlcnJvcicsIGAke3h9YCwgZGF0YSwgaW1wb3J0YW50KTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIHdhcm4obWVzc2FnZTogc3RyaW5nLCBkYXRhPzogUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwsIGltcG9ydGFudCA9IGZhbHNlKTogdm9pZCB7IC8vIOWun+ihjOOCkue2mee2muOBp+OBjeOCi+OBjOaUueWWhOOBmeOBueOBjeeKtuazgeOBp+S9v+OBhlxuXHRcdHRoaXMubG9nKCd3YXJuaW5nJywgbWVzc2FnZSwgZGF0YSwgaW1wb3J0YW50KTtcblx0fVxuXG5cdEBiaW5kVGhpc1xuXHRwdWJsaWMgc3VjYyhtZXNzYWdlOiBzdHJpbmcsIGRhdGE/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCwgaW1wb3J0YW50ID0gZmFsc2UpOiB2b2lkIHsgLy8g5L2V44GL44Gr5oiQ5Yqf44GX44Gf54q25rOB44Gn5L2/44GGXG5cdFx0dGhpcy5sb2coJ3N1Y2Nlc3MnLCBtZXNzYWdlLCBkYXRhLCBpbXBvcnRhbnQpO1xuXHR9XG5cblx0QGJpbmRUaGlzXG5cdHB1YmxpYyBkZWJ1ZyhtZXNzYWdlOiBzdHJpbmcsIGRhdGE/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCwgaW1wb3J0YW50ID0gZmFsc2UpOiB2b2lkIHsgLy8g44OH44OQ44OD44Kw55So44Gr5L2/44GGKOmWi+eZuuiAheOBq+W/heimgeOBoOOBjOWIqeeUqOiAheOBq+S4jeimgeOBquaDheWgsSlcblx0XHRpZiAocHJvY2Vzcy5lbnYuTk9ERV9FTlYgIT09ICdwcm9kdWN0aW9uJyB8fCBlbnZPcHRpb24udmVyYm9zZSkge1xuXHRcdFx0dGhpcy5sb2coJ2RlYnVnJywgbWVzc2FnZSwgZGF0YSwgaW1wb3J0YW50KTtcblx0XHR9XG5cdH1cblxuXHRAYmluZFRoaXNcblx0cHVibGljIGluZm8obWVzc2FnZTogc3RyaW5nLCBkYXRhPzogUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwsIGltcG9ydGFudCA9IGZhbHNlKTogdm9pZCB7IC8vIOOBneOCjOS7peWkllxuXHRcdHRoaXMubG9nKCdpbmZvJywgbWVzc2FnZSwgZGF0YSwgaW1wb3J0YW50KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImNsdXN0ZXIiLCJjaGFsayIsImRlZmF1bHQiLCJjb252ZXJ0Q29sb3IiLCJmb3JtYXQiLCJkYXRlRm9ybWF0IiwiYmluZFRoaXMiLCJlbnZPcHRpb24iLCJMb2dnZXIiLCJjb250ZXh0IiwicGFyZW50TG9nZ2VyIiwiY29sb3IiLCJuYW1lIiwiY3JlYXRlU3ViTG9nZ2VyIiwibG9nZ2VyIiwibG9nIiwibGV2ZWwiLCJtZXNzYWdlIiwiZGF0YSIsImltcG9ydGFudCIsInN1YkNvbnRleHRzIiwicXVpZXQiLCJjb25jYXQiLCJ0aW1lIiwiRGF0ZSIsIndvcmtlciIsImlzUHJpbWFyeSIsImlkIiwibCIsImJnUmVkIiwid2hpdGUiLCJyZWQiLCJ5ZWxsb3ciLCJiZ0dyZWVuIiwiZ3JlZW4iLCJncmF5IiwiYmx1ZSIsImNvbnRleHRzIiwibWFwIiwiZCIsInJnYiIsImtleXdvcmQiLCJtIiwiam9pbiIsIndpdGhMb2dUaW1lIiwiYXJncyIsImJvbGQiLCJwdXNoIiwiY29uc29sZSIsImVycm9yIiwieCIsIkVycm9yIiwiZSIsInRvU3RyaW5nIiwid2FybiIsInN1Y2MiLCJkZWJ1ZyIsInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsInZlcmJvc2UiLCJpbmZvIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7QUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxhQUFhLGVBQWU7QUFDbkMsT0FBT0MsV0FBVyxRQUFRO0FBQzFCLFNBQVNDLFdBQVdDLFlBQVksUUFBUSxnQkFBZ0I7QUFDeEQsU0FBU0MsVUFBVUMsVUFBVSxRQUFRLFdBQVc7QUFDaEQsU0FBU0MsUUFBUSxRQUFRLGtCQUFrQjtBQUMzQyxTQUFTQyxTQUFTLFFBQVEsV0FBVztBQVVyQyxvREFBb0Q7QUFDcEQsZUFBZSxNQUFNQztJQUNaQyxRQUFpQjtJQUNqQkMsZUFBOEIsS0FBSztJQUUzQyxZQUFZRCxPQUFlLEVBQUVFLEtBQWUsQ0FBRTtRQUM3QyxJQUFJLENBQUNGLE9BQU8sR0FBRztZQUNkRyxNQUFNSDtZQUNORSxPQUFPQTtRQUNSO0lBQ0Q7SUFHT0UsZ0JBQWdCSixPQUFlLEVBQUVFLEtBQWUsRUFBVTtRQUNoRSxNQUFNRyxTQUFTLElBQUlOLE9BQU9DLFNBQVNFO1FBQ25DRyxPQUFPSixZQUFZLEdBQUcsSUFBSTtRQUMxQixPQUFPSTtJQUNSO0lBR1FDLElBQUlDLEtBQVksRUFBRUMsT0FBZSxFQUFFQyxJQUFpQyxFQUFFQyxZQUFZLEtBQUssRUFBRUMsY0FBeUIsRUFBRSxFQUFRO1FBQ25JLElBQUliLFVBQVVjLEtBQUssRUFBRTtRQUVyQixJQUFJLElBQUksQ0FBQ1gsWUFBWSxFQUFFO1lBQ3RCLElBQUksQ0FBQ0EsWUFBWSxDQUFDSyxHQUFHLENBQUNDLE9BQU9DLFNBQVNDLE1BQU1DLFdBQVc7Z0JBQUMsSUFBSSxDQUFDVixPQUFPO2FBQUMsQ0FBQ2EsTUFBTSxDQUFDRjtZQUM3RTtRQUNEO1FBRUEsTUFBTUcsT0FBT2xCLFdBQVcsSUFBSW1CLFFBQVE7UUFDcEMsTUFBTUMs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