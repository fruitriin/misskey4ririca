/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { TransformStream } from "node:stream/web";
/**
 * ストリームに流れてきた各データについて`JSON.stringify()`した上で、それらを一つの配列にまとめる
 */ export class JsonArrayStream extends TransformStream {
    constructor(){
        /** 最初の要素かどうかを変数に記録 */ let isFirst = true;
        super({
            start (controller) {
                controller.enqueue('[');
            },
            flush (controller) {
                controller.enqueue(']');
            },
            transform (chunk, controller) {
                if (isFirst) {
                    isFirst = false;
                } else {
                    // 妥当なJSON配列にするためには最初以外の要素の前に`,`を挿入しなければならない
                    controller.enqueue(',\n');
                }
                controller.enqueue(JSON.stringify(chunk));
            }
        });
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL0pzb25BcnJheVN0cmVhbS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgVHJhbnNmb3JtU3RyZWFtIH0gZnJvbSAnbm9kZTpzdHJlYW0vd2ViJztcblxuLyoqXG4gKiDjgrnjg4jjg6rjg7zjg6DjgavmtYHjgozjgabjgY3jgZ/lkITjg4fjg7zjgr/jgavjgaTjgYTjgaZgSlNPTi5zdHJpbmdpZnkoKWDjgZfjgZ/kuIrjgafjgIHjgZ3jgozjgonjgpLkuIDjgaTjga7phY3liJfjgavjgb7jgajjgoHjgotcbiAqL1xuZXhwb3J0IGNsYXNzIEpzb25BcnJheVN0cmVhbSBleHRlbmRzIFRyYW5zZm9ybVN0cmVhbTx1bmtub3duLCBzdHJpbmc+IHtcblx0Y29uc3RydWN0b3IoKSB7XG5cdFx0LyoqIOacgOWIneOBruimgee0oOOBi+OBqeOBhuOBi+OCkuWkieaVsOOBq+iomOmMsiAqL1xuXHRcdGxldCBpc0ZpcnN0ID0gdHJ1ZTtcblxuXHRcdHN1cGVyKHtcblx0XHRcdHN0YXJ0KGNvbnRyb2xsZXIpIHtcblx0XHRcdFx0Y29udHJvbGxlci5lbnF1ZXVlKCdbJyk7XG5cdFx0XHR9LFxuXHRcdFx0Zmx1c2goY29udHJvbGxlcikge1xuXHRcdFx0XHRjb250cm9sbGVyLmVucXVldWUoJ10nKTtcblx0XHRcdH0sXG5cdFx0XHR0cmFuc2Zvcm0oY2h1bmssIGNvbnRyb2xsZXIpIHtcblx0XHRcdFx0aWYgKGlzRmlyc3QpIHtcblx0XHRcdFx0XHRpc0ZpcnN0ID0gZmFsc2U7XG5cdFx0XHRcdH0gZWxzZSB7XG5cdFx0XHRcdFx0Ly8g5aal5b2T44GqSlNPTumFjeWIl+OBq+OBmeOCi+OBn+OCgeOBq+OBr+acgOWIneS7peWkluOBruimgee0oOOBruWJjeOBq2AsYOOCkuaMv+WFpeOBl+OBquOBkeOCjOOBsOOBquOCieOBquOBhFxuXHRcdFx0XHRcdGNvbnRyb2xsZXIuZW5xdWV1ZSgnLFxcbicpO1xuXHRcdFx0XHR9XG5cblx0XHRcdFx0Y29udHJvbGxlci5lbnF1ZXVlKEpTT04uc3RyaW5naWZ5KGNodW5rKSk7XG5cdFx0XHR9LFxuXHRcdH0pO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiVHJhbnNmb3JtU3RyZWFtIiwiSnNvbkFycmF5U3RyZWFtIiwiaXNGaXJzdCIsInN0YXJ0IiwiY29udHJvbGxlciIsImVucXVldWUiLCJmbHVzaCIsInRyYW5zZm9ybSIsImNodW5rIiwiSlNPTiIsInN0cmluZ2lmeSJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBRUQsU0FBU0EsZUFBZSxRQUFRLGtCQUFrQjtBQUVsRDs7Q0FFQyxHQUNELE9BQU8sTUFBTUMsd0JBQXdCRDtJQUNwQyxhQUFjO1FBQ2Isb0JBQW9CLEdBQ3BCLElBQUlFLFVBQVU7UUFFZCxLQUFLLENBQUM7WUFDTEMsT0FBTUMsVUFBVTtnQkFDZkEsV0FBV0MsT0FBTyxDQUFDO1lBQ3BCO1lBQ0FDLE9BQU1GLFVBQVU7Z0JBQ2ZBLFdBQVdDLE9BQU8sQ0FBQztZQUNwQjtZQUNBRSxXQUFVQyxLQUFLLEVBQUVKLFVBQVU7Z0JBQzFCLElBQUlGLFNBQVM7b0JBQ1pBLFVBQVU7Z0JBQ1gsT0FBTztvQkFDTiw0Q0FBNEM7b0JBQzVDRSxXQUFXQyxPQUFPLENBQUM7Z0JBQ3BCO2dCQUVBRCxXQUFXQyxPQUFPLENBQUNJLEtBQUtDLFNBQVMsQ0FBQ0Y7WUFDbkM7UUFDRDtJQUNEO0FBQ0QifQ==