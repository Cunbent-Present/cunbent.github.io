(() => {
  const T = window.THREE;
  const canvas = document.querySelector('#crystals');
  const mark = document.querySelector('#monogram');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (!T) return;
  let renderer;
  try {
    renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'});
  } catch { return; } // The ribbons and drifting lights are drawn independently.
  renderer.autoClear = false;
  const field = new T.Scene();
  const camera = new T.PerspectiveCamera(60,1,.1,36);
  const uniforms = {
    clock:{value:0}, travel:{value:0}, focus:{value:new T.Vector2(.5,.7)},
    strength:{value:0}, reading:{value:0}, slim:{value:0}
  };
  // One instanced draw for the whole sea. Each crystal has a different tilt and phase.
  const surface = new T.InstancedBufferGeometry().copy(new T.OctahedronGeometry(1));
  const material = new T.ShaderMaterial({
    transparent:true, uniforms,
    vertexShader:`
      attribute vec4 cell;
      uniform float clock, travel, strength, reading, slim;
      uniform vec2 focus;
      varying vec4 tint;
      mat2 turn(float a) {
        float c=cos(a), s=sin(a);
        return mat2(c,s,-s,c);
      }
      void main(){
        float z=3.0+mod(cell.y-travel,24.0);
        float x=cell.x+(focus.x-.5)*.65*strength;
        float phase=clock*.81;
        float ridge=sin(.68*x+.49*z-phase)+.5*sin(.76*z-.49*x+phase*1.3);
        float height=-3.3+.71*ridge+.12*sin(phase*1.9+cell.z*43.0);
        vec3 p=vec3(x,height,-z);
        vec4 clip=projectionMatrix*vec4(p,1.);
        vec2 uv=.5+.5*clip.xy/clip.w;
        vec2 delta=(uv-focus)*vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.);
        float lift=exp(-dot(delta,delta)*25.)*strength;
        p.y+=lift*1.4;
        float size=(.044+.066*cell.z)*mix(.85,1.25,lift);
        vec3 v=position*vec3(.85,1.32,.85);
        vec3 n=normal;
        mat2 spin=turn(cell.w*26.+clock*(.27+cell.z)*.83+lift);
        mat2 tilt=turn(.44*sin(clock+cell.w*16.)+.26*ridge);
        v.xz=spin*v.xz; v.xy=tilt*v.xy;
        n.xz=spin*n.xz; n.xy=tilt*n.xy;
        gl_Position=projectionMatrix*vec4(p+v*size,1.);
        float light=clamp(dot(normalize(n),normalize(vec3(-.48,.85,.38)))*.5+.5,0.,1.);
        vec3 color=mix(vec3(.008,.14,.58),vec3(.1,.79,1.),light*light);
        if(cell.w>.979) color=mix(vec3(.97,.22,.03),vec3(1.,.72,.32),light);
        color+=pow(light,9.)*vec3(.76,.54,.29);
        float fade=(1.-smoothstep(17.,27.,z))*smoothstep(3.,4.35,z);
        float shade=smoothstep(.36,.68,uv.x)*(1.-slim);
        float alpha=mix(.34,.93,max(shade,slim))+.18*ridge+lift*.5;
        alpha=mix(alpha,.18+.085*ridge+.25*lift,reading);
        float horizon = 1.-smoothstep(.0,.48,uv.y-lift*.16);
        tint=vec4(color,fade*horizon*clamp(alpha,.08,1.));
      }`,
    fragmentShader:`
      varying vec4 tint;
      void main(){gl_FragColor=tint;}
    `
  });
  const sea = new T.Mesh(surface,material);
  sea.frustumCulled=false;
  field.add(sea);
  function grid(aspect) {
    const cells=[];
    let seed=764;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    const pitch=canvas.clientWidth<700?.51:.41;
    const extent=16*aspect+1;
    for(let y=0;y<24;y+=pitch){
      for(let x=-extent;x<extent;x+=pitch){
        cells.push(x+pitch*random(),y+pitch*random(),random(),random());
      }
    }
    surface.dispose();
    surface.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(cells),4));
    surface.instanceCount=cells.length/4;
  }

  // A polished, bevelled version of the open C from the header.
  const studio = new T.Scene();
  const lens = new T.PerspectiveCamera(34,1,.1,40);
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
  mark.hidden=false;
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
  const target=new T.Vector2(.5,.2);
  let power=0;
  addEventListener('pointermove',e=>{
    if(reduced.matches || e.pointerType!=='mouse') return;
    target.set(e.clientX/innerWidth,1-e.clientY/innerHeight);
    power=1;
  },{passive:true});
  let release;
  addEventListener('pointerdown',e=>{
    if(reduced.matches || e.pointerType==='mouse') return;
    target.set(e.clientX/innerWidth,1-e.clientY/innerHeight);
    uniforms.focus.value.copy(target);
    power=1;
    clearTimeout(release);
    release=setTimeout(()=>{power=0;},480);
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{power=0;});
  let width,height,previous=0,frame,view;
  function resize(){
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(1450000/(width*height))));
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    camera.updateProjectionMatrix();
    uniforms.slim.value=width<=880?1:0;
    grid(camera.aspect);
    requestDraw();
  }
  function draw(now){
    frame=null;
    if(document.hidden || !width) return;
    const reducedMotion=reduced.matches;
    if(!reducedMotion && now-previous<32) return requestDraw();
    const dt=Math.min(.06,(now-previous)*.001);
    previous=now;
    const t=uniforms.clock.value+=reducedMotion?0:dt;
    const ease=reducedMotion?1:1-Math.exp(-dt*5);
    uniforms.focus.value.lerp(target,ease);
    uniforms.strength.value+=((reducedMotion?0:power)-uniforms.strength.value)*ease;
    uniforms.reading.value+=(Math.min(1,scrollY/height*1.55)-uniforms.reading.value)*ease;
    uniforms.travel.value=reducedMotion?0:t*.46+scrollY/height*1.65;
    renderer.setViewport(0,0,width,height);
    renderer.clear();
    renderer.render(field,camera);
    if(view){
      const box=mark.getBoundingClientRect();
      lens.aspect=box.width/box.height;
      lens.updateProjectionMatrix();
      if(drag===null && !reducedMotion){
        angle+=inertial;
        inertial*=Math.exp(-dt*8);
      }
      logo.rotation.set(.23+.19*Math.cos(t*.75),angle-.36+.46*Math.sin(t*.82),-.08);
      dash.position.z=.17+.21*Math.sin(t*1.6);
      orbit.rotation.set(1.13,.23*Math.sin(t*.58),-.38+.14*Math.cos(t*.9),'ZXY');
      bead.position.set(2.25*Math.cos(t),2.25*Math.sin(t),0);
      renderer.clearDepth();
      renderer.setViewport(box.left,height-box.bottom,box.width,box.height);
      renderer.render(studio,lens);
    }
    if(!reducedMotion) requestDraw();
  }
  function requestDraw(){
    if(frame==null && !document.hidden) frame=requestAnimationFrame(draw);
  }
  new IntersectionObserver(([entry])=>{view=entry.isIntersecting;requestDraw();}).observe(mark);
  new ResizeObserver(resize).observe(canvas);
  addEventListener('scroll',requestDraw,{passive:true});
  reduced.addEventListener('change',requestDraw);
  document.addEventListener('visibilitychange',requestDraw);
})();
