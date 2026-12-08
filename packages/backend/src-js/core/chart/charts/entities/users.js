/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'users';
export const schema = {
    'local.total': {
        accumulate: true
    },
    'local.inc': {
        range: 'small'
    },
    'local.dec': {
        range: 'small'
    },
    'remote.total': {
        accumulate: true
    },
    'remote.inc': {
        range: 'small'
    },
    'remote.dec': {
        range: 'small'
    }
};
export const entity = Chart.schemaToEntity(name, schema);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy91c2Vycy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IENoYXJ0IGZyb20gJy4uLy4uL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgbmFtZSA9ICd1c2Vycyc7XG5cbmV4cG9ydCBjb25zdCBzY2hlbWEgPSB7XG5cdCdsb2NhbC50b3RhbCc6IHsgYWNjdW11bGF0ZTogdHJ1ZSB9LFxuXHQnbG9jYWwuaW5jJzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQnbG9jYWwuZGVjJzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQncmVtb3RlLnRvdGFsJzogeyBhY2N1bXVsYXRlOiB0cnVlIH0sXG5cdCdyZW1vdGUuaW5jJzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQncmVtb3RlLmRlYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBlbnRpdHkgPSBDaGFydC5zY2hlbWFUb0VudGl0eShuYW1lLCBzY2hlbWEpO1xuIl0sIm5hbWVzIjpbIkNoYXJ0IiwibmFtZSIsInNjaGVtYSIsImFjY3VtdWxhdGUiLCJyYW5nZSIsImVudGl0eSIsInNjaGVtYVRvRW50aXR5Il0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxXQUFXLGdCQUFnQjtBQUVsQyxPQUFPLE1BQU1DLE9BQU8sUUFBUTtBQUU1QixPQUFPLE1BQU1DLFNBQVM7SUFDckIsZUFBZTtRQUFFQyxZQUFZO0lBQUs7SUFDbEMsYUFBYTtRQUFFQyxPQUFPO0lBQVE7SUFDOUIsYUFBYTtRQUFFQSxPQUFPO0lBQVE7SUFDOUIsZ0JBQWdCO1FBQUVELFlBQVk7SUFBSztJQUNuQyxjQUFjO1FBQUVDLE9BQU87SUFBUTtJQUMvQixjQUFjO1FBQUVBLE9BQU87SUFBUTtBQUNoQyxFQUFXO0FBRVgsT0FBTyxNQUFNQyxTQUFTTCxNQUFNTSxjQUFjLENBQUNMLE1BQU1DLFFBQVEifQ==