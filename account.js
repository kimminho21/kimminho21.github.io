// 로그인과 랭킹 (Firebase Realtime Database)
// 비밀번호는 저장하지 않고, 아이디+비밀번호로 만든 긴 열쇠로 기록을 찾아요
(function(g){
const DB='https://kimminho21-default-rtdb.firebaseio.com/';
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let me=null,key='',queue=Promise.resolve();
async function request(path,opt){
  const r=await fetch(DB+path+'.json',{cache:'no-store',signal:AbortSignal.timeout(6000),...opt});
  if(!r.ok)throw new Error(r.status);return r.json();
}
const put=(path,v)=>request(path,{method:'PUT',body:JSON.stringify(v),keepalive:true});
async function makeKey(id,pw){
  const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('card\n'+id+'\n'+pw));
  return [...new Uint8Array(h)].map(v=>v.toString(16).padStart(2,'0')).join('');
}
const slot=id=>'card_'+encodeURIComponent(id); // 예전 게임 기록과 섞이지 않게
const clean=(d,id)=>({id,score:Number(d&&d.score)||0,win:Number(d&&d.win)||0,lose:Number(d&&d.lose)||0,t:Number(d&&d.t)||0,decks:d&&typeof d.decks==='string'?d.decks:undefined}); // decks: 글자로 저장해야 빈 목록도 남아요
class WrongPassword extends Error{}
async function login(id,pw){
  const k=await makeKey(id,pw),local=ls.get('seal_acc_'+k),known=(ls.get('seal_ids')||{})[id];
  let remote=null,online=false;
  try{
    remote=await request('saves/'+k);
    if(!remote){
      if(await request('ids/'+slot(id)))throw new WrongPassword();
      await put('ids/'+slot(id),true);
    }
    online=true;
  }catch(e){
    if(e instanceof WrongPassword)throw e;
    if(known!==k){if(known)throw new WrongPassword();throw e}
  }
  const best=remote&&(!local||(remote.t||0)>=(local.t||0))?remote:local;
  key=k;me=clean(best,id);ls.set('seal_ids',{...ls.get('seal_ids'),[id]:k});ls.set('seal_last',id);
  if(online)save();
  return {isNew:!best,online};
}
function guest(){me=clean(null,'손님');me.guest=true;key=''}
function save(){
  if(!me||me.guest)return Promise.resolve(false);
  const data={...me},k=key;ls.set('seal_acc_'+k,data);
  return queue=queue.then(async()=>{
    try{await put('saves/'+k,data);await put('ranks/'+slot(data.id),{id:data.id,score:data.score,win:data.win,lose:data.lose});return true}catch(e){return false}
  });
}
// 승리: +내 남은 라이프, 패배: -상대 남은 라이프
function record(win,myLife,foeLife){
  const delta=win?myLife:-foeLife;
  if(me){me.score+=delta;me[win?'win':'lose']++;me.t=Date.now();save()}
  return delta;
}
// 내 덱: 저장한 적이 없으면 null
function decks(){try{const l=me&&!me.guest&&JSON.parse(me.decks);return Array.isArray(l)?l.filter(d=>d&&Array.isArray(d.ids)):null}catch(e){return null}}
function setDecks(list){me.decks=JSON.stringify(list);me.t=Date.now();return save()}
async function ranking(){
  await queue;
  return Object.values(await request('ranks')||{}).filter(r=>r&&typeof r.id==='string'&&Number.isFinite(r.score))
    .sort((a,b)=>b.score-a.score||(b.win||0)-(a.win||0));
}
g.Account={login,guest,record,ranking,decks,setDecks,WrongPassword,get me(){return me},logout(){me=null;key=''},last:()=>ls.get('seal_last')||''};
})(window);
