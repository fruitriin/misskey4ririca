/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'perUserFollowing';
export const schema = {
    'local.followings.total': {
        accumulate: true
    },
    'local.followings.inc': {
        range: 'small'
    },
    'local.followings.dec': {
        range: 'small'
    },
    'local.followers.total': {
        accumulate: true
    },
    'local.followers.inc': {
        range: 'small'
    },
    'local.followers.dec': {
        range: 'small'
    },
    'remote.followings.total': {
        accumulate: true
    },
    'remote.followings.inc': {
        range: 'small'
    },
    'remote.followings.dec': {
        range: 'small'
    },
    'remote.followers.total': {
        accumulate: true
    },
    'remote.followers.inc': {
        range: 'small'
    },
    'remote.followers.dec': {
        range: 'small'
    }
};
export const entity = Chart.schemaToEntity(name, schema, true);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9wZXItdXNlci1mb2xsb3dpbmcudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBDaGFydCBmcm9tICcuLi8uLi9jb3JlLmpzJztcblxuZXhwb3J0IGNvbnN0IG5hbWUgPSAncGVyVXNlckZvbGxvd2luZyc7XG5cbmV4cG9ydCBjb25zdCBzY2hlbWEgPSB7XG5cdCdsb2NhbC5mb2xsb3dpbmdzLnRvdGFsJzogeyBhY2N1bXVsYXRlOiB0cnVlIH0sXG5cdCdsb2NhbC5mb2xsb3dpbmdzLmluYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J2xvY2FsLmZvbGxvd2luZ3MuZGVjJzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQnbG9jYWwuZm9sbG93ZXJzLnRvdGFsJzogeyBhY2N1bXVsYXRlOiB0cnVlIH0sXG5cdCdsb2NhbC5mb2xsb3dlcnMuaW5jJzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQnbG9jYWwuZm9sbG93ZXJzLmRlYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J3JlbW90ZS5mb2xsb3dpbmdzLnRvdGFsJzogeyBhY2N1bXVsYXRlOiB0cnVlIH0sXG5cdCdyZW1vdGUuZm9sbG93aW5ncy5pbmMnOiB7IHJhbmdlOiAnc21hbGwnIH0sXG5cdCdyZW1vdGUuZm9sbG93aW5ncy5kZWMnOiB7IHJhbmdlOiAnc21hbGwnIH0sXG5cdCdyZW1vdGUuZm9sbG93ZXJzLnRvdGFsJzogeyBhY2N1bXVsYXRlOiB0cnVlIH0sXG5cdCdyZW1vdGUuZm9sbG93ZXJzLmluYyc6IHsgcmFuZ2U6ICdzbWFsbCcgfSxcblx0J3JlbW90ZS5mb2xsb3dlcnMuZGVjJzogeyByYW5nZTogJ3NtYWxsJyB9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IGVudGl0eSA9IENoYXJ0LnNjaGVtYVRvRW50aXR5KG5hbWUsIHNjaGVtYSwgdHJ1ZSk7XG4iXSwibmFtZXMiOlsiQ2hhcnQiLCJuYW1lIiwic2NoZW1hIiwiYWNjdW11bGF0ZSIsInJhbmdlIiwiZW50aXR5Iiwic2NoZW1hVG9FbnRpdHkiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFdBQVcsZ0JBQWdCO0FBRWxDLE9BQU8sTUFBTUMsT0FBTyxtQkFBbUI7QUFFdkMsT0FBTyxNQUFNQyxTQUFTO0lBQ3JCLDBCQUEwQjtRQUFFQyxZQUFZO0lBQUs7SUFDN0Msd0JBQXdCO1FBQUVDLE9BQU87SUFBUTtJQUN6Qyx3QkFBd0I7UUFBRUEsT0FBTztJQUFRO0lBQ3pDLHlCQUF5QjtRQUFFRCxZQUFZO0lBQUs7SUFDNUMsdUJBQXVCO1FBQUVDLE9BQU87SUFBUTtJQUN4Qyx1QkFBdUI7UUFBRUEsT0FBTztJQUFRO0lBQ3hDLDJCQUEyQjtRQUFFRCxZQUFZO0lBQUs7SUFDOUMseUJBQXlCO1FBQUVDLE9BQU87SUFBUTtJQUMxQyx5QkFBeUI7UUFBRUEsT0FBTztJQUFRO0lBQzFDLDBCQUEwQjtRQUFFRCxZQUFZO0lBQUs7SUFDN0Msd0JBQXdCO1FBQUVDLE9BQU87SUFBUTtJQUN6Qyx3QkFBd0I7UUFBRUEsT0FBTztJQUFRO0FBQzFDLEVBQVc7QUFFWCxPQUFPLE1BQU1DLFNBQVNMLE1BQU1NLGNBQWMsQ0FBQ0wsTUFBTUMsUUFBUSxNQUFNIn0=