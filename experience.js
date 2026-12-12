const heroModel = document.querySelector('#model');
const showcaseModel = document.querySelector('#showcase-model');
const motionReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const interpolate = (start, end, rate) => start + (end - start) * rate;

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#navigation');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
function updateScrollCue() {
  document.body.classList.toggle('has-scrolled', scrollY > 24);
}
window.addEventListener('scroll', updateScrollCue, {passive:true});
updateScrollCue();

const dialog = document.querySelector('#preise');
let dialogTrigger;
document.querySelectorAll('[data-open-prices]').forEach(link => link.addEventListener('click', event => {
  if (!dialog.showModal) return;
  event.preventDefault();
  dialogTrigger = link;
  dialog.showModal();
}));
dialog.addEventListener('close', () => {
  if (document.activeElement === document.querySelector('#warteliste h2')) return;
  const trigger = dialogTrigger?.getClientRects().length ? dialogTrigger : menu;
  trigger.focus({preventScroll:true});
});
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const {left,right,top,bottom} = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
});
const plan = document.querySelector('#demo-plan');
const color = document.querySelector('#demo-color');
const demoResult = document.querySelector('#demo-result');
document.querySelectorAll('[data-plan]').forEach(link => link.addEventListener('click', () => {
  plan.value = link.dataset.plan;
  color.value = finishes[selectedFinish].name;
  demoResult.textContent = '';
  if (dialog.open) {
    dialog.close();
    const heading = document.querySelector('#warteliste h2');
    heading.tabIndex = -1;
    heading.focus({preventScroll:true});
  }
}));
document.querySelector('#demo-submit').addEventListener('click', () => {
  demoResult.textContent = `Demo abgeschlossen: ${plan.value} · ${color.value}. Es wurde nichts gespeichert oder verschickt.`;
});
for (const select of [plan,color]) select.addEventListener('change', () => { demoResult.textContent = ''; });

const scenes = [...document.querySelectorAll('.scene')];
const galleryStatus = document.querySelector('#gallery-status');
let activeScene = 0;
function moveGallery(direction) {
  scenes[activeScene].hidden = true;
  activeScene = (activeScene + direction + scenes.length) % scenes.length;
  scenes[activeScene].hidden = false;
  galleryStatus.textContent = `${activeScene + 1} / ${scenes.length}`;
}
document.querySelectorAll('[data-gallery]').forEach(button => button.addEventListener('click', () => moveGallery(Number(button.dataset.gallery))));
let touchStart;
const gallery = document.querySelector('.gallery');
gallery.addEventListener('touchstart', event => {
  const {clientX,clientY} = event.touches[0];
  touchStart = [clientX,clientY];
}, {passive:true});
gallery.addEventListener('touchend', event => {
  if (!touchStart) return;
  const {clientX,clientY} = event.changedTouches[0];
  const dx = clientX - touchStart[0];
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(clientY - touchStart[1]) * 1.4) moveGallery(dx > 0 ? -1 : 1);
  touchStart = null;
}, {passive:true});

const steps = [...document.querySelectorAll('[data-step]')];
const panels = [...document.querySelectorAll('[data-panel]')];
const workflowFrames = [0,2,4];
const workflowPosters = ['off','on','sos'];
let workflowStep = 0;
let workflowAnimation = 0;
function renderWorkflow() {
  heroModel.poster = `./safeclick-how-${workflowPosters[workflowStep]}-640.webp`;
  heroModel.style.setProperty("--step-poster", "url(" + heroModel.poster + ")");
  if (!heroModel.loaded) return;
  cancelAnimationFrame(workflowAnimation);
  const from = heroModel.currentTime;
  const to = Math.min(heroModel.duration, workflowFrames[workflowStep]);
  if (motionReduced) {
    heroModel.currentTime = to;
    return;
  }
  const start = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - start) / 650);
    heroModel.currentTime = interpolate(from, to, progress * progress * (3 - 2 * progress));
    if (progress < 1) workflowAnimation = requestAnimationFrame(frame);
  }
  workflowAnimation = requestAnimationFrame(frame);
}
heroModel.addEventListener('load', () => {
  heroModel.animationName = 'Device workflow';
  heroModel.pause();
  renderWorkflow();
});
steps.forEach((button,index) => button.addEventListener('click', () => {
  workflowStep = index;
  steps.forEach((control,i) => control.setAttribute('aria-pressed',String(i === index)));
  panels.forEach((panel,i) => { panel.hidden = i !== index; });
  renderWorkflow();
}));
for (const viewer of [heroModel,showcaseModel]) {
  const showHelp = () => { viewer.parentElement.querySelector('.model-help').hidden = false; };
  viewer.addEventListener('error', showHelp);
  if (location.protocol === 'file:') showHelp();
}

