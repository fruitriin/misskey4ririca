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
import { CoreModule } from "../../core/CoreModule.js";
import * as endpointsObject from "./endpoint-list.js";
import { GetterService } from "./GetterService.js";
import { ApiLoggerService } from "./ApiLoggerService.js";
const endpoints = Object.entries(endpointsObject);
const endpointProviders = endpoints.map(([path, endpoint])=>({
        provide: `ep:${path}`,
        useClass: endpoint.default
    }));
export class EndpointsModule {
}
EndpointsModule = _ts_decorate([
    Module({
        imports: [
            CoreModule
        ],
        providers: [
            GetterService,
            ApiLoggerService,
            ...endpointProviders
        ],
        exports: [
            ...endpointProviders
        ]
    })
], EndpointsModule);

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy9zZXJ2ZXIvYXBpL0VuZHBvaW50c01vZHVsZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgTW9kdWxlIH0gZnJvbSAnQG5lc3Rqcy9jb21tb24nO1xuXG5pbXBvcnQgeyBDb3JlTW9kdWxlIH0gZnJvbSAnQC9jb3JlL0NvcmVNb2R1bGUuanMnO1xuaW1wb3J0ICogYXMgZW5kcG9pbnRzT2JqZWN0IGZyb20gJy4vZW5kcG9pbnQtbGlzdC5qcyc7XG5pbXBvcnQgeyBHZXR0ZXJTZXJ2aWNlIH0gZnJvbSAnLi9HZXR0ZXJTZXJ2aWNlLmpzJztcbmltcG9ydCB7IEFwaUxvZ2dlclNlcnZpY2UgfSBmcm9tICcuL0FwaUxvZ2dlclNlcnZpY2UuanMnO1xuaW1wb3J0IHR5cGUgeyBQcm92aWRlciB9IGZyb20gJ0BuZXN0anMvY29tbW9uJztcblxuY29uc3QgZW5kcG9pbnRzID0gT2JqZWN0LmVudHJpZXMoZW5kcG9pbnRzT2JqZWN0KTtcbmNvbnN0IGVuZHBvaW50UHJvdmlkZXJzID0gZW5kcG9pbnRzLm1hcCgoW3BhdGgsIGVuZHBvaW50XSk6IFByb3ZpZGVyID0+ICh7IHByb3ZpZGU6IGBlcDoke3BhdGh9YCwgdXNlQ2xhc3M6IGVuZHBvaW50LmRlZmF1bHQgfSkpO1xuXG5ATW9kdWxlKHtcblx0aW1wb3J0czogW1xuXHRcdENvcmVNb2R1bGUsXG5cdF0sXG5cdHByb3ZpZGVyczogW1xuXHRcdEdldHRlclNlcnZpY2UsXG5cdFx0QXBpTG9nZ2VyU2VydmljZSxcblx0XHQuLi5lbmRwb2ludFByb3ZpZGVycyxcblx0XSxcblx0ZXhwb3J0czogW1xuXHRcdC4uLmVuZHBvaW50UHJvdmlkZXJzLFxuXHRdLFxufSlcbmV4cG9ydCBjbGFzcyBFbmRwb2ludHNNb2R1bGUge31cbiJdLCJuYW1lcyI6WyJNb2R1bGUiLCJDb3JlTW9kdWxlIiwiZW5kcG9pbnRzT2JqZWN0IiwiR2V0dGVyU2VydmljZSIsIkFwaUxvZ2dlclNlcnZpY2UiLCJlbmRwb2ludHMiLCJPYmplY3QiLCJlbnRyaWVzIiwiZW5kcG9pbnRQcm92aWRlcnMiLCJtYXAiLCJwYXRoIiwiZW5kcG9pbnQiLCJwcm92aWRlIiwidXNlQ2xhc3MiLCJkZWZhdWx0IiwiRW5kcG9pbnRzTW9kdWxlIiwiaW1wb3J0cyIsInByb3ZpZGVycyIsImV4cG9ydHMiXSwibWFwcGluZ3MiOiI7Ozs7OztBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE1BQU0sUUFBUSxpQkFBaUI7QUFFeEMsU0FBU0MsVUFBVSxRQUFRLDJCQUF1QjtBQUNsRCxZQUFZQyxxQkFBcUIscUJBQXFCO0FBQ3RELFNBQVNDLGFBQWEsUUFBUSxxQkFBcUI7QUFDbkQsU0FBU0MsZ0JBQWdCLFFBQVEsd0JBQXdCO0FBR3pELE1BQU1DLFlBQVlDLE9BQU9DLE9BQU8sQ0FBQ0w7QUFDakMsTUFBTU0sb0JBQW9CSCxVQUFVSSxHQUFHLENBQUMsQ0FBQyxDQUFDQyxNQUFNQyxTQUFTLEdBQWdCLENBQUE7UUFBRUMsU0FBUyxDQUFDLEdBQUcsRUFBRUYsTUFBTTtRQUFFRyxVQUFVRixTQUFTRyxPQUFPO0lBQUMsQ0FBQTtBQWU3SCxPQUFPLE1BQU1DO0FBQWlCOzs7UUFaN0JDLFNBQVM7WUFDUmY7U0FDQTtRQUNEZ0IsV0FBVztZQUNWZDtZQUNBQztlQUNHSTtTQUNIO1FBQ0RVLFNBQVM7ZUFDTFY7U0FDSCJ9