/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export const MAX_NOTE_TEXT_LENGTH = 3000;
export const USER_ONLINE_THRESHOLD = 1000 * 60 * 10; // 10min
export const USER_ACTIVE_THRESHOLD = 1000 * 60 * 60 * 24 * 3; // 3days
export const PER_NOTE_REACTION_USER_PAIR_CACHE_MAX = 16;
//#region hard limits
// If you change DB_* values, you must also change the DB schema.
/**
 * Maximum note text length that can be stored in DB.
 * Surrogate pairs count as one
 */ export const DB_MAX_NOTE_TEXT_LENGTH = 8192;
/**
 * Maximum image description length that can be stored in DB.
 * Surrogate pairs count as one
 */ export const DB_MAX_IMAGE_COMMENT_LENGTH = 512;
//#endregion
export const FILE_TYPE_IMAGE = [
    'image/png',
    'image/gif',
    'image/jpeg',
    'image/webp',
    'image/avif',
    'image/apng',
    'image/bmp',
    'image/tiff',
    'image/x-icon'
];
// ブラウザで直接表示することを許可するファイルの種類のリスト
// ここに含まれないものは application/octet-stream としてレスポンスされる
// SVGはXSSを生むので許可しない
export const FILE_TYPE_BROWSERSAFE = [
    // Images
    'image/png',
    'image/gif',
    'image/jpeg',
    'image/webp',
    'image/avif',
    'image/apng',
    'image/bmp',
    'image/tiff',
    'image/x-icon',
    // OggS
    'audio/opus',
    'video/ogg',
    'audio/ogg',
    'application/ogg',
    // ISO/IEC base media file format
    'video/quicktime',
    'video/mp4',
    'audio/mp4',
    'video/x-m4v',
    'audio/x-m4a',
    'video/3gpp',
    'video/3gpp2',
    'video/mpeg',
    'audio/mpeg',
    'video/webm',
    'audio/webm',
    'audio/aac',
    // see https://github.com/misskey-dev/misskey/pull/10686
    'audio/flac',
    'audio/wav',
    // backward compatibility
    'audio/x-flac',
    'audio/vnd.wave'
]; /*
https://github.com/sindresorhus/file-type/blob/main/supported.js
https://github.com/sindresorhus/file-type/blob/main/core.js
https://developer.mozilla.org/en-US/docs/Web/Media/Formats/Containers
*/ 

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uL3NyYy9jb25zdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IGNvbnN0IE1BWF9OT1RFX1RFWFRfTEVOR1RIID0gMzAwMDtcblxuZXhwb3J0IGNvbnN0IFVTRVJfT05MSU5FX1RIUkVTSE9MRCA9IDEwMDAgKiA2MCAqIDEwOyAvLyAxMG1pblxuZXhwb3J0IGNvbnN0IFVTRVJfQUNUSVZFX1RIUkVTSE9MRCA9IDEwMDAgKiA2MCAqIDYwICogMjQgKiAzOyAvLyAzZGF5c1xuXG5leHBvcnQgY29uc3QgUEVSX05PVEVfUkVBQ1RJT05fVVNFUl9QQUlSX0NBQ0hFX01BWCA9IDE2O1xuXG4vLyNyZWdpb24gaGFyZCBsaW1pdHNcbi8vIElmIHlvdSBjaGFuZ2UgREJfKiB2YWx1ZXMsIHlvdSBtdXN0IGFsc28gY2hhbmdlIHRoZSBEQiBzY2hlbWEuXG5cbi8qKlxuICogTWF4aW11bSBub3RlIHRleHQgbGVuZ3RoIHRoYXQgY2FuIGJlIHN0b3JlZCBpbiBEQi5cbiAqIFN1cnJvZ2F0ZSBwYWlycyBjb3VudCBhcyBvbmVcbiAqL1xuZXhwb3J0IGNvbnN0IERCX01BWF9OT1RFX1RFWFRfTEVOR1RIID0gODE5MjtcblxuLyoqXG4gKiBNYXhpbXVtIGltYWdlIGRlc2NyaXB0aW9uIGxlbmd0aCB0aGF0IGNhbiBiZSBzdG9yZWQgaW4gREIuXG4gKiBTdXJyb2dhdGUgcGFpcnMgY291bnQgYXMgb25lXG4gKi9cbmV4cG9ydCBjb25zdCBEQl9NQVhfSU1BR0VfQ09NTUVOVF9MRU5HVEggPSA1MTI7XG4vLyNlbmRyZWdpb25cblxuZXhwb3J0IGNvbnN0IEZJTEVfVFlQRV9JTUFHRSA9IFtcblx0J2ltYWdlL3BuZycsXG5cdCdpbWFnZS9naWYnLFxuXHQnaW1hZ2UvanBlZycsXG5cdCdpbWFnZS93ZWJwJyxcblx0J2ltYWdlL2F2aWYnLFxuXHQnaW1hZ2UvYXBuZycsXG5cdCdpbWFnZS9ibXAnLFxuXHQnaW1hZ2UvdGlmZicsXG5cdCdpbWFnZS94LWljb24nLFxuXTtcblxuLy8g44OW44Op44Km44K244Gn55u05o6l6KGo56S644GZ44KL44GT44Go44KS6Kix5Y+v44GZ44KL44OV44Kh44Kk44Or44Gu56iu6aGe44Gu44Oq44K544OIXG4vLyDjgZPjgZPjgavlkKvjgb7jgozjgarjgYTjgoLjga7jga8gYXBwbGljYXRpb24vb2N0ZXQtc3RyZWFtIOOBqOOBl+OBpuODrOOCueODneODs+OCueOBleOCjOOCi1xuLy8gU1ZH44GvWFNT44KS55Sf44KA44Gu44Gn6Kix5Y+v44GX44Gq44GEXG5leHBvcnQgY29uc3QgRklMRV9UWVBFX0JST1dTRVJTQUZFID0gW1xuXHQvLyBJbWFnZXNcblx0J2ltYWdlL3BuZycsXG5cdCdpbWFnZS9naWYnLFxuXHQnaW1hZ2UvanBlZycsXG5cdCdpbWFnZS93ZWJwJyxcblx0J2ltYWdlL2F2aWYnLFxuXHQnaW1hZ2UvYXBuZycsXG5cdCdpbWFnZS9ibXAnLFxuXHQnaW1hZ2UvdGlmZicsXG5cdCdpbWFnZS94LWljb24nLFxuXG5cdC8vIE9nZ1Ncblx0J2F1ZGlvL29wdXMnLFxuXHQndmlkZW8vb2dnJyxcblx0J2F1ZGlvL29nZycsXG5cdCdhcHBsaWNhdGlvbi9vZ2cnLFxuXG5cdC8vIElTTy9JRUMgYmFzZSBtZWRpYSBmaWxlIGZvcm1hdFxuXHQndmlkZW8vcXVpY2t0aW1lJyxcblx0J3ZpZGVvL21wNCcsXG5cdCdhdWRpby9tcDQnLFxuXHQndmlkZW8veC1tNHYnLFxuXHQnYXVkaW8veC1tNGEnLFxuXHQndmlkZW8vM2dwcCcsXG5cdCd2aWRlby8zZ3BwMicsXG5cblx0J3ZpZGVvL21wZWcnLFxuXHQnYXVkaW8vbXBlZycsXG5cblx0J3ZpZGVvL3dlYm0nLFxuXHQnYXVkaW8vd2VibScsXG5cblx0J2F1ZGlvL2FhYycsXG5cblx0Ly8gc2VlIGh0dHBzOi8vZ2l0aHViLmNvbS9taXNza2V5LWRldi9taXNza2V5L3B1bGwvMTA2ODZcblx0J2F1ZGlvL2ZsYWMnLFxuXHQnYXVkaW8vd2F2Jyxcblx0Ly8gYmFja3dhcmQgY29tcGF0aWJpbGl0eVxuXHQnYXVkaW8veC1mbGFjJyxcblx0J2F1ZGlvL3ZuZC53YXZlJyxcbl07XG4vKlxuaHR0cHM6Ly9naXRodWIuY29tL3NpbmRyZXNvcmh1cy9maWxlLXR5cGUvYmxvYi9tYWluL3N1cHBvcnRlZC5qc1xuaHR0cHM6Ly9naXRodWIuY29tL3NpbmRyZXNvcmh1cy9maWxlLXR5cGUvYmxvYi9tYWluL2NvcmUuanNcbmh0dHBzOi8vZGV2ZWxvcGVyLm1vemlsbGEub3JnL2VuLVVTL2RvY3MvV2ViL01lZGlhL0Zvcm1hdHMvQ29udGFpbmVyc1xuKi9cbiJdLCJuYW1lcyI6WyJNQVhfTk9URV9URVhUX0xFTkdUSCIsIlVTRVJfT05MSU5FX1RIUkVTSE9MRCIsIlVTRVJfQUNUSVZFX1RIUkVTSE9MRCIsIlBFUl9OT1RFX1JFQUNUSU9OX1VTRVJfUEFJUl9DQUNIRV9NQVgiLCJEQl9NQVhfTk9URV9URVhUX0xFTkdUSCIsIkRCX01BWF9JTUFHRV9DT01NRU5UX0xFTkdUSCIsIkZJTEVfVFlQRV9JTUFHRSIsIkZJTEVfVFlQRV9CUk9XU0VSU0FGRSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQSx1QkFBdUIsS0FBSztBQUV6QyxPQUFPLE1BQU1DLHdCQUF3QixPQUFPLEtBQUssR0FBRyxDQUFDLFFBQVE7QUFDN0QsT0FBTyxNQUFNQyx3QkFBd0IsT0FBTyxLQUFLLEtBQUssS0FBSyxFQUFFLENBQUMsUUFBUTtBQUV0RSxPQUFPLE1BQU1DLHdDQUF3QyxHQUFHO0FBRXhELHFCQUFxQjtBQUNyQixpRUFBaUU7QUFFakU7OztDQUdDLEdBQ0QsT0FBTyxNQUFNQywwQkFBMEIsS0FBSztBQUU1Qzs7O0NBR0MsR0FDRCxPQUFPLE1BQU1DLDhCQUE4QixJQUFJO0FBQy9DLFlBQVk7QUFFWixPQUFPLE1BQU1DLGtCQUFrQjtJQUM5QjtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7Q0FDQSxDQUFDO0FBRUYsZ0NBQWdDO0FBQ2hDLG1EQUFtRDtBQUNuRCxvQkFBb0I7QUFDcEIsT0FBTyxNQUFNQyx3QkFBd0I7SUFDcEMsU0FBUztJQUNUO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUVBLE9BQU87SUFDUDtJQUNBO0lBQ0E7SUFDQTtJQUVBLGlDQUFpQztJQUNqQztJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUVBO0lBQ0E7SUFFQTtJQUNBO0lBRUE7SUFFQSx3REFBd0Q7SUFDeEQ7SUFDQTtJQUNBLHlCQUF5QjtJQUN6QjtJQUNBO0NBQ0EsQ0FBQyxDQUNGOzs7O0FBSUEifQ==