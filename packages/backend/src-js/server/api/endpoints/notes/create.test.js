/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ process.env.NODE_ENV = 'test';
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { describe, test, expect } from "@jest/globals";
import { getValidator } from "../../../../../test/prelude/get-api-validator.js";
import { paramDef } from "./create.js";
const _filename = fileURLToPath(import.meta.url);
const _dirname = dirname(_filename);
const VALID = true;
const INVALID = false;
describe('api:notes/create', ()=>{
    describe('validation', ()=>{
        const v = getValidator(paramDef);
        const tooLong = readFile(_dirname + '/../../../../../test/resources/misskey.svg', 'utf-8');
        test('reject empty', ()=>{
            const valid = v({});
            expect(valid).toBe(INVALID);
        });
        describe('text', ()=>{
            test('simple post', ()=>{
                expect(v({
                    text: 'Hello, world!'
                })).toBe(VALID);
            });
            test('null post', ()=>{
                expect(v({
                    text: null
                })).toBe(INVALID);
            });
            test('0 characters post', ()=>{
                expect(v({
                    text: ''
                })).toBe(INVALID);
            });
            test('over 3000 characters post', async ()=>{
                expect(v({
                    text: await tooLong
                })).toBe(INVALID);
            });
            test('whitespace-only post', ()=>{
                expect(v({
                    text: ' '
                })).toBe(INVALID);
            });
        });
        describe('cw', ()=>{
            test('simple cw', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    cw: 'Hello, world!'
                })).toBe(VALID);
            });
            test('null cw', ()=>{
                expect(v({
                    text: 'Body',
                    cw: null
                })).toBe(VALID);
            });
            test('0 characters cw', ()=>{
                expect(v({
                    text: 'Body',
                    cw: ''
                })).toBe(INVALID);
            });
            test('reject only cw', ()=>{
                expect(v({
                    cw: 'Hello, world!'
                })).toBe(INVALID);
            });
            test('over 100 characters cw', async ()=>{
                expect(v({
                    text: 'Body',
                    cw: await tooLong
                })).toBe(INVALID);
            });
        });
        describe('visibility', ()=>{
            test('public', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    visibility: 'public'
                })).toBe(VALID);
            });
            test('home', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    visibility: 'home'
                })).toBe(VALID);
            });
            test('followers', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    visibility: 'followers'
                })).toBe(VALID);
            });
            test('reject only visibility', ()=>{
                expect(v({
                    visibility: 'public'
                })).toBe(INVALID);
            });
            test('reject invalid visibility', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    visibility: 'invalid'
                })).toBe(INVALID);
            });
            test('reject null visibility', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    visibility: null
                })).toBe(INVALID);
            });
            describe('visibility:specified', ()=>{
                test('specified without visibleUserIds', ()=>{
                    expect(v({
                        text: 'Hello, world!',
                        visibility: 'specified'
                    })).toBe(VALID);
                });
                test('specified with empty visibleUserIds', ()=>{
                    expect(v({
                        text: 'Hello, world!',
                        visibility: 'specified',
                        visibleUserIds: []
                    })).toBe(VALID);
                });
                test('reject specified with non unique visibleUserIds', ()=>{
                    expect(v({
                        text: 'Hello, world!',
                        visibility: 'specified',
                        visibleUserIds: [
                            '1',
                            '1',
                            '2'
                        ]
                    })).toBe(INVALID);
                });
                test('reject specified with null visibleUserIds', ()=>{
                    expect(v({
                        text: 'Hello, world!',
                        visibility: 'specified',
                        visibleUserIds: null
                    })).toBe(INVALID);
                });
            });
        });
        describe('fileIds', ()=>{
            test('only fileIds', ()=>{
                expect(v({
                    fileIds: [
                        '1',
                        '2',
                        '3'
                    ]
                })).toBe(VALID);
            });
            test('text and fileIds', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    fileIds: [
                        '1',
                        '2',
                        '3'
                    ]
                })).toBe(VALID);
            });
            test('reject null fileIds', ()=>{
                expect(v({
                    fileIds: null
                })).toBe(INVALID);
            });
            test('reject text and null fileIds （複合的なanyOfのバリデーションが正しく動作する）', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    fileIds: null
                })).toBe(INVALID);
            });
            test('reject 0 files', ()=>{
                expect(v({
                    fileIds: []
                })).toBe(INVALID);
            });
            test('reject non unique', ()=>{
                expect(v({
                    fileIds: [
                        '1',
                        '1',
                        '2'
                    ]
                })).toBe(INVALID);
            });
            test('reject invalid id', ()=>{
                expect(v({
                    fileIds: [
                        'あ'
                    ]
                })).toBe(INVALID);
            });
            test('reject over 17 files', ()=>{
                const valid = v({
                    text: 'Hello, world!',
                    fileIds: [
                        '1',
                        '2',
                        '3',
                        '4',
                        '5',
                        '6',
                        '7',
                        '8',
                        '9',
                        '10',
                        '11',
                        '12',
                        '13',
                        '14',
                        '15',
                        '16',
                        '17',
                        '18'
                    ]
                });
                expect(valid).toBe(INVALID);
            });
        });
        describe('poll', ()=>{
            test('note with poll', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    poll: {
                        choices: [
                            'a',
                            'b',
                            'c'
                        ]
                    }
                })).toBe(VALID);
            });
            test('null poll', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    poll: null
                })).toBe(VALID);
            });
            test('allow only poll', ()=>{
                expect(v({
                    poll: {
                        choices: [
                            'a',
                            'b',
                            'c'
                        ]
                    }
                })).toBe(VALID);
            });
            test('poll with expiresAt', async ()=>{
                expect(v({
                    poll: {
                        choices: [
                            'a',
                            'b',
                            'c'
                        ],
                        expiresAt: 1
                    }
                })).toBe(VALID);
            });
            test('poll with expiredAfter', async ()=>{
                expect(v({
                    poll: {
                        choices: [
                            'a',
                            'b',
                            'c'
                        ],
                        expiredAfter: 1
                    }
                })).toBe(VALID);
            });
            test('reject poll without choices', ()=>{
                expect(v({
                    poll: {}
                })).toBe(INVALID);
            });
            test('reject poll with empty choices', ()=>{
                expect(v({
                    poll: {
                        choices: []
                    }
                })).toBe(INVALID);
            });
            test('reject poll with null choices', ()=>{
                expect(v({
                    poll: {
                        choices: null
                    }
                })).toBe(INVALID);
            });
            test('reject poll with 1 choice', ()=>{
                expect(v({
                    poll: {
                        choices: [
                            'a'
                        ]
                    }
                })).toBe(INVALID);
            });
            test('reject poll with too long choice', async ()=>{
                expect(v({
                    poll: {
                        choices: [
                            await tooLong,
                            '2'
                        ]
                    }
                })).toBe(INVALID);
            });
            test('reject poll with too many choices', ()=>{
                expect(v({
                    poll: {
                        choices: [
                            'a',
                            'b',
                            'c',
                            'd',
                            'e',
                            'f',
                            'g',
                            'h',
                            'i',
                            'j',
                            'k'
                        ]
                    }
                })).toBe(INVALID);
            });
            test('reject poll with non unique choices', ()=>{
                expect(v({
                    poll: {
                        choices: [
                            'a',
                            'a',
                            'b',
                            'c'
                        ]
                    }
                })).toBe(INVALID);
            });
            test('reject poll with expiredAfter 0', async ()=>{
                expect(v({
                    poll: {
                        choices: [
                            'a',
                            'b',
                            'c'
                        ],
                        expiredAfter: 0
                    }
                })).toBe(INVALID);
            });
        });
        describe('renote', ()=>{
            test('just a renote', ()=>{
                expect(v({
                    renoteId: '1'
                })).toBe(VALID);
            });
            test('just a quote', ()=>{
                expect(v({
                    text: 'Hello, world!',
                    renoteId: '1'
                })).toBe(VALID);
            });
            test('reject invalid renoteId', ()=>{
                expect(v({
                    renoteId: 'あ'
                })).toBe(INVALID);
            });
        });
        test('text, fileIds and poll', ()=>{
            expect(v({
                text: 'Hello, world!',
                fileIds: [
                    '1',
                    '2',
                    '3'
                ],
                poll: {
                    choices: [
                        'a',
                        'b',
                        'c'
                    ]
                }
            })).toBe(VALID);
        });
        test('text, invalid fileIds and invalid poll', ()=>{
            expect(v({
                text: 'Hello, world!',
                fileIds: [
                    'あ'
                ],
                poll: {
                    choices: [
                        'a'
                    ]
                }
            })).toBe(INVALID);
        });
    });
});

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL2VuZHBvaW50cy9ub3Rlcy9jcmVhdGUudGVzdC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxucHJvY2Vzcy5lbnYuTk9ERV9FTlYgPSAndGVzdCc7XG5cbmltcG9ydCB7IHJlYWRGaWxlIH0gZnJvbSAnbm9kZTpmcy9wcm9taXNlcyc7XG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoIH0gZnJvbSAnbm9kZTp1cmwnO1xuaW1wb3J0IHsgZGlybmFtZSB9IGZyb20gJ25vZGU6cGF0aCc7XG5pbXBvcnQgeyBkZXNjcmliZSwgdGVzdCwgZXhwZWN0IH0gZnJvbSAnQGplc3QvZ2xvYmFscyc7XG5pbXBvcnQgeyBnZXRWYWxpZGF0b3IgfSBmcm9tICcuLi8uLi8uLi8uLi8uLi90ZXN0L3ByZWx1ZGUvZ2V0LWFwaS12YWxpZGF0b3IuanMnO1xuaW1wb3J0IHsgcGFyYW1EZWYgfSBmcm9tICcuL2NyZWF0ZS5qcyc7XG5cbmNvbnN0IF9maWxlbmFtZSA9IGZpbGVVUkxUb1BhdGgoaW1wb3J0Lm1ldGEudXJsKTtcbmNvbnN0IF9kaXJuYW1lID0gZGlybmFtZShfZmlsZW5hbWUpO1xuXG5jb25zdCBWQUxJRCA9IHRydWU7XG5jb25zdCBJTlZBTElEID0gZmFsc2U7XG5cbmRlc2NyaWJlKCdhcGk6bm90ZXMvY3JlYXRlJywgKCkgPT4ge1xuXHRkZXNjcmliZSgndmFsaWRhdGlvbicsICgpID0+IHtcblx0XHRjb25zdCB2ID0gZ2V0VmFsaWRhdG9yKHBhcmFtRGVmKTtcblx0XHRjb25zdCB0b29Mb25nID0gcmVhZEZpbGUoX2Rpcm5hbWUgKyAnLy4uLy4uLy4uLy4uLy4uL3Rlc3QvcmVzb3VyY2VzL21pc3NrZXkuc3ZnJywgJ3V0Zi04Jyk7XG5cblx0XHR0ZXN0KCdyZWplY3QgZW1wdHknLCAoKSA9PiB7XG5cdFx0XHRjb25zdCB2YWxpZCA9IHYoeyB9KTtcblx0XHRcdGV4cGVjdCh2YWxpZCkudG9CZShJTlZBTElEKTtcblx0XHR9KTtcblxuXHRcdGRlc2NyaWJlKCd0ZXh0JywgKCkgPT4ge1xuXHRcdFx0dGVzdCgnc2ltcGxlIHBvc3QnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJ0hlbGxvLCB3b3JsZCEnIH0pKVxuXHRcdFx0XHRcdC50b0JlKFZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdudWxsIHBvc3QnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogbnVsbCB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCcwIGNoYXJhY3RlcnMgcG9zdCcsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyB0ZXh0OiAnJyB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdvdmVyIDMwMDAgY2hhcmFjdGVycyBwb3N0JywgYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHRleHQ6IGF3YWl0IHRvb0xvbmcgfSkpXG5cdFx0XHRcdFx0LnRvQmUoSU5WQUxJRCk7XG5cdFx0XHR9KTtcblxuXHRcdFx0dGVzdCgnd2hpdGVzcGFjZS1vbmx5IHBvc3QnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJyAnIH0pKVxuXHRcdFx0XHRcdC50b0JlKElOVkFMSUQpO1xuXHRcdFx0fSk7XG5cdFx0fSk7XG5cblx0XHRkZXNjcmliZSgnY3cnLCAoKSA9PiB7XG5cdFx0XHR0ZXN0KCdzaW1wbGUgY3cnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJ0hlbGxvLCB3b3JsZCEnLCBjdzogJ0hlbGxvLCB3b3JsZCEnIH0pKVxuXHRcdFx0XHRcdC50b0JlKFZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdudWxsIGN3JywgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHRleHQ6ICdCb2R5JywgY3c6IG51bGwgfSkpXG5cdFx0XHRcdFx0LnRvQmUoVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJzAgY2hhcmFjdGVycyBjdycsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyB0ZXh0OiAnQm9keScsIGN3OiAnJyB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3Qgb25seSBjdycsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBjdzogJ0hlbGxvLCB3b3JsZCEnIH0pKVxuXHRcdFx0XHRcdC50b0JlKElOVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJ292ZXIgMTAwIGNoYXJhY3RlcnMgY3cnLCBhc3luYyAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJ0JvZHknLCBjdzogYXdhaXQgdG9vTG9uZyB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXHRcdH0pO1xuXG5cdFx0ZGVzY3JpYmUoJ3Zpc2liaWxpdHknLCAoKSA9PiB7XG5cdFx0XHR0ZXN0KCdwdWJsaWMnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJ0hlbGxvLCB3b3JsZCEnLCB2aXNpYmlsaXR5OiAncHVibGljJyB9KSlcblx0XHRcdFx0XHQudG9CZShWQUxJRCk7XG5cdFx0XHR9KTtcblxuXHRcdFx0dGVzdCgnaG9tZScsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyB0ZXh0OiAnSGVsbG8sIHdvcmxkIScsIHZpc2liaWxpdHk6ICdob21lJyB9KSlcblx0XHRcdFx0XHQudG9CZShWQUxJRCk7XG5cdFx0XHR9KTtcblxuXHRcdFx0dGVzdCgnZm9sbG93ZXJzJywgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHRleHQ6ICdIZWxsbywgd29ybGQhJywgdmlzaWJpbGl0eTogJ2ZvbGxvd2VycycgfSkpXG5cdFx0XHRcdFx0LnRvQmUoVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJ3JlamVjdCBvbmx5IHZpc2liaWxpdHknLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgdmlzaWJpbGl0eTogJ3B1YmxpYycgfSkpXG5cdFx0XHRcdFx0LnRvQmUoSU5WQUxJRCk7XG5cdFx0XHR9KTtcblxuXHRcdFx0dGVzdCgncmVqZWN0IGludmFsaWQgdmlzaWJpbGl0eScsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyB0ZXh0OiAnSGVsbG8sIHdvcmxkIScsIHZpc2liaWxpdHk6ICdpbnZhbGlkJyB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3QgbnVsbCB2aXNpYmlsaXR5JywgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHRleHQ6ICdIZWxsbywgd29ybGQhJywgdmlzaWJpbGl0eTogbnVsbCB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHRkZXNjcmliZSgndmlzaWJpbGl0eTpzcGVjaWZpZWQnLCAoKSA9PiB7XG5cdFx0XHRcdHRlc3QoJ3NwZWNpZmllZCB3aXRob3V0IHZpc2libGVVc2VySWRzJywgKCkgPT4ge1xuXHRcdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJ0hlbGxvLCB3b3JsZCEnLCB2aXNpYmlsaXR5OiAnc3BlY2lmaWVkJyB9KSlcblx0XHRcdFx0XHRcdC50b0JlKFZBTElEKTtcblx0XHRcdFx0fSk7XG5cblx0XHRcdFx0dGVzdCgnc3BlY2lmaWVkIHdpdGggZW1wdHkgdmlzaWJsZVVzZXJJZHMnLCAoKSA9PiB7XG5cdFx0XHRcdFx0ZXhwZWN0KHYoeyB0ZXh0OiAnSGVsbG8sIHdvcmxkIScsIHZpc2liaWxpdHk6ICdzcGVjaWZpZWQnLCB2aXNpYmxlVXNlcklkczogW10gfSkpXG5cdFx0XHRcdFx0XHQudG9CZShWQUxJRCk7XG5cdFx0XHRcdH0pO1xuXG5cdFx0XHRcdHRlc3QoJ3JlamVjdCBzcGVjaWZpZWQgd2l0aCBub24gdW5pcXVlIHZpc2libGVVc2VySWRzJywgKCkgPT4ge1xuXHRcdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJ0hlbGxvLCB3b3JsZCEnLCB2aXNpYmlsaXR5OiAnc3BlY2lmaWVkJywgdmlzaWJsZVVzZXJJZHM6IFsnMScsICcxJywgJzInXSB9KSlcblx0XHRcdFx0XHRcdC50b0JlKElOVkFMSUQpO1xuXHRcdFx0XHR9KTtcblxuXHRcdFx0XHR0ZXN0KCdyZWplY3Qgc3BlY2lmaWVkIHdpdGggbnVsbCB2aXNpYmxlVXNlcklkcycsICgpID0+IHtcblx0XHRcdFx0XHRleHBlY3Qodih7IHRleHQ6ICdIZWxsbywgd29ybGQhJywgdmlzaWJpbGl0eTogJ3NwZWNpZmllZCcsIHZpc2libGVVc2VySWRzOiBudWxsIH0pKVxuXHRcdFx0XHRcdFx0LnRvQmUoSU5WQUxJRCk7XG5cdFx0XHRcdH0pO1xuXHRcdFx0fSk7XG5cdFx0fSk7XG5cblx0XHRkZXNjcmliZSgnZmlsZUlkcycsICgpID0+IHtcblx0XHRcdHRlc3QoJ29ubHkgZmlsZUlkcycsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBmaWxlSWRzOiBbJzEnLCAnMicsICczJ10gfSkpXG5cdFx0XHRcdFx0LnRvQmUoVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJ3RleHQgYW5kIGZpbGVJZHMnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJ0hlbGxvLCB3b3JsZCEnLCBmaWxlSWRzOiBbJzEnLCAnMicsICczJ10gfSkpXG5cdFx0XHRcdFx0LnRvQmUoVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJ3JlamVjdCBudWxsIGZpbGVJZHMnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgZmlsZUlkczogbnVsbCB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3QgdGV4dCBhbmQgbnVsbCBmaWxlSWRzIO+8iOikh+WQiOeahOOBqmFueU9m44Gu44OQ44Oq44OH44O844K344On44Oz44GM5q2j44GX44GP5YuV5L2c44GZ44KL77yJJywgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHRleHQ6ICdIZWxsbywgd29ybGQhJywgZmlsZUlkczogbnVsbCB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3QgMCBmaWxlcycsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBmaWxlSWRzOiBbXSB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3Qgbm9uIHVuaXF1ZScsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBmaWxlSWRzOiBbJzEnLCAnMScsICcyJ10gfSkpXG5cdFx0XHRcdFx0LnRvQmUoSU5WQUxJRCk7XG5cdFx0XHR9KTtcblxuXHRcdFx0dGVzdCgncmVqZWN0IGludmFsaWQgaWQnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgZmlsZUlkczogWyfjgYInXSB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3Qgb3ZlciAxNyBmaWxlcycsICgpID0+IHtcblx0XHRcdFx0Y29uc3QgdmFsaWQgPSB2KHsgdGV4dDogJ0hlbGxvLCB3b3JsZCEnLCBmaWxlSWRzOiBbJzEnLCAnMicsICczJywgJzQnLCAnNScsICc2JywgJzcnLCAnOCcsICc5JywgJzEwJywgJzExJywgJzEyJywgJzEzJywgJzE0JywgJzE1JywgJzE2JywgJzE3JywgJzE4J10gfSk7XG5cdFx0XHRcdGV4cGVjdCh2YWxpZCkudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXHRcdH0pO1xuXG5cdFx0ZGVzY3JpYmUoJ3BvbGwnLCAoKSA9PiB7XG5cdFx0XHR0ZXN0KCdub3RlIHdpdGggcG9sbCcsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyB0ZXh0OiAnSGVsbG8sIHdvcmxkIScsIHBvbGw6IHsgY2hvaWNlczogWydhJywgJ2InLCAnYyddIH0gfSkpXG5cdFx0XHRcdFx0LnRvQmUoVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJ251bGwgcG9sbCcsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyB0ZXh0OiAnSGVsbG8sIHdvcmxkIScsIHBvbGw6IG51bGwgfSkpXG5cdFx0XHRcdFx0LnRvQmUoVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJ2FsbG93IG9ubHkgcG9sbCcsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBwb2xsOiB7IGNob2ljZXM6IFsnYScsICdiJywgJ2MnXSB9IH0pKVxuXHRcdFx0XHRcdC50b0JlKFZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdwb2xsIHdpdGggZXhwaXJlc0F0JywgYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHBvbGw6IHsgY2hvaWNlczogWydhJywgJ2InLCAnYyddLCBleHBpcmVzQXQ6IDEgfSB9KSlcblx0XHRcdFx0XHQudG9CZShWQUxJRCk7XG5cdFx0XHR9KTtcblxuXHRcdFx0dGVzdCgncG9sbCB3aXRoIGV4cGlyZWRBZnRlcicsIGFzeW5jICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBwb2xsOiB7IGNob2ljZXM6IFsnYScsICdiJywgJ2MnXSwgZXhwaXJlZEFmdGVyOiAxIH0gfSkpXG5cdFx0XHRcdFx0LnRvQmUoVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJ3JlamVjdCBwb2xsIHdpdGhvdXQgY2hvaWNlcycsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBwb2xsOiB7IH0gfSkpXG5cdFx0XHRcdFx0LnRvQmUoSU5WQUxJRCk7XG5cdFx0XHR9KTtcblxuXHRcdFx0dGVzdCgncmVqZWN0IHBvbGwgd2l0aCBlbXB0eSBjaG9pY2VzJywgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHBvbGw6IHsgY2hvaWNlczogW10gfSB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3QgcG9sbCB3aXRoIG51bGwgY2hvaWNlcycsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBwb2xsOiB7IGNob2ljZXM6IG51bGwgfSB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3QgcG9sbCB3aXRoIDEgY2hvaWNlJywgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHBvbGw6IHsgY2hvaWNlczogWydhJ10gfSB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3QgcG9sbCB3aXRoIHRvbyBsb25nIGNob2ljZScsIGFzeW5jICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyBwb2xsOiB7IGNob2ljZXM6IFthd2FpdCB0b29Mb25nLCAnMiddIH0gfSkpXG5cdFx0XHRcdFx0LnRvQmUoSU5WQUxJRCk7XG5cdFx0XHR9KTtcblxuXHRcdFx0dGVzdCgncmVqZWN0IHBvbGwgd2l0aCB0b28gbWFueSBjaG9pY2VzJywgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHBvbGw6IHsgY2hvaWNlczogWydhJywgJ2InLCAnYycsICdkJywgJ2UnLCAnZicsICdnJywgJ2gnLCAnaScsICdqJywgJ2snXSB9IH0pKVxuXHRcdFx0XHRcdC50b0JlKElOVkFMSUQpO1xuXHRcdFx0fSk7XG5cblx0XHRcdHRlc3QoJ3JlamVjdCBwb2xsIHdpdGggbm9uIHVuaXF1ZSBjaG9pY2VzJywgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHBvbGw6IHsgY2hvaWNlczogWydhJywgJ2EnLCAnYicsICdjJ10gfSB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXG5cdFx0XHR0ZXN0KCdyZWplY3QgcG9sbCB3aXRoIGV4cGlyZWRBZnRlciAwJywgYXN5bmMgKCkgPT4ge1xuXHRcdFx0XHRleHBlY3Qodih7IHBvbGw6IHsgY2hvaWNlczogWydhJywgJ2InLCAnYyddLCBleHBpcmVkQWZ0ZXI6IDAgfSB9KSlcblx0XHRcdFx0XHQudG9CZShJTlZBTElEKTtcblx0XHRcdH0pO1xuXHRcdH0pO1xuXG5cdFx0ZGVzY3JpYmUoJ3Jlbm90ZScsICgpID0+IHtcblx0XHRcdHRlc3QoJ2p1c3QgYSByZW5vdGUnLCAoKSA9PiB7XG5cdFx0XHRcdGV4cGVjdCh2KHsgcmVub3RlSWQ6ICcxJyB9KSlcblx0XHRcdFx0XHQudG9CZShWQUxJRCk7XG5cdFx0XHR9KTtcblx0XHRcdHRlc3QoJ2p1c3QgYSBxdW90ZScsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyB0ZXh0OiAnSGVsbG8sIHdvcmxkIScsIHJlbm90ZUlkOiAnMScgfSkpXG5cdFx0XHRcdFx0LnRvQmUoVkFMSUQpO1xuXHRcdFx0fSk7XG5cdFx0XHR0ZXN0KCdyZWplY3QgaW52YWxpZCByZW5vdGVJZCcsICgpID0+IHtcblx0XHRcdFx0ZXhwZWN0KHYoeyByZW5vdGVJZDogJ+OBgicgfSkpXG5cdFx0XHRcdFx0LnRvQmUoSU5WQUxJRCk7XG5cdFx0XHR9KTtcblx0XHR9KTtcblxuXHRcdHRlc3QoJ3RleHQsIGZpbGVJZHMgYW5kIHBvbGwnLCAoKSA9PiB7XG5cdFx0XHRleHBlY3Qodih7IHRleHQ6ICdIZWxsbywgd29ybGQhJywgZmlsZUlkczogWycxJywgJzInLCAnMyddLCBwb2xsOiB7IGNob2ljZXM6IFsnYScsICdiJywgJ2MnXSB9IH0pKVxuXHRcdFx0XHQudG9CZShWQUxJRCk7XG5cdFx0fSk7XG5cblx0XHR0ZXN0KCd0ZXh0LCBpbnZhbGlkIGZpbGVJZHMgYW5kIGludmFsaWQgcG9sbCcsICgpID0+IHtcblx0XHRcdGV4cGVjdCh2KHsgdGV4dDogJ0hlbGxvLCB3b3JsZCEnLCBmaWxlSWRzOiBbJ+OBgiddLCBwb2xsOiB7IGNob2ljZXM6IFsnYSddIH0gfSkpXG5cdFx0XHRcdC50b0JlKElOVkFMSUQpO1xuXHRcdH0pO1xuXHR9KTtcbn0pO1xuIl0sIm5hbWVzIjpbInByb2Nlc3MiLCJlbnYiLCJOT0RFX0VOViIsInJlYWRGaWxlIiwiZmlsZVVSTFRvUGF0aCIsImRpcm5hbWUiLCJkZXNjcmliZSIsInRlc3QiLCJleHBlY3QiLCJnZXRWYWxpZGF0b3IiLCJwYXJhbURlZiIsIl9maWxlbmFtZSIsInVybCIsIl9kaXJuYW1lIiwiVkFMSUQiLCJJTlZBTElEIiwidiIsInRvb0xvbmciLCJ2YWxpZCIsInRvQmUiLCJ0ZXh0IiwiY3ciLCJ2aXNpYmlsaXR5IiwidmlzaWJsZVVzZXJJZHMiLCJmaWxlSWRzIiwicG9sbCIsImNob2ljZXMiLCJleHBpcmVzQXQiLCJleHBpcmVkQWZ0ZXIiLCJyZW5vdGVJZCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRURBLFFBQVFDLEdBQUcsQ0FBQ0MsUUFBUSxHQUFHO0FBRXZCLFNBQVNDLFFBQVEsUUFBUSxtQkFBbUI7QUFDNUMsU0FBU0MsYUFBYSxRQUFRLFdBQVc7QUFDekMsU0FBU0MsT0FBTyxRQUFRLFlBQVk7QUFDcEMsU0FBU0MsUUFBUSxFQUFFQyxJQUFJLEVBQUVDLE1BQU0sUUFBUSxnQkFBZ0I7QUFDdkQsU0FBU0MsWUFBWSxRQUFRLG1EQUFtRDtBQUNoRixTQUFTQyxRQUFRLFFBQVEsY0FBYztBQUV2QyxNQUFNQyxZQUFZUCxjQUFjLFlBQVlRLEdBQUc7QUFDL0MsTUFBTUMsV0FBV1IsUUFBUU07QUFFekIsTUFBTUcsUUFBUTtBQUNkLE1BQU1DLFVBQVU7QUFFaEJULFNBQVMsb0JBQW9CO0lBQzVCQSxTQUFTLGNBQWM7UUFDdEIsTUFBTVUsSUFBSVAsYUFBYUM7UUFDdkIsTUFBTU8sVUFBVWQsU0FBU1UsV0FBVyw4Q0FBOEM7UUFFbEZOLEtBQUssZ0JBQWdCO1lBQ3BCLE1BQU1XLFFBQVFGLEVBQUUsQ0FBRTtZQUNsQlIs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