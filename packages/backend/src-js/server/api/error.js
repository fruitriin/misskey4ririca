/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export class ApiError extends Error {
    message;
    code;
    id;
    kind;
    httpStatusCode;
    info;
    constructor(err, info){
        if (err == null) err = {
            message: 'Internal error occurred. Please contact us if the error persists.',
            code: 'INTERNAL_ERROR',
            id: '5d37dbcb-891e-41ca-a3d6-e690c97775ac',
            kind: 'server',
            httpStatusCode: 500
        };
        super(err.message);
        this.message = err.message;
        this.code = err.code;
        this.id = err.id;
        this.kind = err.kind ?? 'client';
        this.httpStatusCode = err.httpStatusCode;
        this.info = info;
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2Vycm9yLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG50eXBlIEUgPSB7IG1lc3NhZ2U6IHN0cmluZywgY29kZTogc3RyaW5nLCBpZDogc3RyaW5nLCBraW5kPzogJ2NsaWVudCcgfCAnc2VydmVyJyB8ICdwZXJtaXNzaW9uJywgaHR0cFN0YXR1c0NvZGU/OiBudW1iZXIgfTtcblxuZXhwb3J0IGNsYXNzIEFwaUVycm9yIGV4dGVuZHMgRXJyb3Ige1xuXHRwdWJsaWMgbWVzc2FnZTogc3RyaW5nO1xuXHRwdWJsaWMgY29kZTogc3RyaW5nO1xuXHRwdWJsaWMgaWQ6IHN0cmluZztcblx0cHVibGljIGtpbmQ6IHN0cmluZztcblx0cHVibGljIGh0dHBTdGF0dXNDb2RlPzogbnVtYmVyO1xuXHRwdWJsaWMgaW5mbz86IGFueTtcblxuXHRjb25zdHJ1Y3RvcihlcnI/OiBFIHwgbnVsbCB8IHVuZGVmaW5lZCwgaW5mbz86IGFueSB8IG51bGwgfCB1bmRlZmluZWQpIHtcblx0XHRpZiAoZXJyID09IG51bGwpIGVyciA9IHtcblx0XHRcdG1lc3NhZ2U6ICdJbnRlcm5hbCBlcnJvciBvY2N1cnJlZC4gUGxlYXNlIGNvbnRhY3QgdXMgaWYgdGhlIGVycm9yIHBlcnNpc3RzLicsXG5cdFx0XHRjb2RlOiAnSU5URVJOQUxfRVJST1InLFxuXHRcdFx0aWQ6ICc1ZDM3ZGJjYi04OTFlLTQxY2EtYTNkNi1lNjkwYzk3Nzc1YWMnLFxuXHRcdFx0a2luZDogJ3NlcnZlcicsXG5cdFx0XHRodHRwU3RhdHVzQ29kZTogNTAwLFxuXHRcdH07XG5cblx0XHRzdXBlcihlcnIubWVzc2FnZSk7XG5cdFx0dGhpcy5tZXNzYWdlID0gZXJyLm1lc3NhZ2U7XG5cdFx0dGhpcy5jb2RlID0gZXJyLmNvZGU7XG5cdFx0dGhpcy5pZCA9IGVyci5pZDtcblx0XHR0aGlzLmtpbmQgPSBlcnIua2luZCA/PyAnY2xpZW50Jztcblx0XHR0aGlzLmh0dHBTdGF0dXNDb2RlID0gZXJyLmh0dHBTdGF0dXNDb2RlO1xuXHRcdHRoaXMuaW5mbyA9IGluZm87XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJBcGlFcnJvciIsIkVycm9yIiwibWVzc2FnZSIsImNvZGUiLCJpZCIsImtpbmQiLCJodHRwU3RhdHVzQ29kZSIsImluZm8iLCJlcnIiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUlELE9BQU8sTUFBTUEsaUJBQWlCQztJQUN0QkMsUUFBZ0I7SUFDaEJDLEtBQWE7SUFDYkMsR0FBVztJQUNYQyxLQUFhO0lBQ2JDLGVBQXdCO0lBQ3hCQyxLQUFXO0lBRWxCLFlBQVlDLEdBQTBCLEVBQUVELElBQTZCLENBQUU7UUFDdEUsSUFBSUMsT0FBTyxNQUFNQSxNQUFNO1lBQ3RCTixTQUFTO1lBQ1RDLE1BQU07WUFDTkMsSUFBSTtZQUNKQyxNQUFNO1lBQ05DLGdCQUFnQjtRQUNqQjtRQUVBLEtBQUssQ0FBQ0UsSUFBSU4sT0FBTztRQUNqQixJQUFJLENBQUNBLE9BQU8sR0FBR00sSUFBSU4sT0FBTztRQUMxQixJQUFJLENBQUNDLElBQUksR0FBR0ssSUFBSUwsSUFBSTtRQUNwQixJQUFJLENBQUNDLEVBQUUsR0FBR0ksSUFBSUosRUFBRTtRQUNoQixJQUFJLENBQUNDLElBQUksR0FBR0csSUFBSUgsSUFBSSxJQUFJO1FBQ3hCLElBQUksQ0FBQ0MsY0FBYyxHQUFHRSxJQUFJRixjQUFjO1FBQ3hDLElBQUksQ0FBQ0MsSUFBSSxHQUFHQTtJQUNiO0FBQ0QifQ==