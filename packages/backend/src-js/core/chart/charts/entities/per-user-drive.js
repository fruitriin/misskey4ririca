/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'perUserDrive';
export const schema = {
    'totalCount': {
        accumulate: true
    },
    'totalSize': {
        accumulate: true
    },
    'incCount': {
        range: 'small'
    },
    'incSize': {},
    'decCount': {
        range: 'small'
    },
    'decSize': {}
};
export const entity = Chart.schemaToEntity(name, schema, true);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9wZXItdXNlci1kcml2ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IENoYXJ0IGZyb20gJy4uLy4uL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgbmFtZSA9ICdwZXJVc2VyRHJpdmUnO1xuXG5leHBvcnQgY29uc3Qgc2NoZW1hID0ge1xuXHQndG90YWxDb3VudCc6IHsgYWNjdW11bGF0ZTogdHJ1ZSB9LFxuXHQndG90YWxTaXplJzogeyBhY2N1bXVsYXRlOiB0cnVlIH0sIC8vIGluIGtpbG9ieXRlXG5cdCdpbmNDb3VudCc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J2luY1NpemUnOiB7fSwgLy8gaW4ga2lsb2J5dGVcblx0J2RlY0NvdW50JzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQnZGVjU2l6ZSc6IHt9LCAvLyBpbiBraWxvYnl0ZVxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IGVudGl0eSA9IENoYXJ0LnNjaGVtYVRvRW50aXR5KG5hbWUsIHNjaGVtYSwgdHJ1ZSk7XG4iXSwibmFtZXMiOlsiQ2hhcnQiLCJuYW1lIiwic2NoZW1hIiwiYWNjdW11bGF0ZSIsInJhbmdlIiwiZW50aXR5Iiwic2NoZW1hVG9FbnRpdHkiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFdBQVcsZ0JBQWdCO0FBRWxDLE9BQU8sTUFBTUMsT0FBTyxlQUFlO0FBRW5DLE9BQU8sTUFBTUMsU0FBUztJQUNyQixjQUFjO1FBQUVDLFlBQVk7SUFBSztJQUNqQyxhQUFhO1FBQUVBLFlBQVk7SUFBSztJQUNoQyxZQUFZO1FBQUVDLE9BQU87SUFBUTtJQUM3QixXQUFXLENBQUM7SUFDWixZQUFZO1FBQUVBLE9BQU87SUFBUTtJQUM3QixXQUFXLENBQUM7QUFDYixFQUFXO0FBRVgsT0FBTyxNQUFNQyxTQUFTTCxNQUFNTSxjQUFjLENBQUNMLE1BQU1DLFFBQVEsTUFBTSJ9