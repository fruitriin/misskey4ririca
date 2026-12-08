/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /**
 * 投稿を表す文字列を取得します。
 * @param {*} note (packされた)投稿
 */ export const getNoteSummary = (note)=>{
    if (note.deletedAt) {
        return '(❌⛔)';
    }
    if (note.isHidden) {
        return '(⛔)';
    }
    let summary = '';
    // 本文
    if (note.cw != null) {
        summary += note.cw;
    } else {
        summary += note.text ? note.text : '';
    }
    // ファイルが添付されているとき
    if ((note.files ?? []).length !== 0) {
        summary += ` (📎${note.files.length})`;
    }
    // 投票が添付されているとき
    if (note.poll) {
        summary += ' (📊)';
    }
    // 返信のとき
    if (note.replyId) {
        if (note.reply) {
            summary += `\n\nRE: ${getNoteSummary(note.reply)}`;
        } else {
            summary += '\n\nRE: ...';
        }
    }
    // Renoteのとき
    if (note.renoteId) {
        if (note.renote) {
            summary += `\n\nRN: ${getNoteSummary(note.renote)}`;
        } else {
            summary += '\n\nRN: ...';
        }
    }
    return summary.trim();
};

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2dldC1ub3RlLXN1bW1hcnkudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB0eXBlIHsgUGFja2VkIH0gZnJvbSAnLi9qc29uLXNjaGVtYS5qcyc7XG5cbi8qKlxuICog5oqV56i/44KS6KGo44GZ5paH5a2X5YiX44KS5Y+W5b6X44GX44G+44GZ44CCXG4gKiBAcGFyYW0geyp9IG5vdGUgKHBhY2vjgZXjgozjgZ8p5oqV56i/XG4gKi9cbmV4cG9ydCBjb25zdCBnZXROb3RlU3VtbWFyeSA9IChub3RlOiBQYWNrZWQ8J05vdGUnPik6IHN0cmluZyA9PiB7XG5cdGlmIChub3RlLmRlbGV0ZWRBdCkge1xuXHRcdHJldHVybiAnKOKdjOKblCknO1xuXHR9XG5cblx0aWYgKG5vdGUuaXNIaWRkZW4pIHtcblx0XHRyZXR1cm4gJyjim5QpJztcblx0fVxuXG5cdGxldCBzdW1tYXJ5ID0gJyc7XG5cblx0Ly8g5pys5paHXG5cdGlmIChub3RlLmN3ICE9IG51bGwpIHtcblx0XHRzdW1tYXJ5ICs9IG5vdGUuY3c7XG5cdH0gZWxzZSB7XG5cdFx0c3VtbWFyeSArPSBub3RlLnRleHQgPyBub3RlLnRleHQgOiAnJztcblx0fVxuXG5cdC8vIOODleOCoeOCpOODq+OBjOa3u+S7mOOBleOCjOOBpuOBhOOCi+OBqOOBjVxuXHRpZiAoKG5vdGUuZmlsZXMgPz8gW10pLmxlbmd0aCAhPT0gMCkge1xuXHRcdHN1bW1hcnkgKz0gYCAo8J+TjiR7bm90ZS5maWxlcyEubGVuZ3RofSlgO1xuXHR9XG5cblx0Ly8g5oqV56Wo44GM5re75LuY44GV44KM44Gm44GE44KL44Go44GNXG5cdGlmIChub3RlLnBvbGwpIHtcblx0XHRzdW1tYXJ5ICs9ICcgKPCfk4opJztcblx0fVxuXG5cdC8vIOi/lOS/oeOBruOBqOOBjVxuXHRpZiAobm90ZS5yZXBseUlkKSB7XG5cdFx0aWYgKG5vdGUucmVwbHkpIHtcblx0XHRcdHN1bW1hcnkgKz0gYFxcblxcblJFOiAke2dldE5vdGVTdW1tYXJ5KG5vdGUucmVwbHkpfWA7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHN1bW1hcnkgKz0gJ1xcblxcblJFOiAuLi4nO1xuXHRcdH1cblx0fVxuXG5cdC8vIFJlbm90ZeOBruOBqOOBjVxuXHRpZiAobm90ZS5yZW5vdGVJZCkge1xuXHRcdGlmIChub3RlLnJlbm90ZSkge1xuXHRcdFx0c3VtbWFyeSArPSBgXFxuXFxuUk46ICR7Z2V0Tm90ZVN1bW1hcnkobm90ZS5yZW5vdGUpfWA7XG5cdFx0fSBlbHNlIHtcblx0XHRcdHN1bW1hcnkgKz0gJ1xcblxcblJOOiAuLi4nO1xuXHRcdH1cblx0fVxuXG5cdHJldHVybiBzdW1tYXJ5LnRyaW0oKTtcbn07XG4iXSwibmFtZXMiOlsiZ2V0Tm90ZVN1bW1hcnkiLCJub3RlIiwiZGVsZXRlZEF0IiwiaXNIaWRkZW4iLCJzdW1tYXJ5IiwiY3ciLCJ0ZXh0IiwiZmlsZXMiLCJsZW5ndGgiLCJwb2xsIiwicmVwbHlJZCIsInJlcGx5IiwicmVub3RlSWQiLCJyZW5vdGUiLCJ0cmltIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FJRDs7O0NBR0MsR0FDRCxPQUFPLE1BQU1BLGlCQUFpQixDQUFDQztJQUM5QixJQUFJQSxLQUFLQyxTQUFTLEVBQUU7UUFDbkIsT0FBTztJQUNSO0lBRUEsSUFBSUQsS0FBS0UsUUFBUSxFQUFFO1FBQ2xCLE9BQU87SUFDUjtJQUVBLElBQUlDLFVBQVU7SUFFZCxLQUFLO0lBQ0wsSUFBSUgsS0FBS0ksRUFBRSxJQUFJLE1BQU07UUFDcEJELFdBQVdILEtBQUtJLEVBQUU7SUFDbkIsT0FBTztRQUNORCxXQUFXSCxLQUFLSyxJQUFJLEdBQUdMLEtBQUtLLElBQUksR0FBRztJQUNwQztJQUVBLGlCQUFpQjtJQUNqQixJQUFJLEFBQUNMLENBQUFBLEtBQUtNLEtBQUssSUFBSSxFQUFFLEFBQUQsRUFBR0MsTUFBTSxLQUFLLEdBQUc7UUFDcENKLFdBQVcsQ0FBQyxJQUFJLEVBQUVILEtBQUtNLEtBQUssQ0FBRUMsTUFBTSxDQUFDLENBQUMsQ0FBQztJQUN4QztJQUVBLGVBQWU7SUFDZixJQUFJUCxLQUFLUSxJQUFJLEVBQUU7UUFDZEwsV0FBVztJQUNaO0lBRUEsUUFBUTtJQUNSLElBQUlILEtBQUtTLE9BQU8sRUFBRTtRQUNqQixJQUFJVCxLQUFLVSxLQUFLLEVBQUU7WUFDZlAsV0FBVyxDQUFDLFFBQVEsRUFBRUosZUFBZUMsS0FBS1UsS0FBSyxHQUFHO1FBQ25ELE9BQU87WUFDTlAsV0FBVztRQUNaO0lBQ0Q7SUFFQSxZQUFZO0lBQ1osSUFBSUgsS0FBS1csUUFBUSxFQUFFO1FBQ2xCLElBQUlYLEtBQUtZLE1BQU0sRUFBRTtZQUNoQlQsV0FBVyxDQUFDLFFBQVEsRUFBRUosZUFBZUMsS0FBS1ksTUFBTSxHQUFHO1FBQ3BELE9BQU87WUFDTlQsV0FBVztRQUNaO0lBQ0Q7SUFFQSxPQUFPQSxRQUFRVSxJQUFJO0FBQ3BCLEVBQUUifQ==