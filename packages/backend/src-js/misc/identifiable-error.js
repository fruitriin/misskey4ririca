/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ /**
 * ID付きエラー
 */ export class IdentifiableError extends Error {
    message;
    id;
    constructor(id, message){
        super(message);
        this.message = message ?? '';
        this.id = id;
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2lkZW50aWZpYWJsZS1lcnJvci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuLyoqXG4gKiBJROS7mOOBjeOCqOODqeODvFxuICovXG5leHBvcnQgY2xhc3MgSWRlbnRpZmlhYmxlRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG5cdHB1YmxpYyBtZXNzYWdlOiBzdHJpbmc7XG5cdHB1YmxpYyBpZDogc3RyaW5nO1xuXG5cdGNvbnN0cnVjdG9yKGlkOiBzdHJpbmcsIG1lc3NhZ2U/OiBzdHJpbmcpIHtcblx0XHRzdXBlcihtZXNzYWdlKTtcblx0XHR0aGlzLm1lc3NhZ2UgPSBtZXNzYWdlID8/ICcnO1xuXHRcdHRoaXMuaWQgPSBpZDtcblx0fVxufVxuIl0sIm5hbWVzIjpbIklkZW50aWZpYWJsZUVycm9yIiwiRXJyb3IiLCJtZXNzYWdlIiwiaWQiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVEOztDQUVDLEdBQ0QsT0FBTyxNQUFNQSwwQkFBMEJDO0lBQy9CQyxRQUFnQjtJQUNoQkMsR0FBVztJQUVsQixZQUFZQSxFQUFVLEVBQUVELE9BQWdCLENBQUU7UUFDekMsS0FBSyxDQUFDQTtRQUNOLElBQUksQ0FBQ0EsT0FBTyxHQUFHQSxXQUFXO1FBQzFCLElBQUksQ0FBQ0MsRUFBRSxHQUFHQTtJQUNYO0FBQ0QifQ==