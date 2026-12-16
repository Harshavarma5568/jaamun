/* =====================================================================
   OBSIDIAN ÉCLAT: all behaviour (intro, shop, cart, checkout, payment, admin)
   1) EDIT THE CONFIG BLOCK BELOW.  2) Keep prices/PINs identical in backend/Code.gs.
   ===================================================================== */
window.OE_CONFIG={
  RAZORPAY_KEY_ID:'',    // EASY MODE (no backend): paste your Razorpay Key ID here (rzp_test_... first, rzp_live_... later)
  WEB3FORMS_KEY:'',      // optional: free access key from web3forms.com; emails you every paid order
  WHATSAPP:'',           // optional: your WhatsApp number with country code, e.g. 919876543210
  API_URL:'',            // paste your Apps Script Web app URL here (see README). Empty = demo mode, no real payments.
  cutoff:18,             // orders after 6 PM go to the day after next
  freeAbove:999, fee:60, // delivery fee, free above this amount (rupees)
  contact:'Add your phone, WhatsApp, email and kitchen address here.',
  pins:['500001','500002','500003','500004','500006','500008','500009','500010','500011','500012','500014','500015','500016','500017','500018','500019','500020','500022','500024','500025','500026','500027','500028','500029','500030','500031','500032','500033','500034','500037','500038','500041','500042','500043','500044','500045','500046','500047','500048','500049','500050','500054','500055','500057','500061','500063','500064','500065','500066','500067','500072','500073','500075','500080','500081','500082','500084','500085','500086','500087','500089','500090','500091','500094','500095','500096','500100','500104','500106','500110','500111','500114','500117','500118','500133','500138','502032','502033','502300','502307','502319','502324','502325'],
  products:[
    {id:'gj',name:'Gulab Jamun',note:'Soft khoya dumplings soaked in cardamom syrup and finished with pistachio.',img:'images/gulab-jamun.jpg',prices:{250:220,500:420,1000:800},
     angles:[['Plate',1,'56% 50%'],['Close-up',1.9,'56% 45%'],['Glaze',2.8,'58% 38%']]},
    {id:'dl',name:'Dry Fruit Laddu',note:'Almonds, cashews, pistachios and dates roasted in ghee and rolled by hand.',img:'',prices:{250:300,500:580,1000:1100},angles:[]}
  ]
};

/* ---------- 1. Welcome intro ---------- */
(function(){
const $=s=>document.querySelector(s), KEY='oe_intro_seen';
const intro=$('#intro');window.OE_PHOTO=$('#ph').src;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=matchMedia('(max-width:700px), (pointer:coarse)').matches;
let seen=false; try{seen=localStorage.getItem(KEY)==='1'}catch(e){}
$('#replay').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){} location.reload()};
if(seen||typeof gsap==='undefined'||location.hash==='#admin'){intro.remove();return}
document.body.style.overflow='hidden';

/* ---------- sound (off by default, original synth only) ---------- */
let ac=null,pad=null,soundOn=false;
function sfxDrip(){ if(!soundOn||!ac)return; const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
  o.frequency.setValueAtTime(900,t);o.frequency.exponentialRampToValueAtTime(260,t+.25);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.09,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.35);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.4)}
function stopPad(){ if(pad){pad.g.gain.linearRampToValueAtTime(0,ac.currentTime+.6);const p=pad;setTimeout(()=>p.o.forEach(x=>x.stop()),700);pad=null}}
$('#sound').onclick=e=>{ soundOn=!soundOn; e.target.setAttribute('aria-pressed',soundOn); e.target.textContent=soundOn?'Sound on':'Sound off';
  if(soundOn){ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); const g=ac.createGain(); g.gain.value=0; g.connect(ac.destination);
    const o=[110,164.81,220].map(f=>{const x=ac.createOscillator();x.type='sine';x.frequency.value=f;x.connect(g);x.start();return x});
    g.gain.linearRampToValueAtTime(.025,ac.currentTime+1.5); pad={o,g}; } else stopPad(); };

/* ---------- typography ---------- */
const h1=$('#h1'); const txt=h1.textContent; h1.textContent='';
txt.split(' ').forEach((w,i,a)=>{const s=document.createElement('span');s.className='w';s.setAttribute('aria-hidden','true');
  [...w].forEach(ch=>{const c=document.createElement('span');c.className='c';c.textContent=ch;s.appendChild(c)});
  h1.appendChild(s); if(i<a.length-1)h1.appendChild(document.createTextNode(' '))});
const chars=h1.querySelectorAll('.c');
gsap.set([chars,'#sub','#fine','#enter'],{opacity:0});
$('#enter').addEventListener('pointermove',e=>{const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--x',((e.clientX-r.left)/r.width*100)+'%')});

function textIn(tl,t){
  tl.to(chars,{opacity:1,y:0,filter:'blur(0px)',duration:1,stagger:.04,ease:'power2.out'},t)
    .fromTo('#sub',{opacity:0,y:10},{opacity:1,y:0,duration:1.2,ease:'power2.out'},t+1.1)
    .fromTo('#fine',{opacity:0},{opacity:1,duration:1.2},t+1.5)
    .fromTo('#enter',{opacity:0,y:14},{opacity:1,y:0,duration:1,ease:'power2.out'},t+1.9);
  gsap.set(chars,{y:18,filter:'blur(8px)'});
}

/* ---------- photo stage ---------- */
const stage=$('#stage'),veil=$('#veil'),RATIO=1920/1072,FX=.565,FY=.52;
const Z={s:1},R={v:-35};let done=false,raf=0,tl=null,loop=null;
const apply=()=>gsap.set(stage,{scale:Z.s}), setR=()=>veil.style.setProperty('--r',R.v+'%');
function layout(){const vw=innerWidth,vh=innerHeight,portrait=vw/vh<.9;
  let h=Math.max(vh,vw/RATIO)*(portrait?1.25:1),w=h*RATIO;
  let l=Math.min(0,Math.max(vw-w,vw*.5-FX*w)),t=Math.min(0,Math.max(vh-h,vh*.4-FY*h));
  Object.assign(stage.style,{left:l+'px',top:t+'px',width:w+'px',height:h+'px',transformOrigin:(FX*100)+'% '+(FY*100)+'%'});
  stage.style.setProperty('--w',w+'px');cv.width=vw*dpr;cv.height=vh*dpr}

/* gold dust */
const cv=$('#dust'),cx=cv.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),dust={v:0};
const P=Array.from({length:mobile?18:40},()=>({x:Math.random(),y:Math.random(),r:1+Math.random()*2.2,v:.01+Math.random()*.03,ph:Math.random()*6,c:Math.random()>.35?'233,199,123':'184,217,138'}));
let last=performance.now();
function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.05);last=now;
  cx.clearRect(0,0,cv.width,cv.height);if(dust.v<.01)return;
  for(const p of P){p.y-=p.v*dt;p.x+=Math.sin(now/1500+p.ph)*.00012;if(p.y<-.02){p.y=1.02;p.x=Math.random()}
    const X=p.x*cv.width,Y=p.y*cv.height,a=dust.v*(.45+.4*Math.sin(now/700+p.ph)),r=p.r*dpr;
    cx.fillStyle='rgba('+p.c+','+(a*.18)+')';cx.beginPath();cx.arc(X,Y,r*3,0,7);cx.fill();
    cx.fillStyle='rgba('+p.c+','+a+')';cx.beginPath();cx.arc(X,Y,r,0,7);cx.fill()}}
