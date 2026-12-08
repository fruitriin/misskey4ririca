/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'instance';
export const schema = {
    'requests.failed': {
        range: 'small'
    },
    'requests.succeeded': {
        range: 'small'
    },
    'requests.received': {
        range: 'small'
    },
    'notes.total': {
        accumulate: true
    },
    'notes.inc': {},
    'notes.dec': {},
    'notes.diffs.normal': {},
    'notes.diffs.reply': {},
    'notes.diffs.renote': {},
    'notes.diffs.withFile': {},
    'users.total': {
        accumulate: true
    },
    'users.inc': {
        range: 'small'
    },
    'users.dec': {
        range: 'small'
    },
    'following.total': {
        accumulate: true
    },
    'following.inc': {
        range: 'small'
    },
    'following.dec': {
        range: 'small'
    },
    'followers.total': {
        accumulate: true
    },
    'followers.inc': {
        range: 'small'
    },
    'followers.dec': {
        range: 'small'
    },
    'drive.totalFiles': {
        accumulate: true
    },
    'drive.incFiles': {},
    'drive.decFiles': {},
    'drive.incUsage': {},
    'drive.decUsage': {}
};
export const entity = Chart.schemaToEntity(name, schema, true);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9pbnN0YW5jZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IENoYXJ0IGZyb20gJy4uLy4uL2NvcmUuanMnO1xuXG5leHBvcnQgY29uc3QgbmFtZSA9ICdpbnN0YW5jZSc7XG5cbmV4cG9ydCBjb25zdCBzY2hlbWEgPSB7XG5cdCdyZXF1ZXN0cy5mYWlsZWQnOiB7IHJhbmdlOiAnc21hbGwnIH0sXG5cdCdyZXF1ZXN0cy5zdWNjZWVkZWQnOiB7IHJhbmdlOiAnc21hbGwnIH0sXG5cdCdyZXF1ZXN0cy5yZWNlaXZlZCc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J25vdGVzLnRvdGFsJzogeyBhY2N1bXVsYXRlOiB0cnVlIH0sXG5cdCdub3Rlcy5pbmMnOiB7fSxcblx0J25vdGVzLmRlYyc6IHt9LFxuXHQnbm90ZXMuZGlmZnMubm9ybWFsJzoge30sXG5cdCdub3Rlcy5kaWZmcy5yZXBseSc6IHt9LFxuXHQnbm90ZXMuZGlmZnMucmVub3RlJzoge30sXG5cdCdub3Rlcy5kaWZmcy53aXRoRmlsZSc6IHt9LFxuXHQndXNlcnMudG90YWwnOiB7IGFjY3VtdWxhdGU6IHRydWUgfSxcblx0J3VzZXJzLmluYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J3VzZXJzLmRlYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J2ZvbGxvd2luZy50b3RhbCc6IHsgYWNjdW11bGF0ZTogdHJ1ZSB9LFxuXHQnZm9sbG93aW5nLmluYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J2ZvbGxvd2luZy5kZWMnOiB7IHJhbmdlOiAnc21hbGwnIH0sXG5cdCdmb2xsb3dlcnMudG90YWwnOiB7IGFjY3VtdWxhdGU6IHRydWUgfSxcblx0J2ZvbGxvd2Vycy5pbmMnOiB7IHJhbmdlOiAnc21hbGwnIH0sXG5cdCdmb2xsb3dlcnMuZGVjJzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQnZHJpdmUudG90YWxGaWxlcyc6IHsgYWNjdW11bGF0ZTogdHJ1ZSB9LFxuXHQnZHJpdmUuaW5jRmlsZXMnOiB7fSxcblx0J2RyaXZlLmRlY0ZpbGVzJzoge30sXG5cdCdkcml2ZS5pbmNVc2FnZSc6IHt9LCAvLyBpbiBraWxvYnl0ZVxuXHQnZHJpdmUuZGVjVXNhZ2UnOiB7fSwgLy8gaW4ga2lsb2J5dGVcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBlbnRpdHkgPSBDaGFydC5zY2hlbWFUb0VudGl0eShuYW1lLCBzY2hlbWEsIHRydWUpO1xuIl0sIm5hbWVzIjpbIkNoYXJ0IiwibmFtZSIsInNjaGVtYSIsInJhbmdlIiwiYWNjdW11bGF0ZSIsImVudGl0eSIsInNjaGVtYVRvRW50aXR5Il0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxPQUFPQSxXQUFXLGdCQUFnQjtBQUVsQyxPQUFPLE1BQU1DLE9BQU8sV0FBVztBQUUvQixPQUFPLE1BQU1DLFNBQVM7SUFDckIsbUJBQW1CO1FBQUVDLE9BQU87SUFBUTtJQUNwQyxzQkFBc0I7UUFBRUEsT0FBTztJQUFRO0lBQ3ZDLHFCQUFxQjtRQUFFQSxPQUFPO0lBQVE7SUFDdEMsZUFBZTtRQUFFQyxZQUFZO0lBQUs7SUFDbEMsYUFBYSxDQUFDO0lBQ2QsYUFBYSxDQUFDO0lBQ2Qsc0JBQXNCLENBQUM7SUFDdkIscUJBQXFCLENBQUM7SUFDdEIsc0JBQXNCLENBQUM7SUFDdkIsd0JBQXdCLENBQUM7SUFDekIsZUFBZTtRQUFFQSxZQUFZO0lBQUs7SUFDbEMsYUFBYTtRQUFFRCxPQUFPO0lBQVE7SUFDOUIsYUFBYTtRQUFFQSxPQUFPO0lBQVE7SUFDOUIsbUJBQW1CO1FBQUVDLFlBQVk7SUFBSztJQUN0QyxpQkFBaUI7UUFBRUQsT0FBTztJQUFRO0lBQ2xDLGlCQUFpQjtRQUFFQSxPQUFPO0lBQVE7SUFDbEMsbUJBQW1CO1FBQUVDLFlBQVk7SUFBSztJQUN0QyxpQkFBaUI7UUFBRUQsT0FBTztJQUFRO0lBQ2xDLGlCQUFpQjtRQUFFQSxPQUFPO0lBQVE7SUFDbEMsb0JBQW9CO1FBQUVDLFlBQVk7SUFBSztJQUN2QyxrQkFBa0IsQ0FBQztJQUNuQixrQkFBa0IsQ0FBQztJQUNuQixrQkFBa0IsQ0FBQztJQUNuQixrQkFBa0IsQ0FBQztBQUNwQixFQUFXO0FBRVgsT0FBTyxNQUFNQyxTQUFTTCxNQUFNTSxjQUFjLENBQUNMLE1BQU1DLFFBQVEsTUFBTSJ9