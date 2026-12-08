/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'perUserPv';
export const schema = {
    'upv.user': {
        uniqueIncrement: true,
        range: 'small'
    },
    'pv.user': {
        range: 'small'
    },
    'upv.visitor': {
        uniqueIncrement: true,
        range: 'small'
    },
    'pv.visitor': {
        range: 'small'
    }
};
export const entity = Chart.schemaToEntity(name, schema, true);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9wZXItdXNlci1wdi50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IENoYXJ0IGZyb20gJy4uLy4uL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgbmFtZSA9ICdwZXJVc2VyUHYnO1xuXG5leHBvcnQgY29uc3Qgc2NoZW1hID0ge1xuXHQndXB2LnVzZXInOiB7IHVuaXF1ZUluY3JlbWVudDogdHJ1ZSwgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J3B2LnVzZXInOiB7IHJhbmdlOiAnc21hbGwnIH0sXG5cdCd1cHYudmlzaXRvcic6IHsgdW5pcXVlSW5jcmVtZW50OiB0cnVlLCByYW5nZTogJ3NtYWxsJyB9LFxuXHQncHYudmlzaXRvcic6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBlbnRpdHkgPSBDaGFydC5zY2hlbWFUb0VudGl0eShuYW1lLCBzY2hlbWEsIHRydWUpO1xuIl0sIm5hbWVzIjpbIkNoYXJ0IiwibmFtZSIsInNjaGVtYSIsInVuaXF1ZUluY3JlbWVudCIsInJhbmdlIiwiZW50aXR5Iiwic2NoZW1hVG9FbnRpdHkiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFdBQVcsZ0JBQWdCO0FBRWxDLE9BQU8sTUFBTUMsT0FBTyxZQUFZO0FBRWhDLE9BQU8sTUFBTUMsU0FBUztJQUNyQixZQUFZO1FBQUVDLGlCQUFpQjtRQUFNQyxPQUFPO0lBQVE7SUFDcEQsV0FBVztRQUFFQSxPQUFPO0lBQVE7SUFDNUIsZUFBZTtRQUFFRCxpQkFBaUI7UUFBTUMsT0FBTztJQUFRO0lBQ3ZELGNBQWM7UUFBRUEsT0FBTztJQUFRO0FBQ2hDLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFNBQVNMLE1BQU1NLGNBQWMsQ0FBQ0wsTUFBTUMsUUFBUSxNQUFNIn0=