addEventListener('resize',layout);layout();
if(!reduce)raf=requestAnimationFrame(frame);

/* ---------- finish ---------- */
function finish(fast){
  if(done)return;done=true;try{localStorage.setItem(KEY,'1')}catch(e){}
  stopPad();$('#enter').disabled=true;if(tl)tl.kill();if(loop)loop.kill();
  const out=()=>{cancelAnimationFrame(raf);removeEventListener('resize',layout);intro.remove();document.body.style.overflow='';scrollTo(0,0)};
  if(fast||reduce){out();return}
  gsap.timeline({onComplete:out})
   .to('.copy,.ctl,#brand',{opacity:0,duration:.6},0)
   .to(Z,{s:Z.s*1.9,duration:1.9,ease:'power2.inOut',onUpdate:apply},0)
   .to('#syrup',{clipPath:'inset(0 0 0% 0)',duration:1.4,ease:'power2.inOut'},.7)
   .to('#syrup',{clipPath:'inset(100% 0 0 0)',duration:1.4,ease:'power2.inOut'},2.3);
}
$('#skip').onclick=()=>finish(true);
$('#enter').onclick=()=>finish(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!done)finish(true)});

/* ---------- timeline (about 5.5s) ---------- */
function impact(big){sfxDrip();gsap.set('#drop',{opacity:0});
  gsap.fromTo('#pulse',{scale:.2,opacity:big?1:.6},{scale:big?2.6:1.5,opacity:0,duration:big?1.5:1,ease:'power2.out'});
  if(big)gsap.fromTo('#flash',{opacity:.45},{opacity:0,duration:.7})}
function startLoop(){loop=gsap.timeline({repeat:-1,repeatDelay:1.6});
  loop.set('#drop',{opacity:1,top:'-4%'}).to('#drop',{top:'25.5%',duration:1.4,ease:'power2.in'}).call(()=>impact(false))}
if(reduce){R.v=120;setR();$('#brand').style.opacity=1;gsap.set([chars,'#sub','#fine','#enter'],{opacity:1,y:0,filter:'none'});}
else{
  setR();tl=gsap.timeline();
  tl.to('#brand',{opacity:1,duration:1.6,ease:'power2.out'},.2).to(Z,{s:1.22,duration:8.5,ease:'none',onUpdate:apply},0)
    .to('#drop',{opacity:1,duration:.8},.3)
    .fromTo('#drop',{top:'-4%'},{top:'25.5%',duration:1.6,ease:'power2.in'},.4)
    .add(()=>impact(true),2.0)
    .to(R,{v:120,duration:3.2,ease:'power2.inOut',onUpdate:setR},2.0)
    .set('#glint',{opacity:1},3.3).fromTo('#glint',{left:'-40%'},{left:'130%',duration:2.2,ease:'power1.inOut'},3.3)
    .to(dust,{v:1,duration:2.2},2.8)
    .call(startLoop,null,4.6);
  textIn(tl,4.2);
}
})();

/* ---------- 2. Shop, cart, checkout, payment ---------- */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const PHOTO=window.OE_PHOTO||'',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const CFG=Object.assign({demo:!OE_CONFIG.API_URL},OE_CONFIG),PRODUCTS=OE_CONFIG.products;
const fmt=n=>'₹'+n.toLocaleString('en-IN'),SIZES=[250,500,1000],lab=s=>s===1000?'1 kg':s+' g';
let cart=[];try{cart=JSON.parse(localStorage.getItem('oe_cart')||'[]').filter(i=>PRODUCTS.some(p=>p.id===i.id))}catch(e){}
const save=()=>{try{localStorage.setItem('oe_cart',JSON.stringify(cart))}catch(e){}};
const P=id=>PRODUCTS.find(p=>p.id===id),line=i=>P(i.id).prices[i.size]*i.qty;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2400)}
/* nav */
if(window.gsap)gsap.registerPlugin(...[window.ScrollTrigger,window.ScrollToPlugin].filter(Boolean));
function goTo(id){const el=$('#'+id);if(window.gsap&&window.ScrollToPlugin&&!reduce)gsap.to(window,{scrollTo:{y:el,autoKill:true},duration:1.5,ease:'power3.inOut'});else el.scrollIntoView({behavior:reduce?'auto':'smooth'})}
$$('[data-go]').forEach(b=>b.onclick=()=>{closeAll();goTo(b.dataset.go)});
$('#acct').onclick=()=>toast('Accounts connect to your backend. Guest checkout works now.');
addEventListener('scroll',()=>$('#hdr').classList.toggle('on',scrollY>60),{passive:true});
$('#heroImg').src=PHOTO;$('#storyImg').src=PHOTO;$('#cinfo').textContent=CFG.contact;
/* showroom */
const S={p:0,size:500,qty:1,ang:0};
function showroom(fade){const p=PRODUCTS[S.p];
  $('#tabs').innerHTML=PRODUCTS.map((x,i)=>`<button class="tab" role="tab" aria-selected="${i===S.p}" data-i="${i}">${x.name}</button>`).join('');
  $('#pnote').textContent=p.note;
  $('#sizes').innerHTML=SIZES.map(z=>`<button class="chip" role="radio" aria-checked="${z===S.size}" data-z="${z}">${lab(z)} · ${fmt(p.prices[z])}</button>`).join('');
  $('#qv').textContent=S.qty;$('#pprice').textContent=fmt(p.prices[S.size]*S.qty);
  if(S.shown!==S.p){S.shown=S.p;$('#view').innerHTML=p.img?`<div class="tilt"><img alt="${p.name}" src="${p.img}"></div>`:`<div class="ph">Your ${p.name} photograph goes here.<br>Use a real photo of the actual product.</div>`}
  $('#angles').innerHTML=p.angles.map((a,i)=>`<button class="ang" aria-pressed="${i===S.ang}" data-a="${i}">${a[0]}</button>`).join('');
  angle();if(fade&&window.gsap&&!reduce)gsap.fromTo('#view',{opacity:0},{opacity:1,duration:.9,ease:'power2.out'})}
