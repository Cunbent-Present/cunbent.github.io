// Draw the distant, middle and near bands once, then composite their motion.
(() => {
  const field=document.querySelector('#crystals');
  const bands=[...field.children];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let seed;
  function random(){
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  function crystal(ctx,x,y,r,opacity){
    const warm=random()>.978;
    const colors=warm?['#ffb457','#fa6326','#b64724','#ff9442']:['#75dbff','#1997eb','#0959b4','#39bbff'];
    const tilt=random()*.8-.4;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(tilt);
    ctx.scale(r,r);
    const mid=random()*.8-.4;
    const corners=[[0,-1.4],[.94,0],[0,1.4],[-.94,0]];
    ctx.globalAlpha=opacity;
    for(let i=0;i<4;i++){
      ctx.fillStyle=colors[i];
      ctx.beginPath();
      ctx.moveTo(mid,.29);
      ctx.lineTo(...corners[i]);
      ctx.lineTo(...corners[(i+1)%4]);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  function build(){
    seed=764;
    const w=bands[0].clientWidth,h=bands[0].clientHeight;
    const density=Math.min(1.4,devicePixelRatio,1750/w);
    const mobile=field.clientWidth<=880;
    const layers=bands.map(canvas=>{
      canvas.width=w*density;
      canvas.height=h*density;
      const ctx=canvas.getContext('2d');
      ctx.scale(density,density);
      return ctx;
    });
    for(let i=0;i<Math.min(1950,w*1.45);i++){
      const u=random(),depth=random()**2.45;
      const y=.24+.76*depth+.055*Math.sin(u*16+depth*5)+.032*Math.cos(u*27-depth*4)+.1*(random()-.5);
      const r=Math.min(1.2,h/500)*(1.1+random()*1.25+depth*12)*(.55+random()*.64);
      const opacity=(mobile?.78:.18+.7*Math.min(1,u*1.17))*(.16+depth*.71);
      crystal(layers[depth<.21?0:depth<.55?1:2],u*w,y*h,r,opacity);
    }
  }
  new ResizeObserver(build).observe(field);
  let release;
  function ripple(event){
    if(reduced.matches)return;
    const dx=event.clientX/innerWidth-.5;
    const dy=event.clientY/innerHeight-.5;
    field.style.transform='translate('+dx*4+'%,'+dy*4+'%)';
  }
  addEventListener('pointermove',event=>{if(event.pointerType==='mouse')ripple(event)},{passive:true});
  addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse' || reduced.matches)return;
    field.style.transform='translateY(-3%)';
    clearTimeout(release);
    release=setTimeout(()=>field.style.transform='',550);
  },{passive:true});
})();

// Only the logo uses a WebGL surface, sized to the logo itself.
(() => {
  const T=window.THREE;
  const mark=document.querySelector('#monogram');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(!T || matchMedia('(max-width:880px)').matches)return;
  let renderer,view=false,frame,previous=0,t=0;
  mark.hidden=false;
  function init(){
    try {
      renderer=new T.WebGLRenderer({canvas:mark,alpha:true,antialias:true,powerPreference:'low-power'});
    } catch {
      mark.hidden=true;
      return;
    }
    renderer.setSize(460,324,false);
    createLogo();
  }
  let renderLogo;
  function createLogo(){
    // A polished, bevelled version of the open C from the header.
    const studio = new T.Scene();
    const lens = new T.PerspectiveCamera(34,460/324,.1,40);
    lens.position.z=7.9;
    const logo = new T.Group();
    studio.add(logo);
    const shape = new T.Shape();
    shape.moveTo(1.26,.54);
    shape.bezierCurveTo(1.26,1.12,1.04,1.32,.46,1.32);
    shape.lineTo(-.45,1.32);
    shape.bezierCurveTo(-1.06,1.32,-1.32,1.03,-1.32,.44);
    shape.lineTo(-1.32,-.44);
    shape.bezierCurveTo(-1.32,-1.03,-1.06,-1.32,-.45,-1.32);
    shape.lineTo(.46,-1.32);
    shape.bezierCurveTo(1.04,-1.32,1.26,-1.12,1.26,-.54);
    shape.lineTo(.69,-.54);
    shape.quadraticCurveTo(.69,-.78,.37,-.78);
    shape.lineTo(-.36,-.78);
    shape.quadraticCurveTo(-.74,-.78,-.74,-.4);
    shape.lineTo(-.74,.4);
    shape.quadraticCurveTo(-.74,.78,-.36,.78);
    shape.lineTo(.37,.78);
    shape.quadraticCurveTo(.69,.78,.69,.54);
    shape.closePath();
    const inset = new T.Shape();
    inset.moveTo(.42,-.12); inset.lineTo(1.3,-.12);
    inset.lineTo(1.3,.12); inset.lineTo(.42,.12); inset.closePath();
    function metal(path,depth,warm){
      const geometry=new T.ExtrudeGeometry(path,{
        depth, bevelEnabled:true,bevelSize:.07,bevelThickness:.075,bevelSegments:6,curveSegments:18
      });
      geometry.translate(0,0,-depth/2);
      geometry.applyMatrix4(new T.Matrix4().set(1,.2,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1));
      const gloss=new T.ShaderMaterial({
        uniforms:{warm:{value:warm}},
        vertexShader:`
          varying vec3 N, P;
          void main(){
            N=normalMatrix*normal;
            P=(modelViewMatrix*vec4(position,1.)).xyz;
            gl_Position=projectionMatrix*vec4(P,1.);
          }`,
        fragmentShader:`
          uniform float warm;
          varying vec3 N, P;
          void main(){
            vec3 n=normalize(N), ray=normalize(P), r=reflect(ray,n);
            float rim=pow(1.-abs(dot(n,ray)),2.);
            float h=r.y+.42*r.x+.24*sin(r.z*5.);
            float f=.49+.28*sin(5.*h)+.21*r.y;
            vec3 base=mix(vec3(.006,.056,.26),vec3(.48,.94,1.),f);
            base=mix(base,mix(vec3(.91,.17,.02),vec3(1.,.66,.23),f),warm);
            float shine=.8*exp(-abs(h-.5)*18.)+.65*exp(-abs(h+.47)*31.);
            gl_FragColor=vec4(base+shine+rim*.45,1.);
          }`
      });
      const mesh=new T.Mesh(geometry,gloss);
      logo.add(mesh);
      return mesh;
    }
    metal(shape,.6,0);
    const dash=metal(inset,.68,1);
    const orbit=new T.Group();
    const ring=new T.Mesh(new T.TorusGeometry(2.25,.009,8,180),new T.MeshBasicMaterial({color:0x68d4ff,transparent:true,opacity:.7}));
    const bead=new T.Mesh(new T.SphereGeometry(.09,24,16),new T.MeshBasicMaterial({color:0xff893e}));
    orbit.add(ring,bead);
    studio.add(orbit);
    let angle=0, drag=null, inertial=0;
    mark.addEventListener('pointerdown',e=>{
      if(e.button!==0) return;
      drag=e.clientX;
      mark.setPointerCapture(e.pointerId);
    });
    mark.addEventListener('pointermove',e=>{
      if(drag===null || !mark.hasPointerCapture(e.pointerId)) return;
      inertial=(e.clientX-drag)*.014;
      angle+=inertial;
      drag=e.clientX;
      requestDraw();
    });
    mark.addEventListener('lostpointercapture',()=>{drag=null;});
  renderLogo=(dt)=>{
    if(drag===null && !reduced.matches){
      angle+=inertial;
      inertial*=Math.exp(-dt*8);
    }
    logo.rotation.set(.23+.19*Math.cos(t*.75),angle-.36+.46*Math.sin(t*.82),-.08);
    dash.position.z=.17+.21*Math.sin(t*1.6);
    orbit.rotation.set(1.13,.23*Math.sin(t*.58),-.38+.14*Math.cos(t*.9),'ZXY');
    bead.position.set(2.25*Math.cos(t),2.25*Math.sin(t),0);
    renderer.render(studio,lens);
  };
  }
  function requestDraw(){
    if(view && !document.hidden && !frame && renderLogo) frame=requestAnimationFrame(draw);
  }
  function draw(now){
    frame=0;
    if(!view || document.hidden)return;
    if(!reduced.matches && now-previous<40)return requestDraw();
    const dt=Math.min(.08,(now-previous)*.001);
    previous=now;
    if(!reduced.matches)t+=dt;
    renderLogo(dt);
    if(!reduced.matches)requestDraw();
  }
  let start;
  new IntersectionObserver(([entry])=>{
    clearTimeout(start);
    view=entry.isIntersecting;
    if(view && !renderer){
      start=setTimeout(()=>{init();requestDraw()},300);
    }else requestDraw();
  }).observe(mark);
  reduced.addEventListener('change',requestDraw);
  document.addEventListener('visibilitychange',requestDraw);
})();
