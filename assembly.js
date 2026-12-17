// Four transparent renders of the phone, positioned separately in perspective.
(() => {
  const story=document.querySelector('.story');
  const stage=story.querySelector('.stage');
  const model=story.querySelector('#model');
  const copy=story.querySelector('.intro');
  const cue=story.querySelector('.scroll');
  const breakdown=story.querySelector('.exploded');
  const labels=[...breakdown.querySelectorAll('li')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=matchMedia('(max-width:880px)');
  const compact=matchMedia('(max-width:880px) and (min-height:561px), (max-width:559px)');
  const parts=[...model.querySelectorAll('.part')];
  const clamp=v=>Math.max(0,Math.min(1,v));
  function ease(v){
    const t=clamp(v);
    return t*t*(3-2*t);
  }
  let frame, visible=true, layout, mouseX=0, mouseY=0, tiltX=0, tiltY=0;
  function resize(){
    const w=stage.clientWidth, h=stage.clientHeight;
    const box=model.getBoundingClientRect();
    const offset=box.top-stage.getBoundingClientRect().top;
    const extra=Math.max(0,h-innerHeight);
    const small=compact.matches;
    const stacked=mobile.matches && small;
    const start=stacked?Math.min(box.height*.88,w*.75):Math.min(h*.74,w*.5,850);
    const end=small?Math.min(innerHeight*.27,w*.58):Math.min(innerHeight*.49,w*.35);
    const finalY=extra+Math.min(innerHeight,h)*(small?.571:.553);
    const line=small?14:Math.min(60,innerHeight*.054);
    const size=Math.max(start,end);
    const gap=small?w*.445:Math.min(w*.218,390);
    const positions=parts.map((_,i)=>({
      x:((small?i%2:i)-(small?.5:1.5))*gap,
      y:finalY+(small?(Math.floor(i/2)-.5)*Math.min(innerHeight*.364,w*.85):0)-offset
    }));
    story.style.setProperty('--stage-height',h+'px');
    story.style.setProperty('--extra',extra+'px');
    stage.style.top=-extra+'px';
    parts.forEach((part,i)=>{
      part.style.height=size+'px';
      labels[i].style.left=(box.width/2+positions[i].x)+'px';
      labels[i].style.top=(positions[i].y+offset+end*.455+line)+'px';
      labels[i].style.setProperty('--leader',line+'px');
    });
    layout={start,end,size,positions,extra,range:Math.max(1,story.offsetHeight-h),
      x:stacked?0:box.width*.255, y:box.height*(stacked?.49:.522)};
    requestDraw();
  }
  function requestDraw(){
    if(visible && !frame && !document.hidden) frame=requestAnimationFrame(draw);
  }
  function draw(){
    frame=0;
    if(!layout || !visible)return;
    const l=layout;
    const distance=-story.getBoundingClientRect().top-l.extra;
    const p=clamp(distance/l.range*1.17);
    const t=reduced.matches?Number(p>.5):p;
    const spread=ease((t-.23)/.76), move=ease(t/.79);
    const intro=1-ease(t/.36);
    copy.style.opacity=cue.style.opacity=intro;
    copy.inert=cue.inert=intro<.1;
    copy.style.transform='translateY('+(-45*(1-intro))+'px)';
    breakdown.style.opacity=ease((t-.62)/.31);
    breakdown.style.visibility=t>.62?'visible':'hidden';
    tiltX+=(mouseX-tiltX)*.16;
    tiltY+=(mouseY-tiltY)*.16;
    const sway=(1-spread)*(reduced.matches?0:1);
    const scale=(l.start+(l.end-l.start)*move)/l.size;
    const ry=move*14+tiltX*10*sway, rx=2-tiltY*7*sway;
    const rz=12.2-move*14;
    const orbit=Math.sin(spread*Math.PI);
    parts.forEach((part,i)=>{
      const x=l.x*(1-move)+l.positions[i].x*spread;
      const y=l.y+(l.positions[i].y-l.y)*move;
      const z=(1.5-i)*orbit*55;
      part.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) perspective(1300px) translateZ('+z+'px) rotateZ('+rz+'deg) rotateX('+rx+'deg) rotateY('+ry+'deg) scale('+scale+')';
    });
    if(sway && Math.abs(mouseX-tiltX)+Math.abs(mouseY-tiltY)>.005) requestDraw();
  }
  stage.addEventListener('pointermove',e=>{
    if(reduced.matches || e.pointerType!=='mouse')return;
    mouseX=e.clientX/innerWidth*2-1;
    mouseY=e.clientY/innerHeight*2-1;
    requestDraw();
  });
  stage.addEventListener('pointerleave',()=>{mouseX=mouseY=0;requestDraw()});
  story.classList.add('live');
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;requestDraw()}).observe(story);
  new ResizeObserver(resize).observe(stage);
  addEventListener('resize',resize);
  addEventListener('scroll',requestDraw,{passive:true});
  document.addEventListener('visibilitychange',requestDraw);
  reduced.addEventListener('change',requestDraw);
  resize();
})();
