/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ // https://github.com/andreypopp/autobind-decorator
/**
 * Return a descriptor removing the value and returning a getter
 * The getter will return a .bind version of the function
 * and memoize the result against a symbol on the instance
 */ // eslint-disable-next-line @typescript-eslint/no-explicit-any
export function bindThis(target, key, descriptor) {
    const fn = descriptor.value;
    if (typeof fn !== 'function') {
        throw new TypeError(`@bindThis decorator can only be applied to methods not: ${typeof fn}`);
    }
    return {
        configurable: true,
        get () {
            // eslint-disable-next-line no-prototype-builtins
            if (this === target.prototype || this.hasOwnProperty(key)) {
                return fn;
            }
            const boundFn = fn.bind(this);
            Reflect.defineProperty(this, key, {
                value: boundFn,
                configurable: true,
                writable: true
            });
            return boundFn;
        }
    };
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uL3NyYy9kZWNvcmF0b3JzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG4vLyBodHRwczovL2dpdGh1Yi5jb20vYW5kcmV5cG9wcC9hdXRvYmluZC1kZWNvcmF0b3JcblxuLyoqXG4gKiBSZXR1cm4gYSBkZXNjcmlwdG9yIHJlbW92aW5nIHRoZSB2YWx1ZSBhbmQgcmV0dXJuaW5nIGEgZ2V0dGVyXG4gKiBUaGUgZ2V0dGVyIHdpbGwgcmV0dXJuIGEgLmJpbmQgdmVyc2lvbiBvZiB0aGUgZnVuY3Rpb25cbiAqIGFuZCBtZW1vaXplIHRoZSByZXN1bHQgYWdhaW5zdCBhIHN5bWJvbCBvbiB0aGUgaW5zdGFuY2VcbiAqL1xuLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby1leHBsaWNpdC1hbnlcbmV4cG9ydCBmdW5jdGlvbiBiaW5kVGhpcyh0YXJnZXQ6IGFueSwga2V5OiBzdHJpbmcsIGRlc2NyaXB0b3I6IGFueSkge1xuXHRjb25zdCBmbiA9IGRlc2NyaXB0b3IudmFsdWU7XG5cblx0aWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuXHRcdHRocm93IG5ldyBUeXBlRXJyb3IoYEBiaW5kVGhpcyBkZWNvcmF0b3IgY2FuIG9ubHkgYmUgYXBwbGllZCB0byBtZXRob2RzIG5vdDogJHt0eXBlb2YgZm59YCk7XG5cdH1cblxuXHRyZXR1cm4ge1xuXHRcdGNvbmZpZ3VyYWJsZTogdHJ1ZSxcblx0XHRnZXQoKSB7XG5cdFx0XHQvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgbm8tcHJvdG90eXBlLWJ1aWx0aW5zXG5cdFx0XHRpZiAodGhpcyA9PT0gdGFyZ2V0LnByb3RvdHlwZSB8fCB0aGlzLmhhc093blByb3BlcnR5KGtleSkpIHtcblx0XHRcdFx0cmV0dXJuIGZuO1xuXHRcdFx0fVxuXG5cdFx0XHRjb25zdCBib3VuZEZuID0gZm4uYmluZCh0aGlzKTtcblx0XHRcdFJlZmxlY3QuZGVmaW5lUHJvcGVydHkodGhpcywga2V5LCB7XG5cdFx0XHRcdHZhbHVlOiBib3VuZEZuLFxuXHRcdFx0XHRjb25maWd1cmFibGU6IHRydWUsXG5cdFx0XHRcdHdyaXRhYmxlOiB0cnVlLFxuXHRcdFx0fSk7XG5cblx0XHRcdHJldHVybiBib3VuZEZuO1xuXHRcdH0sXG5cdH07XG59XG4iXSwibmFtZXMiOlsiYmluZFRoaXMiLCJ0YXJnZXQiLCJrZXkiLCJkZXNjcmlwdG9yIiwiZm4iLCJ2YWx1ZSIsIlR5cGVFcnJvciIsImNvbmZpZ3VyYWJsZSIsImdldCIsInByb3RvdHlwZSIsImhhc093blByb3BlcnR5IiwiYm91bmRGbiIsImJpbmQiLCJSZWZsZWN0IiwiZGVmaW5lUHJvcGVydHkiLCJ3cml0YWJsZSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsbURBQW1EO0FBRW5EOzs7O0NBSUMsR0FDRCw4REFBOEQ7QUFDOUQsT0FBTyxTQUFTQSxTQUFTQyxNQUFXLEVBQUVDLEdBQVcsRUFBRUMsVUFBZTtJQUNqRSxNQUFNQyxLQUFLRCxXQUFXRSxLQUFLO0lBRTNCLElBQUksT0FBT0QsT0FBTyxZQUFZO1FBQzdCLE1BQU0sSUFBSUUsVUFBVSxDQUFDLHdEQUF3RCxFQUFFLE9BQU9GLElBQUk7SUFDM0Y7SUFFQSxPQUFPO1FBQ05HLGNBQWM7UUFDZEM7WUFDQyxpREFBaUQ7WUFDakQsSUFBSSxJQUFJLEtBQUtQLE9BQU9RLFNBQVMsSUFBSSxJQUFJLENBQUNDLGNBQWMsQ0FBQ1IsTUFBTTtnQkFDMUQsT0FBT0U7WUFDUjtZQUVBLE1BQU1PLFVBQVVQLEdBQUdRLElBQUksQ0FBQyxJQUFJO1lBQzVCQyxRQUFRQyxjQUFjLENBQUMsSUFBSSxFQUFFWixLQUFLO2dCQUNqQ0csT0FBT007Z0JBQ1BKLGNBQWM7Z0JBQ2RRLFVBQVU7WUFDWDtZQUVBLE9BQU9KO1FBQ1I7SUFDRDtBQUNEIn0=