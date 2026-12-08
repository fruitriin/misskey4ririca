/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export async function resetDb(db) {
    const reset = async ()=>{
        const tables = await db.query(`SELECT relname AS "table"
		FROM pg_class C LEFT JOIN pg_namespace N ON (N.oid = C.relnamespace)
		WHERE nspname NOT IN ('pg_catalog', 'information_schema')
			AND C.relkind = 'r'
			AND nspname !~ '^pg_toast';`);
        for (const table of tables){
            await db.query(`DELETE FROM "${table.table}" CASCADE`);
        }
    };
    for(let i = 1; i <= 3; i++){
        try {
            await reset();
        } catch (e) {
            if (i === 3) {
                throw e;
            } else {
                await new Promise((resolve)=>setTimeout(resolve, 1000));
                continue;
            }
        }
        break;
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL3Jlc2V0LWRiLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgdHlwZSB7IERhdGFTb3VyY2UgfSBmcm9tICd0eXBlb3JtJztcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHJlc2V0RGIoZGI6IERhdGFTb3VyY2UpIHtcblx0Y29uc3QgcmVzZXQgPSBhc3luYyAoKSA9PiB7XG5cdFx0Y29uc3QgdGFibGVzID0gYXdhaXQgZGIucXVlcnkoYFNFTEVDVCByZWxuYW1lIEFTIFwidGFibGVcIlxuXHRcdEZST00gcGdfY2xhc3MgQyBMRUZUIEpPSU4gcGdfbmFtZXNwYWNlIE4gT04gKE4ub2lkID0gQy5yZWxuYW1lc3BhY2UpXG5cdFx0V0hFUkUgbnNwbmFtZSBOT1QgSU4gKCdwZ19jYXRhbG9nJywgJ2luZm9ybWF0aW9uX3NjaGVtYScpXG5cdFx0XHRBTkQgQy5yZWxraW5kID0gJ3InXG5cdFx0XHRBTkQgbnNwbmFtZSAhfiAnXnBnX3RvYXN0JztgKTtcblx0XHRmb3IgKGNvbnN0IHRhYmxlIG9mIHRhYmxlcykge1xuXHRcdFx0YXdhaXQgZGIucXVlcnkoYERFTEVURSBGUk9NIFwiJHt0YWJsZS50YWJsZX1cIiBDQVNDQURFYCk7XG5cdFx0fVxuXHR9O1xuXG5cdGZvciAobGV0IGkgPSAxOyBpIDw9IDM7IGkrKykge1xuXHRcdHRyeSB7XG5cdFx0XHRhd2FpdCByZXNldCgpO1xuXHRcdH0gY2F0Y2ggKGUpIHtcblx0XHRcdGlmIChpID09PSAzKSB7XG5cdFx0XHRcdHRocm93IGU7XG5cdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRhd2FpdCBuZXcgUHJvbWlzZShyZXNvbHZlID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTAwMCkpO1xuXHRcdFx0XHRjb250aW51ZTtcblx0XHRcdH1cblx0XHR9XG5cdFx0YnJlYWs7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJyZXNldERiIiwiZGIiLCJyZXNldCIsInRhYmxlcyIsInF1ZXJ5IiwidGFibGUiLCJpIiwiZSIsIlByb21pc2UiLCJyZXNvbHZlIiwic2V0VGltZW91dCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBSUQsT0FBTyxlQUFlQSxRQUFRQyxFQUFjO0lBQzNDLE1BQU1DLFFBQVE7UUFDYixNQUFNQyxTQUFTLE1BQU1GLEdBQUdHLEtBQUssQ0FBQyxDQUFDOzs7OzhCQUlILENBQUM7UUFDN0IsS0FBSyxNQUFNQyxTQUFTRixPQUFRO1lBQzNCLE1BQU1GLEdBQUdHLEtBQUssQ0FBQyxDQUFDLGFBQWEsRUFBRUMsTUFBTUEsS0FBSyxDQUFDLFNBQVMsQ0FBQztRQUN0RDtJQUNEO0lBRUEsSUFBSyxJQUFJQyxJQUFJLEdBQUdBLEtBQUssR0FBR0EsSUFBSztRQUM1QixJQUFJO1lBQ0gsTUFBTUo7UUFDUCxFQUFFLE9BQU9LLEdBQUc7WUFDWCxJQUFJRCxNQUFNLEdBQUc7Z0JBQ1osTUFBTUM7WUFDUCxPQUFPO2dCQUNOLE1BQU0sSUFBSUMsUUFBUUMsQ0FBQUEsVUFBV0MsV0FBV0QsU0FBUztnQkFDakQ7WUFDRDtRQUNEO1FBQ0E7SUFDRDtBQUNEIn0=