const $ = selector => document.querySelector(selector);
const main = $('main'), cover = $('.cover'), loader = $('.loading');
const scene = $('.scene'), names = $('.names'), pair = $('.pair');
const band = $('.band'), glint = $('.glint');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => n * n * (3 - 2 * n);
const phase = (n, start, duration) => ease(clamp((n - start) / duration));
history.scrollRestoration = 'manual';

const venue = {
  coordinates: [16.5433614, 81.4828809],
  url: 'https://www.google.com/maps/place/Nirmala+Devi+A%2FC+Function+Hall/@16.5433614,81.4828809,17z/data=!4m6!3m5!1s0x3a362d65504fee5f:0x4a65c427afab7fd1!8m2!3d16.5433614!4d81.4828809!16s%2Fg%2F11f6g3cvcz'
};
$('.pin').href = $('.maps').href = venue.url;
let map, zoom;
function startMap() {
  if (!window.L) return;
  map = L.map('map', {zoomControl:false, dragging:false, keyboard:false, scrollWheelZoom:false,
    touchZoom:false, doubleClickZoom:false, boxZoom:false, zoomAnimation:false, attributionControl:false});
  L.control.attribution({prefix:false}).addTo(map);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom:19
  }).addTo(map);
}

// The gift opens with a spray of gold and rose sparks.
for (let i = 0; i < 28; i++) {
  const star = document.createElement('i');
  const angle = i * Math.PI * 2 / 28;
  const radius = 14 + Math.random() * 30;
  star.style.setProperty('--x', Math.cos(angle)*radius+'vmin');
  star.style.setProperty('--y', Math.sin(angle)*radius+'vmin');
  star.style.color = ['#e89925','#cb4468','#fffef6'][i%3];
  star.textContent = '✦';
  $('.bloom').append(star);
}

