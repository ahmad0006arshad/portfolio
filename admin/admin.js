(function(){
var $=function(s){return document.querySelector(s)},P=window.PF||{},BK=P.bucket||'media';
var L={
  project:{one:'project',add:'Add project',zone:'Drop an image here to start a new project, or click to choose',l:['Type','Technologies used','For example: WordPress website, WooCommerce store']},
  design:{one:'design',add:'Add design',zone:'Drop one or many images here to add them all at once, or click to choose',l:['Category','Tools used','Used for the filter buttons on your site']},
  video:{one:'video',add:'Add video',zone:'Drop a thumbnail image here to start a new video, or click to choose',l:['Type','Software used','For example: Promo, Reel, Short film']}
};
var rows=[],tab='project',sess=null,ed=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function say(sel,m,bad){var e=$(sel);e.textContent=m;e.className=bad?'bad':'ok'}
function managed(p){return p&&!/^(https?:|assets\/)/.test(p)}
function src(p){return !p?'':/^https?:/.test(p)?p:/^assets\//.test(p)?'../'+p:P.url+'/storage/v1/object/public/'+BK+'/'+p}
function ytid(u){var x=String(u||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);return x&&x[1]}
function thumb(it){return it.image?src(it.image):(ytid(it.video)?'https://img.youtube.com/vi/'+ytid(it.video)+'/hqdefault.jpg':'')}
function of(k){return rows.filter(function(r){return r.kind===k}).sort(function(a,b){return a.position-b.position})}
function slug(s){return(String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'item').slice(0,40)+'-'+Math.random().toString(36).slice(2,5)}
var KEYS=['id','kind','title','category','bio','tech','links','image','w','h','video','project_id','visible','position'];
function toDb(r){var o={};KEYS.forEach(function(k){o[k]=r[k]});return o}
function blank(k){return{id:'',kind:k,title:'',category:'',bio:'',tech:[],links:[],image:'',w:null,h:null,video:'',project_id:'',visible:true,position:0}}
function nextPos(k){var l=of(k);return l.length?l[l.length-1].position+1:0}

// ---------- auth + API
function authReq(grant,body){return fetch(P.url+'/auth/v1/token?grant_type='+grant,{method:'POST',headers:{apikey:P.key,'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error_description||j.msg||j.message||'Sign-in failed');return j})})}
function keep(j){sess=Object.assign(sess||{},{access_token:j.access_token,refresh_token:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000});(sess.rem?localStorage:sessionStorage).setItem('pf_sess',JSON.stringify(sess))}
function ensure(){
  if(!sess)return Promise.reject(new Error('Please sign in again.'));
  if(sess.exp-Date.now()>60000)return Promise.resolve();
  return authReq('refresh_token',{refresh_token:sess.refresh_token}).then(keep)
}
function api(path,o){
  o=o||{};
  return ensure().then(function(){
    var h={apikey:P.key,Authorization:'Bearer '+sess.access_token,'Content-Type':'application/json'};for(var k in o.h)h[k]=o.h[k];
    return fetch(P.url+path,{method:o.method||'GET',headers:h,body:o.body&&JSON.stringify(o.body)});
  }).then(function(r){return r.text().then(function(t){
    var j=null;try{j=t?JSON.parse(t):null}catch(e){}
    if(!r.ok){var m=(j&&(j.message||j.error))||t||('Error '+r.status);if(/row-level security|permission denied/i.test(m))m='This account is not allowed to edit. Check the email in setup.sql matches the one you signed in with.';throw new Error(m)}
    return j})});
}
function upload(k,id,np){
  var path=k+'/'+id+'-'+Date.now().toString(36)+'.'+np.ext;
  return ensure().then(function(){return fetch(P.url+'/storage/v1/object/'+BK+'/'+path,{method:'POST',headers:{apikey:P.key,Authorization:'Bearer '+sess.access_token,'Content-Type':np.blob.type||'image/webp','cache-control':'max-age=31536000'},body:np.blob})})
  .then(function(r){return r.ok?path:r.text().then(function(t){throw new Error('Image upload failed: '+t)})});
}
function rmFile(p){if(managed(p))api('/storage/v1/object/'+BK,{method:'DELETE',body:{prefixes:[p]}}).catch(function(){})}

function start(){return ensure().then(load).then(function(){$('#login').hidden=true;$('#app').hidden=false;render()})}
function load(){return api('/rest/v1/items?select=*&order=position.asc').then(function(a){rows=a||[]})}
$('#lf').onsubmit=function(e){
  e.preventDefault();sess={rem:$('#rem').checked};
  authReq('password',{email:$('#email').value.trim(),password:$('#pw').value}).then(function(j){keep(j);return start()})
  .catch(function(er){sess=null;say('#lmsg',er.message,1)});
};
$('#out').onclick=function(){localStorage.removeItem('pf_sess');sessionStorage.removeItem('pf_sess');location.reload()};
if(!P.url||!P.key||/YOUR-/.test(P.url)){$('#lf').hidden=true;say('#lmsg','Open assets/config.js and paste in your Supabase URL and key first (see SETUP.md).',1)}
else{try{sess=JSON.parse(localStorage.getItem('pf_sess')||sessionStorage.getItem('pf_sess')||'null')}catch(e){}
  if(sess)start().catch(function(){sess=null;localStorage.removeItem('pf_sess');sessionStorage.removeItem('pf_sess')})}

// ---------- images (shrunk to 1400px wide WebP in the browser)
function proc(file){return new Promise(function(res,rej){
  var u=URL.createObjectURL(file),i=new Image();
  i.onload=function(){var s=Math.min(1,1400/i.naturalWidth),w=Math.round(i.naturalWidth*s),h=Math.round(i.naturalHeight*s),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);
    c.toBlob(function(b){URL.revokeObjectURL(u);res({blob:b,w:w,h:h,ext:b.type==='image/webp'?'webp':'png'})},'image/webp',.85)};
  i.onerror=function(){rej(new Error('Could not read that image.'))};i.src=u})}
function imgs(fl){return[].slice.call(fl||[]).filter(function(f){return /^image\//.test(f.type)})}
// make a label/box accept dragged files as well as clicks
function zone(el,cb){
  ['dragenter','dragover'].forEach(function(ev){el.addEventListener(ev,function(e){e.preventDefault();el.classList.add('over')})});
  el.addEventListener('dragleave',function(e){if(!el.contains(e.relatedTarget))el.classList.remove('over')});
  el.addEventListener('drop',function(e){e.preventDefault();el.classList.remove('over');cb(imgs(e.dataTransfer.files))});
}

// ---------- list + drag to reorder
document.querySelectorAll('#tabs button').forEach(function(b){b.onclick=function(){tab=b.dataset.t;render()}});
function render(){
  document.querySelectorAll('#tabs button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.t===tab)});
  $('#add').textContent=L[tab].add;$('#dzt').textContent=L[tab].zone;$('#imp').hidden=rows.length>0;
  var ul=$('#list'),l=of(tab);ul.replaceChildren();
  if(!l.length)ul.innerHTML='<p class="empty">Nothing here yet. Use the Add button or drop images above.</p>';
  l.forEach(function(it){
    var li=document.createElement('li');li.className='card';li.dataset.id=it.id;
    li.innerHTML='<button class="grip" type="button" aria-label="Move '+esc(it.title)+'. Drag, or press the arrow keys">⠿</button><img src="'+esc(thumb(it))+'" alt="" draggable="false"><div class="meta"><strong>'+esc(it.title)+'</strong><small>'+esc(it.category||'')+(it.tech&&it.tech.length?' · '+esc(it.tech.join(', ')):'')+'</small>'+(it.visible?'':'<em>Hidden on site</em>')+'</div><div class="btns"><button data-a="ed">Edit</button><button class="danger" data-a="rm">Delete</button></div>';
    ul.appendChild(li);
  });
}
function ids(){return[].map.call($('#list').children,function(x){return x.dataset.id})}
function reorder(order){
  var ch=[];order.forEach(function(id,i){var r=rows.filter(function(x){return x.id===id})[0];if(r&&r.position!==i){r.position=i;ch.push(toDb(r))}});
  if(!ch.length)return;say('#msg','Saving order…');
  api('/rest/v1/items?on_conflict=id',{method:'POST',h:{Prefer:'resolution=merge-duplicates,return=minimal'},body:ch}).then(function(){say('#msg','Order saved.')}).catch(function(e){say('#msg',e.message,1)});
}
(function(ul){
  ul.addEventListener('pointerdown',function(e){
    var g=e.target.closest('.grip');if(!g||e.button>0)return;
    var card=g.closest('li'),r=card.getBoundingClientRect(),gx=e.clientX-r.left,gy=e.clientY-r.top;
    e.preventDefault();card.classList.add('drag');
    function mv(ev){
      card.style.transform='none';var n=card.getBoundingClientRect();
      card.style.transform='translate('+(ev.clientX-gx-n.left)+'px,'+(ev.clientY-gy-n.top)+'px)';
      var t=document.elementsFromPoint(ev.clientX,ev.clientY).map(function(x){return x.closest('li.card')}).filter(function(x){return x&&x!==card&&x.parentNode===ul})[0];
      if(t){var b=t.getBoundingClientRect(),single=b.width>ul.clientWidth*.7,after=single?ev.clientY-b.top>b.height/2:ev.clientX-b.left>b.width/2;ul.insertBefore(card,after?t.nextSibling:t)}
      if(ev.clientY<70)scrollBy(0,-14);else if(ev.clientY>innerHeight-70)scrollBy(0,14);
    }
    function up(){document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);card.classList.remove('drag');card.style.transform='';reorder(ids())}
    document.addEventListener('pointermove',mv);document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
  });
  ul.addEventListener('keydown',function(e){
    var g=e.target.closest('.grip');if(!g)return;var k={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!k)return;
    e.preventDefault();var c=g.closest('li'),o=k<0?c.previousElementSibling:c.nextElementSibling;if(!o)return;
    ul.insertBefore(c,k<0?o:o.nextSibling);g.focus();reorder(ids());
  });
  ul.addEventListener('click',function(e){
    var b=e.target.closest('[data-a]');if(!b)return;var id=b.closest('li').dataset.id;
    if(b.dataset.a==='ed')return edit(id);
    var it=rows.filter(function(x){return x.id===id})[0];
    if(!confirm('Delete “'+it.title+'”? This cannot be undone.'))return;
    say('#msg','Deleting…');
    api('/rest/v1/items?id=eq.'+encodeURIComponent(id),{method:'DELETE',h:{Prefer:'return=representation'}}).then(function(r){
      if(!r||!r.length)throw new Error('This account is not allowed to delete.');
      rows=rows.filter(function(x){return x.id!==id});rmFile(it.image);render();say('#msg','Deleted.')
    }).catch(function(er){say('#msg',er.message,1)});
  });
})($('#list'));

// ---------- adding by clicking or dropping
$('#add').onclick=function(){edit(null)};
function addFiles(fs){
  if(!fs.length)return;
  if(tab!=='design')return edit(null,fs[0]);
  var out=[],pos=nextPos('design');
  fs.reduce(function(p,f,i){return p.then(function(){
    say('#msg','Uploading '+(i+1)+' of '+fs.length+'…');
    var name=f.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' '),id=slug(name);
    return proc(f).then(function(np){return upload('design',id,np).then(function(path){var r=blank('design');r.id=id;r.title=name;r.image=path;r.w=np.w;r.h=np.h;r.position=pos++;out.push(r)})});
  })},Promise.resolve())
  .then(function(){return api('/rest/v1/items',{method:'POST',h:{Prefer:'return=representation'},body:out.map(toDb)})})
  .then(function(r){rows=rows.concat(r);render();say('#msg',fs.length+' image(s) added. Edit each one to add a category and details.')})
  .catch(function(er){say('#msg',er.message,1)});
}
$('#files').onchange=function(e){var f=imgs(e.target.files);e.target.value='';addFiles(f)};
zone($('#dz'),addFiles);
['dragover','drop'].forEach(function(ev){window.addEventListener(ev,function(e){if(!(e.target.closest&&e.target.closest('.drop')))e.preventDefault()})}); // a missed drop must not navigate away

// ---------- import existing site content (data/*.json) into the database
$('#imp').onclick=function(){
  say('#msg','Importing…');
  Promise.all([['project','projects'],['design','designs'],['video','videos']].map(function(p){
    return fetch('../data/'+p[1]+'.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return[]}).then(function(a){
      return a.map(function(x,i){return{id:x.id,kind:p[0],title:x.title||'Untitled',category:x.category||'',bio:x.bio||'',tech:x.tech||[],links:x.links||[],image:x.image||'',w:x.w||null,h:x.h||null,video:x.video||'',project_id:x.projectId||'',visible:x.visible!==false,position:i}})})
  })).then(function(a){var l=[].concat.apply([],a);if(!l.length)throw new Error('No old content files were found to import.');
    return api('/rest/v1/items?on_conflict=id',{method:'POST',h:{Prefer:'resolution=merge-duplicates,return=minimal'},body:l}).then(load)})
  .then(function(){render();say('#msg','Imported. Everything now lives in your database.')}).catch(function(er){say('#msg',er.message,1)});
};

// ---------- editor
function edit(id,file){
  var cur=id&&rows.filter(function(x){return x.id===id})[0],k=tab,t=L[k],isD=k==='design',isV=k==='video';
  var it=cur?JSON.parse(JSON.stringify(cur)):blank(k);ed={it:it,isNew:!cur,old:it.image,np:null};
  var cats=[];rows.forEach(function(x){if(x.kind==='design'&&x.category&&cats.indexOf(x.category)<0)cats.push(x.category)});
  ['Logo','Photo edit','Branding','Social media'].forEach(function(c){if(cats.indexOf(c)<0)cats.push(c)});
  var f=$('#ef'),th=thumb(it);
  f.innerHTML='<h2>'+(cur?'Edit':'Add')+' '+t.one+'</h2>'+
  '<label>Title<input name="title" required value="'+esc(it.title)+'"></label>'+
  '<label>'+t.l[0]+' <span class="hint">'+t.l[2]+'</span><input name="category"'+(isD?' list="cats"':'')+' value="'+esc(it.category)+'"></label>'+(isD?'<datalist id="cats">'+cats.map(function(c){return'<option value="'+esc(c)+'">'}).join('')+'</datalist>':'')+
  (isV?'<label>Video link <span class="hint">YouTube or Vimeo link (or a direct .mp4 link). Upload the video there first.</span><input name="video" type="url" required placeholder="https://www.youtube.com/watch?v=…" value="'+esc(it.video)+'"></label>':'')+
  '<label>Bio <span class="hint">What the work was and what you did</span><textarea name="bio" rows="5">'+esc(it.bio)+'</textarea></label>'+
  '<label>'+t.l[1]+' <span class="hint">Separate with commas</span><input name="tech" value="'+esc((it.tech||[]).join(', '))+'"></label>'+
  '<label>Links <span class="hint">One per line as Label | https://address</span><textarea name="links" rows="3" placeholder="Live site | https://example.com">'+esc((it.links||[]).map(function(l){return l.label+' | '+l.url}).join('\n'))+'</textarea></label>'+
  (isD?'<label>Used on project <span class="hint">Optional</span><select name="project_id"><option value="">None</option>'+of('project').map(function(p){return'<option value="'+esc(p.id)+'"'+(p.id===it.project_id?' selected':'')+'>'+esc(p.title)+'</option>'}).join('')+'</select></label>':'')+
  '<label class="drop" id="idz"><input type="file" name="img" accept="image/*" hidden><span id="idt">'+(isV?'Thumbnail (optional for YouTube links): drag an image here or click to choose':it.image?'Drag a new image here, or click, to replace the current one':'Drag an image here, or click to choose (required)')+'</span><img class="prev" id="prev" alt="" '+(th?'src="'+esc(th)+'"':'hidden')+'></label>'+
  '<label class="chk"><input type="checkbox" name="vis" style="width:auto"'+(it.visible?' checked':'')+'> Show on my site</label>'+
  '<p id="emsg" role="alert"></p><div class="acts"><button type="button" id="cx">Cancel</button><button class="pri">Save</button></div>';
  function pick(fl){var x=imgs(fl)[0];if(!x)return;proc(x).then(function(np){ed.np=np;var p=$('#prev');p.src=URL.createObjectURL(np.blob);p.hidden=false;$('#idt').textContent='Image ready. It uploads when you press Save.'}).catch(function(er){say('#emsg',er.message,1)})}
  $('#cx').onclick=function(){$('#dlg').close()};
  f.elements.img.onchange=function(e){pick(e.target.files)};
  zone($('#idz'),pick);
  $('#dlg').showModal();
  if(file)pick([file]);
}
$('#ef').onsubmit=function(e){
  e.preventDefault();var f=e.target.elements,it=ed.it,k=tab,btn=e.target.querySelector('.pri');
  it.title=f.title.value.trim();it.category=f.category.value.trim();it.bio=f.bio.value.trim();
  it.tech=f.tech.value.split(',').map(function(x){return x.trim()}).filter(Boolean);
  it.links=[];var bad=0;
  f.links.value.split('\n').forEach(function(l){l=l.trim();if(!l)return;var p=l.split('|'),u=(p.length>1?p.slice(1).join('|'):p[0]).trim(),lb=p.length>1?p[0].trim():'';
    if(!/^https?:\/\//i.test(u)){bad=1;return}it.links.push({label:lb||u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0],url:u})});
  if(bad)return say('#emsg','Each link must start with http:// or https://',1);
  if(k==='design')it.project_id=f.project_id.value;
  if(k==='video'){it.video=f.video.value.trim();if(!/^https?:\/\//i.test(it.video))return say('#emsg','The video link must start with http:// or https://',1)}
  it.visible=f.vis.checked;
  if(!it.image&&!ed.np&&!(k==='video'&&ytid(it.video)))return say('#emsg',k==='video'?'Add a thumbnail, or use a YouTube link.':'Choose an image.',1);
  if(!it.id)it.id=slug(it.title);
  btn.disabled=true;say('#emsg','Saving…');
  (ed.np?upload(k,it.id,ed.np).then(function(path){it.image=path;it.w=ed.np.w;it.h=ed.np.h}):Promise.resolve()).then(function(){
    if(ed.isNew){it.position=nextPos(k);return api('/rest/v1/items',{method:'POST',h:{Prefer:'return=representation'},body:toDb(it)}).then(function(r){rows.push(r[0])})}
    return api('/rest/v1/items?id=eq.'+encodeURIComponent(it.id),{method:'PATCH',h:{Prefer:'return=representation'},body:toDb(it)}).then(function(r){
      if(!r||!r.length)throw new Error('This account is not allowed to edit.');
      rows[rows.map(function(x){return x.id}).indexOf(it.id)]=r[0]});
  }).then(function(){if(ed.np&&ed.old&&ed.old!==it.image)rmFile(ed.old);$('#dlg').close();render();say('#msg','Saved. Your site is already updated.')})
  .catch(function(er){btn.disabled=false;say('#emsg',er.message,1)});
};
})();
