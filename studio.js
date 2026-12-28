(() => {
 const $=id=>document.getElementById(id);
 const get=k=>{try{return localStorage.getItem('qo.'+k)}catch{return null}};
 const set=(k,v)=>{try{localStorage.setItem('qo.'+k,v)}catch{}};
 const today=()=>Math.floor(Date.now()/86400000);
 function visit(){
   const day=today(), old=Number(get('visit'));
   if(day!==old){set('visits',old===day-1?Number(get('visits'))+1:1);set('visit',day)}
   if(Number(get('visits'))>=7)set('loyal',1);
 }
 const awards=[
 ['fed','First berry','Feed the owl'],['gift','Golden feather','Offer three berries'],['eclipse','Sun catcher','Find the eclipse'],
 ['keeper','Keeper’s Seal','Match all the tiles'],['clear','Pathfinder','Clear an arrow board'],['daily','Quick wings','Beat the daily clock'],
 ['midnight','Night visitor','Visit between midnight and 1 AM'],['loyal','Loyal visitor','Visit seven days in a row'],
 ['moon','Moon hunter','Collect five badges'],['master','Grandmaster','Beat both puzzles and the clock'],
 ['door','Beyond the door','Open the three locks'],['crown','Feather crown','Win the game beyond the door']];
 function refresh(){
   visit();
   try{if(localStorage.getItem('quietowl.keeper.v1'))set('keeper',1)}catch{}
   if(awards.slice(0,8).filter(([id])=>get(id)).length>=5)set('moon',1);
   if(get('keeper')&&get('daily')&&get('clear'))set('master',1);
   const badges=$('badges');badges.replaceChildren();
   for(const [id,name,desc] of awards){
     const item=document.createElement('div'),label=document.createElement('b');
     item.className=get(id)?'earned':'';
     label.textContent=(get(id)?'✦ ':'◇ ')+name;
     item.append(label,desc);badges.append(item);
   }
   $('record').textContent=badges.querySelectorAll('.earned').length+' of '+awards.length+' earned · Visit streak '+(get('visits')||1)+' days';
   const locks=[['gift','Feed the owl three times'],['keeper','Win Memory Tiles'],['clear','Clear the arrows']];
   $('keys').textContent=locks.map(([k,msg])=>(get(k)?'✓ ':'◇ ')+msg).join(' · ');
   $('door').classList.toggle('unlocked',!!get('door'));
   $('knock').textContent=get('door')?'Play Echoes':locks.every(([id])=>get(id))?'Open the door':'Knock';
   const day=today(),monday=day-(day+3)%7;
   const points=Array.from({length:7},(_,i)=>Number(get('points'+(monday+i))));
   const streak=Number(get('lastWin'))>=day-1?Number(get('streak')):0;
   const total=points.reduce((a,b)=>a+b,0);
   const tier=total>=30000?'Gold':total>=20000?'Silver':total>=10000?'Bronze':'Unranked';
   $('weekly').textContent='Weekly cup · '+tier+' · '+total+' points · '+points.filter(Boolean).length+'/7 days · '+streak+' day win streak';
   $('best').textContent='Today’s best '+(get('points'+day)||0)+' · All-time best '+(get('best')||0)+'. Weekly medals at 10k, 20k and 30k. New boards at midnight UTC. Faster clears score higher. Each blocked tap costs 100 points.';
   $('share').hidden=!get('points'+day);
   document.querySelector('.scene').classList.toggle('crowned',!!get('crown'));
 }
 window.addEventListener('result',({detail:{points,day}})=>{
   if(!get('points'+day)){
     set('streak',Number(get('lastWin'))===day-1?Number(get('streak'))+1:1);set('lastWin',day);
   }
   set('points'+day,Math.max(points,Number(get('points'+day))));
   set('best',Math.max(points,Number(get('best'))));set('daily',1);refresh();
 });
 window.addEventListener('cleared',()=>{set('clear',1);refresh()});
 window.addEventListener('badges',refresh);
 $('vault').addEventListener('close',refresh);
 $('pairs').onclick=()=>$('vault').showModal();
 $('share').onclick=async()=>{
   const text='Quiet Owl · '+new Date().toISOString().slice(0,10)+' · '+get('points'+today())+' points. Can you beat me? https://quietowlstudio.com/#arcade';
   try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);$('shared').textContent='Result copied.'}}
   catch(e){if(e.name!=='AbortError')$('shared').textContent=text}
 };
 $('knock').onclick=()=>{
   if(!get('gift')||!get('keeper')||!get('clear')){$('whisper').textContent='Something knocks back. Complete the remaining keys above.';return}
   if(!get('door')){set('door',1);$('whisper').textContent='The valley echoes your knock. Repeat the pattern to win a crown for the owl.';refresh();return}
   const area=$('whisper'), names=['Moon','Star','Sun'];
   const pattern=Array.from({length:5},()=>names[Math.floor(Math.random()*3)]);
   let i=0;
   area.textContent='Remember this order · '+pattern.join(' · ');
   const go=document.createElement('button');go.textContent='I’m ready';area.append(document.createElement('br'),go);
   go.onclick=()=>{
     const line=document.createElement('span');line.textContent='Repeat the five symbols.';
     area.replaceChildren(line,document.createElement('br'));
     for(const name of names){
       const btn=document.createElement('button');btn.textContent=name;
       btn.onclick=()=>{
         if(pattern[i++]!==name){area.textContent='The echo faded. Play again to try a new sequence.';return}
         line.textContent=i+' of 5';
         if(i===5){set('crown',1);area.textContent='Your owl earned the Feather Crown!';refresh()}
       };area.append(btn);
     }
   };
 };
 refresh();setInterval(refresh,60000);
})();

