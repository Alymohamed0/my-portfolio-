'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

const menu = $('.menu');
const navigation = $('#navigation');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => toggleMenu(!navigation.classList.contains('open')));
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navigation.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', e => { if (!e.target.closest('header')) toggleMenu(false); });
matchMedia('(min-width:821px)').addEventListener('change', () => toggleMenu(false));
const navLinks = $$('nav a');
const sections = navLinks.map(a => $(a.hash));
function markSection() {
  let active = sections.filter(section => section.getBoundingClientRect().top < innerHeight * .35).pop();
  if ($('#contact').getBoundingClientRect().top < innerHeight * .5) active = null;
  navLinks.forEach((a,i) => {
    const current = active === sections[i];
    a.classList.toggle('active',current);
    if (current) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
let waiting = false;
addEventListener('scroll', () => {
  if (!waiting) requestAnimationFrame(() => {markSection(); waiting = false;});
  waiting = true;
},{passive:true});
markSection();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('seen');
        observer.unobserve(entry.target);
      }
    });
  },{threshold:0.05});
  $$('.reveal').forEach(el => observer.observe(el));
}
for (let i=0;i<17;i++) {
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',`M -10 ${64+i*5} C 98 ${-82+i*10} 170 ${214-i*2} 265 ${84-i*3} S 420 ${34+i*10} 525 ${101-i*2}`);
  path.setAttribute('opacity',.3+i*.038);
  $('#waves').append(path);
}

// Only the rounded totals already visible in the public report images are used.
const breakdowns = {
  residence: {page:2,values:[['Rural',57.10],['Urban',42.90]],note:'Rural residents outnumber urban residents by about 15 million people.'},
  age: {page:5,values:[['0–14',31.73],['15–64',62.59],['65+',5.68]],note:'Nearly two thirds of the population are between 15 and 64 years old.'},
  gender: {page:6,values:[['Male',51.40],['Female',48.60]],note:'The report counts 54.44 million males and 51.47 million females.'}
};
const segments = $$('.segments button');
const circles = $$('.ring circle');
let selected = 'residence';
function draw(key) {
  selected = key;
  const group = breakdowns[key];
  segments.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.key === key)));
  const legend = $('.legend');
  legend.replaceChildren();
  let offset = 0;
  circles.forEach((circle,i) => {
    const part = group.values[i];
    const pct = part ? part[1] : 0;
    circle.style.strokeDasharray = Math.max(0,pct-.8)+' 100';
    circle.style.strokeDashoffset = -offset;
    offset += pct;
    if (!part) return;
    const row = document.createElement('div');
    const amount = document.createElement('b');
    amount.textContent = pct.toFixed(2)+'%';
    row.append(part[0],amount);
    legend.append(row);
  });
  $('.insight').textContent = group.note;
}
segments.forEach(button => button.addEventListener('click', () => draw(button.dataset.key)));
draw(selected);

// Pre-rendered views keep the Power BI model and spreadsheets off the public site.
const pages = [
  ['211947','Report index'],['211958','National overview'],['212007','Urbanization'],
  ['212016','Regional comparison'],['212026','Governorate statistics'],
  ['212035','Age groups'],['212044','Gender distribution'],['212100','Model builder preview']
];
const dialog = $('#report');
const list = $('#page-list');
const viewer = $('.viewer');
const zoom = $('#zoom');
const pageImage = $('#report-page');
const help = $('.help');
const instructions = help.textContent;
let page = 1;
pages.forEach(([,title],i) => list.add(new Option((i+1)+' / 8 · '+title,String(i))));
function magnify(on) {
  viewer.classList.toggle('zoomed',on);
  zoom.setAttribute('aria-label',on?'Fit to screen':'Zoom in');
  zoom.setAttribute('aria-pressed',String(on));
  zoom.textContent = on?'−':'＋';
  viewer.scrollTo(0,0);
}
function hotspot(i,x,y,w,h) {
  const button = document.createElement('button');
  button.setAttribute('aria-label','Open '+pages[i][1]);
  button.title = pages[i][1];
  Object.assign(button.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  button.addEventListener('click',() => {show(i);list.focus({preventScroll:true});});
  $('.hotspots').append(button);
}
function show(index) {
  page = (index + pages.length) % pages.length;
  help.textContent = page === 5
    ? 'The age chart shows the correct share for ages 65+ (5.68%). The original summary tile incorrectly reads 4.18%.'
    : instructions;
  magnify(false);
  list.value = String(page);
  const [file,title] = pages[page];
  pageImage.src = 'Projects/Screenshot%202025-08-16%20'+file+'.png';
  pageImage.alt = 'Egypt demographics Power BI report — '+title;
  $('#report-title').textContent = title;
  $('.hotspots').replaceChildren();
  if (page===0) {
    for(let i=0;i<6;i++) hotspot(i+1,7.2+i*14.72,2.1,13.1,16);
  } else if (page===7) hotspot(6,91,2,8,14);
  else {
    hotspot(0,.6,1.2,7.5,13);
    if (page===1) hotspot(2,91.3,3.6,8.6,13);
    else {hotspot(page+1,95.4,2.2,4.1,7);hotspot(page-1,95.4,9.5,4.1,7);}
  }
}
$('#open-report').addEventListener('click',() => {
  show(breakdowns[selected].page);
  dialog.showModal();
});
$('#close-report').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e => {
  if(e.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom) dialog.close();
});
$('#prev').addEventListener('click',()=>show(page-1));
$('#next').addEventListener('click',()=>show(page+1));
list.addEventListener('change',()=>show(Number(list.value)));
zoom.addEventListener('click',()=>magnify(!viewer.classList.contains('zoomed')));
dialog.addEventListener('keydown',e=>{
  if(e.target===list || viewer.classList.contains('zoomed')) return;
  if(e.key==='ArrowRight') show(page+1);
  if(e.key==='ArrowLeft') show(page-1);
});
let start;
viewer.addEventListener('touchstart',e=>{
  start = e.touches.length===1 && !viewer.classList.contains('zoomed') ? e.touches[0] : null;
},{passive:true});
viewer.addEventListener('touchend',e=>{
  if(!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) show(page+(dx<0?1:-1));
  start=null;
},{passive:true});