function angle(){const p=PRODUCTS[S.p],im=$('#view img');if(!im||!p.angles.length)return;const a=p.angles[S.ang];im.style.transformOrigin=a[2];im.style.transform=`scale(${a[1]})`;im.style.objectPosition=a[2]}
$('#tabs').onclick=e=>{const b=e.target.closest('.tab');if(b){S.p=+b.dataset.i;S.ang=0;showroom(true)}};
$('#sizes').onclick=e=>{const b=e.target.closest('.chip');if(b){S.size=+b.dataset.z;showroom()}};
$('#angles').onclick=e=>{const b=e.target.closest('.ang');if(b){S.ang=+b.dataset.a;showroom()}};
$('#qm').onclick=()=>{S.qty=Math.max(1,S.qty-1);showroom()};$('#qp').onclick=()=>{S.qty=Math.min(20,S.qty+1);showroom()};
$('#view').addEventListener('pointermove',e=>{if(reduce)return;const t=$('#view .tilt');if(!t)return;const r=e.currentTarget.getBoundingClientRect();t.style.transform=`rotateY(${((e.clientX-r.left)/r.width-.5)*8}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*8}deg)`});
$('#view').addEventListener('pointerleave',()=>{const t=$('#view .tilt');if(t)t.style.transform=''});
$('#add').onclick=()=>{const f=cart.find(i=>i.id===P(PRODUCTS[S.p].id).id&&i.size===S.size);f?f.qty=Math.min(50,f.qty+S.qty):cart.push({id:PRODUCTS[S.p].id,size:S.size,qty:S.qty});
  save();renderCart();toast(`${PRODUCTS[S.p].name} added to cart`);
  if(window.gsap&&!reduce){gsap.fromTo('#cnt',{scale:1.9},{scale:1,duration:1.1,ease:'elastic.out(1,.4)'});gsap.fromTo('#add',{scale:.96},{scale:1,duration:.8,ease:'power2.out'})}};
/* cart */
const totals=()=>{const sub=cart.reduce((a,i)=>a+line(i),0),del=!sub||sub>=CFG.freeAbove?0:CFG.fee;return{sub,del,total:sub+del}};
const totHTML=t=>`<div><span>Subtotal</span><span>${fmt(t.sub)}</span></div><div><span>Delivery</span><span>${t.sub?(t.del?fmt(t.del):'Free'):'-'}</span></div><div class="g"><span>Total</span><span>${fmt(t.total)}</span></div>`+(t.sub&&t.del?`<small>Free delivery above ${fmt(CFG.freeAbove)}</small>`:'');
function renderCart(){$('#cnt').textContent=cart.reduce((a,i)=>a+i.qty,0);
  $('#items').innerHTML=cart.length?cart.map((i,k)=>`<div class="it"><div><b>${P(i.id).name}</b><br><small>${lab(i.size)} · ${fmt(P(i.id).prices[i.size])} each</small></div><b>${fmt(line(i))}</b>
   <div class="qty"><button data-k="${k}" data-d="-1" aria-label="Decrease">−</button><span>${i.qty}</span><button data-k="${k}" data-d="1" aria-label="Increase">+</button></div><button class="x" data-k="${k}" data-d="0" style="justify-self:end;padding:6px 12px">Remove</button></div>`).join(''):'<p>Your cart is empty. Pick something sweet.</p>';
  $('#tot').innerHTML=totHTML(totals());$('#goCo').disabled=!cart.length}
$('#items').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;const i=cart[+b.dataset.k],d=+b.dataset.d;if(!d)cart.splice(+b.dataset.k,1);else{i.qty+=d;if(i.qty<1)cart.splice(+b.dataset.k,1);i&&(i.qty=Math.min(50,i.qty))}save();renderCart()};
const lastF={};function openCart(){renderCart();$('#cart').classList.add('open');$('#scrim').classList.add('on');$('#cart').setAttribute('aria-hidden','false');$('#cartClose').focus()}
function closeAll(){$('#cart').classList.remove('open');$('#scrim').classList.remove('on');$('#cart').setAttribute('aria-hidden','true')}
$('#cartBtn').onclick=openCart;$('#cartClose').onclick=closeAll;$('#scrim').onclick=closeAll;
addEventListener('keydown',e=>{if(e.key==='Escape'){closeAll();if($('#co').classList.contains('open')&&!$('#co').dataset.done)hideCo()}});
/* pre-order dates */
const dfmt=d=>d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const firstDay=()=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()+(n.getHours()<CFG.cutoff?1:2))};
function renderPre(){const d=firstDay(),late=new Date().getHours()>=CFG.cutoff;
  $('#pre').innerHTML=`<div class="card"><b>1. Order</b>Place your order by ${CFG.cutoff>12?CFG.cutoff-12:CFG.cutoff} PM ${late?'(today’s window has closed, so your earliest day is shown)':'today'}.</div><div class="card"><b>2. We prepare</b>Your sweets are made fresh on the morning of ${dfmt(d)}.</div><div class="card"><b>3. We deliver</b>Delivered on ${dfmt(d)}, in the morning or evening slot you choose.</div>`}