const simulate = document.querySelector('#simulate');
simulate.addEventListener('click', () => {
  const alarm = document.querySelector('.message').classList.toggle('alarm');
  document.querySelector('#message-title').textContent = alarm ? 'SOS von deiner Vertrauensperson' : 'Standortfreigabe';
  document.querySelector('#message-text').textContent = alarm ? 'Deine Vertrauensperson hat im Beispiel ein SOS ausgelöst. Der Standort ist unten markiert.' : 'Eine Vertrauensperson teilt ihren Standort mit dir.';
  simulate.textContent = alarm ? 'Simulation zurücksetzen' : 'SOS simulieren';
});


const finishes={black:{name:'Schwarz',hex:'#3c3e40',metallic:.75,roughness:.58},rose:{name:'Rosé',hex:'#d3a198',metallic:.78,roughness:.52},silver:{name:'Silber',hex:null},blue:{name:'Stahlblau',hex:'#8fb8ce',metallic:.7,roughness:.55}};
let selectedFinish='silver',originalFinishes=[],lockHighlightTexture=null,lockHighlightPromise=null,finishRaf=0;
function finishColor(hex){return [...hex.slice(1).match(/../g).map(value=>{const c=parseInt(value,16)/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}),1]}
function updateColorName(label,name,animate){
 const previous=label.dataset.colorName||label.textContent.trim();label.dataset.colorName=name;
 if(previous===name){if(!label.querySelector('.color-label-text')){const text=document.createElement('span');text.className='color-label-text';text.textContent=name;label.replaceChildren(text)}return}
 const next=document.createElement('span');next.className='color-label-text';next.textContent=name;
 if(!animate||motionReduced){label.replaceChildren(next);return}
 const old=document.createElement('span');old.className='color-label-text';old.textContent=previous;old.setAttribute('aria-hidden','true');old.style.cssText='position:absolute;inset:0';label.replaceChildren(old,next);
 old.animate([{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-18px)'}],{duration:260,easing:'ease-out',fill:'forwards'}).finished.then(()=>old.remove()).catch(()=>{});
 next.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,easing:'cubic-bezier(.16,1,.3,1)'});
}
function applyFinish(animate=false){
 if(finishRaf)cancelAnimationFrame(finishRaf);finishRaf=0;
 const finish=finishes[selectedFinish];
 const materials=originalFinishes.map(({material,color,metallic,roughness})=>{const pbr=material.pbrMetallicRoughness;return{pbr,from:[...pbr.baseColorFactor],to:finish.hex?finishColor(finish.hex):color,fromMetal:pbr.metallicFactor,toMetal:finish.hex?(material.name.includes('textile')?0:finish.metallic):metallic,fromRough:pbr.roughnessFactor,toRough:finish.hex?(material.name.includes('textile')?.86:finish.roughness):roughness}});
 const highlight=(selectedFinish==='black'||selectedFinish==='blue')&&lockHighlightTexture;
 const locks=[heroModel,showcaseModel].map(viewer=>viewer.model?.materials.find(material=>material.name==='Aluminum with printed lock symbols')).filter(Boolean).map(material=>({material,from:[...material.emissiveFactor],to:highlight?[.32,.36,.40]:[0,0,0]}));
 if(highlight)locks.forEach(({material})=>material.emissiveTexture.setTexture(highlight));
 document.querySelectorAll('.color-swatch').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.color===selectedFinish)));
 document.querySelectorAll('.color-name').forEach(label=>updateColorName(label,finish.name,animate));
 const start=performance.now();
 function render(now){const progress=animate&&!motionReduced?Math.min(1,(now-start)/650):1,ease=progress*progress*(3-2*progress);
  materials.forEach(m=>{m.pbr.setBaseColorFactor(m.from.map((v,i)=>interpolate(v,m.to[i],ease)));m.pbr.setMetallicFactor(interpolate(m.fromMetal,m.toMetal,ease));m.pbr.setRoughnessFactor(interpolate(m.fromRough,m.toRough,ease))});
  locks.forEach(({material,from,to})=>{material.setEmissiveFactor(from.map((v,i)=>interpolate(v,to[i],ease)));if(progress===1&&!highlight)material.emissiveTexture.setTexture(null)});
  finishRaf=progress<1?requestAnimationFrame(render):0;
 }
 render(start);
}
function rememberFinishes(viewer){
 const materials=viewer.model.materials.filter(material=>material.name!=='Recessed dark hardware');
 originalFinishes.push(...materials.map(material=>({material,color:[...material.pbrMetallicRoughness.baseColorFactor],metallic:material.pbrMetallicRoughness.metallicFactor,roughness:material.pbrMetallicRoughness.roughnessFactor})));
 applyFinish();
 if(viewer===heroModel)prepareLockHighlight().catch(error=>console.error('Lock highlights failed',error));
}
for(const viewer of [heroModel,showcaseModel]){viewer.addEventListener('load',()=>rememberFinishes(viewer),{once:true});if(viewer.loaded)rememberFinishes(viewer)}

