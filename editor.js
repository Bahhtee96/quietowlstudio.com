(async()=>{
 const $=id=>document.getElementById(id), key='qo.catalogDraft';
 const tell=t=>$('message').textContent=t;
 const fields=['name','tag','description','status','url'];
 const remote=async()=>await (await fetch('catalog.json',{cache:'no-store'})).text();
 const original=await remote();
 let data=JSON.parse(original), current=0;
 try{const draft=localStorage.getItem(key);if(draft&&confirm('Restore your saved draft? Check it against the current published catalog before uploading.'))data=JSON.parse(draft)}catch{}
 const game=()=>data.games[current];
 function save(){
   try{localStorage.setItem(key,JSON.stringify(data));tell('Draft saved in this browser.')}
   catch{tell('Browser storage full. Download your catalog before leaving.')}
 }
 function show(){
   $('news').value=data.news;
   $('choose').replaceChildren(...data.games.map((g,i)=>new Option(g.name,i)));
   $('choose').value=current;
   fields.forEach(k=>$(k).value=game()[k]||'');
   $('upcoming').checked=!!game().upcoming;
   $('upcoming').disabled=$('remove').disabled=!!game().id;
   for(const k of ['icon','shot']){
     $(k).value='';
     $(k+'View').removeAttribute('src');
     if(game()[k])$(k+'View').src=game()[k];
   }
 }
 $('news').oninput=e=>{data.news=e.target.value;save()};
 fields.forEach(k=>$(k).oninput=e=>{
   game()[k]=e.target.value;
   if(k==='name')$('choose').options[current].textContent=e.target.value;
   save();
 });
 $('choose').onchange=e=>{current=Number(e.target.value);show()};
 $('upcoming').onchange=e=>{game().upcoming=e.target.checked;save()};
 $('add').onclick=()=>{current=data.games.push({name:'New game',tag:'',description:'',upcoming:true,status:'In development'})-1;show();save();$('name').select()};
 $('remove').onclick=()=>{if(!game().id&&confirm('Remove this game from the draft?')){data.games.splice(current,1);current=0;show();save()}};
 for(const k of ['icon','shot'])$(k).onchange=async e=>{
   const file=e.target.files[0];if(!file)return;
   $('panel').disabled=true;
   try{
     const img=await createImageBitmap(file);
     const scale=Math.min(1,(k==='icon'?900:1440)/Math.max(img.width,img.height));
     const c=document.createElement('canvas');c.width=img.width*scale;c.height=img.height*scale;
     c.getContext('2d').drawImage(img,0,0,c.width,c.height);img.close();
     game()[k]=$(k+'View').src=c.toDataURL('image/webp',.86);save();
   }catch{tell('Unable to read that image. Try PNG, WebP or JPEG.')}
   finally{$('panel').disabled=false}
 };
 $('export').onclick=async()=>{
   if(data.games.some(g=>!g.name.trim()||g.url&&!/^https:\/\/[^\s]+$/i.test(g.url)))return tell('Check for missing titles or invalid HTTPS links.');
   if(await remote()!==original)return tell('The published catalog changed. Compare the new version before uploading.');
   const file=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
   if(file.size>24000000)return tell('Catalog too large. Use smaller images.');
   const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='catalog.json';a.click();
   setTimeout(()=>URL.revokeObjectURL(a.href),5000);tell('Catalog exported. Upload it through GitHub to publish.');
 };
 $('discard').onclick=()=>{if(confirm('Replace your local draft with the published version?')){localStorage.removeItem(key);location.reload()}};
 show();$('panel').disabled=false;tell('Ready for edits.');
})().catch(()=>document.getElementById('message').textContent='Could not load the catalog. Reload to retry.');
