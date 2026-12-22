import * as T from "three";
import {RoomEnvironment} from "three/examples/jsm/environments/RoomEnvironment.js";

// Bake the studio once. Only the hardware receives its reflections.
export function finishes(renderer, materials, textures, {shell,iron,black,orange}){
  const room=new RoomEnvironment();
  const generator=new T.PMREMGenerator(renderer);
  const studio=generator.fromScene(room,.04,.1,100,{size:128});
  room.dispose();generator.dispose();
  let seed=173;
  function noise(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  function surface(width,height,draw,color=false){
    const canvas=document.createElement("canvas");
    canvas.width=width;canvas.height=height;
    draw(canvas.getContext("2d"));
    const map=new T.CanvasTexture(canvas);
    if(color)map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    textures.push(map);
    return map;
  }
  const grain=surface(256,256,c=>{
    const pixels=c.createImageData(256,256);
    for(let k=0;k<pixels.data.length;k+=4){
      const value=125+noise()*105;
      pixels.data.set([value,value,value,255],k);
    }
    c.putImageData(pixels,0,0);
  });
  const brushed=surface(256,128,c=>{
    for(let y=0;y<128;y++){
      const v=76+Math.floor(noise()*100);
      c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect(0,y,256,1);
    }
  });
  function finish(color,metalness,roughness,roughnessMap,strength,bumpScale=0){
    const mat=new T.MeshStandardMaterial({color,metalness,roughness,roughnessMap,
      envMap:studio.texture,envMapIntensity:strength,bumpMap:bumpScale?grain:null,bumpScale});
    materials.set(color,mat);
  }
  finish(shell,.42,.85,grain,.66,.014);
  finish(iron,.62,.74,grain,.72,.011);
  finish(black,.12,.94,grain,.45);
  for(const color of [0xb4bab2,0x9ca5a4,0xc4cec7,0x9ca6a3,0x859b94])
    finish(color,.88,.75,brushed,1.32);
  const vent=surface(768,144,c=>{
    c.fillStyle="#101718";c.fillRect(0,0,768,144);
    const edge=c.createLinearGradient(0,0,0,144);
    edge.addColorStop(0,"#555f60");edge.addColorStop(.45,"#374143");edge.addColorStop(1,"#22292b");
    c.fillStyle=edge;c.fillRect(4,5,760,134);
    for(let row=0;row<6;row++)for(let x=18+row%2*11;x<756;x+=22){
      for(const [dy,color] of [[2,"#747e7c"],[0,"#060c0d"]]){
        c.beginPath();c.arc(x,22+20*row+dy,8,0,Math.PI*2);c.fillStyle=color;c.fill();
      }
    }
  },true);
  const grille=new T.MeshStandardMaterial({map:vent,metalness:.34,roughness:.56});
  const cord=new T.MeshStandardMaterial({color:orange,metalness:0,roughness:.65});
  const boot=new T.MeshStandardMaterial({color:orange,metalness:.04,roughness:.38,envMap:studio.texture,envMapIntensity:.28});
  return {grille,cord,boot,dispose:()=>studio.dispose()};
}
