/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /**
 * Misskey Entry Point!
 */ import cluster from "node:cluster";
import { EventEmitter } from "node:events";
import chalk from "chalk";
import Xev from "xev";
import Logger from "../logger.js";
import { envOption } from "../env.js";
import { masterMain } from "./master.js";
import { workerMain } from "./worker.js";
import { readyRef } from "./ready.js";
import "reflect-metadata";
process.title = `Misskey (${cluster.isPrimary ? 'master' : 'worker'})`;
Error.stackTraceLimit = Infinity;
EventEmitter.defaultMaxListeners = 128;
const logger = new Logger('core', 'cyan');
const clusterLogger = logger.createSubLogger('cluster', 'orange');
const ev = new Xev();
//#region Events
// Listen new workers
cluster.on('fork', (worker)=>{
    clusterLogger.debug(`Process forked: [${worker.id}]`);
});
// Listen online workers
cluster.on('online', (worker)=>{
    clusterLogger.debug(`Process is now online: [${worker.id}]`);
});
// Listen for dying workers
cluster.on('exit', (worker)=>{
    // Replace the dead worker,
    // we're not sentimental
    clusterLogger.error(chalk.red(`[${worker.id}] died :(`));
    cluster.fork();
});
// Display detail of unhandled promise rejection
if (!envOption.quiet) {
    process.on('unhandledRejection', console.dir);
}
// Display detail of uncaught exception
process.on('uncaughtException', (err)=>{
    try {
        logger.error(err);
        console.trace(err);
    } catch  {}
});
// Dying away...
process.on('exit', (code)=>{
    logger.info(`The process is going to exit with code ${code}`);
});
//#endregion
if (!envOption.disableClustering) {
    if (cluster.isPrimary) {
        logger.info(`Start main process... pid: ${process.pid}`);
        await masterMain();
        ev.mount();
    } else if (cluster.isWorker) {
        logger.info(`Start worker process... pid: ${process.pid}`);
        await workerMain();
    } else {
        throw new Error('Unknown process type');
    }
} else {
    // 非clusterの場合はMasterのみが起動するため、Workerの処理は行わない(cluster.isWorker === trueの状態でこのブロックに来ることはない)
    logger.info(`Start main process... pid: ${process.pid}`);
    await masterMain();
    ev.mount();
}
process.on('message', (msg)=>{
    if (msg === 'gc') {
        if (global.gc != null) {
            logger.info('Manual GC triggered');
            global.gc();
            if (process.send != null) process.send('gc ok');
        } else {
            logger.warn('Manual GC requested but gc is not available. Start the process with --expose-gc to enable this feature.');
        }
    }
});
readyRef.value = true;
// ユニットテスト時にMisskeyが子プロセスで起動された時のため
// それ以外のときは process.send は使えないので弾く
if (process.send) {
    process.send('ok');
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9ib290L2VudHJ5LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG4vKipcbiAqIE1pc3NrZXkgRW50cnkgUG9pbnQhXG4gKi9cblxuaW1wb3J0IGNsdXN0ZXIgZnJvbSAnbm9kZTpjbHVzdGVyJztcbmltcG9ydCB7IEV2ZW50RW1pdHRlciB9IGZyb20gJ25vZGU6ZXZlbnRzJztcbmltcG9ydCBjaGFsayBmcm9tICdjaGFsayc7XG5pbXBvcnQgWGV2IGZyb20gJ3hldic7XG5pbXBvcnQgTG9nZ2VyIGZyb20gJ0AvbG9nZ2VyLmpzJztcbmltcG9ydCB7IGVudk9wdGlvbiB9IGZyb20gJy4uL2Vudi5qcyc7XG5pbXBvcnQgeyBtYXN0ZXJNYWluIH0gZnJvbSAnLi9tYXN0ZXIuanMnO1xuaW1wb3J0IHsgd29ya2VyTWFpbiB9IGZyb20gJy4vd29ya2VyLmpzJztcbmltcG9ydCB7IHJlYWR5UmVmIH0gZnJvbSAnLi9yZWFkeS5qcyc7XG5cbmltcG9ydCAncmVmbGVjdC1tZXRhZGF0YSc7XG5cbnByb2Nlc3MudGl0bGUgPSBgTWlzc2tleSAoJHtjbHVzdGVyLmlzUHJpbWFyeSA/ICdtYXN0ZXInIDogJ3dvcmtlcid9KWA7XG5cbkVycm9yLnN0YWNrVHJhY2VMaW1pdCA9IEluZmluaXR5O1xuRXZlbnRFbWl0dGVyLmRlZmF1bHRNYXhMaXN0ZW5lcnMgPSAxMjg7XG5cbmNvbnN0IGxvZ2dlciA9IG5ldyBMb2dnZXIoJ2NvcmUnLCAnY3lhbicpO1xuY29uc3QgY2x1c3RlckxvZ2dlciA9IGxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2NsdXN0ZXInLCAnb3JhbmdlJyk7XG5jb25zdCBldiA9IG5ldyBYZXYoKTtcblxuLy8jcmVnaW9uIEV2ZW50c1xuXG4vLyBMaXN0ZW4gbmV3IHdvcmtlcnNcbmNsdXN0ZXIub24oJ2ZvcmsnLCB3b3JrZXIgPT4ge1xuXHRjbHVzdGVyTG9nZ2VyLmRlYnVnKGBQcm9jZXNzIGZvcmtlZDogWyR7d29ya2VyLmlkfV1gKTtcbn0pO1xuXG4vLyBMaXN0ZW4gb25saW5lIHdvcmtlcnNcbmNsdXN0ZXIub24oJ29ubGluZScsIHdvcmtlciA9PiB7XG5cdGNsdXN0ZXJMb2dnZXIuZGVidWcoYFByb2Nlc3MgaXMgbm93IG9ubGluZTogWyR7d29ya2VyLmlkfV1gKTtcbn0pO1xuXG4vLyBMaXN0ZW4gZm9yIGR5aW5nIHdvcmtlcnNcbmNsdXN0ZXIub24oJ2V4aXQnLCB3b3JrZXIgPT4ge1xuXHQvLyBSZXBsYWNlIHRoZSBkZWFkIHdvcmtlcixcblx0Ly8gd2UncmUgbm90IHNlbnRpbWVudGFsXG5cdGNsdXN0ZXJMb2dnZXIuZXJyb3IoY2hhbGsucmVkKGBbJHt3b3JrZXIuaWR9XSBkaWVkIDooYCkpO1xuXHRjbHVzdGVyLmZvcmsoKTtcbn0pO1xuXG4vLyBEaXNwbGF5IGRldGFpbCBvZiB1bmhhbmRsZWQgcHJvbWlzZSByZWplY3Rpb25cbmlmICghZW52T3B0aW9uLnF1aWV0KSB7XG5cdHByb2Nlc3Mub24oJ3VuaGFuZGxlZFJlamVjdGlvbicsIGNvbnNvbGUuZGlyKTtcbn1cblxuLy8gRGlzcGxheSBkZXRhaWwgb2YgdW5jYXVnaHQgZXhjZXB0aW9uXG5wcm9jZXNzLm9uKCd1bmNhdWdodEV4Y2VwdGlvbicsIGVyciA9PiB7XG5cdHRyeSB7XG5cdFx0bG9nZ2VyLmVycm9yKGVycik7XG5cdFx0Y29uc29sZS50cmFjZShlcnIpO1xuXHR9IGNhdGNoIHsgfVxufSk7XG5cbi8vIER5aW5nIGF3YXkuLi5cbnByb2Nlc3Mub24oJ2V4aXQnLCBjb2RlID0+IHtcblx0bG9nZ2VyLmluZm8oYFRoZSBwcm9jZXNzIGlzIGdvaW5nIHRvIGV4aXQgd2l0aCBjb2RlICR7Y29kZX1gKTtcbn0pO1xuXG4vLyNlbmRyZWdpb25cblxuaWYgKCFlbnZPcHRpb24uZGlzYWJsZUNsdXN0ZXJpbmcpIHtcblx0aWYgKGNsdXN0ZXIuaXNQcmltYXJ5KSB7XG5cdFx0bG9nZ2VyLmluZm8oYFN0YXJ0IG1haW4gcHJvY2Vzcy4uLiBwaWQ6ICR7cHJvY2Vzcy5waWR9YCk7XG5cdFx0YXdhaXQgbWFzdGVyTWFpbigpO1xuXHRcdGV2Lm1vdW50KCk7XG5cdH0gZWxzZSBpZiAoY2x1c3Rlci5pc1dvcmtlcikge1xuXHRcdGxvZ2dlci5pbmZvKGBTdGFydCB3b3JrZXIgcHJvY2Vzcy4uLiBwaWQ6ICR7cHJvY2Vzcy5waWR9YCk7XG5cdFx0YXdhaXQgd29ya2VyTWFpbigpO1xuXHR9IGVsc2Uge1xuXHRcdHRocm93IG5ldyBFcnJvcignVW5rbm93biBwcm9jZXNzIHR5cGUnKTtcblx0fVxufSBlbHNlIHtcblx0Ly8g6Z2eY2x1c3RlcuOBruWgtOWQiOOBr01hc3RlcuOBruOBv+OBjOi1t+WLleOBmeOCi+OBn+OCgeOAgVdvcmtlcuOBruWHpueQhuOBr+ihjOOCj+OBquOBhChjbHVzdGVyLmlzV29ya2VyID09PSB0cnVl44Gu54q25oWL44Gn44GT44Gu44OW44Ot44OD44Kv44Gr5p2l44KL44GT44Go44Gv44Gq44GEKVxuXHRsb2dnZXIuaW5mbyhgU3RhcnQgbWFpbiBwcm9jZXNzLi4uIHBpZDogJHtwcm9jZXNzLnBpZH1gKTtcblx0YXdhaXQgbWFzdGVyTWFpbigpO1xuXHRldi5tb3VudCgpO1xufVxuXG5wcm9jZXNzLm9uKCdtZXNzYWdlJywgbXNnID0+IHtcblx0aWYgKG1zZyA9PT0gJ2djJykge1xuXHRcdGlmIChnbG9iYWwuZ2MgIT0gbnVsbCkge1xuXHRcdFx0bG9nZ2VyLmluZm8oJ01hbnVhbCBHQyB0cmlnZ2VyZWQnKTtcblx0XHRcdGdsb2JhbC5nYygpO1xuXHRcdFx0aWYgKHByb2Nlc3Muc2VuZCAhPSBudWxsKSBwcm9jZXNzLnNlbmQoJ2djIG9rJyk7XG5cdFx0fSBlbHNlIHtcblx0XHRcdGxvZ2dlci53YXJuKCdNYW51YWwgR0MgcmVxdWVzdGVkIGJ1dCBnYyBpcyBub3QgYXZhaWxhYmxlLiBTdGFydCB0aGUgcHJvY2VzcyB3aXRoIC0tZXhwb3NlLWdjIHRvIGVuYWJsZSB0aGlzIGZlYXR1cmUuJyk7XG5cdFx0fVxuXHR9XG59KTtcblxucmVhZHlSZWYudmFsdWUgPSB0cnVlO1xuXG4vLyDjg6bjg4vjg4Pjg4jjg4bjgrnjg4jmmYLjgatNaXNza2V544GM5a2Q44OX44Ot44K744K544Gn6LW35YuV44GV44KM44Gf5pmC44Gu44Gf44KBXG4vLyDjgZ3jgozku6XlpJbjga7jgajjgY3jga8gcHJvY2Vzcy5zZW5kIOOBr+S9v+OBiOOBquOBhOOBruOBp+W8vuOBj1xuaWYgKHByb2Nlc3Muc2VuZCkge1xuXHRwcm9jZXNzLnNlbmQoJ29rJyk7XG59XG4iXSwibmFtZXMiOlsiY2x1c3RlciIsIkV2ZW50RW1pdHRlciIsImNoYWxrIiwiWGV2IiwiTG9nZ2VyIiwiZW52T3B0aW9uIiwibWFzdGVyTWFpbiIsIndvcmtlck1haW4iLCJyZWFkeVJlZiIsInByb2Nlc3MiLCJ0aXRsZSIsImlzUHJpbWFyeSIsIkVycm9yIiwic3RhY2tUcmFjZUxpbWl0IiwiSW5maW5pdHkiLCJkZWZhdWx0TWF4TGlzdGVuZXJzIiwibG9nZ2VyIiwiY2x1c3RlckxvZ2dlciIsImNyZWF0ZVN1YkxvZ2dlciIsImV2Iiwib24iLCJ3b3JrZXIiLCJkZWJ1ZyIsImlkIiwiZXJyb3IiLCJyZWQiLCJmb3JrIiwicXVpZXQiLCJjb25zb2xlIiwiZGlyIiwiZXJyIiwidHJhY2UiLCJjb2RlIiwiaW5mbyIsImRpc2FibGVDbHVzdGVyaW5nIiwicGlkIiwibW91bnQiLCJpc1dvcmtlciIsIm1zZyIsImdsb2JhbCIsImdjIiwic2VuZCIsIndhcm4iLCJ2YWx1ZSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQ7O0NBRUMsR0FFRCxPQUFPQSxhQUFhLGVBQWU7QUFDbkMsU0FBU0MsWUFBWSxRQUFRLGNBQWM7QUFDM0MsT0FBT0MsV0FBVyxRQUFRO0FBQzFCLE9BQU9DLFNBQVMsTUFBTTtBQUN0QixPQUFPQyxZQUFZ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