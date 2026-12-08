/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "@kitajs/html/jsx-runtime";
import { Layout } from "./base.js";
export function OAuthPage(props) {
    //- Should be removed by the page when it loads, so that it won't needlessly
    //- stay when user navigates away via the navigation bar
    //- XXX: Remove navigation bar in auth page?
    function metaBlock() {
        return /*#__PURE__*/ _jsxs(_Fragment, {
            children: [
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:oauth:transaction-id",
                    content: props.transactionId
                }),
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:oauth:client-name",
                    content: props.clientName
                }),
                props.clientLogo ? /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:oauth:client-logo",
                    content: props.clientLogo
                }) : null,
                /*#__PURE__*/ _jsx("meta", {
                    name: "misskey:oauth:scope",
                    content: props.scope.join(' ')
                })
            ]
        });
    }
    return /*#__PURE__*/ _jsx(Layout, {
        ...props,
        metaSlot: metaBlock()
    });
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9zZXJ2ZXIvd2ViL3ZpZXdzL29hdXRoLnRzeCJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuaW1wb3J0IHR5cGUgeyBDb21tb25Qcm9wcyB9IGZyb20gJ0Avc2VydmVyL3dlYi92aWV3cy9fLmpzJztcbmltcG9ydCB7IExheW91dCB9IGZyb20gJ0Avc2VydmVyL3dlYi92aWV3cy9iYXNlLmpzJztcblxuZXhwb3J0IGZ1bmN0aW9uIE9BdXRoUGFnZShwcm9wczogQ29tbW9uUHJvcHM8e1xuXHR0cmFuc2FjdGlvbklkOiBzdHJpbmc7XG5cdGNsaWVudE5hbWU6IHN0cmluZztcblx0Y2xpZW50TG9nbz86IHN0cmluZztcblx0c2NvcGU6IHN0cmluZ1tdO1xufT4pIHtcblxuXHQvLy0gU2hvdWxkIGJlIHJlbW92ZWQgYnkgdGhlIHBhZ2Ugd2hlbiBpdCBsb2Fkcywgc28gdGhhdCBpdCB3b24ndCBuZWVkbGVzc2x5XG5cdC8vLSBzdGF5IHdoZW4gdXNlciBuYXZpZ2F0ZXMgYXdheSB2aWEgdGhlIG5hdmlnYXRpb24gYmFyXG5cdC8vLSBYWFg6IFJlbW92ZSBuYXZpZ2F0aW9uIGJhciBpbiBhdXRoIHBhZ2U/XG5cdGZ1bmN0aW9uIG1ldGFCbG9jaygpIHtcblx0XHRyZXR1cm4gKFxuXHRcdFx0PD5cblx0XHRcdFx0PG1ldGEgbmFtZT1cIm1pc3NrZXk6b2F1dGg6dHJhbnNhY3Rpb24taWRcIiBjb250ZW50PXtwcm9wcy50cmFuc2FjdGlvbklkfSAvPlxuXHRcdFx0XHQ8bWV0YSBuYW1lPVwibWlzc2tleTpvYXV0aDpjbGllbnQtbmFtZVwiIGNvbnRlbnQ9e3Byb3BzLmNsaWVudE5hbWV9IC8+XG5cdFx0XHRcdHtwcm9wcy5jbGllbnRMb2dvID8gPG1ldGEgbmFtZT1cIm1pc3NrZXk6b2F1dGg6Y2xpZW50LWxvZ29cIiBjb250ZW50PXtwcm9wcy5jbGllbnRMb2dvfSAvPiA6IG51bGx9XG5cdFx0XHRcdDxtZXRhIG5hbWU9XCJtaXNza2V5Om9hdXRoOnNjb3BlXCIgY29udGVudD17cHJvcHMuc2NvcGUuam9pbignICcpfSAvPlxuXHRcdFx0PC8+XG5cdFx0KTtcblx0fVxuXG5cdHJldHVybiAoXG5cdFx0PExheW91dFxuXHRcdFx0ey4uLnByb3BzfVxuXHRcdFx0bWV0YVNsb3Q9e21ldGFCbG9jaygpfVxuXHRcdD5cblx0XHQ8L0xheW91dD5cblx0KTtcbn1cbiJdLCJuYW1lcyI6WyJMYXlvdXQiLCJPQXV0aFBhZ2UiLCJwcm9wcyIsIm1ldGFCbG9jayIsIm1ldGEiLCJuYW1lIiwiY29udGVudCIsInRyYW5zYWN0aW9uSWQiLCJjbGllbnROYW1lIiwiY2xpZW50TG9nbyIsInNjb3BlIiwiam9pbiIsIm1ldGFTbG90Il0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0M7QUFHRCxTQUFTQSxNQUFNLFFBQVEsWUFBNkI7QUFFcEQsT0FBTyxTQUFTQyxVQUFVQyxLQUt4QjtJQUVELDRFQUE0RTtJQUM1RSx3REFBd0Q7SUFDeEQsNENBQTRDO0lBQzVDLFNBQVNDO1FBQ1IscUJBQ0M7OzhCQUNDLEtBQUNDO29CQUFLQyxNQUFLO29CQUErQkMsU0FBU0osTUFBTUssYUFBYTs7OEJBQ3RFLEtBQUNIO29CQUFLQyxNQUFLO29CQUE0QkMsU0FBU0osTUFBTU0sVUFBVTs7Z0JBQy9ETixNQUFNTyxVQUFVLGlCQUFHLEtBQUNMO29CQUFLQyxNQUFLO29CQUE0QkMsU0FBU0osTUFBTU8sVUFBVTtxQkFBTzs4QkFDM0YsS0FBQ0w7b0JBQUtDLE1BQUs7b0JBQXNCQyxTQUFTSixNQUFNUSxLQUFLLENBQUNDLElBQUksQ0FBQzs7OztJQUc5RDtJQUVBLHFCQUNDLEtBQUNYO1FBQ0MsR0FBR0UsS0FBSztRQUNUVSxVQUFVVDs7QUFJYiJ9