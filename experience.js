/* Loading reflects the actual hero GLB download. Errors and timeouts never lock the page. */
const loader=document.querySelector('.page-loader'),loaderBar=loader.querySelector('span'),heroModel=document.querySelector('#model');
document.body.classList.add('is-loading');
let ready=false,progress=0;
function showProgress(value){progress=Math.max(progress,Math.min(1,value));loaderBar.style.transform=`scaleX(${progress})`;loader.setAttribute('aria-valuenow',Math.round(progress*100))}
function finishLoading(){if(ready)return;ready=true;showProgress(1);setTimeout(()=>{loader.classList.add('is-done');document.body.classList.remove('is-loading');document.dispatchEvent(new Event('site-ready'))},250)}
heroModel.addEventListener('progress',e=>showProgress(e.detail.totalProgress));heroModel.addEventListener('load',finishLoading,{once:true});heroModel.addEventListener('error',finishLoading,{once:true});if(heroModel.loaded)finishLoading();setTimeout(finishLoading,15000);

/* One persistent product: hero → enlarged story → reverse. */
const story=document.querySelector('.story'),cards=[...document.querySelectorAll('.glass-card')],slot=document.querySelector('.product'),heading=document.querySelector('.heading'),heroCopy=document.querySelector('.copy'),title=document.querySelector('h1'),brand=document.querySelector('.header-brand');
const workflow=document.querySelector('.workflow'),stepPanels=[...document.querySelectorAll('.workflow-panel')];
function trackTop(section){return section.parentElement.getBoundingClientRect().top+scrollY}
const heroPicker=document.querySelector('.hero-color-picker');
const specsSection=document.querySelector('.technical-specs'),showcaseSection=document.querySelector('.product-showcase'),showcaseModel=document.querySelector('#showcase-model');
function specsTop(){return specsSection.getBoundingClientRect().top+scrollY}
function showcaseScrollTop(){return showcaseSection.getBoundingClientRect().top+scrollY}
const lifestyle=document.querySelector('.lifestyle-stage'),lifestylePhoto=lifestyle.querySelector('.lifestyle-photo');
const lifestylePin=lifestyle.querySelector('.lifestyle-pin');
const lifestyleCopies=[...lifestyle.querySelectorAll('.lifestyle-copy')];
const slidePhotos=[...lifestyle.querySelectorAll('.lifestyle-frames img')];
// Load all carousel slides as the section approaches, including slides outside its horizontal clip.
function loadLifestylePhotos(){
 slidePhotos.forEach(photo=>{photo.loading='eager'});
}
if(!('IntersectionObserver' in window)){
 loadLifestylePhotos();
}else{
 const photoObserver=new IntersectionObserver(([entry])=>{
  if(!entry.isIntersecting)return;
  loadLifestylePhotos();
  photoObserver.disconnect();
 },{rootMargin:matchMedia('(width <= 760px)').matches?'750px 0px':'1500px 0px'});
 photoObserver.observe(lifestyle);
}

const slideButtons=[...lifestyle.querySelectorAll('[data-slide-step]')];
const slideCount=lifestyle.querySelector('.lifestyle-count');
let activeSlide=0, slideTouch=null, lastHorizontalWheel=-Infinity;
let carouselVisible=false, autoplayTimer;
const autoplayEnabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;

