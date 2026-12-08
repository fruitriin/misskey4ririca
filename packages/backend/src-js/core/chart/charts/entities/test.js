/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'test';
export const schema = {
    'foo.total': {
        accumulate: true
    },
    'foo.inc': {},
    'foo.dec': {}
};
export const entity = Chart.schemaToEntity(name, schema);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy90ZXN0LnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgQ2hhcnQgZnJvbSAnLi4vLi4vY29yZS5qcyc7XG5cbmV4cG9ydCBjb25zdCBuYW1lID0gJ3Rlc3QnO1xuXG5leHBvcnQgY29uc3Qgc2NoZW1hID0ge1xuXHQnZm9vLnRvdGFsJzogeyBhY2N1bXVsYXRlOiB0cnVlIH0sXG5cdCdmb28uaW5jJzoge30sXG5cdCdmb28uZGVjJzoge30sXG59IGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgZW50aXR5ID0gQ2hhcnQuc2NoZW1hVG9FbnRpdHkobmFtZSwgc2NoZW1hKTtcbiJdLCJuYW1lcyI6WyJDaGFydCIsIm5hbWUiLCJzY2hlbWEiLCJhY2N1bXVsYXRlIiwiZW50aXR5Iiwic2NoZW1hVG9FbnRpdHkiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFdBQVcsZ0JBQWdCO0FBRWxDLE9BQU8sTUFBTUMsT0FBTyxPQUFPO0FBRTNCLE9BQU8sTUFBTUMsU0FBUztJQUNyQixhQUFhO1FBQUVDLFlBQVk7SUFBSztJQUNoQyxXQUFXLENBQUM7SUFDWixXQUFXLENBQUM7QUFDYixFQUFXO0FBRVgsT0FBTyxNQUFNQyxTQUFTSixNQUFNSyxjQUFjLENBQUNKLE1BQU1DLFFBQVEifQ==