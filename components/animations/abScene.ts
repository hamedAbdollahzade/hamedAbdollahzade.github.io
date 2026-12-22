import { AdditiveBlending, CanvasTexture, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, RingGeometry, Scene, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, WebGLRenderer } from "three";

// A layered 3D stage with an original masked-AB render. The character is a textured plane,
// not a skeletal/rigged humanoid; a sculpted depth surface, perspective camera, local deformation and glow layers preserve the approved artwork.
export type AbMotion = { x: number; y: number; engaged: boolean; paused: boolean; scroll?: number; focus?: number; impactAt?: number; tracking?: boolean };
export async function mountAbScene(host: HTMLElement, motion: () => AbMotion, image: string) {
    const texture = await new TextureLoader().loadAsync(image);
    texture.colorSpace = SRGBColorSpace;
    let renderer: WebGLRenderer;
    try { renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); }
    catch (error) { texture.dispose(); throw error; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    const scene = new Scene();
    const camera = new PerspectiveCamera(38,1,.05,30);
    let cameraDistance=4;camera.position.z=cameraDistance;
    const actor = new Group(); scene.add(actor);
    const planeGeometry = new PlaneGeometry(3, 2, 72, 48);
    // Deform just the head and palm regions of the textured surface. Small weighted
    // offsets make the mask and hand react independently without claiming a full rig.
    const vertices=planeGeometry.attributes.position;
    const rest=new Float32Array(vertices.array);
    const weight=(x:number,y:number,cx:number,cy:number,rx:number,ry:number)=>{
        const v=Math.max(0,1-((x-cx)/rx)**2-((y-cy)/ry)**2);return v*v;
    };
    function posePoint(x:number,y:number,h:number,w:number){
        const head=weight(x,y,-.04,.46,.57,.72),hand=weight(x,y,.9,.03,.53,.73);
        return [x+head*h*(y+.17)+hand*w*(y+.5),y-head*h*(x+.04)-hand*w*(x-.95)];
    }
    const weights=new Float32Array(vertices.count*2);
    const depth=(x:number,y:number)=>weight(x,y,-.04,.45,.67,.67)*.24+weight(x,y,.9,.03,.54,.73)*.19+weight(x,y,-.06,-.55,1.15,.62)*.075;
    for(let i=0;i<vertices.count;i++){const x=rest[i*3],y=rest[i*3+1];weights[i*2]=weight(x,y,-.04,.46,.57,.72);weights[i*2+1]=weight(x,y,.9,.03,.53,.73);rest[i*3+2]=depth(x,y);}
    function articulate(h:number,w:number,impact:number){
        for(let i=0;i<vertices.count;i++){
            const x=rest[i*3],y=rest[i*3+1],head=weights[i*2],hand=weights[i*2+1];
            vertices.setXYZ(i,x+head*h*(y+.17)+hand*w*(y+.5),y-head*h*(x+.04)-hand*w*(x-.95),rest[i*3+2]+hand*impact*.42);
        }vertices.needsUpdate=true;
    }
    const blinkUniform={value:1};
    const planeMaterial = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
    planeMaterial.onBeforeCompile=shader=>{
        shader.uniforms.abBlink=blinkUniform;
        shader.fragmentShader="uniform float abBlink;\n"+shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
        #ifdef USE_MAP
        vec2 leftEye=(vMapUv-vec2(.428,.684))/vec2(.040,.027);
        vec2 rightEye=(vMapUv-vec2(.545,.684))/vec2(.040,.027);
        float eye=max(1.0-smoothstep(.35,1.0,length(leftEye)),1.0-smoothstep(.35,1.0,length(rightEye)));
        float cyan=smoothstep(.04,.24,min(diffuseColor.g,diffuseColor.b)-diffuseColor.r);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.015,.022),eye*cyan*(1.0-abBlink));
        #endif`);
    };
    actor.add(new Mesh(planeGeometry, planeMaterial));
    const glowCanvas = document.createElement("canvas"); glowCanvas.width = glowCanvas.height = 128;
    const ctx = glowCanvas.getContext("2d")!;
    const gradient = ctx.createRadialGradient(64,64,2,64,64,64);
    gradient.addColorStop(0,"rgba(82,255,255,1)");gradient.addColorStop(.24,"rgba(0,218,239,.5)");gradient.addColorStop(1,"rgba(0,195,220,0)");
    ctx.fillStyle = gradient;ctx.fillRect(0,0,128,128);
    const glowTexture = new CanvasTexture(glowCanvas);
    const glows = [[-.225,.368,.12],[.14,.368,.12],[.9,-.08,.14]].map(([x,y,z])=>{
        const mat = new SpriteMaterial({map: glowTexture,color:0x75eeff,transparent:true,opacity:.2,blending:AdditiveBlending,depthTest:false,depthWrite:false});
        const sprite = new Sprite(mat); sprite.position.set(x,y,z); sprite.scale.set(.24,.24,1); actor.add(sprite);return sprite;
    });
    const haloGeometry = new RingGeometry(.093,.099,64);
    const haloMaterial = new MeshBasicMaterial({color:0x64efff,transparent:true,opacity:.13,depthTest:false,depthWrite:false,blending:AdditiveBlending});
    const halo = new Mesh(haloGeometry, haloMaterial);halo.position.set(.9,-.08,.15);actor.add(halo);
    const dotsGeometry = new BufferGeometry();
    const positions = Array.from({length: 72},(_,i)=>[
        (Math.sin(i*12.9898) * 43758.5453 % 1) * 1.65,
        (Math.cos(i*78.233) * 43758.5453 % 1) * 1.1,
        -.6 + (i%7)*.035,
    ]).flat();
    dotsGeometry.setAttribute("position",new Float32BufferAttribute(positions,3));
    const dotsMaterial = new PointsMaterial({color:0x72efff,size:.011,transparent:true,opacity:.2,depthWrite:false});
    const dots=new Points(dotsGeometry,dotsMaterial);scene.add(dots);
    host.append(renderer.domElement);
    let frame=0,visible=true,lost=false,disposed=false,lastDraw=0;
    function resize(){
        const w=host.clientWidth,h=host.clientHeight;if(!w||!h||lost||disposed)return;
        const aspect=w/h;const halfHeight=Math.max(1,1.5/aspect);camera.aspect=aspect;cameraDistance=halfHeight/Math.tan(19*Math.PI/180)+.16;camera.position.set(0,0,cameraDistance);camera.lookAt(0,0,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.render(scene,camera);
        host.dataset.ready="true";
    }
    function draw(time:number){
        frame=0;if(!visible||lost||disposed||document.hidden)return;
        const m=motion(),t=time/1000;
        if(!m.paused&&time-lastDraw<28){schedule();return;}lastDraw=time;
        const progress=Math.max(0,Math.min(1,m.scroll??0)),focus=m.focus??0;
        const elapsed=m.impactAt?Math.max(0,(time-m.impactAt)/1000):9;
        const punch=m.paused||elapsed>1.3?0:elapsed<.25?Math.sin(elapsed/.25*Math.PI/2):Math.exp(-(elapsed-.25)*6)*Math.cos((elapsed-.25)*10);
        const targetX=m.paused?0:-m.y*.105+(Math.sin(progress*Math.PI*2)*.07),targetY=m.paused?0:m.x*.21+(focus?-.12*Math.sin(focus*Math.PI):0);
        const head=m.paused?0:Math.sin(t*1.1)*.025+m.x*.10+(focus?-.045*Math.cos(focus*Math.PI*3):0);
        const hand=m.paused?0:Math.sin(t*(m.engaged?3.9:1.35))*(m.engaged?.17:.025)+punch*.19;
        articulate(head,hand,punch);
        const blinkCycle=(t+.9)%4.4;const blink=m.paused?1:blinkCycle<.18?1-Math.sin(blinkCycle/.18*Math.PI)*.96:1;
        blinkUniform.value=blink;
        [[-.225,.368],[.14,.368],[.9,-.08]].forEach(([x,y],i)=>{const [nx,ny]=posePoint(x,y,head,hand);glows[i].position.set(nx+(i<2&&!m.paused?m.x*.014:0),ny,depth(x,y)+.12+(i===2?punch*.34:0));});
        const [hx,hy]=posePoint(.9,-.08,head,hand);halo.position.set(hx,hy,depth(.9,-.08)+.15+punch*.34);
        camera.position.x+=( (m.paused?0:m.x*.10+Math.sin(progress*Math.PI)*.11)-camera.position.x)*.07;
        camera.position.y+=( (m.paused?0:-m.y*.065+Math.sin(progress*Math.PI*2)*.07)-camera.position.y)*.07;
        camera.position.z+=( (cameraDistance-(m.paused?0:.10*Math.sin(progress*Math.PI)+punch*.16))-camera.position.z)*.09;
        camera.lookAt(0,0,0);
        actor.rotation.x += (targetX-actor.rotation.x)*.075;
        actor.rotation.y += (targetY-actor.rotation.y)*.075;
        actor.position.y=m.paused?0:Math.sin(t*1.35)*.017+(focus?Math.sin(progress*Math.PI*2)*.025:0);
        actor.position.x += ((m.paused?0:m.x*.043)-actor.position.x)*.08;
        dots.rotation.z=m.paused?0:Math.sin(t*.12)*.025;
        const pulse=m.paused?0:(.5+.5*Math.sin(t*2.7));
        const audioBeat=m.paused?0:Math.min(1,Math.max(0,Number(document.body.style.getPropertyValue("--beat"))||0));
        const tone=m.paused?18:Number(document.body.style.getPropertyValue("--tone"))||18;
        const hue=.51+Math.min(1,tone/278)*.17;
        haloMaterial.color.setHSL(hue,.85,.67);dotsMaterial.color.setHSL(hue,.65,.72);
        dotsMaterial.opacity=.16+audioBeat*.38;
        glows.forEach((g,i)=>{g.material.color.setHSL(hue,.72,.68);g.material.opacity=m.paused?.1:Math.min(1,(m.engaged?(i===2?.85:.52):.18+pulse*.16)+audioBeat*.40)*(i<2?blink:1);});
        halo.scale.setScalar(punch>0?1.3+punch*1.2:m.engaged?1.38+pulse*.25:1+pulse*.12);haloMaterial.opacity=punch>0?.85:Math.min(.9,(m.engaged?.55:.12)+audioBeat*.38);
        renderer.render(scene,camera);if(!m.paused)schedule();
    }
    function schedule(){if(!frame&&visible&&!lost&&!disposed&&!document.hidden) frame=requestAnimationFrame(draw);}
    function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
    const observer=new ResizeObserver(()=>{resize();schedule();});observer.observe(host);
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();else stop();});io.observe(host);
    const visibility=()=>{if(document.hidden)stop();else schedule();};
    const contextLost=(event:Event)=>{event.preventDefault();lost=true;stop();delete host.dataset.ready;};
    const restored=()=>{lost=false;resize();schedule();};
    document.addEventListener("visibilitychange",visibility);renderer.domElement.addEventListener("webglcontextlost",contextLost);renderer.domElement.addEventListener("webglcontextrestored",restored);
    resize();schedule();
    return {wake:schedule,dispose(){disposed=true;stop();observer.disconnect();io.disconnect();document.removeEventListener("visibilitychange",visibility);renderer.domElement.removeEventListener("webglcontextlost",contextLost);renderer.domElement.removeEventListener("webglcontextrestored",restored);delete host.dataset.ready;planeGeometry.dispose();planeMaterial.dispose();texture.dispose();glowTexture.dispose();glows.forEach(g=>g.material.dispose());haloGeometry.dispose();haloMaterial.dispose();dotsGeometry.dispose();dotsMaterial.dispose();renderer.dispose();renderer.domElement.remove();}};
}
