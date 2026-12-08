/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'activeUsers';
export const schema = {
    'readWrite': {
        intersection: [
            'read',
            'write'
        ]
    },
    'read': {
        uniqueIncrement: true
    },
    'write': {
        uniqueIncrement: true
    },
    'registeredWithinWeek': {
        uniqueIncrement: true
    },
    'registeredWithinMonth': {
        uniqueIncrement: true
    },
    'registeredWithinYear': {
        uniqueIncrement: true
    },
    'registeredOutsideWeek': {
        uniqueIncrement: true
    },
    'registeredOutsideMonth': {
        uniqueIncrement: true
    },
    'registeredOutsideYear': {
        uniqueIncrement: true
    }
};
export const entity = Chart.schemaToEntity(name, schema);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9hY3RpdmUtdXNlcnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBDaGFydCBmcm9tICcuLi8uLi9jb3JlLmpzJztcblxuZXhwb3J0IGNvbnN0IG5hbWUgPSAnYWN0aXZlVXNlcnMnO1xuXG5leHBvcnQgY29uc3Qgc2NoZW1hID0ge1xuXHQncmVhZFdyaXRlJzogeyBpbnRlcnNlY3Rpb246IFsncmVhZCcsICd3cml0ZSddIH0sXG5cdCdyZWFkJzogeyB1bmlxdWVJbmNyZW1lbnQ6IHRydWUgfSxcblx0J3dyaXRlJzogeyB1bmlxdWVJbmNyZW1lbnQ6IHRydWUgfSxcblx0J3JlZ2lzdGVyZWRXaXRoaW5XZWVrJzogeyB1bmlxdWVJbmNyZW1lbnQ6IHRydWUgfSxcblx0J3JlZ2lzdGVyZWRXaXRoaW5Nb250aCc6IHsgdW5pcXVlSW5jcmVtZW50OiB0cnVlIH0sXG5cdCdyZWdpc3RlcmVkV2l0aGluWWVhcic6IHsgdW5pcXVlSW5jcmVtZW50OiB0cnVlIH0sXG5cdCdyZWdpc3RlcmVkT3V0c2lkZVdlZWsnOiB7IHVuaXF1ZUluY3JlbWVudDogdHJ1ZSB9LFxuXHQncmVnaXN0ZXJlZE91dHNpZGVNb250aCc6IHsgdW5pcXVlSW5jcmVtZW50OiB0cnVlIH0sXG5cdCdyZWdpc3RlcmVkT3V0c2lkZVllYXInOiB7IHVuaXF1ZUluY3JlbWVudDogdHJ1ZSB9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IGVudGl0eSA9IENoYXJ0LnNjaGVtYVRvRW50aXR5KG5hbWUsIHNjaGVtYSk7XG4iXSwibmFtZXMiOlsiQ2hhcnQiLCJuYW1lIiwic2NoZW1hIiwiaW50ZXJzZWN0aW9uIiwidW5pcXVlSW5jcmVtZW50IiwiZW50aXR5Iiwic2NoZW1hVG9FbnRpdHkiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFdBQVcsZ0JBQWdCO0FBRWxDLE9BQU8sTUFBTUMsT0FBTyxjQUFjO0FBRWxDLE9BQU8sTUFBTUMsU0FBUztJQUNyQixhQUFhO1FBQUVDLGNBQWM7WUFBQztZQUFRO1NBQVE7SUFBQztJQUMvQyxRQUFRO1FBQUVDLGlCQUFpQjtJQUFLO0lBQ2hDLFNBQVM7UUFBRUEsaUJBQWlCO0lBQUs7SUFDakMsd0JBQXdCO1FBQUVBLGlCQUFpQjtJQUFLO0lBQ2hELHlCQUF5QjtRQUFFQSxpQkFBaUI7SUFBSztJQUNqRCx3QkFBd0I7UUFBRUEsaUJBQWlCO0lBQUs7SUFDaEQseUJBQXlCO1FBQUVBLGlCQUFpQjtJQUFLO0lBQ2pELDBCQUEwQjtRQUFFQSxpQkFBaUI7SUFBSztJQUNsRCx5QkFBeUI7UUFBRUEsaUJBQWlCO0lBQUs7QUFDbEQsRUFBVztBQUVYLE9BQU8sTUFBTUMsU0FBU0wsTUFBTU0sY0FBYyxDQUFDTCxNQUFNQyxRQUFRIn0=