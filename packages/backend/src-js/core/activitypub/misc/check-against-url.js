/*
 * SPDX-FileCopyrightText: dakkar and sharkey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export var FetchAllowSoftFailMask = /*#__PURE__*/ function(FetchAllowSoftFailMask) {
    // Allow no softfail flags
    FetchAllowSoftFailMask[FetchAllowSoftFailMask["Strict"] = 0] = "Strict";
    // The values in tuple (requestUrl, finalUrl, objectId) are not all identical
    //
    // This condition is common for user-initiated lookups but should not be allowed in federation loop
    //
    // Allow variations:
    //   good example: https://alice.example.com/@user -> https://alice.example.com/user/:userId
    //   problematic example: https://alice.example.com/redirect?url=https://bad.example.com/ -> https://bad.example.com/ -> https://alice.example.com/somethingElse
    FetchAllowSoftFailMask[FetchAllowSoftFailMask["NonCanonicalId"] = 1] = "NonCanonicalId";
    // Allow the final object to be at most one subdomain deeper than the request URL, similar to SPF relaxed alignment
    //
    // Currently no code path allows this flag to be set, but is kept in case of future use as some niche deployments do this, and we provide a pre-reviewed mechanism to opt-in.
    //
    // Allow variations:
    //   good example: https://example.com/@user -> https://activitypub.example.com/@user { id: 'https://activitypub.example.com/@user' }
    //   problematic example: https://example.com/@user -> https://untrusted.example.com/@user { id: 'https://untrusted.example.com/@user' }
    FetchAllowSoftFailMask[FetchAllowSoftFailMask["MisalignedOrigin"] = 2] = "MisalignedOrigin";
    // The requested URL has a different host than the returned object ID, although the final URL is still consistent with the object ID
    //
    // This condition is common for user-initiated lookups using an intermediate host but should not be allowed in federation loops
    //
    // Allow variations:
    //   good example: https://alice.example.com/@user@bob.example.com -> https://bob.example.com/@user { id: 'https://bob.example.com/@user' }
    //   problematic example: https://alice.example.com/definitelyAlice -> https://bob.example.com/@somebodyElse { id: 'https://bob.example.com/@somebodyElse' }
    FetchAllowSoftFailMask[FetchAllowSoftFailMask["CrossOrigin"] = 6] = "CrossOrigin";
    // Allow all softfail flags
    //
    // do not use this flag on released code
    FetchAllowSoftFailMask[FetchAllowSoftFailMask["Any"] = -1] = "Any";
    return FetchAllowSoftFailMask;
}({});
/**
 * Fuzz match on whether the candidate host has authority over the request host
 *
 * @param requestHost The host of the requested resources
 * @param candidateHost The host of final response
 * @returns Whether the candidate host has authority over the request host, or if a soft fail is required for a match
 */ function hostFuzzyMatch(requestHost, candidateHost) {
    const requestFqdn = requestHost.endsWith('.') ? requestHost : `${requestHost}.`;
    const candidateFqdn = candidateHost.endsWith('.') ? candidateHost : `${candidateHost}.`;
    if (requestFqdn === candidateFqdn) {
        return 0;
    }
    // allow only one case where candidateHost is a first-level subdomain of requestHost
    const requestDnsDepth = requestFqdn.split('.').length;
    const candidateDnsDepth = candidateFqdn.split('.').length;
    if (candidateDnsDepth - requestDnsDepth !== 1) {
        return 6;
    }
    if (`.${candidateHost}`.endsWith(`.${requestHost}`)) {
        return 2;
    }
    return 6;
}
// normalize host names by removing www. prefix
function normalizeSynonymousSubdomain(url) {
    const urlParsed = url instanceof URL ? url : new URL(url);
    const host = urlParsed.host;
    const normalizedHost = host.replace(/^www\./, '');
    return new URL(urlParsed.toString().replace(host, normalizedHost));
}
export function assertActivityMatchesUrl(requestUrl, activity, finalUrl, allowSoftfail) {
    // must have a unique identifier to verify authority
    if (!activity.id) {
        throw new Error('bad Activity: missing id field');
    }
    let softfail = 0;
    // if the flag is allowed, set the flag on return otherwise throw
    const requireSoftfail = (needed, message)=>{
        if ((allowSoftfail & needed) !== needed) {
            throw new Error(message);
        }
        softfail |= needed;
    };
    const requestUrlParsed = normalizeSynonymousSubdomain(requestUrl);
    const idParsed = normalizeSynonymousSubdomain(activity.id);
    const finalUrlParsed = normalizeSynonymousSubdomain(finalUrl);
    // mastodon sends activities with hash in the URL
    // currently it only happens with likes, deletes etc.
    // but object ID never has hash
    requestUrlParsed.hash = '';
    finalUrlParsed.hash = '';
    const requestUrlSecure = requestUrlParsed.protocol === 'https:';
    const finalUrlSecure = finalUrlParsed.protocol === 'https:';
    if (requestUrlSecure && !finalUrlSecure) {
        throw new Error(`bad Activity: id(${activity.id}) is not allowed to have http:// in the url`);
    }
    // Compare final URL to the ID
    if (finalUrlParsed.href !== idParsed.href) {
        requireSoftfail(1, `bad Activity: id(${activity.id}) does not match response url(${finalUrlParsed.toString()})`);
        // at lease host need to match exactly (ActivityPub requirement)
        if (idParsed.host !== finalUrlParsed.host) {
            throw new Error(`bad Activity: id(${activity.id}) does not match response host(${finalUrlParsed.host})`);
        }
    }
    // Compare request URL to the ID
    if (requestUrlParsed.href !== idParsed.href) {
        requireSoftfail(1, `bad Activity: id(${activity.id}) does not match request url(${requestUrlParsed.toString()})`);
        // if cross-origin lookup is allowed, we can accept some variation between the original request URL to the final object ID (but not between the final URL and the object ID)
        const hostResult = hostFuzzyMatch(requestUrlParsed.host, idParsed.host);
        requireSoftfail(hostResult, `bad Activity: id(${activity.id}) is valid but is not the same origin as request url(${requestUrlParsed.toString()})`);
    }
    return softfail;
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL3NyYy9jb3JlL2FjdGl2aXR5cHViL21pc2MvY2hlY2stYWdhaW5zdC11cmwudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLypcbiAqIFNQRFgtRmlsZUNvcHlyaWdodFRleHQ6IGRha2thciBhbmQgc2hhcmtleS1wcm9qZWN0XG4gKiBTUERYLUxpY2Vuc2UtSWRlbnRpZmllcjogQUdQTC0zLjAtb25seVxuICovXG5pbXBvcnQgdHlwZSB7IElPYmplY3QgfSBmcm9tICcuLi90eXBlLmpzJztcblxuZXhwb3J0IGVudW0gRmV0Y2hBbGxvd1NvZnRGYWlsTWFzayB7XG5cdC8vIEFsbG93IG5vIHNvZnRmYWlsIGZsYWdzXG5cdFN0cmljdCA9IDAsXG5cdC8vIFRoZSB2YWx1ZXMgaW4gdHVwbGUgKHJlcXVlc3RVcmwsIGZpbmFsVXJsLCBvYmplY3RJZCkgYXJlIG5vdCBhbGwgaWRlbnRpY2FsXG5cdC8vXG5cdC8vIFRoaXMgY29uZGl0aW9uIGlzIGNvbW1vbiBmb3IgdXNlci1pbml0aWF0ZWQgbG9va3VwcyBidXQgc2hvdWxkIG5vdCBiZSBhbGxvd2VkIGluIGZlZGVyYXRpb24gbG9vcFxuXHQvL1xuXHQvLyBBbGxvdyB2YXJpYXRpb25zOlxuXHQvLyAgIGdvb2QgZXhhbXBsZTogaHR0cHM6Ly9hbGljZS5leGFtcGxlLmNvbS9AdXNlciAtPiBodHRwczovL2FsaWNlLmV4YW1wbGUuY29tL3VzZXIvOnVzZXJJZFxuXHQvLyAgIHByb2JsZW1hdGljIGV4YW1wbGU6IGh0dHBzOi8vYWxpY2UuZXhhbXBsZS5jb20vcmVkaXJlY3Q/dXJsPWh0dHBzOi8vYmFkLmV4YW1wbGUuY29tLyAtPiBodHRwczovL2JhZC5leGFtcGxlLmNvbS8gLT4gaHR0cHM6Ly9hbGljZS5leGFtcGxlLmNvbS9zb21ldGhpbmdFbHNlXG5cdE5vbkNhbm9uaWNhbElkID0gMSA8PCAwLFxuXHQvLyBBbGxvdyB0aGUgZmluYWwgb2JqZWN0IHRvIGJlIGF0IG1vc3Qgb25lIHN1YmRvbWFpbiBkZWVwZXIgdGhhbiB0aGUgcmVxdWVzdCBVUkwsIHNpbWlsYXIgdG8gU1BGIHJlbGF4ZWQgYWxpZ25tZW50XG5cdC8vXG5cdC8vIEN1cnJlbnRseSBubyBjb2RlIHBhdGggYWxsb3dzIHRoaXMgZmxhZyB0byBiZSBzZXQsIGJ1dCBpcyBrZXB0IGluIGNhc2Ugb2YgZnV0dXJlIHVzZSBhcyBzb21lIG5pY2hlIGRlcGxveW1lbnRzIGRvIHRoaXMsIGFuZCB3ZSBwcm92aWRlIGEgcHJlLXJldmlld2VkIG1lY2hhbmlzbSB0byBvcHQtaW4uXG5cdC8vXG5cdC8vIEFsbG93IHZhcmlhdGlvbnM6XG5cdC8vICAgZ29vZCBleGFtcGxlOiBodHRwczovL2V4YW1wbGUuY29tL0B1c2VyIC0+IGh0dHBzOi8vYWN0aXZpdHlwdWIuZXhhbXBsZS5jb20vQHVzZXIgeyBpZDogJ2h0dHBzOi8vYWN0aXZpdHlwdWIuZXhhbXBsZS5jb20vQHVzZXInIH1cblx0Ly8gICBwcm9ibGVtYXRpYyBleGFtcGxlOiBodHRwczovL2V4YW1wbGUuY29tL0B1c2VyIC0+IGh0dHBzOi8vdW50cnVzdGVkLmV4YW1wbGUuY29tL0B1c2VyIHsgaWQ6ICdodHRwczovL3VudHJ1c3RlZC5leGFtcGxlLmNvbS9AdXNlcicgfVxuXHRNaXNhbGlnbmVkT3JpZ2luID0gMSA8PCAxLFxuXHQvLyBUaGUgcmVxdWVzdGVkIFVSTCBoYXMgYSBkaWZmZXJlbnQgaG9zdCB0aGFuIHRoZSByZXR1cm5lZCBvYmplY3QgSUQsIGFsdGhvdWdoIHRoZSBmaW5hbCBVUkwgaXMgc3RpbGwgY29uc2lzdGVudCB3aXRoIHRoZSBvYmplY3QgSURcblx0Ly9cblx0Ly8gVGhpcyBjb25kaXRpb24gaXMgY29tbW9uIGZvciB1c2VyLWluaXRpYXRlZCBsb29rdXBzIHVzaW5nIGFuIGludGVybWVkaWF0ZSBob3N0IGJ1dCBzaG91bGQgbm90IGJlIGFsbG93ZWQgaW4gZmVkZXJhdGlvbiBsb29wc1xuXHQvL1xuXHQvLyBBbGxvdyB2YXJpYXRpb25zOlxuXHQvLyAgIGdvb2QgZXhhbXBsZTogaHR0cHM6Ly9hbGljZS5leGFtcGxlLmNvbS9AdXNlckBib2IuZXhhbXBsZS5jb20gLT4gaHR0cHM6Ly9ib2IuZXhhbXBsZS5jb20vQHVzZXIgeyBpZDogJ2h0dHBzOi8vYm9iLmV4YW1wbGUuY29tL0B1c2VyJyB9XG5cdC8vICAgcHJvYmxlbWF0aWMgZXhhbXBsZTogaHR0cHM6Ly9hbGljZS5leGFtcGxlLmNvbS9kZWZpbml0ZWx5QWxpY2UgLT4gaHR0cHM6Ly9ib2IuZXhhbXBsZS5jb20vQHNvbWVib2R5RWxzZSB7IGlkOiAnaHR0cHM6Ly9ib2IuZXhhbXBsZS5jb20vQHNvbWVib2R5RWxzZScgfVxuXHRDcm9zc09yaWdpbiA9IDEgPDwgMiB8IE1pc2FsaWduZWRPcmlnaW4sXG5cdC8vIEFsbG93IGFsbCBzb2Z0ZmFpbCBmbGFnc1xuXHQvL1xuXHQvLyBkbyBub3QgdXNlIHRoaXMgZmxhZyBvbiByZWxlYXNlZCBjb2RlXG5cdEFueSA9IH4wLFxufVxuXG4vKipcbiAqIEZ1enogbWF0Y2ggb24gd2hldGhlciB0aGUgY2FuZGlkYXRlIGhvc3QgaGFzIGF1dGhvcml0eSBvdmVyIHRoZSByZXF1ZXN0IGhvc3RcbiAqXG4gKiBAcGFyYW0gcmVxdWVzdEhvc3QgVGhlIGhvc3Qgb2YgdGhlIHJlcXVlc3RlZCByZXNvdXJjZXNcbiAqIEBwYXJhbSBjYW5kaWRhdGVIb3N0IFRoZSBob3N0IG9mIGZpbmFsIHJlc3BvbnNlXG4gKiBAcmV0dXJucyBXaGV0aGVyIHRoZSBjYW5kaWRhdGUgaG9zdCBoYXMgYXV0aG9yaXR5IG92ZXIgdGhlIHJlcXVlc3QgaG9zdCwgb3IgaWYgYSBzb2Z0IGZhaWwgaXMgcmVxdWlyZWQgZm9yIGEgbWF0Y2hcbiAqL1xuZnVuY3Rpb24gaG9zdEZ1enp5TWF0Y2gocmVxdWVzdEhvc3Q6IHN0cmluZywgY2FuZGlkYXRlSG9zdDogc3RyaW5nKTogRmV0Y2hBbGxvd1NvZnRGYWlsTWFzayB7XG5cdGNvbnN0IHJlcXVlc3RGcWRuID0gcmVxdWVzdEhvc3QuZW5kc1dpdGgoJy4nKSA/IHJlcXVlc3RIb3N0IDogYCR7cmVxdWVzdEhvc3R9LmA7XG5cdGNvbnN0IGNhbmRpZGF0ZUZxZG4gPSBjYW5kaWRhdGVIb3N0LmVuZHNXaXRoKCcuJykgPyBjYW5kaWRhdGVIb3N0IDogYCR7Y2FuZGlkYXRlSG9zdH0uYDtcblxuXHRpZiAocmVxdWVzdEZxZG4gPT09IGNhbmRpZGF0ZUZxZG4pIHtcblx0XHRyZXR1cm4gRmV0Y2hBbGxvd1NvZnRGYWlsTWFzay5TdHJpY3Q7XG5cdH1cblxuXHQvLyBhbGxvdyBvbmx5IG9uZSBjYXNlIHdoZXJlIGNhbmRpZGF0ZUhvc3QgaXMgYSBmaXJzdC1sZXZlbCBzdWJkb21haW4gb2YgcmVxdWVzdEhvc3Rcblx0Y29uc3QgcmVxdWVzdERuc0RlcHRoID0gcmVxdWVzdEZxZG4uc3BsaXQoJy4nKS5sZW5ndGg7XG5cdGNvbnN0IGNhbmRpZGF0ZURuc0RlcHRoID0gY2FuZGlkYXRlRnFkbi5zcGxpdCgnLicpLmxlbmd0aDtcblxuXHRpZiAoKGNhbmRpZGF0ZURuc0RlcHRoIC0gcmVxdWVzdERuc0RlcHRoKSAhPT0gMSkge1xuXHRcdHJldHVybiBGZXRjaEFsbG93U29mdEZhaWxNYXNrLkNyb3NzT3JpZ2luO1xuXHR9XG5cblx0aWYgKGAuJHtjYW5kaWRhdGVIb3N0fWAuZW5kc1dpdGgoYC4ke3JlcXVlc3RIb3N0fWApKSB7XG5cdFx0cmV0dXJuIEZldGNoQWxsb3dTb2Z0RmFpbE1hc2suTWlzYWxpZ25lZE9yaWdpbjtcblx0fVxuXG5cdHJldHVybiBGZXRjaEFsbG93U29mdEZhaWxNYXNrLkNyb3NzT3JpZ2luO1xufVxuXG4vLyBub3JtYWxpemUgaG9zdCBuYW1lcyBieSByZW1vdmluZyB3d3cuIHByZWZpeFxuZnVuY3Rpb24gbm9ybWFsaXplU3lub255bW91c1N1YmRvbWFpbih1cmw6IFVSTCB8IHN0cmluZyk6IFVSTCB7XG5cdGNvbnN0IHVybFBhcnNlZCA9IHVybCBpbnN0YW5jZW9mIFVSTCA/IHVybCA6IG5ldyBVUkwodXJsKTtcblx0Y29uc3QgaG9zdCA9IHVybFBhcnNlZC5ob3N0O1xuXHRjb25zdCBub3JtYWxpemVkSG9zdCA9IGhvc3QucmVwbGFjZSgvXnd3d1xcLi8sICcnKTtcblx0cmV0dXJuIG5ldyBVUkwodXJsUGFyc2VkLnRvU3RyaW5nKCkucmVwbGFjZShob3N0LCBub3JtYWxpemVkSG9zdCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXNzZXJ0QWN0aXZpdHlNYXRjaGVzVXJsKHJlcXVlc3RVcmw6IHN0cmluZyB8IFVSTCwgYWN0aXZpdHk6IElPYmplY3QsIGZpbmFsVXJsOiBzdHJpbmcgfCBVUkwsIGFsbG93U29mdGZhaWw6IEZldGNoQWxsb3dTb2Z0RmFpbE1hc2spOiBGZXRjaEFsbG93U29mdEZhaWxNYXNrIHtcblx0Ly8gbXVzdCBoYXZlIGEgdW5pcXVlIGlkZW50aWZpZXIgdG8gdmVyaWZ5IGF1dGhvcml0eVxuXHRpZiAoIWFjdGl2aXR5LmlkKSB7XG5cdFx0dGhyb3cgbmV3IEVycm9yKCdiYWQgQWN0aXZpdHk6IG1pc3NpbmcgaWQgZmllbGQnKTtcblx0fVxuXG5cdGxldCBzb2Z0ZmFpbCA9IDA7XG5cblx0Ly8gaWYgdGhlIGZsYWcgaXMgYWxsb3dlZCwgc2V0IHRoZSBmbGFnIG9uIHJldHVybiBvdGhlcndpc2UgdGhyb3dcblx0Y29uc3QgcmVxdWlyZVNvZnRmYWlsID0gKG5lZWRlZDogRmV0Y2hBbGxvd1NvZnRGYWlsTWFzaywgbWVzc2FnZTogc3RyaW5nKSA9PiB7XG5cdFx0aWYgKChhbGxvd1NvZnRmYWlsICYgbmVlZGVkKSAhPT0gbmVlZGVkKSB7XG5cdFx0XHR0aHJvdyBuZXcgRXJyb3IobWVzc2FnZSk7XG5cdFx0fVxuXG5cdFx0c29mdGZhaWwgfD0gbmVlZGVkO1xuXHR9O1xuXG5cdGNvbnN0IHJlcXVlc3RVcmxQYXJzZWQgPSBub3JtYWxpemVTeW5vbnltb3VzU3ViZG9tYWluKHJlcXVlc3RVcmwpO1xuXHRjb25zdCBpZFBhcnNlZCA9IG5vcm1hbGl6ZVN5bm9ueW1vdXNTdWJkb21haW4oYWN0aXZpdHkuaWQpO1xuXG5cdGNvbnN0IGZpbmFsVXJsUGFyc2VkID0gbm9ybWFsaXplU3lub255bW91c1N1YmRvbWFpbihmaW5hbFVybCk7XG5cblx0Ly8gbWFzdG9kb24gc2VuZHMgYWN0aXZpdGllcyB3aXRoIGhhc2ggaW4gdGhlIFVSTFxuXHQvLyBjdXJyZW50bHkgaXQgb25seSBoYXBwZW5zIHdpdGggbGlrZXMsIGRlbGV0ZXMgZXRjLlxuXHQvLyBidXQgb2JqZWN0IElEIG5ldmVyIGhhcyBoYXNoXG5cdHJlcXVlc3RVcmxQYXJzZWQuaGFzaCA9ICcnO1xuXHRmaW5hbFVybFBhcnNlZC5oYXNoID0gJyc7XG5cblx0Y29uc3QgcmVxdWVzdFVybFNlY3VyZSA9IHJlcXVlc3RVcmxQYXJzZWQucHJvdG9jb2wgPT09ICdodHRwczonO1xuXHRjb25zdCBmaW5hbFVybFNlY3VyZSA9IGZpbmFsVXJsUGFyc2VkLnByb3RvY29sID09PSAnaHR0cHM6Jztcblx0aWYgKHJlcXVlc3RVcmxTZWN1cmUgJiYgIWZpbmFsVXJsU2VjdXJlKSB7XG5cdFx0dGhyb3cgbmV3IEVycm9yKGBiYWQgQWN0aXZpdHk6IGlkKCR7YWN0aXZpdHkuaWR9KSBpcyBub3QgYWxsb3dlZCB0byBoYXZlIGh0dHA6Ly8gaW4gdGhlIHVybGApO1xuXHR9XG5cblx0Ly8gQ29tcGFyZSBmaW5hbCBVUkwgdG8gdGhlIElEXG5cdGlmIChmaW5hbFVybFBhcnNlZC5ocmVmICE9PSBpZFBhcnNlZC5ocmVmKSB7XG5cdFx0cmVxdWlyZVNvZnRmYWlsKEZldGNoQWxsb3dTb2Z0RmFpbE1hc2suTm9uQ2Fub25pY2FsSWQsIGBiYWQgQWN0aXZpdHk6IGlkKCR7YWN0aXZpdHkuaWR9KSBkb2VzIG5vdCBtYXRjaCByZXNwb25zZSB1cmwoJHtmaW5hbFVybFBhcnNlZC50b1N0cmluZygpfSlgKTtcblxuXHRcdC8vIGF0IGxlYXNlIGhvc3QgbmVlZCB0byBtYXRjaCBleGFjdGx5IChBY3Rpdml0eVB1YiByZXF1aXJlbWVudClcblx0XHRpZiAoaWRQYXJzZWQuaG9zdCAhPT0gZmluYWxVcmxQYXJzZWQuaG9zdCkge1xuXHRcdFx0dGhyb3cgbmV3IEVycm9yKGBiYWQgQWN0aXZpdHk6IGlkKCR7YWN0aXZpdHkuaWR9KSBkb2VzIG5vdCBtYXRjaCByZXNwb25zZSBob3N0KCR7ZmluYWxVcmxQYXJzZWQuaG9zdH0pYCk7XG5cdFx0fVxuXHR9XG5cblx0Ly8gQ29tcGFyZSByZXF1ZXN0IFVSTCB0byB0aGUgSURcblx0aWYgKHJlcXVlc3RVcmxQYXJzZWQuaHJlZiAhPT0gaWRQYXJzZWQuaHJlZikge1xuXHRcdHJlcXVpcmVTb2Z0ZmFpbChGZXRjaEFsbG93U29mdEZhaWxNYXNrLk5vbkNhbm9uaWNhbElkLCBgYmFkIEFjdGl2aXR5OiBpZCgke2FjdGl2aXR5LmlkfSkgZG9lcyBub3QgbWF0Y2ggcmVxdWVzdCB1cmwoJHtyZXF1ZXN0VXJsUGFyc2VkLnRvU3RyaW5nKCl9KWApO1xuXG5cdFx0Ly8gaWYgY3Jvc3Mtb3JpZ2luIGxvb2t1cCBpcyBhbGxvd2VkLCB3ZSBjYW4gYWNjZXB0IHNvbWUgdmFyaWF0aW9uIGJldHdlZW4gdGhlIG9yaWdpbmFsIHJlcXVlc3QgVVJMIHRvIHRoZSBmaW5hbCBvYmplY3QgSUQgKGJ1dCBub3QgYmV0d2VlbiB0aGUgZmluYWwgVVJMIGFuZCB0aGUgb2JqZWN0IElEKVxuXHRcdGNvbnN0IGhvc3RSZXN1bHQgPSBob3N0RnV6enlNYXRjaChyZXF1ZXN0VXJsUGFyc2VkLmhvc3QsIGlkUGFyc2VkLmhvc3QpO1xuXG5cdFx0cmVxdWlyZVNvZnRmYWlsKGhvc3RSZXN1bHQsIGBiYWQgQWN0aXZpdHk6IGlkKCR7YWN0aXZpdHkuaWR9KSBpcyB2YWxpZCBidXQgaXMgbm90IHRoZSBzYW1lIG9yaWdpbiBhcyByZXF1ZXN0IHVybCgke3JlcXVlc3RVcmxQYXJzZWQudG9TdHJpbmcoKX0pYCk7XG5cdH1cblxuXHRyZXR1cm4gc29mdGZhaWw7XG59XG4iXSwibmFtZXMiOlsiRmV0Y2hBbGxvd1NvZnRGYWlsTWFzayIsImhvc3RGdXp6eU1hdGNoIiwicmVxdWVzdEhvc3QiLCJjYW5kaWRhdGVIb3N0IiwicmVxdWVzdEZxZG4iLCJlbmRzV2l0aCIsImNhbmRpZGF0ZUZxZG4iLCJyZXF1ZXN0RG5zRGVwdGgiLCJzcGxpdCIsImxlbmd0aCIsImNhbmRpZGF0ZURuc0RlcHRoIiwibm9ybWFsaXplU3lub255bW91c1N1YmRvbWFpbiIsInVybCIsInVybFBhcnNlZCIsIlVSTCIsImhvc3QiLCJub3JtYWxpemVkSG9zdCIsInJlcGxhY2UiLCJ0b1N0cmluZyIsImFzc2VydEFjdGl2aXR5TWF0Y2hlc1VybCIsInJlcXVlc3RVcmwiLCJhY3Rpdml0eSIsImZpbmFsVXJsIiwiYWxsb3dTb2Z0ZmFpbCIsImlkIiwiRXJyb3IiLCJzb2Z0ZmFpbCIsInJlcXVpcmVTb2Z0ZmFpbCIsIm5lZWRlZCIsIm1lc3NhZ2UiLCJyZXF1ZXN0VXJsUGFyc2VkIiwiaWRQYXJzZWQiLCJmaW5hbFVybFBhcnNlZCIsImhhc2giLCJyZXF1ZXN0VXJsU2VjdXJlIiwicHJvdG9jb2wiLCJmaW5hbFVybFNlY3VyZSIsImhyZWYiLCJob3N0UmVzdWx0Il0sIm1hcHBpbmdzIjoiQUFBQTs7O0NBR0MsR0FHRCxPQUFPLElBQUEsQUFBS0EsZ0RBQUFBO0lBQ1gsMEJBQTBCOztJQUUxQiw2RUFBNkU7SUFDN0UsRUFBRTtJQUNGLG1HQUFtRztJQUNuRyxFQUFFO0lBQ0Ysb0JBQW9CO0lBQ3BCLDRGQUE0RjtJQUM1RixnS0FBZ0s7O0lBRWhLLG1IQUFtSDtJQUNuSCxFQUFFO0lBQ0YsNktBQTZLO0lBQzdLLEVBQUU7SUFDRixvQkFBb0I7SUFDcEIscUlBQXFJO0lBQ3JJLHdJQUF3STs7SUFFeEksb0lBQW9JO0lBQ3BJLEVBQUU7SUFDRiwrSEFBK0g7SUFDL0gsRUFBRTtJQUNGLG9CQUFvQjtJQUNwQiwySUFBMkk7SUFDM0ksNEpBQTRKOztJQUU1SiwyQkFBMkI7SUFDM0IsRUFBRTtJQUNGLHdDQUF3Qzs7V0E3QjdCQTtNQStCWDtBQUVEOzs7Ozs7Q0FNQyxHQUNELFNBQVNDLGVBQWVDLFdBQW1CLEVBQUVDLGFBQXFCO0lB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