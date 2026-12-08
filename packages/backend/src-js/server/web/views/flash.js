/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function FlashPage(props) {
    function ogBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:type",
                    content: "article"
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:title",
                    content: props.flash.title
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:description",
                    content: props.flash.summary
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/play/${props.flash.id}`
                }),
                props.flash.user.avatarUrl ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.flash.user.avatarUrl
                        }),
                        /*#__PURE__*/ _jsx("meta", {
                            property: "twitter:card",
                            content: "summary"
                        })
                    ]
                }) : null
            ]
        });
    }
    function metaBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                props.profile.noCrawle ? /*#__PURE__*/ _jsx("meta", {
                    name: "robots",
                    content: "noindex"
                }) : null,
                props.profile.preventAiLearning ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            name: "robots",
                            content: "noimageai"
                        }),
                        /*#__PURE__*/ _jsx("meta", {
                            name: "robots",
                            content: "noai"
                        })
                    ]
                }) : null,
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:user-username",
                    content: props.flash.user.username
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:user-id",
                    content: props.flash.user.id
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:flash-id",
                    content: props.flash.id
                })
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${props.flash.title} | ${props.instanceName}`,
        desc: props.flash.summary,
        metaSlot: metaBlock(),
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2ZsYXNoLnRzeCJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHR5cGUgeyBQYWNrZWQgfSBmcm9tICdAL21pc2MvanNvbi1zY2hlbWEuanMnO1xuaW1wb3J0IHR5cGUgeyBNaVVzZXJQcm9maWxlIH0gZnJvbSAnQC9tb2RlbHMvVXNlclByb2ZpbGUuanMnO1xuaW1wb3J0IHR5cGUgeyBDb21tb25Qcm9wcyB9IGZyb20gJ0Avc2VydmVyL3dlYi92aWV3cy9fLmpzJztcbmltcG9ydCB7IExheW91dCB9IGZyb20gJ0Avc2VydmVyL3dlYi92aWV3cy9iYXNlLmpzJztcblxuZXhwb3J0IGZ1bmN0aW9uIEZsYXNoUGFnZShwcm9wczogQ29tbW9uUHJvcHM8e1xuXHRmbGFzaDogUGFja2VkPCdGbGFzaCc+O1xuXHRwcm9maWxlOiBNaVVzZXJQcm9maWxlO1xufT4pIHtcblx0ZnVuY3Rpb24gb2dCbG9jaygpIHtcblx0XHRyZXR1cm4gKFxuXHRcdFx0PD5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp0eXBlXCIgY29udGVudD1cImFydGljbGVcIiAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnRpdGxlXCIgY29udGVudD17cHJvcHMuZmxhc2gudGl0bGV9IC8+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6ZGVzY3JpcHRpb25cIiBjb250ZW50PXtwcm9wcy5mbGFzaC5zdW1tYXJ5fSAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnVybFwiIGNvbnRlbnQ9e2Ake3Byb3BzLmNvbmZpZy51cmx9L3BsYXkvJHtwcm9wcy5mbGFzaC5pZH1gfSAvPlxuXHRcdFx0XHR7cHJvcHMuZmxhc2gudXNlci5hdmF0YXJVcmwgPyAoXG5cdFx0XHRcdFx0PD5cblx0XHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6aW1hZ2VcIiBjb250ZW50PXtwcm9wcy5mbGFzaC51c2VyLmF2YXRhclVybH0gLz5cblx0XHRcdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwidHdpdHRlcjpjYXJkXCIgY29udGVudD1cInN1bW1hcnlcIiAvPlxuXHRcdFx0XHRcdDwvPlxuXHRcdFx0XHQpIDogbnVsbH1cblx0XHRcdDwvPlxuXHRcdCk7XG5cdH1cblxuXHRmdW5jdGlvbiBtZXRhQmxvY2soKSB7XG5cdFx0cmV0dXJuIChcblx0XHRcdDw+XG5cdFx0XHRcdHtwcm9wcy5wcm9maWxlLm5vQ3Jhd2xlID8gPG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2luZGV4XCIgLz4gOiBudWxsfVxuXHRcdFx0XHR7cHJvcHMucHJvZmlsZS5wcmV2ZW50QWlMZWFybmluZyA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0PG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2ltYWdlYWlcIiAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2FpXCIgLz5cblx0XHRcdFx0XHQ8Lz5cblx0XHRcdFx0KSA6IG51bGx9XG5cdFx0XHRcdDxtZXRhIG5hbWU9XCJtaXNza2V5OnVzZXItdXNlcm5hbWVcIiBjb250ZW50PXtwcm9wcy5mbGFzaC51c2VyLnVzZXJuYW1lfSAvPlxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTp1c2VyLWlkXCIgY29udGVudD17cHJvcHMuZmxhc2gudXNlci5pZH0gLz5cblx0XHRcdFx0PG1ldGEgbmFtZT1cIm1pc3NrZXk6Zmxhc2gtaWRcIiBjb250ZW50PXtwcm9wcy5mbGFzaC5pZH0gLz5cblx0XHRcdDwvPlxuXHRcdCk7XG5cdH1cblxuXHRyZXR1cm4gKFxuXHRcdDxMYXlvdXRcblx0XHRcdHsuLi5wcm9wc31cblx0XHRcdHRpdGxlPXtgJHtwcm9wcy5mbGFzaC50aXRsZX0gfCAke3Byb3BzLmluc3RhbmNlTmFtZX1gfVxuXHRcdFx0ZGVzYz17cHJvcHMuZmxhc2guc3VtbWFyeX1cblx0XHRcdG1ldGFTbG90PXttZXRhQmxvY2soKX1cblx0XHRcdG9nU2xvdD17b2dCbG9jaygpfVxuXHRcdD5cblx0XHQ8L0xheW91dD5cblx0KTtcbn1cbiJdLCJuYW1lcyI6WyJMYXlvdXQiLCJGbGFzaFBhZ2UiLCJwcm9wcyIsIm9nQmxvY2siLCJtZXRhIiwicHJvcGVydHkiLCJjb250ZW50IiwiZmxhc2giLCJ0aXRsZSIsInN1bW1hcnkiLCJjb25maWciLCJ1cmwiLCJpZCIsInVzZXIiLCJhdmF0YXJVcmwiLCJtZXRhQmxvY2siLCJwcm9maWxlIiwibm9DcmF3bGUiLCJuYW1lIiwicHJldmVudEFpTGVhcm5pbmciLCJ1c2VybmFtZSIsImluc3RhbmNlTmFtZSIsImRlc2MiLCJtZXRhU2xvdCIsIm9nU2xvdCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDO0FBS0QsU0FBU0EsTUFBTSxRQUFRLFlBQTZCO0FBRXBELE9BQU8sU0FBU0MsVUFBVUMsS0FHeEI7SUFDRCxTQUFTQztRQUNSLHFCQUNDOzs4QkFDQyxLQUFDQztvQkFBS0MsVUFBUztvQkFBVUMsU0FBUTs7OEJBQ2pDLEtBQUNGO29CQUFLQyxVQUFTO29CQUFXQyxTQUFTSixNQUFNSyxLQUFLLENBQUNDLEtBQUs7OzhCQUNwRCxLQUFDSjtvQkFBS0MsVUFBUztvQkFBaUJDLFNBQVNKLE1BQU1LLEtBQUssQ0FBQ0UsT0FBTzs7OEJBQzVELEtBQUNMO29CQUFLQyxVQUFTO29CQUFTQyxTQUFTLEdBQUdKLE1BQU1RLE1BQU0sQ0FBQ0MsR0FBRyxDQUFDLE1BQU0sRUFBRVQsTUFBTUssS0FBSyxDQUFDSyxFQUFFLEVBQUU7O2dCQUM1RVYsTUFBTUssS0FBSyxDQUFDTSxJQUFJLENBQUNDLFNBQVMsaUJBQzFCOztzQ0FDQyxLQUFDVjs0QkFBS0MsVUFBUzs0QkFBV0MsU0FBU0osTUFBTUssS0FBSyxDQUFDTSxJQUFJLENBQUNDLFNBQVM7O3NDQUM3RCxLQUFDVjs0QkFBS0MsVUFBUzs0QkFBZUMsU0FBUTs7O3FCQUVwQzs7O0lBR1A7SUFFQSxTQUFTUztRQUNSLHFCQUNDOztnQkFDRWIsTUFBTWMsT0FBTyxDQUFDQyxRQUFRLGlCQUFHLEtBQUNiO29CQUFLYyxNQUFLO29CQUFTWixTQUFRO3FCQUFlO2dCQUNwRUosTUFBTWMsT0FBTyxDQUFDRyxpQkFBaUIsaUJBQy9COztzQ0FDQyxLQUFDZjs0QkFBS2MsTUFBSzs0QkFBU1osU0FBUTs7c0NBQzVCLEtBQUNGOzRCQUFLYyxNQUFLOzRCQUFTWixTQUFROzs7cUJBRTFCOzhCQUNKLEtBQUNGO29CQUFLYyxNQUFLO29CQUF3QlosU0FBU0osTUFBTUssS0FBSyxDQUFDTSxJQUFJLENBQUNPLFFBQVE7OzhCQUNyRSxLQUFDaEI7b0JBQUtjLE1BQUs7b0JBQWtCWixTQUFTSixNQUFNSyxLQUFLLENBQUNNLElBQUksQ0FBQ0QsRUFBRTs7OEJBQ3pELEtBQUNSO29CQUFLYyxNQUFLO29CQUFtQlosU0FBU0osTUFBTUssS0FBSyxDQUFDSyxFQUFFOzs7O0lBR3hEO0lBRUEscUJBQ0MsS0FBQ1o7UUFDQyxHQUFHRSxLQUFLO1FBQ1RNLE9BQU8sR0FBR04sTUFBTUssS0FBSyxDQUFDQyxLQUFLLENBQUMsR0FBRyxFQUFFTixNQUFNbUIsWUFBWSxFQUFFO1FBQ3JEQyxNQUFNcEIsTUFBTUssS0FBSyxDQUFDRSxPQUFPO1FBQ3pCYyxVQUFVUjtRQUNWUyxRQUFRckI7O0FBSVgifQ==