(async()=>{
 const node=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 const data=await fetch('catalog.json',{cache:'no-cache'}).then(r=>r.json());
 const news=document.getElementById('news');news.textContent=data.news;news.hidden=!data.news;
 const illustrations=[
 '<circle cx="163" cy="54" r="31" fill="#ffdb9e"/><path d="M0 102L51 74L102 98V155H0M149 102L197 77L256 108V160H149M47 89L44 60L54 66L65 60L67 90M46 83Q18 80 33 68Q24 80 47 76"/>',
 '<path d="M120 15L132 42L125 105H115L108 42Z" fill="#fff4c5"/><path d="M87 85L120 96L153 85L146 102L126 108V136H114V108L92 102Z" fill="#e4ad55"/><path d="M31 123L71 57L100 127M143 120L179 68L219 120"/>',
 '<path d="M0 120L76 91L161 94L240 127V160H0"/><path d="M82 124V52A38 38 0 0 1 158 52V124Z" stroke="#f0bf76" stroke-width="3"/><path d="M120 15V124M120 122L74 160H163Z" stroke="#ffe4a6" fill="#ffda8266"/>',
 '<path d="M0 140L45 80L74 120V68L118 32L179 67V126L223 75L240 119V160H0"/><path fill="#ff774f" d="M109 68H122V90H109Z"/><path d="M28 160L39 33L51 160M183 160L199 12L208 160"/>'
 ];
 const tints=['#985495','#427aa7','#ab723e','#903345'];
 function art(g,i){
   const a=node('div');a.className='art';a.style.setProperty('--tint',tints[i%4]);
   if(g.icon){const img=node('img');img.src=g.icon;img.alt='';a.append(img)}
   else a.innerHTML='<svg viewBox="0 0 240 160" aria-hidden="true" fill="#060f20">'+illustrations[i%4]+'</svg>';
   return a;
 }
 const details=document.getElementById('details');
 details.querySelector('.close').onclick=()=>details.close();
 function link(url,title){
   const a=node('a',title);
   if(/^https:\/\//i.test(url))a.href=url;
   return a;
 }
 let index=0;
 for(const game of data.games){
   const i=index++;
   const existing=game.id&&document.getElementById(game.id);
   if(existing){
     const card=document.querySelector('a[href="#'+game.id+'"]');
     card.querySelector('strong').textContent=game.name;
     card.querySelector('span').textContent=game.tag;
     if(game.icon)card.querySelector('img').src=existing.querySelector('.icon').src=game.icon;
     if(game.shot)existing.querySelector('.shot').src=game.shot;
     existing.querySelector('h2').textContent=game.name;
     existing.querySelector('h2+p').textContent=game.description;
     existing.querySelector('.stores').replaceChildren(game.url?link(game.url,'View game ↗'):node('span',game.status));
     continue;
   }
   const button=node('button');button.className='previewGame';
   button.append(art(game,i),node('strong',game.name),node('span',game.tag+' ↗'));
   document.querySelector(game.upcoming?'.previews':'.cards').append(button);
   button.onclick=()=>{
     const a=details.querySelector('article');
     a.replaceChildren(art(game,i),node('h2',game.name),node('small',game.status),node('p',game.description));
     if(game.shot){const image=node('img');image.src=game.shot;image.className='screen';image.alt=game.name+' preview';a.append(image)}
     if(game.url)a.append(link(game.url,'View game ↗'),node('br'));
     if(game.upcoming){
       const mail=node('a','Request early access ↗');
       mail.href='mailto:support@quietowlstudio.com?subject='+encodeURIComponent('Early access request — '+game.name)+'&body='+encodeURIComponent('Please contact me when early access opens for '+game.name+'.');
       a.append(mail);
     }
     details.setAttribute('aria-label',game.name);details.showModal();
   };
 }
})();
