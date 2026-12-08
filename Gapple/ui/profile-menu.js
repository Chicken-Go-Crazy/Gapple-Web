(() => {
 'use strict';
 const key='goldenApple.playerProfile';
 const limits={body:13,head:9,eyes:6,mouth:6,hat:9};
 let saved=null;
 try { saved=JSON.parse(localStorage.getItem(key)); } catch (_) {}
 function valid(p){return p && typeof p.name==='string' && p.name.trim().length>0 && Object.entries(limits).every(([k,n])=>Number.isInteger(p[k])&&p[k]>=1&&p[k]<=n);}
 if(!valid(saved))saved=null;
 let draft,resolveGate;
 const style=document.createElement('style');style.textContent=`
 #player-menu{color:#fff;background:#18232f url('ui/profile/bg.png') center/cover;border:3px solid #a8c497;border-radius:16px;width:min(850px,94vw);max-height:94dvh;padding:22px;box-sizing:border-box;font:18px system-ui;overflow:auto}
 #player-menu::backdrop{background:#000d} #player-menu h2{margin:0 0 8px} #player-menu .profile-layout{display:flex;gap:24px;align-items:center;flex-wrap:wrap} #avatar-preview{width:min(300px,65vw);aspect-ratio:950/900;position:relative;background:#668c55;border:3px solid #fff;border-radius:12px;overflow:hidden} #avatar-preview img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;pointer-events:none} #avatar-fields{flex:1;min-width:200px} #player-menu label{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0} #player-menu input,#player-menu select,#player-menu button{font:inherit;border-radius:7px;padding:9px;min-height:44px} #player-menu input{max-width:58%;width:220px} #player-menu .profile-actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:16px} #player-menu button{cursor:pointer;color:#fff;background:#215c2b;border:2px solid #c6edaa} #profile-status{font-size:14px} #profile-door{position:fixed;inset:0;z-index:2147483647;pointer-events:none;overflow:hidden} #profile-door img{position:absolute;left:0;width:100%;height:51%;object-fit:fill} #profile-door img:first-child{top:0} #profile-door img:last-child{bottom:0}
 `;document.head.appendChild(style);
 const dialog=document.createElement('dialog');dialog.id='player-menu';dialog.setAttribute('aria-labelledby','player-title');
 dialog.innerHTML='<h2 id="player-title">Player setup</h2><p>Choose your name and make your profile picture.</p><div class="profile-layout"><div id="avatar-preview" role="img" aria-label="Your profile picture"></div><div id="avatar-fields"><label>Username <input id="profile-name" maxlength="24" autocomplete="nickname"></label></div></div><div class="profile-actions"><button id="profile-save">Save & continue</button><button id="profile-cancel">Back</button></div><p id="profile-status" role="status">Saved on this browser. No online account required.</p>';
 document.body.appendChild(dialog);
 const preview=dialog.querySelector('#avatar-preview'),fields=dialog.querySelector('#avatar-fields');
 for(const [part,count] of Object.entries(limits)){
  const image=document.createElement('img');image.alt='';image.dataset.part=part;preview.appendChild(image);
  const label=document.createElement('label');label.append(part[0].toUpperCase()+part.slice(1)+' ');
  const select=document.createElement('select');select.dataset.part=part;
  for(let i=1;i<=count;i++){const option=document.createElement('option');option.value=i;option.textContent=part+' '+i;select.appendChild(option);}
  select.addEventListener('change',()=>{draft[part]=Number(select.value);draw();});label.appendChild(select);fields.appendChild(label);
 }
 function draw(){for(const part of Object.keys(limits)){preview.querySelector('[data-part="'+part+'"]').src='ui/profile/nft/'+part+draft[part]+'.png';fields.querySelector('select[data-part="'+part+'"]').value=draft[part];}}
 function open(){if(dialog.open)return;draft={...(saved||{name:'',body:1,head:1,eyes:1,mouth:1,hat:1})};dialog.querySelector('input').value=draft.name;draw();dialog.showModal();dialog.querySelector('input').focus();}
 function finish(ok){dialog.close();if(resolveGate){const done=resolveGate;resolveGate=null;done(ok);}}
 for(const type of ['keydown','keyup'])dialog.addEventListener(type,e=>{e.stopPropagation();if(type==='keydown'&&e.key==='Enter'){e.preventDefault();dialog.querySelector('#profile-save').click();}},true);
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
 dialog.querySelector('#profile-cancel').onclick=()=>finish(false);
 dialog.querySelector('#profile-save').onclick=()=>{
  draft.name=dialog.querySelector('input').value.trim();
  if(!draft.name){dialog.querySelector('#profile-status').textContent='Enter a username first.';return;}
  try{localStorage.setItem(key,JSON.stringify(draft));}catch(_){dialog.querySelector('#profile-status').textContent='Storage is unavailable; this profile lasts for this session.';}
  saved={...draft};window.goldenPlayerProfile={...saved};updateButton();finish(true);
 };
 const button=document.createElement('button');button.type='button';button.onclick=open;document.querySelector('#touch-tools').appendChild(button);
 function updateButton(){
  button.replaceChildren();button.append(saved?'PROFILE: '+saved.name:'PLAYER SETUP');
  button.style.position='relative';button.style.paddingLeft=saved?'40px':'';
  if(saved)for(const part of Object.keys(limits)){
   const image=new Image();image.alt='';image.src='ui/profile/nft/'+part+saved[part]+'.png';
   image.style.cssText='position:absolute;left:5px;top:50%;transform:translateY(-50%);width:30px;height:30px;object-fit:contain;pointer-events:none';button.appendChild(image);
  }
 }
 updateButton();
 const editButton=document.createElement('button');editButton.type='button';editButton.textContent='Player setup / profile picture';editButton.onclick=open;document.querySelector('#start-panel').appendChild(editButton);
 window.goldenPlayerProfile=saved;
 window.goldenProfileGate=()=>saved?Promise.resolve(true):new Promise(resolve=>{resolveGate=resolve;open();});
 window.goldenMechanicalIntro=async()=>{
  const door=document.createElement('div');door.id='profile-door';door.setAttribute('aria-hidden','true');
  for(const part of [1,2]){const image=new Image();image.src='ui/profile/part'+part+'.png';door.appendChild(image);}
  document.body.appendChild(door);
  await Promise.all([...door.children].map(img=>img.decode().catch(()=>{})));
  const duration=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:850;
  await Promise.all([...door.children].map((img,i)=>img.animate([{transform:'translateY(0)'},{transform:'translateY('+(i?102:-102)+'%)'}],{duration,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).finished));
  door.remove();
 };
})();