/* checkout */
let GEO=null;
function showCo(){const co=$('#co');document.body.style.overflow='hidden';co.classList.add('open');co.scrollTop=0;if(window.gsap&&!reduce)gsap.fromTo(co,{opacity:0},{opacity:1,duration:.8,ease:'power2.out'})}
function hideCo(cb){const co=$('#co'),fin=()=>{co.classList.remove('open');document.body.style.overflow='';co.style.opacity='';cb&&cb()};if(window.gsap&&!reduce)gsap.to(co,{opacity:0,duration:.6,ease:'power2.in',onComplete:fin});else fin()}
function openCo(){closeAll();GEO=null;const t=totals(),first=firstDay(),opts=[...Array(7)].map((_,i)=>{const d=new Date(first.getFullYear(),first.getMonth(),first.getDate()+i);return`<option value="${d.toDateString()}">${dfmt(d)}</option>`}).join('');
  const co=$('#co');co.dataset.done='';co.innerHTML=`<div class="coin"><div class="avail"><b>Delivery available within 20 km of Miyapur, Hyderabad.</b><br>Pre-order by ${CFG.cutoff-12} PM for delivery the next day. Earliest delivery for you: ${dfmt(first)}.</div>
  <div><button class="x" id="coBack">Back</button><h2 style="margin:14px 0 4px">Delivery details</h2>
  <label for="fn">Full name</label><input id="fn" autocomplete="name"><div class="err" id="e-fn"></div>
  <label for="fp">Mobile number</label><input id="fp" inputmode="numeric" maxlength="10" autocomplete="tel-national"><div class="err" id="e-fp"></div>
  <label for="fa">Delivery address</label><textarea id="fa" rows="3" autocomplete="street-address"></textarea><div class="err" id="e-fa"></div>
  <label for="fz">PIN code</label><input id="fz" inputmode="numeric" maxlength="6" autocomplete="postal-code"><div class="err" id="e-fz"></div><button type="button" class="x" id="geo">Share my location (optional)</button><div class="err" id="geoNote" style="color:#2b6b2b"></div>
  <label for="fd">Delivery date</label><select id="fd">${opts}</select>
  <label for="fs">Delivery slot</label><select id="fs"><option value="10 AM to 1 PM">10 AM to 1 PM</option><option value="4 PM to 8 PM">4 PM to 8 PM</option></select></div>
  <div class="sum"><h3>Your order</h3>${cart.map(i=>`<div class="it" style="grid-template-columns:1fr auto"><span>${P(i.id).name} · ${lab(i.size)} × ${i.qty}</span><b>${fmt(line(i))}</b></div>`).join('')}<div class="tot">${totHTML(t)}</div>
  <div class="when" id="when"></div><button class="btn pri" id="payBtn">Pay ${fmt(t.total)} securely</button><div class="err" id="e-pay" role="alert"></div><small style="opacity:.7">Payments are handled by Razorpay (UPI, cards, netbanking, wallets).</small></div></div>`;
  showCo();$('#coBack').onclick=()=>hideCo();$('#fn').focus({preventScroll:true});
  const upd=()=>{const d=new Date($('#fd').value);$('#when').innerHTML=`<b>Prepared fresh:</b> ${dfmt(d)} morning<br><b>Delivery:</b> ${dfmt(d)}, ${$('#fs').value}`};$('#fd').onchange=$('#fs').onchange=upd;upd();
  $('#fz').oninput=e=>{const v=e.target.value;$('#e-fz').textContent=v.length===6&&!CFG.pins.includes(v)?'Sorry, we only deliver within 20 km of Miyapur, Hyderabad.':''};
  $('#geo').onclick=()=>{const n=$('#geoNote');if(!navigator.geolocation){n.textContent='Location is not available on this device. Your address will be used.';return}n.textContent='Finding your location…';
    navigator.geolocation.getCurrentPosition(p=>{GEO={lat:+p.coords.latitude.toFixed(6),lng:+p.coords.longitude.toFixed(6)};n.textContent='Location saved (within about '+Math.round(p.coords.accuracy)+' m). This helps our rider find you.'},()=>{GEO=null;n.textContent='Could not get your location. Your address will be used.'},{enableHighAccuracy:true,timeout:10000})};
  $('#payBtn').onclick=pay}
$('#goCo').onclick=openCo;
function collect(){return{customer:{name:$('#fn').value.trim(),phone:$('#fp').value.trim(),address:$('#fa').value.trim(),pin:$('#fz').value.trim(),geo:GEO||undefined},delivery:{date:$('#fd').value,slot:$('#fs').value},items:cart.map(({id,size,qty})=>({id,size,qty}))}}
function validate(d){const c=d.customer,e={fn:c.name.length<2?'Enter your name.':'',fp:/^[6-9]\d{9}$/.test(c.phone)?'':'Enter a valid 10-digit mobile number.',fa:c.address.length<10?'Enter your full address.':'',fz:CFG.pins.includes(c.pin)?'':'Enter a PIN code within 20 km of Miyapur, Hyderabad.'};
  Object.keys(e).forEach(k=>$('#e-'+k).textContent=e[k]);const bad=Object.keys(e).find(k=>e[k]);if(bad)$('#'+bad).focus();return!bad}
