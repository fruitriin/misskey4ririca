/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function ChannelPage(props) {
    function ogBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:type",
                    content: "website"
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:title",
                    content: props.channel.name
                }),
                props.channel.description != null ? /*#__PURE__*/ _jsx("meta", {
                    property: "og:description",
                    content: props.channel.description
                }) : null,
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/channels/${props.channel.id}`
                }),
                props.channel.bannerUrl ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.channel.bannerUrl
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
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${props.channel.name} | ${props.instanceName}`,
        desc: props.channel.description ?? undefined,
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2NoYW5uZWwudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbW1vblByb3BzIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL18uanMnO1xuaW1wb3J0IHsgTGF5b3V0IH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL2Jhc2UuanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gQ2hhbm5lbFBhZ2UocHJvcHM6IENvbW1vblByb3BzPHtcblx0Y2hhbm5lbDogUGFja2VkPCdDaGFubmVsJz47XG59Pikge1xuXG5cdGZ1bmN0aW9uIG9nQmxvY2soKSB7XG5cdFx0cmV0dXJuIChcblx0XHRcdDw+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dHlwZVwiIGNvbnRlbnQ9XCJ3ZWJzaXRlXCIgLz5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp0aXRsZVwiIGNvbnRlbnQ9e3Byb3BzLmNoYW5uZWwubmFtZX0gLz5cblx0XHRcdFx0e3Byb3BzLmNoYW5uZWwuZGVzY3JpcHRpb24gIT0gbnVsbCA/IDxtZXRhIHByb3BlcnR5PVwib2c6ZGVzY3JpcHRpb25cIiBjb250ZW50PXtwcm9wcy5jaGFubmVsLmRlc2NyaXB0aW9ufSAvPiA6IG51bGx9XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dXJsXCIgY29udGVudD17YCR7cHJvcHMuY29uZmlnLnVybH0vY2hhbm5lbHMvJHtwcm9wcy5jaGFubmVsLmlkfWB9IC8+XG5cdFx0XHRcdHtwcm9wcy5jaGFubmVsLmJhbm5lclVybCA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZVwiIGNvbnRlbnQ9e3Byb3BzLmNoYW5uZWwuYmFubmVyVXJsfSAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJ0d2l0dGVyOmNhcmRcIiBjb250ZW50PVwic3VtbWFyeVwiIC8+XG5cdFx0XHRcdFx0PC8+XG5cdFx0XHRcdCkgOiBudWxsfVxuXHRcdFx0PC8+XG5cdFx0KTtcblx0fVxuXG5cdHJldHVybiAoXG5cdFx0PExheW91dFxuXHRcdFx0ey4uLnByb3BzfVxuXHRcdFx0dGl0bGU9e2Ake3Byb3BzLmNoYW5uZWwubmFtZX0gfCAke3Byb3BzLmluc3RhbmNlTmFtZX1gfVxuXHRcdFx0ZGVzYz17cHJvcHMuY2hhbm5lbC5kZXNjcmlwdGlvbiA/PyB1bmRlZmluZWR9XG5cdFx0XHRvZ1Nsb3Q9e29nQmxvY2soKX1cblx0XHQ+XG5cdFx0PC9MYXlvdXQ+XG5cdCk7XG59XG4iXSwibmFtZXMiOlsiTGF5b3V0IiwiQ2hhbm5lbFBhZ2UiLCJwcm9wcyIsIm9nQmxvY2siLCJtZXRhIiwicHJvcGVydHkiLCJjb250ZW50IiwiY2hhbm5lbCIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImNvbmZpZyIsInVybCIsImlkIiwiYmFubmVyVXJsIiwidGl0bGUiLCJpbnN0YW5jZU5hbWUiLCJkZXNjIiwidW5kZWZpbmVkIiwib2dTbG90Il0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0M7QUFJRCxTQUFTQSxNQUFNLFFBQVEsWUFBNkI7QUFFcEQsT0FBTyxTQUFTQyxZQUFZQyxLQUUxQjtJQUVELFNBQVNDO1FBQ1IscUJBQ0M7OzhCQUNDLEtBQUNDO29CQUFLQyxVQUFTO29CQUFVQyxTQUFROzs4QkFDakMsS0FBQ0Y7b0JBQUtDLFVBQVM7b0JBQVdDLFNBQVNKLE1BQU1LLE9BQU8sQ0FBQ0MsSUFBSTs7Z0JBQ3BETixNQUFNSyxPQUFPLENBQUNFLFdBQVcsSUFBSSxxQkFBTyxLQUFDTDtvQkFBS0MsVUFBUztvQkFBaUJDLFNBQVNKLE1BQU1LLE9BQU8sQ0FBQ0UsV0FBVztxQkFBTzs4QkFDOUcsS0FBQ0w7b0JBQUtDLFVBQVM7b0JBQVNDLFNBQVMsR0FBR0osTUFBTVEsTUFBTSxDQUFDQyxHQUFHLENBQUMsVUFBVSxFQUFFVCxNQUFNSyxPQUFPLENBQUNLLEVBQUUsRUFBRTs7Z0JBQ2xGVixNQUFNSyxPQUFPLENBQUNNLFNBQVMsaUJBQ3ZCOztzQ0FDQyxLQUFDVDs0QkFBS0MsVUFBUzs0QkFBV0MsU0FBU0osTUFBTUssT0FBTyxDQUFDTSxTQUFTOztzQ0FDMUQsS0FBQ1Q7NEJBQUtDLFVBQVM7NEJBQWVDLFNBQVE7OztxQkFFcEM7OztJQUdQO0lBRUEscUJBQ0MsS0FBQ047UUFDQyxHQUFHRSxLQUFLO1FBQ1RZLE9BQU8sR0FBR1osTUFBTUssT0FBTyxDQUFDQyxJQUFJLENBQUMsR0FBRyxFQUFFTixNQUFNYSxZQUFZLEVBQUU7UUFDdERDLE1BQU1kLE1BQU1LLE9BQU8sQ0FBQ0UsV0FBVyxJQUFJUTtRQUNuQ0MsUUFBUWY7O0FBSVgifQ==