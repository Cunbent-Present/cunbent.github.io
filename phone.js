(() => {
  'use strict';
  const T = window.THREE;
  if (!T) return;
  const story = document.querySelector('.story');
  const stage = document.querySelector('.stage');
  const model = document.querySelector('#model');
  const canvas = model.querySelector('canvas');
  const copy = document.querySelector('.intro');
  const cue = document.querySelector('.scroll');
  const breakdown = document.querySelector('.exploded');
  const labels = [...breakdown.querySelectorAll('li')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer;
  try {
    renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'low-power'});
  } catch {
    // Use the same artwork on browsers where hardware rendering is unavailable.
    renderer = null;
  }
  const world = new T.Scene();
  const camera = new T.PerspectiveCamera(27,1,.1,100);
  camera.position.z = 15;
  const phone = new T.Group();
  world.add(phone);
  const layers = labels.map(() => new T.Group());
  phone.add(...layers);
  const [display,board,battery,body] = layers;

  function texture(w,h,paint) {
    const image = document.createElement('canvas');
    image.width=w;
    image.height=h;
    paint(image.getContext('2d'),w,h);
    const map = new T.CanvasTexture(image);
    map.anisotropy = renderer ? Math.min(8,renderer.capabilities.getMaxAnisotropy()) : 1;
    return map;
  }
  function box(ctx,x,y,w,h,r,color,stroke) {
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fillStyle=color;
    ctx.fill();
    if(stroke) {
      ctx.lineWidth=2;
      ctx.strokeStyle=stroke;
      ctx.stroke();
    }
  }
  function disc(ctx,x,y,r,color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x,y,r,0,Math.PI*2);
    ctx.fill();
  }
  function label(ctx,str,x,y,size,color='#fff',weight=500) {
    ctx.font=weight+' '+size+'px Onest,Arial,sans-serif';
    ctx.fillStyle=color;
    ctx.fillText(str,x,y);
  }
  function mapArt(ctx) {
    ctx.fillStyle='#0c2045';
    ctx.fillRect(0,0,720,1540);
    ctx.save();
    ctx.translate(352,700);
    ctx.rotate(-.46);
    let seed=42;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let y=-900;y<950;y+=92) {
      for(let x=-850;x<850;x+=128) {
        box(ctx,x,y,119,84,7,'#102954','#26426c');
        for(let i=0;i<9;i++) {
          const shade=random()>.75?'#1d3a65':'#18345e';
          box(ctx,x+8+i%3*35,y+7+Math.floor(i/3)*24,12+random()*23,10+random()*11,2,shade);
        }
      }
    }
    const river = new Path2D('M-820 110 Q-280 405 -130 278 T420 120 Q550 152 810 -30');
    for(const [width,color] of [[126,'#286db1'],[115,'#034889'],[85,'#064581']]) {
      ctx.strokeStyle=color;
      ctx.lineWidth=width;
      ctx.stroke(river);
    }
    for(const d of ['M-810 -570 L-290 -90 L90 -90 L255 230 L800 455','M-850 -278 H205 Q335 -278 335 -150 V875','M-199 -900 V-295 L-73 8 V620','M-810 45 H-150 Q60 45 90 -90 L620 -675','M-470 -790 V810','M-450 590 Q230 600 210 410 V-820','M-720 400 L520 398 L700 470']) {
      const road=new Path2D(d);
      for(const [width,color] of [[19,'#0d2248'],[12,'#365c8f'],[7,'#284a77']]) {
        ctx.strokeStyle=color;
        ctx.lineWidth=width;
        ctx.stroke(road);
      }
    }
    ctx.shadowBlur=16;
    ctx.shadowColor='#008cff';
    ctx.strokeStyle='#39bdff';
    ctx.lineJoin='round';
    ctx.lineWidth=8;
    ctx.stroke(new Path2D('M-199 -550 V-295 L-115 -90 H0 V0'));
    ctx.restore();
    label(ctx,'Казань',82,506,42,'#a4badb',650);
    label(ctx,'ЦЕНТР',435,859,17,'#87aad1');
    for(const [x,y] of [[100,755],[560,420],[600,960],[390,345],[155,927],[620,655]]) {
      disc(ctx,x,y,22,'#21bbff45');
      disc(ctx,x,y,12,'#8bdfff');
      disc(ctx,x,y,8,'#009aff');
    }
    const halo=ctx.createRadialGradient(352,692,12,352,692,223);
    halo.addColorStop(0,'#068effaa');
    halo.addColorStop(1,'#008cff00');
    disc(ctx,352,692,223,halo);
    for(const radius of [78,139]) {
      ctx.beginPath();
      ctx.ellipse(352,703,radius,radius*.48,0,0,Math.PI*2);
      ctx.strokeStyle='#64ddffd9';
      ctx.lineWidth=3;
      ctx.stroke();
    }
    disc(ctx,352,700,17,'#c5eeff');
    const pin=ctx.createLinearGradient(275,520,427,680);
    pin.addColorStop(0,'#ffc678');
    pin.addColorStop(.42,'#ff8039');
    pin.addColorStop(1,'#fb4216');
    ctx.fillStyle=pin;
    ctx.fill(new Path2D('M352 693 C327 659 271 603 271 560 A81 81 0 1 1 433 560 C433 604 378 657 352 693Z'));
    disc(ctx,352,560,31,'#fff');
  }
  function screenArt(ctx) {
    mapArt(ctx);
    const shade=ctx.createLinearGradient(0,0,0,400);
    shade.addColorStop(0,'#07132c');
    shade.addColorStop(.54,'#091933');
    shade.addColorStop(1,'#07132c00');
    ctx.fillStyle=shade;
    ctx.fillRect(0,0,720,400);
    label(ctx,'9:41',65,63,29,'white',650);
    box(ctx,260,22,200,53,30,'#01030a');
    disc(ctx,428,48,15,'#0f1522');
    disc(ctx,429,46,8,'#142c51');
    disc(ctx,432,43,3,'#4073a9');
    for(let i=0;i<4;i++) box(ctx,534+10*i,53-5*i,6,9+5*i,3,'white');
    box(ctx,603,39,46,23,6,'#ffffff55','#ffffff');
    box(ctx,607,43,35,15,3,'white');
    box(ctx,651,46,4,9,2,'white');
    disc(ctx,65,158,27,'#0297de');
    disc(ctx,65,158,10,'#fff');
    label(ctx,'Точка',109,178,61,'#fff',720);
    for(let i=0;i<3;i++) box(ctx,610,139+i*14,55-i*6,5,3,'#f6fcff');
    box(ctx,34,228,652,85,38,'#142d53f5','#3a5677');
    disc(ctx,80,267,16,'#afc6df');
    disc(ctx,80,267,12,'#142d53');
    ctx.fillStyle='#afc6df';
    ctx.save();ctx.translate(91,278);ctx.rotate(.8);ctx.fillRect(0,-2,16,4);ctx.restore();
    label(ctx,'Поиск организаций',126,282,31,'#bcd2ed');
    box(ctx,20,1030,680,490,58,'#0a1933','#304768');
    box(ctx,301,1054,118,7,4,'#536681');
    label(ctx,'Рядом с вами',62,1143,47,'white',660);
    label(ctx,'Казань',525,1142,30,'#68cdff');
    for(const [i,name,category,dist] of [[0,'Утро','Кофейня','240 м'],[1,'Линия','Студия красоты','510 м']]) {
      const y=1190+i*137;
      box(ctx,64,y,98,98,29,i?'#173e6a':'#442e31');
      if(i) {
        for(let j=0;j<5;j++) disc(ctx,113+Math.cos(j*1.257)*17,y+49+Math.sin(j*1.257)*17,12,'#59caff');
      } else {
        disc(ctx,133,y+49,12,'#ff9b60');
        disc(ctx,133,y+49,7,'#442e31');
        box(ctx,87,y+33,42,36,[3,3,15,15],'#ff9b60');
        box(ctx,85,y+73,50,4,2,'#ff9b60');
      }
      label(ctx,name,188,y+40,35,'#fff',640);
      label(ctx,category,188,y+83,27,'#9eb3d3');
      label(ctx,dist,552,y+60,28,'#d7e6ff');
    }
    box(ctx,241,1496,238,8,4,'white');
    const glass=ctx.createLinearGradient(40,700,650,970);
    glass.addColorStop(0,'#90bfff18');
    glass.addColorStop(.5,'#ffffff04');
    glass.addColorStop(.52,'#00000000');
    glass.addColorStop(1,'#3173d014');
    ctx.fillStyle=glass;
    ctx.fillRect(0,0,720,1540);
  }
  function circuit(ctx) {
    ctx.fillStyle='#0d2633';
    ctx.fillRect(0,0,720,1540);
    for(let i=0;i<145;i++) {
      const x=(i*93)%654+26, y=(i*113)%1470+20;
      ctx.strokeStyle=i%3?'#386674':'#ac8b4c';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(x+36,y-36);
      ctx.lineTo(x+36,y-165);
      ctx.stroke();
      disc(ctx,x,y,4,'#e4bb71');
    }
    for(let j=0;j<5;j++) for(let i=0;i<3;i++) {
      const x=40+i*220,y=66+j*288;
      for(let k=0;k<12;k++) {
        box(ctx,x+k*14,y,7,202,1,'#c2a56f');
        box(ctx,x-14,y+18+k*14,193,6,2,'#d9be80');
      }
      box(ctx,x,y+12,170,177,9,'#142338','#728696');
      box(ctx,x+12,y+25,146,148,6,'#27394b');
      for(let k=0;k<7;k++) box(ctx,x+k*26,y+224,17,32,3,'#b8b7af');
    }
    box(ctx,152,551,416,410,24,'#718297','#d1e1f0');
    box(ctx,171,571,378,370,14,'#111d31','#020718');
    label(ctx,'CPU',242,795,102,'#b7d0e3',650);
  }
  function cell(ctx) {
    const gradient=ctx.createLinearGradient(0,0,720,50);
    ['#090f19','#263344','#0f1928','#192636'].forEach((c,i)=>gradient.addColorStop(i/3,c));
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,720,1540);
    for(let i=0;i<76;i++) box(ctx,38+i*8.5,28,4,1490,2,'#00000028');
    box(ctx,0,82,720,69,0,'#c28027');
    box(ctx,0,1395,720,54,0,'#c28027');
    ctx.fillStyle='#dce7f6';
    ctx.fill(new Path2D('M410 350 L212 686 H350 L290 956 L514 587 H381 Z'));
    label(ctx,'Li-ion',216,1136,111,'#dce7f6',600);
    for(let i=0;i<64;i++) box(ctx,95+i*8.3,1220,2+(i%3)*2,72,1,'#b4c4db');
  }

  // Studio reflections for the rounded metal and glass edges.
  const silver = texture(512,512,(ctx,w,h)=>{
    const reflection=ctx.createLinearGradient(0,0,100,h);
    ['#061330','#adc9ea','#f7fbff','#537ca3','#081634','#265188','#c1ddff','#1d467b','#040918','#46668d','#fcffff','#637d9b','#bddbff','#112e64'].forEach((c,i)=>reflection.addColorStop(i/13,c));
    ctx.fillStyle=reflection;
    ctx.fillRect(0,0,w,h);
  });
  const steel = new T.MeshMatcapMaterial({matcap:silver});
  const graphite = new T.MeshMatcapMaterial({matcap:silver,color:0x4e6790});
  const cobalt = new T.MeshMatcapMaterial({matcap:silver,color:0x3696f3});
  const black = new T.MeshBasicMaterial({color:0x020511});
  function rounded(w,h,r) {
    const s=new T.Shape(), x=w/2, y=h/2;
    s.moveTo(-x+r,-y);
    s.lineTo(x-r,-y);
    s.absarc(x-r,-y+r,r,-Math.PI/2,0);
    s.lineTo(x,y-r);
    s.absarc(x-r,y-r,r,0,Math.PI/2);
    s.lineTo(-x+r,y);
    s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);
    s.lineTo(-x,-y+r);
    s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);
    return s;
  }
  function slab(parent,w,h,r,depth,z,material,bevel=.012) {
    const shape=rounded(w-bevel*2,h-bevel*2,r-bevel);
    const geo=new T.ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:12});
    geo.translate(0,0,-depth/2);
    const part=new T.Mesh(geo,material);
    part.position.z=z;
    parent.add(part);
    return part;
  }
  function panel(parent,w,h,r,z,paint) {
    const geo=new T.ShapeGeometry(rounded(w,h,r),18);
    const {uv,position}=geo.attributes;
    for(let i=0;i<uv.count;i++) uv.setXY(i,position.getX(i)/w+.5,position.getY(i)/h+.5);
    const face=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture(720,1540,paint)}));
    face.position.z=z;
    parent.add(face);
  }
  slab(display,2.26,4.7,.355,.079,.137,steel);
  slab(display,2.228,4.666,.34,.014,.189,black);
  panel(display,2.122,4.55,.29,.212,screenArt);
  slab(board,2.14,4.52,.3,.035,.071,graphite);
  panel(board,2.11,4.49,.29,.103,circuit);
  for(const x of [-.92,.92]) for(const y of [-2,2]) {
    const screw=new T.Mesh(new T.CylinderGeometry(.055,.055,.03,24),steel);
    screw.rotation.x=Math.PI/2;
    screw.position.set(x,y,.108);
    board.add(screw);
  }
  slab(battery,1.95,3.94,.17,.07,-.016,graphite,.018);
  panel(battery,1.916,3.9,.15,.039,cell);
  for(let i=0;i<2;i++) slab(battery,.23,.17,.04,.04,-.012,steel).position.set(.39+i*.34,2.02,-.012);
  slab(body,2.28,4.72,.36,.286,-.094,steel,.035);
  slab(body,2.218,4.66,.33,.016,.08,cobalt);
  slab(body,2.09,4.53,.29,.015,.096,new T.MeshMatcapMaterial({matcap:silver,color:0x639cec}));
  for(const [x,y,length] of [[-1.14,1.29,.21],[-1.14,.76,.42],[-1.14,.21,.42],[1.14,.49,.68]]) {
    const key=slab(body,.08,length,.035,.057,-.169,steel,.009);
    key.position.set(x,y,-.084);
  }
  for(const y of [-1.72,1.74]) for(const x of [-1.138,1.138]) {
    const antenna=new T.Mesh(new T.BoxGeometry(.014,.035,.284),black);
    antenna.position.set(x,y,-.094);
    body.add(antenna);
  }
  for(const [x,y] of [[-.61,1.78],[-.61,1.17],[-.03,1.49]]) {
    for(const [radius,z,material] of [[.26,.014,steel],[.218,.046,black],[.13,.07,cobalt],[.104,.085,black]]) {
      const lens=new T.Mesh(new T.CylinderGeometry(radius,radius,.03,48),material);
      lens.rotation.x=Math.PI/2;
      lens.position.set(x,y,z+.099);
      body.add(lens);
    }
  }
  const mobile=matchMedia('(max-width:880px)');
  const compactLayout=matchMedia('(max-width:880px) and (min-height:561px), (max-width:559px)');
  const flat=renderer ? null : canvas.getContext('2d');
  if(!renderer && !flat) return;
  function drawFlat(group,x,y,scale,rotation) {
    const front=group.children.find(child => child.material.map);
    const w=group===battery ? 1.94 : 2.25;
    const h=group===battery ? 3.95 : 4.7;
    flat.save();
    flat.translate(x,y);
    flat.rotate(-rotation.z);
    flat.scale(scale*Math.cos(rotation.y),scale*Math.cos(rotation.x));
    flat.transform(1,rotation.x*.22,0,1,0,0);
    box(flat,-w/2-.055,-h/2,w+.05,h,.32,'#799fd0');
    box(flat,-w/2,-h/2,w,h,.3,'#020917');
    if(front) {
      box(flat,-w/2+.055,-h/2+.055,w-.11,h-.11,.27,'#081839');
      flat.clip();
      flat.drawImage(front.material.map.image,-w/2+.055,-h/2+.055,w-.11,h-.11);
    } else {
      box(flat,-1.09,-2.3,2.18,4.6,.26,'#15488c');
      for(const [cx,cy] of [[-.68,-1.88],[-.68,-1.27],[-.12,-1.57]]) {
        disc(flat,cx,cy,.25,'#89b8f4');
        disc(flat,cx,cy,.22,'#000b20');
        disc(flat,cx,cy,.09,'#235385');
      }
    }
    flat.restore();
  }
  const clamp=v=>Math.max(0,Math.min(1,v));
  function ease(value) {
    const t=clamp(value);
    return t*t*(3-2*t);
  }
  let width,height,view,progress=0,frame=0,visible=true;
  let mouseX=0,mouseY=0,tiltX=0,tiltY=0;
  let restX,restY,startScale,endScale;
  function resize() {
    width=stage.clientWidth;
    height=stage.clientHeight;
    const rect=stage.getBoundingClientRect();
    const item=model.getBoundingClientRect();
    const small=mobile.matches;
    story.style.setProperty('--stage-height',height+'px');
    story.style.setProperty('--extra',Math.max(0,height-innerHeight)+'px');
    stage.style.top=Math.min(0,innerHeight-height)+'px';
    canvas.style.width=width+'px';
    canvas.style.height=height+'px';
    canvas.style.left=(rect.left-item.left)+'px';
    canvas.style.top=(rect.top-item.top)+'px';
    const density=Math.min(small?1.6:2,devicePixelRatio);
    if(renderer) {
      renderer.setPixelRatio(density);
      renderer.setSize(width,height,false);
    } else {
      canvas.width=width*density;
      canvas.height=height*density;
      flat.scale(density,density);
    }
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    view=height/(2*camera.position.z*Math.tan(camera.fov*Math.PI/360));
    restX=small?0:item.width*.255;
    restY=small?item.top-rect.top+item.height*.49-height/2:height*.022;
    startScale=(small?Math.min(item.height*.82,width*.71):Math.min(height*.695,width*.47,800))/4.7;
    endScale=(compactLayout.matches ? Math.min(innerHeight*.256,width*.55) : Math.min(innerHeight*.46,width*.335))/4.7;
    onScroll();
  }
  function onScroll() {
    const distance=-story.getBoundingClientRect().top - Math.max(0,height-innerHeight);
    progress=clamp(distance/(story.offsetHeight-height)*1.17);
    requestDraw();
  }
  function requestDraw() {
    if(!frame && visible && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function draw() {
    frame=0;
    const small=compactLayout.matches;
    const t=reduced.matches ? Number(progress>.5) : progress;
    const spread=ease((t-.23)/.76);
    const move=ease(t/.79);
    const introAlpha=1-ease(t/.36);
    copy.style.opacity=cue.style.opacity=introAlpha;
    copy.inert=cue.inert=introAlpha<.1;
    copy.style.transform='translateY('+(-45*(1-introAlpha))+'px)';
    breakdown.style.opacity=ease((t-.62)/.31);
    breakdown.style.visibility=t>.62?'visible':'hidden';
    const scale=startScale+(endScale-startScale)*move;
    const targetY=(height-innerHeight)/2+Math.min(innerHeight,height)*(small ? .071 : .053);
    const centerY=restY+(targetY-restY)*move;
    phone.position.set(restX*(1-move)/view,-centerY/view,0);
    phone.scale.setScalar(scale/view);
    tiltX+=(mouseX-tiltX)*.115;
    tiltY+=(mouseY-tiltY)*.115;
    const sway=(1-spread)*(reduced.matches?0:1);
    const angle=-.215+move*.245;
    const rotation=new T.Euler(-.11+tiltY*.118*sway,.26+move*.28+tiltX*.17*sway,angle,'ZXY');
    if(flat) flat.clearRect(0,0,width,height);
    for(let i=layers.length-1;i>=0;i--) {
      const group=layers[i];
      const column=small?i%2:i;
      const row=small?Math.floor(i/2):0;
      const gap=small?width*.425:Math.min(width*.218,390);
      const x=(column-(small ? .5 : 1.5))*gap;
      const y=small?(row-.5)*Math.min(innerHeight*.368,width*.85):0;
      group.position.set(x*spread/scale,-y*spread/scale,-i*Math.sin(spread*Math.PI)*.22);
      group.rotation.copy(rotation);
      if(flat) drawFlat(group,width/2+restX*(1-move)+x*spread,height/2+centerY+y*spread,scale,rotation);
      const line=small?16:Math.min(65,height*.065);
      const tag=labels[i];
      tag.style.left=(model.clientWidth/2+x)+'px';
      tag.style.top=(height/2+targetY+y+endScale*2.15+line)+'px';
      tag.style.setProperty('--leader',line+'px');
    }
    renderer?.render(world,camera);
    if(Math.abs(tiltX-mouseX)+Math.abs(tiltY-mouseY)>.002) requestDraw();
  }
  stage.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse'||reduced.matches)return;
    mouseX=e.clientX/width*2-1;
    mouseY=e.clientY/height*2-1;
    requestDraw();
  });
  stage.addEventListener('pointerleave',()=>{
    mouseX=mouseY=0;
    requestDraw();
  });
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    story.classList.remove('live');
    copy.inert=false;
    copy.removeAttribute('style');
    breakdown.style.visibility='hidden';
    visible=false;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    story.classList.add('live');
    visible=true;
    resize();
  });
  story.classList.add('live');
  addEventListener('scroll',onScroll,{passive:true});
  new ResizeObserver(resize).observe(stage);
  addEventListener('resize',resize);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    requestDraw();
  }).observe(story);
  document.addEventListener('visibilitychange',requestDraw);
  reduced.addEventListener('change',requestDraw);
  resize();
})();
