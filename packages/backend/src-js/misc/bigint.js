/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ function parseBigIntChunked(str, base, chunkSize, powerOfChunkSize) {
    const chunks = [];
    while(str.length > 0){
        chunks.unshift(str.slice(-chunkSize));
        str = str.slice(0, -chunkSize);
    }
    let result = 0n;
    for (const chunk of chunks){
        result *= powerOfChunkSize;
        const int = parseInt(chunk, base);
        if (Number.isNaN(int)) {
            throw new Error('Invalid base36 string');
        }
        result += BigInt(int);
    }
    return result;
}
export function parseBigInt36(str) {
    // log_36(Number.MAX_SAFE_INTEGER) => 10.251599391715352
    // so we process 10 chars at once
    return parseBigIntChunked(str, 36, 10, 36n ** 10n);
}
export function parseBigInt16(str) {
    // log_16(Number.MAX_SAFE_INTEGER) => 13.25
    // so we process 13 chars at once
    return parseBigIntChunked(str, 16, 13, 16n ** 13n);
}
export function parseBigInt32(str) {
    // log_32(Number.MAX_SAFE_INTEGER) => 10.6
    // so we process 10 chars at once
    return parseBigIntChunked(str, 32, 10, 32n ** 10n);
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2JpZ2ludC50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZnVuY3Rpb24gcGFyc2VCaWdJbnRDaHVua2VkKHN0cjogc3RyaW5nLCBiYXNlOiBudW1iZXIsIGNodW5rU2l6ZTogbnVtYmVyLCBwb3dlck9mQ2h1bmtTaXplOiBiaWdpbnQpOiBiaWdpbnQge1xuXHRjb25zdCBjaHVua3MgPSBbXTtcblx0d2hpbGUgKHN0ci5sZW5ndGggPiAwKSB7XG5cdFx0Y2h1bmtzLnVuc2hpZnQoc3RyLnNsaWNlKC1jaHVua1NpemUpKTtcblx0XHRzdHIgPSBzdHIuc2xpY2UoMCwgLWNodW5rU2l6ZSk7XG5cdH1cblx0bGV0IHJlc3VsdCA9IDBuO1xuXHRmb3IgKGNvbnN0IGNodW5rIG9mIGNodW5rcykge1xuXHRcdHJlc3VsdCAqPSBwb3dlck9mQ2h1bmtTaXplO1xuXHRcdGNvbnN0IGludCA9IHBhcnNlSW50KGNodW5rLCBiYXNlKTtcblx0XHRpZiAoTnVtYmVyLmlzTmFOKGludCkpIHtcblx0XHRcdHRocm93IG5ldyBFcnJvcignSW52YWxpZCBiYXNlMzYgc3RyaW5nJyk7XG5cdFx0fVxuXHRcdHJlc3VsdCArPSBCaWdJbnQoaW50KTtcblx0fVxuXHRyZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VCaWdJbnQzNihzdHI6IHN0cmluZyk6IGJpZ2ludCB7XG5cdC8vIGxvZ18zNihOdW1iZXIuTUFYX1NBRkVfSU5URUdFUikgPT4gMTAuMjUxNTk5MzkxNzE1MzUyXG5cdC8vIHNvIHdlIHByb2Nlc3MgMTAgY2hhcnMgYXQgb25jZVxuXHRyZXR1cm4gcGFyc2VCaWdJbnRDaHVua2VkKHN0ciwgMzYsIDEwLCAzNm4gKiogMTBuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBhcnNlQmlnSW50MTYoc3RyOiBzdHJpbmcpOiBiaWdpbnQge1xuXHQvLyBsb2dfMTYoTnVtYmVyLk1BWF9TQUZFX0lOVEVHRVIpID0+IDEzLjI1XG5cdC8vIHNvIHdlIHByb2Nlc3MgMTMgY2hhcnMgYXQgb25jZVxuXHRyZXR1cm4gcGFyc2VCaWdJbnRDaHVua2VkKHN0ciwgMTYsIDEzLCAxNm4gKiogMTNuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBhcnNlQmlnSW50MzIoc3RyOiBzdHJpbmcpOiBiaWdpbnQge1xuXHQvLyBsb2dfMzIoTnVtYmVyLk1BWF9TQUZFX0lOVEVHRVIpID0+IDEwLjZcblx0Ly8gc28gd2UgcHJvY2VzcyAxMCBjaGFycyBhdCBvbmNlXG5cdHJldHVybiBwYXJzZUJpZ0ludENodW5rZWQoc3RyLCAzMiwgMTAsIDMybiAqKiAxMG4pO1xufVxuIl0sIm5hbWVzIjpbInBhcnNlQmlnSW50Q2h1bmtlZCIsInN0ciIsImJhc2UiLCJjaHVua1NpemUiLCJwb3dlck9mQ2h1bmtTaXplIiwiY2h1bmtzIiwibGVuZ3RoIiwidW5zaGlmdCIsInNsaWNlIiwicmVzdWx0IiwiY2h1bmsiLCJpbnQiLCJwYXJzZUludCIsIk51bWJlciIsImlzTmFOIiwiRXJyb3IiLCJCaWdJbnQiLCJwYXJzZUJpZ0ludDM2IiwicGFyc2VCaWdJbnQxNiIsInBhcnNlQmlnSW50MzIiXSwibWFwcGluZ3MiOiJBQUFBOzs7Q0FHQyxHQUVELFNBQVNBLG1CQUFtQkMsR0FBVyxFQUFFQyxJQUFZLEVBQUVDLFNBQWlCLEVBQUVDLGdCQUF3QjtJQUNqRyxNQUFNQyxTQUFTLEVBQUU7SUFDakIsTUFBT0osSUFBSUssTUFBTSxHQUFHLEVBQUc7UUFDdEJELE9BQU9FLE9BQU8sQ0FBQ04sSUFBSU8sS0FBSyxDQUFDLENBQUNMO1FBQzFCRixNQUFNQSxJQUFJTyxLQUFLLENBQUMsR0FBRyxDQUFDTDtJQUNyQjtJQUNBLElBQUlNLFNBQVMsRUFBRTtJQUNmLEtBQUssTUFBTUMsU0FBU0wsT0FBUTtRQUMzQkksVUFBVUw7UUFDVixNQUFNTyxNQUFNQyxTQUFTRixPQUFPUjtRQUM1QixJQUFJVyxPQUFPQyxLQUFLLENBQUNILE1BQU07WUFDdEIsTUFBTSxJQUFJSSxNQUFNO1FBQ2pCO1FBQ0FOLFVBQVVPLE9BQU9MO0lBQ2xCO0lBQ0EsT0FBT0Y7QUFDUjtBQUVBLE9BQU8sU0FBU1EsY0FBY2hCLEdBQVc7SUFDeEMsd0RBQXdEO0lBQ3hELGlDQUFpQztJQUNqQyxPQUFPRCxtQkFBbUJDLEtBQUssSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHO0FBQ2xEO0FBRUEsT0FBTyxTQUFTaUIsY0FBY2pCLEdBQVc7SUFDeEMsMkNBQTJDO0lBQzNDLGlDQUFpQztJQUNqQyxPQUFPRCxtQkFBbUJDLEtBQUssSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHO0FBQ2xEO0FBRUEsT0FBTyxTQUFTa0IsY0FBY2xCLEdBQVc7SUFDeEMsMENBQTBDO0lBQzFDLGlDQUFpQztJQUNqQyxPQUFPRCxtQkFBbUJDLEtBQUssSUFBSSxJQUFJLEdBQUcsSUFBSSxHQUFHO0FBQ2xEIn0=