(function(){
  var b=document.querySelector('.burger'),m=document.getElementById('menu');
  b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  m.addEventListener('click',function(e){if(e.target.tagName==='A'){m.classList.remove('open');b.setAttribute('aria-expanded',false)}});

  var d=document.getElementById('lb'),lbimg=d.querySelector('.lbimg'),img=lbimg.querySelector('img'),t=document.getElementById('lbt'),info=document.getElementById('lbi'),P=[];
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function ok(u){return /^https?:\/\//i.test(u)}
  function yt(u){var x=String(u||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);return x&&x[1]}
  function vm(u){var x=String(u||'').match(/vimeo\.com\/(?:video\/)?(\d+)/);return x&&x[1]}
  function thumb(it){return it.image||(yt(it.video)?'https://img.youtube.com/vi/'+yt(it.video)+'/hqdefault.jpg':'')}
  function frame(s){var f=el('iframe','lbv');f.src=s;f.allow='autoplay; fullscreen; picture-in-picture';f.allowFullscreen=true;f.title='Video player';return f}
  function clearMedia(){lbimg.querySelectorAll('iframe,video').forEach(function(x){x.remove()})}
  // returns true when the video can be played inside the pop-up
  function media(it){
    clearMedia();var u=it.video,e=null;
    if(ok(u)){
      if(yt(u))e=frame('https://www.youtube-nocookie.com/embed/'+yt(u));
      else if(vm(u))e=frame('https://player.vimeo.com/video/'+vm(u));
      else if(/\.(mp4|webm)(\?|$)/i.test(u)){e=el('video','lbv');e.src=u;e.controls=true;e.poster=thumb(it)}
    }
    var th=thumb(it);img.src=th;img.alt=it.alt||it.title;img.hidden=!!e||!th;
    if(e)lbimg.appendChild(e);return !!e;
  }
  function show(it){
    var played=media(it);t.textContent=it.title;info.replaceChildren();
    if(it.category)info.appendChild(el('p','cat',it.category));
    if(it.bio)info.appendChild(el('p','bio',it.bio));
    if(it.tech&&it.tech.length){info.appendChild(el('h4',0,'Technologies & tools'));var u=el('ul','chips');it.tech.forEach(function(x){u.appendChild(el('li',0,x))});info.appendChild(u)}
    var rel=it.projectId&&P.filter(function(p){return p.id===it.projectId})[0];
    if(rel){var r=el('button','rel','Used on: '+rel.title);r.onclick=function(){show(rel)};info.appendChild(r)}
    var ls=(it.links||[]).slice();if(it.video&&ok(it.video)&&!played)ls.unshift({label:'Watch the video',url:it.video});
    ls.filter(function(l){return ok(l.url)}).forEach(function(l){var a=el('a','ext',l.label||l.url);a.href=l.url;a.target='_blank';a.rel='noopener';info.appendChild(a)});
    if(!d.open)d.showModal();
    lbimg.scrollTop=0;
  }
  function tile(it,cls){
    var s=el('button',cls),th=thumb(it);s.type='button';
    if(th){var i=el('img');i.src=th;i.alt=it.alt||it.title;i.loading='lazy';if(it.w&&it.h&&it.image){i.width=it.w;i.height=it.h}s.appendChild(i)}
    else s.setAttribute('aria-label',it.title);
    s.onclick=function(){show(it)};return s;
  }
  d.querySelector('.close').addEventListener('click',function(){d.close()});
  d.addEventListener('click',function(e){if(e.target===d)d.close()});
  d.addEventListener('close',clearMedia);

  // previous / next buttons for a scrolling row; hidden automatically when everything fits
  function nav(track){
    var n=el('div','cnav'),p=el('button',0,'‹'),x=el('button',0,'›');
    p.type=x.type='button';p.setAttribute('aria-label','Previous');x.setAttribute('aria-label','Next');
    n.appendChild(p);n.appendChild(x);track.parentNode.insertBefore(n,track.nextSibling);
    function step(s){track.scrollBy({left:s*(track.clientWidth+(parseFloat(getComputedStyle(track).columnGap)||0)),behavior:'smooth'})}
    p.onclick=function(){step(-1)};x.onclick=function(){step(1)};
    function up(){p.disabled=track.scrollLeft<4;x.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-4;n.classList.toggle('off',track.scrollWidth<=track.clientWidth+4)}
    track.addEventListener('scroll',up,{passive:true});window.addEventListener('resize',up);setTimeout(up,60);
    return up;
  }

  function get(f){return fetch('data/'+f+'.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){return a.filter(function(i){return i.visible!==false})})}
  function reveal(id){document.getElementById(id).hidden=false;document.getElementById('nav-'+id).hidden=false}

  get('projects').then(function(a){
    P=a;var w=document.getElementById('work');
    a.forEach(function(it){w.appendChild(tile(it,'shot'))});nav(w);
  }).catch(function(){document.getElementById('work').textContent='Projects could not be loaded right now.'});

  get('designs').then(function(a){
    if(!a.length)return;reveal('design');
    var g=document.getElementById('designs'),f=document.getElementById('filters'),cats=[],up=null;
    a.forEach(function(it){if(it.category&&cats.indexOf(it.category)<0)cats.push(it.category);var s=tile(it,'dz'+(it.fit==='whole'?' whole':''));s.dataset.cat=it.category||'';g.appendChild(s)});
    up=nav(g);
    if(cats.length<2)return;
    ['All'].concat(cats).forEach(function(c,n){
      var x=el('button',n?'':'on',c);x.type='button';
      x.onclick=function(){f.querySelectorAll('button').forEach(function(y){y.classList.toggle('on',y===x)});
        g.querySelectorAll('.dz').forEach(function(z){z.hidden=n&&z.dataset.cat!==c});g.scrollLeft=0;up()};
      f.appendChild(x);
    });
  }).catch(function(){});

  get('videos').then(function(a){
    if(!a.length)return;reveal('video');
    var g=document.getElementById('videos');a.forEach(function(it){g.appendChild(tile(it,'vz'))});nav(g);
  }).catch(function(){});

  // Static hosting has no server to receive the form, so open the visitor's mail app with the message filled in.
  document.getElementById('form').addEventListener('submit',function(e){
    e.preventDefault();var f=e.target;
    var body='Name: '+f.first.value+' '+f.last.value+'\nEmail: '+f.email.value+'\n\n'+f.message.value;
    location.href='mailto:ahmad0006arshad@gmail.com?subject='+encodeURIComponent('Portfolio enquiry from '+f.first.value)+'&body='+encodeURIComponent(body);
  });
})();
