function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function _ts_metadata(k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { PrimaryColumn, Entity, JoinColumn, Column, OneToOne } from "typeorm";
import { id } from "./util/id.js";
import { MiUser } from "./User.js";
export class MiUserKeypair {
    userId;
    user;
    publicKey;
    privateKey;
    constructor(data){
        if (data == null) return;
        for (const [k, v] of Object.entries(data)){
            this[k] = v;
        }
    }
}
_ts_decorate([
    PrimaryColumn(id()),
    _ts_metadata("design:type", Object)
], MiUserKeypair.prototype, "userId", void 0);
_ts_decorate([
    OneToOne(()=>MiUser, {
        onDelete: 'CASCADE'
    }),
    JoinColumn(),
    _ts_metadata("design:type", Object)
], MiUserKeypair.prototype, "user", void 0);
_ts_decorate([
    Column('varchar', {
        length: 4096
    }),
    _ts_metadata("design:type", String)
], MiUserKeypair.prototype, "publicKey", void 0);
_ts_decorate([
    Column('varchar', {
        length: 4096
    }),
    _ts_metadata("design:type", String)
], MiUserKeypair.prototype, "privateKey", void 0);
MiUserKeypair = _ts_decorate([
    Entity('user_keypair'),
    _ts_metadata("design:type", Function),
    _ts_metadata("design:paramtypes", [
        typeof Partial === "undefined" ? Object : Partial
    ])
], MiUserKeypair);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9tb2RlbHMvVXNlcktleXBhaXIudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmltcG9ydCB7IFByaW1hcnlDb2x1bW4sIEVudGl0eSwgSm9pbkNvbHVtbiwgQ29sdW1uLCBPbmVUb09uZSB9IGZyb20gJ3R5cGVvcm0nO1xuaW1wb3J0IHsgaWQgfSBmcm9tICcuL3V0aWwvaWQuanMnO1xuaW1wb3J0IHsgTWlVc2VyIH0gZnJvbSAnLi9Vc2VyLmpzJztcblxuQEVudGl0eSgndXNlcl9rZXlwYWlyJylcbmV4cG9ydCBjbGFzcyBNaVVzZXJLZXlwYWlyIHtcblx0QFByaW1hcnlDb2x1bW4oaWQoKSlcblx0cHVibGljIHVzZXJJZDogTWlVc2VyWydpZCddO1xuXG5cdEBPbmVUb09uZSgoKSA9PiBNaVVzZXIsIHtcblx0XHRvbkRlbGV0ZTogJ0NBU0NBREUnLFxuXHR9KVxuXHRASm9pbkNvbHVtbigpXG5cdHB1YmxpYyB1c2VyOiBNaVVzZXIgfCBudWxsO1xuXG5cdEBDb2x1bW4oJ3ZhcmNoYXInLCB7XG5cdFx0bGVuZ3RoOiA0MDk2LFxuXHR9KVxuXHRwdWJsaWMgcHVibGljS2V5OiBzdHJpbmc7XG5cblx0QENvbHVtbigndmFyY2hhcicsIHtcblx0XHRsZW5ndGg6IDQwOTYsXG5cdH0pXG5cdHB1YmxpYyBwcml2YXRlS2V5OiBzdHJpbmc7XG5cblx0Y29uc3RydWN0b3IoZGF0YTogUGFydGlhbDxNaVVzZXJLZXlwYWlyPikge1xuXHRcdGlmIChkYXRhID09IG51bGwpIHJldHVybjtcblxuXHRcdGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEpKSB7XG5cdFx0XHQodGhpcyBhcyBhbnkpW2tdID0gdjtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJQcmltYXJ5Q29sdW1uIiwiRW50aXR5IiwiSm9pbkNvbHVtbiIsIkNvbHVtbiIsIk9uZVRvT25lIiwiaWQiLCJNaVVzZXIiLCJNaVVzZXJLZXlwYWlyIiwidXNlcklkIiwidXNlciIsInB1YmxpY0tleSIsInByaXZhdGVLZXkiLCJkYXRhIiwiayIsInYiLCJPYmplY3QiLCJlbnRyaWVzIiwib25EZWxldGUiLCJsZW5ndGgiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLGFBQWEsRUFBRUMsTUFBTSxFQUFFQyxVQUFVLEVBQUVDLE1BQU0sRUFBRUMsUUFBUSxRQUFRLFVBQVU7QUFDOUUsU0FBU0MsRUFBRSxRQUFRLGVBQWU7QUFDbEMsU0FBU0MsTUFBTSxRQUFRLFlBQVk7QUFHbkMsT0FBTyxNQUFNQztJQUVMQyxPQUFxQjtJQU1yQkMsS0FBb0I7SUFLcEJDLFVBQWtCO0lBS2xCQyxXQUFtQjtJQUUxQixZQUFZQyxJQUE0QixDQUFFO1FBQ3pDLElBQUlBLFFBQVEsTUFBTTtRQUVsQixLQUFLLE1BQU0sQ0FBQ0MsR0FBR0MsRUFBRSxJQUFJQyxPQUFPQyxPQUFPLENBQUNKLE1BQU87WUFDMUMsQUFBQyxJQUFJLEFBQVEsQ0FBQ0MsRUFBRSxHQUFHQztRQUNwQjtJQUNEO0FBQ0Q7Ozs7OztpQkF2QmlCUjtRQUNmVyxVQUFVOzs7Ozs7O1FBTVZDLFFBQVE7Ozs7OztRQUtSQSxRQUFRIn0=