const slideBars=slidePhotos.map((photo,index)=>{
 const bar=document.createElement('button');
 bar.type='button';
 bar.setAttribute('aria-label',`Bild ${index+1} von ${slidePhotos.length} anzeigen`);
 bar.addEventListener('click',()=>moveLifestyleSlide(index-activeSlide));
 slideCount.append(bar);
 return bar;
});
function updateCarouselStatus(){
 slideBars.forEach((bar,index)=>bar.setAttribute('aria-current',String(index===activeSlide)));
}
function scheduleAutoplay(){
 clearTimeout(autoplayTimer);
 if(!autoplayEnabled||!carouselVisible||document.hidden)return;
 autoplayTimer=setTimeout(()=>moveLifestyleSlide(activeSlide===slidePhotos.length-1?-activeSlide:1),4000);
}
document.addEventListener('visibilitychange',scheduleAutoplay);
new IntersectionObserver(([entry])=>{
 carouselVisible=entry.isIntersecting;
 scheduleAutoplay();
},{threshold:.6}).observe(lifestylePin);
updateCarouselStatus();
function moveLifestyleSlide(step){
 const next=Math.max(0,Math.min(slidePhotos.length-1,activeSlide+step));
 if(next===activeSlide)return;
 activeSlide=next;
 updateCarouselStatus();
 scheduleAutoplay();
 lifestylePhoto.dataset.slide=String(next);
 lifestyleCopies.forEach((copy,index)=>{copy.hidden=index!==next});
 slidePhotos.forEach((photo,index)=>photo.setAttribute('aria-hidden',String(index!==next)));
 slideButtons.forEach(button=>{button.disabled=next+Number(button.dataset.slideStep)<0||next+Number(button.dataset.slideStep)>=slidePhotos.length});
 schedulePaint();
}
slideButtons.forEach(button=>button.addEventListener('click',()=>moveLifestyleSlide(Number(button.dataset.slideStep))));
lifestylePin.addEventListener('keydown',event=>{
 if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
 event.preventDefault();
 moveLifestyleSlide(event.key==='ArrowRight'?1:-1);
 const available=slideButtons.find(button=>!button.disabled);
 available?.focus({preventScroll:true});
});
// Listen on the entire gallery, including the caption, arrows and progress bars.
let swipeDistance=0, swipeUsed=false;
lifestylePin.addEventListener('wheel',event=>{
 if(event.ctrlKey||event.metaKey||event.defaultPrevented)return;
 const unit=event.deltaMode===1?16:event.deltaMode===2?innerWidth:1;
 const shifted=event.shiftKey&&!event.deltaX;
 const dx=(shifted?event.deltaY:event.deltaX)*unit;
 const dy=shifted?0:event.deltaY*unit;
 if(!dx||Math.abs(dx)<=Math.abs(dy))return;
 if(event.cancelable)event.preventDefault();
 event.stopPropagation();
 const now=performance.now();
 if(now-lastHorizontalWheel>150||Math.sign(dx)!==Math.sign(swipeDistance)){
  swipeDistance=0;
  swipeUsed=false;
 }
 lastHorizontalWheel=now;
 swipeDistance+=dx;
 if(swipeUsed||Math.abs(swipeDistance)<18)return;
 const direction=Math.sign(swipeDistance);
 if(activeSlide+direction<0||activeSlide+direction>=slidePhotos.length)return;
 swipeUsed=true;
 moveLifestyleSlide(direction);
},{passive:false});
const photoReady=lifestyle.querySelector('img').hasAttribute('src');lifestyle.hidden=!photoReady;
function lifestyleTop(){return lifestyle.getBoundingClientRect().top+scrollY}
function sceneEnd(){return photoReady?9:7}
function controlledScrollEnd(){return photoReady?lifestyleTop()+2*sceneHeight():specsTop()}
const layer=document.createElement('div');layer.className='shared-product';layer.append(heroModel);document.body.append(layer);
const morph=document.createElement('div');morph.className='brand-morph';morph.textContent='SafeClick';morph.setAttribute('aria-hidden','true');morph.hidden=true;document.body.append(morph);
heroModel.removeAttribute('camera-controls');heroModel.setAttribute('disable-zoom','');heroModel.setAttribute('disable-pan','');heroModel.setAttribute('tabindex','-1');
heroModel.interpolationDecay=0;
heroModel.setAttribute('min-camera-orbit','auto auto 0.01m');heroModel.setAttribute('max-camera-orbit','auto auto 1m');
heroModel.addEventListener('load',()=>{heroModel.animationName='Device workflow';heroModel.pause();heroModel.currentTime=0;schedulePaint()});
const openingPhoto=document.querySelector('.opening-photo');
const openingStage=openingPhoto?.closest('.opening-stage');
const firstScene=openingPhoto?-1:0;
function openingHeight(){return openingStage?.offsetHeight??0}
let phase=0,angle=0,frameState=firstScene,targetState=firstScene,raf=0,lastFrame=0,lastScrollY=scrollY,mouseX=0,mouseY=0,mouseTargetX=0,mouseTargetY=0,needsPaint=true,heroEntrance=null;
const nativeTouchScroll=matchMedia('(pointer: coarse)');
const motionReduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let savedView=null;
if (window.Cookiebot?.consent?.preferences === true) {
  try {
    const value = JSON.parse(sessionStorage.getItem('safeclick-view') || 'null');
    if (value?.path === location.pathname && Number.isFinite(value.y) && Number.isFinite(value.state)) savedView = value;
  } catch {}
}
let restoring=Boolean(savedView&&savedView.y>2);
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('pagehide', () => {
  if (restoring || window.Cookiebot?.consent?.preferences !== true) return;
  try {
    sessionStorage.setItem('safeclick-view', JSON.stringify({path: location.pathname, y: scrollY, state: frameState}));
  } catch {}
});


