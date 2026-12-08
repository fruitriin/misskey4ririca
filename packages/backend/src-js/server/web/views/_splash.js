import { jsx as _jsx, jsxs as _jsxs } from "@kitajs/html/jsx-runtime";
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export function Splash(props) {
    return /*#__PURE__*/ _jsxs("div", {
        id: "splash",
        children: [
            /*#__PURE__*/ _jsx("img", {
                id: "splashIcon",
                src: props.icon || '/static-assets/splash.png'
            }),
            /*#__PURE__*/ _jsxs("div", {
                id: "splashSpinner",
                children: [
                    /*#__PURE__*/ _jsx("svg", {
                        class: "spinner bg",
                        viewBox: "0 0 152 152",
                        xmlns: "http://www.w3.org/2000/svg",
                        children: /*#__PURE__*/ _jsx("g", {
                            transform: "matrix(1,0,0,1,12,12)",
                            children: /*#__PURE__*/ _jsx("circle", {
                                cx: "64",
                                cy: "64",
                                r: "64",
                                style: "fill:none;stroke:currentColor;stroke-width:24px;"
                            })
                        })
                    }),
                    /*#__PURE__*/ _jsx("svg", {
                        class: "spinner fg",
                        viewBox: "0 0 152 152",
                        xmlns: "http://www.w3.org/2000/svg",
                        children: /*#__PURE__*/ _jsx("g", {
                            transform: "matrix(1,0,0,1,12,12)",
                            children: /*#__PURE__*/ _jsx("path", {
                                d: "M128,64C128,28.654 99.346,0 64,0C99.346,0 128,28.654 128,64Z",
                                style: "fill:none;stroke:currentColor;stroke-width:24px;"
                            })
                        })
                    })
                ]
            })
        ]
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL19zcGxhc2gudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgZnVuY3Rpb24gU3BsYXNoKHByb3BzOiB7XG5cdGljb24/OiBzdHJpbmcgfCBudWxsO1xufSkge1xuXHRyZXR1cm4gKFxuXHRcdDxkaXYgaWQ9XCJzcGxhc2hcIj5cblx0XHRcdDxpbWcgaWQ9XCJzcGxhc2hJY29uXCIgc3JjPXtwcm9wcy5pY29uIHx8ICcvc3RhdGljLWFzc2V0cy9zcGxhc2gucG5nJ30gLz5cblx0XHRcdDxkaXYgaWQ9XCJzcGxhc2hTcGlubmVyXCI+XG5cdFx0XHRcdDxzdmcgY2xhc3M9XCJzcGlubmVyIGJnXCIgdmlld0JveD1cIjAgMCAxNTIgMTUyXCIgeG1sbnM9XCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Z1wiPlxuXHRcdFx0XHRcdDxnIHRyYW5zZm9ybT1cIm1hdHJpeCgxLDAsMCwxLDEyLDEyKVwiPlxuXHRcdFx0XHRcdFx0PGNpcmNsZSBjeD1cIjY0XCIgY3k9XCI2NFwiIHI9XCI2NFwiIHN0eWxlPVwiZmlsbDpub25lO3N0cm9rZTpjdXJyZW50Q29sb3I7c3Ryb2tlLXdpZHRoOjI0cHg7XCIvPlxuXHRcdFx0XHRcdDwvZz5cblx0XHRcdFx0PC9zdmc+XG5cdFx0XHRcdDxzdmcgY2xhc3M9XCJzcGlubmVyIGZnXCIgdmlld0JveD1cIjAgMCAxNTIgMTUyXCIgeG1sbnM9XCJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Z1wiPlxuXHRcdFx0XHRcdDxnIHRyYW5zZm9ybT1cIm1hdHJpeCgxLDAsMCwxLDEyLDEyKVwiPlxuXHRcdFx0XHRcdFx0PHBhdGggZD1cIk0xMjgsNjRDMTI4LDI4LjY1NCA5OS4zNDYsMCA2NCwwQzk5LjM0NiwwIDEyOCwyOC42NTQgMTI4LDY0WlwiIHN0eWxlPVwiZmlsbDpub25lO3N0cm9rZTpjdXJyZW50Q29sb3I7c3Ryb2tlLXdpZHRoOjI0cHg7XCIvPlxuXHRcdFx0XHRcdDwvZz5cblx0XHRcdFx0PC9zdmc+XG5cdFx0XHQ8L2Rpdj5cblx0XHQ8L2Rpdj5cblx0KTtcbn1cbiJdLCJuYW1lcyI6WyJTcGxhc2giLCJwcm9wcyIsImRpdiIsImlkIiwiaW1nIiwic3JjIiwiaWNvbiIsInN2ZyIsImNsYXNzIiwidmlld0JveCIsInhtbG5zIiwiZyIsInRyYW5zZm9ybSIsImNpcmNsZSIsImN4IiwiY3kiLCJyIiwic3R5bGUiLCJwYXRoIiwiZCJdLCJtYXBwaW5ncyI6IjtBQUFBOzs7Q0FHQyxHQUVELE9BQU8sU0FBU0EsT0FBT0MsS0FFdEI7SUFDQSxxQkFDQyxNQUFDQztRQUFJQyxJQUFHOzswQkFDUCxLQUFDQztnQkFBSUQsSUFBRztnQkFBYUUsS0FBS0osTUFBTUssSUFBSSxJQUFJOzswQkFDeEMsTUFBQ0o7Z0JBQUlDLElBQUc7O2tDQUNQLEtBQUNJO3dCQUFJQyxPQUFNO3dCQUFhQyxTQUFRO3dCQUFjQyxPQUFNO2tDQUNuRCxjQUFBLEtBQUNDOzRCQUFFQyxXQUFVO3NDQUNaLGNBQUEsS0FBQ0M7Z0NBQU9DLElBQUc7Z0NBQUtDLElBQUc7Z0NBQUtDLEdBQUU7Z0NBQUtDLE9BQU07Ozs7a0NBR3ZDLEtBQUNWO3dCQUFJQyxPQUFNO3dCQUFhQyxTQUFRO3dCQUFjQyxPQUFNO2tDQUNuRCxjQUFBLEtBQUNDOzRCQUFFQyxXQUFVO3NDQUNaLGNBQUEsS0FBQ007Z0NBQUtDLEdBQUU7Z0NBQStERixPQUFNOzs7Ozs7OztBQU1uRiJ9