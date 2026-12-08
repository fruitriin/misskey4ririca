/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export class I18n {
    locale;
    constructor(locale){
        this.locale = locale;
    //#region BIND
    //this.t = this.t.bind(this);
    //#endregion
    }
    // string にしているのは、ドット区切りでのパス指定を許可するため
    // なるべくこのメソッド使うよりもlocale直接参照の方がvueのキャッシュ効いてパフォーマンスが良いかも
    t(key, args) {
        try {
            let str = key.split('.').reduce((o, i)=>o[i], this.locale);
            if (args) {
                for (const [k, v] of Object.entries(args)){
                    str = str.replace(`{${k}}`, v);
                }
            }
            return str;
        } catch (_) {
            console.warn(`missing localization '${key}'`);
            return key;
        }
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2kxOG4udHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBjbGFzcyBJMThuPFQgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG5cdHB1YmxpYyBsb2NhbGU6IFQ7XG5cblx0Y29uc3RydWN0b3IobG9jYWxlOiBUKSB7XG5cdFx0dGhpcy5sb2NhbGUgPSBsb2NhbGU7XG5cblx0XHQvLyNyZWdpb24gQklORFxuXHRcdC8vdGhpcy50ID0gdGhpcy50LmJpbmQodGhpcyk7XG5cdFx0Ly8jZW5kcmVnaW9uXG5cdH1cblxuXHQvLyBzdHJpbmcg44Gr44GX44Gm44GE44KL44Gu44Gv44CB44OJ44OD44OI5Yy65YiH44KK44Gn44Gu44OR44K55oyH5a6a44KS6Kix5Y+v44GZ44KL44Gf44KBXG5cdC8vIOOBquOCi+OBueOBj+OBk+OBruODoeOCveODg+ODieS9v+OBhuOCiOOCiuOCgmxvY2FsZeebtOaOpeWPgueFp+OBruaWueOBjHZ1ZeOBruOCreODo+ODg+OCt+ODpeWKueOBhOOBpuODkeODleOCqeODvOODnuODs+OCueOBjOiJr+OBhOOBi+OCglxuXHRwdWJsaWMgdChrZXk6IHN0cmluZywgYXJncz86IFJlY29yZDxzdHJpbmcsIGFueT4pOiBzdHJpbmcge1xuXHRcdHRyeSB7XG5cdFx0XHRsZXQgc3RyID0ga2V5LnNwbGl0KCcuJykucmVkdWNlKChvLCBpKSA9PiBvW2ldLCB0aGlzLmxvY2FsZSBhcyBhbnkpIGFzIHN0cmluZztcblxuXHRcdFx0aWYgKGFyZ3MpIHtcblx0XHRcdFx0Zm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoYXJncykpIHtcblx0XHRcdFx0XHRzdHIgPSBzdHIucmVwbGFjZShgeyR7a319YCwgdik7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHRcdHJldHVybiBzdHI7XG5cdFx0fSBjYXRjaCAoXykge1xuXHRcdFx0Y29uc29sZS53YXJuKGBtaXNzaW5nIGxvY2FsaXphdGlvbiAnJHtrZXl9J2ApO1xuXHRcdFx0cmV0dXJuIGtleTtcblx0XHR9XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJJMThuIiwibG9jYWxlIiwidCIsImtleSIsImFyZ3MiLCJzdHIiLCJzcGxpdCIsInJlZHVjZSIsIm8iLCJpIiwiayIsInYiLCJPYmplY3QiLCJlbnRyaWVzIiwicmVwbGFjZSIsIl8iLCJjb25zb2xlIiwid2FybiJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsT0FBTyxNQUFNQTtJQUNMQyxPQUFVO0lBRWpCLFlBQVlBLE1BQVMsQ0FBRTtRQUN0QixJQUFJLENBQUNBLE1BQU0sR0FBR0E7SUFFZCxjQUFjO0lBQ2QsNkJBQTZCO0lBQzdCLFlBQVk7SUFDYjtJQUVBLHFDQUFxQztJQUNyQyx1REFBdUQ7SUFDaERDLEVBQUVDLEdBQVcsRUFBRUMsSUFBMEIsRUFBVTtRQUN6RCxJQUFJO1lBQ0gsSUFBSUMsTUFBTUYsSUFBSUcsS0FBSyxDQUFDLEtBQUtDLE1BQU0sQ0FBQyxDQUFDQyxHQUFHQyxJQUFNRCxDQUFDLENBQUNDLEVBQUUsRUFBRSxJQUFJLENBQUNSLE1BQU07WUFFM0QsSUFBSUcsTUFBTTtnQkFDVCxLQUFLLE1BQU0sQ0FBQ00sR0FBR0MsRUFBRSxJQUFJQyxPQUFPQyxPQUFPLENBQUNULE1BQU87b0JBQzFDQyxNQUFNQSxJQUFJUyxPQUFPLENBQUMsQ0FBQyxDQUFDLEVBQUVKLEVBQUUsQ0FBQyxDQUFDLEVBQUVDO2dCQUM3QjtZQUNEO1lBQ0EsT0FBT047UUFDUixFQUFFLE9BQU9VLEdBQUc7WUFDWEMsUUFBUUMsSUFBSSxDQUFDLENBQUMsc0JBQXNCLEVBQUVkLElBQUksQ0FBQyxDQUFDO1lBQzVDLE9BQU9BO1FBQ1I7SUFDRDtBQUNEIn0=