function sceneHeight(){return document.querySelector('.screen').clientHeight}
function interpolate(a,b,t){return a+(b-a)*t}

function paint(state){
 if(state>0&&heroEntrance){heroEntrance.cancel();heroEntrance=null}
 frameState=state;const t=Math.max(0,Math.min(1,state)),rect=slot.getBoundingClientRect(),vh=sceneHeight(),vw=document.documentElement.clientWidth;
 const heroY=rect.top+scrollY-openingHeight();const mobile=vw<=760;
 const operation=smooth(3,4,state);
 // Follow the sticky workflow as it starts leaving the viewport, including before the final scene ends.
 const workflowExit=state>=4?Math.max(-vh,Math.min(0,workflow.getBoundingClientRect().top)):0;
 const end={left:mobile?vw*.025:vw*.12,top:mobile?interpolate(vh*.09,vh*.2,operation):interpolate(vh*.12,vh*.16,operation),width:mobile?vw*.95:vw*.76,height:mobile?vh*.43:vh*.76};
 // Keep the WebGL viewport constant during scrolling. Only the compositor layer moves/scales.
 let visualHeight=interpolate(Math.max(80,rect.height-86)*1.09,end.height,t);
 let centerX=interpolate(rect.left+rect.width/2,end.left+end.width/2,t);
 let centerY=interpolate(heroY+Math.max(80,rect.height-86)/2,end.top+end.height/2,t)+workflowExit;
 let modelOpacity=1;
 if(openingPhoto){
  const reveal=state+1;
  const transitioning=state<0;
  openingStage.classList.toggle('is-transitioning',transitioning);
  openingPhoto.style.visibility=transitioning?'visible':'hidden';
  const photoOpacity=1-smooth(.44,.7,reveal);
  openingPhoto.style.opacity=String(photoOpacity);
  openingStage.style.setProperty('--opening-photo-opacity',String(photoOpacity));
  openingStage.style.setProperty('--opening-backdrop',String(1-smooth(.2,.44,reveal)));
  const headerChannel=Math.round(255*photoOpacity);
  const screen=brand.closest('.screen');
  screen.style.setProperty('--opening-header-color',`rgb(${headerChannel} ${headerChannel} ${headerChannel})`);
  screen.style.setProperty('--opening-header-shadow',`rgb(0 0 0 / ${photoOpacity*.5})`);
  screen.style.setProperty('--opening-brand-y',`${-openingHeight()*Math.max(0,Math.min(1,reveal))}px`);
  modelOpacity=smooth(.44,.7,reveal);
  layer.style.zIndex=transitioning?'2':'';
  if(transitioning&&!motionReduced){
   // Match the pendant's center after cover-cropping, before applying zoom.
   const width=openingPhoto.clientWidth,height=openingPhoto.clientHeight;
   const imageScale=Math.max(width/1672,height/941);
   const pendantX=(width-1672*imageScale)*.54+895*imageScale;
   const pendantY=(height-941*imageScale)*(getComputedStyle(openingPhoto).objectPosition.endsWith('100%')?1:.5)+731*imageScale;
   const approach=smooth(0,.52,reveal);
   const zoom=interpolate(1,2.75,approach);
   const x=interpolate(pendantX,centerX,approach);
   const photoTop=openingPhoto.offsetTop;
   const y=interpolate(pendantY+photoTop,centerY,approach);
   openingPhoto.style.transformOrigin=`${pendantX}px ${pendantY}px`;
   openingPhoto.style.transform=`translate3d(${x-pendantX}px,${y-pendantY-photoTop}px,0) scale(${zoom})`;
   const emerge=smooth(.68,1,reveal);
   centerX=interpolate(x,centerX,emerge);
   centerY=interpolate(y,centerY,emerge)-Math.sin(Math.PI*emerge)*Math.min(24,height*.035);
   visualHeight=interpolate(120*imageScale*zoom,visualHeight,emerge);
  }else{
   openingPhoto.style.transform='';
  }
 }
 // Keep enough room in the camera frame for both the upright and diagonal poses.
 const pendantPose=openingPhoto&&state<0&&!motionReduced?1-smooth(.68,1,state+1):0;
 const heroClearance=interpolate(1.4,1,smooth(0,1,t));
 const cameraClearance=interpolate(heroClearance,1.65,pendantPose);
 const diagonalBoost=smooth(-.68,0,state)*(1-smooth(0,.65,state));
 const scale=visualHeight/end.height*(1+.12*diagonalBoost);
 layer.style.visibility=restoring?'hidden':'visible';
 layer.style.left='0px';layer.style.top='0px';
 layer.style.width=`${end.width}px`;layer.style.height=`${end.height}px`;
 layer.style.transform=`translate3d(${centerX-end.width/2}px,${centerY-end.height/2}px,0) scale(${scale})`;
 layer.style.opacity=String(modelOpacity*(1-smooth(vh*.25,vh*.7,-workflowExit)));
 const spin=Math.max(0,Math.min(2,state-1));
 angle=interpolate(interpolate(0,-8,t)-35*Math.sin(spin*Math.PI),0,operation);
 const pointerGain=smooth(.9,1,state)*(photoReady?1-smooth(5.8,6,state):1);
 const tilt=interpolate(interpolate(85,82,t)-16*Math.sin(spin*Math.PI*2),85,operation)+mouseY*2*pointerGain;
 let roll=interpolate(interpolate(40,-12,t)+180*spin,360,operation);
 roll=interpolate(roll,85,pendantPose);
 heroModel.orientation=`${-roll}deg ${28*Math.sin(spin*Math.PI)*(1-operation)}deg 0deg`;
 heroModel.shadowIntensity=0;
 if(heroModel.loaded){const time=photoReady&&state>=6?3:Math.max(0,Math.min(4,state-3));if(Math.abs(heroModel.currentTime-time)>.00001)heroModel.currentTime=time;}
 // Neutral-model fit in meters preserves the previous size without auto-framing each pose.
 const radius=.179346594*interpolate(.75,1.05,t)*cameraClearance;heroModel.cameraOrbit=`${angle+75*pendantPose+mouseX*3*pointerGain}deg ${interpolate(tilt,90,pendantPose)}deg ${radius}m`;heroModel.style.transform=`translate(${mouseX*6*pointerGain}px,${mouseY*4*pointerGain}px) rotate(0deg)`;
 document.documentElement.classList.toggle('past-opening',state>=0);
 const titleRect=title.getBoundingClientRect(),target=brand.getBoundingClientRect();const size=parseFloat(getComputedStyle(title).fontSize),brandSize=parseFloat(getComputedStyle(brand).fontSize);
 morph.style.left=`${interpolate(titleRect.left,target.left,t)}px`;morph.style.top=`${interpolate(titleRect.top+scrollY-openingHeight(),target.top,t)}px`;morph.style.fontSize=`${interpolate(size,brandSize,t)}px`;morph.style.letterSpacing=`${interpolate(-.065*size,-1.2,t)}px`;
 morph.hidden=state<=0;title.style.opacity=state<=0?'1':'0';heading.querySelector('.eyebrow').style.opacity=String(1-t);
 heroCopy.style.opacity=String(1-smooth(.02,.85,t));
 // Entry masks never animate during exit: fade the complete paragraph block.
 heroCopy.querySelectorAll('.line-text').forEach(line=>{if(t>.001)line.getAnimations().forEach(animation=>animation.cancel());line.style.opacity='1';line.style.transform='none'});
 heroPicker.style.opacity=String(smooth(-.25,0,state)*(1-smooth(.01,.4,state)));heroPicker.inert=Number(heroPicker.style.opacity)<.25;
 if(photoReady){const zoom=smooth(7,8,state),initialWidth=vw*(mobile?.88:.5);lifestylePhoto.style.width=`${interpolate(initialWidth,vw,zoom)}px`;lifestylePhoto.style.height=`${interpolate(initialWidth*941/1670,vh,zoom)}px`;lifestylePhoto.style.borderRadius=`${interpolate(24,0,zoom)}px`;const shade=smooth(8,9,state),text=smooth(7.75,8,state);lifestylePhoto.style.setProperty('--photo-dim',String(shade*.18));lifestylePin.style.setProperty('--slide-width',lifestylePhoto.style.width);
 lifestylePin.style.setProperty('--slide-height',lifestylePhoto.style.height);
 const activeCopy=lifestyleCopies[activeSlide];
 if(activeCopy){activeCopy.style.opacity=String(text);activeCopy.setAttribute('aria-hidden',String(text<.5))}lifestylePhoto.querySelector('.photo-scroll-hint').style.opacity=String(smooth(7.75,8,state))}
 updateCards(state);
 updateSteps(state);
 if(state>=3.25)positionWorkflowCopy(vh,mobile);
 brand.style.pointerEvents=t===1?'auto':'none';
 if(scrollY>specsTop()+vh*.7)morph.hidden=true;
}
// Use the product silhouette rather than paragraph height or the bottom of the screen.
function positionWorkflowCopy(vh,mobile){
 const dimensions=heroModel.loaded?heroModel.getDimensions():null;
 const productRadius=dimensions?Math.min(dimensions.x,dimensions.y,dimensions.z)/2:.015;
 const distance=.179346594*1.05;
 const viewportHeight=vh*(mobile?.43:.76),center=vh*(mobile?.415:.54);
 const focal=viewportHeight/(2*Math.tan(15*Math.PI/180));
 const productBottom=center+focal*productRadius/Math.sqrt(distance*distance-productRadius*productRadius);
 const preferredGap=parseFloat(getComputedStyle(workflow).getPropertyValue('--step-copy-gap'));
 const maxCopyHeight=Math.max(...stepPanels.map(panel=>panel.querySelector('.workflow-copy').getBoundingClientRect().height));
 const gap=Math.min(preferredGap,Math.max(24,vh-32-maxCopyHeight-productBottom));
 workflow.style.setProperty('--step-copy-top',`${productBottom+gap}px`);
}
function smooth(a,b,value){const x=Math.max(0,Math.min(1,(value-a)/(b-a)));return x*x*(3-2*x)}
function updateCards(state){
 const weights=[smooth(.32,1,state)*(1-smooth(1.15,2,state)),smooth(1.15,2,state)*(1-smooth(2.15,3,state)),smooth(2.15,3,state)];
 cards.forEach((card,i)=>{const opacity=weights[i]*(1-smooth(3,4,state)),entered=state>=i+1,offset=entered?-55*(1-opacity):55*(1-opacity);card.style.opacity=String(opacity);card.style.transform=`translateY(calc(-50% + ${offset}px))`;card.style.visibility=opacity>.001?'visible':'hidden';card.inert=opacity<.5;card.setAttribute('aria-hidden',String(opacity<.5));card.style.pointerEvents=opacity>=.5?'auto':'none'});
 phase=Math.round(state);story.dataset.slide=state<.3?'hero':String(Math.max(0,Math.round(state)-1));document.body.dataset.phase=phase;
}
function updateSteps(state){
 const weights=[smooth(3.25,4,state)*(1-smooth(4.04,4.96,state)),smooth(4.04,4.96,state)*(1-smooth(5.04,5.96,state)),smooth(5.04,5.96,state)];
 stepPanels.forEach((panel,i)=>{const opacity=weights[i]*(1-smooth(6,7,state));panel.style.opacity=String(opacity);[...panel.children].forEach(child=>{child.style.opacity=String(opacity)});panel.style.visibility=opacity>.001?'visible':'hidden';panel.inert=opacity<.5;panel.setAttribute('aria-hidden',String(opacity<.5))});
 const selectedStep=Math.max(0,Math.min(2,Math.round(state-4)));
 workflow.dataset.step=String(selectedStep);
 document.querySelectorAll('[data-goto-step]').forEach(button=>{const active=Number(button.dataset.gotoStep)===selectedStep;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active))});
}
function sceneLayout(){
 return {
  opening:openingHeight(),
  story:trackTop(story),
  workflow:trackTop(workflow),
  next:photoReady?lifestyleTop():specsTop(),
  height:sceneHeight()
 };
}
function sceneScroll(state,layout=sceneLayout()){
 const {opening,story,workflow,next,height}=layout;
 if(state<0)return opening*(1+state);
 if(state<1)return interpolate(opening,story,state);
 if(state<4)return interpolate(story,workflow,(state-1)/3);
 if(state<7)return interpolate(workflow,next,(state-4)/3);
 return next+height*(state-7);
}
function syncNativeScroll(){
 const top=scrollY;
 if(top===lastScrollY)return;
 restoring=false;
 lastScrollY=top;pickerUntil=0;approachingPicker=false;
 menuTransition=null;

 const layout=sceneLayout();
 let low=firstScene,high=sceneEnd();
 if(top<=0)high=low;
 else if(top>=sceneScroll(high,layout)-.5)low=high;
 else if(Math.abs(top-layout.opening)<.5)low=high=0;
 else if(Math.abs(top-sceneScroll(frameState,layout))<.5)low=high=frameState;
 else{
  // Resolve the current scene from the native position without scrolling back.
  for(let i=0;i<16;i++){
   const mid=(low+high)/2;
   if(sceneScroll(mid,layout)<top)low=mid;
   else high=mid;
  }
 }
 targetState=frameState=(low+high)/2;
 schedulePaint();
}
function writeSceneScroll(top){
 if(Math.abs(scrollY-top)>.5)window.scrollTo({top,behavior:'instant'});
 lastScrollY=scrollY;
}
let menuTransition=null, pickerUntil=0, approachingPicker=false;
function schedulePaint(){needsPaint=true;if(!raf)raf=requestAnimationFrame(tick)}
function tick(now){
 syncNativeScroll();
 const dt=lastFrame?Math.min(40,now-lastFrame):16;lastFrame=now;
 const distance=targetState-frameState;
 const workflowMotion=frameState>=3.3 && frameState<7;
 const step=motionReduced?distance:Math.sign(distance)*Math.min(Math.abs(distance)*(1-Math.exp(-dt/(workflowMotion?105:160))), (workflowMotion ? .03 : .022)*dt/16);
 let state=Math.abs(distance)<.001?targetState:frameState+step,navigationScroll=null;
 if(menuTransition){
  const progress=motionReduced?1:Math.max(0,Math.min(1,(now-menuTransition.start)/(menuTransition.duration??650)));
  const ease=progress*progress*(3-2*progress);
  state=interpolate(menuTransition.from,targetState,ease);
  if(menuTransition.scrollTo!==undefined)navigationScroll=interpolate(menuTransition.scrollFrom,menuTransition.scrollTo,ease);
  if(progress===1){state=targetState;menuTransition=null}
 }
 // Pause only once per forward crossing. Wheel events cannot extend the deadline.
 if(menuTransition || motionReduced || targetState<0){pickerUntil=0;approachingPicker=false}
 if(approachingPicker && state>=-.006 && targetState>=0){
  approachingPicker=false;pickerUntil=now+320;state=0;
  targetState=Math.min(targetState,.06);
 }
 if(now<pickerUntil && frameState===0 && targetState>=0)state=0;
 const sceneChanged=state!==frameState;
 const dx=mouseTargetX-mouseX,dy=mouseTargetY-mouseY;
 const pointerChanged=Math.abs(dx)>.001||Math.abs(dy)>.001;
 const follow=1-Math.exp(-dt/110);
 mouseX=pointerChanged?mouseX+dx*follow:mouseTargetX;mouseY=pointerChanged?mouseY+dy*follow:mouseTargetY;
 if(sceneChanged||navigationScroll!==null)writeSceneScroll(navigationScroll??sceneScroll(state));
 if(sceneChanged||pointerChanged||needsPaint){needsPaint=false;paint(state)}
 if(menuTransition||Math.abs(targetState-frameState)>.0001||Math.abs(mouseTargetX-mouseX)>.001||Math.abs(mouseTargetY-mouseY)>.001||needsPaint)raf=requestAnimationFrame(tick);
 else{raf=0;lastFrame=0}
}
function goTo(value){menuTransition=null;targetState=Math.max(firstScene,Math.min(sceneEnd(),value));schedulePaint()}
function navigateTo(value,duration=650){goTo(value);menuTransition={from:frameState,start:performance.now(),duration}}
function navigateToShowcase(){goTo(sceneEnd());menuTransition={from:frameState,start:performance.now(),scrollFrom:scrollY,scrollTo:showcaseScrollTop()}}
paint(firstScene);
// The gallery follows native vertical scrolling. Only its horizontal gestures change the slide.
function inNativeGallery(){return photoReady&&scrollY>=lifestyleTop()-48}
function consume(delta){
 if(inNativeGallery())return false;
 const end=controlledScrollEnd(),y=scrollY;
 if(photoReady&&y>end+2)return false;
 if(y>end+innerHeight*.7)return false;
 if(y>end+25){if(delta<0){goTo(sceneEnd());return true}return false}
 if((targetState===firstScene&&frameState===firstScene&&delta<0)||(targetState===sceneEnd()&&frameState===sceneEnd()&&delta>0))return false;
 if(delta<0){pickerUntil=0;approachingPicker=false}
 const inSteps=targetState>=3.3 && targetState<7;
 const nearStep=inSteps && Math.abs(targetState-Math.round(targetState))<.09;
 const travel=inSteps?(nearStep?820:620):900;
 const limit=inSteps ? .19 : .14;
 let next=Math.min(photoReady?7:sceneEnd(),targetState+Math.max(-limit,Math.min(limit,delta/travel)));
 if(!motionReduced && targetState<0 && next>=-0.00001){approachingPicker=true;next=0}
 if(delta>0 && (approachingPicker || performance.now()<pickerUntil))next=Math.min(next,.06);
 goTo(next);
 return true;
}
function isDialogControl(e){return e.target instanceof Element && Boolean(e.target.closest('#CybotCookiebotDialog,#CookiebotWidget,#preise'))}
window.addEventListener('wheel',e=>{if(isDialogControl(e)||e.ctrlKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY)||document.body.classList.contains('is-loading'))return;const units=e.deltaMode===1?16:e.deltaMode===2?innerHeight:1;if(consume(e.deltaY*units))e.preventDefault()},{passive:false});
window.addEventListener('keydown',e=>{if(isDialogControl(e)||inNativeGallery()||e.target.closest('input,textarea,select,button,summary'))return;const direction=['ArrowDown','PageDown',' '].includes(e.key)?1:['ArrowUp','PageUp'].includes(e.key)?-1:0;if(direction>0&&targetState===0&&(frameState<0||e.repeat)){e.preventDefault();return}if(direction&&scrollY<=controlledScrollEnd()+2&&!(direction>0&&frameState===sceneEnd()&&targetState===sceneEnd())){e.preventDefault();goTo(direction>0?Math.floor(targetState+.01)+1:Math.ceil(targetState-.01)-1)}});
// Allow browser-managed vertical gestures and listen only for an intentional sideways swipe.
lifestylePhoto.addEventListener('touchstart',event=>{
 if(event.touches.length!==1){slideTouch=null;return}
 const touch=event.touches[0];
 slideTouch={x:touch.clientX,y:touch.clientY};
},{passive:true});
lifestylePhoto.addEventListener('touchend',event=>{
 if(!slideTouch)return;
 const touch=event.changedTouches[0];
 const dx=touch.clientX-slideTouch.x,dy=touch.clientY-slideTouch.y;
 if(Math.abs(dx)>35&&Math.abs(dx)>1.5*Math.abs(dy))moveLifestyleSlide(-Math.sign(dx));
 slideTouch=null;
},{passive:true});
lifestylePhoto.addEventListener('touchcancel',()=>{slideTouch=null},{passive:true});
let sceneEndBeforeResize=controlledScrollEnd(),layoutWidth=innerWidth,layoutHeight=sceneHeight();
window.addEventListener('resize',()=>{
 const width=document.documentElement.clientWidth,height=sceneHeight();
 if(width===layoutWidth&&Math.abs(height-layoutHeight)<2)return;
 layoutWidth=width;layoutHeight=height;
 const inScene=scrollY<=sceneEndBeforeResize+32;sceneEndBeforeResize=controlledScrollEnd();
 if(inScene&&!nativeTouchScroll.matches)writeSceneScroll(sceneScroll(frameState));
 schedulePaint();
});new ResizeObserver(schedulePaint).observe(slot);
window.addEventListener('scroll',syncNativeScroll,{passive:true});
brand.addEventListener('click',e=>{e.preventDefault();navigateTo(firstScene)});
document.querySelectorAll('[data-scene-target]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();navigateTo(Number(link.dataset.sceneTarget))}));
document.querySelector('[data-showcase-link]').addEventListener('click',event=>{event.preventDefault();history.replaceState(null,'','#produkt');navigateToShowcase()});
heroModel.addEventListener('error',()=>{document.querySelector('.story-error').hidden=false});

// A small, damped response to pointer motion; disabled for touch and reduced motion.
if(!motionReduced&&matchMedia('(pointer:fine)').matches){
 window.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;
  mouseTargetX=frameState>=1?(e.clientX/innerWidth-.5)*2:0;
  mouseTargetY=frameState>=1?(e.clientY/innerHeight-.5)*2:0;
  schedulePaint();
 });
 document.documentElement.addEventListener('pointerleave',()=>{mouseTargetX=mouseTargetY=0;schedulePaint()});
}
// Duplicate visual lettering only; controls retain one accessible label.
document.querySelectorAll('a:not(.header-brand),button:not(.menu-toggle):not([data-slide-step]),summary').forEach(control=>{
 const label=control.textContent.trim();if(!label)return;
 if(!control.hasAttribute('aria-label'))control.setAttribute('aria-label',label);
 const content=document.createElement('span');
 content.setAttribute('aria-hidden','true');
 const faq=control.classList.contains('faq-question');
 const words=faq?label.split(/\s+/):[label];
 let offset=0;
 for(const word of words){
  if(offset)content.append(' ');
  const wrap=faq?document.createElement('span'):content;
  wrap.className='roll-label';
  for(const copy of [false,true]){
   const row=document.createElement('span');row.className=copy?'roll-row roll-copy':'roll-row roll-original';
   [...word].forEach((letter,index)=>{const char=document.createElement('span');char.className='roll-char';char.style.setProperty('--delay',Math.min((offset+index)*.012,.12)+'s');char.textContent=letter===' '?'\u00a0':letter;row.append(char)});
   wrap.append(row);
  }
  if(faq)content.append(wrap);
  offset+=word.length+1;
 }
 control.replaceChildren(content);control.classList.add('roll-control');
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
showcaseModel.addEventListener('load',()=>{showcaseModel.animationName='Device workflow';showcaseModel.pause();showcaseModel.currentTime=0});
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

document.querySelectorAll('[data-goto-step]').forEach(button=>button.addEventListener('click',()=>goTo(4+Number(button.dataset.gotoStep))));


// Restore a refreshed page after layout and fonts settle, before revealing the shared model.
document.addEventListener('site-ready',()=>{if(!restoring)return;document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
 let state=Math.max(0,Math.min(sceneEnd(),savedView.state)),top=savedView.y;
 if(photoReady&&state>=9)top=Math.max(top,controlledScrollEnd());
 else top=sceneScroll(state);
 restoring=false;targetState=frameState=state;writeSceneScroll(top);paint(state);schedulePaint();
})))},{once:true});