function loadRzp(){return new Promise((ok,no)=>{if(window.Razorpay)return ok();const s=document.createElement('script');s.src='https://checkout.razorpay.com/v1/checkout.js';s.onload=ok;s.onerror=()=>no(new Error('rzp-load'));document.head.appendChild(s)})}
async function api(action,body){const r=await fetch(CFG.API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({action},body||{})),redirect:'follow'});const j=await r.json();if(j.error)throw new Error(j.error);return j}
function payStatic(d){const t=totals(),id='OE-'+Date.now().toString(36).toUpperCase().slice(-7),dt=new Date(d.delivery.date),it=cart.map(i=>P(i.id).name+' '+lab(i.size)+' x'+i.qty).join('; ');
  return loadRzp().then(()=>new Promise((ok,no)=>{const rz=new Razorpay({key:CFG.RAZORPAY_KEY_ID,amount:t.total*100,currency:'INR',name:'Jaamun',description:'Sweets pre-order '+id,prefill:{name:d.customer.name,contact:d.customer.phone},
    notes:{order_id:id,name:d.customer.name,phone:d.customer.phone,address:d.customer.address.slice(0,250),pin:d.customer.pin,deliver_on:dfmt(dt)+', '+d.delivery.slot,items:it.slice(0,250),expected_total:'Rs '+t.total,map:d.customer.geo?d.customer.geo.lat+','+d.customer.geo.lng:''},
    theme:{color:'#A52D69'},handler:x=>{const o={id,payId:x.razorpay_payment_id,wa:true};emailOrder(d,o,t,it,dt);ok(o)},modal:{ondismiss:()=>no(new Error('Payment cancelled. Your cart is saved.'))}});
    rz.on('payment.failed',r=>no(new Error((r.error&&r.error.description)||'Payment failed. Please try again.')));rz.open()}))}
function emailOrder(d,o,t,it,dt){if(!CFG.WEB3FORMS_KEY)return;try{fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:CFG.WEB3FORMS_KEY,subject:'New paid order '+o.id+' (Rs '+t.total+')',from_name:'Jaamun shop',name:d.customer.name,phone:d.customer.phone,address:d.customer.address+' '+d.customer.pin,deliver_on:dfmt(dt)+', '+d.delivery.slot,items:it,total_expected:'Rs '+t.total,razorpay_payment_id:o.payId,map:d.customer.geo?'https://www.google.com/maps/search/?api=1&query='+d.customer.geo.lat+','+d.customer.geo.lng:''})}).catch(()=>{})}catch(e){}}
function waLink(o,d,t){const a=$('#waBtn');if(!a)return;const dt=new Date(d.delivery.date);
  a.href='https://wa.me/'+CFG.WHATSAPP.replace(/\D/g,'')+'?text='+encodeURIComponent('New order '+o.id+'\nPaid Rs '+t.total+(o.payId?' (Razorpay '+o.payId+')':'')+'\n'+cart.map(i=>P(i.id).name+' '+lab(i.size)+' x'+i.qty).join(', ')+'\nName: '+d.customer.name+'\nPhone: '+d.customer.phone+'\nAddress: '+d.customer.address+' '+d.customer.pin+'\nDeliver: '+dfmt(dt)+', '+d.delivery.slot)}
async function pay(){const d=collect();if(!validate(d))return;const btn=$('#payBtn'),err=$('#e-pay');btn.disabled=true;err.textContent='';let order=null;
  try{
    if(!CFG.API_URL&&!CFG.RAZORPAY_KEY_ID){order={id:'OE-'+String(Date.now()).slice(-6),demo:true}}
    else if(!CFG.API_URL){order=await payStatic(d)}
    else{const o=await api('create',d);await loadRzp();
      order=await new Promise((ok,no)=>{const rz=new Razorpay({key:o.key,amount:o.amount,currency:'INR',order_id:o.id,name:'Jaamun',description:'Sweets pre-order',prefill:{name:d.customer.name,contact:d.customer.phone},theme:{color:'#A52D69'},
        handler:async x=>{try{await api('verify',x);ok({id:o.id})}catch(z){no(new Error('Payment received but could not be confirmed. Please contact us with payment ID '+(x.razorpay_payment_id||'')+'.'))}},
        modal:{ondismiss:()=>no(new Error('Payment cancelled. Your cart is saved.'))}});
        rz.on('payment.failed',r=>no(new Error((r.error&&r.error.description)||'Payment failed. Please try again.')));rz.open()})}
  }catch(x){err.textContent=x.message||'Something went wrong.';btn.disabled=false;return}
  done(order,d)}
function done(o,d){const t=totals(),dt=new Date(d.delivery.date),co=$('#co');co.dataset.done='1';
  co.innerHTML=`<div class="coin" style="grid-template-columns:1fr;max-width:620px;text-align:center"><h2 style="font-size:2.4rem">${o.demo?'Demo order placed':'Thank you for choosing Jaamun'}</h2>
  <div id="mk" style="max-width:440px;margin:6px auto 0"></div><p id="mkc" aria-live="polite" style="margin:4px 0 18px;font-family:var(--serif);font-size:1.35rem;font-style:italic;min-height:1.6em"></p>
  <div class="sum" style="text-align:left"><div class="tot"><div><span>Order ID</span><b id="oid"></b></div><div><span>${o.demo?'Amount (not charged)':'Amount paid'}</span><b>${fmt(t.total)}</b></div></div>
  ${cart.map(i=>`<div class="it" style="grid-template-columns:1fr auto"><span>${P(i.id).name} · ${lab(i.size)} × ${i.qty}</span><b>${fmt(line(i))}</b></div>`).join('')}
  <div class="when"><b>Prepared fresh:</b> ${dfmt(dt)} morning<br><b>Delivery:</b> ${dfmt(dt)}, ${d.delivery.slot}<br><b>To:</b> <span id="oto"></span></div></div>
  ${CFG.WHATSAPP&&o.wa?'<a class="btn pri" id="waBtn" target="_blank" rel="noopener" style="display:block;text-align:center;text-decoration:none;margin-bottom:10px">Send order details to us on WhatsApp</a>':''}${o.demo?'<p class="when">No payment was taken: this preview has no payment server. Connect server.js with your Razorpay keys to take real payments.</p>':''}
  <button class="btn pri" id="coDone">Back to the sweets</button></div>`;
  $('#oid').textContent=o.id;co.scrollTop=0;requestAnimationFrame(()=>{co.scrollTop=0});if(window.gsap&&!reduce)gsap.fromTo('#co .coin',{opacity:0,y:18},{opacity:1,y:0,duration:1,ease:'power2.out'});makingAnim();waLink(o,d,t);$('#oto').textContent=d.customer.name+', '+d.customer.address+', '+d.customer.pin;
  if(o.demo){try{const L=JSON.parse(localStorage.getItem('oe_orders')||'[]');L.push({id:o.id,items:cart.map(i=>({id:i.id,name:P(i.id).name,size:i.size,qty:i.qty,price:P(i.id).prices[i.size]})),customer:d.customer,delivery:d.delivery,amount:t.total,status:'demo',fulfil:'new',createdAt:new Date().toISOString()});localStorage.setItem('oe_orders',JSON.stringify(L))}catch(e){}}
  cart=[];save();renderCart();$('#coDone').onclick=()=>hideCo(()=>scrollTo(0,0))}
