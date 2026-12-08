/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /**
 * Count the number of elements that satisfy the predicate
 */ export function countIf(f, xs) {
    return xs.filter(f).length;
}
/**
 * Count the number of elements that is equal to the element
 */ export function count(a, xs) {
    return countIf((x)=>x === a, xs);
}
/**
 * Concatenate an array of arrays
 */ export function concat(xss) {
    return [].concat(...xss);
}
/**
 * Intersperse the element between the elements of the array
 * @param sep The element to be interspersed
 */ export function intersperse(sep, xs) {
    return concat(xs.map((x)=>[
            sep,
            x
        ])).slice(1);
}
/**
 * Returns the array of elements that is not equal to the element
 */ export function erase(a, xs) {
    return xs.filter((x)=>x !== a);
}
/**
 * Finds the array of all elements in the first array not contained in the second array.
 * The order of result values are determined by the first array.
 */ export function difference(xs, ys) {
    return xs.filter((x)=>!ys.includes(x));
}
/**
 * Remove all but the first element from every group of equivalent elements
 */ export function unique(xs) {
    return [
        ...new Set(xs)
    ];
}
export function sum(xs) {
    return xs.reduce((a, b)=>a + b, 0);
}
export function maximum(xs) {
    return Math.max(...xs);
}
/**
 * Compare two arrays by lexicographical order
 */ export function lessThan(xs, ys) {
    for(let i = 0; i < Math.min(xs.length, ys.length); i++){
        if (xs[i] < ys[i]) return true;
        if (xs[i] > ys[i]) return false;
    }
    return xs.length < ys.length;
}
/**
 * Returns the longest prefix of elements that satisfy the predicate
 */ export function takeWhile(f, xs) {
    const ys = [];
    for (const x of xs){
        if (f(x)) {
            ys.push(x);
        } else {
            break;
        }
    }
    return ys;
}
export function cumulativeSum(xs) {
    const ys = Array.from(xs); // deep copy
    for(let i = 1; i < ys.length; i++)ys[i] += ys[i - 1];
    return ys;
}
export function toArray(x) {
    return Array.isArray(x) ? x : x != null ? [
        x
    ] : [];
}
export function toSingle(x) {
    return Array.isArray(x) ? x[0] : x;
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9taXNjL3ByZWx1ZGUvYXJyYXkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IEVuZG9SZWxhdGlvbiwgUHJlZGljYXRlIH0gZnJvbSAnLi9yZWxhdGlvbi5qcyc7XG5cbi8qKlxuICogQ291bnQgdGhlIG51bWJlciBvZiBlbGVtZW50cyB0aGF0IHNhdGlzZnkgdGhlIHByZWRpY2F0ZVxuICovXG5cbmV4cG9ydCBmdW5jdGlvbiBjb3VudElmPFQ+KGY6IFByZWRpY2F0ZTxUPiwgeHM6IFRbXSk6IG51bWJlciB7XG5cdHJldHVybiB4cy5maWx0ZXIoZikubGVuZ3RoO1xufVxuXG4vKipcbiAqIENvdW50IHRoZSBudW1iZXIgb2YgZWxlbWVudHMgdGhhdCBpcyBlcXVhbCB0byB0aGUgZWxlbWVudFxuICovXG5leHBvcnQgZnVuY3Rpb24gY291bnQ8VD4oYTogVCwgeHM6IFRbXSk6IG51bWJlciB7XG5cdHJldHVybiBjb3VudElmKHggPT4geCA9PT0gYSwgeHMpO1xufVxuXG4vKipcbiAqIENvbmNhdGVuYXRlIGFuIGFycmF5IG9mIGFycmF5c1xuICovXG5leHBvcnQgZnVuY3Rpb24gY29uY2F0PFQ+KHhzczogVFtdW10pOiBUW10ge1xuXHRyZXR1cm4gKFtdIGFzIFRbXSkuY29uY2F0KC4uLnhzcyk7XG59XG5cbi8qKlxuICogSW50ZXJzcGVyc2UgdGhlIGVsZW1lbnQgYmV0d2VlbiB0aGUgZWxlbWVudHMgb2YgdGhlIGFycmF5XG4gKiBAcGFyYW0gc2VwIFRoZSBlbGVtZW50IHRvIGJlIGludGVyc3BlcnNlZFxuICovXG5leHBvcnQgZnVuY3Rpb24gaW50ZXJzcGVyc2U8VD4oc2VwOiBULCB4czogVFtdKTogVFtdIHtcblx0cmV0dXJuIGNvbmNhdCh4cy5tYXAoeCA9PiBbc2VwLCB4XSkpLnNsaWNlKDEpO1xufVxuXG4vKipcbiAqIFJldHVybnMgdGhlIGFycmF5IG9mIGVsZW1lbnRzIHRoYXQgaXMgbm90IGVxdWFsIHRvIHRoZSBlbGVtZW50XG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBlcmFzZTxUPihhOiBULCB4czogVFtdKTogVFtdIHtcblx0cmV0dXJuIHhzLmZpbHRlcih4ID0+IHggIT09IGEpO1xufVxuXG4vKipcbiAqIEZpbmRzIHRoZSBhcnJheSBvZiBhbGwgZWxlbWVudHMgaW4gdGhlIGZpcnN0IGFycmF5IG5vdCBjb250YWluZWQgaW4gdGhlIHNlY29uZCBhcnJheS5cbiAqIFRoZSBvcmRlciBvZiByZXN1bHQgdmFsdWVzIGFyZSBkZXRlcm1pbmVkIGJ5IHRoZSBmaXJzdCBhcnJheS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRpZmZlcmVuY2U8VD4oeHM6IFRbXSwgeXM6IFRbXSk6IFRbXSB7XG5cdHJldHVybiB4cy5maWx0ZXIoeCA9PiAheXMuaW5jbHVkZXMoeCkpO1xufVxuXG4vKipcbiAqIFJlbW92ZSBhbGwgYnV0IHRoZSBmaXJzdCBlbGVtZW50IGZyb20gZXZlcnkgZ3JvdXAgb2YgZXF1aXZhbGVudCBlbGVtZW50c1xuICovXG5leHBvcnQgZnVuY3Rpb24gdW5pcXVlPFQ+KHhzOiBUW10pOiBUW10ge1xuXHRyZXR1cm4gWy4uLm5ldyBTZXQoeHMpXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHN1bSh4czogbnVtYmVyW10pOiBudW1iZXIge1xuXHRyZXR1cm4geHMucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXhpbXVtKHhzOiBudW1iZXJbXSk6IG51bWJlciB7XG5cdHJldHVybiBNYXRoLm1heCguLi54cyk7XG59XG5cbi8qKlxuICogQ29tcGFyZSB0d28gYXJyYXlzIGJ5IGxleGljb2dyYXBoaWNhbCBvcmRlclxuICovXG5leHBvcnQgZnVuY3Rpb24gbGVzc1RoYW4oeHM6IG51bWJlcltdLCB5czogbnVtYmVyW10pOiBib29sZWFuIHtcblx0Zm9yIChsZXQgaSA9IDA7IGkgPCBNYXRoLm1pbih4cy5sZW5ndGgsIHlzLmxlbmd0aCk7IGkrKykge1xuXHRcdGlmICh4c1tpXSA8IHlzW2ldKSByZXR1cm4gdHJ1ZTtcblx0XHRpZiAoeHNbaV0gPiB5c1tpXSkgcmV0dXJuIGZhbHNlO1xuXHR9XG5cdHJldHVybiB4cy5sZW5ndGggPCB5cy5sZW5ndGg7XG59XG5cbi8qKlxuICogUmV0dXJucyB0aGUgbG9uZ2VzdCBwcmVmaXggb2YgZWxlbWVudHMgdGhhdCBzYXRpc2Z5IHRoZSBwcmVkaWNhdGVcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHRha2VXaGlsZTxUPihmOiBQcmVkaWNhdGU8VD4sIHhzOiBUW10pOiBUW10ge1xuXHRjb25zdCB5cyA9IFtdO1xuXHRmb3IgKGNvbnN0IHggb2YgeHMpIHtcblx0XHRpZiAoZih4KSkge1xuXHRcdFx0eXMucHVzaCh4KTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0YnJlYWs7XG5cdFx0fVxuXHR9XG5cdHJldHVybiB5cztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGN1bXVsYXRpdmVTdW0oeHM6IG51bWJlcltdKTogbnVtYmVyW10ge1xuXHRjb25zdCB5cyA9IEFycmF5LmZyb20oeHMpOyAvLyBkZWVwIGNvcHlcblx0Zm9yIChsZXQgaSA9IDE7IGkgPCB5cy5sZW5ndGg7IGkrKykgeXNbaV0gKz0geXNbaSAtIDFdO1xuXHRyZXR1cm4geXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b0FycmF5PFQ+KHg6IFQgfCBUW10gfCB1bmRlZmluZWQpOiBUW10ge1xuXHRyZXR1cm4gQXJyYXkuaXNBcnJheSh4KSA/IHggOiB4ICE9IG51bGwgPyBbeF0gOiBbXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvU2luZ2xlPFQ+KHg6IFQgfCBUW10gfCB1bmRlZmluZWQpOiBUIHwgdW5kZWZpbmVkIHtcblx0cmV0dXJuIEFycmF5LmlzQXJyYXkoeCkgPyB4WzBdIDogeDtcbn1cbiJdLCJuYW1lcyI6WyJjb3VudElmIiwiZiIsInhzIiwiZmlsdGVyIiwibGVuZ3RoIiwiY291bnQiLCJhIiwieCIsImNvbmNhdCIsInhzcyIsImludGVyc3BlcnNlIiwic2VwIiwibWFwIiwic2xpY2UiLCJlcmFzZSIsImRpZmZlcmVuY2UiLCJ5cyIsImluY2x1ZGVzIiwidW5pcXVlIiwiU2V0Iiwic3VtIiwicmVkdWNlIiwiYiIsIm1heGltdW0iLCJNYXRoIiwibWF4IiwibGVzc1RoYW4iLCJpIiwibWluIiwidGFrZVdoaWxlIiwicHVzaCIsImN1bXVsYXRpdmVTdW0iLCJBcnJheSIsImZyb20iLCJ0b0FycmF5IiwiaXNBcnJheSIsInRvU2luZ2xlIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FJRDs7Q0FFQyxHQUVELE9BQU8sU0FBU0EsUUFBV0MsQ0FBZSxFQUFFQyxFQUFPO0lBQ2xELE9BQU9BLEdBQUdDLE1BQU0sQ0FBQ0YsR0FBR0csTUFBTTtBQUMzQjtBQUVBOztDQUVDLEdBQ0QsT0FBTyxTQUFTQyxNQUFTQyxDQUFJLEVBQUVKLEVBQU87SUFDckMsT0FBT0YsUUFBUU8sQ0FBQUEsSUFBS0EsTUFBTUQsR0FBR0o7QUFDOUI7QUFFQTs7Q0FFQyxHQUNELE9BQU8sU0FBU00sT0FBVUMsR0FBVTtJQUNuQyxPQUFPLEFBQUMsRUFBRSxDQUFTRCxNQUFNLElBQUlDO0FBQzlCO0FBRUE7OztDQUdDLEdBQ0QsT0FBTyxTQUFTQyxZQUFlQyxHQUFNLEVBQUVULEVBQU87SUFDN0MsT0FBT00sT0FBT04sR0FBR1UsR0FBRyxDQUFDTCxDQUFBQSxJQUFLO1lBQUNJO1lBQUtKO1NBQUUsR0FBR00sS0FBSyxDQUFDO0FBQzVDO0FBRUE7O0NBRUMsR0FDRCxPQUFPLFNBQVNDLE1BQVNSLENBQUksRUFBRUosRUFBTztJQUNyQyxPQUFPQSxHQUFHQyxNQUFNLENBQUNJLENBQUFBLElBQUtBLE1BQU1EO0FBQzdCO0FBRUE7OztDQUdDLEdBQ0QsT0FBTyxTQUFTUyxXQUFjYixFQUFPLEVBQUVjLEVBQU87SUFDN0MsT0FBT2QsR0FBR0MsTUFBTSxDQUFDSSxDQUFBQSxJQUFLLENBQUNTLEdBQUdDLFFBQVEsQ0FBQ1Y7QUFDcEM7QUFFQTs7Q0FFQyxHQUNELE9BQU8sU0FBU1csT0FBVWhCLEVBQU87SUFDaEMsT0FBTztXQUFJLElBQUlpQixJQUFJakI7S0FBSTtBQUN4QjtBQUVBLE9BQU8sU0FBU2tCLElBQUlsQixFQUFZO0lBQy9CLE9BQU9BLEdBQUdtQixNQUFNLENBQUMsQ0FBQ2YsR0FBR2dCLElBQU1oQixJQUFJZ0IsR0FBRztBQUNuQztBQUVBLE9BQU8sU0FBU0MsUUFBUXJCLEVBQVk7SUFDbkMsT0FBT3NCLEtBQUtDLEdBQUcsSUFBSXZCO0FBQ3BCO0FBRUE7O0NBRUMsR0FDRCxPQUFPLFNBQVN3QixTQUFTeEIsRUFBWSxFQUFFYyxFQUFZO0lBQ2xELElBQUssSUFBSVcsSUFBSSxHQUFHQSxJQUFJSCxLQUFLSSxHQUFHLENBQUMxQixHQUFHRSxNQUFNLEVBQUVZLEdBQUdaLE1BQU0sR0FBR3VCLElBQUs7UUFDeEQsSUFBSXpCLEVBQUUsQ0FBQ3lCLEVBQUUsR0FBR1gsRUFBRSxDQUFDVyxFQUFFLEVBQUUsT0FBTztRQUMxQixJQUFJekIsRUFBRSxDQUFDeUIsRUFBRSxHQUFHWCxFQUFFLENBQUNXLEVBQUUsRUFBRSxPQUFPO0lBQzNCO0lBQ0EsT0FBT3pCLEdBQUdFLE1BQU0sR0FBR1ksR0FBR1osTUFBTTtBQUM3QjtBQUVBOztDQUVDLEdBQ0QsT0FBTyxTQUFTeUIsVUFBYTVCLENBQWUsRUFBRUMsRUFBTztJQUNwRCxNQUFNYyxLQUFLLEVBQUU7SUFDYixLQUFLLE1BQU1ULEtBQUtMLEdBQUk7UUFDbkIsSUFBSUQsRUFBRU0sSUFBSTtZQUNUUyxHQUFHYyxJQUFJLENBQUN2QjtRQUNULE9BQU87WUFDTjtRQUNEO0lBQ0Q7SUFDQSxPQUFPUztBQUNSO0FBRUEsT0FBTyxTQUFTZSxjQUFjN0IsRUFBWTtJQUN6QyxNQUFNYyxLQUFLZ0IsTUFBTUMsSUFBSSxDQUFDL0IsS0FBSyxZQUFZO0lBQ3ZDLElBQUssSUFBSXlCLElBQUksR0FBR0EsSUFBSVgsR0FBR1osTUFBTSxFQUFFdUIsSUFBS1gsRUFBRSxDQUFDVyxFQUFFLElBQUlYLEVBQUUsQ0FBQ1csSUFBSSxFQUFFO0lBQ3RELE9BQU9YO0FBQ1I7QUFFQSxPQUFPLFNBQVNrQixRQUFXM0IsQ0FBc0I7SUFDaEQsT0FBT3lCLE1BQU1HLE9BQU8sQ0FBQzVCLEtBQUtBLElBQUlBLEtBQUssT0FBTztRQUFDQTtLQUFFLEdBQUcsRUFBRTtBQUNuRDtBQUVBLE9BQU8sU0FBUzZCLFNBQVk3QixDQUFzQjtJQUNqRCxPQUFPeUIsTUFBTUcsT0FBTyxDQUFDNUIsS0FBS0EsQ0FBQyxDQUFDLEVBQUUsR0FBR0E7QUFDbEMifQ==