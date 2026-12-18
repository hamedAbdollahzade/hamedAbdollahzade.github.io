// Each path is one pen stroke. Travel between strokes happens with the nib lifted.
const strokes = [
    "M12 43 L26 90 L42 46 L58 90 L72 43",
    "M86 66 H129 C129 34 85 34 85 66 C85 91 109 98 126 83",
    "M148 16 V89 V66 C148 35 193 35 193 66 C193 97 148 97 148 66",
    "M212 44 V89",
    "M212 21 v.1",
    "M233 44 V89 V64 C233 37 274 34 274 62 V89",
    "M316 43 C284 43 284 90 316 90 C348 90 348 43 316 43",
    "M360 87 v.1"
];

export function signature(mark: HTMLElement) {
    mark.innerHTML = `<svg viewBox="0 0 376 110" fill="none" stroke="currentColor"
        stroke-width="13" stroke-linecap="round" stroke-linejoin="round">
        ${strokes.map(d => `<path d="${d}"/>`).join("")}</svg>`;
    const svg = mark.querySelector("svg")!;
    let duration = 0;
    const tracks = Array.from(svg.querySelectorAll("path"), path => {
        const length = path.getTotalLength();
        const start = duration;
        const end = start + Math.max(90, length * 2.45);
        duration = end + 95;
        path.style.strokeDasharray = String(length);
        return {path, length, start, end};
    });
    function trace(time: number) {
        const box = svg.getBoundingClientRect();
        const scale = box.width / 376;
        let x = 0, y = 0;
        for (const [index, track] of tracks.entries()) {
            const {path, length, start, end} = track;
            const fraction = Math.max(0, Math.min(1, (time-start)/(end-start)));
            path.style.visibility = fraction ? "visible" : "hidden";
            path.style.strokeDashoffset = String(length*(1-fraction));
            if (time < start) continue;
            const point = path.getPointAtLength(length*fraction);
            const next = tracks[index+1]?.path.getPointAtLength(0);
            const lift = Math.min(1, Math.max(0, (time-end)/95));
            x = point.x + ((next?.x ?? point.x)-point.x)*lift;
            y = point.y + ((next?.y ?? point.y)-point.y)*lift - 10*Math.sin(Math.PI*lift);
        }
        return {x: box.left+x*scale, y: box.top+y*scale};
    }
    return {duration, trace};
}
