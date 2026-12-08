import {
    AmbientLight, BoxGeometry, CanvasTexture, DirectionalLight, Group, Mesh,
    MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer,
} from "three";
import type {Locale} from "@/lib/locale";
import type {StudioSelection} from "@/data/projectStudio";
import {paintStudioScreen} from "./studioScreen";

export type StudioView = {selection: StudioSelection; device: "desktop" | "mobile"; yaw: number; locale: Locale};

export function mountProjectStudio(host: HTMLElement, initial: StudioView) {
    const renderer = new WebGLRenderer({alpha: true, antialias: true, powerPreference: "low-power"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    const canvas = renderer.domElement;
    const scene = new Scene();
    const camera = new OrthographicCamera(-4, 4, 2.5, -2.5, .1, 24);
    camera.position.z = 9;
    const stage = new Group();
    const desktop = new Group();
    const phone = new Group();
    stage.add(desktop, phone);
    scene.add(stage, new AmbientLight(0xffe6ce, 2.1));
    const light = new DirectionalLight(0xffc48e, 3.2);
    light.position.set(-3, 5, 6);
    scene.add(light);

    const dark = new MeshStandardMaterial({color: 0x392722, metalness: .48, roughness: .3});
    const edge = new MeshStandardMaterial({color: 0xc98b64, metalness: .57, roughness: .32});
    const geometries: (BoxGeometry | PlaneGeometry)[] = [];
    function box(parent: Group, width: number, height: number, depth: number, y: number, z: number, metal = false) {
        const geometry = new BoxGeometry(width, height, depth);
        geometries.push(geometry);
        const mesh = new Mesh(geometry, metal ? edge : dark);
        mesh.position.set(0, y, z);
        parent.add(mesh);
    }

    function display(parent: Group, width: number, height: number, mobile: boolean) {
        const screen = document.createElement("canvas");
        screen.width = mobile ? 360 : 768;
        screen.height = mobile ? 640 : 480;
        const texture = new CanvasTexture(screen);
        texture.colorSpace = SRGBColorSpace;
        const material = new MeshBasicMaterial({map: texture});
        const geometry = new PlaneGeometry(width, height);
        geometries.push(geometry);
        const mesh = new Mesh(geometry, material);
        mesh.position.z = .13;
        parent.add(mesh);
        return {screen, texture, material};
    }

    box(desktop, 4.12, 2.67, .22, 0, -.02, true);
    box(desktop, 4.00, 2.57, .22, 0, .01);
    box(desktop, .55, .4, .26, -1.49, -.09);
    box(desktop, 1.58, .11, .7, -1.72, .03, true);
    box(phone, 1.49, 2.66, .22, 0, -.02, true);
    box(phone, 1.42, 2.58, .22, 0, .01);
    const wide = display(desktop, 3.78, 2.36, false);
    const narrow = display(phone, 1.27, 2.26, true);

    const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
    let previous: StudioView | undefined;
    let animation: Animation | undefined;
    let frame = 0;
    let lost = false;

    function redraw() {
        if (lost || frame) return;
        frame = requestAnimationFrame(() => {
            frame = 0;
            if (!lost) renderer.render(scene, camera);
        });
    }

    function resize() {
        const {clientWidth: width, clientHeight: height} = host;
        if (!width || !height || lost) return;
        const aspect = width / height;
        const halfHeight = Math.max(2.15, 3.7 / aspect);
        camera.left = -halfHeight * aspect;
        camera.right = halfHeight * aspect;
        camera.top = halfHeight;
        camera.bottom = -halfHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
        redraw();
    }

    function update(view: StudioView) {
        const {device, yaw, selection, locale} = view;
        const contentChanged = selection !== previous?.selection || locale !== previous?.locale;
        if (contentChanged) {
            paintStudioScreen(wide.screen, selection, locale, false);
            paintStudioScreen(narrow.screen, selection, locale, true);
            wide.texture.needsUpdate = narrow.texture.needsUpdate = true;
        }

        const mobile = device === "mobile";
        desktop.position.set(mobile ? -1.54 : -.74, mobile ? .18 : .12, mobile ? -.8 : 0);
        desktop.scale.setScalar(mobile ? .69 : 1);
        phone.position.set(mobile ? .97 : 1.98, mobile ? .03 : -.34, mobile ? .7 : .55);
        phone.scale.setScalar(mobile ? 1.28 : .84);
        phone.rotation.y = mobile ? -.03 : -.13;
        stage.rotation.set(-.05, yaw * Math.PI / 180, 0);

        const previewChanged = !previous || previous.selection.project !== selection.project || previous.selection.motion !== selection.motion || previous.device !== device;
        if (previewChanged) {
            animation?.cancel();
            if (!motionPreference.matches && selection.motion !== "still") {
                const from = selection.motion === "slide" ? {opacity: .45, translate: "0 12px"} : {opacity: .16};
                animation = canvas.animate([from, {opacity: 1, translate: "none"}], {duration: 390, easing: "ease-out"});
            }
        }
        previous = view;
        redraw();
    }

    function loseContext(event: Event) {
        event.preventDefault();
        lost = true;
        delete host.dataset.ready;
    }

    function restoreContext() {
        lost = false;
        resize();
        host.dataset.ready = "true";
    }

    function reduceMotion() {
        if (motionPreference.matches) animation?.cancel();
    }

    host.append(canvas);
    resize();
    update(initial);
    host.dataset.ready = "true";
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    canvas.addEventListener("webglcontextlost", loseContext);
    canvas.addEventListener("webglcontextrestored", restoreContext);
    motionPreference.addEventListener("change", reduceMotion);

    return {
        update,
        dispose() {
            cancelAnimationFrame(frame);
            animation?.cancel();
            observer.disconnect();
            canvas.removeEventListener("webglcontextlost", loseContext);
            canvas.removeEventListener("webglcontextrestored", restoreContext);
            motionPreference.removeEventListener("change", reduceMotion);
            geometries.forEach(geometry => geometry.dispose());
            for (const {texture, material} of [wide, narrow]) { texture.dispose(); material.dispose(); }
            dark.dispose();
            edge.dispose();
            renderer.dispose();
            renderer.forceContextLoss();
            canvas.remove();
            delete host.dataset.ready;
        },
    };
}