/* laddu-making animation shown on the order confirmation */
function makingAnim(){const host=$('#mk'),cap=$('#mkc');if(!host)return;
  const steps=['Roasting dry fruits in ghee…','Mixing everything together…','Rolling each laddu by hand…','Your sweets are now being made in our kitchen.'],ns='http://www.w3.org/2000/svg';
  host.innerHTML=`<svg viewBox="0 0 400 240" width="100%" aria-hidden="true" style="overflow:visible"><defs>
  <radialGradient id="lg" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e8b068"/><stop offset=".55" stop-color="#b46f2e"/><stop offset="1" stop-color="#6e3b14"/></radialGradient>
  <linearGradient id="bgr" x1="0" x2="1"><stop offset="0" stop-color="#2c1840"/><stop offset=".5" stop-color="#4a2a63"/><stop offset="1" stop-color="#190E25"/></linearGradient></defs>
  <ellipse cx="305" cy="202" rx="96" ry="16" fill="rgba(25,14,37,.08)" stroke="#E9C77B"/>
  <path d="M50 110C50 172 85 198 120 198S190 172 190 110Z" fill="url(#bgr)"/><ellipse cx="120" cy="110" rx="70" ry="12" fill="#2c1840" stroke="#E9C77B"/>
  <ellipse id="mx" cx="120" cy="111" rx="62" ry="8" fill="#9a5622" opacity="0"/>
  <rect id="gh" x="118" y="-10" width="4" height="120" rx="2" fill="#E9C77B" opacity="0"/><g id="ings"></g>
  <line id="sp" x1="120" y1="112" x2="152" y2="30" stroke="#C47B43" stroke-width="5" stroke-linecap="round" opacity="0"/><g id="ld"></g><g id="sk"></g></svg>`;
  const mk=(t,a,p)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);(p||host.querySelector('svg')).appendChild(e);return e};
  const TY=[{rx:5,ry:3.5,fill:'#B8D98A'},{rx:3.5,ry:6,fill:'#c9a06a'},{rx:4.5,ry:4.5,fill:'#e3c58f'},{rx:6,ry:4,fill:'#5a2a12'}];
  const ings=[...Array(10)].map((_,i)=>mk('ellipse',Object.assign({cx:100+Math.random()*40,cy:0,opacity:0},TY[i%4]),$('#ings')));
  const spots=['#B8D98A','#E9C77B','#d9b37a','#B8D98A','#e3c58f','#8aa860'],FIN=[[262,182],[306,182],[350,182],[284,148],[328,148]];
  const lads=FIN.map(()=>{const g=mk('g',{},$('#ld'));mk('circle',{r:22,fill:'url(#lg)'},g);
    spots.forEach(c=>mk('ellipse',{cx:(Math.random()-.5)*30,cy:(Math.random()-.5)*30,rx:3.2,ry:2.2,fill:c,transform:'rotate('+Math.random()*180+')'},g));
    mk('ellipse',{cx:-8,cy:-9,rx:6,ry:3.5,fill:'rgba(255,255,255,.4)',transform:'rotate(-30 -8 -9)'},g);return g});
  if(reduce||!window.gsap){lads.forEach((g,i)=>g.setAttribute('transform','translate('+FIN[i]+')'));cap.textContent=steps[3];return}
  gsap.set('#gh',{transformOrigin:'50% 0%'});gsap.set(lads,{x:120,y:100,scale:0});
  const tl=gsap.timeline(),c=i=>()=>{cap.textContent=steps[i]};
  tl.call(c(0),null,0).set('#gh',{opacity:1},.1).fromTo('#gh',{scaleY:0},{scaleY:1,duration:.3,ease:'none'},.1).to('#gh',{opacity:0,duration:.3},1.2).to('#mx',{opacity:1,duration:1.2},.4);
  ings.forEach((e,i)=>{const t=.2+i*.1;tl.set(e,{opacity:1},t).fromTo(e,{y:-30},{y:104,duration:.45,ease:'power2.in'},t).set(e,{opacity:0},t+.45)});
  tl.call(c(1),null,1.5).to('#sp',{opacity:1,duration:.2},1.5).fromTo('#sp',{rotation:-25,svgOrigin:'120 112'},{rotation:25,svgOrigin:'120 112',duration:.22,yoyo:true,repeat:5,ease:'sine.inOut'},1.5).to('#sp',{opacity:0,duration:.2},2.85).to('#mx',{fill:'#b46f2e',duration:1},1.5)
    .call(c(2),null,2.9);
  lads.forEach((g,i)=>{const t=2.9+i*.22;tl.to(g,{scale:1,duration:.2},t).to(g,{x:FIN[i][0],duration:.62,ease:'none'},t).to(g,{y:60,duration:.25,ease:'power2.out'},t).to(g,{y:FIN[i][1],duration:.45,ease:'bounce.out'},t+.25).to(g,{rotation:360,duration:.7},t)});
  const end=2.9+4*.22+.7,sk=[...Array(7)].map((_,i)=>mk('circle',{cx:250+i*18,cy:118+(i%3)*14,r:3,fill:'#E9C77B',opacity:0},$('#sk')));
  tl.fromTo(sk,{scale:0,opacity:1,transformOrigin:'center'},{scale:1.6,opacity:0,duration:.6,stagger:.06},end).call(c(3),null,end)}
