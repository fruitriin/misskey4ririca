/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import cluster from "node:cluster";
import { envOption } from "../env.js";
import { loadConfig } from "../config.js";
import { jobQueue, server } from "./common.js";
/**
 * Init worker process
 */ export async function workerMain() {
    const config = loadConfig();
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
    if (envOption.onlyServer) {
        await server();
    } else if (envOption.onlyQueue) {
        await jobQueue();
    } else {
        await jobQueue();
    }
    if (cluster.isWorker) {
        // Send a 'ready' message to parent process
        process.send('ready');
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9ib290L3dvcmtlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IGNsdXN0ZXIgZnJvbSAnbm9kZTpjbHVzdGVyJztcbmltcG9ydCB7IGVudk9wdGlvbiB9IGZyb20gJ0AvZW52LmpzJztcbmltcG9ydCB7IGxvYWRDb25maWcgfSBmcm9tICdAL2NvbmZpZy5qcyc7XG5pbXBvcnQgeyBqb2JRdWV1ZSwgc2VydmVyIH0gZnJvbSAnLi9jb21tb24uanMnO1xuXG4vKipcbiAqIEluaXQgd29ya2VyIHByb2Nlc3NcbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHdvcmtlck1haW4oKSB7XG5cdGNvbnN0IGNvbmZpZyA9IGxvYWRDb25maWcoKTtcblxuXHRpZiAoY29uZmlnLnNlbnRyeUZvckJhY2tlbmQpIHtcblx0XHRjb25zdCBTZW50cnkgPSBhd2FpdCBpbXBvcnQoJ0BzZW50cnkvbm9kZScpO1xuXHRcdGNvbnN0IHsgbm9kZVByb2ZpbGluZ0ludGVncmF0aW9uIH0gPSBhd2FpdCBpbXBvcnQoJ0BzZW50cnkvcHJvZmlsaW5nLW5vZGUnKTtcblxuXHRcdFNlbnRyeS5pbml0KHtcblx0XHRcdGludGVncmF0aW9uczogW1xuXHRcdFx0XHQuLi4oY29uZmlnLnNlbnRyeUZvckJhY2tlbmQuZW5hYmxlTm9kZVByb2ZpbGluZyA/IFtub2RlUHJvZmlsaW5nSW50ZWdyYXRpb24oKV0gOiBbXSksXG5cdFx0XHRdLFxuXG5cdFx0XHQvLyBQZXJmb3JtYW5jZSBNb25pdG9yaW5nXG5cdFx0XHR0cmFjZXNTYW1wbGVSYXRlOiAxLjAsIC8vICBDYXB0dXJlIDEwMCUgb2YgdGhlIHRyYW5zYWN0aW9uc1xuXG5cdFx0XHQvLyBTZXQgc2FtcGxpbmcgcmF0ZSBmb3IgcHJvZmlsaW5nIC0gdGhpcyBpcyByZWxhdGl2ZSB0byB0cmFjZXNTYW1wbGVSYXRlXG5cdFx0XHRwcm9maWxlc1NhbXBsZVJhdGU6IDEuMCxcblxuXHRcdFx0bWF4QnJlYWRjcnVtYnM6IDAsXG5cblx0XHRcdC4uLmNvbmZpZy5zZW50cnlGb3JCYWNrZW5kLm9wdGlvbnMsXG5cdFx0fSk7XG5cdH1cblxuXHRpZiAoZW52T3B0aW9uLm9ubHlTZXJ2ZXIpIHtcblx0XHRhd2FpdCBzZXJ2ZXIoKTtcblx0fSBlbHNlIGlmIChlbnZPcHRpb24ub25seVF1ZXVlKSB7XG5cdFx0YXdhaXQgam9iUXVldWUoKTtcblx0fSBlbHNlIHtcblx0XHRhd2FpdCBqb2JRdWV1ZSgpO1xuXHR9XG5cblx0aWYgKGNsdXN0ZXIuaXNXb3JrZXIpIHtcblx0XHQvLyBTZW5kIGEgJ3JlYWR5JyBtZXNzYWdlIHRvIHBhcmVudCBwcm9jZXNzXG5cdFx0cHJvY2Vzcy5zZW5kISgncmVhZHknKTtcblx0fVxufVxuIl0sIm5hbWVzIjpbImNsdXN0ZXIiLCJlbnZPcHRpb24iLCJsb2FkQ29uZmlnIiwiam9iUXVldWUiLCJzZXJ2ZXIiLCJ3b3JrZXJNYWluIiwiY29uZmlnIiwic2VudHJ5Rm9yQmFja2VuZCIsIlNlbnRyeSIsIm5vZGVQcm9maWxpbmdJbnRlZ3JhdGlvbiIsImluaXQiLCJpbnRlZ3JhdGlvbnMiLCJlbmFibGVOb2RlUHJvZmlsaW5nIiwidHJhY2VzU2FtcGxlUmF0ZSIsInByb2ZpbGVzU2FtcGxlUmF0ZSIsIm1heEJyZWFkY3J1bWJzIiwib3B0aW9ucyIsIm9ubHlTZXJ2ZXIiLCJvbmx5UXVldWUiLCJpc1dvcmtlciIsInByb2Nlc3MiLCJzZW5kIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxhQUFhLGVBQWU7QUFDbkMsU0FBU0MsU0FBUyxRQUFRLFlBQVc7QUFDckMsU0FBU0MsVUFBVSxRQUFRLGVBQWM7QUFDekMsU0FBU0MsUUFBUSxFQUFFQyxNQUFNLFFBQVEsY0FBYztBQUUvQzs7Q0FFQyxHQUNELE9BQU8sZUFBZUM7SUFDckIsTUFBTUMsU0FBU0o7SUFFZixJQUFJSSxPQUFPQyxnQkFBZ0IsRUFBRTtRQUM1QixNQUFNQyxTQUFTLE1BQU0sTUFBTSxDQUFDO1FBQzVCLE1BQU0sRUFBRUMsd0JBQXdCLEVBQUUsR0FBRyxNQUFNLE1BQU0sQ0FBQztRQUVsREQsT0FBT0UsSUFBSSxDQUFDO1lBQ1hDLGNBQWM7bUJBQ1RMLE9BQU9DLGdCQUFnQixDQUFDSyxtQkFBbUIsR0FBRztvQkFBQ0g7aUJBQTJCLEdBQUcsRUFBRTthQUNuRjtZQUVELHlCQUF5QjtZQUN6Qkksa0JBQWtCO1lBRWxCLHlFQUF5RTtZQUN6RUMsb0JBQW9CO1lBRXBCQyxnQkFBZ0I7WUFFaEIsR0FBR1QsT0FBT0MsZ0JBQWdCLENBQUNTLE9BQU87UUFDbkM7SUFDRDtJQUVBLElBQUlmLFVBQVVnQixVQUFVLEVBQUU7UUFDekIsTUFBTWI7SUFDUCxPQUFPLElBQUlILFVBQVVpQixTQUFTLEVBQUU7UUFDL0IsTUFBTWY7SUFDUCxPQUFPO1FBQ04sTUFBTUE7SUFDUDtJQUVBLElBQUlILFFBQVFtQixRQUFRLEVBQUU7UUFDckIsMkNBQTJDO1FBQzNDQyxRQUFRQyxJQUFJLENBQUU7SUFDZjtBQUNEIn0=