/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as tmp from "tmp";
export function createTemp() {
    return new Promise((res, rej)=>{
        tmp.file((e, path, fd, cleanup)=>{
            if (e) return rej(e);
            res([
                path,
                process.env.NODE_ENV === 'production' ? cleanup : ()=>{}
            ]);
        });
    });
}
export function createTempDir() {
    return new Promise((res, rej)=>{
        tmp.dir({
            unsafeCleanup: true
        }, (e, path, cleanup)=>{
            if (e) return rej(e);
            res([
                path,
                process.env.NODE_ENV === 'production' ? cleanup : ()=>{}
            ]);
        });
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2NyZWF0ZS10ZW1wLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgKiBhcyB0bXAgZnJvbSAndG1wJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVRlbXAoKTogUHJvbWlzZTxbc3RyaW5nLCAoKSA9PiB2b2lkXT4ge1xuXHRyZXR1cm4gbmV3IFByb21pc2U8W3N0cmluZywgKCkgPT4gdm9pZF0+KChyZXMsIHJlaikgPT4ge1xuXHRcdHRtcC5maWxlKChlLCBwYXRoLCBmZCwgY2xlYW51cCkgPT4ge1xuXHRcdFx0aWYgKGUpIHJldHVybiByZWooZSk7XG5cdFx0XHRyZXMoW3BhdGgsIHByb2Nlc3MuZW52Lk5PREVfRU5WID09PSAncHJvZHVjdGlvbicgPyBjbGVhbnVwIDogKCkgPT4ge31dKTtcblx0XHR9KTtcblx0fSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVUZW1wRGlyKCk6IFByb21pc2U8W3N0cmluZywgKCkgPT4gdm9pZF0+IHtcblx0cmV0dXJuIG5ldyBQcm9taXNlPFtzdHJpbmcsICgpID0+IHZvaWRdPigocmVzLCByZWopID0+IHtcblx0XHR0bXAuZGlyKFxuXHRcdFx0e1xuXHRcdFx0XHR1bnNhZmVDbGVhbnVwOiB0cnVlLFxuXHRcdFx0fSxcblx0XHRcdChlLCBwYXRoLCBjbGVhbnVwKSA9PiB7XG5cdFx0XHRcdGlmIChlKSByZXR1cm4gcmVqKGUpO1xuXHRcdFx0XHRyZXMoW3BhdGgsIHByb2Nlc3MuZW52Lk5PREVfRU5WID09PSAncHJvZHVjdGlvbicgPyBjbGVhbnVwIDogKCkgPT4ge31dKTtcblx0XHRcdH0sXG5cdFx0KTtcblx0fSk7XG59XG4iXSwibmFtZXMiOlsidG1wIiwiY3JlYXRlVGVtcCIsIlByb21pc2UiLCJyZXMiLCJyZWoiLCJmaWxlIiwiZSIsInBhdGgiLCJmZCIsImNsZWFudXAiLCJwcm9jZXNzIiwiZW52IiwiTk9ERV9FTlYiLCJjcmVhdGVUZW1wRGlyIiwiZGlyIiwidW5zYWZlQ2xlYW51cCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsWUFBWUEsU0FBUyxNQUFNO0FBRTNCLE9BQU8sU0FBU0M7SUFDZixPQUFPLElBQUlDLFFBQThCLENBQUNDLEtBQUtDO1FBQzlDSixJQUFJSyxJQUFJLENBQUMsQ0FBQ0MsR0FBR0MsTUFBTUMsSUFBSUM7WUFDdEIsSUFBSUgsR0FBRyxPQUFPRixJQUFJRTtZQUNsQkgsSUFBSTtnQkFBQ0k7Z0JBQU1HLFFBQVFDLEdBQUcsQ0FBQ0MsUUFBUSxLQUFLLGVBQWVILFVBQVUsS0FBTzthQUFFO1FBQ3ZFO0lBQ0Q7QUFDRDtBQUVBLE9BQU8sU0FBU0k7SUFDZixPQUFPLElBQUlYLFFBQThCLENBQUNDLEtBQUtDO1FBQzlDSixJQUFJYyxHQUFHLENBQ047WUFDQ0MsZUFBZTtRQUNoQixHQUNBLENBQUNULEdBQUdDLE1BQU1FO1lBQ1QsSUFBSUgsR0FBRyxPQUFPRixJQUFJRTtZQUNsQkgsSUFBSTtnQkFBQ0k7Z0JBQU1HLFFBQVFDLEdBQUcsQ0FBQ0MsUUFBUSxLQUFLLGVBQWVILFVBQVUsS0FBTzthQUFFO1FBQ3ZFO0lBRUY7QUFDRCJ9