/* scroll storytelling */
const story=$('#story'),steps=$$('.step');
if(window.gsap&&window.ScrollTrigger&&!reduce){gsap.registerPlugin(ScrollTrigger);
  gsap.to('#heroImg',{scale:1.18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1.4}});
  ScrollTrigger.create({trigger:story,start:'top top',end:'bottom bottom',scrub:1.4,onUpdate:s=>{const p=s.progress,im=$('#storyImg');im.style.transformOrigin='56% '+(62-p*30)+'%';im.style.transform='scale('+(1+p*1.1)+')';
    const k=Math.min(2,Math.floor(p*3));steps.forEach((e,i)=>e.classList.toggle('on',i===k))}})}
else story.classList.add('static');
showroom();renderCart();renderPre();
})();

/* ---------- 3. Admin dashboard (open your-site/#admin) ---------- */
function OEAdmin(root,opt){
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>'₹'+Number(n||0).toLocaleString('en-IN'),lab=s=>s==1000?'1 kg':s+' g';
const dfmt=d=>d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const tfmt=s=>new Date(s).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
const $=s=>root.querySelector(s);
let pw='',mode='',orders=[],tab='new',q='',seen=null,fresh=new Set(),timer=0,msg='';
const FUL={new:'New',preparing:'Preparing',out:'Out for delivery',delivered:'Delivered',cancelled:'Cancelled'};
const NEXT={new:['preparing','Start preparing'],preparing:['out','Out for delivery'],out:['delivered','Mark delivered']};
const readDemo=()=>{try{return JSON.parse(localStorage.getItem('oe_orders')||'[]')}catch(e){return[]}};
const call=async(action,extra)=>{const r=await fetch(opt.api,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({action,pw},extra||{})),redirect:'follow'});return r.json()};
function gate(m){clearInterval(timer);root.innerHTML='<div class="ag"><h1>Orders</h1><p style="margin:0;opacity:.8">Staff sign-in</p><input id="apw" type="password" placeholder="Admin password" autocomplete="current-password" aria-label="Admin password"><button class="ab" id="ago">Sign in</button><div class="aerr" id="aerr" role="alert">'+esc(m||'')+'</div>'+(opt.back?'<button class="al" id="aback">Back to shop</button>':'')+'</div>';
  $('#ago').onclick=login;$('#apw').onkeydown=e=>{if(e.key==='Enter')login()};if(opt.back)$('#aback').onclick=opt.back;$('#apw').focus()}
async function login(){pw=$('#apw').value;$('#ago').disabled=true;
  try{const j=await call('list');if(j.error){gate(j.error);return}mode='api';orders=j.orders;start()}catch(e){gate('Cannot reach the orders service.')}}
function info(){root.innerHTML='<div class="ag"><h1>Orders</h1><p style="margin:0;line-height:1.6">Easy mode is on. Each paid order is emailed to you (if you set WEB3FORMS_KEY) and appears in your Razorpay Dashboard under Payments, with the address, items and delivery date in its Notes.</p><a class="ab" target="_blank" rel="noopener" href="https://dashboard.razorpay.com/app/payments" style="text-decoration:none">Open Razorpay payments</a>'+(opt.back?'<button class="al" id="aback">Back to shop</button>':'')+'</div>';if(opt.back)$('#aback').onclick=opt.back}
function init(){if(!opt.api){if(opt.demoOk){mode='demo';orders=readDemo();start()}else info()}else gate()}
async function refresh(){
  if(mode==='demo')orders=readDemo();
  else try{const j=await call('list');if(j.error){gate(j.error);return}orders=j.orders}catch(e){return}
  const ids=orders.map(o=>o.id);if(seen){ids.forEach(i=>{if(!seen.has(i))fresh.add(i)})}seen=new Set(ids);
  document.title=(fresh.size?'('+fresh.size+') New order · ':'')+'Orders';render()}
function start(){seen=new Set(orders.map(o=>o.id));render();clearInterval(timer);timer=setInterval(refresh,20000)}
async function setF(id,f){
  if(mode==='demo'){const L=readDemo(),o=L.find(x=>x.id===id);if(o){o.fulfil=f;try{localStorage.setItem('oe_orders',JSON.stringify(L))}catch(e){}}orders=L;fresh.delete(id);render();return}
  try{const j=await call('status',{id,fulfil:f});if(j.error){msg=j.error;render();return}const o=orders.find(x=>x.id===id);if(o)o.fulfil=f;fresh.delete(id);msg='';render()}catch(e){msg='Network error.';render()}}
const fl=o=>o.fulfil||'new',paidish=o=>o.status==='paid'||o.status==='demo';
function list(){let L=orders.slice().sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
  if(tab==='unpaid')L=L.filter(o=>o.status==='created');else{L=L.filter(o=>paidish(o));if(tab!=='all')L=L.filter(o=>fl(o)===tab)}
  if(q){const s=q.toLowerCase();L=L.filter(o=>(o.id+' '+o.customer.name+' '+o.customer.phone+' '+o.customer.pin+' '+o.customer.address).toLowerCase().includes(s))}return L}
