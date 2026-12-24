(() => {
  const $ = selector => document.querySelector(selector);
  const canvas = $('canvas');
  function fallback() {
    document.body.classList.add('static');
    for(const selector of ['canvas','.controls','figcaption','#reset','.rail']) $(selector).hidden=true;
    $('#fallback').hidden=false;
    $('.tag').textContent='Концепт устройства';
    $('#description').textContent='Регулятор громкости. Для просмотра в 3D нужен браузер с WebGL 2.';
  }

  // Local files also work offline. Each batch stores XYZ, normal, finish index and triangle indices.
  async function unpack(T) {
    const bytes=Uint8Array.from(atob(window.orbitModel),c=>c.charCodeAt(0));
    delete window.orbitModel;
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const buffer=await new Response(stream).arrayBuffer();
    const view=new DataView(buffer);
    let offset=0;
    return Array.from({length:4},()=>{
      const count=view.getUint32(offset,true), length=view.getUint32(offset+4,true);
      offset+=8;
      const positions=new Float32Array(count*3), normals=new Int8Array(count*3), finishes=new Uint8Array(count);
      for(let i=0;i<count;i++,offset+=10) {
        for(let j=0;j<3;j++){
          positions[3*i+j]=view.getInt16(offset+2*j,true)/16384;
          normals[3*i+j]=view.getInt8(offset+6+j);
        }
        finishes[i]=view.getUint8(offset+9);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(positions,3));
      geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
      geo.setAttribute('finish',new T.BufferAttribute(finishes,1));
      const indices=new Uint16Array(buffer,offset,length);
      offset+=length*2;
      geo.setIndex(new T.BufferAttribute(indices,1));
      return geo;
    });
  }

  // Cache soft contact shadows on the solder mask. No per-frame shadow pass.
  function boardShadows(T) {
    const map=document.createElement('canvas');
    map.width=map.height=512;
    const ctx=map.getContext('2d');
    ctx.fillStyle='white';ctx.fillRect(0,0,512,512);
    ctx.translate(256,256);ctx.scale(200,-200);
    ctx.fillStyle='rgba(0,0,0,.58)';
    function shadow(x,y,w,h,blur){
      ctx.filter='blur('+blur+'px)';
      ctx.fillRect(x-w/2+.009,y-h/2-.016,w,h);
    }
    shadow(0,0,.62,.58,9);
    shadow(0,-.666,.39,.39,5);
    shadow(0,.96,.44,.21,6);
    shadow(-.41,.82,.265,.16,4);
    shadow(.39,.81,.25,.13,4);
    for(const sign of [-1,1]){
      shadow(sign*.77,.04,.25,.32,5);
      shadow(sign*.56,-.53,.39,.105,3);
      shadow(sign*.48,-.72,.24,.106,3);
      shadow(sign*.685,.44,.12,.33,3);
      shadow(sign*.97,-.23,.12,.27,3);
      shadow(sign*.71,-.344,.2,.13,3);
    }
    return new T.CanvasTexture(map);
  }
  function surface(T) {
    // RGB is in display space. W sets how strongly each surface reflects the studio.
    const finishes=[
      [.70,.75,.81,.84],[.94,.96,1,1],[.115,.145,.19,.62],[.036,.05,.07,.03],
      [.105,.132,.165,.06],[.73,.81,.86,.15],[.022,.323,.244,.10],[.07,.49,.343,.13],
      [.52,.47,.25,.23],[.74,.78,.82,.8],[.94,.66,.28,.55],[.93,.98,1,.02],
      [.72,.5,.31,.24],[.93,.90,.81,.06],[.38,.87,1,-1],[.54,1,.86,-1],
      [.86,.90,.97,.92],[.86,.90,.97,.92],[.07,.09,.13,.08]
    ].map(v=>new T.Vector4(...v));
    return new T.ShaderMaterial({
      uniforms:{palette:{value:finishes},occlusion:{value:boardShadows(T)}},
      vertexShader:`
        attribute float finish;
        uniform vec4 palette[19];
        varying vec4 tint;
        varying vec3 N,local;
        varying float face,boardMask;
        void main(){
          tint=palette[int(finish)];
          face=finish==17.0 && normal.y>.99?1.0:0.0;
          boardMask=(finish==6.0 || finish==7.0)?1.0:0.0;
          N=normalMatrix*normal;
          local=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec4 tint;
        varying vec3 N,local;
        varying float face,boardMask;
        uniform sampler2D occlusion;
        float softbox(float x,float c,float width){
          float q=(x-c)/width;
          return 1./(1.+q*q);
        }
        void main(){
          if(tint.a<0.){gl_FragColor=vec4(tint.rgb,1.);return;}
          vec3 n=normalize(N);
          vec3 r=reflect(vec3(0.,0.,-1.),n);
          float fresnel=1.-abs(n.z);
          float left=softbox(r.x,-.8,.14);
          float right=softbox(r.x,.67,.105);
          float panel=.28+.20*r.y+.18*(1.-r.z)+.48*left+.41*right;
          float diffuse=.65+.35*max(0.,dot(n,vec3(-.45,.75,.48)));
          float light=mix(diffuse,panel,tint.a);
          float glare=.12*left+.13*right+.25*fresnel*fresnel;
          if(face>.5){
            vec2 uv=normalize(local.xz+vec2(.0001));
            float sweep=dot(uv,normalize(vec2(n.y+.5,n.x+.42)));
            float grain=fract(sin(dot(floor(local.xz*450.),vec2(12.9,78.2)))*1347.6);
            light=.44+.58*sweep*sweep+.038*grain+.009*sin(length(local.xz)*284.);
            glare=.05;
          }
          vec3 color=tint.rgb*light+vec3(.84,.93,1.)*glare*tint.a;
          if(boardMask>.5) color*=texture2D(occlusion,vec2(local.x,-local.z)/2.56+.5).r;
          gl_FragColor=vec4(color,1.);
        }`
    });
  }

  async function start(){
    const T=window.THREE;
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!context || !T) return fallback();
    const geometries=await unpack(T);
    const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    const scene=new T.Scene(), camera=new T.OrthographicCamera(-3,3,3,-3,3,25);
    camera.position.z=12;
    const tilt=new T.Group(), model=new T.Group();
    scene.add(tilt);tilt.add(model);
    const material=surface(T);
    const [base,cap,board,details]=geometries.map(geo=>new T.Mesh(geo,material));
    model.add(base,board,cap);board.add(details);
    const shadow=new T.Mesh(new T.PlaneGeometry(5.2,5.2),new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      vertexShader:`varying vec2 coord;void main(){coord=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 coord;void main(){gl_FragColor=vec4(0.,.012,.025,.88*(1.-smoothstep(.34,1.,dot(coord,coord))));}`
    }));
    shadow.rotation.x=-Math.PI/2;shadow.position.y=-.02;base.add(shadow);

    const calm=matchMedia('(prefers-reduced-motion: reduce)');
    const stops=[...document.querySelectorAll('.rail button')];
    const labels=['Настольный регулятор громкости','Ручка, плата с энкодером и основание','Энкодер передаёт угол поворота контроллеру'];
    const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
    const smooth=x=>clamp(x)**2*(3-2*clamp(x));
    let frame=0,last=0,yaw=0,pitch=0,drag=null,range=0,progress=0,target=0,section=-1;
    let hoverX=0,hoverY=0,aimX=0,aimY=0;
    let w=0,h=0,quality=1,slow=0,fast=0;
    const rail=$('.rail nav');
    function schedule(){
      if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);
    }
    function setResolution(){
      const pixelBudget=innerWidth<=800?740000:1560000;
      const dpr=Math.min(Math.max(1.25,devicePixelRatio),2.5,Math.sqrt(pixelBudget/(w*h)));
      renderer.setSize(Math.round(w*dpr*quality),Math.round(h*dpr*quality),false);
    }
    function size(){
      range=calm.matches?0:Math.max(0,$('.scroll').offsetHeight-$('.viewer').offsetHeight);
      if(range) target=2*clamp(scrollY/range);
      if(canvas.clientWidth!==w||canvas.clientHeight!==h){
        w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight);
        quality=1;setResolution();
      }
      schedule();
    }
    function updateUI(step){
      if(section===step)return;
      section=step;
      stops.forEach((button,i)=>{
        if(i===step) button.setAttribute('aria-current','step');
        else button.removeAttribute('aria-current');
      });
      $('#description').textContent=labels[step];
      $('#split span').textContent=step?'Собрать':'Разобрать';
      $('#split').setAttribute('aria-pressed',String(!!step));
      $('.hint').firstChild.textContent=step===2?'Листайте вверх ':'Листайте вниз ';
      $('.hint svg').style.transform=step===2?'rotate(180deg)':'';
    }
    function draw(ms){
      frame=0;
      const gap=ms-last;
      last=ms;
      // Only measure successive animation frames; an idle pause is not a slow frame.
      if(gap>0&&gap<180){
        slow=gap>21?slow+1:Math.max(0,slow-1);
        fast=gap<18?fast+1:0;
        if(slow>=6&&quality>.59){quality=Math.max(.58,quality*.8);slow=0;setResolution()}
        if(fast>75&&quality<1){quality=Math.min(1,quality+.12);fast=0;setResolution()}
      }else slow=fast=0;
      const dt=clamp(gap,1,48);
      const remaining=target-progress;
      progress=calm.matches||Math.abs(remaining)<.001?target:progress+remaining*(1-Math.exp(-dt/80));
      const hoverEase=1-Math.exp(-dt/110);
      hoverX+=(aimX-hoverX)*hoverEase;
      hoverY+=(aimY-hoverY)*hoverEase;
      const open=smooth(progress), zoom=smooth((progress-1.10)/.90);
      const slide=smooth((progress-1)/.70);
      const closeup=progress>=1.70;
      const angle=.677-.29*open+.72*zoom;
      tilt.rotation.x=clamp(angle+pitch+hoverY,.22,1.42);
      model.rotation.y=yaw+hoverX-.29*(1-open);
      model.position.y=-.86-1.53*open+.12*zoom;
      cap.rotation.y=-.51+open+.8*slide;
      // Exit the frame vertically, including at steep viewing angles.
      const distance=slide*Math.max(5,3*h/w);
      const depth=distance*Math.sin(tilt.rotation.x);
      cap.position.set(depth*Math.sin(model.rotation.y),distance*Math.cos(tilt.rotation.x),-depth*Math.cos(model.rotation.y));
      base.position.copy(cap.position).negate();
      cap.position.y+=3.12*open;
      board.position.y=1.55*smooth((progress-.10)/.9);
      board.visible=progress>.012;
      details.visible=progress>.055;
      base.visible=cap.visible=!closeup;
      const vertical=4.52+2.07*open-3.75*zoom;
      const horizontal=4.55+.1*open-1.83*zoom;
      const scale=.5*Math.max(vertical/h,horizontal/w);
      camera.left=-w*scale;camera.right=w*scale;
      camera.top=h*scale;camera.bottom=-h*scale;
      camera.updateProjectionMatrix();
      rail.style.setProperty('--progress',String((1+progress)/3));
      updateUI(Math.round(progress));
      renderer.render(scene,camera);
      if(progress!==target||Math.abs(hoverX-aimX)>.0005||Math.abs(hoverY-aimY)>.0005)schedule();
    }
    function go(step){
      if(range)window.scrollTo({top:range*step/2,behavior:'instant'});
      target=step;
      pitch=0;
      if(step===2)yaw=0;
      schedule();
    }
    stops.forEach((b,i)=>b.onclick=()=>go(i));
    $('#split').onclick=()=>go(section===0?1:0);
    $('#reset').onclick=()=>{pitch=yaw=hoverX=hoverY=aimX=aimY=0;schedule()};
    const finishes=material.uniforms.palette.value;
    const colors=[[.86,.90,.97],[.26,.29,.36],[.12,.41,.9]];
    const choices=[...document.querySelectorAll('.finish')];
    choices.forEach((button,i)=>button.onclick=()=>{
      choices.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      $('#color').textContent=button.getAttribute('aria-label');
      for(const id of [16,17])finishes[id].set(...colors[i],.92);
      finishes[18].set(...(i?[.97,.98,1]:[.07,.09,.13]),.08);
      if(section===2)go(1);
      schedule();
    });
    function rotate(x,y){
      yaw+=x;pitch=clamp(pitch+y,-.42,.35);schedule();
    }
    canvas.addEventListener('pointerdown',e=>{
      if(drag||e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);drag=e;
    });
    canvas.addEventListener('lostpointercapture',()=>drag=null);
    canvas.addEventListener('pointerleave',()=>{
      if(drag)return;
      aimX=aimY=0;schedule();
    });
    canvas.addEventListener('pointermove',e=>{
      if(!drag){
        if(e.pointerType==='mouse'&&!calm.matches){
          const box=canvas.getBoundingClientRect();
          aimX=((e.clientX-box.left)/box.width-.5)*.32;
          aimY=((e.clientY-box.top)/box.height-.5)*.18;
          schedule();
        }
        return;
      }
      if(e.pointerId!==drag.pointerId)return;
      rotate((e.clientX-drag.clientX)*.011,e.pointerType==='touch'?0:(e.clientY-drag.clientY)*.006);
      drag=e;
    });
    canvas.addEventListener('keydown',e=>{
      const dir={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,-.1],ArrowDown:[0,.1]}[e.key];
      if(dir){e.preventDefault();rotate(...dir)}
    });
    window.addEventListener('scroll',()=>{
      if(range){target=clamp(scrollY/range)*2;schedule()}
    },{passive:true});
    new ResizeObserver(size).observe(canvas);
    calm.addEventListener('change',size);
    document.addEventListener('visibilitychange',schedule);
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('#fallback').hidden=false});
    canvas.addEventListener('webglcontextrestored',()=>{$('#fallback').hidden=true;size()});
    size();
    progress=target;
    $('#fallback').hidden=true;
  }
  start().catch(error=>{console.error(error);fallback()});
})();