const canvas = $('.celebration'), ctx = canvas.getContext('2d');
const petals = Array.from({length: 120}, (_, i) => ({
  x: Math.random(), delay: Math.random()*3.6, fall: 3.7+Math.random()*2.3,
  tilt: Math.random()*Math.PI, size: 5+Math.random()*8,
  color: ['#e47385','#f8afaf','#cb234f','#ffd69a','#e59f26'][i%5]
}));
function celebrate(t) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const dpr = Math.min(2,devicePixelRatio);
  if (canvas.width !== Math.round(w*dpr) || canvas.height !== Math.round(h*dpr)) {
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  ctx.clearRect(0,0,w,h);
  // Golden radial bursts on either side of the couple, behind their hands.
  for (let i=0;i<6;i++) {
    const age = ((t-i*.72)%4.32)/1.8;
    if (age<0 || age>1) continue;
    const x=w*[.22,.78,.12,.88,.29,.69][i], y=h*[.46,.37,.6,.56,.34,.47][i];
    const reach = Math.min(w*.22,h*.19)*(1-(1-age)**3);
    for(let j=0;j<36;j++) {
      const a=2*Math.PI*j/36+i, r=reach*(j%2 ? 1 : .72);
      const dx=Math.cos(a)*r, dy=Math.sin(a)*r;
      ctx.beginPath();
      ctx.moveTo(x+dx*.86, y+dy*.86+age*age*38);
      ctx.lineTo(x+dx, y+dy+age*age*38);
      ctx.strokeStyle = j%3 ? '#d68a15' : '#e6527b';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 1-age;
      ctx.stroke();
    }
  }
  for (const p of petals) {
    const v = ((t-p.delay)%(p.fall+1.5))/p.fall;
    if (v<0 || v>1) continue;
    ctx.save();
    ctx.globalAlpha = .84 * (1-phase(v,.76,.24));
    ctx.translate(p.x*w+Math.sin(t*2+p.tilt*5)*w*.045, h*(v*1.16-.08));
    ctx.rotate(p.tilt+t*1.6);
    ctx.scale(p.size*(.6+.4*Math.cos(t*3+p.tilt)),p.size);
    ctx.fillStyle=p.color;
    ctx.beginPath();
    ctx.moveTo(0,-1);
    ctx.bezierCurveTo(1.25,-.2,.55,.95,0,1);
    ctx.bezierCurveTo(-.85,.55,-.8,-.75,0,-1);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha=1;
}

// The exchange runs once per document. Only the celebration repeats.
const meetingTime = 5.4, exchangeTime = 2.5;
const partyStart = meetingTime + exchangeTime;
let elapsed = 0, previousFrame, animation, distance;
function measure() {
  distance = Math.max(0,scene.clientWidth*.465 - pair.offsetWidth*.46);
}
function renderStory(t) {
  const approach = reduced.matches ? 1 : phase(t,.4,meetingTime-.4);
  const exchange = reduced.matches ? 1 : phase(t,meetingTime,exchangeTime);
  pair.style.setProperty('--gap', distance*(1-approach)+'px');
  pair.style.setProperty('--finger', (49.8+3.6*exchange)+'%');
  band.style.opacity = clamp(exchange*6);
  glint.style.opacity = Math.sin(exchange*Math.PI)*.9 + exchange*.24;
}
function animateStory(now) {
  animation = requestAnimationFrame(animateStory);
  const dt = previousFrame == null ? 0 : (now-previousFrame)/1000;
  // Once the hands meet, leave the couple still and draw only the canvas.
  const finished = elapsed >= partyStart;
  if (finished && previousFrame != null && dt < 1/30) return;
  previousFrame = now;
  elapsed += Math.min(dt,.12);
  if (!finished) renderStory(elapsed);
  if (elapsed >= partyStart) celebrate((elapsed-partyStart)*1.2);
}
function toggleStory() {
  const bounds = scene.getBoundingClientRect();
  const visible = Math.min(innerHeight,bounds.bottom) - Math.max(0,bounds.top);
  if (main.hidden || document.hidden || reduced.matches || visible < bounds.height*.65) {
    cancelAnimationFrame(animation);
    animation = null;
    previousFrame = null;
  } else if (!animation) {
    animation = requestAnimationFrame(animateStory);
  }
}
document.addEventListener('visibilitychange',toggleStory);

const date = $('.date'), venueSection = $('.venue');
$('.cue').onclick = () => {
  scene.focus({preventScroll:true});
  scene.scrollIntoView({block:'start',behavior:reduced.matches ? 'instant' : 'smooth'});
};
const [day,month,year] = document.querySelectorAll('.moment');
const [firstMark,secondMark] = document.querySelectorAll('.thread i');
function reveal(el, amount) {
  el.style.opacity = amount;
  el.style.transform = 'translateY('+(1-amount)*18+'px)';
}
// Keep the same point in the pinned date/map sequence when rotating or resizing.
// Small height-only changes are usually the phone's browser bar sliding away.
let viewport;
function syncViewport() {
  const height = scene.offsetHeight;
  if (viewport?.width === innerWidth && viewport.height === height) return;
  const stops = [0, scene.offsetTop, date.offsetTop, venueSection.offsetTop-height,
    venueSection.offsetTop, $('.end').offsetTop-height, $('.end').offsetTop];
  if (viewport && (viewport.width !== innerWidth || Math.abs(viewport.height-height) > height*.2)) {
    const {stops:old, y} = viewport;
    const end = old.findIndex(stop => stop > y);
    if (end > 0) {
      const progress = (y-old[end-1])/(old[end]-old[end-1]);
      scrollTo(0,stops[end-1]+progress*(stops[end]-stops[end-1]));
    } else if (end === -1) {
      scrollTo(0,stops.at(-1));
    }
  }
  viewport = {width:innerWidth,height,stops};
  measure();
  renderStory(elapsed);
  map?.invalidateSize({animate:false});
}
function paint() {
  pending = false;
  if (main.hidden) return;
  syncViewport();
  viewport.y = Math.max(0,scrollY);
  toggleStory();
  const box = date.getBoundingClientRect();
  const view = $('.dateScene').offsetHeight;
  const step = reduced.matches ? 1 : clamp(-box.top/Math.max(1,box.height-view));
  const arrival = reduced.matches ? 1 : phase(view-box.top,view*.52,view*.43);
  firstMark.style.setProperty('--draw',arrival);
  firstMark.style.opacity = arrival;
  reveal(day,phase(arrival,.4,.6));
  reveal(month,phase(step,0,.24));
  secondMark.style.opacity = phase(step,.2,.1);
  reveal(year,phase(step,.25,.23));
  secondMark.style.setProperty('--draw',phase(step,.44,.15));
  reveal($('.time'),phase(step,.52,.18));
  reveal($('.family'),phase(step,.64,.2));

  const bounds = venueSection.getBoundingClientRect();
  if (bounds.top < innerHeight*1.4 && bounds.bottom > 0) {
    if (!map) startMap();
    const fraction = reduced.matches ? 1 : clamp(-bounds.top/Math.max(1,bounds.height-innerHeight));
    const next = 7+Math.round(10*clamp(fraction*1.22));
    if (map && next!==zoom) {
      zoom=next;
      map.setView(venue.coordinates,zoom,{animate:false});
    }
  }
}
let pending = false;
function schedule() {
  if (!pending) { pending=true; requestAnimationFrame(paint); }
}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
reduced.addEventListener('change',()=>{
  if (main.hidden) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  viewport=null;
  schedule();
});

const wait = ms => new Promise(resolve=>setTimeout(resolve,ms));
function setProgress(value) {
  $('.percent').textContent = value+'%';
  $('progress').value = value;
}
$('.open').onclick = async () => {
  if (cover.inert || !main.hidden) return;
  cover.inert = true;
  scrollTo(0,0);
  cover.classList.add('opening');
  if (!reduced.matches) await wait(1250);
  cover.hidden = true;
  cover.classList.remove('opening');
  setProgress(0);
  loader.hidden = false;
  await wait(300);
  const start = performance.now();
  await new Promise(resolve=>{
    function update(now) {
      const amount = clamp((now-start)/(reduced.matches ? 700 : 2750));
      setProgress(Math.floor(amount*100));
      if (amount<1) requestAnimationFrame(update);
      else resolve();
    }
    requestAnimationFrame(update);
  });
  await wait(380);
  loader.hidden=true;
  main.hidden=false;
  names.focus({preventScroll:true});
  previousFrame=null;
  viewport=null;
  paint();
};
$('.replay').onclick=()=>{
  main.hidden=true;
  toggleStory();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  cover.inert=false;
  cover.hidden=false;
  scrollTo(0,0);
  $('.open').focus();
};

const target=Date.parse($('time').dateTime);
function tick() {
  const seconds=Math.max(0,Math.ceil((target-Date.now())/1000));
  const values=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60];
  document.querySelectorAll('.counter b').forEach((el,i)=>el.textContent=String(values[i]).padStart(2,'0'));
  if (!seconds) $('.end h2').textContent='Our engagement';
}
tick();
setInterval(tick,1000);
