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
import { ServerModule } from "./server/ServerModule.js";
import { GlobalModule } from "./GlobalModule.js";
import { DaemonModule } from "./daemons/DaemonModule.js";
export class MainModule {
}
MainModule = _ts_decorate([
    Module({
        imports: [
            GlobalModule,
            ServerModule,
            DaemonModule
        ]
    })
], MainModule);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uL3NyYy9NYWluTW9kdWxlLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgeyBNb2R1bGUgfSBmcm9tICdAbmVzdGpzL2NvbW1vbic7XG5pbXBvcnQgeyBTZXJ2ZXJNb2R1bGUgfSBmcm9tICdAL3NlcnZlci9TZXJ2ZXJNb2R1bGUuanMnO1xuaW1wb3J0IHsgR2xvYmFsTW9kdWxlIH0gZnJvbSAnQC9HbG9iYWxNb2R1bGUuanMnO1xuaW1wb3J0IHsgRGFlbW9uTW9kdWxlIH0gZnJvbSAnQC9kYWVtb25zL0RhZW1vbk1vZHVsZS5qcyc7XG5cbkBNb2R1bGUoe1xuXHRpbXBvcnRzOiBbXG5cdFx0R2xvYmFsTW9kdWxlLFxuXHRcdFNlcnZlck1vZHVsZSxcblx0XHREYWVtb25Nb2R1bGUsXG5cdF0sXG59KVxuZXhwb3J0IGNsYXNzIE1haW5Nb2R1bGUge31cbiJdLCJuYW1lcyI6WyJNb2R1bGUiLCJTZXJ2ZXJNb2R1bGUiLCJHbG9iYWxNb2R1bGUiLCJEYWVtb25Nb2R1bGUiLCJNYWluTW9kdWxlIiwiaW1wb3J0cyJdLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQUE7OztDQUdDLEdBRUQsU0FBU0EsTUFBTSxRQUFRLGlCQUFpQjtBQUN4QyxTQUFTQyxZQUFZLFFBQVEsMkJBQTJCO0FBQ3hELFNBQVNDLFlBQVksUUFBUSxvQkFBb0I7QUFDakQsU0FBU0MsWUFBWSxRQUFRLDRCQUE0QjtBQVN6RCxPQUFPLE1BQU1DO0FBQVk7OztRQU54QkMsU0FBUztZQUNSSDtZQUNBRDtZQUNBRTtTQUNBIn0=