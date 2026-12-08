/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /**
 * itemsの中でkey関数が返す値が重複しないようにした配列を返す
 * @param items 重複を除去したい配列
 * @param key 重複判定に使うキーを返す関数
 * @returns 重複を除去した配列
 */ export function uniqueByKey(items, key) {
    const map = new Map();
    for (const item of items){
        const k = key(item);
        if (!map.has(k)) {
            map.set(k, item);
        }
    }
    return [
        ...map.values()
    ];
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL3VuaXF1ZS1ieS1rZXkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbi8qKlxuICogaXRlbXPjga7kuK3jgadrZXnplqLmlbDjgYzov5TjgZnlgKTjgYzph43opIfjgZfjgarjgYTjgojjgYbjgavjgZfjgZ/phY3liJfjgpLov5TjgZlcbiAqIEBwYXJhbSBpdGVtcyDph43opIfjgpLpmaTljrvjgZfjgZ/jgYTphY3liJdcbiAqIEBwYXJhbSBrZXkg6YeN6KSH5Yik5a6a44Gr5L2/44GG44Kt44O844KS6L+U44GZ6Zai5pWwXG4gKiBAcmV0dXJucyDph43opIfjgpLpmaTljrvjgZfjgZ/phY3liJdcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHVuaXF1ZUJ5S2V5PFRJdGVtLCBUS2V5ID0gc3RyaW5nPihpdGVtczogSXRlcmFibGU8VEl0ZW0+LCBrZXk6IChpdGVtOiBUSXRlbSkgPT4gVEtleSk6IFRJdGVtW10ge1xuXHRjb25zdCBtYXAgPSBuZXcgTWFwPFRLZXksIFRJdGVtPigpO1xuXHRmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlbXMpIHtcblx0XHRjb25zdCBrID0ga2V5KGl0ZW0pO1xuXHRcdGlmICghbWFwLmhhcyhrKSkge1xuXHRcdFx0bWFwLnNldChrLCBpdGVtKTtcblx0XHR9XG5cdH1cblx0cmV0dXJuIFsuLi5tYXAudmFsdWVzKCldO1xufVxuIl0sIm5hbWVzIjpbInVuaXF1ZUJ5S2V5IiwiaXRlbXMiLCJrZXkiLCJtYXAiLCJNYXAiLCJpdGVtIiwiayIsImhhcyIsInNldCIsInZhbHVlcyJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQ7Ozs7O0NBS0MsR0FDRCxPQUFPLFNBQVNBLFlBQWtDQyxLQUFzQixFQUFFQyxHQUEwQjtJQUNuRyxNQUFNQyxNQUFNLElBQUlDO0lBQ2hCLEtBQUssTUFBTUMsUUFBUUosTUFBTztRQUN6QixNQUFNSyxJQUFJSixJQUFJRztRQUNkLElBQUksQ0FBQ0YsSUFBSUksR0FBRyxDQUFDRCxJQUFJO1lBQ2hCSCxJQUFJSyxHQUFHLENBQUNGLEdBQUdEO1FBQ1o7SUFDRDtJQUNBLE9BQU87V0FBSUYsSUFBSU0sTUFBTTtLQUFHO0FBQ3pCIn0=