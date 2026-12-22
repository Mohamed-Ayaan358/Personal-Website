// Static portrait for the rack badge.
export function avatar(c){
  const ink="#202630",skin="#bc7853";
  function draw(d,fill,stroke,width=4){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
    return p;
  }
  c.save();
  c.lineCap="round";c.lineJoin="round";
  c.fillStyle="#b8d3c7";c.fillRect(0,0,320,320);
  c.save();
  c.clip(draw("M25 320Q30 276 67 263L127 241H193L253 263Q290 276 295 320Z","#732f3b"));
  c.fillStyle="#e6c1a7";
  for(let x=46;x<300;x+=43)c.fillRect(x,246,8,75);
  for(const y of [271,309])c.fillRect(20,y,280,8);
  c.restore();
  draw("M127 207H193V251L160 294L127 251Z",skin);
  draw("M127 215H193V238Q175 265 127 247Z","#985337");
  draw("M127 234L97 254L120 290L138 273L160 296Z M193 234L223 254L200 290L182 273L160 296Z","#592b36");
  draw("M88 126C57 111 64 172 89 172L95 193Q102 211 137 232Q160 244 183 232Q218 211 225 193L231 172C256 172 263 111 232 126L229 65L94 66Z",skin);
  draw("M85 143L74 88Q69 57 96 44Q108 15 164 23Q202 29 215 20L211 35Q249 43 245 88L234 143H227L222 93L207 72Q178 82 118 71Q95 72 94 108L93 143Z",ink);
  draw("M104 115Q121 107 140 114 M180 114Q199 107 216 115",null,ink,6);
  draw("M89 128Q118 123 151 129L148 153Q146 162 135 162H106Q95 162 93 151Z M231 128Q202 123 169 129L172 153Q174 162 185 162H214Q225 162 227 151Z M151 134Q160 129 169 134",null,ink,6);
  for(const x of [122,198]){
    c.beginPath();c.ellipse(x,143,5,7,0,0,Math.PI*2);c.fillStyle=ink;c.fill();
  }
  draw("M159 149L153 172L164 173",null,"#955135",3);
  draw("M142 193Q160 202 178 193",null,"#572f2b",4);
  c.restore();
}
