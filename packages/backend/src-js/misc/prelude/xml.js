/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    '\'': '&apos;'
};
const beginingOfCDATA = '<![CDATA[';
const endOfCDATA = ']]>';
export function escapeValue(x) {
    let insideOfCDATA = false;
    let builder = '';
    for(let i = 0; i < x.length;){
        if (insideOfCDATA) {
            if (x.slice(i, i + beginingOfCDATA.length) === beginingOfCDATA) {
                insideOfCDATA = true;
                i += beginingOfCDATA.length;
            } else {
                builder += x[i++];
            }
        } else {
            if (x.slice(i, i + endOfCDATA.length) === endOfCDATA) {
                insideOfCDATA = false;
                i += endOfCDATA.length;
            } else {
                const b = x[i++];
                builder += map[b] || b;
            }
        }
    }
    return builder;
}
export function escapeAttribute(x) {
    return Object.entries(map).reduce((a, [k, v])=>a.replace(k, v), x);
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9taXNjL3ByZWx1ZGUveG1sLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5jb25zdCBtYXA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG5cdCcmJzogJyZhbXA7Jyxcblx0JzwnOiAnJmx0OycsXG5cdCc+JzogJyZndDsnLFxuXHQnXCInOiAnJnF1b3Q7Jyxcblx0J1xcJyc6ICcmYXBvczsnLFxufTtcblxuY29uc3QgYmVnaW5pbmdPZkNEQVRBID0gJzwhW0NEQVRBWyc7XG5jb25zdCBlbmRPZkNEQVRBID0gJ11dPic7XG5cbmV4cG9ydCBmdW5jdGlvbiBlc2NhcGVWYWx1ZSh4OiBzdHJpbmcpOiBzdHJpbmcge1xuXHRsZXQgaW5zaWRlT2ZDREFUQSA9IGZhbHNlO1xuXHRsZXQgYnVpbGRlciA9ICcnO1xuXHRmb3IgKFxuXHRcdGxldCBpID0gMDtcblx0XHRpIDwgeC5sZW5ndGg7XG5cdCkge1xuXHRcdGlmIChpbnNpZGVPZkNEQVRBKSB7XG5cdFx0XHRpZiAoeC5zbGljZShpLCBpICsgYmVnaW5pbmdPZkNEQVRBLmxlbmd0aCkgPT09IGJlZ2luaW5nT2ZDREFUQSkge1xuXHRcdFx0XHRpbnNpZGVPZkNEQVRBID0gdHJ1ZTtcblx0XHRcdFx0aSArPSBiZWdpbmluZ09mQ0RBVEEubGVuZ3RoO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0YnVpbGRlciArPSB4W2krK107XG5cdFx0XHR9XG5cdFx0fSBlbHNlIHtcblx0XHRcdGlmICh4LnNsaWNlKGksIGkgKyBlbmRPZkNEQVRBLmxlbmd0aCkgPT09IGVuZE9mQ0RBVEEpIHtcblx0XHRcdFx0aW5zaWRlT2ZDREFUQSA9IGZhbHNlO1xuXHRcdFx0XHRpICs9IGVuZE9mQ0RBVEEubGVuZ3RoO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Y29uc3QgYiA9IHhbaSsrXTtcblx0XHRcdFx0YnVpbGRlciArPSBtYXBbYl0gfHwgYjtcblx0XHRcdH1cblx0XHR9XG5cdH1cblx0cmV0dXJuIGJ1aWxkZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlc2NhcGVBdHRyaWJ1dGUoeDogc3RyaW5nKTogc3RyaW5nIHtcblx0cmV0dXJuIE9iamVjdC5lbnRyaWVzKG1hcCkucmVkdWNlKChhLCBbaywgdl0pID0+IGEucmVwbGFjZShrLCB2KSwgeCk7XG59XG4iXSwibmFtZXMiOlsibWFwIiwiYmVnaW5pbmdPZkNEQVRBIiwiZW5kT2ZDREFUQSIsImVzY2FwZVZhbHVlIiwieCIsImluc2lkZU9mQ0RBVEEiLCJidWlsZGVyIiwiaSIsImxlbmd0aCIsInNsaWNlIiwiYiIsImVzY2FwZUF0dHJpYnV0ZSIsIk9iamVjdCIsImVudHJpZXMiLCJyZWR1Y2UiLCJhIiwiayIsInYiLCJyZXBsYWNlIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxNQUFNQSxNQUE4QjtJQUNuQyxLQUFLO0lBQ0wsS0FBSztJQUNMLEtBQUs7SUFDTCxLQUFLO0lBQ0wsTUFBTTtBQUNQO0FBRUEsTUFBTUMsa0JBQWtCO0FBQ3hCLE1BQU1DLGFBQWE7QUFFbkIsT0FBTyxTQUFTQyxZQUFZQyxDQUFTO0lBQ3BDLElBQUlDLGdCQUFnQjtJQUNwQixJQUFJQyxVQUFVO0lBQ2QsSUFDQyxJQUFJQyxJQUFJLEdBQ1JBLElBQUlILEVBQUVJLE1BQU0sRUFDWDtRQUNELElBQUlILGVBQWU7WUFDbEIsSUFBSUQsRUFBRUssS0FBSyxDQUFDRixHQUFHQSxJQUFJTixnQkFBZ0JPLE1BQU0sTUFBTVAsaUJBQWlCO2dCQUMvREksZ0JBQWdCO2dCQUNoQkUsS0FBS04sZ0JBQWdCTyxNQUFNO1lBQzVCLE9BQU87Z0JBQ05GLFdBQVdGLENBQUMsQ0FBQ0csSUFBSTtZQUNsQjtRQUNELE9BQU87WUFDTixJQUFJSCxFQUFFSyxLQUFLLENBQUNGLEdBQUdBLElBQUlMLFdBQVdNLE1BQU0sTUFBTU4sWUFBWTtnQkFDckRHLGdCQUFnQjtnQkFDaEJFLEtBQUtMLFdBQVdNLE1BQU07WUFDdkIsT0FBTztnQkFDTixNQUFNRSxJQUFJTixDQUFDLENBQUNHLElBQUk7Z0JBQ2hCRCxXQUFXTixHQUFHLENBQUNVLEVBQUUsSUFBSUE7WUFDdEI7UUFDRDtJQUNEO0lBQ0EsT0FBT0o7QUFDUjtBQUVBLE9BQU8sU0FBU0ssZ0JBQWdCUCxDQUFTO0lBQ3hDLE9BQU9RLE9BQU9DLE9BQU8sQ0FBQ2IsS0FBS2MsTUFBTSxDQUFDLENBQUNDLEdBQUcsQ0FBQ0MsR0FBR0MsRUFBRSxHQUFLRixFQUFFRyxPQUFPLENBQUNGLEdBQUdDLElBQUliO0FBQ25FIn0=