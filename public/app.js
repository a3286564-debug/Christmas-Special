const $=s=>document.getElementById(s)
for(const [x,y,s] of [[-5,90,1.4],[48,100,.9],[84,105,.6],[1356,104,.68],[1395,100,1],[1442,90,1.5]]){
 $('forest').innerHTML+=group(x,y,s,path('M0 -84L-15 -54H-9L-25 -29H-16L-35 0H35L16 -29H25L9 -54H15Z','#c6d7c5'))
}
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const modal=document.querySelector('dialog')
function show(title,body){
 $('inside').innerHTML='<h2>'+title+'</h2>'+body
 $('error').textContent=''
 if(!modal.open)modal.showModal()
 $('inside').querySelector('input')?.focus()
 modal.scrollTop=0
}
$('close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()}
$('help').onclick=()=>show('How it works',`<p><b>1. Plant your tree.</b><br>Give it your name and save your private code to get back in.</p><p><b>2. Invite your friends.</b><br>Send them your tree link. They can wrap a personal note and leave it under the tree.</p><p><b>3. Unwrap your gifts.</b><br>Only you can read the notes, starting December 25 at midnight UTC. Friends can see who left a gift.</p>`)
let audio,timer,beat=0
$('music').onclick=()=>{
 if(timer){clearInterval(timer);timer=null;audio.suspend()}
 else{
 audio??=new AudioContext()
 audio.resume()
 const play=()=>{
 const n=[76,76,76,0,76,76,76,0,76,79,72,74,76,0,0,0,77,77,77,77,77,76,76,76,76,74,74,76,74,0,79,0][beat++%32]
 if(!n)return
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
 osc.frequency.value=440*2**((n-69)/12)
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(.065,t+.015)
 gain.gain.exponentialRampToValueAtTime(.0001,t+1)
 osc.connect(gain).connect(audio.destination)
 osc.start();osc.stop(t+1)
 }
 play();timer=setInterval(play,330)
 }
 $('music').setAttribute('aria-pressed',String(!!timer))
}
let hops=0,reset
function pet(){
 const rabbit=$('rabbit')
 rabbit.classList.remove('jump')
 void rabbit.getBoundingClientRect()
 rabbit.classList.add('jump')
 const label=$('psst').firstChild
 label.textContent=['A hug for you!','Carrots, please!','Love you too!','Boop! ♥'][hops++%4]
 clearTimeout(reset);reset=setTimeout(()=>label.textContent='Psst… tap me!',3000)
}
$('psst').onclick=pet
$('scene').onclick=e=>{if(e.target.closest('#rabbit'))pet()}
$('scene').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();pet()}}
async function api(path,data){
 const response=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 const json=await response.json()
 if(!response.ok)throw Error(json.error)
 return json
}
const arrow='<svg width="24" height="22" viewBox="0 0 24 22" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M2 11H21M14 4L21 11L14 18"/></svg>'
function page(title,desc,primary,action,secondary,other,gifts){
 $('copy').innerHTML=`<h1>${title}</h1><p>${desc}</p><button class="primary" id="go">${primary} ${arrow}</button><button id="alt" class="link">${secondary}</button>`
 $('go').onclick=action
 $('alt').onclick=other
 draw(gifts)
}
function home(){
 page('A little tree,<br><span>a lot of love.</span>','Invite friends to leave gifts with secret messages on your tree. Open them on Christmas Day.','Create my tree',()=>entry(false),'Already have a tree?',()=>entry(true))
}
function form(title,body,cta,submit){
 show(title,'<form>'+body+'<button class="primary">'+cta+'</button></form>')
 const f=document.querySelector('form')
 f.onsubmit=async e=>{
 e.preventDefault()
 const btn=f.querySelector('.primary')
 btn.disabled=true
 try{await submit(Object.fromEntries(new FormData(f)))}
 catch(err){$('error').textContent=err.message;btn.disabled=false}
 }
}
let tree,code
function entry(returning){
 form(returning?'Welcome back!':'Plant your tree',returning?'<label>Private code<input name="code" autocomplete="off" required maxlength="30"></label>':'<label>Your name<input name="name" placeholder="e.g. Lily" maxlength="24" required></label><p>Friends will see this name when they visit your tree.</p>',returning?'Open my tree':'Create my tree',async data=>{
 const key=returning?data.code.trim().toLowerCase():(await api('create',data)).code
 if(!key)throw Error('Enter your private code.')
 await loadTree({code:key})
 try{localStorage.setItem('merryCode',key)}catch{}
 modal.close()
 if(!returning)share()
 })
 if(returning){
 try{document.querySelector('input').value=localStorage.getItem('merryCode')||''}catch{}
 }
}
async function loadTree(info){
 tree=await api('tree',info)
 code=info.code
 const name=escapeText(tree.name),n=tree.gifts.length
 const count=n+' gift'+(n===1?'':'s')
 page(name+'’s<br><span>Christmas tree</span>',tree.owner?(n?count+(tree.open?' ready to open!':' waiting for December 25.'):'Your tree is ready. Share it with friends to collect your first gift.'):('Wrap a secret message for '+name+'. '+(tree.open?'They can open it right away.':'They can open it on December 25.')),tree.owner?'Share my tree':'Leave a gift',tree.owner?share:compose,tree.owner?'View gifts ('+n+')':'Create my own tree',tree.owner?list:()=>location.assign('/'),tree.gifts.slice(-5))
}
function share(){
 show('Invite friends',`<label>Share this link<input readonly id="url"></label><button class="primary" id="copyLink">Copy tree link</button><p><b>Save your private code</b><br>Keep this to yourself. You’ll need it to open your gifts on another device.</p><input aria-label="Private code" readonly id="key"><button class="link" id="copyKey">Copy private code</button>`)
 $('url').value=location.origin+'/?tree='+tree.id
 $('key').value=code
 for(const [btn,id] of [['copyLink','url'],['copyKey','key']])$(btn).onclick=async()=>{
 try{await navigator.clipboard.writeText($(id).value);$(btn).textContent='Copied!'}
 catch{$(id).select();$(btn).textContent='Select and copy the text above'}
 }
}
function compose(){
 let wrap=0
 form('Leave a gift',`<label>From<input name="sender" placeholder="Your name" maxlength="24" required></label><label>Secret message<textarea name="message" rows="4" placeholder="Write a little Christmas wish…" maxlength="600" required></textarea></label><b>Choose your wrapping</b><div class="wraps">${wraps.map((_,i)=>'<button type="button" aria-label="'+['Red','Gold','Mint','Pink'][i]+'" aria-pressed="'+(i===0)+'"><svg viewBox="-50 -40 100 115">'+box(i)+'</svg></button>').join('')}</div><small>Your name is visible to visitors.</small>`,'Send gift',async data=>{
 await api('gift',{...data,wrap,id:tree.id})
 show('Gift delivered!', '<p>Your note is tucked under the tree for '+escapeText(tree.name)+'.</p><button id="done" class="primary">See the tree</button>')
 $('done').onclick=()=>modal.close()
 loadTree({id:tree.id}).catch(()=>{})
 })
 const buttons=document.querySelectorAll('.wraps button')
 buttons.forEach((b,i)=>b.onclick=()=>{wrap=i;buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)))})
}
async function list(){
 show('Your gifts','Checking the tree…')
 try{await loadTree({code})}catch(e){$('error').textContent=e.message;return}
 if(!modal.open)return
 show('Your gifts',(!tree.gifts.length?'<p>No gifts yet. Share your link to invite friends!</p>':tree.open?'':'<p>Notes unlock December 25 at midnight UTC.</p>')+tree.gifts.map(g=>`<button class="row" ${tree.open?'':'disabled'}><svg width="50" viewBox="-50 -40 100 115">${box(g.wrap)}</svg>From ${escapeText(g.sender)}</button>`).join(''))
 document.querySelectorAll('.row').forEach((b,i)=>b.onclick=()=>{
 const gift=tree.gifts[i]
 show('From '+escapeText(gift.sender),'<p class="note">'+escapeText(gift.message)+'</p><button class="link" id="back">All gifts</button>')
 $('back').onclick=list
 })
}
const id=new URLSearchParams(location.search).get('tree')
if(id)loadTree({id}).catch(e=>{home();show('Oops!',escapeText(e.message))})
else home()
