/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { AhoCorasick } from "slacc";
import RE2 from "re2";
const acCache = new Map();
export async function checkWordMute(note, me, mutedWords) {
    // 自分自身
    if (me && note.userId === me.id) return false;
    if (mutedWords.length > 0) {
        const text = ((note.cw ?? '') + '\n' + (note.text ?? '')).trim();
        if (text === '') return false;
        const acable = mutedWords.filter((filter)=>Array.isArray(filter) && filter.length === 1).map((filter)=>filter[0]).sort();
        const unacable = mutedWords.filter((filter)=>!Array.isArray(filter) || filter.length !== 1);
        const acCacheKey = acable.join('\n');
        const ac = acCache.get(acCacheKey) ?? AhoCorasick.withPatterns(acable);
        acCache.delete(acCacheKey);
        for (const obsoleteKeys of acCache.keys()){
            if (acCache.size > 1000) {
                acCache.delete(obsoleteKeys);
            }
        }
        acCache.set(acCacheKey, ac);
        if (ac.isMatch(text)) {
            return true;
        }
        const matched = unacable.some((filter)=>{
            if (Array.isArray(filter)) {
                return filter.every((keyword)=>text.includes(keyword));
            } else {
                // represents RegExp
                const regexp = filter.match(/^\/(.+)\/(.*)$/);
                // This should never happen due to input sanitisation.
                if (!regexp) return false;
                try {
                    return new RE2(regexp[1], regexp[2]).test(text);
                } catch (_) {
                    // This should never happen due to input sanitisation.
                    return false;
                }
            }
        });
        if (matched) return true;
    }
    return false;
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2NoZWNrLXdvcmQtbXV0ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgQWhvQ29yYXNpY2sgfSBmcm9tICdzbGFjYyc7XG5pbXBvcnQgUkUyIGZyb20gJ3JlMic7XG5pbXBvcnQgdHlwZSB7IE1pTm90ZSB9IGZyb20gJ0AvbW9kZWxzL05vdGUuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXIgfSBmcm9tICdAL21vZGVscy9Vc2VyLmpzJztcblxudHlwZSBOb3RlTGlrZSA9IHtcblx0dXNlcklkOiBNaU5vdGVbJ3VzZXJJZCddO1xuXHR0ZXh0OiBNaU5vdGVbJ3RleHQnXTtcblx0Y3c/OiBNaU5vdGVbJ2N3J107XG59O1xuXG50eXBlIFVzZXJMaWtlID0ge1xuXHRpZDogTWlVc2VyWydpZCddO1xufTtcblxuY29uc3QgYWNDYWNoZSA9IG5ldyBNYXA8c3RyaW5nLCBBaG9Db3Jhc2ljaz4oKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGNoZWNrV29yZE11dGUobm90ZTogTm90ZUxpa2UsIG1lOiBVc2VyTGlrZSB8IG51bGwgfCB1bmRlZmluZWQsIG11dGVkV29yZHM6IEFycmF5PHN0cmluZyB8IHN0cmluZ1tdPik6IFByb21pc2U8Ym9vbGVhbj4ge1xuXHQvLyDoh6rliIboh6rouqtcblx0aWYgKG1lICYmIChub3RlLnVzZXJJZCA9PT0gbWUuaWQpKSByZXR1cm4gZmFsc2U7XG5cblx0aWYgKG11dGVkV29yZHMubGVuZ3RoID4gMCkge1xuXHRcdGNvbnN0IHRleHQgPSAoKG5vdGUuY3cgPz8gJycpICsgJ1xcbicgKyAobm90ZS50ZXh0ID8/ICcnKSkudHJpbSgpO1xuXG5cdFx0aWYgKHRleHQgPT09ICcnKSByZXR1cm4gZmFsc2U7XG5cblx0XHRjb25zdCBhY2FibGUgPSBtdXRlZFdvcmRzLmZpbHRlcihmaWx0ZXIgPT4gQXJyYXkuaXNBcnJheShmaWx0ZXIpICYmIGZpbHRlci5sZW5ndGggPT09IDEpLm1hcChmaWx0ZXIgPT4gZmlsdGVyWzBdKS5zb3J0KCk7XG5cdFx0Y29uc3QgdW5hY2FibGUgPSBtdXRlZFdvcmRzLmZpbHRlcihmaWx0ZXIgPT4gIUFycmF5LmlzQXJyYXkoZmlsdGVyKSB8fCBmaWx0ZXIubGVuZ3RoICE9PSAxKTtcblx0XHRjb25zdCBhY0NhY2hlS2V5ID0gYWNhYmxlLmpvaW4oJ1xcbicpO1xuXHRcdGNvbnN0IGFjID0gYWNDYWNoZS5nZXQoYWNDYWNoZUtleSkgPz8gQWhvQ29yYXNpY2sud2l0aFBhdHRlcm5zKGFjYWJsZSk7XG5cdFx0YWNDYWNoZS5kZWxldGUoYWNDYWNoZUtleSk7XG5cdFx0Zm9yIChjb25zdCBvYnNvbGV0ZUtleXMgb2YgYWNDYWNoZS5rZXlzKCkpIHtcblx0XHRcdGlmIChhY0NhY2hlLnNpemUgPiAxMDAwKSB7XG5cdFx0XHRcdGFjQ2FjaGUuZGVsZXRlKG9ic29sZXRlS2V5cyk7XG5cdFx0XHR9XG5cdFx0fVxuXHRcdGFjQ2FjaGUuc2V0KGFjQ2FjaGVLZXksIGFjKTtcblx0XHRpZiAoYWMuaXNNYXRjaCh0ZXh0KSkge1xuXHRcdFx0cmV0dXJuIHRydWU7XG5cdFx0fVxuXG5cdFx0Y29uc3QgbWF0Y2hlZCA9IHVuYWNhYmxlLnNvbWUoZmlsdGVyID0+IHtcblx0XHRcdGlmIChBcnJheS5pc0FycmF5KGZpbHRlcikpIHtcblx0XHRcdFx0cmV0dXJuIGZpbHRlci5ldmVyeShrZXl3b3JkID0+IHRleHQuaW5jbHVkZXMoa2V5d29yZCkpO1xuXHRcdFx0fSBlbHNlIHtcblx0XHRcdFx0Ly8gcmVwcmVzZW50cyBSZWdFeHBcblx0XHRcdFx0Y29uc3QgcmVnZXhwID0gZmlsdGVyLm1hdGNoKC9eXFwvKC4rKVxcLyguKikkLyk7XG5cblx0XHRcdFx0Ly8gVGhpcyBzaG91bGQgbmV2ZXIgaGFwcGVuIGR1ZSB0byBpbnB1dCBzYW5pdGlzYXRpb24uXG5cdFx0XHRcdGlmICghcmVnZXhwKSByZXR1cm4gZmFsc2U7XG5cblx0XHRcdFx0dHJ5IHtcblx0XHRcdFx0XHRyZXR1cm4gbmV3IFJFMihyZWdleHBbMV0sIHJlZ2V4cFsyXSkudGVzdCh0ZXh0KTtcblx0XHRcdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0XHRcdC8vIFRoaXMgc2hvdWxkIG5ldmVyIGhhcHBlbiBkdWUgdG8gaW5wdXQgc2FuaXRpc2F0aW9uLlxuXHRcdFx0XHRcdHJldHVybiBmYWxzZTtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXHRcdH0pO1xuXG5cdFx0aWYgKG1hdGNoZWQpIHJldHVybiB0cnVlO1xuXHR9XG5cblx0cmV0dXJuIGZhbHNlO1xufVxuIl0sIm5hbWVzIjpbIkFob0NvcmFzaWNrIiwiUkUyIiwiYWNDYWNoZSIsIk1hcCIsImNoZWNrV29yZE11dGUiLCJub3RlIiwibWUiLCJtdXRlZFdvcmRzIiwidXNlcklkIiwiaWQiLCJsZW5ndGgiLCJ0ZXh0IiwiY3ciLCJ0cmltIiwiYWNhYmxlIiwiZmlsdGVyIiwiQXJyYXkiLCJpc0FycmF5IiwibWFwIiwic29ydCIsInVuYWNhYmxlIiwiYWNDYWNoZUtleSIsImpvaW4iLCJhYyIsImdldCIsIndpdGhQYXR0ZXJucyIsImRlbGV0ZSIsIm9ic29sZXRlS2V5cyIsImtleXMiLCJzaXplIiwic2V0IiwiaXNNYXRjaCIsIm1hdGNoZWQiLCJzb21lIiwiZXZlcnkiLCJrZXl3b3JkIiwiaW5jbHVkZXMiLCJyZWdleHAiLCJtYXRjaCIsInRlc3QiLCJfIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFRCxTQUFTQSxXQUFXLFFBQVEsUUFBUTtBQUNwQyxPQUFPQyxTQUFTLE1BQU07QUFjdEIsTUFBTUMsVUFBVSxJQUFJQztBQUVwQixPQUFPLGVBQWVDLGNBQWNDLElBQWMsRUFBRUMsRUFBK0IsRUFBRUMsVUFBb0M7SUFDeEgsT0FBTztJQUNQLElBQUlELE1BQU9ELEtBQUtHLE1BQU0sS0FBS0YsR0FBR0csRUFBRSxFQUFHLE9BQU87SUFFMUMsSUFBSUYsV0FBV0csTUFBTSxHQUFHLEdBQUc7UUFDMUIsTUFBTUMsT0FBTyxBQUFDLENBQUEsQUFBQ04sQ0FBQUEsS0FBS08sRUFBRSxJQUFJLEVBQUMsSUFBSyxPQUFRUCxDQUFBQSxLQUFLTSxJQUFJLElBQUksRUFBQyxDQUFDLEVBQUdFLElBQUk7UUFFOUQsSUFBSUYsU0FBUyxJQUFJLE9BQU87UUFFeEIsTUFBTUcsU0FBU1AsV0FBV1EsTUFBTSxDQUFDQSxDQUFBQSxTQUFVQyxNQUFNQyxPQUFPLENBQUNGLFdBQVdBLE9BQU9MLE1BQU0sS0FBSyxHQUFHUSxHQUFHLENBQUNILENBQUFBLFNBQVVBLE1BQU0sQ0FBQyxFQUFFLEVBQUVJLElBQUk7UUFDdEgsTUFBTUMsV0FBV2IsV0FBV1EsTUFBTSxDQUFDQSxDQUFBQSxTQUFVLENBQUNDLE1BQU1DLE9BQU8sQ0FBQ0YsV0FBV0EsT0FBT0wsTUFBTSxLQUFLO1FBQ3pGLE1BQU1XLGFBQWFQLE9BQU9RLElBQUksQ0FBQztRQUMvQixNQUFNQyxLQUFLckIsUUFBUXNCLEdBQUcsQ0FBQ0gsZUFBZXJCLFlBQVl5QixZQUFZLENBQUNYO1FBQy9EWixRQUFRd0IsTUFBTSxDQUFDTDtRQUNmLEtBQUssTUFBTU0sZ0JBQWdCekIsUUFBUTBCLElBQUksR0FBSTtZQUMxQyxJQUFJMUIsUUFBUTJCLElBQUksR0FBRyxNQUFNO2dCQUN4QjNCLFFBQVF3QixNQUFNLENBQUNDO1lBQ2hCO1FBQ0Q7UUFDQXpCLFFBQVE0QixHQUFHLENBQUNULFlBQVlFO1FBQ3hCLElBQUlBLEdBQUdRLE9BQU8sQ0FBQ3BCLE9BQU87WUFDckIsT0FBTztRQUNSO1FBRUEsTUFBTXFCLFVBQVVaLFNBQVNhLElBQUksQ0FBQ2xCLENBQUFBO1lBQzdCLElBQUlDLE1BQU1DLE9BQU8sQ0FBQ0YsU0FBUztnQkFDMUIsT0FBT0EsT0FBT21CLEtBQUssQ0FBQ0MsQ0FBQUEsVUFBV3hCLEtBQUt5QixRQUFRLENBQUNEO1lBQzlDLE9BQU87Z0JBQ04sb0JBQW9CO2dCQUNwQixNQUFNRSxTQUFTdEIsT0FBT3VCLEtBQUssQ0FBQztnQkFFNUIsc0RBQXNEO2dCQUN0RCxJQUFJLENBQUNELFFBQVEsT0FBTztnQkFFcEIsSUFBSTtvQkFDSCxPQUFPLElBQUlwQyxJQUFJb0MsTUFBTSxDQUFDLEVBQUUsRUFBRUEsTUFBTSxDQUFDLEVBQUUsRUFBRUUsSUFBSSxDQUFDNUI7Z0JBQzNDLEVBQUUsT0FBTzZCLEdBQUc7b0JBQ1gsc0RBQXNEO29CQUN0RCxPQUFPO2dCQUNSO1lBQ0Q7UUFDRDtRQUVBLElBQUlSLFNBQVMsT0FBTztJQUNyQjtJQUVBLE9BQU87QUFDUiJ9