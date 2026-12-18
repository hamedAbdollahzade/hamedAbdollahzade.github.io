import {signature} from "./signature";
import * as T from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";

// Right-hand subset of https://github.com/kevintngo/handcraft (MIT).
export async function mount(signal: AbortSignal, showSignature: boolean) {
    const start = document.querySelector<HTMLElement>(".cover-button");
    const contact = document.querySelector<HTMLElement>(".studio-card");
    if (!start || !contact || signal.aborted) return;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2", {alpha:true, antialias:true});
    if (!context) return;
    const model = await new GLTFLoader().loadAsync("/assets/handcraft/studio.glb");
    if (signal.aborted) return;
    const renderer = new T.WebGLRenderer({canvas, context, alpha:true});
    const camera = new T.OrthographicCamera(-.39,.39,.39,-.39,.01,3);
    camera.position.z = 1;
    const scene = new T.Scene();
    const hand = model.scene;
    const meshes: T.Mesh[] = [];
    const tip = hand.getObjectByName("index_03_r")!;
    const thumb = hand.getObjectByName("thumb_03_r")!;
    const surface = new T.MeshStandardMaterial({color:0x393844, metalness:.35, roughness:.39});
    hand.traverse(node => {
        if (node instanceof T.Mesh) {
            meshes.push(node);
            node.material = surface;
            node.frustumCulled = false;
        }
    });
    const key = new T.DirectionalLight(0xffeeee,4);
    key.position.set(-1,3,2);
    const rim = new T.DirectionalLight(0xff3908,15);
    rim.position.set(1,-2,.25);
    const pen = new T.Mesh(new T.CylinderGeometry(.003,.004,.17,16),new T.MeshStandardMaterial({color:0xff480c}));
    pen.rotation.z = .47;
    pen.position.set(-.0385,.076,0);
    scene.add(hand,key,rim,pen,new T.AmbientLight(0xffffff,.8));
    const mixer = new T.AnimationMixer(hand);
    const actions = new Map(model.animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
    let current: T.AnimationAction | undefined;
    function pose(name:string, progress:number) {
        const action = actions.get(name+"_r")!;
        if (action !== current) {
            current?.stop();
            current = action.play();
            action.paused = true;
        }
        action.time = action.getClip().duration * progress;
        mixer.update(0);
    }

    const mark = document.createElement("div");
    mark.className = "studio-mark";
    const writing = signature(mark);
    const finish = writing.duration + 800;
    canvas.className = "studio-hand";
    for (const element of [mark,canvas]) element.setAttribute("aria-hidden","true");
    document.body.append(mark,canvas);
    const began = performance.now();
    let intro = showSignature && scrollY < 10 && !location.hash;
    mark.hidden = !intro;
    window.addEventListener("keydown", () => { intro=false; wake(); }, {signal});
    let pointer = 0, tapped = -Infinity, changed = -Infinity, frame = 0;
    let last: Element | null = null;
    let swipeDirection = -1;
    let previous = "";
    const wake = () => { if (!frame) frame = requestAnimationFrame(draw); };
    window.addEventListener("pointermove", e=>{
        pointer = e.clientX / innerWidth - .5;
        wake();
    },{signal});
    window.addEventListener("pointerdown", event=>{
        intro=false;
        if (start.contains(event.target as Node)) tapped=performance.now();
        wake();
    },{signal});
    window.addEventListener("scroll", ()=>{intro=false;wake();},{signal,passive:true});
    window.addEventListener("resize",wake,{signal});
    window.addEventListener("focusin",wake,{signal});
    const observer = new MutationObserver(wake);
    const showcase = document.querySelector(".project-showcase");
    if (showcase) observer.observe(showcase,{attributes:true,subtree:true,attributeFilter:["data-current","class"]});
    const size = () => renderer.setSize(innerWidth<700 ? 360 : 900,innerWidth<700 ? 360 : 900,false);
    size();
    window.addEventListener("resize",size,{signal});
    function draw(now:number) {
        frame=0;
        const age = Math.max(0, now-began);
        if(age>=finish) intro=false;
        mark.hidden=!intro;
        canvas.classList.toggle("writing", intro);
        pen.visible=intro;
        canvas.style.transform="";
        const card = document.querySelector('.project-showcase-stage [data-current="true"]');
        if(last!==card) {
            if(last && card) {
                swipeDirection = Math.sign(Number((last as HTMLElement).style.getPropertyValue("--card-offset"))) || -1;
                changed=now;
            }
            last=card;
        }
        const active = [start!,card,contact!].find(el=>{
            const rect=el?.getBoundingClientRect();
            return rect && rect.bottom>0 && rect.top<innerHeight &&
                (el!==start || scrollY<280) && (el!==card || (rect.top+rect.height*.62 < innerHeight && rect.bottom>120));
        });
        canvas.hidden=!active && !intro;
        if(canvas.hidden) {previous="";return;}
        const rect=(active||start!).getBoundingClientRect();
        let x=rect.left+6, y=rect.top+rect.height*.62;
        let name="Card", progress=.52, opacity=1;
        if(intro) {
            const point = writing.trace(age);
            const lift = T.MathUtils.clamp((age-writing.duration)/420,0,1);
            x=point.x + 95*lift;
            y=point.y + 35*lift;
            name="Stylus";
            progress=.43+.11*age/finish;
            canvas.style.transform="translate(-50%, -50%) scaleX(-1)";
            opacity=1-lift;
            mark.style.opacity=String(Math.min(1,(finish-age)/340));
            wake();
        } else if(active===start) {
            const hover=start!.matches(":hover,:focus-visible");
            const rtl = document.documentElement.dir === "rtl";
            canvas.style.transform = "translate(-50%, -50%) scaleX(" + (rtl ? -1 : 1) + ")";
            if (rtl) x=rect.right-6;
            name=now-tapped<480 ? "Tap":"Point";
            if(name==="Tap"){progress=Math.max(0,now-tapped)/480;wake();}
            x+=hover ? 0 : (rtl ? 35 : -35)+pointer*40;
            y+=hover ? 0 : 22;
            opacity=T.MathUtils.clamp(1-scrollY/300,0,1);
        } else if(active===card) {
            if(now-changed<720){
                name="Swipe";
                progress=(now-changed)/720;
                x+=swipeDirection*Math.sin(progress*Math.PI)*65;
                wake();
            } else if(!card!.matches(":hover,:focus-within")) x-=35;
        } else y=rect.bottom-28;
        if (!intro && active === card) {
            const edge = showcase!.getBoundingClientRect().bottom;
            canvas.style.clipPath = `inset(0 0 max(0px, calc(50% - ${edge-y}px)) 0)`;
        } else canvas.style.clipPath="";
        canvas.style.left=x+"px";
        canvas.style.top=y+"px";
        canvas.style.opacity=String(opacity);
        const state=[name,progress,pointer,innerWidth].join();
        if(state===previous)return;
        previous=state;
        pose(name,progress);
        hand.position.set(0,0,0);
        hand.rotation.set(-.55,pointer*.4,.47+pointer*.24,"ZYX");
        const anchor=tip.localToWorld(new T.Vector3(.019,0,0));
        if(name==="Card" || intro) anchor.lerp(thumb.localToWorld(new T.Vector3(.016,0,0)),.5);
        hand.position.copy(anchor).negate();
        if(intro) hand.position.addScaledVector(pen.position,1.14);
        renderer.render(scene,camera);
    }
    wake();
    signal.addEventListener("abort",()=>{
        cancelAnimationFrame(frame);
        observer.disconnect();
        mark.remove();
        canvas.remove();
        mixer.stopAllAction();
        meshes.forEach(mesh=>mesh.geometry.dispose());
        surface.dispose();
        pen.geometry.dispose();
        pen.material.dispose();
        renderer.dispose();
    },{once:true});
}
