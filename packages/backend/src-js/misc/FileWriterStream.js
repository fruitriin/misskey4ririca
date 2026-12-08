/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import * as fs from "node:fs/promises";
import { WritableStream } from "node:stream/web";
/**
 * `fs.createWriteStream()`相当のことを行う`WritableStream` (Web標準)
 */ export class FileWriterStream extends WritableStream {
    constructor(path){
        let file = null;
        super({
            start: async ()=>{
                file = await fs.open(path, 'a');
            },
            write: async (chunk, controller)=>{
                if (file === null) {
                    controller.error();
                    throw new Error();
                }
                await file.write(chunk);
            },
            close: async ()=>{
                await file?.close();
            },
            abort: async ()=>{
                await file?.close();
            }
        });
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL0ZpbGVXcml0ZXJTdHJlYW0udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCAqIGFzIGZzIGZyb20gJ25vZGU6ZnMvcHJvbWlzZXMnO1xuaW1wb3J0IHsgV3JpdGFibGVTdHJlYW0gfSBmcm9tICdub2RlOnN0cmVhbS93ZWInO1xuaW1wb3J0IHR5cGUgeyBQYXRoTGlrZSB9IGZyb20gJ25vZGU6ZnMnO1xuXG4vKipcbiAqIGBmcy5jcmVhdGVXcml0ZVN0cmVhbSgpYOebuOW9k+OBruOBk+OBqOOCkuihjOOBhmBXcml0YWJsZVN0cmVhbWAgKFdlYuaomea6lilcbiAqL1xuZXhwb3J0IGNsYXNzIEZpbGVXcml0ZXJTdHJlYW0gZXh0ZW5kcyBXcml0YWJsZVN0cmVhbTxVaW50OEFycmF5PiB7XG5cdGNvbnN0cnVjdG9yKHBhdGg6IFBhdGhMaWtlKSB7XG5cdFx0bGV0IGZpbGU6IGZzLkZpbGVIYW5kbGUgfCBudWxsID0gbnVsbDtcblxuXHRcdHN1cGVyKHtcblx0XHRcdHN0YXJ0OiBhc3luYyAoKSA9PiB7XG5cdFx0XHRcdGZpbGUgPSBhd2FpdCBmcy5vcGVuKHBhdGgsICdhJyk7XG5cdFx0XHR9LFxuXHRcdFx0d3JpdGU6IGFzeW5jIChjaHVuaywgY29udHJvbGxlcikgPT4ge1xuXHRcdFx0XHRpZiAoZmlsZSA9PT0gbnVsbCkge1xuXHRcdFx0XHRcdGNvbnRyb2xsZXIuZXJyb3IoKTtcblx0XHRcdFx0XHR0aHJvdyBuZXcgRXJyb3IoKTtcblx0XHRcdFx0fVxuXG5cdFx0XHRcdGF3YWl0IGZpbGUud3JpdGUoY2h1bmspO1xuXHRcdFx0fSxcblx0XHRcdGNsb3NlOiBhc3luYyAoKSA9PiB7XG5cdFx0XHRcdGF3YWl0IGZpbGU/LmNsb3NlKCk7XG5cdFx0XHR9LFxuXHRcdFx0YWJvcnQ6IGFzeW5jICgpID0+IHtcblx0XHRcdFx0YXdhaXQgZmlsZT8uY2xvc2UoKTtcblx0XHRcdH0sXG5cdFx0fSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJmcyIsIldyaXRhYmxlU3RyZWFtIiwiRmlsZVdyaXRlclN0cmVhbSIsInBhdGgiLCJmaWxlIiwic3RhcnQiLCJvcGVuIiwid3JpdGUiLCJjaHVuayIsImNvbnRyb2xsZXIiLCJlcnJvciIsIkVycm9yIiwiY2xvc2UiLCJhYm9ydCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsWUFBWUEsUUFBUSxtQkFBbUI7QUFDdkMsU0FBU0MsY0FBYyxRQUFRLGtCQUFrQjtBQUdqRDs7Q0FFQyxHQUNELE9BQU8sTUFBTUMseUJBQXlCRDtJQUNyQyxZQUFZRSxJQUFjLENBQUU7UUFDM0IsSUFBSUMsT0FBNkI7UUFFakMsS0FBSyxDQUFDO1lBQ0xDLE9BQU87Z0JBQ05ELE9BQU8sTUFBTUosR0FBR00sSUFBSSxDQUFDSCxNQUFNO1lBQzVCO1lBQ0FJLE9BQU8sT0FBT0MsT0FBT0M7Z0JBQ3BCLElBQUlMLFNBQVMsTUFBTTtvQkFDbEJLLFdBQVdDLEtBQUs7b0JBQ2hCLE1BQU0sSUFBSUM7Z0JBQ1g7Z0JBRUEsTUFBTVAsS0FBS0csS0FBSyxDQUFDQztZQUNsQjtZQUNBSSxPQUFPO2dCQUNOLE1BQU1SLE1BQU1RO1lBQ2I7WUFDQUMsT0FBTztnQkFDTixNQUFNVCxNQUFNUTtZQUNiO1FBQ0Q7SUFDRDtBQUNEIn0=