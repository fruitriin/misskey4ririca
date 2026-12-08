/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as fs from "node:fs";
import * as os from "node:os";
import cluster from "node:cluster";
import chalk from "chalk";
import chalkTemplate from "chalk-template";
import Logger from "../logger.js";
import { loadConfig } from "../config.js";
import { showMachineInfo } from "../misc/show-machine-info.js";
import { envOption } from "../env.js";
import { jobQueue, server } from "./common.js";
const logger = new Logger('core', 'cyan');
const bootLogger = logger.createSubLogger('boot', 'magenta');
const themeColor = chalk.hex('#86b300');
function greet(props) {
    if (!envOption.quiet) {
        //#region taiyme logo
        const v = `v${props.version}`;
        const v_spacer = ' '.repeat(Math.max(1, 26 - v.length));
        console.log(themeColor('    _     _               '));
        console.log(themeColor('  _| |,__|_|_ _ _____ ___ '));
        console.log(themeColor(' |_  |__ | | | |     | | |'));
        console.log(themeColor('   | | | | |_, | | | | __|'));
        console.log(themeColor('   |_|__/|_|__/|_|_|_|___|'));
        console.log(v_spacer + chalk.gray(v));
        //#endregion
        console.log(' taiyme is an open-source decentralized microblogging platform.');
        console.log(chalk.rgb(255, 136, 0)(' If you like taiyme, please consider donating to support dev. https://taiy.me/to/donate'));
        console.log('');
        console.log(chalkTemplate`--- ${os.hostname()} {gray (PID: ${process.pid.toString()})} ---`);
    }
    bootLogger.info('Welcome to taiyme!');
    bootLogger.info(`taiyme v${props.version}`, null, true);
}
/**
 * Init master process
 */ export async function masterMain() {
    let config;
    // initialize app
    try {
        config = loadConfigBoot();
        greet({
            version: config.version
        });
        showEnvironment();
        await showMachineInfo(bootLogger);
        showNodejsVersion();
        //await connectDb();
        if (config.pidFile) fs.writeFileSync(config.pidFile, process.pid.toString());
    } catch (e) {
        bootLogger.error('Fatal error occurred during initialization: ' + e, null, true);
        process.exit(1);
    }
    bootLogger.succ('Misskey initialized');
    if (config.sentryForBackend) {
        const Sentry = await import("@sentry/node");
        const { nodeProfilingIntegration } = await import("@sentry/profiling-node");
        Sentry.init({
            integrations: [
                ...config.sentryForBackend.enableNodeProfiling ? [
                    nodeProfilingIntegration()
                ] : []
            ],
            // Performance Monitoring
            tracesSampleRate: 1.0,
            // Set sampling rate for profiling - this is relative to tracesSampleRate
            profilesSampleRate: 1.0,
            maxBreadcrumbs: 0,
            ...config.sentryForBackend.options
        });
    }
    bootLogger.info(`mode: [disableClustering: ${envOption.disableClustering}, onlyServer: ${envOption.onlyServer}, onlyQueue: ${envOption.onlyQueue}]`);
    if (!envOption.disableClustering) {
        // clusterモジュール有効時
        if (envOption.onlyServer) {
        // onlyServer かつ enableCluster な場合、メインプロセスはforkのみに制限する(listenしない)。
        // ワーカープロセス側でlistenすると、メインプロセスでポートへの着信を受け入れてワーカープロセスへの分配を行う動作をする。
        // そのため、メインプロセスでも直接listenするとポートの競合が発生して起動に失敗してしまう。
        // see: https://nodejs.org/api/cluster.html#cluster
        } else if (envOption.onlyQueue) {
            await jobQueue();
        } else {
            await server();
        }
        await spawnWorkers(config.clusterLimit);
    } else {
        // clusterモジュール無効時
        if (envOption.onlyServer) {
            await server();
        } else if (envOption.onlyQueue) {
            await jobQueue();
        } else {
            await server();
            await jobQueue();
        }
    }
    if (envOption.onlyQueue) {
        bootLogger.succ('Queue started', null, true);
    } else {
        bootLogger.succ(config.socket ? `Now listening on socket ${config.socket} on ${config.url}` : `Now listening on port ${config.port} on ${config.url}`, null, true);
    }
}
function showEnvironment() {
    const env = process.env.NODE_ENV;
    const logger = bootLogger.createSubLogger('env');
    logger.info(typeof env === 'undefined' ? 'NODE_ENV is not set' : `NODE_ENV: ${env}`);
    if (env !== 'production') {
        logger.warn('The environment is not in production mode.');
        logger.warn('DO NOT USE FOR PRODUCTION PURPOSE!', null, true);
    }
}
function showNodejsVersion() {
    const nodejsLogger = bootLogger.createSubLogger('nodejs');
    nodejsLogger.info(`Version ${process.version} detected.`);
}
function loadConfigBoot() {
    const configLogger = bootLogger.createSubLogger('config');
    let config;
    try {
        config = loadConfig();
    } catch (exception) {
        if (typeof exception === 'string') {
            configLogger.error(exception);
            process.exit(1);
        } else if (exception.code === 'ENOENT') {
            configLogger.error('Configuration file not found', null, true);
            process.exit(1);
        }
        throw exception;
    }
    configLogger.succ('Loaded');
    return config;
}
/*
async function connectDb(): Promise<void> {
	const dbLogger = bootLogger.createSubLogger('db');

	// Try to connect to DB
	try {
		dbLogger.info('Connecting...');
		await initDb();
		const v = await db.query('SHOW server_version').then(x => x[0].server_version);
		dbLogger.succ(`Connected: v${v}`);
	} catch (err) {
		dbLogger.error('Cannot connect', null, true);
		dbLogger.error(err);
		process.exit(1);
	}
}
*/ async function spawnWorkers(limit = 1) {
    const workers = Math.min(limit, os.cpus().length);
    bootLogger.info(`Starting ${workers} worker${workers === 1 ? '' : 's'}...`);
    await Promise.all([
        ...Array(workers)
    ].map(spawnWorker));
    bootLogger.succ('All workers started');
}
function spawnWorker() {
    return new Promise((res)=>{
        const worker = cluster.fork();
        worker.on('message', (message)=>{
            if (message === 'listenFailed') {
                bootLogger.error('The server Listen failed due to the previous error.');
                process.exit(1);
            }
            if (message !== 'ready') return;
            res();
        });
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9ib290L21hc3Rlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICogYXMgZnMgZnJvbSAnbm9kZTpmcyc7XG5pbXBvcnQgKiBhcyBvcyBmcm9tICdub2RlOm9zJztcbmltcG9ydCBjbHVzdGVyIGZyb20gJ25vZGU6Y2x1c3Rlcic7XG5pbXBvcnQgY2hhbGsgZnJvbSAnY2hhbGsnO1xuaW1wb3J0IGNoYWxrVGVtcGxhdGUgZnJvbSAnY2hhbGstdGVtcGxhdGUnO1xuaW1wb3J0IExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5pbXBvcnQgeyBsb2FkQ29uZmlnIH0gZnJvbSAnQC9jb25maWcuanMnO1xuaW1wb3J0IHR5cGUgeyBDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBzaG93TWFjaGluZUluZm8gfSBmcm9tICdAL21pc2Mvc2hvdy1tYWNoaW5lLWluZm8uanMnO1xuaW1wb3J0IHsgZW52T3B0aW9uIH0gZnJvbSAnQC9lbnYuanMnO1xuaW1wb3J0IHsgam9iUXVldWUsIHNlcnZlciB9IGZyb20gJy4vY29tbW9uLmpzJztcblxuY29uc3QgbG9nZ2VyID0gbmV3IExvZ2dlcignY29yZScsICdjeWFuJyk7XG5jb25zdCBib290TG9nZ2VyID0gbG9nZ2VyLmNyZWF0ZVN1YkxvZ2dlcignYm9vdCcsICdtYWdlbnRhJyk7XG5cbmNvbnN0IHRoZW1lQ29sb3IgPSBjaGFsay5oZXgoJyM4NmIzMDAnKTtcblxuZnVuY3Rpb24gZ3JlZXQocHJvcHM6IHsgdmVyc2lvbjogc3RyaW5nIH0pIHtcblx0aWYgKCFlbnZPcHRpb24ucXVpZXQpIHtcblx0XHQvLyNyZWdpb24gdGFpeW1lIGxvZ29cblx0XHRjb25zdCB2ID0gYHYke3Byb3BzLnZlcnNpb259YDtcblx0XHRjb25zdCB2X3NwYWNlciA9ICcgJy5yZXBlYXQoTWF0aC5tYXgoMSwgKDI2IC0gdi5sZW5ndGgpKSk7XG5cdFx0Y29uc29sZS5sb2codGhlbWVDb2xvcignICAgIF8gICAgIF8gICAgICAgICAgICAgICAnKSk7XG5cdFx0Y29uc29sZS5sb2codGhlbWVDb2xvcignICBffCB8LF9ffF98XyBfIF9fX19fIF9fXyAnKSk7XG5cdFx0Y29uc29sZS5sb2codGhlbWVDb2xvcignIHxfICB8X18gfCB8IHwgfCAgICAgfCB8IHwnKSk7XG5cdFx0Y29uc29sZS5sb2codGhlbWVDb2xvcignICAgfCB8IHwgfCB8XywgfCB8IHwgfCBfX3wnKSk7XG5cdFx0Y29uc29sZS5sb2codGhlbWVDb2xvcignICAgfF98X18vfF98X18vfF98X3xffF9fX3wnKSk7XG5cdFx0Y29uc29sZS5sb2codl9zcGFjZXIgKyBjaGFsay5ncmF5KHYpKTtcblx0XHQvLyNlbmRyZWdpb25cblxuXHRcdGNvbnNvbGUubG9nKCcgdGFpeW1lIGlzIGFuIG9wZW4tc291cmNlIGRlY2VudHJhbGl6ZWQgbWljcm9ibG9nZ2luZyBwbGF0Zm9ybS4nKTtcblx0XHRjb25zb2xlLmxvZyhjaGFsay5yZ2IoMjU1LCAxMzYsIDApKCcgSWYgeW91IGxpa2UgdGFpeW1lLCBwbGVhc2UgY29uc2lkZXIgZG9uYXRpbmcgdG8gc3VwcG9ydCBkZXYuIGh0dHBzOi8vdGFpeS5tZS90by9kb25hdGUnKSk7XG5cblx0XHRjb25zb2xlLmxvZygnJyk7XG5cdFx0Y29uc29sZS5sb2coY2hhbGtUZW1wbGF0ZWAtLS0gJHtvcy5ob3N0bmFtZSgpfSB7Z3JheSAoUElEOiAke3Byb2Nlc3MucGlkLnRvU3RyaW5nKCl9KX0gLS0tYCk7XG5cdH1cblxuXHRib290TG9nZ2VyLmluZm8oJ1dlbGNvbWUgdG8gdGFpeW1lIScpO1xuXHRib290TG9nZ2VyLmluZm8oYHRhaXltZSB2JHtwcm9wcy52ZXJzaW9ufWAsIG51bGwsIHRydWUpO1xufVxuXG4vKipcbiAqIEluaXQgbWFzdGVyIHByb2Nlc3NcbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIG1hc3Rlck1haW4oKSB7XG5cdGxldCBjb25maWchOiBDb25maWc7XG5cblx0Ly8gaW5pdGlhbGl6ZSBhcHBcblx0dHJ5IHtcblx0XHRjb25maWcgPSBsb2FkQ29uZmlnQm9vdCgpO1xuXHRcdGdyZWV0KHsgdmVyc2lvbjogY29uZmlnLnZlcnNpb24gfSk7XG5cdFx0c2hvd0Vudmlyb25tZW50KCk7XG5cdFx0YXdhaXQgc2hvd01hY2hpbmVJbmZvKGJvb3RMb2dnZXIpO1xuXHRcdHNob3dOb2RlanNWZXJzaW9uKCk7XG5cdFx0Ly9hd2FpdCBjb25uZWN0RGIoKTtcblx0XHRpZiAoY29uZmlnLnBpZEZpbGUpIGZzLndyaXRlRmlsZVN5bmMoY29uZmlnLnBpZEZpbGUsIHByb2Nlc3MucGlkLnRvU3RyaW5nKCkpO1xuXHR9IGNhdGNoIChlKSB7XG5cdFx0Ym9vdExvZ2dlci5lcnJvcignRmF0YWwgZXJyb3Igb2NjdXJyZWQgZHVyaW5nIGluaXRpYWxpemF0aW9uOiAnICsgZSwgbnVsbCwgdHJ1ZSk7XG5cdFx0cHJvY2Vzcy5leGl0KDEpO1xuXHR9XG5cblx0Ym9vdExvZ2dlci5zdWNjKCdNaXNza2V5IGluaXRpYWxpemVkJyk7XG5cblx0aWYgKGNvbmZpZy5zZW50cnlGb3JCYWNrZW5kKSB7XG5cdFx0Y29uc3QgU2VudHJ5ID0gYXdhaXQgaW1wb3J0KCdAc2VudHJ5L25vZGUnKTtcblx0XHRjb25zdCB7IG5vZGVQcm9maWxpbmdJbnRlZ3JhdGlvbiB9ID0gYXdhaXQgaW1wb3J0KCdAc2VudHJ5L3Byb2ZpbGluZy1ub2RlJyk7XG5cblx0XHRTZW50cnkuaW5pdCh7XG5cdFx0XHRpbnRlZ3JhdGlvbnM6IFtcblx0XHRcdFx0Li4uKGNvbmZpZy5zZW50cnlGb3JCYWNrZW5kLmVuYWJsZU5vZGVQcm9maWxpbmcgPyBbbm9kZVByb2ZpbGluZ0ludGVncmF0aW9uKCldIDogW10pLFxuXHRcdFx0XSxcblxuXHRcdFx0Ly8gUGVyZm9ybWFuY2UgTW9uaXRvcmluZ1xuXHRcdFx0dHJhY2VzU2FtcGxlUmF0ZTogMS4wLCAvLyAgQ2FwdHVyZSAxMDAlIG9mIHRoZSB0cmFuc2FjdGlvbnNcblxuXHRcdFx0Ly8gU2V0IHNhbXBsaW5nIHJhdGUgZm9yIHByb2ZpbGluZyAtIHRoaXMgaXMgcmVsYXRpdmUgdG8gdHJhY2VzU2FtcGxlUmF0ZVxuXHRcdFx0cHJvZmlsZXNTYW1wbGVSYXRlOiAxLjAsXG5cblx0XHRcdG1heEJyZWFkY3J1bWJzOiAwLFxuXG5cdFx0XHQuLi5jb25maWcuc2VudHJ5Rm9yQmFja2VuZC5vcHRpb25zLFxuXHRcdH0pO1xuXHR9XG5cblx0Ym9vdExvZ2dlci5pbmZvKFxuXHRcdGBtb2RlOiBbZGlzYWJsZUNsdXN0ZXJpbmc6ICR7ZW52T3B0aW9uLmRpc2FibGVDbHVzdGVyaW5nfSwgb25seVNlcnZlcjogJHtlbnZPcHRpb24ub25seVNlcnZlcn0sIG9ubHlRdWV1ZTogJHtlbnZPcHRpb24ub25seVF1ZXVlfV1gLFxuXHQpO1xuXG5cdGlmICghZW52T3B0aW9uLmRpc2FibGVDbHVzdGVyaW5nKSB7XG5cdFx0Ly8gY2x1c3RlcuODouOCuOODpeODvOODq+acieWKueaZglxuXG5cdFx0aWYgKGVudk9wdGlvbi5vbmx5U2VydmVyKSB7XG5cdFx0XHQvLyBvbmx5U2VydmVyIOOBi+OBpCBlbmFibGVDbHVzdGVyIOOBquWgtOWQiOOAgeODoeOCpOODs+ODl+ODreOCu+OCueOBr2Zvcmvjga7jgb/jgavliLbpmZDjgZnjgosobGlzdGVu44GX44Gq44GEKeOAglxuXHRcdFx0Ly8g44Ov44O844Kr44O844OX44Ot44K744K55YG044GnbGlzdGVu44GZ44KL44Go44CB44Oh44Kk44Oz44OX44Ot44K744K544Gn44Od44O844OI44G444Gu552A5L+h44KS5Y+X44GR5YWl44KM44Gm44Ov44O844Kr44O844OX44Ot44K744K544G444Gu5YiG6YWN44KS6KGM44GG5YuV5L2c44KS44GZ44KL44CCXG5cdFx0XHQvLyDjgZ3jga7jgZ/jgoHjgIHjg6HjgqTjg7Pjg5fjg63jgrvjgrnjgafjgoLnm7TmjqVsaXN0ZW7jgZnjgovjgajjg53jg7zjg4jjga7nq7blkIjjgYznmbrnlJ/jgZfjgabotbfli5XjgavlpLHmlZfjgZfjgabjgZfjgb7jgYbjgIJcblx0XHRcdC8vIHNlZTogaHR0cHM6Ly9ub2RlanMub3JnL2FwaS9jbHVzdGVyLmh0bWwjY2x1c3RlclxuXHRcdH0gZWxzZSBpZiAoZW52T3B0aW9uLm9ubHlRdWV1ZSkge1xuXHRcdFx0YXdhaXQgam9iUXVldWUoKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0YXdhaXQgc2VydmVyKCk7XG5cdFx0fVxuXG5cdFx0YXdhaXQgc3Bhd25Xb3JrZXJzKGNvbmZpZy5jbHVzdGVyTGltaXQpO1xuXHR9IGVsc2Uge1xuXHRcdC8vIGNsdXN0ZXLjg6Ljgrjjg6Xjg7zjg6vnhKHlirnmmYJcblxuXHRcdGlmIChlbnZPcHRpb24ub25seVNlcnZlcikge1xuXHRcdFx0YXdhaXQgc2VydmVyKCk7XG5cdFx0fSBlbHNlIGlmIChlbnZPcHRpb24ub25seVF1ZXVlKSB7XG5cdFx0XHRhd2FpdCBqb2JRdWV1ZSgpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRhd2FpdCBzZXJ2ZXIoKTtcblx0XHRcdGF3YWl0IGpvYlF1ZXVlKCk7XG5cdFx0fVxuXHR9XG5cblx0aWYgKGVudk9wdGlvbi5vbmx5UXVldWUpIHtcblx0XHRib290TG9nZ2VyLnN1Y2MoJ1F1ZXVlIHN0YXJ0ZWQnLCBudWxsLCB0cnVlKTtcblx0fSBlbHNlIHtcblx0XHRib290TG9nZ2VyLnN1Y2MoY29uZmlnLnNvY2tldCA/IGBOb3cgbGlzdGVuaW5nIG9uIHNvY2tldCAke2NvbmZpZy5zb2NrZXR9IG9uICR7Y29uZmlnLnVybH1gIDogYE5vdyBsaXN0ZW5pbmcgb24gcG9ydCAke2NvbmZpZy5wb3J0fSBvbiAke2NvbmZpZy51cmx9YCwgbnVsbCwgdHJ1ZSk7XG5cdH1cbn1cblxuZnVuY3Rpb24gc2hvd0Vudmlyb25tZW50KCk6IHZvaWQge1xuXHRjb25zdCBlbnYgPSBwcm9jZXNzLmVudi5OT0RFX0VOVjtcblx0Y29uc3QgbG9nZ2VyID0gYm9vdExvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ2VudicpO1xuXHRsb2dnZXIuaW5mbyh0eXBlb2YgZW52ID09PSAndW5kZWZpbmVkJyA/ICdOT0RFX0VOViBpcyBub3Qgc2V0JyA6IGBOT0RFX0VOVjogJHtlbnZ9YCk7XG5cblx0aWYgKGVudiAhPT0gJ3Byb2R1Y3Rpb24nKSB7XG5cdFx0bG9nZ2VyLndhcm4oJ1RoZSBlbnZpcm9ubWVudCBpcyBub3QgaW4gcHJvZHVjdGlvbiBtb2RlLicpO1xuXHRcdGxvZ2dlci53YXJuKCdETyBOT1QgVVNFIEZPUiBQUk9EVUNUSU9OIFBVUlBPU0UhJywgbnVsbCwgdHJ1ZSk7XG5cdH1cbn1cblxuZnVuY3Rpb24gc2hvd05vZGVqc1ZlcnNpb24oKTogdm9pZCB7XG5cdGNvbnN0IG5vZGVqc0xvZ2dlciA9IGJvb3RMb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdub2RlanMnKTtcblxuXHRub2RlanNMb2dnZXIuaW5mbyhgVmVyc2lvbiAke3Byb2Nlc3MudmVyc2lvbn0gZGV0ZWN0ZWQuYCk7XG59XG5cbmZ1bmN0aW9uIGxvYWRDb25maWdCb290KCk6IENvbmZpZyB7XG5cdGNvbnN0IGNvbmZpZ0xvZ2dlciA9IGJvb3RMb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdjb25maWcnKTtcblx0bGV0IGNvbmZpZztcblxuXHR0cnkge1xuXHRcdGNvbmZpZyA9IGxvYWRDb25maWcoKTtcblx0fSBjYXRjaCAoZXhjZXB0aW9uKSB7XG5cdFx0aWYgKHR5cGVvZiBleGNlcHRpb24gPT09ICdzdHJpbmcnKSB7XG5cdFx0XHRjb25maWdMb2dnZXIuZXJyb3IoZXhjZXB0aW9uKTtcblx0XHRcdHByb2Nlc3MuZXhpdCgxKTtcblx0XHR9IGVsc2UgaWYgKChleGNlcHRpb24gYXMgYW55KS5jb2RlID09PSAnRU5PRU5UJykge1xuXHRcdFx0Y29uZmlnTG9nZ2VyLmVycm9yKCdDb25maWd1cmF0aW9uIGZpbGUgbm90IGZvdW5kJywgbnVsbCwgdHJ1ZSk7XG5cdFx0XHRwcm9jZXNzLmV4aXQoMSk7XG5cdFx0fVxuXHRcdHRocm93IGV4Y2VwdGlvbjtcblx0fVxuXG5cdGNvbmZpZ0xvZ2dlci5zdWNjKCdMb2FkZWQnKTtcblxuXHRyZXR1cm4gY29uZmlnO1xufVxuXG4vKlxuYXN5bmMgZnVuY3Rpb24gY29ubmVjdERiKCk6IFByb21pc2U8dm9pZD4ge1xuXHRjb25zdCBkYkxvZ2dlciA9IGJvb3RMb2dnZXIuY3JlYXRlU3ViTG9nZ2VyKCdkYicpO1xuXG5cdC8vIFRyeSB0byBjb25uZWN0IHRvIERCXG5cdHRyeSB7XG5cdFx0ZGJMb2dnZXIuaW5mbygnQ29ubmVjdGluZy4uLicpO1xuXHRcdGF3YWl0IGluaXREYigpO1xuXHRcdGNvbnN0IHYgPSBhd2FpdCBkYi5xdWVyeSgnU0hPVyBzZXJ2ZXJfdmVyc2lvbicpLnRoZW4oeCA9PiB4WzBdLnNlcnZlcl92ZXJzaW9uKTtcblx0XHRkYkxvZ2dlci5zdWNjKGBDb25uZWN0ZWQ6IHYke3Z9YCk7XG5cdH0gY2F0Y2ggKGVycikge1xuXHRcdGRiTG9nZ2VyLmVycm9yKCdDYW5ub3QgY29ubmVjdCcsIG51bGwsIHRydWUpO1xuXHRcdGRiTG9nZ2VyLmVycm9yKGVycik7XG5cdFx0cHJvY2Vzcy5leGl0KDEpO1xuXHR9XG59XG4qL1xuXG5hc3luYyBmdW5jdGlvbiBzcGF3bldvcmtlcnMobGltaXQgPSAxKSB7XG5cdGNvbnN0IHdvcmtlcnMgPSBNYXRoLm1pbihsaW1pdCwgb3MuY3B1cygpLmxlbmd0aCk7XG5cdGJvb3RMb2dnZXIuaW5mbyhgU3RhcnRpbmcgJHt3b3JrZXJzfSB3b3JrZXIke3dvcmtlcnMgPT09IDEgPyAnJyA6ICdzJ30uLi5gKTtcblx0YXdhaXQgUHJvbWlzZS5hbGwoWy4uLkFycmF5KHdvcmtlcnMpXS5tYXAoc3Bhd25Xb3JrZXIpKTtcblx0Ym9vdExvZ2dlci5zdWNjKCdBbGwgd29ya2VycyBzdGFydGVkJyk7XG59XG5cbmZ1bmN0aW9uIHNwYXduV29ya2VyKCk6IFByb21pc2U8dm9pZD4ge1xuXHRyZXR1cm4gbmV3IFByb21pc2UocmVzID0+IHtcblx0XHRjb25zdCB3b3JrZXIgPSBjbHVzdGVyLmZvcmsoKTtcblx0XHR3b3JrZXIub24oJ21lc3NhZ2UnLCBtZXNzYWdlID0+IHtcblx0XHRcdGlmIChtZXNzYWdlID09PSAnbGlzdGVuRmFpbGVkJykge1xuXHRcdFx0XHRib290TG9nZ2VyLmVycm9yKCdUaGUgc2VydmVyIExpc3RlbiBmYWlsZWQgZHVlIHRvIHRoZSBwcmV2aW91cyBlcnJvci4nKTtcblx0XHRcdFx0cHJvY2Vzcy5leGl0KDEpO1xuXHRcdFx0fVxuXHRcdFx0aWYgKG1lc3NhZ2UgIT09ICdyZWFkeScpIHJldHVybjtcblx0XHRcdHJlcygpO1xuXHRcdH0pO1xuXHR9KTtcbn1cbiJdLCJuYW1lcyI6WyJmcyIsIm9zIiwiY2x1c3RlciIsImNoYWxrIiwiY2hhbGtUZW1wbGF0ZSIsIkxvZ2dlciIsImxvYWRDb25maWciLCJzaG93TWFjaGluZUluZm8iLCJlbnZPcHRpb24iLCJqb2JRdWV1ZSIsInNlcnZlciIsImxvZ2dlciIsImJvb3RMb2dnZXIiLCJjcmVhdGVTdWJMb2dnZXIiLCJ0aGVtZUNvbG9yIiwiaGV4IiwiZ3JlZXQiLCJwcm9wcyIsInF1aWV0IiwidiIsInZlcnNpb24iLCJ2X3NwYWNlciIsInJlcGVhdCIsIk1hdGgiLCJtYXgiLCJsZW5ndGgiLCJjb25zb2xlIiwibG9nIiwiZ3JheSIsInJnYiIsImhvc3RuYW1lIiwicHJvY2VzcyIsInBpZCIsInRvU3RyaW5nIiwiaW5mbyIsIm1hc3Rlck1haW4iLCJjb25maWciLCJsb2FkQ29uZmlnQm9vdCIsInNob3dFbnZpcm9ubWVudCIsInNob3dOb2RlanNWZXJzaW9uIiwicGlkRmlsZSIsIndyaXRlRmlsZVN5bmMiLCJlIiwiZXJyb3IiLCJleGl0Iiwic3VjYyIsInNlbnRyeUZvckJhY2tlbmQiLCJTZW50cnkiLCJub2RlUHJvZmlsaW5nSW50ZWdyYXRpb24iLCJpbml0IiwiaW50ZWdyYXRpb25zIiwiZW5hYmxlTm9kZVByb2ZpbGluZyIsInRyYWNlc1NhbXBsZVJhdGUiLCJwcm9maWxlc1NhbXBsZVJhdGUiLCJtYXhCcmVhZGNydW1icyIsIm9wdGlvbnMiLCJkaXNhYmxlQ2x1c3RlcmluZyIsIm9ubHlTZXJ2ZXIiLCJvbmx5UXVldWUiLCJzcGF3bldvcmtlcnMiLCJjbHVzdGVyTGltaXQiLCJzb2NrZXQiLCJ1cmwiLCJwb3J0IiwiZW52IiwiTk9ERV9FTlYiLCJ3YXJuIiwibm9kZWpzTG9nZ2VyIiwiY29uZmlnTG9nZ2VyIiwiZXhjZXB0aW9uIiwiY29kZSIsImxpbWl0Iiwid29ya2VycyIsIm1pbiIsImNwdXMiLCJQcm9taXNlIiwiYWxsIiwiQXJyYXkiLCJtYXAiLCJzcGF3bldvcmtlciIsInJlcyIsIndvcmtlciIsImZvcmsiLCJvbiIsIm1lc3NhZ2UiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELFlBQVlBLFFBQVEsVUFBVTtBQUM5QixZQUFZQyxRQUFRLFVBQVU7QUFDOUIsT0FBT0MsYUFBYSxlQUFlO0FBQ25DLE9BQU9DLFdBQVcsUUFBUTtBQUMxQixPQUFPQyxtQkFBbUIsaUJBQWlCO0FBQzNDLE9BQU9DLFlBQVksZUFBYztBQUNqQyxTQUFTQyxVQUFVLFFBQVEsZUFBYztBQUV6QyxTQUFTQyxlQUFlLFFBQVEsK0JBQThCO0FBQzlELFNBQVNDLFNBQVMsUUFBUSxZQUFXO0FBQ3JDLFNBQVNDLFFBQVEsRUFBRUMsTUFBTSxRQUFRLGNBQWM7QUFFL0MsTUFBTUMsU0FBUyxJQUFJTixPQUFPLFFBQVE7QUFDbEMsTUFBTU8sYUFBYUQsT0FBT0UsZUFBZSxDQUFDLFFBQVE7QUFFbEQsTUFBTUMsYUFBYVgsTUFBTVksR0FBRyxDQUFDO0FBRTdCLFNBQVNDLE1BQU1DLEtBQTBCO0lBQ3hDLElBQUksQ0FBQ1QsVUFBVVUsS0FBSyxFQUFFO1FBQ3JCLHFCQUFxQjtRQUNyQixNQUFNQyxJQUFJLENBQUMsQ0FBQyxFQUFFRixNQUFNRyxPQUFPLEVBQUU7UUFDN0Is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