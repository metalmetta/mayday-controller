const labels=['✕ Cross','○ Circle','□ Square','△ Triangle','L1','R1','L2','R2','Share','Options','L3','R3','↑ Up','↓ Down','← Left','→ Right','PS','Touchpad'];
const names={none:'Unassigned',Fire:'Fire',Aim:'Aim',Space:'Jump',KeyC:'Crouch',ShiftLeft:'Sprint',KeyQ:'Lean left',KeyE:'Lean right',KeyR:'Reload',KeyI:'Inspect',KeyG:'Frag',KeyF:'Flashbang',KeyX:'Smoke',Tab:'Scoreboard / chat channel',Enter:'Chat',Escape:'Menu',Digit1:'Weapon 1',Digit2:'Weapon 2',Digit3:'Weapon 3',Layer:'Weapon modifier'};
const defaults={sensitivity:100,ads:100,left:32,right:14,sprint:false,crouch:false,legacy:false,
 mapping:['Space','KeyC','KeyR','KeyG','KeyQ','KeyE','Aim','Fire','none','Escape','ShiftLeft','KeyC','Tab','KeyI','KeyF','KeyX','none','Layer']};
function controller(){
 return Array.from(navigator.getGamepads()).find(p=>p&&p.connected&&p.axes.length>=4&&/054c|dualshock|wireless controller|playstation/i.test(p.id));
}
async function settings(){
 const stored=await chrome.storage.local.get(null);
 if(stored.ads===undefined)await chrome.storage.local.set({ads:stored.sensitivity??100});return {...defaults,ads:stored.sensitivity??100,...stored};
}
