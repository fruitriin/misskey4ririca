import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export function CliPage(props) {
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
                                children: "Misskey CLI Tool"
                            }),
                            /*#__PURE__*/ _jsx("link", {
                                rel: "stylesheet",
                                href: "/static-assets/misc/cli.css"
                            })
                        ]
                    }),
                    /*#__PURE__*/ _jsxs("body", {
                        children: [
                            /*#__PURE__*/ _jsx("header", {
                                children: /*#__PURE__*/ _jsxs("h1", {
                                    safe: true,
                                    children: [
                                        "Misskey CLI ",
                                        props.version
                                    ]
                                })
                            }),
                            /*#__PURE__*/ _jsxs("main", {
                                children: [
                                    /*#__PURE__*/ _jsxs("div", {
                                        id: "form",
                                        children: [
                                            /*#__PURE__*/ _jsx("textarea", {
                                                id: "text"
                                            }),
                                            /*#__PURE__*/ _jsx("button", {
                                                id: "submit",
                                                children: "Submit"
                                            })
                                        ]
                                    }),
                                    /*#__PURE__*/ _jsx("div", {
                                        id: "tl"
                                    })
                                ]
                            }),
                            /*#__PURE__*/ _jsx("script", {
                                src: "/static-assets/misc/cli.js"
                            })
                        ]
                    })
                ]
            })
        ]
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2NsaS50c3giXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IHN5dWlsbyBhbmQgbWlzc2tleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5cbmV4cG9ydCBmdW5jdGlvbiBDbGlQYWdlKHByb3BzOiB7XG5cdHZlcnNpb246IHN0cmluZztcbn0pIHtcblx0cmV0dXJuIChcblx0XHQ8PlxuXHRcdFx0eyc8IURPQ1RZUEUgaHRtbD4nfVxuXHRcdFx0PGh0bWw+XG5cdFx0XHRcdDxoZWFkPlxuXHRcdFx0XHRcdDxtZXRhIGNoYXJzZXQ9XCJ1dGYtOFwiIC8+XG5cdFx0XHRcdFx0PG1ldGEgbmFtZT1cInZpZXdwb3J0XCIgY29udGVudD1cIndpZHRoPWRldmljZS13aWR0aCwgaW5pdGlhbC1zY2FsZT0xXCIgLz5cblx0XHRcdFx0XHQ8bWV0YSBuYW1lPVwiZm9ybWF0LWRldGVjdGlvblwiIGNvbnRlbnQ9XCJ0ZWxlcGhvbmU9bm8sIGRhdGU9bm8sIGFkZHJlc3M9bm8sIGVtYWlsPW5vLCB1cmw9bm9cIiAvPlxuXHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJhcHBsaWNhdGlvbi1uYW1lXCIgY29udGVudD1cIk1pc3NrZXlcIiAvPlxuXHRcdFx0XHRcdDx0aXRsZT5NaXNza2V5IENMSSBUb29sPC90aXRsZT5cblxuXHRcdFx0XHRcdDxsaW5rIHJlbD1cInN0eWxlc2hlZXRcIiBocmVmPVwiL3N0YXRpYy1hc3NldHMvbWlzYy9jbGkuY3NzXCIgLz5cblx0XHRcdFx0PC9oZWFkPlxuXG5cdFx0XHRcdDxib2R5PlxuXHRcdFx0XHRcdDxoZWFkZXI+XG5cdFx0XHRcdFx0XHQ8aDEgc2FmZT5NaXNza2V5IENMSSB7cHJvcHMudmVyc2lvbn08L2gxPlxuXHRcdFx0XHRcdDwvaGVhZGVyPlxuXHRcdFx0XHRcdDxtYWluPlxuXHRcdFx0XHRcdFx0PGRpdiBpZD1cImZvcm1cIj5cblx0XHRcdFx0XHRcdFx0PHRleHRhcmVhIGlkPVwidGV4dFwiPjwvdGV4dGFyZWE+XG5cdFx0XHRcdFx0XHRcdDxidXR0b24gaWQ9XCJzdWJtaXRcIj5TdWJtaXQ8L2J1dHRvbj5cblx0XHRcdFx0XHRcdDwvZGl2PlxuXHRcdFx0XHRcdFx0PGRpdiBpZD1cInRsXCI+PC9kaXY+XG5cdFx0XHRcdFx0PC9tYWluPlxuXHRcdFx0XHRcdDxzY3JpcHQgc3JjPVwiL3N0YXRpYy1hc3NldHMvbWlzYy9jbGkuanNcIj48L3NjcmlwdD5cblx0XHRcdFx0PC9ib2R5PlxuXHRcdFx0PC9odG1sPlxuXHRcdDwvPlxuXHQpO1xufVxuIl0sIm5hbWVzIjpbIkNsaVBhZ2UiLCJwcm9wcyIsImh0bWwiLCJoZWFkIiwibWV0YSIsImNoYXJzZXQiLCJuYW1lIiwiY29udGVudCIsInRpdGxlIiwibGluayIsInJlbCIsImhyZWYiLCJib2R5IiwiaGVhZGVyIiwiaDEiLCJzYWZlIiwidmVyc2lvbiIsIm1haW4iLCJkaXYiLCJpZCIsInRleHRhcmVhIiwiYnV0dG9uIiwic2NyaXB0Iiwic3JjIl0sIm1hcHBpbmdzIjoiO0FBQUE7OztDQUdDLEdBRUQsT0FBTyxTQUFTQSxRQUFRQyxLQUV2QjtJQUNBLHFCQUNDOztZQUNFOzBCQUNELE1BQUNDOztrQ0FDQSxNQUFDQzs7MENBQ0EsS0FBQ0M7Z0NBQUtDLFNBQVE7OzBDQUNkLEtBQUNEO2dDQUFLRSxNQUFLO2dDQUFXQyxTQUFROzswQ0FDOUIsS0FBQ0g7Z0NBQUtFLE1BQUs7Z0NBQW1CQyxTQUFROzswQ0FDdEMsS0FBQ0g7Z0NBQUtFLE1BQUs7Z0NBQW1CQyxTQUFROzswQ0FDdEMsS0FBQ0M7MENBQU07OzBDQUVQLEtBQUNDO2dDQUFLQyxLQUFJO2dDQUFhQyxNQUFLOzs7O2tDQUc3QixNQUFDQzs7MENBQ0EsS0FBQ0M7MENBQ0EsY0FBQSxNQUFDQztvQ0FBR0MsSUFBSTs7d0NBQUM7d0NBQWFkLE1BQU1lLE9BQU87Ozs7MENBRXBDLE1BQUNDOztrREFDQSxNQUFDQzt3Q0FBSUMsSUFBRzs7MERBQ1AsS0FBQ0M7Z0RBQVNELElBQUc7OzBEQUNiLEtBQUNFO2dEQUFPRixJQUFHOzBEQUFTOzs7O2tEQUVyQixLQUFDRDt3Q0FBSUMsSUFBRzs7OzswQ0FFVCxLQUFDRztnQ0FBT0MsS0FBSTs7Ozs7Ozs7QUFLakIifQ==