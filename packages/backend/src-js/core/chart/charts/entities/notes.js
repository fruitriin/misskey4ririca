/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'notes';
export const schema = {
    'local.total': {
        accumulate: true
    },
    'local.inc': {},
    'local.dec': {},
    'local.diffs.normal': {},
    'local.diffs.reply': {},
    'local.diffs.renote': {},
    'local.diffs.withFile': {},
    'remote.total': {
        accumulate: true
    },
    'remote.inc': {},
    'remote.dec': {},
    'remote.diffs.normal': {},
    'remote.diffs.reply': {},
    'remote.diffs.renote': {},
    'remote.diffs.withFile': {}
};
export const entity = Chart.schemaToEntity(name, schema);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9ub3Rlcy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IENoYXJ0IGZyb20gJy4uLy4uL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgbmFtZSA9ICdub3Rlcyc7XG5cbmV4cG9ydCBjb25zdCBzY2hlbWEgPSB7XG5cdCdsb2NhbC50b3RhbCc6IHsgYWNjdW11bGF0ZTogdHJ1ZSB9LFxuXHQnbG9jYWwuaW5jJzoge30sXG5cdCdsb2NhbC5kZWMnOiB7fSxcblx0J2xvY2FsLmRpZmZzLm5vcm1hbCc6IHt9LFxuXHQnbG9jYWwuZGlmZnMucmVwbHknOiB7fSxcblx0J2xvY2FsLmRpZmZzLnJlbm90ZSc6IHt9LFxuXHQnbG9jYWwuZGlmZnMud2l0aEZpbGUnOiB7fSxcblx0J3JlbW90ZS50b3RhbCc6IHsgYWNjdW11bGF0ZTogdHJ1ZSB9LFxuXHQncmVtb3RlLmluYyc6IHt9LFxuXHQncmVtb3RlLmRlYyc6IHt9LFxuXHQncmVtb3RlLmRpZmZzLm5vcm1hbCc6IHt9LFxuXHQncmVtb3RlLmRpZmZzLnJlcGx5Jzoge30sXG5cdCdyZW1vdGUuZGlmZnMucmVub3RlJzoge30sXG5cdCdyZW1vdGUuZGlmZnMud2l0aEZpbGUnOiB7fSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBlbnRpdHkgPSBDaGFydC5zY2hlbWFUb0VudGl0eShuYW1lLCBzY2hlbWEpO1xuIl0sIm5hbWVzIjpbIkNoYXJ0IiwibmFtZSIsInNjaGVtYSIsImFjY3VtdWxhdGUiLCJlbnRpdHkiLCJzY2hlbWFUb0VudGl0eSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBT0EsV0FBVyxnQkFBZ0I7QUFFbEMsT0FBTyxNQUFNQyxPQUFPLFFBQVE7QUFFNUIsT0FBTyxNQUFNQyxTQUFTO0lBQ3JCLGVBQWU7UUFBRUMsWUFBWTtJQUFLO0lBQ2xDLGFBQWEsQ0FBQztJQUNkLGFBQWEsQ0FBQztJQUNkLHNCQUFzQixDQUFDO0lBQ3ZCLHFCQUFxQixDQUFDO0lBQ3RCLHNCQUFzQixDQUFDO0lBQ3ZCLHdCQUF3QixDQUFDO0lBQ3pCLGdCQUFnQjtRQUFFQSxZQUFZO0lBQUs7SUFDbkMsY0FBYyxDQUFDO0lBQ2YsY0FBYyxDQUFDO0lBQ2YsdUJBQXVCLENBQUM7SUFDeEIsc0JBQXNCLENBQUM7SUFDdkIsdUJBQXVCLENBQUM7SUFDeEIseUJBQXlCLENBQUM7QUFDM0IsRUFBVztBQUVYLE9BQU8sTUFBTUMsU0FBU0osTUFBTUssY0FBYyxDQUFDSixNQUFNQyxRQUFRIn0=