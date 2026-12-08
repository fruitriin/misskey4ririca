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
import { CommandService } from "./CommandService.js";
export class CommandModule {
}
CommandModule = _ts_decorate([
    Module({
        imports: [
            GlobalModule,
            CoreModule
        ],
        providers: [
            CommandService
        ],
        exports: [
            CommandService
        ]
    })
], CommandModule);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9jbGkvQ29tbWFuZE1vZHVsZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgTW9kdWxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuaW1wb3J0IHsgQ29yZU1vZHVsZSB9IGZyb20gJ0AvY29yZS9Db3JlTW9kdWxlLmpzJztcbmltcG9ydCB7IEdsb2JhbE1vZHVsZSB9IGZyb20gJ0AvR2xvYmFsTW9kdWxlLmpzJztcbmltcG9ydCB7IENvbW1hbmRTZXJ2aWNlIH0gZnJvbSAnLi9Db21tYW5kU2VydmljZS5qcyc7XG5cbkBNb2R1bGUoe1xuXHRpbXBvcnRzOiBbXG5cdFx0R2xvYmFsTW9kdWxlLFxuXHRcdENvcmVNb2R1bGUsXG5cdF0sXG5cdHByb3ZpZGVyczogW1xuXHRcdENvbW1hbmRTZXJ2aWNlLFxuXHRdLFxuXHRleHBvcnRzOiBbXG5cdFx0Q29tbWFuZFNlcnZpY2UsXG5cdF0sXG59KVxuZXhwb3J0IGNsYXNzIENvbW1hbmRNb2R1bGUge31cbiJdLCJuYW1lcyI6WyJNb2R1bGUiLCJDb3JlTW9kdWxlIiwiR2xvYmFsTW9kdWxlIiwiQ29tbWFuZFNlcnZpY2UiLCJDb21tYW5kTW9kdWxlIiwiaW1wb3J0cyIsInByb3ZpZGVycyIsImV4cG9ydHMiXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sUUFBUSxpQkFBaUI7QUFDeEMsU0FBU0MsVUFBVSxRQUFRLHdCQUF1QjtBQUNsRCxTQUFTQyxZQUFZLFFBQVEscUJBQW9CO0FBQ2pELFNBQVNDLGNBQWMsUUFBUSxzQkFBc0I7QUFjckQsT0FBTyxNQUFNQztBQUFlOzs7UUFYM0JDLFNBQVM7WUFDUkg7WUFDQUQ7U0FDQTtRQUNESyxXQUFXO1lBQ1ZIO1NBQ0E7UUFDREksU0FBUztZQUNSSjtTQUNBIn0=