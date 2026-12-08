/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import "reflect-metadata";
import { EventEmitter } from "node:events";
import { NestFactory } from "@nestjs/core";
import { CommandModule } from "../cli/CommandModule.js";
import { NestLogger } from "../NestLogger.js";
import { CommandService } from "../cli/CommandService.js";
process.title = 'Misskey Cli';
Error.stackTraceLimit = Infinity;
EventEmitter.defaultMaxListeners = 128;
const app = await NestFactory.createApplicationContext(CommandModule, {
    logger: new NestLogger()
});
const commandService = app.get(CommandService);
const command = process.argv[2] ?? 'help';
switch(command){
    case 'help':
        {
            console.log('Available commands:');
            console.log('  help - Displays this help message');
            console.log('  reset-captcha - Resets the captcha');
            break;
        }
    case 'ping':
        {
            await commandService.ping();
            break;
        }
    case 'reset-captcha':
        {
            await commandService.resetCaptcha();
            console.log('Captcha has been reset.');
            break;
        }
    default:
        {
            console.error(`Unrecognized command: ${command}`);
            console.error('Use "help" to see available commands.');
            process.exit(1);
        }
}
process.exit(0);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9ib290L2NsaS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0ICdyZWZsZWN0LW1ldGFkYXRhJztcbmltcG9ydCB7IEV2ZW50RW1pdHRlciB9IGZyb20gJ25vZGU6ZXZlbnRzJztcbmltcG9ydCB7IE5lc3RGYWN0b3J5IH0gZnJvbSAnQG5lc3Rqcy9jb3JlJztcbmltcG9ydCB7IENvbW1hbmRNb2R1bGUgfSBmcm9tICdAL2NsaS9Db21tYW5kTW9kdWxlLmpzJztcbmltcG9ydCB7IE5lc3RMb2dnZXIgfSBmcm9tICdAL05lc3RMb2dnZXIuanMnO1xuaW1wb3J0IHsgQ29tbWFuZFNlcnZpY2UgfSBmcm9tICdAL2NsaS9Db21tYW5kU2VydmljZS5qcyc7XG5cbnByb2Nlc3MudGl0bGUgPSAnTWlzc2tleSBDbGknO1xuXG5FcnJvci5zdGFja1RyYWNlTGltaXQgPSBJbmZpbml0eTtcbkV2ZW50RW1pdHRlci5kZWZhdWx0TWF4TGlzdGVuZXJzID0gMTI4O1xuXG5jb25zdCBhcHAgPSBhd2FpdCBOZXN0RmFjdG9yeS5jcmVhdGVBcHBsaWNhdGlvbkNvbnRleHQoQ29tbWFuZE1vZHVsZSwge1xuXHRsb2dnZXI6IG5ldyBOZXN0TG9nZ2VyKCksXG59KTtcblxuY29uc3QgY29tbWFuZFNlcnZpY2UgPSBhcHAuZ2V0KENvbW1hbmRTZXJ2aWNlKTtcblxuY29uc3QgY29tbWFuZCA9IHByb2Nlc3MuYXJndlsyXSA/PyAnaGVscCc7XG5cbnN3aXRjaCAoY29tbWFuZCkge1xuXHRjYXNlICdoZWxwJzoge1xuXHRcdGNvbnNvbGUubG9nKCdBdmFpbGFibGUgY29tbWFuZHM6Jyk7XG5cdFx0Y29uc29sZS5sb2coJyAgaGVscCAtIERpc3BsYXlzIHRoaXMgaGVscCBtZXNzYWdlJyk7XG5cdFx0Y29uc29sZS5sb2coJyAgcmVzZXQtY2FwdGNoYSAtIFJlc2V0cyB0aGUgY2FwdGNoYScpO1xuXHRcdGJyZWFrO1xuXHR9XG5cdGNhc2UgJ3BpbmcnOiB7XG5cdFx0YXdhaXQgY29tbWFuZFNlcnZpY2UucGluZygpO1xuXHRcdGJyZWFrO1xuXHR9XG5cdGNhc2UgJ3Jlc2V0LWNhcHRjaGEnOiB7XG5cdFx0YXdhaXQgY29tbWFuZFNlcnZpY2UucmVzZXRDYXB0Y2hhKCk7XG5cdFx0Y29uc29sZS5sb2coJ0NhcHRjaGEgaGFzIGJlZW4gcmVzZXQuJyk7XG5cdFx0YnJlYWs7XG5cdH1cblx0ZGVmYXVsdDoge1xuXHRcdGNvbnNvbGUuZXJyb3IoYFVucmVjb2duaXplZCBjb21tYW5kOiAke2NvbW1hbmR9YCk7XG5cdFx0Y29uc29sZS5lcnJvcignVXNlIFwiaGVscFwiIHRvIHNlZSBhdmFpbGFibGUgY29tbWFuZHMuJyk7XG5cdFx0cHJvY2Vzcy5leGl0KDEpO1xuXHR9XG59XG5cbnByb2Nlc3MuZXhpdCgwKTtcbiJdLCJuYW1lcyI6WyJFdmVudEVtaXR0ZXIiLCJOZXN0RmFjdG9yeSIsIkNvbW1hbmRNb2R1bGUiLCJOZXN0TG9nZ2VyIiwiQ29tbWFuZFNlcnZpY2UiLCJwcm9jZXNzIiwidGl0bGUiLCJFcnJvciIsInN0YWNrVHJhY2VMaW1pdCIsIkluZmluaXR5IiwiZGVmYXVsdE1heExpc3RlbmVycyIsImFwcCIsImNyZWF0ZUFwcGxpY2F0aW9uQ29udGV4dCIsImxvZ2dlciIsImNvbW1hbmRTZXJ2aWNlIiwiZ2V0IiwiY29tbWFuZCIsImFyZ3YiLCJjb25zb2xlIiwibG9nIiwicGluZyIsInJlc2V0Q2FwdGNoYSIsImVycm9yIiwiZXhpdCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxtQkFBbUI7QUFDMUIsU0FBU0EsWUFBWSxRQUFRLGNBQWM7QUFDM0MsU0FBU0MsV0FBVyxRQUFRLGVBQWU7QUFDM0MsU0FBU0MsYUFBYSxRQUFRLDBCQUF5QjtBQUN2RCxTQUFTQyxVQUFVLFFBQVEsbUJBQWtCO0FBQzdDLFNBQVNDLGNBQWMsUUFBUSwyQkFBMEI7QUFFekRDLFFBQVFDLEtBQUssR0FBRztBQUVoQkMsTUFBTUMsZUFBZSxHQUFHQztBQUN4QlQsYUFBYVUsbUJBQW1CLEdBQUc7QUFFbkMsTUFBTUMsTUFBTSxNQUFNVixZQUFZVyx3QkFBd0IsQ0FBQ1YsZUFBZTtJQUNyRVcsUUFBUSxJQUFJVjtBQUNiO0FBRUEsTUFBTVcsaUJBQWlCSCxJQUFJSSxHQUFHLENBQUNYO0FBRS9CLE1BQU1ZLFVBQVVYLFFBQVFZLElBQUksQ0FBQyxFQUFFLElBQUk7QUFFbkMsT0FBUUQ7SUFDUCxLQUFLO1FBQVE7WUFDWkUsUUFBUUMsR0FBRyxDQUFDO1lBQ1pELFFBQVFDLEdBQUcsQ0FBQztZQUNaRCxRQUFRQyxHQUFHLENBQUM7WUFDWjtRQUNEO0lBQ0EsS0FBSztRQUFRO1lBQ1osTUFBTUwsZUFBZU0sSUFBSTtZQUN6QjtRQUNEO0lBQ0EsS0FBSztRQUFpQjtZQUNyQixNQUFNTixlQUFlTyxZQUFZO1lBQ2pDSCxRQUFRQyxHQUFHLENBQUM7WUFDWjtRQUNEO0lBQ0E7UUFBUztZQUNSRCxRQUFRSSxLQUFLLENBQUMsQ0FBQyxzQkFBc0IsRUFBRU4sU0FBUztZQUNoREUsUUFBUUksS0FBSyxDQUFDO1lBQ2RqQixRQUFRa0IsSUFBSSxDQUFDO1FBQ2Q7QUFDRDtBQUVBbEIsUUFBUWtCLElBQUksQ0FBQyJ9