function card(o){const c=o.customer,d=new Date(o.delivery.date),ph=String(c.phone||'').replace(/\D/g,''),g=c.geo&&isFinite(c.geo.lat)&&isFinite(c.geo.lng);
  const map='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(g?c.geo.lat+','+c.geo.lng:c.address+' '+c.pin+' Hyderabad');
  const f=fl(o),nx=NEXT[f];
  return '<article class="oc'+(fresh.has(o.id)?' isnew':'')+'"><div class="oh"><b>#'+esc(o.id)+'</b><span class="bd '+esc(o.status)+'">'+(o.status==='paid'?'Paid':o.status==='demo'?'Demo (not paid)':'Payment not completed')+'</span><span class="bd f-'+esc(f)+'">'+esc(FUL[f]||f)+'</span><time>'+esc(tfmt(o.createdAt))+'</time></div>'
  +'<div class="og"><section><h4>Customer</h4><div><b>'+esc(c.name)+'</b></div><a href="tel:+91'+esc(ph)+'">'+esc(c.phone)+'</a> · <a target="_blank" rel="noopener" href="https://wa.me/91'+esc(ph)+'">WhatsApp</a></section>'
  +'<section><h4>Deliver to</h4><div>'+esc(c.address)+'</div><div>PIN '+esc(c.pin)+'</div><a target="_blank" rel="noopener" href="'+esc(map)+'">Open in Google Maps</a>'+(g?'<div style="font-size:.8rem;opacity:.7">Exact location shared by customer</div>':'')+'</section>'
  +'<section><h4>Schedule</h4><div>Prepare fresh: <b>'+esc(dfmt(d))+'</b> morning</div><div>Deliver: <b>'+esc(dfmt(d))+'</b>, '+esc(o.delivery.slot)+'</div></section>'
  +'<section><h4>Order</h4>'+o.items.map(i=>'<div class="ir"><span>'+esc(i.name||i.id)+' · '+esc(lab(i.size))+' × '+esc(i.qty)+'</span><span>'+fmt(i.price*i.qty)+'</span></div>').join('')+'<div class="ot"><span>Total</span><span>'+fmt(o.amount)+'</span></div>'+(o.paymentId?'<div style="font-size:.78rem;opacity:.7">Payment '+esc(o.paymentId)+'</div>':'')+'</section></div>'
  +'<div class="of">'+(nx?'<button class="go" data-id="'+esc(o.id)+'" data-f="'+nx[0]+'">'+nx[1]+'</button>':'')+(f==='delivered'||f==='cancelled'?'<button data-id="'+esc(o.id)+'" data-f="new">Move back to New</button>':(o.status!=='created'?'<button data-id="'+esc(o.id)+'" data-f="cancelled">Cancel order</button>':''))+'</div></article>'}
function render(){
  const today=new Date().toDateString(),live=orders.filter(o=>paidish(o)&&fl(o)!=='cancelled'),cnt=t=>t==='unpaid'?orders.filter(o=>o.status==='created').length:orders.filter(o=>paidish(o)&&(t==='all'||fl(o)===t)).length;
  const L=list(),keep=document.activeElement&&document.activeElement.id==='aq';
  root.innerHTML='<div class="ah"><h1>Orders</h1><div class="r">'+(opt.back?'<button class="al" id="aback">Back to shop</button>':'')+'<button class="al" id="arf">Refresh</button><button class="al" id="acsv">Export CSV</button>'+(mode==='api'?'<button class="al" id="aout">Sign out</button>':'')+'</div></div>'
  +(mode==='demo'?'<p style="opacity:.8;margin:0 0 14px">Preview mode: showing demo orders saved in this browser. With your server running, this page shows real customer orders.</p>':'')
  +'<div class="st"><div><b>'+cnt('new')+'</b><span>Awaiting action</span></div><div><b>'+live.filter(o=>new Date(o.delivery.date).toDateString()===today).length+'</b><span>Deliveries today</span></div><div><b>'+live.length+'</b><span>Active orders</span></div><div><b>'+fmt(live.reduce((a,o)=>a+o.amount,0))+'</b><span>Order value</span></div></div>'
  +'<div class="as"><input id="aq" type="search" placeholder="Search name, phone, PIN, order ID" aria-label="Search orders" value="'+esc(q)+'"><div class="tb" role="group" aria-label="Filter">'
  +[['new','New'],['preparing','Preparing'],['out','Out for delivery'],['delivered','Delivered'],['cancelled','Cancelled'],['all','All']].concat(mode==='api'?[['unpaid','Unpaid']]:[]).map(t=>'<button data-t="'+t[0]+'" aria-pressed="'+(tab===t[0])+'">'+t[1]+' ('+cnt(t[0])+')</button>').join('')+'</div></div>'
  +'<div class="aerr" role="status">'+esc(msg)+'</div>'+(L.length?L.map(card).join(''):'<div class="em">No orders here yet.</div>');
  if(opt.back)$('#aback').onclick=opt.back;$('#arf').onclick=refresh;$('#acsv').onclick=csv;if($('#aout'))$('#aout').onclick=()=>{pw='';gate()};
  $('#aq').oninput=e=>{q=e.target.value;render()};if(keep){const a=$('#aq');a.focus();a.setSelectionRange(q.length,q.length)}
  root.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;render()});
  root.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>setF(b.dataset.id,b.dataset.f))}
function csv(){const rows=[['Order','Placed','Status','Fulfilment','Name','Phone','Address','PIN','Maps','Deliver date','Slot','Items','Amount']];
  list().forEach(o=>{const c=o.customer;rows.push([o.id,o.createdAt,o.status,fl(o),c.name,c.phone,c.address,c.pin,c.geo?c.geo.lat+','+c.geo.lng:'',o.delivery.date,o.delivery.slot,o.items.map(i=>(i.name||i.id)+' '+lab(i.size)+' x'+i.qty).join('; '),o.amount])});
  const t=rows.map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"').join(',')).join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='orders.csv';a.click()}
init();return{stop:()=>clearInterval(timer),refresh}}

(function(){let inst=null;const a=document.getElementById('adm'),site=document.getElementById('site');
function route(){const on=location.hash==='#admin';a.hidden=!on;site.hidden=on;document.body.classList.toggle('isadm',on);
 if(on){const i=document.getElementById('intro');if(i)i.remove();document.body.style.overflow='';if(!inst)inst=OEAdmin(a,{api:OE_CONFIG.API_URL,demoOk:!OE_CONFIG.API_URL&&!OE_CONFIG.RAZORPAY_KEY_ID,back:()=>{location.hash=''}});else inst.refresh&&inst.refresh()}else{if(inst){inst.stop();inst=null;a.innerHTML=''}}}
document.getElementById('adminLink').onclick=()=>{location.hash='admin'};addEventListener('hashchange',route);route()})();
