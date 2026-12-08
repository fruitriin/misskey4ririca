/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import Chart from "../../core.js";
export const name = 'perUserReaction';
export const schema = {
    'local.count': {
        range: 'small'
    },
    'remote.count': {
        range: 'small'
    }
};
export const entity = Chart.schemaToEntity(name, schema, true);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9jb3JlL2NoYXJ0L2NoYXJ0cy9lbnRpdGllcy9wZXItdXNlci1yZWFjdGlvbnMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCBDaGFydCBmcm9tICcuLi8uLi9jb3JlLmpzJztcblxuZXhwb3J0IGNvbnN0IG5hbWUgPSAncGVyVXNlclJlYWN0aW9uJztcblxuZXhwb3J0IGNvbnN0IHNjaGVtYSA9IHtcblx0J2xvY2FsLmNvdW50JzogeyByYW5nZTogJ3NtYWxsJyB9LFxuXHQncmVtb3RlLmNvdW50JzogeyByYW5nZTogJ3NtYWxsJyB9LFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IGVudGl0eSA9IENoYXJ0LnNjaGVtYVRvRW50aXR5KG5hbWUsIHNjaGVtYSwgdHJ1ZSk7XG4iXSwibmFtZXMiOlsiQ2hhcnQiLCJuYW1lIiwic2NoZW1hIiwicmFuZ2UiLCJlbnRpdHkiLCJzY2hlbWFUb0VudGl0eSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBT0EsV0FBVyxnQkFBZ0I7QUFFbEMsT0FBTyxNQUFNQyxPQUFPLGtCQUFrQjtBQUV0QyxPQUFPLE1BQU1DLFNBQVM7SUFDckIsZUFBZTtRQUFFQyxPQUFPO0lBQVE7SUFDaEMsZ0JBQWdCO1FBQUVBLE9BQU87SUFBUTtBQUNsQyxFQUFXO0FBRVgsT0FBTyxNQUFNQyxTQUFTSixNQUFNSyxjQUFjLENBQUNKLE1BQU1DLFFBQVEsTUFBTSJ9