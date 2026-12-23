import { AdditiveBlending, CanvasTexture, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, RingGeometry, Scene, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer } from "three";

// A layered 3D stage with an original masked-AB render. The character is a textured plane,
// not a skeletal/rigged humanoid; a sculpted depth surface, perspective camera, local deformation and glow layers preserve the approved artwork.
export type AbMotion = { x: number; y: number; engaged: boolean; paused: boolean; impactAt?: number; eyes?: {x:number; y:number}[]; aiming?:boolean };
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
    const planeGeometry = new PlaneGeometry(3, 2, 144, 96);
    const vertices = planeGeometry.attributes.position;
    const rest = new Float32Array(vertices.array);
    const weight=(x:number,y:number,cx:number,cy:number,rx:number,ry:number)=>{
        const v=Math.max(0,1-((x-cx)/rx)**2-((y-cy)/ry)**2);return v*v;
    };
    const depth=(x:number,y:number)=>weight(x,y,-.04,.45,.67,.67)*.24+weight(x,y,.9,.03,.54,.73)*.19+weight(x,y,-.06,-.55,1.15,.62)*.075;
    function smooth(u:number) {
        const v=Math.max(0,Math.min(1,u));
        return v*v*(3-2*v);
    }
    // Fade rotation out at the neck.
    function joint(x:number,y:number) {
        const head = smooth((.55-Math.abs(x+.06))/.07)*smooth((y+.14)/.25);
        return {head,z:depth(x,y)};
    }
    const joints = Array.from({length:vertices.count},(_,i)=>joint(rest[i*3],rest[i*3+1]));
    let yaw=0, pitch=0;
    const point = new Vector3();
    function pose(x:number,y:number,{head,z}=joint(x,y)) {
        point.set(x,y,z);
        if(head) {
            // Rotate the convex visor around a pivot behind its surface.
            const dx=x+.06, dy=y-.45, dz=z+.09;
            const turned=dz*Math.cos(yaw)-dx*Math.sin(yaw);
            point.x+=head*(dx*Math.cos(yaw)+dz*Math.sin(yaw)-dx);
            point.y+=head*(dy*Math.cos(pitch)-turned*Math.sin(pitch)-dy);
            point.z+=head*(dy*Math.sin(pitch)+turned*Math.cos(pitch)-dz);
        }
        return point;
    }
    function articulate(m:AbMotion) {
        yaw=m.paused?0:yaw+(m.x*.33-yaw)*.16;
        pitch=m.paused?0:pitch+(m.y*.23-pitch)*.16;
        for(let i=0;i<vertices.count;i++){
            const {x,y,z}=pose(rest[i*3],rest[i*3+1],joints[i]);
            vertices.setXYZ(i,x,y,z);
        }
        vertices.needsUpdate=true;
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
        const elapsed=m.impactAt?Math.max(0,(time-m.impactAt)/1000):9;
        const punch=m.paused?0:Math.max(0,1-elapsed/.6);
        articulate(m);
        const blinkCycle=(t+.9)%4.4;const blink=m.paused||m.aiming?1:blinkCycle<.18?1-Math.sin(blinkCycle/.18*Math.PI)*.96:1;
        blinkUniform.value=blink;
        [[-.225,.368],[.14,.368],[.9,-.08]].forEach(([x,y],i)=>{
            glows[i].position.copy(pose(x,y));
            if(i<2) {
                const eye=point.project(camera);
                m.eyes ??= [];
                m.eyes[i]={x:(eye.x+1)/2,y:(1-eye.y)/2};
            }
            glows[i].position.z+=.012;
        });
        halo.position.copy(pose(.9,-.08));
        halo.position.z+=.015;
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