document.querySelectorAll('.color-swatch').forEach(button=>button.addEventListener('click',()=>{if(selectedFinish===button.dataset.color)return;selectedFinish=button.dataset.color;applyFinish(true)}));

// Only the printed glyph pixels receive a light gray contribution on dark finishes.
function prepareLockHighlight(){
 if(lockHighlightPromise)return lockHighlightPromise;
 lockHighlightPromise=(async()=>{
  const image=new Image();image.src='./collar-locks-source.png';await image.decode();
  const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  const context=canvas.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0);
  const pixels=context.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<pixels.data.length;i+=4){const value=Math.round(255*Math.max(0,Math.min(1,(155-pixels.data[i])/45)));pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=value;pixels.data[i+3]=255}
  context.putImageData(pixels,0,0);lockHighlightTexture=await heroModel.createTexture(canvas.toDataURL('image/png'));applyFinish();
 })();return lockHighlightPromise;
}


// Animate native disclosure panels while retaining summary keyboard behaviour.
document.querySelectorAll('.faq-group details').forEach(details=>{
 const summary=details.querySelector('summary');
 const content=document.createElement('div');
 content.className='spec-content';
 while(summary.nextSibling)content.append(summary.nextSibling);
 details.append(content);
 let animation=null,contentAnimation=null;
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 function sync(){details.dataset.expanded=String(details.open);summary.setAttribute('aria-expanded',String(details.open))}
 sync();
 summary.addEventListener('click',event=>{
  event.preventDefault();
  const expand=details.dataset.expanded!=='true';
  const startHeight=details.getBoundingClientRect().height;
  const startOpacity=details.open?getComputedStyle(content).opacity:'0';
  if(animation)animation.cancel();
  if(contentAnimation)contentAnimation.cancel();
  animation=contentAnimation=null;
  details.open=true;
  details.dataset.expanded=String(expand);
  summary.setAttribute('aria-expanded',String(expand));
  if(reducedMotion.matches){details.classList.remove('is-animating');details.open=expand;sync();return}
  const endHeight=details.getBoundingClientRect().height-(expand?0:content.getBoundingClientRect().height);
  const options={duration:320,easing:'cubic-bezier(.22,1,.36,1)'};
  animation=details.animate({height:[`${startHeight}px`,`${endHeight}px`]},options);
  contentAnimation=content.animate({opacity:[startOpacity,expand?'1':'0']},options);
  details.classList.add('is-animating');
  animation.onfinish=()=>{
   details.open=expand;
   details.classList.remove('is-animating');
   animation=contentAnimation=null;
   sync();
  };
 });
 details.addEventListener('toggle',()=>{if(!animation)sync()});
});
