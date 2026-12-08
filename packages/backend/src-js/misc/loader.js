/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ export class DebounceLoader {
    loadFn;
    resolverMap = new Map();
    promiseMap = new Map();
    resolvedPromise = Promise.resolve();
    constructor(loadFn){
        this.loadFn = loadFn;
    }
    load(key) {
        const promise = this.promiseMap.get(key);
        if (typeof promise !== 'undefined') {
            return promise;
        }
        const isFirst = this.promiseMap.size === 0;
        const newPromise = new Promise((resolve, reject)=>{
            this.resolverMap.set(key, {
                resolve,
                reject
            });
        });
        this.promiseMap.set(key, newPromise);
        if (isFirst) {
            this.enqueueDebouncedLoadJob();
        }
        return newPromise;
    }
    runDebouncedLoad() {
        const resolvers = [
            ...this.resolverMap
        ];
        this.resolverMap.clear();
        this.promiseMap.clear();
        for (const [key, { resolve, reject }] of resolvers){
            this.loadFn(key).then(resolve, reject);
        }
    }
    enqueueDebouncedLoadJob() {
        this.resolvedPromise.then(()=>{
            process.nextTick(()=>{
                this.runDebouncedLoad();
            });
        });
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2xvYWRlci50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxuZXhwb3J0IHR5cGUgRmV0Y2hGdW5jdGlvbjxLLCBWPiA9IChrZXk6IEspID0+IFByb21pc2U8Vj47XG5cbnR5cGUgUmVzb2x2ZVJlamVjdDxWPiA9IFBhcmFtZXRlcnM8Q29uc3RydWN0b3JQYXJhbWV0ZXJzPHR5cGVvZiBQcm9taXNlPFY+PlswXT47XG5cbnR5cGUgUmVzb2x2ZXJQYWlyPFY+ID0ge1xuXHRyZXNvbHZlOiBSZXNvbHZlUmVqZWN0PFY+WzBdO1xuXHRyZWplY3Q6IFJlc29sdmVSZWplY3Q8Vj5bMV07XG59O1xuXG5leHBvcnQgY2xhc3MgRGVib3VuY2VMb2FkZXI8SywgVj4ge1xuXHRwcml2YXRlIHJlc29sdmVyTWFwID0gbmV3IE1hcDxLLCBSZXNvbHZlclBhaXI8Vj4+KCk7XG5cdHByaXZhdGUgcHJvbWlzZU1hcCA9IG5ldyBNYXA8SywgUHJvbWlzZTxWPj4oKTtcblx0cHJpdmF0ZSByZXNvbHZlZFByb21pc2UgPSBQcm9taXNlLnJlc29sdmUoKTtcblx0Y29uc3RydWN0b3IocHJpdmF0ZSBsb2FkRm46IEZldGNoRnVuY3Rpb248SywgVj4pIHt9XG5cblx0cHVibGljIGxvYWQoa2V5OiBLKTogUHJvbWlzZTxWPiB7XG5cdFx0Y29uc3QgcHJvbWlzZSA9IHRoaXMucHJvbWlzZU1hcC5nZXQoa2V5KTtcblx0XHRpZiAodHlwZW9mIHByb21pc2UgIT09ICd1bmRlZmluZWQnKSB7XG5cdFx0XHRyZXR1cm4gcHJvbWlzZTtcblx0XHR9XG5cblx0XHRjb25zdCBpc0ZpcnN0ID0gdGhpcy5wcm9taXNlTWFwLnNpemUgPT09IDA7XG5cdFx0Y29uc3QgbmV3UHJvbWlzZSA9IG5ldyBQcm9taXNlPFY+KChyZXNvbHZlLCByZWplY3QpID0+IHtcblx0XHRcdHRoaXMucmVzb2x2ZXJNYXAuc2V0KGtleSwgeyByZXNvbHZlLCByZWplY3QgfSk7XG5cdFx0fSk7XG5cdFx0dGhpcy5wcm9taXNlTWFwLnNldChrZXksIG5ld1Byb21pc2UpO1xuXG5cdFx0aWYgKGlzRmlyc3QpIHtcblx0XHRcdHRoaXMuZW5xdWV1ZURlYm91bmNlZExvYWRKb2IoKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gbmV3UHJvbWlzZTtcblx0fVxuXG5cdHByaXZhdGUgcnVuRGVib3VuY2VkTG9hZCgpOiB2b2lkIHtcblx0XHRjb25zdCByZXNvbHZlcnMgPSBbLi4udGhpcy5yZXNvbHZlck1hcF07XG5cdFx0dGhpcy5yZXNvbHZlck1hcC5jbGVhcigpO1xuXHRcdHRoaXMucHJvbWlzZU1hcC5jbGVhcigpO1xuXG5cdFx0Zm9yIChjb25zdCBba2V5LCB7IHJlc29sdmUsIHJlamVjdCB9XSBvZiByZXNvbHZlcnMpIHtcblx0XHRcdHRoaXMubG9hZEZuKGtleSkudGhlbihyZXNvbHZlLCByZWplY3QpO1xuXHRcdH1cblx0fVxuXG5cdHByaXZhdGUgZW5xdWV1ZURlYm91bmNlZExvYWRKb2IoKTogdm9pZCB7XG5cdFx0dGhpcy5yZXNvbHZlZFByb21pc2UudGhlbigoKSA9PiB7XG5cdFx0XHRwcm9jZXNzLm5leHRUaWNrKCgpID0+IHtcblx0XHRcdFx0dGhpcy5ydW5EZWJvdW5jZWRMb2FkKCk7XG5cdFx0XHR9KTtcblx0XHR9KTtcblx0fVxufVxuIl0sIm5hbWVzIjpbIkRlYm91bmNlTG9hZGVyIiwicmVzb2x2ZXJNYXAiLCJNYXAiLCJwcm9taXNlTWFwIiwicmVzb2x2ZWRQcm9taXNlIiwiUHJvbWlzZSIsInJlc29sdmUiLCJsb2FkRm4iLCJsb2FkIiwia2V5IiwicHJvbWlzZSIsImdldCIsImlzRmlyc3QiLCJzaXplIiwibmV3UHJvbWlzZSIsInJlamVjdCIsInNldCIsImVucXVldWVEZWJvdW5jZWRMb2FkSm9iIiwicnVuRGVib3VuY2VkTG9hZCIsInJlc29sdmVycyIsImNsZWFyIiwidGhlbiIsInByb2Nlc3MiLCJuZXh0VGljayJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBV0QsT0FBTyxNQUFNQTs7SUFDSkMsY0FBYyxJQUFJQyxNQUEwQjtJQUM1Q0MsYUFBYSxJQUFJRCxNQUFxQjtJQUN0Q0Usa0JBQWtCQyxRQUFRQyxPQUFPLEdBQUc7SUFDNUMsWUFBWSxBQUFRQyxNQUEyQixDQUFFO2FBQTdCQSxTQUFBQTtJQUE4QjtJQUUzQ0MsS0FBS0MsR0FBTSxFQUFjO1FBQy9CLE1BQU1DLFVBQVUsSUFBSSxDQUFDUCxVQUFVLENBQUNRLEdBQUcsQ0FBQ0Y7UUFDcEMsSUFBSSxPQUFPQyxZQUFZLGFBQWE7WUFDbkMsT0FBT0E7UUFDUjtRQUVBLE1BQU1FLFVBQVUsSUFBSSxDQUFDVCxVQUFVLENBQUNVLElBQUksS0FBSztRQUN6QyxNQUFNQyxhQUFhLElBQUlULFFBQVcsQ0FBQ0MsU0FBU1M7WUFDM0MsSUFBSSxDQUFDZCxXQUFXLENBQUNlLEdBQUcsQ0FBQ1AsS0FBSztnQkFBRUg7Z0JBQVNTO1lBQU87UUFDN0M7UUFDQSxJQUFJLENBQUNaLFVBQVUsQ0FBQ2EsR0FBRyxDQUFDUCxLQUFLSztRQUV6QixJQUFJRixTQUFTO1lBQ1osSUFBSSxDQUFDSyx1QkFBdUI7UUFDN0I7UUFFQSxPQUFPSDtJQUNSO0lBRVFJLG1CQUF5QjtRQUNoQyxNQUFNQyxZQUFZO2VBQUksSUFBSSxDQUFDbEIsV0FBVztTQUFDO1FBQ3ZDLElBQUksQ0FBQ0EsV0FBVyxDQUFDbUIsS0FBSztRQUN0QixJQUFJLENBQUNqQixVQUFVLENBQUNpQixLQUFLO1FBRXJCLEtBQUssTUFBTSxDQUFDWCxLQUFLLEVBQUVILE9BQU8sRUFBRVMsTUFBTSxFQUFFLENBQUMsSUFBSUksVUFBVztZQUNuRCxJQUFJLENBQUNaLE1BQU0sQ0FBQ0UsS0FBS1ksSUFBSSxDQUFDZixTQUFTUztRQUNoQztJQUNEO0lBRVFFLDBCQUFnQztRQUN2QyxJQUFJLENBQUNiLGVBQWUsQ0FBQ2lCLElBQUksQ0FBQztZQUN6QkMsUUFBUUMsUUFBUSxDQUFDO2dCQUNoQixJQUFJLENBQUNMLGdCQUFnQjtZQUN0QjtRQUNEO0lBQ0Q7QUFDRCJ9