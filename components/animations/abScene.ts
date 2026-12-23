export type AbMotion = {
    x: number;
    y: number;
    paused: boolean;
    pointerAt?: number;
};

// Both the intro and the button beams start at the moving pupils.
export function eyePositions(robot: HTMLElement) {
    return Array.from(robot.querySelectorAll(".ab-builder-eye i"), pupil => {
        const r=pupil.getBoundingClientRect();
        return {x:r.left+r.width/2,y:r.top+r.height/2};
    });
}
