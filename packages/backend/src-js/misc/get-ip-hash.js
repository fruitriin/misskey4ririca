/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ import IPCIDR from "ip-cidr";
export function getIpHash(ip) {
    try {
        // because a single person may control many IPv6 addresses,
        // only a /64 subnet prefix of any IP will be taken into account.
        // (this means for IPv4 the entire address is used)
        const prefix = IPCIDR.createAddress(ip).mask(64);
        return 'ip-' + BigInt('0b' + prefix).toString(36);
    } catch (_) {
        const prefix = IPCIDR.createAddress(ip.replace(/:[0-9]+$/, '')).mask(64);
        return 'ip-' + BigInt('0b' + prefix).toString(36);
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2dldC1pcC1oYXNoLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8qXG4gKiBTUERYLUZpbGVDb3B5cmlnaHRUZXh0OiBzeXVpbG8gYW5kIG1pc3NrZXktcHJvamVjdFxuICogU1BEWC1MaWNlbnNlLUlkZW50aWZpZXI6IEFHUEwtMy4wLW9ubHlcbiAqL1xuXG5pbXBvcnQgSVBDSURSIGZyb20gJ2lwLWNpZHInO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0SXBIYXNoKGlwOiBzdHJpbmcpOiBzdHJpbmcge1xuXHR0cnkge1xuXHRcdC8vIGJlY2F1c2UgYSBzaW5nbGUgcGVyc29uIG1heSBjb250cm9sIG1hbnkgSVB2NiBhZGRyZXNzZXMsXG5cdFx0Ly8gb25seSBhIC82NCBzdWJuZXQgcHJlZml4IG9mIGFueSBJUCB3aWxsIGJlIHRha2VuIGludG8gYWNjb3VudC5cblx0XHQvLyAodGhpcyBtZWFucyBmb3IgSVB2NCB0aGUgZW50aXJlIGFkZHJlc3MgaXMgdXNlZClcblx0XHRjb25zdCBwcmVmaXggPSBJUENJRFIuY3JlYXRlQWRkcmVzcyhpcCkubWFzayg2NCk7XG5cdFx0cmV0dXJuICdpcC0nICsgQmlnSW50KCcwYicgKyBwcmVmaXgpLnRvU3RyaW5nKDM2KTtcblx0fSBjYXRjaCAoXykge1xuXHRcdGNvbnN0IHByZWZpeCA9IElQQ0lEUi5jcmVhdGVBZGRyZXNzKGlwLnJlcGxhY2UoLzpbMC05XSskLywgJycpKS5tYXNrKDY0KTtcblx0XHRyZXR1cm4gJ2lwLScgKyBCaWdJbnQoJzBiJyArIHByZWZpeCkudG9TdHJpbmcoMzYpO1xuXHR9XG59XG4iXSwibmFtZXMiOlsiSVBDSURSIiwiZ2V0SXBIYXNoIiwiaXAiLCJwcmVmaXgiLCJjcmVhdGVBZGRyZXNzIiwibWFzayIsIkJpZ0ludCIsInRvU3RyaW5nIiwiXyIsInJlcGxhY2UiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELE9BQU9BLFlBQVksVUFBVTtBQUU3QixPQUFPLFNBQVNDLFVBQVVDLEVBQVU7SUFDbkMsSUFBSTtRQUNILDJEQUEyRDtRQUMzRCxpRUFBaUU7UUFDakUsbURBQW1EO1FBQ25ELE1BQU1DLFNBQVNILE9BQU9JLGFBQWEsQ0FBQ0YsSUFBSUcsSUFBSSxDQUFDO1FBQzdDLE9BQU8sUUFBUUMsT0FBTyxPQUFPSCxRQUFRSSxRQUFRLENBQUM7SUFDL0MsRUFBRSxPQUFPQyxHQUFHO1FBQ1gsTUFBTUwsU0FBU0gsT0FBT0ksYUFBYSxDQUFDRixHQUFHTyxPQUFPLENBQUMsWUFBWSxLQUFLSixJQUFJLENBQUM7UUFDckUsT0FBTyxRQUFRQyxPQUFPLE9BQU9ILFFBQVFJLFFBQVEsQ0FBQztJQUMvQztBQUNEIn0=