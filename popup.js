const $=s=>document.querySelector(s);
settings().then(cfg=>{
 const save=k=>chrome.storage.local.set({[k]:cfg[k]});
 function row(parent,text,input){
  const el=document.createElement('label');el.append(text,input);$(parent).append(el);return el;
 }
 for(const [k,text,max] of [['sensitivity','Camera sensitivity',300],['ads','Aim sensitivity',300],['left','Move dead zone',60],['right','Look dead zone',60]]){
  const out=document.createElement('output'),input=document.createElement('input');
  Object.assign(input,{type:'range',min:max===300?10:0,max,step:max===300?5:1,value:cfg[k],id:k});
  row('#ranges',text,out).htmlFor=k;$('#ranges').append(input);
  out.value=cfg[k]+'%';
  input.oninput=()=>{cfg[k]=input.valueAsNumber;out.value=cfg[k]+'%';save(k)};
 }
 for(const [k,label] of [['sprint','Toggle sprint'],['crouch','Toggle crouch'],['legacy','Camera only · use with PadKeys']]){
  const el=document.createElement('input');el.type='checkbox';el.checked=cfg[k];
  row('#options',label,el);el.onchange=()=>{cfg[k]=el.checked;save(k)};
 }
 labels.forEach((text,i)=>{
  if(i===16)return;
  const select=document.createElement('select');
  for(const [value,name] of Object.entries(names))select.add(new Option(name,value));
  select.value=cfg.mapping[i];row('#bindings',text,select);
  select.onchange=()=>{cfg.mapping[i]=select.value;save('mapping')};
 });
 $('button').onclick=async()=>{await chrome.storage.local.set(defaults);location.reload()};
});
const dots=document.querySelectorAll('b');
function test(){
 requestAnimationFrame(test);
 const pad=controller();
 dots.forEach((dot,i)=>dot.style.transform='translate('+(pad?.axes[2*i]||0)*20+'px,'+(pad?.axes[2*i+1]||0)*20+'px)');
 $('#pressed').textContent=pad?labels.filter((_,i)=>pad.buttons[i]?.pressed).join(' + ')||'Connected · L / R':'Press a controller button to test';
}
test();
