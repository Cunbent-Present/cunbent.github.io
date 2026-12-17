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
