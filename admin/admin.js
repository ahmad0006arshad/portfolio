(function(){
var $=function(s){return document.querySelector(s)};
var C={},tok='',S={projects:[],designs:[],videos:[]},tab='projects',orig={},pend={},pv={},dirty=false,ed=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function say(sel,m,bad){var e=$(sel);e.textContent=m;e.className=bad?'bad':'ok'}
function gh(p,o){o=o||{};return fetch('https://api.github.com/repos/'+C.owner+'/'+C.repo+p,{method:o.method||'GET',headers:{Authorization:'Bearer '+tok,Accept:'application/vnd.github+json'},body:o.body?JSON.stringify(o.body):undefined}).then(function(r){return r.ok?r.json():r.json().catch(function(){return{}}).then(function(e){throw new Error(r.status+' '+(e.message||'Request failed'))})})}
function src(p){return p?(pv[p]||'../'+p):''}
function ytid(u){var x=String(u||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);return x&&x[1]}
function thumb(it){return it.image?src(it.image):(ytid(it.video)?'https://img.youtube.com/vi/'+ytid(it.video)+'/hqdefault.jpg':'')}
function mark(v){dirty=v;$('#pub').disabled=!v}

// ---- sign in
var m=location.hostname.match(/^(.+)\.github\.io$/),seg=location.pathname.split('/')[1],saved={};
try{saved=JSON.parse(localStorage.getItem('pf_cfg')||'{}')}catch(e){}
$('#owner').value=saved.owner||(m?m[1]:'');
$('#repo').value=saved.repo||(m?(seg&&seg!=='admin'?seg:m[1]+'.github.io'):'');
$('#branch').value=saved.branch||'main';
function unlock(){
  return gh('').then(function(r){
    if(!r.permissions||!r.permissions.push)throw new Error('This token cannot write to '+C.owner+'/'+C.repo+'.');
    return load();
  }).then(function(){$('#login').hidden=true;$('#app').hidden=false;render()});
}
$('#lf').onsubmit=function(e){
  e.preventDefault();C={owner:$('#owner').value.trim(),repo:$('#repo').value.trim(),branch:$('#branch').value.trim()||'main'};tok=$('#tok').value.trim();
  unlock().then(function(){
    localStorage.setItem('pf_cfg',JSON.stringify(C));
    localStorage.removeItem('pf_tok');sessionStorage.removeItem('pf_tok');
    (($('#rem').checked)?localStorage:sessionStorage).setItem('pf_tok',tok);
  }).catch(function(er){say('#lmsg',er.message+' Check the token, repository name and that the token has Contents: Read and write.',1)});
};
$('#out').onclick=function(){if(dirty&&!confirm('You have unpublished changes. Sign out anyway?'))return;localStorage.removeItem('pf_tok');sessionStorage.removeItem('pf_tok');dirty=false;location.reload()};
var st=localStorage.getItem('pf_tok')||sessionStorage.getItem('pf_tok');
if(st&&saved.owner){tok=st;C=saved;unlock().catch(function(){})}
window.onbeforeunload=function(){return dirty?'Unpublished changes':undefined};

// ---- load / publish
function rd(f){return gh('/contents/data/'+f+'.json?ref='+encodeURIComponent(C.branch)).then(function(r){return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(r.content.replace(/\n/g,'')),function(c){return c.charCodeAt(0)})))},function(e){if(/^404/.test(e.message))return[];throw e})}
function load(){return Promise.all([rd('projects'),rd('designs'),rd('videos')]).then(function(a){S.projects=a[0];S.designs=a[1];S.videos=a[2];refsOrig()})}
function refs(){var r={};S.projects.concat(S.designs,S.videos).forEach(function(i){if(i.image)r[i.image]=1});return r}
function refsOrig(){orig=refs()}
function b64(b){return new Promise(function(res){var f=new FileReader();f.onload=function(){res(f.result.split(',')[1])};f.readAsDataURL(b)})}
function publish(){
  var tree=[],r=refs(),btn=$('#pub');btn.disabled=true;say('#msg','Publishing…');
  var jobs=[['data/projects.json',S.projects],['data/designs.json',S.designs],['data/videos.json',S.videos]].map(function(x){
    return gh('/git/blobs',{method:'POST',body:{content:JSON.stringify(x[1],null,2)+'\n',encoding:'utf-8'}}).then(function(b){tree.push({path:x[0],mode:'100644',type:'blob',sha:b.sha})})});
  Object.keys(pend).filter(function(p){return r[p]}).forEach(function(p){
    jobs.push(b64(pend[p]).then(function(c){return gh('/git/blobs',{method:'POST',body:{content:c,encoding:'base64'}})}).then(function(b){tree.push({path:p,mode:'100644',type:'blob',sha:b.sha})}))});
  Object.keys(orig).filter(function(p){return !r[p]}).forEach(function(p){tree.push({path:p,mode:'100644',type:'blob',sha:null})});
  var ref;
  Promise.all(jobs).then(function(){return gh('/git/ref/heads/'+encodeURIComponent(C.branch))}).then(function(x){ref=x;return gh('/git/commits/'+x.object.sha)})
  .then(function(c){return gh('/git/trees',{method:'POST',body:{base_tree:c.tree.sha,tree:tree}})})
  .then(function(t){return gh('/git/commits',{method:'POST',body:{message:'Update portfolio via admin page',tree:t.sha,parents:[ref.object.sha]}})})
  .then(function(c){return gh('/git/refs/heads/'+encodeURIComponent(C.branch),{method:'PATCH',body:{sha:c.sha}})})
  .then(function(){pend={};refsOrig();mark(false);say('#msg','Published. Your live site updates in about a minute.')})
  .catch(function(e){mark(true);say('#msg','Publish failed: '+e.message,1)});
}
$('#pub').onclick=publish;

