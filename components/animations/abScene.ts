import { AdditiveBlending, CanvasTexture, Group, Mesh, MeshBasicMaterial, OrthographicCamera, PlaneGeometry, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, RingGeometry, Scene, Sprite, SpriteMaterial, SRGBColorSpace, TextureLoader, WebGLRenderer } from "three";

// A layered 3D stage with an original masked-AB render. The character is a textured plane,
// not a skeletal/rigged humanoid; movement is intentionally subtle, preserving the approved artwork.
export type AbMotion = { x: number; y: number; engaged: boolean; paused: boolean };
export async function mountAbScene(host: HTMLElement, motion: () => AbMotion, image: string) {
    const texture = await new TextureLoader().loadAsync(image);
    texture.colorSpace = SRGBColorSpace;
    let renderer: WebGLRenderer;
    try { renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); }
    catch (error) { texture.dispose(); throw error; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    const scene = new Scene();
    const camera = new OrthographicCamera(-1.5, 1.5, 1, -1, .01, 20);
    camera.position.z = 5;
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
    for(let i=0;i<vertices.count;i++){const x=rest[i*3],y=rest[i*3+1];weights[i*2]=weight(x,y,-.04,.46,.57,.72);weights[i*2+1]=weight(x,y,.9,.03,.53,.73);}
    function articulate(h:number,w:number){
        for(let i=0;i<vertices.count;i++){
            const x=rest[i*3],y=rest[i*3+1],head=weights[i*2],hand=weights[i*2+1];
            vertices.setXYZ(i,x+head*h*(y+.17)+hand*w*(y+.5),y-head*h*(x+.04)-hand*w*(x-.95),rest[i*3+2]);
        }vertices.needsUpdate=true;
    }
    const planeMaterial = new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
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
    let frame=0,visible=true,lost=false,disposed=false;
    function resize(){
        const w=host.clientWidth,h=host.clientHeight;if(!w||!h||lost||disposed)return;
        const aspect=w/h;const halfHeight=Math.max(1,1.5/aspect);camera.left=-halfHeight*aspect;camera.right=halfHeight*aspect;camera.top=halfHeight;camera.bottom=-halfHeight;camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.render(scene,camera);
        host.dataset.ready="true";
    }
    function draw(time:number){
        frame=0;if(!visible||lost||disposed||document.hidden)return;
        const m=motion(),t=time/1000;
        const targetX=m.paused?0:-m.y*.055, targetY=m.paused?0:m.x*.09;
        const head=m.paused?0:Math.sin(t*.85)*.008+m.x*.046;
        const hand=m.paused?0:Math.sin(t*(m.engaged?3.5:1.1))*(m.engaged?.095:.012);
        articulate(head,hand);
        [[-.225,.368],[.14,.368],[.9,-.08]].forEach(([x,y],i)=>{const [nx,ny]=posePoint(x,y,head,hand);glows[i].position.x=nx;glows[i].position.y=ny;});
        const [hx,hy]=posePoint(.9,-.08,head,hand);halo.position.x=hx;halo.position.y=hy;
        actor.rotation.x += (targetX-actor.rotation.x)*.075;
        actor.rotation.y += (targetY-actor.rotation.y)*.075;
        actor.position.y=m.paused?0:Math.sin(t*1.35)*.012;
        actor.position.x += ((m.paused?0:m.x*.025)-actor.position.x)*.08;
        dots.rotation.z=m.paused?0:Math.sin(t*.12)*.025;
        const pulse=m.paused?0:(.5+.5*Math.sin(t*2.7));
        glows.forEach((g,i)=>{g.material.opacity=m.paused?.1:(m.engaged?(i===2?.75:.44):.17+pulse*.11);});
        halo.scale.setScalar(m.engaged?1.38+pulse*.25:1+pulse*.12);haloMaterial.opacity=m.engaged?.55:.12;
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
