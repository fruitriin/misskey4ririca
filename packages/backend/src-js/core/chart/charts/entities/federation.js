/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'federation';
export const schema = {
    'deliveredInstances': {
        uniqueIncrement: true,
        range: 'small'
    },
    'inboxInstances': {
        uniqueIncrement: true,
        range: 'small'
    },
    'stalled': {
        uniqueIncrement: true,
        range: 'small'
    },
    'sub': {
        accumulate: true,
        range: 'small'
    },
    'pub': {
        accumulate: true,
        range: 'small'
    },
    'pubsub': {
        accumulate: true,
        range: 'small'
    },
    'subActive': {
        accumulate: true,
        range: 'small'
    },
    'pubActive': {
        accumulate: true,
        range: 'small'
    }
};
export const entity = Chart.schemaToEntity(name, schema);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9mZWRlcmF0aW9uLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgQ2hhcnQgZnJvbSAnLi4vLi4vY29yZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBuYW1lID0gJ2ZlZGVyYXRpb24nO1xuXG5leHBvcnQgY29uc3Qgc2NoZW1hID0ge1xuXHQnZGVsaXZlcmVkSW5zdGFuY2VzJzogeyB1bmlxdWVJbmNyZW1lbnQ6IHRydWUsIHJhbmdlOiAnc21hbGwnIH0sXG5cdCdpbmJveEluc3RhbmNlcyc6IHsgdW5pcXVlSW5jcmVtZW50OiB0cnVlLCByYW5nZTogJ3NtYWxsJyB9LFxuXHQnc3RhbGxlZCc6IHsgdW5pcXVlSW5jcmVtZW50OiB0cnVlLCByYW5nZTogJ3NtYWxsJyB9LFxuXHQnc3ViJzogeyBhY2N1bXVsYXRlOiB0cnVlLCByYW5nZTogJ3NtYWxsJyB9LFxuXHQncHViJzogeyBhY2N1bXVsYXRlOiB0cnVlLCByYW5nZTogJ3NtYWxsJyB9LFxuXHQncHVic3ViJzogeyBhY2N1bXVsYXRlOiB0cnVlLCByYW5nZTogJ3NtYWxsJyB9LFxuXHQnc3ViQWN0aXZlJzogeyBhY2N1bXVsYXRlOiB0cnVlLCByYW5nZTogJ3NtYWxsJyB9LFxuXHQncHViQWN0aXZlJzogeyBhY2N1bXVsYXRlOiB0cnVlLCByYW5nZTogJ3NtYWxsJyB9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IGVudGl0eSA9IENoYXJ0LnNjaGVtYVRvRW50aXR5KG5hbWUsIHNjaGVtYSk7XG4iXSwibmFtZXMiOlsiQ2hhcnQiLCJuYW1lIiwic2NoZW1hIiwidW5pcXVlSW5jcmVtZW50IiwicmFuZ2UiLCJhY2N1bXVsYXRlIiwiZW50aXR5Iiwic2NoZW1hVG9FbnRpdHkiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFdBQVcsZ0JBQWdCO0FBRWxDLE9BQU8sTUFBTUMsT0FBTyxhQUFhO0FBRWpDLE9BQU8sTUFBTUMsU0FBUztJQUNyQixzQkFBc0I7UUFBRUMsaUJBQWlCO1FBQU1DLE9BQU87SUFBUTtJQUM5RCxrQkFBa0I7UUFBRUQsaUJBQWlCO1FBQU1DLE9BQU87SUFBUTtJQUMxRCxXQUFXO1FBQUVELGlCQUFpQjtRQUFNQyxPQUFPO0lBQVE7SUFDbkQsT0FBTztRQUFFQyxZQUFZO1FBQU1ELE9BQU87SUFBUTtJQUMxQyxPQUFPO1FBQUVDLFlBQVk7UUFBTUQsT0FBTztJQUFRO0lBQzFDLFVBQVU7UUFBRUMsWUFBWTtRQUFNRCxPQUFPO0lBQVE7SUFDN0MsYUFBYTtRQUFFQyxZQUFZO1FBQU1ELE9BQU87SUFBUTtJQUNoRCxhQUFhO1FBQUVDLFlBQVk7UUFBTUQsT0FBTztJQUFRO0FBQ2pELEVBQVc7QUFFWCxPQUFPLE1BQU1FLFNBQVNOLE1BQU1PLGNBQWMsQ0FBQ04sTUFBTUMsUUFBUSJ9