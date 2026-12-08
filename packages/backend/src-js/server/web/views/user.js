/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function UserPage(props) {
    const title = props.user.name ? `${props.user.name} (@${props.user.username}${props.user.host ? `@${props.user.host}` : ''})` : `@${props.user.username}${props.user.host ? `@${props.user.host}` : ''}`;
    const me = props.profile.fields ? props.profile.fields.filter((field)=>field.value != null && field.value.match(/^https?:/)).map((field)=>field.value) : [];
    function ogBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:type",
                    content: "blog"
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:title",
                    content: title
                }),
                props.user.description != null ? /*#__PURE__*/ _jsx("meta", {
                    property: "og:description",
                    content: props.user.description
                }) : null,
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:url",
                    content: `${props.config.url}/@${props.user.username}`
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "og:image",
                    content: props.user.avatarUrl
                }),
                /*#__PURE__*/ _jsx("meta", {
                    property: "twitter:card",
                    content: "summary"
                })
            ]
        });
    }
    function metaBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                props.user.host != null || props.profile.noCrawle ? /*#__PURE__*/ _jsx("meta", {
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
                    content: props.user.username
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:user-id",
                    content: props.user.id
                }),
                props.sub == null && props.federationEnabled ? /*#__PURE__*/ _jsxs(_Fragment, {
                    children: [
                        props.user.host == null ? /*#__PURE__*/ _jsx("link", {
                            rel: "alternate",
                            type: "application/activity+json",
                            href: `${props.config.url}/users/${props.user.id}`
                        }) : null,
                        props.user.uri != null ? /*#__PURE__*/ _jsx("link", {
                            rel: "alternate",
                            type: "application/activity+json",
                            href: props.user.uri
                        }) : null,
                        props.profile.url != null ? /*#__PURE__*/ _jsx("link", {
                            rel: "alternate",
                            type: "text/html",
                            href: props.profile.url
                        }) : null
                    ]
                }) : null,
                me.map((url)=>/*#__PURE__*/ _jsx("link", {
                        rel: "me",
                        href: url
                    }))
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        title: `${props.user.name || props.user.username} (@${props.user.username}) | ${props.instanceName}`,
        desc: props.user.description ?? '',
        metaSlot: metaBlock(),
        ogSlot: ogBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL3VzZXIudHN4Il0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgdHlwZSB7IFBhY2tlZCB9IGZyb20gJ0AvbWlzYy9qc29uLXNjaGVtYS5qcyc7XG5pbXBvcnQgdHlwZSB7IE1pVXNlclByb2ZpbGUgfSBmcm9tICdAL21vZGVscy9Vc2VyUHJvZmlsZS5qcyc7XG5pbXBvcnQgdHlwZSB7IENvbW1vblByb3BzIH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL18uanMnO1xuaW1wb3J0IHsgTGF5b3V0IH0gZnJvbSAnQC9zZXJ2ZXIvd2ViL3ZpZXdzL2Jhc2UuanMnO1xuXG5leHBvcnQgZnVuY3Rpb24gVXNlclBhZ2UocHJvcHM6IENvbW1vblByb3BzPHtcblx0dXNlcjogUGFja2VkPCdVc2VyRGV0YWlsZWQnPjtcblx0cHJvZmlsZTogTWlVc2VyUHJvZmlsZTtcblx0c3ViPzogc3RyaW5nO1xufT4pIHtcblx0Y29uc3QgdGl0bGUgPSBwcm9wcy51c2VyLm5hbWUgPyBgJHtwcm9wcy51c2VyLm5hbWV9IChAJHtwcm9wcy51c2VyLnVzZXJuYW1lfSR7cHJvcHMudXNlci5ob3N0ID8gYEAke3Byb3BzLnVzZXIuaG9zdH1gIDogJyd9KWAgOiBgQCR7cHJvcHMudXNlci51c2VybmFtZX0ke3Byb3BzLnVzZXIuaG9zdCA/IGBAJHtwcm9wcy51c2VyLmhvc3R9YCA6ICcnfWA7XG5cdGNvbnN0IG1lID0gcHJvcHMucHJvZmlsZS5maWVsZHNcblx0XHQ/IHByb3BzLnByb2ZpbGUuZmllbGRzXG5cdFx0XHQuZmlsdGVyKGZpZWxkID0+IGZpZWxkLnZhbHVlICE9IG51bGwgJiYgZmllbGQudmFsdWUubWF0Y2goL15odHRwcz86LykpXG5cdFx0XHQubWFwKGZpZWxkID0+IGZpZWxkLnZhbHVlKVxuXHRcdDogW107XG5cblx0ZnVuY3Rpb24gb2dCbG9jaygpIHtcblx0XHRyZXR1cm4gKFxuXHRcdFx0PD5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzp0eXBlXCIgY29udGVudD1cImJsb2dcIiAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnRpdGxlXCIgY29udGVudD17dGl0bGV9IC8+XG5cdFx0XHRcdHtwcm9wcy51c2VyLmRlc2NyaXB0aW9uICE9IG51bGwgPyA8bWV0YSBwcm9wZXJ0eT1cIm9nOmRlc2NyaXB0aW9uXCIgY29udGVudD17cHJvcHMudXNlci5kZXNjcmlwdGlvbn0gLz4gOiBudWxsfVxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cIm9nOnVybFwiIGNvbnRlbnQ9e2Ake3Byb3BzLmNvbmZpZy51cmx9L0Ake3Byb3BzLnVzZXIudXNlcm5hbWV9YH0gLz5cblx0XHRcdFx0PG1ldGEgcHJvcGVydHk9XCJvZzppbWFnZVwiIGNvbnRlbnQ9e3Byb3BzLnVzZXIuYXZhdGFyVXJsfSAvPlxuXHRcdFx0XHQ8bWV0YSBwcm9wZXJ0eT1cInR3aXR0ZXI6Y2FyZFwiIGNvbnRlbnQ9XCJzdW1tYXJ5XCIgLz5cblx0XHRcdDwvPlxuXHRcdCk7XG5cdH1cblxuXHRmdW5jdGlvbiBtZXRhQmxvY2soKSB7XG5cdFx0cmV0dXJuIChcblx0XHRcdDw+XG5cdFx0XHRcdHtwcm9wcy51c2VyLmhvc3QgIT0gbnVsbCB8fCBwcm9wcy5wcm9maWxlLm5vQ3Jhd2xlID8gPG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2luZGV4XCIgLz4gOiBudWxsfVxuXHRcdFx0XHR7cHJvcHMucHJvZmlsZS5wcmV2ZW50QWlMZWFybmluZyA/IChcblx0XHRcdFx0XHQ8PlxuXHRcdFx0XHRcdFx0PG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2ltYWdlYWlcIiAvPlxuXHRcdFx0XHRcdFx0PG1ldGEgbmFtZT1cInJvYm90c1wiIGNvbnRlbnQ9XCJub2FpXCIgLz5cblx0XHRcdFx0XHQ8Lz5cblx0XHRcdFx0KSA6IG51bGx9XG5cdFx0XHRcdDxtZXRhIG5hbWU9XCJtaXNza2V5OnVzZXItdXNlcm5hbWVcIiBjb250ZW50PXtwcm9wcy51c2VyLnVzZXJuYW1lfSAvPlxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTp1c2VyLWlkXCIgY29udGVudD17cHJvcHMudXNlci5pZH0gLz5cblxuXHRcdFx0XHR7cHJvcHMuc3ViID09IG51bGwgJiYgcHJvcHMuZmVkZXJhdGlvbkVuYWJsZWQgPyAoXG5cdFx0XHRcdFx0PD5cblx0XHRcdFx0XHRcdHtwcm9wcy51c2VyLmhvc3QgPT0gbnVsbCA/IDxsaW5rIHJlbD1cImFsdGVybmF0ZVwiIHR5cGU9XCJhcHBsaWNhdGlvbi9hY3Rpdml0eStqc29uXCIgaHJlZj17YCR7cHJvcHMuY29uZmlnLnVybH0vdXNlcnMvJHtwcm9wcy51c2VyLmlkfWB9IC8+IDogbnVsbH1cblx0XHRcdFx0XHRcdHtwcm9wcy51c2VyLnVyaSAhPSBudWxsID8gPGxpbmsgcmVsPVwiYWx0ZXJuYXRlXCIgdHlwZT1cImFwcGxpY2F0aW9uL2FjdGl2aXR5K2pzb25cIiBocmVmPXtwcm9wcy51c2VyLnVyaX0gLz4gOiBudWxsfVxuXHRcdFx0XHRcdFx0e3Byb3BzLnByb2ZpbGUudXJsICE9IG51bGwgPyA8bGluayByZWw9XCJhbHRlcm5hdGVcIiB0eXBlPVwidGV4dC9odG1sXCIgaHJlZj17cHJvcHMucHJvZmlsZS51cmx9IC8+IDogbnVsbH1cblx0XHRcdFx0XHQ8Lz5cblx0XHRcdFx0KSA6IG51bGx9XG5cblx0XHRcdFx0e21lLm1hcCgodXJsKSA9PiAoXG5cdFx0XHRcdFx0PGxpbmsgcmVsPVwibWVcIiBocmVmPXt1cmx9IC8+XG5cdFx0XHRcdCkpfVxuXHRcdFx0PC8+XG5cdFx0KTtcblx0fVxuXG5cdHJldHVybiAoXG5cdFx0PExheW91dFxuXHRcdFx0ey4uLnByb3BzfVxuXHRcdFx0dGl0bGU9e2Ake3Byb3BzLnVzZXIubmFtZSB8fCBwcm9wcy51c2VyLnVzZXJuYW1lfSAoQCR7cHJvcHMudXNlci51c2VybmFtZX0pIHwgJHtwcm9wcy5pbnN0YW5jZU5hbWV9YH1cblx0XHRcdGRlc2M9e3Byb3BzLnVzZXIuZGVzY3JpcHRpb24gPz8gJyd9XG5cdFx0XHRtZXRhU2xvdD17bWV0YUJsb2NrKCl9XG5cdFx0XHRvZ1Nsb3Q9e29nQmxvY2soKX1cblx0XHQ+XG5cdFx0PC9MYXlvdXQ+XG5cdCk7XG59XG4iXSwibmFtZXMiOlsiTGF5b3V0IiwiVXNlclBhZ2UiLCJwcm9wcyIsInRpdGxlIiwidXNlciIsIm5hbWUiLCJ1c2VybmFtZSIsImhvc3QiLCJtZSIsInByb2ZpbGUiLCJmaWVsZHMiLCJmaWx0ZXIiLCJmaWVsZCIsInZhbHVlIiwibWF0Y2giLCJtYXAiLCJvZ0Jsb2NrIiwibWV0YSIsInByb3BlcnR5IiwiY29udGVudCIsImRlc2NyaXB0aW9uIiwiY29uZmlnIiwidXJsIiwiYXZhdGFyVXJsIiwibWV0YUJsb2NrIiwibm9DcmF3bGUiLCJwcmV2ZW50QWlMZWFybmluZyIsImlkIiwic3ViIiwiZmVkZXJhdGlvbkVuYWJsZWQiLCJsaW5rIiwicmVsIiwidHlwZSIsImhyZWYiLCJ1cmkiLCJpbnN0YW5jZU5hbWUiLCJkZXNjIiwibWV0YVNsb3QiLCJvZ1Nsb3QiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQztBQUtELFNBQVNBLE1BQU0sUUFBUSxZQUE2QjtBQUVwRCxPQUFPLFNBQVNDLFNBQVNDLEtBSXZCO0lBQ0QsTUFBTUMsUUFBUUQsTUFBTUUsSUFBSSxDQUFDQyxJQUFJLEdBQUcsR0FBR0gsTUFBTUUsSUFBSSxDQUFDQyxJQUFJLENBQUMsR0FBRyxFQUFFSCxNQUFNRSxJQUFJLENBQUNFLFFBQVEsR0FBR0osTUFBTUUsSUFBSSxDQUFDRyxJQUFJLEdBQUcsQ0FBQyxDQUFDLEVBQUVMLE1BQU1FLElBQUksQ0FBQ0csSUFBSSxFQUFFLEdBQUcsR0FBRyxDQUFDLENBQUMsR0FBRyxDQUFDLENBQUMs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