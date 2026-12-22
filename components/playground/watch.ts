import {
    CanvasTexture, CircleGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial,
    OrthographicCamera, Scene, SRGBColorSpace, TorusGeometry, WebGLRenderer, PMREMGenerator, DirectionalLight
} from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";

export function mountWatch(host: HTMLElement) {
    const renderer = new WebGLRenderer({alpha: true, antialias: true, powerPreference: "low-power"});
    const scene = new Scene();
    const camera = new OrthographicCamera(-3, 3, 3, -3, .1, 50);
    camera.position.z = 10;
    const studio = new RoomEnvironment();
    const pmrem = new PMREMGenerator(renderer);
    const env = pmrem.fromScene(studio, .04);
    scene.environment = env.texture;
    studio.dispose();
    pmrem.dispose();
    const light = new DirectionalLight(0xfffaff, 2);
    light.position.set(-4, 6, 4);
    scene.add(light);
    const watch = new Group();
    scene.add(watch);
    const metal = new MeshStandardMaterial({metalness: .88, roughness: .24});
    const leather = new MeshStandardMaterial({roughness: .8});
    const dark = new MeshStandardMaterial({color: "#101720", roughness: .5});
    const lume = new MeshBasicMaterial({color: "#e5f7f5"});
    const accent = new MeshBasicMaterial({color: "#66f5ed"});
    function add(geometry: Mesh["geometry"], material: Mesh["material"], x: number, y: number, z: number) {
        const part = new Mesh(geometry, material);
        part.position.set(x,y,z);
        watch.add(part);
        return part;
    }
    function box(w: number, h: number, d: number, r: number) {
        return new RoundedBoxGeometry(w,h,d,3,r);
    }
    function disk(r: number, depth: number, z: number, material = metal) {
        add(new CylinderGeometry(r,r,depth,96),material,0,0,z).rotation.x = Math.PI / 2;
    }
    disk(1,.38,0);
    disk(.93,.09,-.21);
    disk(.925,.06,.2,dark);
    add(new TorusGeometry(.955,.047,12,100),metal,0,0,.2);
    add(new CylinderGeometry(.108,.108,.19,32),metal,1.05,0,0).rotation.z = Math.PI/2;
    for (let i=0;i<5;i++) add(new TorusGeometry(.108,.008,6,24),metal,1+i*.032,0,0).rotation.y=Math.PI/2;

    const strap = box(.94,1.57,.14,.067);
    const lug = box(.15,.43,.27,.055);
    const seam = box(.012,1.42,.012,.005);
    for (const sign of [-1,1]) {
        add(strap,leather,0,sign*1.795,-.22).rotation.x = -sign*.32;
        for (const side of [-1,1]) {
            add(lug,metal,side*.54,sign*.91,0).rotation.x=-sign*.18;
            add(seam,metal,side*.398,sign*1.81,-.146).rotation.x=-sign*.32;
        }
    }
    for (let i=0;i<5;i++) add(new CircleGeometry(.04,20),dark,0,-1.47-.19*i,-.031-.063*i).rotation.x=.32;
    const face = document.createElement("canvas");
    face.width = face.height = 768;
    const pen = face.getContext("2d")!;
    const shade = pen.createRadialGradient(290,200,20,384,384,475);
    shade.addColorStop(0,"#285267"); shade.addColorStop(1,"#040e19");
    pen.fillStyle=shade; pen.fillRect(0,0,768,768);
    pen.translate(384,384);
    for (let i=0;i<60;i++) {
        pen.fillStyle = i%5 ? "#88b4bf" : "#f6ffff";
        pen.fillRect(i%5 ? -1 : -5,-368,i%5 ? 2 : 10,i%5 ? 12 : 43);
        pen.rotate(Math.PI/30);
    }
    pen.textAlign="center"; pen.font="bold 42px Arial"; pen.fillStyle="#ffffff";
    pen.fillText("WEBINO",0,-148); pen.font="24px Arial"; pen.fillStyle="#78eef5";
    pen.fillText("S T U D I O",0,175); pen.fillText("01",0,225);
    const texture = new CanvasTexture(face);
    texture.colorSpace=SRGBColorSpace;
    add(new CircleGeometry(.903,96),new MeshBasicMaterial({map:texture}),0,0,.233);
    function hand(angle: number, length: number, width: number, z: number, material: MeshBasicMaterial) {
        add(box(width,length,.015,.006),material,-Math.sin(angle)*length*.5,Math.cos(angle)*length*.5,z).rotation.z=angle;
    }
    hand(.94,.49,.055,.25,lume);
    hand(-1.05,.72,.036,.27,lume);
    hand(-2.75,.78,.014,.29,accent);
    disk(.055,.04,.3);
    watch.rotation.order="YXZ";
    host.append(renderer.domElement);
    const draw = () => renderer.render(scene,camera);
    const observer = new ResizeObserver(() => {
        const w=host.clientWidth,h=host.clientHeight;
        if(!w||!h) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
        renderer.setSize(w,h,false);
        const scale=2.8/Math.min(w,h);
        Object.assign(camera,{left:-w*scale,right:w*scale,top:h*scale,bottom:-h*scale});
        camera.updateProjectionMatrix();
        draw();
    });
    observer.observe(host);
    return {
        update(color:string, finish:string, yaw:number, pitch:number, zoom:number) {
            leather.color.set(color);
            metal.color.set(finish);
            watch.rotation.set(pitch,yaw,-.22);
            camera.zoom=zoom;
            camera.updateProjectionMatrix();
            draw();
        },
        dispose() {
            observer.disconnect();
            const geometries = new Set<Mesh["geometry"]>();
            watch.children.forEach(part => { if(part instanceof Mesh) { geometries.add(part.geometry); part.material.dispose(); } });
            geometries.forEach(g=>g.dispose());
            texture.dispose(); env.dispose(); renderer.dispose(); renderer.domElement.remove();
        }
    };
}
