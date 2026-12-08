/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function ClipPage(props) {
    function ogBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:type",
                    content: "article"
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:title",
                    content: props.clip.name
                }),
                props.clip.description != null ? /*#__PURE__*/ _jsx("meta", {
                    property: "og:description",
                    content: props.clip.description
                }) : null,
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/clips/${props.clip.id}`
                }),
                props.clip.user.avatarUrl ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        /*#__PURE__*/ _jsx("meta", {
                            property: "og:image",
                            content: props.clip.user.avatarUrl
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
                    content: props.clip.user.username
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:user-id",
                    content: props.clip.user.id
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:clip-id",
                    content: props.clip.id
                })
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${props.clip.name} | ${props.instanceName}`,
        desc: props.clip.description ?? '',
        metaSlot: metaBlock(),
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL2NsaXAudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlclByb2ZpbGUgfSBmcm9tICdAL21vZGVscy9Vc2VyUHJvZmlsZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbW1vblByb3BzIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL18uanMnO1xuaW1wb3J0IHsgTGF5b3V0IH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL2Jhc2UuanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gQ2xpcFBhZ2UocHJvcHM6IENvbW1vblByb3BzPHtcblx0Y2xpcDogUGFja2VkPCdDbGlwJz47XG5cdHByb2ZpbGU6IE1pVXNlclByb2ZpbGU7XG59Pikge1xuXHRmdW5jdGlvbiBvZ0Jsb2NrKCkge1xuXHRcdHJldHVybiAoXG5cdFx0XHQ8PlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnR5cGVcIiBjb250ZW50PVwiYXJ0aWNsZVwiIC8+XG5cdFx0XHRcdDxtZXRhIHByb3BlcnR5PVwib2c6dGl0bGVcIiBjb250ZW50PXtwcm9wcy5jbGlwLm5hbWV9IC8+XG5cdFx0XHRcdHtwcm9wcy5jbGlwLmRlc2NyaXB0aW9uICE9IG51bGwgPyA8bWV0YSBwcm9wZXJ0eT1cIm9nOmRlc2NyaXB0aW9uXCIgY29udGVudD17cHJvcHMuY2xpcC5kZXNjcmlwdGlvbn0gLz4gOiBudWxsfVxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnVybFwiIGNvbnRlbnQ9e2Ake3Byb3BzLmNvbmZpZy51cmx9L2NsaXBzLyR7cHJvcHMuY2xpcC5pZH1gfSAvPlxuXHRcdFx0XHR7cHJvcHMuY2xpcC51c2VyLmF2YXRhclVybCA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZVwiIGNvbnRlbnQ9e3Byb3BzLmNsaXAudXNlci5hdmF0YXJVcmx9IC8+XG5cdFx0XHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cInR3aXR0ZXI6Y2FyZFwiIGNvbnRlbnQ9XCJzdW1tYXJ5XCIgLz5cblx0XHRcdFx0XHQ8Lz5cblx0XHRcdFx0KSA6IG51bGx9XG5cdFx0XHQ8Lz5cblx0XHQpO1xuXHR9XG5cblx0ZnVuY3Rpb24gbWV0YUJsb2NrKCkge1xuXHRcdHJldHVybiAoXG5cdFx0XHQ8PlxuXHRcdFx0XHR7cHJvcHMucHJvZmlsZS5ub0NyYXdsZSA/IDxtZXRhIG5hbWU9XCJyb2JvdHNcIiBjb250ZW50PVwibm9pbmRleFwiIC8+IDogbnVsbH1cblx0XHRcdFx0e3Byb3BzLnByb2ZpbGUucHJldmVudEFpTGVhcm5pbmcgPyAoXG5cdFx0XHRcdFx0PD5cblx0XHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJyb2JvdHNcIiBjb250ZW50PVwibm9pbWFnZWFpXCIgLz5cblx0XHRcdFx0XHRcdDxtZXRhIG5hbWU9XCJyb2JvdHNcIiBjb250ZW50PVwibm9haVwiIC8+XG5cdFx0XHRcdFx0PC8+XG5cdFx0XHRcdCkgOiBudWxsfVxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTp1c2VyLXVzZXJuYW1lXCIgY29udGVudD17cHJvcHMuY2xpcC51c2VyLnVzZXJuYW1lfSAvPlxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTp1c2VyLWlkXCIgY29udGVudD17cHJvcHMuY2xpcC51c2VyLmlkfSAvPlxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTpjbGlwLWlkXCIgY29udGVudD17cHJvcHMuY2xpcC5pZH0gLz5cblx0XHRcdDwvPlxuXHRcdCk7XG5cdH1cblxuXHRyZXR1cm4gKFxuXHRcdDxMYXlvdXRcblx0XHRcdHsuLi5wcm9wc31cblx0XHRcdHRpdGxlPXtgJHtwcm9wcy5jbGlwLm5hbWV9IHwgJHtwcm9wcy5pbnN0YW5jZU5hbWV9YH1cblx0XHRcdGRlc2M9e3Byb3BzLmNsaXAuZGVzY3JpcHRpb24gPz8gJyd9XG5cdFx0XHRtZXRhU2xvdD17bWV0YUJsb2NrKCl9XG5cdFx0XHRvZ1Nsb3Q9e29nQmxvY2soKX1cblx0XHQ+XG5cdFx0PC9MYXlvdXQ+XG5cdCk7XG59XG4iXSwibmFtZXMiOlsiTGF5b3V0IiwiQ2xpcFBhZ2UiLCJwcm9wcyIsIm9nQmxvY2siLCJtZXRhIiwicHJvcGVydHkiLCJjb250ZW50IiwiY2xpcCIsIm5hbWUiLCJkZXNjcmlwdGlvbiIsImNvbmZpZyIsInVybCIsImlkIiwidXNlciIsImF2YXRhclVybCIsIm1ldGFCbG9jayIsInByb2ZpbGUiLCJub0NyYXdsZSIsInByZXZlbnRBaUxlYXJuaW5nIiwidXNlcm5hbWUiLCJ0aXRsZSIsImluc3RhbmNlTmFtZSIsImRlc2MiLCJtZXRhU2xvdCIsIm9nU2xvdCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDO0FBS0QsU0FBU0EsTUFBTSxRQUFRLFlBQTZCO0FBRXBELE9BQU8sU0FBU0MsU0FBU0MsS0FHdkI7SUFDRCxTQUFTQztRQUNSLHFCQUNDOzs4QkFDQyxLQUFDQztvQkFBS0MsVUFBUztvQkFBVUMsU0FBUTs7OEJBQ2pDLEtBQUNGO29CQUFLQyxVQUFTO29CQUFXQyxTQUFTSixNQUFNSyxJQUFJLENBQUNDLElBQUk7O2dCQUNqRE4sTUFBTUssSUFBSSxDQUFDRSxXQUFXLElBQUkscUJBQU8sS0FBQ0w7b0JBQUtDLFVBQVM7b0JBQWlCQyxTQUFTSixNQUFNSyxJQUFJLENBQUNFLFdBQVc7cUJBQU87OEJBQ3hHLEtBQUNMO29CQUFLQyxVQUFTO29CQUFTQyxTQUFTLEdBQUdKLE1BQU1RLE1BQU0sQ0FBQ0MsR0FBRyxDQUFDLE9BQU8sRUFBRVQsTUFBTUssSUFBSSxDQUFDSyxFQUFFLEVBQUU7O2dCQUM1RVYsTUFBTUssSUFBSSxDQUFDTSxJQUFJLENBQUNDLFNBQVMsaUJBQ3pCOztzQ0FDQyxLQUFDVjs0QkFBS0MsVUFBUzs0QkFBV0MsU0FBU0osTUFBTUssSUFBSSxDQUFDTSxJQUFJLENBQUNDLFNBQVM7O3NDQUM1RCxLQUFDVjs0QkFBS0MsVUFBUzs0QkFBZUMsU0FBUTs7O3FCQUVwQzs7O0lBR1A7SUFFQSxTQUFTUztRQUNSLHFCQUNDOztnQkFDRWIsTUFBTWMsT0FBTyxDQUFDQyxRQUFRLGlCQUFHLEtBQUNiO29CQUFLSSxNQUFLO29CQUFTRixTQUFRO3FCQUFlO2dCQUNwRUosTUFBTWMsT0FBTyxDQUFDRSxpQkFBaUIsaUJBQy9COztzQ0FDQyxLQUFDZDs0QkFBS0ksTUFBSzs0QkFBU0YsU0FBUTs7c0NBQzVCLEtBQUNGOzRCQUFLSSxNQUFLOzRCQUFTRixTQUFROzs7cUJBRTFCOzhCQUNKLEtBQUNGO29CQUFLSSxNQUFLO29CQUF3QkYsU0FBU0osTUFBTUssSUFBSSxDQUFDTSxJQUFJLENBQUNNLFFBQVE7OzhCQUNwRSxLQUFDZjtvQkFBS0ksTUFBSztvQkFBa0JGLFNBQVNKLE1BQU1LLElBQUksQ0FBQ00sSUFBSSxDQUFDRCxFQUFFOzs4QkFDeEQsS0FBQ1I7b0JBQUtJLE1BQUs7b0JBQWtCRixTQUFTSixNQUFNSyxJQUFJLENBQUNLLEVBQUU7Ozs7SUFHdEQ7SUFFQSxxQkFDQyxLQUFDWjtRQUNDLEdBQUdFLEtBQUs7UUFDVGtCLE9BQU8sR0FBR2xCLE1BQU1LLElBQUksQ0FBQ0MsSUFBSSxDQUFDLEdBQUcsRUFBRU4sTUFBTW1CLFlBQVksRUFBRTtRQUNuREMsTUFBTXBCLE1BQU1LLElBQUksQ0FBQ0UsV0FBVyxJQUFJO1FBQ2hDYyxVQUFVUjtRQUNWUyxRQUFRckI7O0FBSVgifQ==