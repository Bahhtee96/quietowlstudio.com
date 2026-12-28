(() => {
 const el = id => document.getElementById(id), scene=document.querySelector('.scene');
 const time=el('light'), sky=el('weather'), snack=el('snack'), response=el('response');
 const canvas=el('clouds'), ctx=canvas.getContext('2d');
 const save=(k,v)=>{try{localStorage.setItem('qo.'+k,v)}catch{}};
 const read=k=>{try{return localStorage.getItem('qo.'+k)}catch{return null}};
 const tell=msg=>response.textContent=msg;
 const award=id=>{save(id,'1');window.dispatchEvent(new Event('badges'))};
 let frame,w,h,visible=true,last=0,wind=0;
 const paused=()=>scene.classList.contains('still');
 function size(){
   w=canvas.width=canvas.clientWidth;h=canvas.height=canvas.clientHeight;
   start();
 }
 const particles=Array.from({length:125},()=>[Math.random(),Math.random(),Math.random()]);
 function draw(ms){
   if(!visible||document.hidden||paused())return;
   frame=requestAnimationFrame(draw);
   if(ms-last<32)return;
   last=ms;
   const t=ms/1000, mode=sky.value, light=scene.dataset.light;
   ctx.clearRect(0,0,w,h);
   const wash=(color)=>{ctx.fillStyle=color;ctx.fillRect(0,0,w,h)};
   if(mode==='storm'||mode==='rain'){
     wash('#14285936');
     if(mode==='storm'){
       const k=t%13;
       if(k<1.4)wash('rgba(205,224,255,'+(.22*Math.sin(k*Math.PI/1.4))+')');
     }
   }
   if(mode==='snow'){
     const x=w+scene.getBoundingClientRect().right-canvas.getBoundingClientRect().right-h*.53;
     const depth=Math.min(6,1+t/6);
     ctx.fillStyle='#e5f8ffcc';
     for(const side of [-1,1]){
       ctx.beginPath();ctx.ellipse(x+side*h*.16,h*.745,h*.072,depth,side*.27,0,Math.PI*2);ctx.fill();
     }
   }
   if(mode==='stars'||(mode==='clear'&&light==='night')){
     const p=t%(mode==='stars'?3.3:19);
     if(p<1.4){
       const x=(.78-.39*p)*w,y=h*(.01+.24*p);
       const g=ctx.createLinearGradient(x,y,x+90,y-32);g.addColorStop(0,'#fffceb');g.addColorStop(1,'#defaff00');
       ctx.strokeStyle=g;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+90,y-32);ctx.stroke();
     }
     return;
   }
   if(mode==='clear'&&light==='dawn'){
     const g=ctx.createLinearGradient(0,h*.38,0,h*.85);
     g.addColorStop(0,'#ffe0b000');g.addColorStop(.55,'#ffe0b049');g.addColorStop(1,'#ffe0b000');
     wash(g);
   }
   for(let i=0;i<particles.length;i++){
     const [a,b,c]=particles[i],x=(a*w+Math.sin(t*.7+i)*19+wind*c+w)%w;
     if(mode==='rain'||mode==='storm'){
       const y=((b+t*(.75+c))%1)*h;
       ctx.strokeStyle='rgba(182,215,242,'+(.14+c*.33)+')';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4+wind*.05,y+9+c*11);ctx.stroke();
     }else if(mode==='snow'||mode==='eclipse'){
       const y=((b+t*(.04+c*.07))%1)*h;
       ctx.beginPath();ctx.fillStyle=mode==='snow'?'#e8f8ffbd':'#ffc961';ctx.arc(x,mode==='snow'?y:h-y,.6+c*1.8,0,Math.PI*2);ctx.fill();
     }else if(i<7){
       const y=light==='dusk'?((b+t*.08)%1)*h:(.25+b*.55)*h+Math.cos(t+i)*27;
       ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(t+i));ctx.fillStyle=light==='dusk'?'#ea8d38':'#ffe196';
       if(light==='day'){
         const r=1+Math.abs(Math.sin(t*8+i))*4;
         for(const s of [-1,1]){ctx.beginPath();ctx.ellipse(s*r,0,r,6,s*.55,0,7);ctx.fill()}
       }else if(light==='dawn'){
         ctx.strokeStyle='#2f2739';ctx.beginPath();ctx.moveTo(-8,-4*Math.sin(t*5));ctx.lineTo(0,2);ctx.lineTo(8,-4*Math.sin(t*5));ctx.stroke();
       }else{ctx.beginPath();ctx.ellipse(0,0,3,7,0,0,7);ctx.fill()}
       ctx.restore();
     }
   }
 }
 function start(){
   cancelAnimationFrame(frame);ctx.clearRect(0,0,w,h);
   if(!paused()&&visible&&!document.hidden)frame=requestAnimationFrame(draw);
 }
 function clock(){
   const hour=new Date().getHours();
   const local=hour<5||hour>=20?'night':hour<8?'dawn':hour<17?'day':'dusk';
   time.options[0].textContent='Auto · '+({night:'Night',day:'Day',dawn:'Dawn',dusk:'Dusk'})[local];
   scene.dataset.light=['stars','eclipse'].includes(sky.value)?'night':time.value==='auto'?local:time.value;
   scene.dataset.sky=sky.value;
   if(hour===0&&!read('midnight'))award('midnight');
 }
 time.onchange=()=>{if(['stars','eclipse'].includes(sky.value))sky.value='clear';clock();tell('The forest follows your clock in Auto mode.')};
 sky.onchange=()=>{
   clock();
   tell(({rain:'The owl shakes the rain from its wings.',snow:'The owl fluffs up against the cold.',storm:'The owl ducks as the sky lights up.',stars:'A shooting star! Make a wish.',eclipse:'Golden sparks reveal a hidden feather.',clear:'The owl stretches in the clear air.'})[sky.value]);
   if(sky.value==='eclipse')award('eclipse');
   if(!paused()){scene.classList.add('ruffle');setTimeout(()=>scene.classList.remove('ruffle'),800)}
 };
 canvas.parentElement.addEventListener('pointermove',e=>wind=(e.clientX/innerWidth-.5)*85);
 new ResizeObserver(size).observe(canvas);
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(canvas);
 new MutationObserver(start).observe(document.querySelector('.motion'),{attributes:true,attributeFilter:['aria-label']});
 document.addEventListener('visibilitychange',()=>{clock();start()});
 clock();size();setInterval(clock,30000);
 if(read('seen'))tell('Welcome back. Your owl remembers you.');
 save('seen','1');
 let drag,ghost,timer;
 function feed(){
   const count=Number(read('berries')||0)+1;
   save('berries',count);award('fed');
   clearTimeout(timer);scene.classList.add('eating');
   if(count%3===0){scene.classList.add('present');award('gift');tell('The owl brought you a golden feather!')}
   else tell(count%2?'The owl chirps softly. A berry well spent.':'A happy hoot. Try one more berry.');
   timer=setTimeout(()=>scene.classList.remove('eating','present'),2100);
 }
 snack.onpointerdown=e=>{drag=[e.clientX,e.clientY];snack.setPointerCapture(e.pointerId)};
 snack.onpointermove=e=>{
   if(!drag)return;
   if(!ghost&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>8){
     ghost=document.createElement('span');ghost.className='berry';ghost.textContent='🍓';document.body.append(ghost);
   }
   if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
 };
 snack.onpointerup=e=>{
   if(!drag)return;
   const r=scene.querySelector('.pet').getBoundingClientRect();
   if(!ghost||(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom))feed();
   else tell('Drop the berry on the owl, or tap Feed owl.');
   snack.onpointercancel();
 };
 snack.onpointercancel=()=>{ghost?.remove();drag=ghost=null};
 snack.onclick=e=>{if(e.detail===0)feed()};
})();
