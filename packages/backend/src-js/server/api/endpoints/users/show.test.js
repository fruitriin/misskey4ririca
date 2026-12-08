/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ process.env.NODE_ENV = 'test';
import { getValidator } from "../../../../../test/prelude/get-api-validator.js";
import { paramDef } from "./show.js";
const VALID = true;
const INVALID = false;
describe('api:users/show', ()=>{
    describe('validation', ()=>{
        const v = getValidator(paramDef);
        test('Reject empty', ()=>expect(v({})).toBe(INVALID));
        test('Reject host only', ()=>expect(v({
                host: 'misskey.test'
            })).toBe(INVALID));
        test('Accept userId only', ()=>expect(v({
                userId: '1'
            })).toBe(VALID));
        test('Accept username and host', ()=>expect(v({
                username: 'alice',
                host: 'misskey.test'
            })).toBe(VALID));
    });
});

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy91c2Vycy9zaG93LnRlc3QudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbnByb2Nlc3MuZW52Lk5PREVfRU5WID0gJ3Rlc3QnO1xuXG5pbXBvcnQgeyBnZXRWYWxpZGF0b3IgfSBmcm9tICcuLi8uLi8uLi8uLi8uLi90ZXN0L3ByZWx1ZGUvZ2V0LWFwaS12YWxpZGF0b3IuanMnO1xuaW1wb3J0IHsgcGFyYW1EZWYgfSBmcm9tICcuL3Nob3cuanMnO1xuXG5jb25zdCBWQUxJRCA9IHRydWU7XG5jb25zdCBJTlZBTElEID0gZmFsc2U7XG5cbmRlc2NyaWJlKCdhcGk6dXNlcnMvc2hvdycsICgpID0+IHtcblx0ZGVzY3JpYmUoJ3ZhbGlkYXRpb24nLCAoKSA9PiB7XG5cdFx0Y29uc3QgdiA9IGdldFZhbGlkYXRvcihwYXJhbURlZik7XG5cblx0XHR0ZXN0KCdSZWplY3QgZW1wdHknLCAoKSA9PiBleHBlY3Qodih7fSkpLnRvQmUoSU5WQUxJRCkpO1xuXHRcdHRlc3QoJ1JlamVjdCBob3N0IG9ubHknLCAoKSA9PiBleHBlY3Qodih7IGhvc3Q6ICdtaXNza2V5LnRlc3QnIH0pKS50b0JlKElOVkFMSUQpKTtcblx0XHR0ZXN0KCdBY2NlcHQgdXNlcklkIG9ubHknLCAoKSA9PiBleHBlY3Qodih7IHVzZXJJZDogJzEnIH0pKS50b0JlKFZBTElEKSk7XG5cdFx0dGVzdCgnQWNjZXB0IHVzZXJuYW1lIGFuZCBob3N0JywgKCkgPT4gZXhwZWN0KHYoeyB1c2VybmFtZTogJ2FsaWNlJywgaG9zdDogJ21pc3NrZXkudGVzdCcgfSkpLnRvQmUoVkFMSUQpKTtcblx0fSk7XG59KTtcbiJdLCJuYW1lcyI6WyJwcm9jZXNzIiwiZW52IiwiTk9ERV9FTlYiLCJnZXRWYWxpZGF0b3IiLCJwYXJhbURlZiIsIlZBTElEIiwiSU5WQUxJRCIsImRlc2NyaWJlIiwidiIsInRlc3QiLCJleHBlY3QiLCJ0b0JlIiwiaG9zdCIsInVzZXJJZCIsInVzZXJuYW1lIl0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FFREEsUUFBUUMsR0FBRyxDQUFDQyxRQUFRLEdBQUc7QUFFdkIsU0FBU0MsWUFBWSxRQUFRLG1EQUFtRDtBQUNoRixTQUFTQyxRQUFRLFFBQVEsWUFBWTtBQUVyQyxNQUFNQyxRQUFRO0FBQ2QsTUFBTUMsVUFBVTtBQUVoQkMsU0FBUyxrQkFBa0I7SUFDMUJBLFNBQVMsY0FBYztRQUN0QixNQUFNQyxJQUFJTCxhQUFhQztRQUV2QkssS0FBSyxnQkFBZ0IsSUFBTUMsT0FBT0YsRUFBRSxDQUFDLElBQUlHLElBQUksQ0FBQ0w7UUFDOUNHLEtBQUssb0JBQW9CLElBQU1DLE9BQU9GLEVBQUU7Z0JBQUVJLE1BQU07WUFBZSxJQUFJRCxJQUFJLENBQUNMO1FBQ3hFRyxLQUFLLHNCQUFzQixJQUFNQyxPQUFPRixFQUFFO2dCQUFFSyxRQUFRO1lBQUksSUFBSUYsSUFBSSxDQUFDTjtRQUNqRUksS0FBSyw0QkFBNEIsSUFBTUMsT0FBT0YsRUFBRTtnQkFBRU0sVUFBVTtnQkFBU0YsTUFBTTtZQUFlLElBQUlELElBQUksQ0FBQ047SUFDcEc7QUFDRCJ9