// ---- list
document.querySelectorAll('#tabs button').forEach(function(b){b.onclick=function(){tab=b.dataset.t;render()}});
function render(){
  document.querySelectorAll('#tabs button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.t===tab)});
  $('#add').textContent={projects:'Add project',designs:'Add design',videos:'Add video'}[tab];$('#bulk').hidden=tab!=='designs';
  var L=S[tab],ul=$('#list');
  ul.innerHTML=L.length?'':'<p class="empty">Nothing here yet. Use the Add button to create your first item.</p>';
  L.forEach(function(it,i){
    var li=document.createElement('li');
    li.innerHTML='<img src="'+esc(thumb(it))+'" alt=""><div><strong>'+esc(it.title)+'</strong><small>'+esc(it.category||'')+(it.tech&&it.tech.length?' · '+esc(it.tech.join(', ')):'')+(it.visible===false?' · Hidden':'')+'</small></div><div class="btns"><button data-a="up" data-i="'+i+'" aria-label="Move up"'+(i?'':' disabled')+'>↑</button><button data-a="dn" data-i="'+i+'" aria-label="Move down"'+(i<L.length-1?'':' disabled')+'>↓</button><button data-a="ed" data-i="'+i+'">Edit</button><button class="danger" data-a="rm" data-i="'+i+'">Delete</button></div>';
    ul.appendChild(li);
  });
}
$('#list').onclick=function(e){
  var b=e.target.closest('button');if(!b)return;var i=+b.dataset.i,L=S[tab];
  if(b.dataset.a==='ed')return edit(i);
  if(b.dataset.a==='rm'){if(!confirm('Delete “'+L[i].title+'”? It is removed from your site when you publish.'))return;L.splice(i,1)}
  else{var j=b.dataset.a==='up'?i-1:i+1;var t=L[i];L[i]=L[j];L[j]=t}
  mark(true);render();
};
$('#add').onclick=function(){edit(-1)};

// ---- images
function proc(file){return new Promise(function(res,rej){
  var u=URL.createObjectURL(file),i=new Image();
  i.onload=function(){var s=Math.min(1,1400/i.naturalWidth),w=Math.round(i.naturalWidth*s),h=Math.round(i.naturalHeight*s),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(i,0,0,w,h);
    c.toBlob(function(b){URL.revokeObjectURL(u);res({blob:b,w:w,h:h,ext:b.type==='image/webp'?'webp':'png'})},'image/webp',.85)};
  i.onerror=function(){rej(new Error('Could not read that image.'))};i.src=u})}
function slug(s){return(s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'item').slice(0,40)+'-'+Math.random().toString(36).slice(2,5)}
function attach(it,np){var p='assets/uploads/'+tab+'/'+it.id+'-'+Date.now().toString(36)+'.'+np.ext;pend[p]=np.blob;pv[p]=URL.createObjectURL(np.blob);it.image=p;it.w=np.w;it.h=np.h}
function blank(){return{id:'',title:'',category:'',bio:'',tech:[],image:'',w:0,h:0,links:[],visible:true,video:'',fit:'fill'}}
$('#files').onchange=function(e){
  var fs=[].slice.call(e.target.files);e.target.value='';
  Promise.all(fs.map(function(f){return proc(f).then(function(np){var it=blank(),n=f.name.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ');it.title=n;it.id=slug(n);attach(it,np);S.designs.push(it)})}))
  .then(function(){mark(true);render();say('#msg',fs.length+' image(s) added. Edit each one to add a category and details.')}).catch(function(er){say('#msg',er.message,1)});
};

// ---- editor
var LAB={projects:['Type','Technologies used','For example: WordPress website, WooCommerce store'],designs:['Category','Tools used','Used for the filter buttons on your site'],videos:['Type','Software used','For example: Promo, Reel, Short film']};
function edit(i){
  var isD=tab==='designs',isV=tab==='videos',lb=LAB[tab],it=i<0?blank():JSON.parse(JSON.stringify(S[tab][i]));ed={i:i,it:it,np:null};
  var cats=[];S.designs.forEach(function(x){if(x.category&&cats.indexOf(x.category)<0)cats.push(x.category)});
  ['Logo','Photo edit','Branding','Social media'].forEach(function(c){if(cats.indexOf(c)<0)cats.push(c)});
  var f=$('#ef'),th=thumb(it);
  f.innerHTML='<h2>'+(i<0?'Add':'Edit')+(isD?' design':isV?' video':' project')+'</h2>'+
  '<label>Title<input name="title" required value="'+esc(it.title)+'"></label>'+
  '<label>'+lb[0]+' <span class="hint">'+lb[2]+'</span><input name="category"'+(isD?' list="cats"':'')+' value="'+esc(it.category)+'"></label>'+(isD?'<datalist id="cats">'+cats.map(function(c){return'<option value="'+esc(c)+'">'}).join('')+'</datalist>':'')+
  (isV?'<label>Video link <span class="hint">YouTube or Vimeo link (or a direct .mp4 link). Upload the video there first.</span><input name="video" type="url" required placeholder="https://www.youtube.com/watch?v=…" value="'+esc(it.video)+'"></label>':'')+
  '<label>Bio <span class="hint">'+(isV?'What the video is and what you did':'What the work was and what you did')+'</span><textarea name="bio" rows="5">'+esc(it.bio)+'</textarea></label>'+
  '<label>'+lb[1]+' <span class="hint">Separate with commas</span><input name="tech" value="'+esc((it.tech||[]).join(', '))+'"></label>'+
  '<label>Links <span class="hint">One per line as Label | https://address</span><textarea name="links" rows="3" placeholder="Live site | https://example.com">'+esc((it.links||[]).map(function(l){return l.label+' | '+l.url}).join('\n'))+'</textarea></label>'+
  (isD?'<label>Used on project <span class="hint">Optional</span><select name="projectId"><option value="">None</option>'+S.projects.map(function(p){return'<option value="'+esc(p.id)+'"'+(p.id===it.projectId?' selected':'')+'>'+esc(p.title)+'</option>'}).join('')+'</select></label>'+
    '<label>Square tile display <span class="hint">Every tile on the site is the same size</span><select name="fit"><option value="fill"'+(it.fit!=='whole'?' selected':'')+'>Fill the square (crops if not square)</option><option value="whole"'+(it.fit==='whole'?' selected':'')+'>Show the whole image</option></select></label>':'')+
  '<label>'+(isV?'Thumbnail':'Image')+' <span class="hint">'+(isV?'Optional for YouTube links (the YouTube thumbnail is used). Landscape 16:9 works best.':it.image?'Choose a file only to replace the current one':'Required')+'</span><input type="file" name="img" accept="image/*"></label>'+
  '<img class="prev" id="prev" alt="" '+(th?'src="'+esc(th)+'"':'hidden')+'>'+
  '<label class="chk"><input type="checkbox" name="vis" style="width:auto"'+(it.visible!==false?' checked':'')+'> Show on my site</label>'+
  '<p id="emsg" role="alert" class="bad"></p><div class="acts"><button type="button" id="cx">Cancel</button><button class="pri">Save</button></div>';
  $('#cx').onclick=function(){$('#dlg').close()};
  f.elements.img.onchange=function(e){var fl=e.target.files[0];if(!fl)return;proc(fl).then(function(np){ed.np=np;var p=$('#prev');p.src=URL.createObjectURL(np.blob);p.hidden=false}).catch(function(er){$('#emsg').textContent=er.message})};
  $('#dlg').showModal();
}
$('#ef').onsubmit=function(e){
  e.preventDefault();var f=e.target.elements,it=ed.it,isD=tab==='designs',isV=tab==='videos';
  it.title=f.title.value.trim();it.category=f.category.value.trim();it.bio=f.bio.value.trim();
  it.tech=f.tech.value.split(',').map(function(x){return x.trim()}).filter(Boolean);
  it.links=[];var bad=0;
  f.links.value.split('\n').forEach(function(l){l=l.trim();if(!l)return;var p=l.split('|'),u=(p.length>1?p.slice(1).join('|'):p[0]).trim(),lb=p.length>1?p[0].trim():'';
    if(!/^https?:\/\//i.test(u)){bad=1;return}it.links.push({label:lb||u.replace(/^https?:\/\/(www\.)?/,'').split('/')[0],url:u})});
  if(bad)return say('#emsg','Each link must start with http:// or https://',1);
  if(isD){it.projectId=f.projectId.value;it.fit=f.fit.value}
  if(isV){it.video=f.video.value.trim();if(!/^https?:\/\//i.test(it.video))return say('#emsg','The video link must start with http:// or https://',1)}
  it.visible=f.vis.checked;
  if(!it.id)it.id=slug(it.title);
  if(ed.np)attach(it,ed.np);
  if(!it.image&&!(isV&&ytid(it.video)))return say('#emsg',isV?'Add a thumbnail, or use a YouTube link.':'Choose an image.',1);
  if(ed.i<0)S[tab].push(it);else S[tab][ed.i]=it;
  mark(true);$('#dlg').close();render();
};
})();
