function _ts_decorate(decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for(var i = decorators.length - 1; i >= 0; i--)if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
}
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { Module } from "@nestjs/common";
import { CoreModule } from "../core/CoreModule.js";
import { GlobalModule } from "../GlobalModule.js";
import { QueueStatsService } from "./QueueStatsService.js";
import { ServerStatsService } from "./ServerStatsService.js";
export class DaemonModule {
}
DaemonModule = _ts_decorate([
    Module({
        imports: [
            GlobalModule,
            CoreModule
        ],
        providers: [
            QueueStatsService,
            ServerStatsService
        ],
        exports: [
            QueueStatsService,
            ServerStatsService
        ]
    })
], DaemonModule);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9kYWVtb25zL0RhZW1vbk1vZHVsZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgTW9kdWxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgQ29yZU1vZHVsZSB9IGZyb20gJ0AvY29yZS9Db3JlTW9kdWxlLmpzJztcbmltcG9ydCB7IEdsb2JhbE1vZHVsZSB9IGZyb20gJ0AvR2xvYmFsTW9kdWxlLmpzJztcbmltcG9ydCB7IFF1ZXVlU3RhdHNTZXJ2aWNlIH0gZnJvbSAnLi9RdWV1ZVN0YXRzU2VydmljZS5qcyc7XG5pbXBvcnQgeyBTZXJ2ZXJTdGF0c1NlcnZpY2UgfSBmcm9tICcuL1NlcnZlclN0YXRzU2VydmljZS5qcyc7XG5cbkBNb2R1bGUoe1xuXHRpbXBvcnRzOiBbXG5cdFx0R2xvYmFsTW9kdWxlLFxuXHRcdENvcmVNb2R1bGUsXG5cdF0sXG5cdHByb3ZpZGVyczogW1xuXHRcdFF1ZXVlU3RhdHNTZXJ2aWNlLFxuXHRcdFNlcnZlclN0YXRzU2VydmljZSxcblx0XSxcblx0ZXhwb3J0czogW1xuXHRcdFF1ZXVlU3RhdHNTZXJ2aWNlLFxuXHRcdFNlcnZlclN0YXRzU2VydmljZSxcblx0XSxcbn0pXG5leHBvcnQgY2xhc3MgRGFlbW9uTW9kdWxlIHt9XG4iXSwibmFtZXMiOlsiTW9kdWxlIiwiQ29yZU1vZHVsZSIsIkdsb2JhbE1vZHVsZSIsIlF1ZXVlU3RhdHNTZXJ2aWNlIiwiU2VydmVyU3RhdHNTZXJ2aWNlIiwiRGFlbW9uTW9kdWxlIiwiaW1wb3J0cyIsInByb3ZpZGVycyIsImV4cG9ydHMiXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sUUFBUSxpQkFBaUI7QUFDeEMsU0FBU0MsVUFBVSxRQUFRLHdCQUF1QjtBQUNsRCxTQUFTQyxZQUFZLFFBQVEscUJBQW9CO0FBQ2pELFNBQVNDLGlCQUFpQixRQUFRLHlCQUF5QjtBQUMzRCxTQUFTQyxrQkFBa0IsUUFBUSwwQkFBMEI7QUFnQjdELE9BQU8sTUFBTUM7QUFBYzs7O1FBYjFCQyxTQUFTO1lBQ1JKO1lBQ0FEO1NBQ0E7UUFDRE0sV0FBVztZQUNWSjtZQUNBQztTQUNBO1FBQ0RJLFNBQVM7WUFDUkw7WUFDQUM7U0FDQSJ9