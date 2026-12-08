/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /**
 * idとオブジェクトを分離する
 * @param input idまたはオブジェクトの配列
 * @returns idの配列とオブジェクトの配列
 */ export function splitIdAndObjects(input) {
    const ids = [];
    const objects = [];
    for (const item of input){
        if (typeof item === 'string') {
            ids.push(item);
        } else {
            objects.push(item);
        }
    }
    return {
        ids,
        objects
    };
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL3NwbGl0LWlkLWFuZC1vYmplY3RzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG4vKipcbiAqIGlk44Go44Kq44OW44K444Kn44Kv44OI44KS5YiG6Zui44GZ44KLXG4gKiBAcGFyYW0gaW5wdXQgaWTjgb7jgZ/jga/jgqrjg5bjgrjjgqfjgq/jg4jjga7phY3liJdcbiAqIEByZXR1cm5zIGlk44Gu6YWN5YiX44Go44Kq44OW44K444Kn44Kv44OI44Gu6YWN5YiXXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzcGxpdElkQW5kT2JqZWN0czxUIGV4dGVuZHMgeyBpZDogc3RyaW5nIH0+KGlucHV0OiAoVCB8IHN0cmluZylbXSk6IHsgaWRzOiBzdHJpbmdbXTsgb2JqZWN0czogVFtdIH0ge1xuXHRjb25zdCBpZHM6IHN0cmluZ1tdID0gW107XG5cdGNvbnN0IG9iamVjdHMgOiBUW10gPSBbXTtcblxuXHRmb3IgKGNvbnN0IGl0ZW0gb2YgaW5wdXQpIHtcblx0XHRpZiAodHlwZW9mIGl0ZW0gPT09ICdzdHJpbmcnKSB7XG5cdFx0XHRpZHMucHVzaChpdGVtKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0b2JqZWN0cy5wdXNoKGl0ZW0pO1xuXHRcdH1cblx0fVxuXG5cdHJldHVybiB7XG5cdFx0aWRzLFxuXHRcdG9iamVjdHMsXG5cdH07XG59XG4iXSwibmFtZXMiOlsic3BsaXRJZEFuZE9iamVjdHMiLCJpbnB1dCIsImlkcyIsIm9iamVjdHMiLCJpdGVtIiwicHVzaCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQ7Ozs7Q0FJQyxHQUNELE9BQU8sU0FBU0Esa0JBQTRDQyxLQUFxQjtJQUNoRixNQUFNQyxNQUFnQixFQUFFO0lBQ3hCLE1BQU1DLFVBQWdCLEVBQUU7SUFFeEIsS0FBSyxNQUFNQyxRQUFRSCxNQUFPO1FBQ3pCLElBQUksT0FBT0csU0FBUyxVQUFVO1lBQzdCRixJQUFJRyxJQUFJLENBQUNEO1FBQ1YsT0FBTztZQUNORCxRQUFRRSxJQUFJLENBQUNEO1FBQ2Q7SUFDRDtJQUVBLE9BQU87UUFDTkY7UUFDQUM7SUFDRDtBQUNEIn0=