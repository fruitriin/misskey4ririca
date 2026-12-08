/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */ // TODO: redis使えるようにする
export class CollapsedQueue {
    timeout;
    collapse;
    perform;
    jobs = new Map();
    constructor(timeout, collapse, perform){
        this.timeout = timeout;
        this.collapse = collapse;
        this.perform = perform;
    }
    enqueue(key, value) {
        if (this.jobs.has(key)) {
            const old = this.jobs.get(key);
            const merged = this.collapse(old.value, value);
            this.jobs.set(key, {
                ...old,
                value: merged
            });
        } else {
            const timer = setTimeout(()=>{
                const job = this.jobs.get(key);
                this.jobs.delete(key);
                this.perform(key, job.value);
            }, this.timeout);
            this.jobs.set(key, {
                value,
                timer
            });
        }
    }
    async performAllNow() {
        const entries = [
            ...this.jobs.entries()
        ];
        this.jobs.clear();
        for (const [_key, job] of entries){
            clearTimeout(job.timer);
        }
        await Promise.allSettled(entries.map(([key, job])=>this.perform(key, job.value)));
    }
}

//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIi4uLy4uL3NyYy9taXNjL2NvbGxhcHNlZC1xdWV1ZS50cyJdLCJzb3VyY2VzQ29udGVudCI6WyIvKlxuICogU1BEWC1GaWxlQ29weXJpZ2h0VGV4dDogc3l1aWxvIGFuZCBtaXNza2V5LXByb2plY3RcbiAqIFNQRFgtTGljZW5zZS1JZGVudGlmaWVyOiBBR1BMLTMuMC1vbmx5XG4gKi9cblxudHlwZSBKb2I8Vj4gPSB7XG5cdHZhbHVlOiBWO1xuXHR0aW1lcjogTm9kZUpTLlRpbWVvdXQ7XG59O1xuXG4vLyBUT0RPOiByZWRpc+S9v+OBiOOCi+OCiOOBhuOBq+OBmeOCi1xuZXhwb3J0IGNsYXNzIENvbGxhcHNlZFF1ZXVlPEssIFY+IHtcblx0cHJpdmF0ZSBqb2JzOiBNYXA8SywgSm9iPFY+PiA9IG5ldyBNYXAoKTtcblxuXHRjb25zdHJ1Y3Rvcihcblx0XHRwcml2YXRlIHRpbWVvdXQ6IG51bWJlcixcblx0XHRwcml2YXRlIGNvbGxhcHNlOiAob2xkVmFsdWU6IFYsIG5ld1ZhbHVlOiBWKSA9PiBWLFxuXHRcdHByaXZhdGUgcGVyZm9ybTogKGtleTogSywgdmFsdWU6IFYpID0+IFByb21pc2U8dm9pZD4sXG5cdCkge31cblxuXHRlbnF1ZXVlKGtleTogSywgdmFsdWU6IFYpIHtcblx0XHRpZiAodGhpcy5qb2JzLmhhcyhrZXkpKSB7XG5cdFx0XHRjb25zdCBvbGQgPSB0aGlzLmpvYnMuZ2V0KGtleSkhO1xuXHRcdFx0Y29uc3QgbWVyZ2VkID0gdGhpcy5jb2xsYXBzZShvbGQudmFsdWUsIHZhbHVlKTtcblx0XHRcdHRoaXMuam9icy5zZXQoa2V5LCB7IC4uLm9sZCwgdmFsdWU6IG1lcmdlZCB9KTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcblx0XHRcdFx0Y29uc3Qgam9iID0gdGhpcy5qb2JzLmdldChrZXkpITtcblx0XHRcdFx0dGhpcy5qb2JzLmRlbGV0ZShrZXkpO1xuXHRcdFx0XHR0aGlzLnBlcmZvcm0oa2V5LCBqb2IudmFsdWUpO1xuXHRcdFx0fSwgdGhpcy50aW1lb3V0KTtcblx0XHRcdHRoaXMuam9icy5zZXQoa2V5LCB7IHZhbHVlLCB0aW1lciB9KTtcblx0XHR9XG5cdH1cblxuXHRhc3luYyBwZXJmb3JtQWxsTm93KCkge1xuXHRcdGNvbnN0IGVudHJpZXMgPSBbLi4udGhpcy5qb2JzLmVudHJpZXMoKV07XG5cdFx0dGhpcy5qb2JzLmNsZWFyKCk7XG5cdFx0Zm9yIChjb25zdCBbX2tleSwgam9iXSBvZiBlbnRyaWVzKSB7XG5cdFx0XHRjbGVhclRpbWVvdXQoam9iLnRpbWVyKTtcblx0XHR9XG5cdFx0YXdhaXQgUHJvbWlzZS5hbGxTZXR0bGVkKGVudHJpZXMubWFwKChba2V5LCBqb2JdKSA9PiB0aGlzLnBlcmZvcm0oa2V5LCBqb2IudmFsdWUpKSk7XG5cdH1cbn1cbiJdLCJuYW1lcyI6WyJDb2xsYXBzZWRRdWV1ZSIsImpvYnMiLCJNYXAiLCJ0aW1lb3V0IiwiY29sbGFwc2UiLCJwZXJmb3JtIiwiZW5xdWV1ZSIsImtleSIsInZhbHVlIiwiaGFzIiwib2xkIiwiZ2V0IiwibWVyZ2VkIiwic2V0IiwidGltZXIiLCJzZXRUaW1lb3V0Iiwiam9iIiwiZGVsZXRlIiwicGVyZm9ybUFsbE5vdyIsImVudHJpZXMiLCJjbGVhciIsIl9rZXkiLCJjbGVhclRpbWVvdXQiLCJQcm9taXNlIiwiYWxsU2V0dGxlZCIsIm1hcCJdLCJtYXBwaW5ncyI6IkFBQUE7OztDQUdDLEdBT0Qsc0JBQXNCO0FBQ3RCLE9BQU8sTUFBTUE7Ozs7SUFDSkMsT0FBdUIsSUFBSUMsTUFBTTtJQUV6QyxZQUNDLEFBQVFDLE9BQWUsRUFDdkIsQUFBUUMsUUFBeUMsRUFDakQsQUFBUUMsT0FBNEMsQ0FDbkQ7YUFIT0YsVUFBQUE7YUFDQUMsV0FBQUE7YUFDQUMsVUFBQUE7SUFDTjtJQUVIQyxRQUFRQyxHQUFNLEVBQUVDLEtBQVEsRUFBRTtRQUN6QixJQUFJLElBQUksQ0FBQ1AsSUFBSSxDQUFDUSxHQUFHLENBQUNGLE1BQU07WUFDdkIsTUFBTUcsTUFBTSxJQUFJLENBQUNULElBQUksQ0FBQ1UsR0FBRyxDQUFDSjtZQUMxQixNQUFNSyxTQUFTLElBQUksQ0FBQ1IsUUFBUSxDQUFDTSxJQUFJRixLQUFLLEVBQUVBO1lBQ3hDLElBQUksQ0FBQ1AsSUFBSSxDQUFDWSxHQUFHLENBQUNOLEtBQUs7Z0JBQUUsR0FBR0csR0FBRztnQkFBRUYsT0FBT0k7WUFBTztRQUM1QyxPQUFPO1lBQ04sTUFBTUUsUUFBUUMsV0FBVztnQkFDeEIsTUFBTUMsTUFBTSxJQUFJLENBQUNmLElBQUksQ0FBQ1UsR0FBRyxDQUFDSjtnQkFDMUIsSUFBSSxDQUFDTixJQUFJLENBQUNnQixNQUFNLENBQUNWO2dCQUNqQixJQUFJLENBQUNGLE9BQU8sQ0FBQ0UsS0FBS1MsSUFBSVIsS0FBSztZQUM1QixHQUFHLElBQUksQ0FBQ0wsT0FBTztZQUNmLElBQUksQ0FBQ0YsSUFBSSxDQUFDWSxHQUFHLENBQUNOLEtBQUs7Z0JBQUVDO2dCQUFPTTtZQUFNO1FBQ25DO0lBQ0Q7SUFFQSxNQUFNSSxnQkFBZ0I7UUFDckIsTUFBTUMsVUFBVTtlQUFJLElBQUksQ0FBQ2xCLElBQUksQ0FBQ2tCLE9BQU87U0FBRztRQUN4QyxJQUFJLENBQUNsQixJQUFJLENBQUNtQixLQUFLO1FBQ2YsS0FBSyxNQUFNLENBQUNDLE1BQU1MLElBQUksSUFBSUcsUUFBUztZQUNsQ0csYUFBYU4sSUFBSUYsS0FBSztRQUN2QjtRQUNBLE1BQU1TLFFBQVFDLFVBQVUsQ0FBQ0wsUUFBUU0sR0FBRyxDQUFDLENBQUMsQ0FBQ2xCLEtBQUtTLElBQUksR0FBSyxJQUFJLENBQUNYLE9BQU8sQ0FBQ0UsS0FBS1MsSUFBSVIsS0FBSztJQUNqRjtBQUNEIn0=