/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /**
 * Array.includes()よりSet.has()の方が高速
 */ const targetExtsToSkip = new Set([
    '.gz',
    '.tar',
    '.tgz',
    '.bz2',
    '.xz',
    '.zip',
    '.7z'
]);
const extRegExp = /\.[0-9a-zA-Z]+$/i;
/**
 * 与えられた拡張子とファイル名が一致しているかどうかを確認し、
 * 一致していない場合は拡張子を付与して返す
 *
 * extはfile-typeのextを想定
 */ export function correctFilename(filename, ext) {
    const dotExt = ext ? ext[0] === '.' ? ext : `.${ext}` : '.unknown';
    const match = extRegExp.exec(filename);
    if (!match || !match[0]) {
        // filenameが拡張子を持っていない場合は拡張子をつける
        return `${filename}${dotExt}`;
    }
    const filenameExt = match[0].toLowerCase();
    if (// 未知のファイル形式かつ拡張子がある場合は何もしない
    ext === null || // 拡張子が一致している場合は何もしない
    filenameExt === dotExt || // jpeg, tiffを同一視
    dotExt === '.jpg' && filenameExt === '.jpeg' || dotExt === '.tif' && filenameExt === '.tiff' || // dllもexeもportable executableなので判定が正しく行われない
    dotExt === '.exe' && filenameExt === '.dll' || // 圧縮形式っぽければ下手に拡張子を変えない
    // https://github.com/misskey-dev/misskey/issues/11482
    targetExtsToSkip.has(dotExt)) {
        return filename;
    }
    // 拡張子があるが一致していないなどの場合は拡張子を付け足す
    return `${filename}${dotExt}`;
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2NvcnJlY3QtZmlsZW5hbWUudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbi8qKlxuICogQXJyYXkuaW5jbHVkZXMoKeOCiOOCilNldC5oYXMoKeOBruaWueOBjOmrmOmAn1xuICovXG5jb25zdCB0YXJnZXRFeHRzVG9Ta2lwID0gbmV3IFNldChbXG5cdCcuZ3onLFxuXHQnLnRhcicsXG5cdCcudGd6Jyxcblx0Jy5iejInLFxuXHQnLnh6Jyxcblx0Jy56aXAnLFxuXHQnLjd6Jyxcbl0pO1xuXG5jb25zdCBleHRSZWdFeHAgPSAvXFwuWzAtOWEtekEtWl0rJC9pO1xuXG4vKipcbiAqIOS4juOBiOOCieOCjOOBn+aLoeW8teWtkOOBqOODleOCoeOCpOODq+WQjeOBjOS4gOiHtOOBl+OBpuOBhOOCi+OBi+OBqeOBhuOBi+OCkueiuuiqjeOBl+OAgVxuICog5LiA6Ie044GX44Gm44GE44Gq44GE5aC05ZCI44Gv5ouh5by15a2Q44KS5LuY5LiO44GX44Gm6L+U44GZXG4gKlxuICogZXh044GvZmlsZS10eXBl44GuZXh044KS5oOz5a6aXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb3JyZWN0RmlsZW5hbWUoZmlsZW5hbWU6IHN0cmluZywgZXh0OiBzdHJpbmcgfCBudWxsKSB7XG5cdGNvbnN0IGRvdEV4dCA9IGV4dCA/IGV4dFswXSA9PT0gJy4nID8gZXh0IDogYC4ke2V4dH1gIDogJy51bmtub3duJztcblxuXHRjb25zdCBtYXRjaCA9IGV4dFJlZ0V4cC5leGVjKGZpbGVuYW1lKTtcblx0aWYgKCFtYXRjaCB8fCAhbWF0Y2hbMF0pIHtcblx0XHQvLyBmaWxlbmFtZeOBjOaLoeW8teWtkOOCkuaMgeOBo+OBpuOBhOOBquOBhOWgtOWQiOOBr+aLoeW8teWtkOOCkuOBpOOBkeOCi1xuXHRcdHJldHVybiBgJHtmaWxlbmFtZX0ke2RvdEV4dH1gO1xuXHR9XG5cblx0Y29uc3QgZmlsZW5hbWVFeHQgPSBtYXRjaFswXS50b0xvd2VyQ2FzZSgpO1xuXHRpZiAoXG5cdFx0Ly8g5pyq55+l44Gu44OV44Kh44Kk44Or5b2i5byP44GL44Gk5ouh5by15a2Q44GM44GC44KL5aC05ZCI44Gv5L2V44KC44GX44Gq44GEXG5cdFx0ZXh0ID09PSBudWxsIHx8XG5cdFx0Ly8g5ouh5by15a2Q44GM5LiA6Ie044GX44Gm44GE44KL5aC05ZCI44Gv5L2V44KC44GX44Gq44GEXG5cdFx0ZmlsZW5hbWVFeHQgPT09IGRvdEV4dCB8fFxuXG5cdFx0Ly8ganBlZywgdGlmZuOCkuWQjOS4gOimllxuXHRcdGRvdEV4dCA9PT0gJy5qcGcnICYmIGZpbGVuYW1lRXh0ID09PSAnLmpwZWcnIHx8XG5cdFx0ZG90RXh0ID09PSAnLnRpZicgJiYgZmlsZW5hbWVFeHQgPT09ICcudGlmZicgfHxcblx0XHQvLyBkbGzjgoJleGXjgoJwb3J0YWJsZSBleGVjdXRhYmxl44Gq44Gu44Gn5Yik5a6a44GM5q2j44GX44GP6KGM44KP44KM44Gq44GEXG5cdFx0ZG90RXh0ID09PSAnLmV4ZScgJiYgZmlsZW5hbWVFeHQgPT09ICcuZGxsJyB8fFxuXG5cdFx0Ly8g5Zyn57iu5b2i5byP44Gj44G944GR44KM44Gw5LiL5omL44Gr5ouh5by15a2Q44KS5aSJ44GI44Gq44GEXG5cdFx0Ly8gaHR0cHM6Ly9naXRodWIuY29tL21pc3NrZXktZGV2L21pc3NrZXkvaXNzdWVzLzExNDgyXG5cdFx0dGFyZ2V0RXh0c1RvU2tpcC5oYXMoZG90RXh0KVxuXHQpIHtcblx0XHRyZXR1cm4gZmlsZW5hbWU7XG5cdH1cblxuXHQvLyDmi6HlvLXlrZDjgYzjgYLjgovjgYzkuIDoh7TjgZfjgabjgYTjgarjgYTjgarjganjga7loLTlkIjjga/mi6HlvLXlrZDjgpLku5jjgZHotrPjgZlcblx0cmV0dXJuIGAke2ZpbGVuYW1lfSR7ZG90RXh0fWA7XG59XG4iXSwibmFtZXMiOlsidGFyZ2V0RXh0c1RvU2tpcCIsIlNldCIsImV4dFJlZ0V4cCIsImNvcnJlY3RGaWxlbmFtZSIsImZpbGVuYW1lIiwiZXh0IiwiZG90RXh0IiwibWF0Y2giLCJleGVjIiwiZmlsZW5hbWVFeHQiLCJ0b0xvd2VyQ2FzZSIsImhhcyJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQ7O0NBRUMsR0FDRCxNQUFNQSxtQkFBbUIsSUFBSUMsSUFBSTtJQUNoQztJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtDQUNBO0FBRUQsTUFBTUMsWUFBWTtBQUVsQjs7Ozs7Q0FLQyxHQUNELE9BQU8sU0FBU0MsZ0JBQWdCQyxRQUFnQixFQUFFQyxHQUFrQjtJQUNuRSxNQUFNQyxTQUFTRCxNQUFNQSxHQUFHLENBQUMsRUFBRSxLQUFLLE1BQU1BLE1BQU0sQ0FBQyxDQUFDLEVBQUVBLEtBQUssR0FBRztJQUV4RCxNQUFNRSxRQUFRTCxVQUFVTSxJQUFJLENBQUNKO0lBQzdCLElBQUksQ0FBQ0csU0FBUyxDQUFDQSxLQUFLLENBQUMsRUFBRSxFQUFFO1FBQ3hCLGdDQUFnQztRQUNoQyxPQUFPLEdBQUdILFdBQVdFLFFBQVE7SUFDOUI7SUFFQSxNQUFNRyxjQUFjRixLQUFLLENBQUMsRUFBRSxDQUFDRyxXQUFXO0lBQ3hDLElBQ0MsNEJBQTRCO0lBQzVCTCxRQUFRLFFBQ1IscUJBQXFCO0lBQ3JCSSxnQkFBZ0JILFVBRWhCLGlCQUFpQjtJQUNqQkEsV0FBVyxVQUFVRyxnQkFBZ0IsV0FDckNILFdBQVcsVUFBVUcsZ0JBQWdCLFdBQ3JDLDRDQUE0QztJQUM1Q0gsV0FBVyxVQUFVRyxnQkFBZ0IsVUFFckMsdUJBQXVCO0lBQ3ZCLHNEQUFzRDtJQUN0RFQsaUJBQWlCVyxHQUFHLENBQUNMLFNBQ3BCO1FBQ0QsT0FBT0Y7SUFDUjtJQUVBLCtCQUErQjtJQUMvQixPQUFPLEdBQUdBLFdBQVdFLFFBQVE7QUFDOUIifQ==