import {finishes} from "./finishes";
import {avatar} from "./avatar";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const V = (x,y,z) => new T.Vector3(x,y,z);
const clamp = T.MathUtils.clamp;
const phase = (p,a,b) => T.MathUtils.smoothstep(p,a,b);

export function mountRack(canvas, projects, posts, skills, examples) {
  const cableRadius=.031;
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true});
  renderer.setClearColor(0x18201f,0);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const world = new T.Scene();
  world.fog = new T.FogExp2(0x18201f, .036);
  const camera = new T.PerspectiveCamera(38,1,.05,100);
  world.add(new T.HemisphereLight(0xfff8e8,0x807b70,2.1));
  const key = new T.DirectionalLight(0xffefd4,3);
  key.position.set(-5,9,7);
  world.add(key);
  const rim=new T.DirectionalLight(0xa5e6e4,3.2);
  rim.position.set(4,2,-3);
  world.add(rim);
  const mats = new Map(), boxes = new Map(), textures = [];
  function material(color) {
    if (!mats.has(color)) mats.set(color,new T.MeshStandardMaterial({color, roughness:.53,metalness:.19}));
    return mats.get(color);
  }
  function shape(parent,geometry,mat,x,y,z) {
    const mesh = new T.Mesh(geometry,mat);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  function box(parent,x,y,z,w,h,d,color,r=.035) {
    const id = [w,h,d,r].join("/");
    if (!boxes.has(id)) boxes.set(id,new RoundedBoxGeometry(w,h,d,1,Math.min(r,w/3,h/3,d/3)));
    return shape(parent,boxes.get(id),material(color),x,y,z);
  }
  function screen(parent,x,y,z,w,h,lines) {
    const sheet=document.createElement("canvas");
    sheet.width=768; sheet.height=Math.round(768*h/w);
    const ctx=sheet.getContext("2d");
    ctx.fillStyle="#eae8cd"; ctx.fillRect(0,0,sheet.width,sheet.height);
    const row=sheet.height/(lines.length+.4);
    lines.forEach((line,i)=>{
      ctx.fillStyle=i===0?"#182c28":"#405650";
      ctx.font=(i===0?"700 72":"500 48")+"px RackMontserrat";
      ctx.textBaseline="middle";
      ctx.fillText(line,26,row*(i+.7),716);
    });
    const tex=new T.CanvasTexture(sheet);
    tex.colorSpace=T.SRGBColorSpace; textures.push(tex);
    return shape(parent,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);
  }
  const shell=0x323a3a, iron=0x515a59, black=0x192120,orange=0xff6418;
  const hardware=finishes(renderer,mats,textures,{shell,iron,black,orange});
  const ventPlane=new T.PlaneGeometry(1.28,.24);
  function stickyNote(rack,label){
    const sheet=document.createElement("canvas");
    sheet.width=512;sheet.height=384;
    const ctx=sheet.getContext("2d");
    const gradient=ctx.createLinearGradient(0,0,0,384);
    gradient.addColorStop(0,"#edcb61");
    gradient.addColorStop(.18,"#ffeb8b");
    gradient.addColorStop(1,"#ffe479");
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,512,384);
    const lines=label==="Human–Computer Interaction"?["Human–","Computer","Interaction"]:label==="Web development"?["Web","development"]:
      label==="Systems & data"?["Systems","& data"]:[label];
    ctx.fillStyle="#24261f";
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.font="700 72px RackMontserrat";
    lines.forEach((line,i)=>ctx.fillText(line,256,192+(i-(lines.length-1)/2)*84,464));
    const map=new T.CanvasTexture(sheet);
    map.colorSpace=T.SRGBColorSpace;textures.push(map);
    const paper=new T.PlaneGeometry(.89,.668,16,16);
    const pos=paper.attributes.position,uv=paper.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const down=1-uv.getY(i),right=uv.getX(i);
      pos.setZ(i,.055*down**3+.11*Math.max(0,(down+right-1.55)/.45)**2);
    }
    paper.computeVertexNormals();
    const tilt=label==="Systems & data"?.065:-.07;
    const x=.21;
    const shade=shape(rack,new T.PlaneGeometry(.89,.66),new T.MeshBasicMaterial({color:0x070a09,transparent:true,opacity:.36,depthWrite:false}),x+.023,2.622,.878);
    const note=shape(rack,paper,new T.MeshStandardMaterial({map,roughness:1,side:T.DoubleSide}),x,2.67,.883);
    note.rotation.z=shade.rotation.z=tilt;
  }
  function cabinet(label) {
    const rack=new T.Group(); world.add(rack);
    const receiver=label==="RECEIVER";
    if(receiver){
      // Leave an open bay from y=1.06 to 1.52, all the way to the rear wall.
      box(rack,0,.53,0,2.35,1.06,1.5,shell,.065);
      box(rack,0,2.31,0,2.35,1.58,1.5,shell,.065);
      box(rack,0,1.29,-.70,2.19,.46,.10,black);
      for(const side of [-1,1]){
        box(rack,side*1.12,1.29,0,.11,.46,1.5,shell);
        box(rack,side*1.025,1.18,.03,.045,.07,1.48,iron,.008);
      }
      for(const y of [1.055,1.525])box(rack,0,y,.785,2.08,.035,.14,black,.006);
    }else{
      box(rack,0,1.55,0,2.35,3.1,1.5,shell,.11);
    }
    for (const side of [-1,1]) box(rack,side*1.08,1.55,.78,.08,2.94,.09,iron);
    for(let i=0;i<6;i++) {
      if(receiver && i===2)continue;
      const y=.37+i*.46;
      box(rack,0,y,.77,2.03,.41,.17,iron);
      // Reserve solid panels for network hardware instead of layering jacks on vents.
      const compute=label==="COMPUTE";
      if(i===0&&!compute){
        box(rack,0,y,.86,1.06,.20,.025,black,.01);
        shape(rack,new T.PlaneGeometry(.99,.16),hardware.grille,0,y,.875);
        for(const side of [-1,1])box(rack,side*.86,.386,.862,.26,.35,.03,shell,.01);
      }else if(compute&&i===5){
        box(rack,0,y,.866,1.96,.39,.036,shell,.012);
        shape(rack,new T.PlaneGeometry(.45,.23),hardware.grille,.08,y,.889);
      }else if(compute&&i===1){
        box(rack,-.74,y,.864,.38,.29,.034,shell,.01);
        shape(rack,new T.PlaneGeometry(.94,.24),hardware.grille,.015,y,.859);
        box(rack,.76,y,.87,.12,.038,.015,0xb7ce8d);
      }else if(compute&&[2,3,4].includes(i)){
        if(i===2)shape(rack,new T.PlaneGeometry(.82,.24),hardware.grille,-.44,y,.859);
        else box(rack,0,y,.864,1.92,.29,.034,shell,.01);
      }else if(receiver&&i===5){
        shape(rack,new T.PlaneGeometry(1.18,.24),hardware.grille,-.28,y,.859);
      }else if(!compute&&!receiver&&i>=4){
        // The fan, patch strips and paper label occupy these two bays.
        if(i===4)box(rack,.61,y,.87,.12,.038,.015,0xb7ce8d);
      }else{
        shape(rack,ventPlane,hardware.grille,-.23,y,.859);
        box(rack,.76,y,.87,.12,.038,.015,0xb7ce8d);
      }
    }
    if(label==="COMPUTE"){
      // Two switch ports feed separate machines. Route the long run along the left rail.
      function jumper(tint,points){
        for(const {x,y} of [points[0],points.at(-1)]){
          box(rack,x,y,.91,.20,.146,.09,black,.012);
          box(rack,x,y,.985,.14,.10,.11,0xb4bab2,.008);
          box(rack,x,y,1.065,.093,.08,.095,tint,.012);
        }
        const path=new T.CatmullRomCurve3(points);
        shape(rack,new T.TubeGeometry(path,64,cableRadius,16,false),material(tint),0,0,0);
      }
      jumper(orange,[
        V(-.71,2.21,1.10),V(-.71,2.21,1.21),V(-.84,2.10,1.35),
        V(-.98,1.64,1.40),V(-1.01,1.09,1.38),V(-.93,.76,1.33),
        V(-.79,.745,1.23),V(-.74,.83,1.17),V(-.74,.83,1.10)
      ]);
      jumper(0x7e9c96,[
        V(.46,2.21,1.10),V(.46,2.21,1.21),V(.35,2.02,1.32),
        V(.05,1.73,1.39),V(-.28,1.62,1.36),V(-.44,1.67,1.26),
        V(-.47,1.75,1.17),V(-.47,1.75,1.10)
      ]);
    }
    if(!receiver&&label!=="COMPUTE")stickyNote(rack,label);
    return rack;
  }
  const first=cabinet("COMPUTE"), last=cabinet("RECEIVER");
  last.position.y=-16;
  // The handle pivots on a horizontal pin in the upper power module.
  const breaker=new T.Group();first.add(breaker);
  breaker.position.set(-.59,2.67,.9);
  box(breaker,0,0,0,.64,.38,.07,0xb4bab2,.018);
  box(breaker,.055,0,.04,.42,.336,.053,black,.012);
  box(breaker,-.234,.091,.044,.019,.075,.018,black,.004);
  shape(breaker,new T.TorusGeometry(.034,.009,8,28),material(black),-.234,-.09,.044);
  const lever=new T.Group();breaker.add(lever);lever.position.set(.055,0,.074);
  box(lever,0,0,.083,.227,.082,.19,0x303636,.014);
  box(lever,0,0,.187,.345,.118,.106,orange,.022);
  for(const y of [-.028,0,.028])box(lever,0,y,.241,.26,.009,.009,0xffa364,.003);
  const powerLights=[0,1,2].map(i=>{
    const light=box(first,.405,2.76-i*.09,.904,.095,.044,.04,black,.007);
    light.material=new T.MeshBasicMaterial({color:0x23332d,toneMapped:false});
    return light;
  });
  const intake=coolingFan(first);
  let fanClock=0;
  // Rail-mounted shoulder pin. The loop sits in the groove behind the retaining cap.
  const steel=new T.MeshStandardMaterial({color:0xc5d1ce,metalness:.55,roughness:.32});
  const peg=new T.Group();
  first.add(peg);
  peg.position.set(1.085,2.79,.82);
  peg.rotation.set(-.20,.18,0,"YXZ");
  function pin(radius,length,z,finish){
    const part=shape(peg,new T.CylinderGeometry(radius,radius,length,32),finish,0,0,z);
    part.rotation.x=Math.PI/2;
  }
  pin(.113,.065,.022,material(black));
  pin(.097,.045,.068,steel);
  pin(.047,.53,.345,steel);
  pin(.061,.025,.514,material(iron));
  pin(.074,.043,.608,steel);
  pin(.031,.004,.631,material(black));
  box(peg,0,0,.635,.042,.009,.005,0x99a39e,.002).rotation.z=.55;
  const hanger=new T.Group();
  peg.add(hanger);
  hanger.position.z=.557;
  hanger.rotation.x=.20;
  const cord=new T.CatmullRomCurve3([
    V(-.021,-.333,0),V(-.088,-.164,0),V(-.085,-.035,0),
    V(-.054,.044,0),V(0,.066,0),V(.054,.044,0),V(.085,-.035,0),
    V(.088,-.164,0),V(.021,-.333,0)
  ]);
  shape(hanger,new T.TubeGeometry(cord,64,.019,12,false),material(0xff6d1c),0,0,0);
  box(hanger,0,-.33,0,.112,.088,.076,black,.015);
  shape(hanger,new T.CylinderGeometry(.028,.028,.075,16),steel,0,-.39,0);
  const badge=new T.Group();
  hanger.add(badge);
  box(badge,0,-.421,0,.164,.069,.095,0xb8c3be,.014);
  const badgeBody=box(badge,0,-1.04,0,.88,1.20,.057,black,.064);
  const card=document.createElement("canvas");
  card.width=512;card.height=704;
  const pen=card.getContext("2d");
  pen.fillStyle="#f5efd9";
  pen.beginPath();pen.roundRect(0,0,512,704,30);pen.fill();
  pen.fillStyle="#f79958";pen.fillRect(0,48,512,18);
  pen.textAlign="center";pen.fillStyle="#152420";
  pen.save();pen.translate(100,92);pen.scale(312/320,312/320);
  avatar(pen);pen.restore();
  pen.font="800 48px RackMontserrat";
  pen.fillText("Mohamed Ayaan",256,478,464);
  pen.font="600 36px RackMontserrat";
  for(let x=66;x<446;x+=10)pen.fillRect(x,585,2+(x*17)%7,63);
  const badgeMap=new T.CanvasTexture(card);
  badgeMap.colorSpace=T.SRGBColorSpace;badgeMap.anisotropy=4;textures.push(badgeMap);
  shape(badge,new T.PlaneGeometry(.84,1.155),new T.MeshBasicMaterial({map:badgeMap,transparent:true,toneMapped:false}),0,-1.04,.031);
  const back=document.createElement("canvas");
  back.width=512;back.height=704;
  const badgePen=back.getContext("2d");
  badgePen.fillStyle="#f5efd9";badgePen.beginPath();badgePen.roundRect(0,0,512,704,30);badgePen.fill();
  badgePen.fillStyle="#f79958";badgePen.fillRect(0,48,512,18);
  badgePen.textAlign="center";
  ["Software engineer","New York","Accessibility","Backend systems","ayaanoff0@gmail.com"].forEach((label,i)=>{
    badgePen.font=i===4?"600 36px RackMontserrat":"800 48px RackMontserrat";
    badgePen.fillStyle=i===0||i===4?"#14635b":"#152420";
    badgePen.fillText(label,256,[162,235,365,432,594][i],466);
  });
  const backMap=new T.CanvasTexture(back);
  backMap.colorSpace=T.SRGBColorSpace;backMap.anisotropy=4;textures.push(backMap);
  shape(badge,new T.PlaneGeometry(.84,1.155),new T.MeshBasicMaterial({map:backMap,transparent:true,toneMapped:false}),0,-1.04,-.031).rotation.y=Math.PI;
  let flipped=false,turn=0,lastTurn=0;
  for(const side of [-1,1]){
    box(badge,0,-.465,side*.039,.153,.082,.016,0xabb5af,.006);
    shape(badge,new T.CylinderGeometry(.018,.018,.014,16),steel,0,-.46,side*.051).rotation.x=Math.PI/2;
  }
  // A deep socket with four raised walls, a dark back and spring contacts.
  box(first,.43,1.29,.868,.52,.32,.03,0x070b0c);
  for(const side of [-1,1]){
    box(first,.43+side*.252,1.29,.997,.034,.34,.25,iron,.005);
    box(first,.43,1.29+side*.155,.997,.53,.034,.25,iron,.005);
  }
  for(let i=0;i<8;i++)box(first,.275+i*.044,1.175,.946,.014,.017,.13,0xd7b66b,.003);
  const plug=new T.Group(); first.add(plug);
  box(plug,0,0,.12,.39,.24,.4,0xcabda0);
  box(plug,0,0,.4,.46,.31,.4,orange).material=hardware.boot;
  for(let i=0;i<8;i++) box(plug,-.147+i*.042,.125,.1,.029,.014,.18,0xcba041);
  // Keep the incoming patch lead on the fixed upper panel, above both displays.
  const inlet=V(.69,2.84,.89);
  box(last,inlet.x,inlet.y,.87,.43,.27,.09,black);
  const receiverPlug=plug.clone();
  receiverPlug.scale.setScalar(.7);
  receiverPlug.position.copy(inlet);
  last.add(receiverPlug);
  const bootEnd=inlet.clone().add(last.position);
  bootEnd.z+=.4;
  box(last,.94,2.84,.92,.045,.035,.025,0xb7ce8d);
  const drawer=new T.Group(); last.add(drawer);
  box(drawer,0,1.21,.15,1.98,.16,1.3,iron);
  box(drawer,0,1.26,.80,1.99,.31,.065,shell,.015);
  box(drawer,0,1.26,.845,.65,.08,.06,black);
  const slides=[-1,1].map(side=>box(last,side*1.002,1.19,.06,.023,.045,1.40,0x9ca5a4,.005));
  box(drawer,0,1.31,.22,1.68,.025,.61,black);
  for(let i=0;i<4;i++) box(drawer,0,1.33,.03+i*.13,1.48,.016,.063,iron);
  const lid=new T.Group(); drawer.add(lid); lid.position.set(0,1.39,-.41);
  box(lid,0,.46,0,1.9,.92,.08,black);
  const noteScreens=posts.map(post=>screen(lid,0,.46,.045,1.71,.76,["Field notes",post.title]));
  const tube=(points,radius,mat)=>shape(world,new T.TubeGeometry(new T.CatmullRomCurve3(points),42,radius,16,false),mat,0,0,0);
  // One sweep and one set of surface normals, including through the cutaway.
  const jacket=hardware.cord.clone();
  // Keep the full sweep intact while the camera passes the curved shoulder.
  const cutaway=new T.Group();
  world.add(cutaway);
  const split={value:false};
  // Magnify only the inspection shot, where the jacket has to fit the pairs.
  const zoomRadius={value:cableRadius};
  jacket.onBeforeCompile=shader=>{
    shader.uniforms.splitJacket=split;
    shader.uniforms.zoomRadius=zoomRadius;
    shader.vertexShader="uniform float zoomRadius; varying float cableY;\n"+shader.vertexShader.replace("#include <morphtarget_vertex>","#include <morphtarget_vertex>\ncableY=position.y; transformed+=normal*(zoomRadius-.088);");
    shader.fragmentShader="uniform bool splitJacket; varying float cableY;\n"+shader.fragmentShader.replace("#include <clipping_planes_fragment>","#include <clipping_planes_fragment>\nif(splitJacket && cableY < -3.0 && cableY > -11.0) discard;");
  };
  // Closed cross-section with a contrasting inner wall and two cut lips.
  const panels=[-1,1].map(side=>{
    const section=[];
    for(const r of [.088,.080]){
      for(let i=0;i<=24;i++){
        const a=(r===.088?i:24-i)*Math.PI/48;
        section.push([r*Math.cos(a),r*Math.sin(a)]);
      }
    }
    const geometry=new T.BufferGeometry(), indices=[];
    const count=section.length, rows=200;
    const positions=new T.BufferAttribute(new Float32Array((rows+1)*count*3),3);
    geometry.setAttribute("position",positions);
    for(let j=0;j<count;j++){
      for(let i=0;i<rows;i++){
        const a=i*count+j,b=i*count+(j+1)%count;
        indices.push(a,b,a+count,b,b+count,a+count);
      }
    }
    geometry.setIndex(indices);
    geometry.addGroup(0,24*rows*6,0);
    geometry.addGroup(24*rows*6,26*rows*6,1);
    const surfaces=[orange,0xffae66].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.65,metalness:0}));
    const panel=shape(cutaway,geometry,surfaces,0,-3,3);
    panel.frustumCulled=false;
    let lastFront;
    return (front,opacity)=>{
      panel.visible=opacity>0;
      for(const surface of surfaces){
        surface.opacity=opacity;
        surface.transparent=opacity<1;
      }
      if(lastFront===front)return;
      lastFront=front;
      for(let i=0;i<=rows;i++){
        const depth=8*i/rows;
        const angle=1.85*phase(front-depth,0,.48);
        const c=Math.cos(angle),s=Math.sin(angle);
        section.forEach(([x,z],j)=>{
          positions.setXYZ(i*count+j,side*(.084+(x-.084)*c+z*s),-depth,z*c-(x-.084)*s);
        });
      }
      positions.needsUpdate=true;
      geometry.computeVertexNormals();
      // Both halves share the same radial normals along the unpeeled seam.
      const normals=geometry.attributes.normal;
      for(let i=Math.ceil(front*rows/8);i<=rows;i++){
        for(let j=0;j<=24;j++){
          const [x,z]=section[j];
          normals.setXYZ(i*count+j,x/.088,0,side*z/.088);
        }
      }
      normals.needsUpdate=true;
    };
  });
  shape(cutaway,new T.CylinderGeometry(.088,.088,8,48,1,true,Math.PI/2,Math.PI),hardware.cord,0,-7,3);
  const spine=new T.CatmullRomCurve3([V(.43,1.29,1.46),V(.43,1.29,1.73),V(.62,1.1,2.28),V(.82,.35,2.69),V(.22,-1.45,2.96),V(0,-2.7,3),V(0,-3.4,3),V(0,-10.6,3),V(0,-11.3,3),V(.10,-12.35,2.88),V(.49,-12.99,2.13),V(bootEnd.x,bootEnd.y,1.64),bootEnd]);
  const lead=shape(world,new T.TubeGeometry(spine,256,.088,32,false),jacket,0,0,0);
  const relaxed=lead.geometry.attributes.position.clone();
  for(let i=0;i<relaxed.count;i++){
    const t=Math.floor(i/33)/256;
    relaxed.setZ(i,relaxed.getZ(i)+.72*(1-phase(t,0,.18)));
  }
  lead.geometry.morphAttributes.position=[relaxed];lead.updateMorphTargets();
  const lumen=new T.Group();
  world.add(lumen);
  const lining=new T.MeshStandardMaterial({color:0x183530,side:T.BackSide,roughness:.7});
  shape(lumen,new T.CylinderGeometry(.084,.084,8,48,1,true,Math.PI/2,Math.PI),lining,0,-7,3);
  const upperLining=shape(lumen,new T.CylinderGeometry(.084,.084,8,48,1,true,-Math.PI/2,Math.PI),lining,0,-7,3);
  const pairs=new T.Group();
  pairs.position.z=3;world.add(pairs);
  const pulseTime={value:0};
  // Four insulated pairs wind around the camera's editorial inspection path.
  [0xef853a,0x518cc7,0x5da577,0x966847].forEach((color,pair)=>{
    for(const strand of [0,1]){
      const points=[];
      for(let i=0;i<=440;i++){
        const t=i/440,axis=pair*Math.PI/2+t*3.8,twist=t*(24+pair*2)*Math.PI+strand*Math.PI;
        points.push(V(.061*Math.cos(axis)+.007*Math.cos(twist),-3-t*8,3+.061*Math.sin(axis)+.007*Math.sin(twist)));
      }
      const wire=shape(pairs,new T.TubeGeometry(new T.CatmullRomCurve3(points),660,.0055,7,false),material(strand?0xe4dbcb:color),0,0,0);
      // Tube UV.x measures distance along the strand, so light follows each twist.
      if(!strand){
        wire.material=wire.material.clone();
        wire.material.customProgramCacheKey=()=>"wire-pulse";
        wire.material.onBeforeCompile=shader=>{
          shader.uniforms.pulseTime=pulseTime;
          shader.vertexShader="varying float along;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n along=uv.x;");
          shader.fragmentShader="uniform float pulseTime; varying float along;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
            float d=abs(fract(along*6.0-pulseTime*.64+.5)-.5);
            totalEmissiveRadiance+=vec3(1.,.82,.49)*(1.-smoothstep(.0,.15,d))*1.45*step(0.,pulseTime);`);
        };
      }
      wire.position.z=-3;
      wire.renderOrder=2;
    }
  });
  // The project markers are illuminated traces shaped around each project's subject.
  const traces=projects.map(project=>{
    const group=new T.Group();world.add(group);
    const ink=new T.MeshBasicMaterial({color:0xffbc72});
    function line(points){
      const path=new T.CurvePath();
      points.slice(1).forEach((pt,i)=>path.add(new T.LineCurve3(points[i],pt)));
      shape(group,new T.TubeGeometry(path,Math.max(40,points.length*2),.0015,8,false),ink,0,0,0);
    }
    function orbit(rx,ry,tilt=0){
      return Array.from({length:65},(_,i)=>{const a=i*Math.PI/32,x=rx*Math.cos(a),y=ry*Math.sin(a);return V(x*Math.cos(tilt)-y*Math.sin(tilt),x*Math.sin(tilt)+y*Math.cos(tilt),.003*Math.sin(a));});
    }
    function enamel(x,y,z,rx,ry,rz,color){
      const mesh=shape(group,new T.SphereGeometry(1,32,16),material(color),x,y,z);
      mesh.scale.set(rx,ry,rz);return mesh;
    }
    if(project.name==="HandRail"){
      box(group,0,0,0,.066,.049,.009,0x58c9bc,.004);
      box(group,0,-.004,.0045,.060,.035,.003,0x102629,.0015);
      for(let i=0;i<3;i++)enamel(-.025+i*.006,.018,.0045,.002,.002,.0015,0xffefcc);
      box(group,-.004,-.004,.0065,.036,.015,.004,0xff963b,.002);
      const pointer=new T.Shape();
      pointer.moveTo(0,0);
      for(const [x,y] of [[.003,-.025],[.009,-.019],[.015,-.029],[.021,-.025],[.015,-.015],[.024,-.014]])pointer.lineTo(x,y);
      pointer.closePath();
      const cursor=shape(group,new T.ExtrudeGeometry(pointer,{depth:.003,bevelThickness:.0006,bevelSize:.0006,bevelSegments:2}),material(0xfff3d7),.002,-.003,.010);
      group.animate=t=>{
        const u=t%3.6,hover=phase(u,.25,1.35)-phase(u,2.1,3.3);
        cursor.position.set(.011-.013*hover,-.011+.010*hover,.011);
        cursor.scale.setScalar(1-.18*(phase(u,1.4,1.57)-phase(u,1.57,1.8)));
      };
    }else if(project.name==="SysPerf"){
      const bars=[.016,.032,.047,.027,.038].map((h,i)=>box(group,(i-2)*.015,h/2-.023,0,.010,h,.008,0xffa24c,.003));
      group.animate=t=>bars.forEach((bar,i)=>{
        const h=.031+.011*Math.sin(t*3+i*1.7)+.007*Math.cos(t*5-i);
        bar.scale.y=h/bar.geometry.parameters.height;
        bar.position.y=h/2-.023;
      });
    }else if(project.name==="Orbit Lab"){
      enamel(0,0,0,.024,.024,.024,0x419bd1);
      line(orbit(.045,.012,.38));
      const moon=enamel(.036,.019,.003,.005,.005,.005,0xa4e9ea);
      group.animate=t=>{
        const x=.045*Math.cos(t*1.35),y=.012*Math.sin(t*1.35);
        moon.position.set(x*Math.cos(.38)-y*Math.sin(.38),x*Math.sin(.38)+y*Math.cos(.38),.042*Math.sin(t*1.35));
      };
    }else if(project.name==="E.M.I.L.Y"){
      box(group,0,0,0,.057,.052,.008,0x478282,.004);
      box(group,0,.017,.005,.057,.014,.006,0xed7339,.002);
      for(const x of [-.016,.016])box(group,x,.024,.009,.005,.013,.005,black,.002);
      const leaf=new T.Group();group.add(leaf);leaf.position.set(0,.010,.007);
      box(leaf,0,-.017,0,.054,.034,.003,0xffedc7,.001);
      const days=Array.from({length:8},(_,i)=>box(leaf,(i%4-1.5)*.011,-.011-Math.floor(i/4)*.011,.002,.007,.007,.002,0x286461,.001));
      group.animate=t=>{
        leaf.rotation.x=-1.43*(phase(t%3,0,.36)-phase(t%3,.36,.88));
        days.forEach((d,i)=>d.material=material(i===Math.floor((t+2.64)/3)%8?0xff6520:0x286461));
      };
    }else{
      box(group,0,-.008,0,.057,.035,.025,0xe69950,.004);
      const lid=box(group,0,.012,0,.063,.010,.03,0xffce83,.002);
      box(group,0,-.006,.013,.023,.009,.002,0xffecc6,.001);
      box(group,0,-.006,.015,.014,.003,.002,black,.001);
      const files=[0xffedd1,0x68c7be,0xffedd1].map(c=>box(group,0,0,0,.048,.005,.018,c,.001));
      group.animate=t=>{
        const u=t%3.8,open=phase(u,.45,1.45)-phase(u,2.1,2.72);
        lid.position.y=.012+.023*open;
        files.forEach((f,i)=>f.position.y=.003+(.009+i*.007)*open);
      };
    }
    return group;
  });

  const row=new T.Group();
  row.position.set(2.66,-16,0);
  world.add(row);
  const spacing=2.66;
  const targets=[badgeBody];badgeBody.userData.action="badge";
  const pulses=[];
  function coolingFan(rack){
    const mount=new T.Group();
    rack.add(mount);
    // Keep the fan housing between the service ports and the paper label.
    if(rack===first)mount.position.set(.73,2.67,.91);
    else mount.position.set(-.53,2.51,.89);
    mount.scale.setScalar(rack===first?.65:.84);
    box(mount,0,0,0,.57,.57,.05,black,.025);
    const rotor=new T.Group();
    mount.add(rotor);
    for(let k=0;k<7;k++){
      const a=k*2*Math.PI/7;
      const vane=shape(rotor,new T.CircleGeometry(1,16),material(0x859b94),.142*Math.cos(a),.142*Math.sin(a),.036);
      vane.scale.set(.092,.047,1);
      vane.rotation.z=a+.44;
    }
    shape(mount,new T.CircleGeometry(.068,24),material(iron),0,0,.048);
    for(const radius of [.106,.178,.246])
      shape(mount,new T.TorusGeometry(radius,.009,6,40),material(shell),0,0,.06);
    for(const tilt of [-.78,.78])box(mount,0,0,.074,.014,.52,.014,iron).rotation.z=tilt;
    return rotor;
  }
  const bays=skills.map((skill,i)=>{
    const rack=cabinet(skill.name);
    row.add(rack);
    // Dedicated metal strips under the front sockets, outside the fan housing.
    if(i>0)box(rack,-.91,2.58,.877,.218,.52,.042,iron,.012);
    if(i<skills.length-1)box(rack,.905,2.76,.877,.218,.43,.042,iron,.012);
    rack.position.x=i*spacing;
    box(rack,0,1.29,.93,2.03,1.36,.12,black);
    const blades=skill.rows.map((text,j)=>{
      const y=1.75-j*.46;
      const tray=new T.Group();
      rack.add(tray);
      tray.position.y=y;
      box(tray,0,0,1,1.94,.39,.07,iron);
      screen(tray,.005,0,1.04,1.18,.245,[text]);
      // Fixed faceplates with a recessed activity indicator.
      box(tray,.79,0,1.04,.26,.115,.025,black);
      const led=box(tray,.79,0,1.057,.18,.045,.018,orange);
      led.material=new T.MeshBasicMaterial({color:0x55615b,toneMapped:false});
      const project=examples[i][j][0];
      const [mark,tint]={
        Stalkr:["◉","#8ce0c8"],Portfolio:["M","#ff985e"],"E.M.I.L.Y":["E","#e5bafa"],
        SysPerf:["∿","#a3eabe"],"Samsung R&D":["S","#90befc"],HandRail:["H","#ffdb75"],"Orbit Lab":["◎","#b9b3ff"]
      }[project];
      const decal=document.createElement("canvas");
      decal.width=decal.height=128;
      const ink=decal.getContext("2d");
      ink.fillStyle="#fff8dd";ink.beginPath();ink.roundRect(1,1,126,126,22);ink.fill();
      ink.fillStyle=tint;ink.beginPath();ink.roundRect(7,7,114,114,17);ink.fill();
      ink.fillStyle="#122726";ink.textAlign="center";ink.textBaseline="middle";
      ink.font="900 72px RackMontserrat, sans-serif";ink.fillText(mark,64,65);
      const map=new T.CanvasTexture(decal);textures.push(map);map.colorSpace=T.SRGBColorSpace;
      const sticker=shape(tray,new T.PlaneGeometry(.246,.246),new T.MeshBasicMaterial({map,transparent:true}),-.768,0,1.044);
      sticker.rotation.z=-.09;
      const hits=[...tray.children.filter(child=>child.isMesh)];
      for(const hit of hits){
        hit.userData.action=j;
        targets.push(hit);
      }
      return {led,hits};
    });
    return {blades,rotor:coolingFan(rack),light:box(rack,0,.16,.88,1.94,.037,.03,orange)};
  });
  // Fixed routes keep the bends stable on reload. Rear leads loop over the rails.
  function patch(points,color){
    for(const point of [points[0],points.at(-1)]){
      const side=Math.sign(point.z);
      const z=point.z-side*.19;
      box(world,point.x,point.y-16,z,.17,.14,.08,black,.012);
      box(world,point.x,point.y-16,z+side*.07,.12,.09,.10,0xb4bab2,.008);
      box(world,point.x,point.y-16,z+side*.15,.087,.073,.105,color,.014);
    }
    const curve=new T.CatmullRomCurve3(points.map(pt=>V(pt.x,pt.y,pt.z)));
    shape(world,new T.TubeGeometry(curve,96,cableRadius,16,false),material(color),0,-16,0);
  }
  for(const [i,side,rise,color] of [[1,1,.20,0x559ece],[3,-1,.37,0xe3d8ae]]){
    const x=i*spacing+side*.91,far=(i+side)*spacing-side*.62;
    patch([V(x,2.68,1.08),V(x,2.69,1.24),V(x+side*.09,2.97,1.26),
      V(x+side*.15,3.20,.85),V(x+side*.28,3.1+rise,.21),
      V(far-side*.18,3.23,-.65),V(far,2.96,-1.1),V(far,2.48,-1.13),V(far,2.47,-.96)],color);
  }
  const mid=2*spacing;
  patch([V(mid+.9,2.84,1.08),V(mid+.91,2.82,1.24),V(mid+1.05,2.5,1.32),
    V(mid+1.33,2.27,1.28),V(mid+1.64,2.39,1.22),V(mid+1.75,2.48,1.08)],0x76baa8);
  patch([V(mid-.89,2.55,1.08),V(mid-.91,2.53,1.24),V(mid-1.18,2.23,1.27),
    V(mid-1.34,2.28,.74),V(mid-1.34,2.08,-.58),V(mid-1.58,1.86,-1.05),
    V(mid-1.94,1.79,-1.12),V(mid-1.96,1.79,-.96)],0xe3d8ae);
  // Patch the bottom service bays together, below the lowest faceplate.
  for(let i=0;i<=skills.length;i++){
    const left=i*spacing+.86, right=(i+1)*spacing-.86;
    const endZ=i===skills.length?.79:.88;
    for(const [n,color] of [orange,0x76baa8].entries()){
      const y=.46-n*.145;
      for(const [x,z] of [[left,.88],[right,endZ]]){
        box(world,x,y-16,z,.19,.135,.065,black,.012);
        box(world,x,y-16,z+.064,.12,.083,.10,0xb4bab2,.008);
        box(world,x,y-16,z+.132,.087,.073,.105,color,.014);
      }
      const path=new T.CatmullRomCurve3([
        V(left,y,1.05),V(left+.035,y-.024,1.16),
        V(left+.18,y-.105,1.22),V((left+right)/2+[0,-.05,.04,-.025][i],y-[.15,.19,.13,.17][i],1.24),
        V(right-.18,y-.105,1.22),V(right-.035,y-.024,endZ+.28),V(right,y,endZ+.17)
      ]);
      const cable=material(color).clone();
      const pulse={value:-1};
      pulses.push({pulse,i,n});
      cable.onBeforeCompile=shader=>{
        shader.uniforms.pulse=pulse;
        shader.vertexShader="varying float along;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nalong=uv.x;");
        shader.fragmentShader="uniform float pulse; varying float along;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
          float d=abs(along-pulse);
          totalEmissiveRadiance+=vec3(1.5,1.35,1.0)*exp(-340.0*d*d);`);
      };
      shape(world,new T.TubeGeometry(path,48,cableRadius,16,false),cable,0,-16,0);
      if(n===0){
        for(const t of [.24,.76]){
          const point=path.getPointAt(t);
          box(world,point.x,point.y-16-.0725,point.z,.064,.227,.081,iron,.014);
          box(world,point.x,point.y-16-.0725,point.z+.041,.048,.038,.009,0xa9b3ad);
        }
      }
    }
  }
  const printer=new T.Group();
  printer.position.set((skills.length+1)*spacing,-16,0);
  world.add(printer);
  box(printer,0,.76,0,2.1,1.52,1.55,shell,.12);
  box(printer,-.86,.386,.785,.26,.35,.04,iron,.01);
  box(printer,0,1.64,.37,2.18,.88,1.28,iron,.13);
  box(printer,0,1.68,1.02,1.85,.14,.10,black);
  box(printer,.88,1.94,1.02,.11,.035,.03,orange);
  screen(printer,-.45,1.93,1.02,.92,.16,["MAYAAN / PRINT"]);
  // The receipt emerges top edge first and curls away from the case.
  const receipt=document.createElement("canvas");
  receipt.width=720;
  receipt.height=900;
  const ctx=receipt.getContext("2d");
  ctx.fillStyle="#fff6df";
  ctx.fillRect(0,0,720,900);
  ctx.fillStyle="#222824";
  function printLine(text,y,size,bold=false){
    ctx.font=(bold?"700 ":"500 ")+size+"px RackMontserrat";
    ctx.fillText(text,46,y,628);
  }
  printLine("MOHAMED AYAAN",103,72,true);
  printLine("Software engineer  /  NYC",163,36);
  printLine("NYU · Computer Science",215,36);
  ctx.fillRect(46,252,628,5);
  printLine("EXPERIENCE",328,36,true);
  printLine("BrowserStack",405,48,true);
  printLine("Samsung R&D",474,48,true);
  printLine("Thinkerbell Labs",543,48,true);
  ctx.fillRect(46,594,628,4);
  printLine("mayaan.site",675,48,true);
  for(let x=46;x<665;x+=9)ctx.fillRect(x,725,2+(x%7),80);
  printLine("DOWNLOAD PDF",865,36,true);
  const receiptMap=new T.CanvasTexture(receipt);
  receiptMap.colorSpace=T.SRGBColorSpace;
  textures.push(receiptMap);
  const sheet=new T.PlaneGeometry(1.54,1.92,1,36);
  const paper=shape(printer,sheet,new T.MeshBasicMaterial({map:receiptMap,toneMapped:false,side:T.DoubleSide}),0,1.68,1.10);
  for(let i=0;i<sheet.attributes.position.count;i++){
    const t=1-sheet.attributes.uv.getY(i);
    sheet.attributes.position.setXYZ(i,sheet.attributes.position.getX(i),-1.64*t,.12*Math.sin(t*Math.PI)+.31*t*t);
  }
  paper.rotation.x=-.25;
  box(printer,0,1.59,1.045,1.76,.035,.07,0x959e95);
  for(let i=0;i<3;i++)box(printer,.54+i*.105,1.94,1.02,.055,.04,.035,0x91ccab);
  paper.userData.action="paper";
  targets.push(paper);
  // The switch sits directly below the printer, on the same vertical axis.
  const hub=new T.Group();
  printer.add(hub);
  hub.position.set(0,-4.4,1.12);
  box(hub,0,0,-.38,3.08,1.06,.66,black,.10);
  box(hub,0,0,-.042,3.04,1.02,.08,iron,.045);
  for(const side of [-1,1]){
    box(hub,side*1.57,0,-.22,.12,.78,.34,shell,.02);
    for(const y of [-.32,.32])box(hub,side*1.46,y,.006,.038,.038,.023,black);
  }
  const input=-1.12;
  // Front service jack below the paper slot. Turn past the shelf before descending.
  box(printer,-.38,.55,.79,.255,.19,.08,black,.015);
  box(printer,-.38,.55,.88,.158,.115,.14,0xb4bab2,.01);
  box(printer,-.38,.55,1,.116,.104,.16,orange,.018);
  const link=new T.CatmullRomCurve3([
    V(-.38,.55,1.06),V(-.38,.55,1.19),V(-.39,.43,1.35),
    V(-.42,.18,1.41),V(-.53,-.32,1.45),V(-1.23,-1.5,1.46),
    V(-1.26,-3.58,1.46),V(input,-4.22,1.72),V(input,-4.44,1.63),V(input,-4.47,1.54)
  ]);
  shape(printer,new T.TubeGeometry(link,144,cableRadius,16,false),material(orange),0,0,0);
  const sockets=[];
  for(let i=0;i<5;i++){
    const x=input+i*.56;
    box(hub,x,-.07,.018,.432,.37,.055,0x9ca6a3,.018);
    box(hub,x,-.07,.05,.376,.308,.031,black,.009);
    box(hub,x,-.09,.067,.32,.205,.016,0x080e10,.005);
    for(let k=0;k<8;k++)box(hub,x+(k-3.5)*.035,-.165,.081,.015,.044,.011,0xe8bb64,.003);
    const lamp=box(hub,x,-.36,.018,.125,.035,.025,black);
    lamp.material=new T.MeshBasicMaterial({color:i?0x263732:0x8bffc2,toneMapped:false});
    const plug=new T.Group();hub.add(plug);
    plug.position.set(x,-.07,.083);
    box(plug,0,0,.06,.308,.208,.17,0xb6c9bf,.018);
    box(plug,0,0,.19,.26,.185,.16,orange,.03);
    box(plug,0,0,.30,.154,.124,.124,orange,.02);
    if(i){
      // Bend around the logo through the gap between sockets. Both shapes
      // share an overhead anchor, while the lower end follows the boot.
      const side=i<=2?-1:1;
      const gap=(x+side*.28)*.89;
      function patchLead(y){
        const z=.083+(-.07-y)*.53;
        const path=new T.CatmullRomCurve3([
          V(side*1.64,6,.21),V(side*1.6,2,.29),
          V(side*1.58,1.04,.34),V(side*1.48,.73,.37),
          V((side*1.48+gap)/2,.59,.39),V(gap,.46,.415),
          V(gap,.18,.43),V(gap,y+.105,z+.435),
          V(x+side*.09,y,z+.50),V(x,y,z+.415)
        ]);
        return new T.TubeGeometry(path,144,cableRadius,16,false);
      }
      const seated=patchLead(-.07),loose=patchLead(-.49);
      for(const attr of ["position","normal"])
        seated.morphAttributes[attr]=[loose.attributes[attr]];
      const cord=shape(hub,seated,material(orange),0,0,0);
      cord.visible=false;
      box(plug,0,0,.39,.107,.086,.10,orange,.016);
      plug.visible=false;
      sockets.push({plug,lamp,cord});
    }
  }
  const ray=new T.Raycaster();
  function pick(event){
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera({x:2*(event.clientX-rect.left)/rect.width-1,y:1-2*(event.clientY-rect.top)/rect.height},camera);
    return ray.intersectObjects(targets.filter(t=>t.visible&&t.userData.enabled),false)[0]?.object.userData.action;
  }
  box(world,(skills.length+1)*spacing/2,-16.13,0,spacing*(skills.length+2),.26,2.2,iron);
  const pointer=new T.Vector2(),view=new T.Vector2(),origin=new T.Vector2();
  function aim(event){
    if(event.pointerType!=="mouse"||event.type==="pointerleave"){
      pointer.set(0,0);
      return;
    }
    const r=canvas.getBoundingClientRect();
    pointer.set(2*(event.clientX-r.left)/r.width-1,1-2*(event.clientY-r.top)/r.height);
  }
  canvas.addEventListener("pointermove",aim);
  canvas.addEventListener("pointerleave",aim);
  let animation=0;
  let width=0,height=0,ratio=0,scrolling=false;
  let ceiling=3,previous=0,slow=0,fast=0;
  function setScrolling(value){
    if(value===scrolling)return;
    scrolling=value;
    previous=slow=fast=0;
  }
  function resolution(w,h,animating){
    const limit=Math.min(window.devicePixelRatio,Math.sqrt(4000000/(w*h)));
    // Still scenes cost a single paint. Never carry a slow animation's cap into them.
    if(!animating&&!scrolling){
      previous=slow=fast=0;
      return Math.min(limit,3);
    }
    const now=performance.now(),dt=now-previous;
    // Ignore idle gaps and duplicate paints. Require sustained headroom to recover.
    if(!previous||dt>250||document.hidden)slow=fast=0;
    else if(dt>=5){
      slow=dt>28?slow+1:Math.max(0,slow-1);
      fast=dt<20?fast+1:0;
      if(slow>=8){
        ceiling=Math.max(1,ratio-.5);
        slow=fast=0;
      }else if(fast>=120){
        ceiling=Math.min(3,ceiling+.5);
        slow=fast=0;
      }
    }
    previous=now;
    return Math.min(limit,scrolling?2:3,ceiling);
  }
  function render(p,noteIndex,pan=0,blade=-1,feed=0,drop=0,port=-1,connect=false) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return;
    cancelAnimationFrame(animation);
    const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const active=pan>0&&pan<skills.length+1;
    const time=reduced?0:performance.now()/1000;
    const parallax=active&&!reduced;
    view.lerp(parallax?pointer:origin,reduced?1:.12);
    for(const {pulse,i,n} of pulses){
      const t=(time*.54+pan*.32+i*.27+n*.48)%1;
      pulse.value=parallax?(n?1-t:t)*1.36-.18:-1;
    }
    bays.forEach(({blades,light,rotor},i)=>{
      light.visible=i+1===Math.round(pan);
      rotor.rotation.z=-time*(2.1+i*.24);
      blades.forEach(({hits,led},j)=>{
        for(const hit of hits)hit.userData.enabled=light.visible;
        const selected=light.visible&&j===blade;
        const blink=(time+j*.79+i*.37)%3;
        led.material.color.setHex(selected?
          (reduced||time%1<.74?0x97ffcf:0x31bb86):
          (!reduced&&blink<.18?0xffab69:0x576b60));
      });
    });
    badgeBody.userData.enabled=p<.13;
    if(p>.22)flipped=false;
    const now=performance.now(),goalTurn=Number(flipped);
    const step=reduced?1:Math.min(.05,(now-lastTurn)/1000)/.68;
    lastTurn=now;
    turn+=clamp(goalTurn-turn,-step,step);
    const spin=phase(turn,0,1);
    hanger.rotation.z=.055+(reduced?0:.048*Math.sin(2*Math.PI*spin));
    badge.rotation.y=.11+Math.PI*spin;
    const inspecting=p>.45&&p<.801&&!reduced;
    pulseTime.value=inspecting?time:-1;
    const power=phase(p,0,.065);
    lever.rotation.x=.68-1.36*power;
    powerLights.forEach((light,i)=>light.material.color.setHex(p>=.045+.01*i?0x8cffbd:0x23332d));
    const spinning=!reduced&&p>.045&&p<.24;
    if(spinning)intake.rotation.z-=Math.min(.05,time-fanClock)*phase(p,.045,.09)*5;
    fanClock=time;
    let moving=spinning||inspecting||Math.abs(turn-goalTurn)>.0001;
    sockets.forEach(({plug,lamp,cord},i)=>{
      const lit=drop>=.94&&i===port;
      lamp.material.color.setHex(lit?0x99ffbd:0x23332d);
      if(lit&&!plug.visible)plug.position.y=-.49;
      cord.visible=plug.visible=lit;
      if(!lit)return;
      const goal=connect?-.07:-.29;
      const diff=goal-plug.position.y;
      if(reduced||Math.abs(diff)<.003)plug.position.y=goal;
      else {plug.position.y+=.24*diff;moving=true;}
      cord.morphTargetInfluences[0]=(-.07-plug.position.y)/.42;
      plug.position.z=.083+(-.07-plug.position.y)*.53;
    });
    const nextRatio=resolution(w,h,parallax||moving);
    if(w!==width||h!==height||ratio!==nextRatio){
      width=w;height=h;ratio=nextRatio;
      renderer.setDrawingBufferSize(w,h,ratio);
      camera.aspect=w/h;camera.updateProjectionMatrix();
    }
    if(parallax||moving)animation=requestAnimationFrame(()=>render(p,noteIndex,pan,blade,feed,drop,port,connect));
    paper.visible=feed>0;
    paper.userData.enabled=paper.visible&&drop<.15;
    paper.scale.y=feed;
    paper.scale.z=feed;
    paper.material.map.offset.y=0;
    paper.material.map.repeat.y=feed;
    const insert=phase(p,.065,.13), travel=phase(p,.13,.30), arrive=phase(p,.857,.89);
    plug.position.set(.43,1.29,.88+(1-insert)*.72);
    lead.morphTargetInfluences[0]=1-insert;
    // Hold the camera outside the lower cable while the two lips meet.
    const dive=phase(p,.44,.55)*(1-phase(p,.80,.823));
    const open=1.22*phase(p,.30,.32)+1.18*phase(p,.32,.44)+6.1*phase(p,.44,.55);
    const close=1.26*phase(p,.82,.827)+1.2*phase(p,.827,.851)+6.04*phase(p,.851,.857);
    zoomRadius.value=T.MathUtils.lerp(cableRadius,.088,travel*(1-arrive));
    pairs.visible=p>.30&&p<.857;
    split.value=cutaway.visible=p>.30&&p<.857;
    panels.forEach(peel=>peel(open-close,1-phase(dive,.48,.90)));
    const station=clamp((p-.57)/.20,0,1)*(projects.length-1);
    const packetY=-4.6-.8*phase(p,.44,.54)-station*.82;
    lumen.visible=cutaway.visible;
    traces.forEach((g,i)=>{
      if(inspecting||reduced)g.animate?.(time);
      g.position.set(0,-5.4-i*.82,3);
      g.rotation.x=-Math.PI/2;
      const reveal=phase(p,.29+i*.012,.43+i*.012)*(1-phase(p,.79,.86));
      g.scale.setScalar(reveal*Math.min(1,camera.aspect*(w>700?.52:.96)));
      g.visible=p>=.54 && p<.801 && reveal>.001;
    });
    noteScreens.forEach((s,i)=>{s.visible=p>=.99&&i===noteIndex;});
    const extension=phase(p,.89,.985);
    const pull=phase(extension,0,.60);
    drawer.position.z=.04+1.38*pull;
    slides.forEach(slide=>{slide.position.z=.06+.79*pull;});
    lid.rotation.x=T.MathUtils.lerp(Math.PI/2,-.12,phase(extension,.62,1));
    const target=V(.16,1.58,.67).lerp(V(0,-4.6-5*phase(p,.57,.77),3),travel).lerp(V(0,-14.15-.29*extension,.8+.9*extension),arrive);
    const offset=V(1.95,1.02,4.6).lerp(V(.008,.018,.50),travel).lerp(V(.55,.55,4.6),arrive);
    if(camera.aspect<1) offset.multiplyScalar(Math.min(1.65,1/camera.aspect));
    if(pan>0){
      const shift=phase(pan,0,1);
      target.x=spacing*pan;
      target.z=T.MathUtils.lerp(target.z,.85,shift);
      offset.lerp(V(.47,2.44,Math.max(5.56,3.55/camera.aspect)),shift);
      const printing=phase(pan,skills.length,skills.length+1);
      const sway=shift*(1-printing);
      offset.x+=view.x*.15*sway;
      offset.y+=view.y*.09*sway;
      target.y+=.18*sway-.50*printing;
      target.z+=.34*printing;
      offset.lerp(V(.22,.35,Math.max(3.95,3.36/camera.aspect)),printing);
    }
    if(drop>0){
      const down=phase(drop,0,1);
      target.lerp(V(printer.position.x,-20.4,1.12),down);
      offset.lerp(V(0,0,Math.max(4.25,5.14/camera.aspect)),down);
      // Project the HTML anchor hit areas onto the physical socket pitch.
      const pitch=.56*h/(2*offset.z*Math.tan(camera.fov*Math.PI/360));
      canvas.parentElement.style.setProperty("--pitch",pitch+"px");
    }
    camera.position.copy(target).add(offset).lerp(V(0,packetY+.22,3.004),dive);
    camera.up.set(0,1-dive,-dive).normalize();
    camera.lookAt(target.lerp(V(0,packetY,3),dive));
    // Frame the markers to the left and look down the gap between twisted pairs.
    upperLining.visible=dive>.995;
    pairs.rotation.y=0;
    if(w>700&&dive>0){
      const framing=phase(dive,.45,1);
      camera.setViewOffset(w,h,w*.20*framing,0,w,h);
      pairs.rotation.y=((-3-packetY-.22)*3.8/8-Math.PI/4)*framing;
    }else if(camera.view?.enabled)camera.clearViewOffset();
    renderer.render(world,camera);
  }
  return {render,pick,setScrolling,flipBadge(){flipped=!flipped;},dispose(){
    canvas.removeEventListener("pointermove",aim);
    canvas.removeEventListener("pointerleave",aim);
    cancelAnimationFrame(animation);
    const geometry=new Set(),materials=new Set();
    world.traverse(o=>{if(o.geometry)geometry.add(o.geometry); if(o.material)[o.material].flat().forEach(m=>materials.add(m));});
    geometry.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());hardware.dispose();renderer.dispose();
  }};
}
