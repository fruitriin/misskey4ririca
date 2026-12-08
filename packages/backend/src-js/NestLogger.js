/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Logger from "./logger.js";
const logger = new Logger('core', 'cyan');
const nestLogger = logger.createSubLogger('nest', 'green');
export class NestLogger {
    /**
   * Write a 'log' level log.
   */ log(message, ...optionalParams) {
        const ctx = optionalParams[0];
        nestLogger.info(ctx + ': ' + message);
    }
    /**
   * Write an 'error' level log.
   */ error(message, ...optionalParams) {
        const ctx = optionalParams[0];
        nestLogger.error(ctx + ': ' + message);
    }
    /**
   * Write a 'warn' level log.
   */ warn(message, ...optionalParams) {
        const ctx = optionalParams[0];
        nestLogger.warn(ctx + ': ' + message);
    }
    /**
   * Write a 'debug' level log.
   */ debug(message, ...optionalParams) {
        if (process.env.NODE_ENV === 'production') return;
        const ctx = optionalParams[0];
        nestLogger.debug(ctx + ': ' + message);
    }
    /**
   * Write a 'verbose' level log.
   */ verbose(message, ...optionalParams) {
        if (process.env.NODE_ENV === 'production') return;
        const ctx = optionalParams[0];
        nestLogger.debug(ctx + ': ' + message);
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uL3NyYy9OZXN0TG9nZ2VyLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBMb2dnZXJTZXJ2aWNlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IExvZ2dlciBmcm9tICdAL2xvZ2dlci5qcyc7XG5cbmNvbnN0IGxvZ2dlciA9IG5ldyBMb2dnZXIoJ2NvcmUnLCAnY3lhbicpO1xuY29uc3QgbmVzdExvZ2dlciA9IGxvZ2dlci5jcmVhdGVTdWJMb2dnZXIoJ25lc3QnLCAnZ3JlZW4nKTtcblxuZXhwb3J0IGNsYXNzIE5lc3RMb2dnZXIgaW1wbGVtZW50cyBMb2dnZXJTZXJ2aWNlIHtcblx0LyoqXG4gICAqIFdyaXRlIGEgJ2xvZycgbGV2ZWwgbG9nLlxuICAgKi9cblx0bG9nKG1lc3NhZ2U6IGFueSwgLi4ub3B0aW9uYWxQYXJhbXM6IGFueVtdKSB7XG5cdFx0Y29uc3QgY3R4ID0gb3B0aW9uYWxQYXJhbXNbMF07XG5cdFx0bmVzdExvZ2dlci5pbmZvKGN0eCArICc6ICcgKyBtZXNzYWdlKTtcblx0fVxuXG5cdC8qKlxuICAgKiBXcml0ZSBhbiAnZXJyb3InIGxldmVsIGxvZy5cbiAgICovXG5cdGVycm9yKG1lc3NhZ2U6IGFueSwgLi4ub3B0aW9uYWxQYXJhbXM6IGFueVtdKSB7XG5cdFx0Y29uc3QgY3R4ID0gb3B0aW9uYWxQYXJhbXNbMF07XG5cdFx0bmVzdExvZ2dlci5lcnJvcihjdHggKyAnOiAnICsgbWVzc2FnZSk7XG5cdH1cblxuXHQvKipcbiAgICogV3JpdGUgYSAnd2FybicgbGV2ZWwgbG9nLlxuICAgKi9cblx0d2FybihtZXNzYWdlOiBhbnksIC4uLm9wdGlvbmFsUGFyYW1zOiBhbnlbXSkge1xuXHRcdGNvbnN0IGN0eCA9IG9wdGlvbmFsUGFyYW1zWzBdO1xuXHRcdG5lc3RMb2dnZXIud2FybihjdHggKyAnOiAnICsgbWVzc2FnZSk7XG5cdH1cblxuXHQvKipcbiAgICogV3JpdGUgYSAnZGVidWcnIGxldmVsIGxvZy5cbiAgICovXG5cdGRlYnVnPyhtZXNzYWdlOiBhbnksIC4uLm9wdGlvbmFsUGFyYW1zOiBhbnlbXSkge1xuXHRcdGlmIChwcm9jZXNzLmVudi5OT0RFX0VOViA9PT0gJ3Byb2R1Y3Rpb24nKSByZXR1cm47XG5cdFx0Y29uc3QgY3R4ID0gb3B0aW9uYWxQYXJhbXNbMF07XG5cdFx0bmVzdExvZ2dlci5kZWJ1ZyhjdHggKyAnOiAnICsgbWVzc2FnZSk7XG5cdH1cblxuXHQvKipcbiAgICogV3JpdGUgYSAndmVyYm9zZScgbGV2ZWwgbG9nLlxuICAgKi9cblx0dmVyYm9zZT8obWVzc2FnZTogYW55LCAuLi5vcHRpb25hbFBhcmFtczogYW55W10pIHtcblx0XHRpZiAocHJvY2Vzcy5lbnYuTk9ERV9FTlYgPT09ICdwcm9kdWN0aW9uJykgcmV0dXJuO1xuXHRcdGNvbnN0IGN0eCA9IG9wdGlvbmFsUGFyYW1zWzBdO1xuXHRcdG5lc3RMb2dnZXIuZGVidWcoY3R4ICsgJzogJyArIG1lc3NhZ2UpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiTG9nZ2VyIiwibG9nZ2VyIiwibmVzdExvZ2dlciIsImNyZWF0ZVN1YkxvZ2dlciIsIk5lc3RMb2dnZXIiLCJsb2ciLCJtZXNzYWdlIiwib3B0aW9uYWxQYXJhbXMiLCJjdHgiLCJpbmZvIiwiZXJyb3IiLCJ3YXJuIiwiZGVidWciLCJwcm9jZXNzIiwiZW52IiwiTk9ERV9FTlYiLCJ2ZXJib3NlIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FHRCxPQUFPQSxZQUFZLGNBQWM7QUFFakMsTUFBTUMsU0FBUyxJQUFJRCxPQUFPLFFBQVE7QUFDbEMsTUFBTUUsYUFBYUQsT0FBT0UsZUFBZSxDQUFDLFFBQVE7QUFFbEQsT0FBTyxNQUFNQztJQUNaOztHQUVFLEdBQ0ZDLElBQUlDLE9BQVksRUFBRSxHQUFHQyxjQUFxQixFQUFFO1FBQzNDLE1BQU1DLE1BQU1ELGNBQWMsQ0FBQyxFQUFFO1FBQzdCTCxXQUFXTyxJQUFJLENBQUNELE1BQU0sT0FBT0Y7SUFDOUI7SUFFQTs7R0FFRSxHQUNGSSxNQUFNSixPQUFZLEVBQUUsR0FBR0MsY0FBcUIsRUFBRTtRQUM3QyxNQUFNQyxNQUFNRCxjQUFjLENBQUMsRUFBRTtRQUM3QkwsV0FBV1EsS0FBSyxDQUFDRixNQUFNLE9BQU9GO0lBQy9CO0lBRUE7O0dBRUUsR0FDRkssS0FBS0wsT0FBWSxFQUFFLEdBQUdDLGNBQXFCLEVBQUU7UUFDNUMsTUFBTUMsTUFBTUQsY0FBYyxDQUFDLEVBQUU7UUFDN0JMLFdBQVdTLElBQUksQ0FBQ0gsTUFBTSxPQUFPRjtJQUM5QjtJQUVBOztHQUVFLEdBQ0ZNLE1BQU9OLE9BQVksRUFBRSxHQUFHQyxjQUFxQixFQUFFO1FBQzlDLElBQUlNLFFBQVFDLEdBQUcsQ0FBQ0MsUUFBUSxLQUFLLGNBQWM7UUFDM0MsTUFBTVAsTUFBTUQsY0FBYyxDQUFDLEVBQUU7UUFDN0JMLFdBQVdVLEtBQUssQ0FBQ0osTUFBTSxPQUFPRjtJQUMvQjtJQUVBOztHQUVFLEdBQ0ZVLFFBQVNWLE9BQVksRUFBRSxHQUFHQyxjQUFxQixFQUFFO1FBQ2hELElBQUlNLFFBQVFDLEdBQUcsQ0FBQ0MsUUFBUSxLQUFLLGNBQWM7UUFDM0MsTUFBTVAsTUFBTUQsY0FBYyxDQUFDLEVBQUU7UUFDN0JMLFdBQVdVLEtBQUssQ0FBQ0osTUFBTSxPQUFPRjtJQUMvQjtBQUNEIn0=