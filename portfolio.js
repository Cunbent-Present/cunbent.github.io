const header = document.querySelector('header');
const toggle = header.querySelector('.toggle');
function menu(open) {
  header.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => menu(!header.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
function updateHeader() {
  header.classList.toggle('solid', scrollY > 16);
  document.querySelector('.sky').classList.toggle('reading', scrollY > innerHeight * 1.65);
}
addEventListener('scroll', updateHeader, {passive:true});
updateHeader();

const waves = document.querySelector('#waves');
function paintWaves() {
  const width = waves.clientWidth, height = waves.clientHeight;
  const density = Math.min(2, devicePixelRatio);
  waves.width = width * density;
  waves.height = height * density;
  const ctx = waves.getContext('2d');
  ctx.scale(density, density);
  const mobile = width <= 880;
  const field = Math.min(height, width * 1.13);
  function ribbon(x,t) {
    const phase = Math.PI * 2;
    const ridge = Math.sin((x * 1.24 + .17 - t * .08) * phase);
    const swell = Math.cos((x * 2.32 - t * .25) * phase);
    const rise = mobile ? .72 : .91 - .44 * x;
    return height * rise + field * (.135 * ridge + .055 * swell + (t - .5) * .27);
  }
  ctx.globalCompositeOperation = 'lighter';
  const gradient = ctx.createLinearGradient(0,0,width,0);
  gradient.addColorStop(0, mobile ? '#008bff9e':'#0073ff65');
  gradient.addColorStop(.35, mobile ? '#009dffb0':'#0084ff31');
  gradient.addColorStop(.62,'#008fffce');
  gradient.addColorStop(.84,'#22aaffb8');
  gradient.addColorStop(1,'#00aaffec');
  ctx.strokeStyle = gradient;
  for(let i=0;i<115;i++) {
    const t = i/114;
    ctx.beginPath();
    for(let x=-2;x<=width+3;x+=3) ctx.lineTo(x,ribbon(x/width,t));
    ctx.globalAlpha = .12 + .48 * Math.exp(-Math.abs(t-.42)*12);
    ctx.lineWidth = i === 48 ? 2 : .7;
    ctx.stroke();
  }
  // A diffuse glow behind the strands and fine points of light along them.
  for(let i=0;i<70;i++) {
    const x = i/69;
    const y = ribbon(x,.42);
    const size = field * .19;
    const g = ctx.createRadialGradient(x*width,y,0,x*width,y,size);
    g.addColorStop(0,'#0088ff');
    g.addColorStop(1,'#003aca00');
    ctx.globalAlpha = (mobile ? .048 : .012 + .08*x*x) * width / field;
    ctx.fillStyle = g;
    ctx.fillRect(x*width-size,y-size,size*2,size*2);
  }
  let seed=1234;
  function random() {
    seed=seed*16807%2147483647;
    return seed/2147483647;
  }
  for(let i=0;i<width*2;i++) {
    const x=random(), y=ribbon(x,random())+(random()-.5)*field*.5;
    ctx.globalAlpha=random()*(mobile ? .62 : .1+.7*x);
    ctx.fillStyle=i%59?'#46b2ff':'#ff974f';
    ctx.beginPath();
    ctx.arc(x*width,y,.28+random()**5*1.2,0,Math.PI*2);
    ctx.fill();
  }
}
new ResizeObserver(paintWaves).observe(waves);

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const dust = document.querySelector('#dust');
const pen = dust.getContext('2d');
const stars = Array.from({length:180}, (_,index) => ({
  x:Math.random(), y:Math.random(), phase:Math.random()*Math.PI*2,
  size:.5+Math.random()**3*1.7, warm:index%13===0
}));
let width, height, dustFrame, previous=0, elapsed=0;
function sizeDust() {
  width=dust.clientWidth;
  height=dust.clientHeight;
  const density=Math.min(devicePixelRatio,1.5);
  dust.width=width*density;
  dust.height=height*density;
  pen.setTransform(density,0,0,density,0,0);
  renderSky();
}
function renderSky() {
  pen.clearRect(0,0,width,height);
  for(const star of stars) {
    const phase=star.phase+elapsed*.77;
    const x=(star.x*width+elapsed*star.size*7)%width;
    const y=(star.y*height+height+Math.sin(phase)*14-elapsed*star.size*3%height)%height;
    pen.globalAlpha=.42+Math.sin(phase)*.31;
    pen.fillStyle=star.warm?'#ff944f':'#7ad8ff';
    pen.beginPath();
    pen.arc(x,y,star.size,0,Math.PI*2);
    pen.fill();
  }
  pen.globalAlpha=1;
}
function animateSky(now) {
  if(now-previous>=32) {
    if(previous) elapsed+=Math.min(now-previous,100)/1000;
    previous=now;
    renderSky();
  }
  dustFrame=requestAnimationFrame(animateSky);
}
function syncSky() {
  cancelAnimationFrame(dustFrame);
  previous=0;
  if(!motion.matches && !document.hidden) dustFrame=requestAnimationFrame(animateSky);
}
new ResizeObserver(sizeDust).observe(dust);
motion.addEventListener('change',syncSky);
document.addEventListener('visibilitychange',syncSky);
syncSky();

const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries) {
    if(!entry.isIntersecting) continue;
    entry.target.classList.add('revealed');
    reveal.unobserve(entry.target);
  }
});
document.querySelectorAll('.section h2,.project,.skills,.steps li,.services a').forEach(node=>reveal.observe(node));

for(const card of document.querySelectorAll('.services a')) {
  card.addEventListener('pointermove',event=>{
    if(motion.matches || event.pointerType!=='mouse') return;
    const bounds=card.getBoundingClientRect();
    const x=(event.clientX-bounds.left)/bounds.width-.5;
    const y=(event.clientY-bounds.top)/bounds.height-.5;
    card.style.transform='rotateY('+x*10+'deg) rotateX('+-y*9+'deg) translateZ(8px)';
  });
  card.addEventListener('pointerleave',()=>card.style.removeProperty('transform'));
}

const envelope=document.querySelector('.envelope');
const letter=document.querySelector('#letter');
envelope.addEventListener('click',()=>{
  const open=envelope.parentElement.classList.toggle('open');
  envelope.setAttribute('aria-expanded',String(open));
  envelope.setAttribute('aria-label',open?'Закрыть письмо':'Открыть письмо');
  letter.inert=!open;
});

const demo=document.querySelector('.particles iframe');
let inView=false, ready=false;
function syncDemo() {
  const active=inView && !document.hidden && !motion.matches;
  if(active && !demo.hasAttribute('src')) demo.src=demo.dataset.src;
  if(ready && location.origin!=='null') demo.contentWindow?.postMessage({portfolioParticlesVisible:active},location.origin);
  demo.hidden=!active || !ready;
}
new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;
  syncDemo();
}).observe(demo.parentElement);
demo.addEventListener('load',()=>{
  ready=!!demo.contentDocument?.querySelector('canvas[data-ready]');
  syncDemo();
});
document.addEventListener('visibilitychange',syncDemo);
motion.addEventListener('change',syncDemo);
