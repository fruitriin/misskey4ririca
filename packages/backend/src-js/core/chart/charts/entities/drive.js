/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'drive';
export const schema = {
    'local.incCount': {},
    'local.incSize': {},
    'local.decCount': {},
    'local.decSize': {},
    'remote.incCount': {},
    'remote.incSize': {},
    'remote.decCount': {},
    'remote.decSize': {}
};
export const entity = Chart.schemaToEntity(name, schema);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9kcml2ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IENoYXJ0IGZyb20gJy4uLy4uL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgbmFtZSA9ICdkcml2ZSc7XG5cbmV4cG9ydCBjb25zdCBzY2hlbWEgPSB7XG5cdCdsb2NhbC5pbmNDb3VudCc6IHt9LFxuXHQnbG9jYWwuaW5jU2l6ZSc6IHt9LCAvLyBpbiBraWxvYnl0ZVxuXHQnbG9jYWwuZGVjQ291bnQnOiB7fSxcblx0J2xvY2FsLmRlY1NpemUnOiB7fSwgLy8gaW4ga2lsb2J5dGVcblx0J3JlbW90ZS5pbmNDb3VudCc6IHt9LFxuXHQncmVtb3RlLmluY1NpemUnOiB7fSwgLy8gaW4ga2lsb2J5dGVcblx0J3JlbW90ZS5kZWNDb3VudCc6IHt9LFxuXHQncmVtb3RlLmRlY1NpemUnOiB7fSwgLy8gaW4ga2lsb2J5dGVcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBlbnRpdHkgPSBDaGFydC5zY2hlbWFUb0VudGl0eShuYW1lLCBzY2hlbWEpO1xuIl0sIm5hbWVzIjpbIkNoYXJ0IiwibmFtZSIsInNjaGVtYSIsImVudGl0eSIsInNjaGVtYVRvRW50aXR5Il0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxXQUFXLGdCQUFnQjtBQUVsQyxPQUFPLE1BQU1DLE9BQU8sUUFBUTtBQUU1QixPQUFPLE1BQU1DLFNBQVM7SUFDckIsa0JBQWtCLENBQUM7SUFDbkIsaUJBQWlCLENBQUM7SUFDbEIsa0JBQWtCLENBQUM7SUFDbkIsaUJBQWlCLENBQUM7SUFDbEIsbUJBQW1CLENBQUM7SUFDcEIsa0JBQWtCLENBQUM7SUFDbkIsbUJBQW1CLENBQUM7SUFDcEIsa0JBQWtCLENBQUM7QUFDcEIsRUFBVztBQUVYLE9BQU8sTUFBTUMsU0FBU0gsTUFBTUksY0FBYyxDQUFDSCxNQUFNQyxRQUFRIn0=