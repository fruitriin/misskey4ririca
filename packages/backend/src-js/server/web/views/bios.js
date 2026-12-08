import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export function BiosPage(props) {
    return /*#__PURE__*/ _jsxs(_Fragment, {
        children: [
            '<!DOCTYPE html>',
            /*#__PURE__*/ _jsxs("html", {
                children: [
                    /*#__PURE__*/ _jsxs("head", {
                        children: [
                            /*#__PURE__*/ _jsx("meta", {
                                charset: "utf-8"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "viewport",
                                content: "width=device-width, initial-scale=1"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "format-detection",
                                content: "telephone=no, date=no, address=no, email=no, url=no"
                            }),
                            /*#__PURE__*/ _jsx("meta", {
                                name: "application-name",
                                content: "Misskey"
                            }),
                            /*#__PURE__*/ _jsx("title", {
                                children: "Misskey Repair Tool"
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "stylesheet",
                                href: "/static-assets/misc/bios.css"
                            })
                        ]
                    }),
                    /*#__PURE__*/ _jsxs("body", {
                        children: [
                            /*#__PURE__*/ _jsx("header", {
                                children: /*#__PURE__*/ _jsxs("h1", {
                                    safe: true,
                                    children: [
                                        "Misskey Repair Tool ",
                                        props.version
                                    ]
                                })
                            }),
                            /*#__PURE__*/ _jsxs("main", {
                                children: [
                                    /*#__PURE__*/ _jsx("div", {
                                        class: "tabs",
                                        children: /*#__PURE__*/ _jsx("button", {
                                            id: "ls",
                                            children: "edit local storage"
                                        })
                                    }),
                                    /*#__PURE__*/ _jsx("div", {
                                        id: "content"
                                    })
                                ]
                            }),
                            /*#__PURE__*/ _jsx("script", {
                                src: "/static-assets/misc/bios.js"
                            })
                        ]
                    })
                ]
            })
        ]
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2Jpb3MudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5leHBvcnQgZnVuY3Rpb24gQmlvc1BhZ2UocHJvcHM6IHtcblx0dmVyc2lvbjogc3RyaW5nO1xufSkge1xuXHRyZXR1cm4gKFxuXHRcdDw+XG5cdFx0XHR7JzwhRE9DVFlQRSBodG1sPid9XG5cdFx0XHQ8aHRtbD5cblx0XHRcdFx0PGhlYWQ+XG5cdFx0XHRcdFx0PG1ldGEgY2hhcnNldD1cInV0Zi04XCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwidmlld3BvcnRcIiBjb250ZW50PVwid2lkdGg9ZGV2aWNlLXdpZHRoLCBpbml0aWFsLXNjYWxlPTFcIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJmb3JtYXQtZGV0ZWN0aW9uXCIgY29udGVudD1cInRlbGVwaG9uZT1ubywgZGF0ZT1ubywgYWRkcmVzcz1ubywgZW1haWw9bm8sIHVybD1ub1wiIC8+XG5cdFx0XHRcdFx0PG1ldGEgbmFtZT1cImFwcGxpY2F0aW9uLW5hbWVcIiBjb250ZW50PVwiTWlzc2tleVwiIC8+XG5cdFx0XHRcdFx0PHRpdGxlPk1pc3NrZXkgUmVwYWlyIFRvb2w8L3RpdGxlPlxuXHRcdFx0XHRcdDxsaW5rIHJlbD1cInN0eWxlc2hlZXRcIiBocmVmPVwiL3N0YXRpYy1hc3NldHMvbWlzYy9iaW9zLmNzc1wiIC8+XG5cdFx0XHRcdDwvaGVhZD5cblxuXHRcdFx0XHQ8Ym9keT5cblx0XHRcdFx0XHQ8aGVhZGVyPlxuXHRcdFx0XHRcdFx0PGgxIHNhZmU+TWlzc2tleSBSZXBhaXIgVG9vbCB7cHJvcHMudmVyc2lvbn08L2gxPlxuXHRcdFx0XHRcdDwvaGVhZGVyPlxuXHRcdFx0XHRcdDxtYWluPlxuXHRcdFx0XHRcdFx0PGRpdiBjbGFzcz1cInRhYnNcIj5cblx0XHRcdFx0XHRcdFx0PGJ1dHRvbiBpZD1cImxzXCI+ZWRpdCBsb2NhbCBzdG9yYWdlPC9idXR0b24+XG5cdFx0XHRcdFx0XHQ8L2Rpdj5cblx0XHRcdFx0XHRcdDxkaXYgaWQ9XCJjb250ZW50XCI+PC9kaXY+XG5cdFx0XHRcdFx0PC9tYWluPlxuXHRcdFx0XHRcdDxzY3JpcHQgc3JjPVwiL3N0YXRpYy1hc3NldHMvbWlzYy9iaW9zLmpzXCI+PC9zY3JpcHQ+XG5cdFx0XHRcdDwvYm9keT5cblx0XHRcdDwvaHRtbD5cblx0XHQ8Lz5cblx0KTtcbn1cbiJdLCJuYW1lcyI6WyJCaW9zUGFnZSIsInByb3BzIiwiaHRtbCIsImhlYWQiLCJtZXRhIiwiY2hhcnNldCIsIm5hbWUiLCJjb250ZW50IiwidGl0bGUiLCJsaW5rIiwicmVsIiwiaHJlZiIsImJvZHkiLCJoZWFkZXIiLCJoMSIsInNhZmUiLCJ2ZXJzaW9uIiwibWFpbiIsImRpdiIsImNsYXNzIiwiYnV0dG9uIiwiaWQiLCJzY3JpcHQiLCJzcmMiXSwibWFwcGluZ3MiOiI7QUFBQTs7O0NBR0MsR0FFRCxPQUFPLFNBQVNBLFNBQVNDLEtBRXhCO0lBQ0EscUJBQ0M7O1lBQ0U7MEJBQ0QsTUFBQ0M7O2tDQUNBLE1BQUNDOzswQ0FDQSxLQUFDQztnQ0FBS0MsU0FBUTs7MENBQ2QsS0FBQ0Q7Z0NBQUtFLE1BQUs7Z0NBQVdDLFNBQVE7OzBDQUM5QixLQUFDSDtnQ0FBS0UsTUFBSztnQ0FBbUJDLFNBQVE7OzBDQUN0QyxLQUFDSDtnQ0FBS0UsTUFBSztnQ0FBbUJDLFNBQVE7OzBDQUN0QyxLQUFDQzswQ0FBTTs7MENBQ1AsS0FBQ0M7Z0NBQUtDLEtBQUk7Z0NBQWFDLE1BQUs7Ozs7a0NBRzdCLE1BQUNDOzswQ0FDQSxLQUFDQzswQ0FDQSxjQUFBLE1BQUNDO29DQUFHQyxJQUFJOzt3Q0FBQzt3Q0FBcUJkLE1BQU1lLE9BQU87Ozs7MENBRTVDLE1BQUNDOztrREFDQSxLQUFDQzt3Q0FBSUMsT0FBTTtrREFDVixjQUFBLEtBQUNDOzRDQUFPQyxJQUFHO3NEQUFLOzs7a0RBRWpCLEtBQUNIO3dDQUFJRyxJQUFHOzs7OzBDQUVULEtBQUNDO2dDQUFPQyxLQUFJOzs7Ozs7OztBQUtqQiJ9