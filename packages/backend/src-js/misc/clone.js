/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ // structredCloneが遅いため
// SEE: http://var.blog.jp/archives/86038606.html
export function deepClone(x) {
    if (typeof x === 'object') {
        if (x === null) return x;
        if (Array.isArray(x)) return x.map(deepClone);
        const obj = {};
        for (const [k, v] of Object.entries(x)){
            obj[k] = v === undefined ? undefined : deepClone(v);
        }
        return obj;
    } else {
        return x;
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2Nsb25lLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG4vLyBzdHJ1Y3RyZWRDbG9uZeOBjOmBheOBhOOBn+OCgVxuLy8gU0VFOiBodHRwOi8vdmFyLmJsb2cuanAvYXJjaGl2ZXMvODYwMzg2MDYuaHRtbFxuXG50eXBlIENsb25lYWJsZSA9IHN0cmluZyB8IG51bWJlciB8IGJvb2xlYW4gfCBudWxsIHwgdW5kZWZpbmVkIHwgeyBba2V5OiBzdHJpbmddOiBDbG9uZWFibGUgfSB8IENsb25lYWJsZVtdO1xuXG5leHBvcnQgZnVuY3Rpb24gZGVlcENsb25lPFQgZXh0ZW5kcyBDbG9uZWFibGU+KHg6IFQpOiBUIHtcblx0aWYgKHR5cGVvZiB4ID09PSAnb2JqZWN0Jykge1xuXHRcdGlmICh4ID09PSBudWxsKSByZXR1cm4geDtcblx0XHRpZiAoQXJyYXkuaXNBcnJheSh4KSkgcmV0dXJuIHgubWFwKGRlZXBDbG9uZSkgYXMgVDtcblx0XHRjb25zdCBvYmogPSB7fSBhcyBSZWNvcmQ8c3RyaW5nLCBDbG9uZWFibGU+O1xuXHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHgpKSB7XG5cdFx0XHRvYmpba10gPSB2ID09PSB1bmRlZmluZWQgPyB1bmRlZmluZWQgOiBkZWVwQ2xvbmUodik7XG5cdFx0fVxuXHRcdHJldHVybiBvYmogYXMgVDtcblx0fSBlbHNlIHtcblx0XHRyZXR1cm4geDtcblx0fVxufVxuIl0sIm5hbWVzIjpbImRlZXBDbG9uZSIsIngiLCJBcnJheSIsImlzQXJyYXkiLCJtYXAiLCJvYmoiLCJrIiwidiIsIk9iamVjdCIsImVudHJpZXMiLCJ1bmRlZmluZWQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELHNCQUFzQjtBQUN0QixpREFBaUQ7QUFJakQsT0FBTyxTQUFTQSxVQUErQkMsQ0FBSTtJQUNsRCxJQUFJLE9BQU9BLE1BQU0sVUFBVTtRQUMxQixJQUFJQSxNQUFNLE1BQU0sT0FBT0E7UUFDdkIsSUFBSUMsTUFBTUMsT0FBTyxDQUFDRixJQUFJLE9BQU9BLEVBQUVHLEdBQUcsQ0FBQ0o7UUFDbkMsTUFBTUssTUFBTSxDQUFDO1FBQ2IsS0FBSyxNQUFNLENBQUNDLEdBQUdDLEVBQUUsSUFBSUMsT0FBT0MsT0FBTyxDQUFDUixHQUFJO1lBQ3ZDSSxHQUFHLENBQUNDLEVBQUUsR0FBR0MsTUFBTUcsWUFBWUEsWUFBWVYsVUFBVU87UUFDbEQ7UUFDQSxPQUFPRjtJQUNSLE9BQU87UUFDTixPQUFPSjtJQUNSO0FBQ0QifQ==