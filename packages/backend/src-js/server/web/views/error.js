import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { comment } from "./_.js";
export function ErrorPage(props) {
    return /*#__PURE__*/ _jsxs(_Fragment, {
        children: [
            '<!DOCTYPE html>',
            comment,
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
                            /*#__PURE__*/ _jsx("meta", {
                                name: "referrer",
                                content: "origin"
                            }),
                            /*#__PURE__*/ _jsx("title", {
                                safe: true,
                                children: props.title ?? 'An error has occurred... | Misskey'
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "stylesheet",
                                href: "/static-assets/misc/error.css"
                            }),
                            /*#__PURE__*/ _jsx("script", {
                                src: "/static-assets/misc/error.js"
                            })
                        ]
                    }),
                    /*#__PURE__*/ _jsxs("body", {
                        children: [
                            /*#__PURE__*/ _jsxs("svg", {
                                class: "icon-warning",
                                xmlns: "http://www.w3.org/2000/svg",
                                viewBox: "0 0 24 24",
                                "stroke-width": "2",
                                stroke: "currentColor",
                                fill: "none",
                                "stroke-linecap": "round",
                                "stroke-linejoin": "round",
                                children: [
                                    /*#__PURE__*/ _jsx("path", {
                                        stroke: "none",
                                        d: "M0 0h24v24H0z",
                                        fill: "none"
                                    }),
                                    /*#__PURE__*/ _jsx("path", {
                                        d: "M12 9v2m0 4v.01"
                                    }),
                                    /*#__PURE__*/ _jsx("path", {
                                        d: "M5 19h14a2 2 0 0 0 1.84 -2.75l-7.1 -12.25a2 2 0 0 0 -3.5 0l-7.1 12.25a2 2 0 0 0 1.75 2.75"
                                    })
                                ]
                            }),
                            /*#__PURE__*/ _jsx("h1", {
                                "data-i18n": "title",
                                children: "Failed to initialize Misskey"
                            }),
                            /*#__PURE__*/ _jsx("button", {
                                class: "button-big",
                                onclick: "location.reload();",
                                children: /*#__PURE__*/ _jsx("span", {
                                    class: "button-label-big",
                                    "data-i18n": "reload",
                                    children: "Reload"
                                })
                            }),
                            /*#__PURE__*/ _jsx("p", {
                                "data-i18n": "serverError",
                                children: "If reloading after a period of time does not resolve the problem, contact the server administrator with the following ERROR ID."
                            }),
                            /*#__PURE__*/ _jsx("div", {
                                id: "errors",
                                children: /*#__PURE__*/ _jsxs("code", {
                                    safe: true,
                                    children: [
                                        "ERROR CODE: ",
                                        props.code,
                                        /*#__PURE__*/ _jsx("br", {}),
                                        "ERROR ID: ",
                                        props.id
                                    ]
                                })
                            }),
                            /*#__PURE__*/ _jsx("p", {
                                children: /*#__PURE__*/ _jsx("b", {
                                    "data-i18n": "solution",
                                    children: "The following actions may solve the problem."
                                })
                            }),
                            /*#__PURE__*/ _jsx("p", {
                                "data-i18n": "solution1",
                                children: "Update your os and browser"
                            }),
                            /*#__PURE__*/ _jsx("p", {
                                "data-i18n": "solution2",
                                children: "Disable an adblocker"
                            }),
                            /*#__PURE__*/ _jsx("p", {
                                "data-i18n": "solution3",
                                children: "Clear your browser cache"
                            }),
                            /*#__PURE__*/ _jsx("p", {
                                "data-i18n": "solution4",
                                children: "(Tor Browser) Set dom.webaudio.enabled to true"
                            }),
                            /*#__PURE__*/ _jsxs("details", {
                                style: "color: #86b300;",
                                children: [
                                    /*#__PURE__*/ _jsx("summary", {
                                        "data-i18n": "otherOption",
                                        children: "Other options"
                                    }),
                                    /*#__PURE__*/ _jsx("a", {
                                        href: "/flush",
                                        children: /*#__PURE__*/ _jsx("button", {
                                            class: "button-small",
                                            children: /*#__PURE__*/ _jsx("span", {
                                                class: "button-label-small",
                                                "data-i18n": "otherOption1",
                                                children: "Clear preferences and cache"
                                            })
                                        })
                                    }),
                                    /*#__PURE__*/ _jsx("a", {
                                        href: "/cli",
                                        children: /*#__PURE__*/ _jsx("button", {
                                            class: "button-small",
                                            children: /*#__PURE__*/ _jsx("span", {
                                                class: "button-label-small",
                                                "data-i18n": "otherOption2",
                                                children: "Start the simple client"
                                            })
                                        })
                                    }),
                                    /*#__PURE__*/ _jsx("a", {
                                        href: "/bios",
                                        children: /*#__PURE__*/ _jsx("button", {
                                            class: "button-small",
                                            children: /*#__PURE__*/ _jsx("span", {
                                                class: "button-label-small",
                                                "data-i18n": "otherOption3",
                                                children: "Start the repair tool"
                                            })
                                        })
                                    })
                                ]
                            })
                        ]
                    })
                ]
            })
        ]
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2Vycm9yLnRzeCJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHsgY29tbWVudCB9IGZyb20gJ0Avc2VydmVyL3dlYi92aWV3cy9fLmpzJztcbmltcG9ydCB0eXBlIHsgQ29tbW9uUHJvcHNNaW5pbXVtIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL18uanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gRXJyb3JQYWdlKHByb3BzOiB7XG5cdHRpdGxlPzogc3RyaW5nO1xuXHRjb2RlOiBzdHJpbmc7XG5cdGlkOiBzdHJpbmc7XG59KSB7XG5cdHJldHVybiAoXG5cdFx0PD5cblx0XHRcdHsnPCFET0NUWVBFIGh0bWw+J31cblx0XHRcdHtjb21tZW50fVxuXHRcdFx0PGh0bWw+XG5cdFx0XHRcdDxoZWFkPlxuXHRcdFx0XHRcdDxtZXRhIGNoYXJzZXQ9XCJ1dGYtOFwiIC8+XG5cdFx0XHRcdFx0PG1ldGEgbmFtZT1cInZpZXdwb3J0XCIgY29udGVudD1cIndpZHRoPWRldmljZS13aWR0aCwgaW5pdGlhbC1zY2FsZT0xXCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwiZm9ybWF0LWRldGVjdGlvblwiIGNvbnRlbnQ9XCJ0ZWxlcGhvbmU9bm8sIGRhdGU9bm8sIGFkZHJlc3M9bm8sIGVtYWlsPW5vLCB1cmw9bm9cIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJhcHBsaWNhdGlvbi1uYW1lXCIgY29udGVudD1cIk1pc3NrZXlcIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJyZWZlcnJlclwiIGNvbnRlbnQ9XCJvcmlnaW5cIiAvPlxuXHRcdFx0XHRcdDx0aXRsZSBzYWZlPntwcm9wcy50aXRsZSA/PyAnQW4gZXJyb3IgaGFzIG9jY3VycmVkLi4uIHwgTWlzc2tleSd9PC90aXRsZT5cblx0XHRcdFx0XHQ8bGluayByZWw9XCJzdHlsZXNoZWV0XCIgaHJlZj1cIi9zdGF0aWMtYXNzZXRzL21pc2MvZXJyb3IuY3NzXCIgLz5cblx0XHRcdFx0XHQ8c2NyaXB0IHNyYz1cIi9zdGF0aWMtYXNzZXRzL21pc2MvZXJyb3IuanNcIj48L3NjcmlwdD5cblx0XHRcdFx0PC9oZWFkPlxuXHRcdFx0XHQ8Ym9keT5cblx0XHRcdFx0XHQ8c3ZnXG5cdFx0XHRcdFx0XHRjbGFzcz1cImljb24td2FybmluZ1wiXG5cdFx0XHRcdFx0XHR4bWxucz1cImh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnXCJcblx0XHRcdFx0XHRcdHZpZXdCb3g9XCIwIDAgMjQgMjRcIlxuXHRcdFx0XHRcdFx0c3Ryb2tlLXdpZHRoPVwiMlwiXG5cdFx0XHRcdFx0XHRzdHJva2U9XCJjdXJyZW50Q29sb3JcIlxuXHRcdFx0XHRcdFx0ZmlsbD1cIm5vbmVcIlxuXHRcdFx0XHRcdFx0c3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiXG5cdFx0XHRcdFx0XHRzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiXG5cdFx0XHRcdFx0PlxuXHRcdFx0XHRcdFx0PHBhdGggc3Ryb2tlPVwibm9uZVwiIGQ9XCJNMCAwaDI0djI0SDB6XCIgZmlsbD1cIm5vbmVcIiAvPlxuXHRcdFx0XHRcdFx0PHBhdGggZD1cIk0xMiA5djJtMCA0di4wMVwiIC8+XG5cdFx0XHRcdFx0XHQ8cGF0aCBkPVwiTTUgMTloMTRhMiAyIDAgMCAwIDEuODQgLTIuNzVsLTcuMSAtMTIuMjVhMiAyIDAgMCAwIC0zLjUgMGwtNy4xIDEyLjI1YTIgMiAwIDAgMCAxLjc1IDIuNzVcIiAvPlxuXHRcdFx0XHRcdDwvc3ZnPlxuXHRcdFx0XHRcdDxoMSBkYXRhLWkxOG49XCJ0aXRsZVwiPkZhaWxlZCB0byBpbml0aWFsaXplIE1pc3NrZXk8L2gxPlxuXG5cdFx0XHRcdFx0PGJ1dHRvbiBjbGFzcz1cImJ1dHRvbi1iaWdcIiBvbmNsaWNrPVwibG9jYXRpb24ucmVsb2FkKCk7XCI+XG5cdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cImJ1dHRvbi1sYWJlbC1iaWdcIiBkYXRhLWkxOG49XCJyZWxvYWRcIj5SZWxvYWQ8L3NwYW4+XG5cdFx0XHRcdFx0PC9idXR0b24+XG5cblx0XHRcdFx0XHQ8cCBkYXRhLWkxOG49XCJzZXJ2ZXJFcnJvclwiPlxuXHRcdFx0XHRcdFx0SWYgcmVsb2FkaW5nIGFmdGVyIGEgcGVyaW9kIG9mIHRpbWUgZG9lcyBub3QgcmVzb2x2ZSB0aGUgcHJvYmxlbSwgY29udGFjdCB0aGUgc2VydmVyIGFkbWluaXN0cmF0b3Igd2l0aCB0aGUgZm9sbG93aW5nIEVSUk9SIElELlxuXHRcdFx0XHRcdDwvcD5cblxuXHRcdFx0XHRcdDxkaXYgaWQ9XCJlcnJvcnNcIj5cblx0XHRcdFx0XHRcdDxjb2RlIHNhZmU+XG5cdFx0XHRcdFx0XHRcdEVSUk9SIENPREU6IHtwcm9wcy5jb2RlfTxiciAvPlxuXHRcdFx0XHRcdFx0XHRFUlJPUiBJRDoge3Byb3BzLmlkfVxuXHRcdFx0XHRcdFx0PC9jb2RlPlxuXHRcdFx0XHRcdDwvZGl2PlxuXG5cdFx0XHRcdFx0PHA+PGIgZGF0YS1pMThuPVwic29sdXRpb25cIj5UaGUgZm9sbG93aW5nIGFjdGlvbnMgbWF5IHNvbHZlIHRoZSBwcm9ibGVtLjwvYj48L3A+XG5cblx0XHRcdFx0XHQ8cCBkYXRhLWkxOG49XCJzb2x1dGlvbjFcIj5VcGRhdGUgeW91ciBvcyBhbmQgYnJvd3NlcjwvcD5cblx0XHRcdFx0XHQ8cCBkYXRhLWkxOG49XCJzb2x1dGlvbjJcIj5EaXNhYmxlIGFuIGFkYmxvY2tlcjwvcD5cblx0XHRcdFx0XHQ8cCBkYXRhLWkxOG49XCJzb2x1dGlvbjNcIj5DbGVhciB5b3VyIGJyb3dzZXIgY2FjaGU8L3A+XG5cdFx0XHRcdFx0PHAgZGF0YS1pMThuPVwic29sdXRpb240XCI+KFRvciBCcm93c2VyKSBTZXQgZG9tLndlYmF1ZGlvLmVuYWJsZWQgdG8gdHJ1ZTwvcD5cblxuXHRcdFx0XHRcdDxkZXRhaWxzIHN0eWxlPVwiY29sb3I6ICM4NmIzMDA7XCI+XG5cdFx0XHRcdFx0XHQ8c3VtbWFyeSBkYXRhLWkxOG49XCJvdGhlck9wdGlvblwiPk90aGVyIG9wdGlvbnM8L3N1bW1hcnk+XG5cdFx0XHRcdFx0XHQ8YSBocmVmPVwiL2ZsdXNoXCI+XG5cdFx0XHRcdFx0XHRcdDxidXR0b24gY2xhc3M9XCJidXR0b24tc21hbGxcIj5cblx0XHRcdFx0XHRcdFx0XHQ8c3BhbiBjbGFzcz1cImJ1dHRvbi1sYWJlbC1zbWFsbFwiIGRhdGEtaTE4bj1cIm90aGVyT3B0aW9uMVwiPkNsZWFyIHByZWZlcmVuY2VzIGFuZCBjYWNoZTwvc3Bhbj5cblx0XHRcdFx0XHRcdFx0PC9idXR0b24+XG5cdFx0XHRcdFx0XHQ8L2E+XG5cdFx0XHRcdFx0XHQ8YSBocmVmPVwiL2NsaVwiPlxuXHRcdFx0XHRcdFx0XHQ8YnV0dG9uIGNsYXNzPVwiYnV0dG9uLXNtYWxsXCI+XG5cdFx0XHRcdFx0XHRcdFx0PHNwYW4gY2xhc3M9XCJidXR0b24tbGFiZWwtc21hbGxcIiBkYXRhLWkxOG49XCJvdGhlck9wdGlvbjJcIj5TdGFydCB0aGUgc2ltcGxlIGNsaWVudDwvc3Bhbj5cblx0XHRcdFx0XHRcdFx0PC9idXR0b24+XG5cdFx0XHRcdFx0XHQ8L2E+XG5cdFx0XHRcdFx0XHQ8YSBocmVmPVwiL2Jpb3NcIj5cblx0XHRcdFx0XHRcdFx0PGJ1dHRvbiBjbGFzcz1cImJ1dHRvbi1zbWFsbFwiPlxuXHRcdFx0XHRcdFx0XHRcdDxzcGFuIGNsYXNzPVwiYnV0dG9uLWxhYmVsLXNtYWxsXCIgZGF0YS1pMThuPVwib3RoZXJPcHRpb24zXCI+U3RhcnQgdGhlIHJlcGFpciB0b29sPC9zcGFuPlxuXHRcdFx0XHRcdFx0XHQ8L2J1dHRvbj5cblx0XHRcdFx0XHRcdDwvYT5cblx0XHRcdFx0XHQ8L2RldGFpbHM+XG5cdFx0XHRcdDwvYm9keT5cblx0XHRcdDwvaHRtbD5cblx0XHQ8Lz5cblx0KTtcbn1cbiJdLCJuYW1lcyI6WyJjb21tZW50IiwiRXJyb3JQYWdlIiwicHJvcHMiLCJodG1sIiwiaGVhZCIsIm1ldGEiLCJjaGFyc2V0IiwibmFtZSIsImNvbnRlbnQiLCJ0aXRsZSIsInNhZmUiLCJsaW5rIiwicmVsIiwiaHJlZiIsInNjcmlwdCIsInNyYyIsImJvZHkiLCJzdmciLCJjbGFzcyIsInhtbG5zIiwidmlld0JveCIsInN0cm9rZS13aWR0aCIsInN0cm9rZSIsImZpbGwiLCJzdHJva2UtbGluZWNhcCIsInN0cm9rZS1saW5lam9pbiIsInBhdGgiLCJkIiwiaDEiLCJkYXRhLWkxOG4iLCJidXR0b24iLCJvbmNsaWNrIiwic3BhbiIsInAiLCJkaXYiLCJpZCIsImNvZGUiLCJiciIsImIiLCJkZXRhaWxzIiwic3R5bGUiLCJzdW1tYXJ5IiwiYSJdLCJtYXBwaW5ncyI6IjtBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLE9BQU8sUUFBUSxTQUEwQjtBQUdsRCxPQUFPLFNBQVNDLFVBQVVDLEtBSXpCO0lBQ0EscUJBQ0M7O1lBQ0U7WUFDQUY7MEJBQ0QsTUFBQ0c7O2tDQUNBLE1BQUNDOzswQ0FDQSxLQUFDQztnQ0FBS0MsU0FBUTs7MENBQ2QsS0FBQ0Q7Z0NBQUtFLE1BQUs7Z0NBQVdDLFNBQVE7OzBDQUM5QixLQUFDSDtnQ0FBS0UsTUFBSztnQ0FBbUJDLFNBQVE7OzBDQUN0QyxLQUFDSDtnQ0FBS0UsTUFBSztnQ0FBbUJDLFNBQVE7OzBDQUN0QyxLQUFDSDtnQ0FBS0UsTUFBSztnQ0FBV0MsU0FBUTs7MENBQzlCLEtBQUNDO2dDQUFNQyxJQUFJOzBDQUFFUixNQUFNTyxLQUFLLElBQUk7OzBDQUM1QixLQUFDRTtnQ0FBS0MsS0FBSTtnQ0FBYUMsTUFBSzs7MENBQzVCLEtBQUNDO2dDQUFPQyxLQUFJOzs7O2tDQUViLE1BQUNDOzswQ0FDQSxNQUFDQztnQ0FDQUMsT0FBTTtnQ0FDTkMsT0FBTTtnQ0FDTkMsU0FBUTtnQ0FDUkMsZ0JBQWE7Z0NBQ2JDLFFBQU87Z0NBQ1BDLE1BQUs7Z0NBQ0xDLGtCQUFlO2dDQUNmQyxtQkFBZ0I7O2tEQUVoQixLQUFDQzt3Q0FBS0osUUFBTzt3Q0FBT0ssR0FBRTt3Q0FBZ0JKLE1BQUs7O2tEQUMzQyxLQUFDRzt3Q0FBS0MsR0FBRTs7a0RBQ1IsS0FBQ0Q7d0NBQUtDLEdBQUU7Ozs7MENBRVQsS0FBQ0M7Z0NBQUdDLGFBQVU7MENBQVE7OzBDQUV0QixLQUFDQztnQ0FBT1osT0FBTTtnQ0FBYWEsU0FBUTswQ0FDbEMsY0FBQSxLQUFDQztvQ0FBS2QsT0FBTTtvQ0FBbUJXLGFBQVU7OENBQVM7OzswQ0FHbkQsS0FBQ0k7Z0NBQUVKLGFBQVU7MENBQWM7OzBDQUkzQixLQUFDSztnQ0FBSUMsSUFBRzswQ0FDUCxjQUFBLE1BQUNDO29DQUFLMUIsSUFBSTs7d0NBQUM7d0NBQ0dSLE1BQU1rQyxJQUFJO3NEQUFDLEtBQUNDO3dDQUFLO3dDQUNuQm5DLE1BQU1pQyxFQUFFOzs7OzBDQUlyQixLQUFDRjswQ0FBRSxjQUFBLEtBQUNLO29DQUFFVCxhQUFVOzhDQUFXOzs7MENBRTNCLEtBQUNJO2dDQUFFSixhQUFVOzBDQUFZOzswQ0FDekIsS0FBQ0k7Z0NBQUVKLGFBQVU7MENBQVk7OzBDQUN6QixLQUFDSTtnQ0FBRUosYUFBVTswQ0FBWTs7MENBQ3pCLEtBQUNJO2dDQUFFSixhQUFVOzBDQUFZOzswQ0FFekIsTUFBQ1U7Z0NBQVFDLE9BQU07O2tEQUNkLEtBQUNDO3dDQUFRWixhQUFVO2tEQUFjOztrREFDakMsS0FBQ2E7d0NBQUU3QixNQUFLO2tEQUNQLGNBQUEsS0FBQ2lCOzRDQUFPWixPQUFNO3NEQUNiLGNBQUEsS0FBQ2M7Z0RBQUtkLE9BQU07Z0RBQXFCVyxhQUFVOzBEQUFlOzs7O2tEQUc1RCxLQUFDYTt3Q0FBRTdCLE1BQUs7a0RBQ1AsY0FBQSxLQUFDaUI7NENBQU9aLE9BQU07c0RBQ2IsY0FBQSxLQUFDYztnREFBS2QsT0FBTTtnREFBcUJXLGFBQVU7MERBQWU7Ozs7a0RBRzVELEtBQUNhO3dDQUFFN0IsTUFBSztrREFDUCxjQUFBLEtBQUNpQjs0Q0FBT1osT0FBTTtzREFDYixjQUFBLEtBQUNjO2dEQUFLZCxPQUFNO2dEQUFxQlcsYUFBVTswREFBZTs7Ozs7Ozs7Ozs7O0FBUWxFIn0=