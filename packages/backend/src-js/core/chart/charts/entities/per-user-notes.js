/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'perUserNotes';
export const schema = {
    'total': {
        accumulate: true
    },
    'inc': {
        range: 'small'
    },
    'dec': {
        range: 'small'
    },
    'diffs.normal': {
        range: 'small'
    },
    'diffs.reply': {
        range: 'small'
    },
    'diffs.renote': {
        range: 'small'
    },
    'diffs.withFile': {
        range: 'small'
    }
};
export const entity = Chart.schemaToEntity(name, schema, true);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9wZXItdXNlci1ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IENoYXJ0IGZyb20gJy4uLy4uL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgbmFtZSA9ICdwZXJVc2VyTm90ZXMnO1xuXG5leHBvcnQgY29uc3Qgc2NoZW1hID0ge1xuXHQndG90YWwnOiB7IGFjY3VtdWxhdGU6IHRydWUgfSxcblx0J2luYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J2RlYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J2RpZmZzLm5vcm1hbCc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J2RpZmZzLnJlcGx5JzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQnZGlmZnMucmVub3RlJzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQnZGlmZnMud2l0aEZpbGUnOiB7IHJhbmdlOiAnc21hbGwnIH0sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgZW50aXR5ID0gQ2hhcnQuc2NoZW1hVG9FbnRpdHkobmFtZSwgc2NoZW1hLCB0cnVlKTtcbiJdLCJuYW1lcyI6WyJDaGFydCIsIm5hbWUiLCJzY2hlbWEiLCJhY2N1bXVsYXRlIiwicmFuZ2UiLCJlbnRpdHkiLCJzY2hlbWFUb0VudGl0eSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBT0EsV0FBVyxnQkFBZ0I7QUFFbEMsT0FBTyxNQUFNQyxPQUFPLGVBQWU7QUFFbkMsT0FBTyxNQUFNQyxTQUFTO0lBQ3JCLFNBQVM7UUFBRUMsWUFBWTtJQUFLO0lBQzVCLE9BQU87UUFBRUMsT0FBTztJQUFRO0lBQ3hCLE9BQU87UUFBRUEsT0FBTztJQUFRO0lBQ3hCLGdCQUFnQjtRQUFFQSxPQUFPO0lBQVE7SUFDakMsZUFBZTtRQUFFQSxPQUFPO0lBQVE7SUFDaEMsZ0JBQWdCO1FBQUVBLE9BQU87SUFBUTtJQUNqQyxrQkFBa0I7UUFBRUEsT0FBTztJQUFRO0FBQ3BDLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFNBQVNMLE1BQU1NLGNBQWMsQ0FBQ0wsTUFBTUMsUUFBUSxNQUFNIn0=