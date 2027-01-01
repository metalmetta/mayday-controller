(()=>{
let cfg,enabled=true,last=0,x=0,y=0,aim=false,target,held=new Set(),previous=new Set(),toggles=new Set();
let notice,timer;
function show(message){
 notice??=document.createElement('div');
 notice.style.cssText='position:fixed;top:10%;left:50%;transform:translateX(-50%);background:#121417ed;color:white;padding:10px 15px;font:15px system-ui;z-index:2147483647;pointer-events:none';
 (document.fullscreenElement||document.body).append(notice);
 notice.textContent=message;clearTimeout(timer);timer=setTimeout(()=>notice.remove(),1700);
}
function mouse(type,button=0,movementX=0,movementY=0){
 const buttons=Number(held.has('Fire'))|(held.has('Aim')||aim?2:0);
 const init={view:window,bubbles:true,cancelable:true,composed:true,button,buttons,movementX,movementY,clientX:innerWidth/2,clientY:innerHeight/2,shiftKey:held.has('ShiftLeft')};
 if(type!=='mousemove'&&typeof PointerEvent==='function')
  target.dispatchEvent(new PointerEvent(type.replace('mouse','pointer'),{...init,pointerId:1,pointerType:'mouse',isPrimary:true}));
 target.dispatchEvent(new MouseEvent(type,init));
}
function change(code,down){
 if(down)held.add(code);else held.delete(code);
 if(code==='Fire'||code==='Aim')return mouse(down?'mousedown':'mouseup',code==='Aim'?2:0);
 const shiftKey=held.has('ShiftLeft');
 const raw=({ShiftLeft:'Shift',Space:' '})[code]||code.replace(/^(Key|Digit)/,'');
 const key=raw.length===1&&!shiftKey?raw.toLowerCase():raw;
 const keyCode=({Tab:9,Enter:13,Escape:27,ShiftLeft:16})[code]||raw.charCodeAt(0);
 target.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,key,keyCode,which:keyCode,shiftKey,location:code==='ShiftLeft'?1:0,bubbles:true,cancelable:true,composed:true,view:window}));
}
function release(){
 for(const code of [...held])change(code,false);
 previous.clear();toggles.clear();target=null;x=y=0;aim=false;
}
function buttons(p){
 const next=new Set(),pressed=i=>p.buttons[i]?.pressed||p.buttons[i]?.value>.25;
 const modifier=cfg.mapping.some((c,i)=>c==='Layer'&&pressed(i));
 cfg.mapping.forEach((code,i)=>{
  if(!pressed(i))return;
  if(modifier&&i>=12&&i<=15)code=['Digit2','Enter','Digit1','Digit3'][i-12];
  if(code!=='none'&&code!=='Layer')next.add(code);
 });
 const physical=new Set(next);
 for(const [code,toggle] of [['ShiftLeft',cfg.sprint],['KeyC',cfg.crouch]]){
  if(!toggle)continue;
  if(next.has(code)&&!previous.has(code)){
   if(toggles.has(code))toggles.delete(code);else toggles.add(code);
  }
  if(toggles.has(code))next.add(code);else next.delete(code);
 }
 previous=physical;
 const [a,b]=p.axes,z=cfg.left/100;
 if(a>z)next.add('KeyD');if(a< -z)next.add('KeyA');
 if(b>z)next.add('KeyS');if(b< -z)next.add('KeyW');
 for(const code of [...held])if(!next.has(code))change(code,false);
 if(next.has('ShiftLeft')&&!held.has('ShiftLeft'))change('ShiftLeft',true);
 for(const code of next)if(!held.has(code))change(code,true);
}
function frame(t){
 requestAnimationFrame(frame);
 const dt=Math.min(.04,(t-last)/1000);last=t;
 const el=document.pointerLockElement;
 if(!cfg||!enabled||!el||document.hidden||!document.hasFocus()||document.activeElement?.matches('input,textarea,[contenteditable=true]')){
  if(target)release();return;
 }
 let p;
 try{p=controller()}catch{release();return}
 if(!p){if(target)release();return}
 target=el;
 if(!cfg.legacy)buttons(p);
 const a=p.axes[2],b=p.axes[3],r=Math.hypot(a,b),z=cfg.right/100;
 if(r<=z){x=y=0;return}
 const speed=aim||held.has('Aim')?750*cfg.ads/100:1500*cfg.sensitivity/100;
 const scale=dt*speed*Math.pow((Math.min(1,r)-z)/(1-z),1.65)/r;
 x+=a*scale;y+=b*scale;
 const dx=Math.trunc(x),dy=Math.trunc(y);x-=dx;y-=dy;
 if(dx||dy)mouse('mousemove',0,dx,dy);
}
window.addEventListener('keydown',e=>{if(e.code==='F8'&&!e.repeat){release();enabled=!enabled;show('Controller '+(enabled?'on':'off'))}},true);
for(const type of ['mousedown','mouseup'])window.addEventListener(type,e=>{if(e.button===2&&e.isTrusted)aim=type==='mousedown'},true);
for(const type of ['blur','pagehide','gamepaddisconnected'])window.addEventListener(type,release);
for(const type of ['visibilitychange','pointerlockchange'])document.addEventListener(type,release);
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&cfg){release();for(const [k,v] of Object.entries(changes))cfg[k]=v.newValue??defaults[k]}});
settings().then(v=>{cfg=v;show('MAYDAY • '+(cfg.legacy?'Camera only':'Controller ready')+' • F8 toggles');requestAnimationFrame(frame)});
})();