// Reveal complete sections without resizing either WebGL canvas.
if(!motionReduced){
 const footer=document.querySelector('.site-footer');
 showcaseSection.classList.add('reveal-ready');footer.classList.add('reveal-ready');
 [showcaseModel,showcaseSection.querySelector('.color-options'),showcaseSection.querySelector('.color-name'),showcaseSection.querySelector('.showcase-price')].forEach((el,index)=>el.style.setProperty('--entrance-delay',`${index*100}ms`));
 const entranceObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');
  if(entry.target===showcaseSection){showcaseSection.querySelectorAll('.color-swatch').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(10px) scale(.75)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:700,delay:180+i*70,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}
  else{footer.querySelectorAll('.footer-company,.footer-address-line,.footer-email,.footer-copyright,.footer-links a,.footer-links button').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'translateY(0)'}],{duration:850,delay:Math.min(i*70,420),easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}))}
  entranceObserver.unobserve(entry.target)}}),{threshold:.2});
 entranceObserver.observe(showcaseSection);entranceObserver.observe(footer);
 document.addEventListener('site-ready',()=>{if(restoring||frameState>0)return;heroPicker.querySelectorAll('.color-swatch').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(10px) scale(.75)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:700,delay:450+i*70,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));heroEntrance=heroModel.animate([{opacity:0,transform:'translateY(16px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:950,delay:180,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})},{once:true});
}

// Fit the full product at every screen size, including vertical and diagonal rotations.
let showcaseFitKey='';
function fitShowcaseCamera(){
 if(!showcaseModel.loaded)return;
 const width=showcaseModel.clientWidth,height=showcaseModel.clientHeight;
 if(!width||!height)return;
 const vertical=showcaseModel.getFieldOfView()*Math.PI/180;
 const key=`${innerWidth}x${width}x${height}x${vertical.toFixed(6)}`;if(key===showcaseFitKey)return;showcaseFitKey=key;
 const orbit=showcaseModel.getCameraOrbit(),theta=orbit.theta*180/Math.PI,phi=orbit.phi*180/Math.PI;
 const d=showcaseModel.getDimensions(),radius=Math.hypot(d.x,d.y,d.z)/2;
 const horizontal=2*Math.atan(Math.tan(vertical/2)*width/height);
 const distance=1.04*radius/Math.sin(Math.min(vertical,horizontal)/2);
 showcaseModel.cameraOrbit=`${theta}deg ${phi}deg ${distance}m`;
 showcaseModel.jumpCameraToGoal();
}
showcaseModel.setAttribute('min-camera-orbit','auto auto 0.01m');showcaseModel.setAttribute('max-camera-orbit','auto auto 1m');
showcaseModel.addEventListener('load',()=>{showcaseFitKey='';requestAnimationFrame(fitShowcaseCamera)});
new ResizeObserver(fitShowcaseCamera).observe(showcaseModel);
showcaseModel.addEventListener('camera-change',fitShowcaseCamera);
if(showcaseModel.loaded)fitShowcaseCamera();

const priceDialog=document.querySelector('#preise');
document.querySelectorAll('[data-open-prices]').forEach(button=>{
 button.addEventListener('click',()=>{if(!priceDialog.open)priceDialog.showModal()});
});
priceDialog.addEventListener('click',event=>{
 if(event.target!==priceDialog)return;
 const rect=priceDialog.getBoundingClientRect();
 if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)priceDialog.close();
});

// Animate native disclosure panels while retaining summary keyboard behaviour.
document.querySelectorAll('.specs-list details, .faq-group details').forEach(details=>{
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
