/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'testIntersection';
export const schema = {
    'a': {
        uniqueIncrement: true
    },
    'b': {
        uniqueIncrement: true
    },
    'aAndB': {
        intersection: [
            'a',
            'b'
        ]
    }
};
export const entity = Chart.schemaToEntity(name, schema);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy90ZXN0LWludGVyc2VjdGlvbi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IENoYXJ0IGZyb20gJy4uLy4uL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgbmFtZSA9ICd0ZXN0SW50ZXJzZWN0aW9uJztcblxuZXhwb3J0IGNvbnN0IHNjaGVtYSA9IHtcblx0J2EnOiB7IHVuaXF1ZUluY3JlbWVudDogdHJ1ZSB9LFxuXHQnYic6IHsgdW5pcXVlSW5jcmVtZW50OiB0cnVlIH0sXG5cdCdhQW5kQic6IHsgaW50ZXJzZWN0aW9uOiBbJ2EnLCAnYiddIH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgZW50aXR5ID0gQ2hhcnQuc2NoZW1hVG9FbnRpdHkobmFtZSwgc2NoZW1hKTtcbiJdLCJuYW1lcyI6WyJDaGFydCIsIm5hbWUiLCJzY2hlbWEiLCJ1bmlxdWVJbmNyZW1lbnQiLCJpbnRlcnNlY3Rpb24iLCJlbnRpdHkiLCJzY2hlbWFUb0VudGl0eSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBT0EsV0FBVyxnQkFBZ0I7QUFFbEMsT0FBTyxNQUFNQyxPQUFPLG1CQUFtQjtBQUV2QyxPQUFPLE1BQU1DLFNBQVM7SUFDckIsS0FBSztRQUFFQyxpQkFBaUI7SUFBSztJQUM3QixLQUFLO1FBQUVBLGlCQUFpQjtJQUFLO0lBQzdCLFNBQVM7UUFBRUMsY0FBYztZQUFDO1lBQUs7U0FBSTtJQUFDO0FBQ3JDLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFNBQVNMLE1BQU1NLGNBQWMsQ0FBQ0wsTUFBTUMsUUFBUSJ9