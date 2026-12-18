// Glyph coordinates are relative to the baseline. Each entry is one pen stroke.
const bowl = "c0 -29 40 -29 40 0s-40 29 -40 0";
const a = "m40 -42v42 -21" + "c0 -29 -40 -29 -40 0s40 29 40 0";
const d = "m40 -68v68 -21c0 -29 -40 -29 -40 0s40 29 40 0";
const e = "m0 -21h39c0 -29 -39 -29 -39 0 0 22 22 27 37 15";
const strokes = [
    // Hamed
    "M154 18v68", "M154 52h46v-34 68",
    "M219 86"+a,
    "M278 86v-42 17c0 -23 32 -23 32 0v25 -25c0 -23 32 -23 32 0v25",
    "M360 86"+e, "M415 86"+d,
    // Abdollahzade
    "M13 186l26 -67 26 67", "M24 161h30",
    "M82 186v-68 68 -21"+bowl,
    "M139 186"+d, "M196 165"+bowl,
    "M254 118v68", "M275 118v68",
    "M293 186"+a,
    "M352 118v68 -23c0 -26 39 -26 39 0v23",
    "M409 144h35l-35 42h35",
    "M459 186"+a, "M516 186"+d, "M573 186"+e,
    "M632 184v.1"
];

export function signature(mark: HTMLElement) {
    mark.innerHTML = `<svg viewBox="0 0 650 206" fill="none" stroke="currentColor"
        stroke-width="10" stroke-linecap="round" stroke-linejoin="round">
        ${strokes.map(d => `<path d="${d}"/>`).join("")}</svg>`;
    const svg = mark.querySelector("svg")!;
    let duration = 0;
    const tracks = Array.from(svg.querySelectorAll("path"), (path, index) => {
        const length = path.getTotalLength();
        const start = duration;
        const end = start + Math.max(55, length * .98);
        const travel = index === 5 ? 220 : 43;
        duration = end + travel;
        path.style.strokeDasharray = String(length);
        return {path, length, start, end, travel};
    });
    function trace(time: number) {
        const box = svg.getBoundingClientRect();
        const scale = box.width / 650;
        let x = 0, y = 0;
        for (const [index, track] of tracks.entries()) {
            const {path, length, start, end, travel} = track;
            const fraction = Math.max(0, Math.min(1, (time-start)/(end-start)));
            path.style.visibility = fraction ? "visible" : "hidden";
            path.style.strokeDashoffset = String(length*(1-fraction));
            if (time < start) continue;
            const point = path.getPointAtLength(length*fraction);
            const next = tracks[index+1]?.path.getPointAtLength(0);
            const lift = Math.min(1, Math.max(0, (time-end)/travel));
            x = point.x + ((next?.x ?? point.x)-point.x)*lift;
            y = point.y + ((next?.y ?? point.y)-point.y)*lift - 10*Math.sin(Math.PI*lift);
        }
        return {x: box.left+x*scale, y: box.top+y*scale};
    }
    return {duration, trace};
}
