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
  // fade out, then close; used by the X button, a click on the dark backdrop, and Esc
  function closeLb(){
    if(!d.open||d.classList.contains('out'))return;
    if(RM){d.close();return}
    function done(){if(!d.classList.contains('out'))return;d.classList.remove('out');d.close()}
    d.classList.add('out');d.addEventListener('animationend',function f(ev){if(ev.target!==d)return;d.removeEventListener('animationend',f);done()});
    setTimeout(done,450);
  }
  d.querySelector('.close').addEventListener('click',closeLb);
  d.addEventListener('click',function(e){if(e.target===d)closeLb()});
  d.addEventListener('cancel',function(e){e.preventDefault();closeLb()});
  d.addEventListener('close',clearMedia);

  // scroll reveal
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'}):null;
  function rv(n,cls,delay){n.classList.add('rv');if(cls)n.classList.add(cls);if(delay)n.style.setProperty('--d',delay+'ms');if(io)io.observe(n);else n.classList.add('in')}
  function all(sel,cls,step,per){document.querySelectorAll(sel).forEach(function(n,i){rv(n,cls,(i%(per||99))*step)})}
  all('.about .small,.about .lead','',90);all('.about-grid h3','l',0);all('.about-grid .prose','r',120);
  all('.services-head','',0);all('.cards article','',90,4);
  all('.skills>*','',50,5);all('.experience h2','',0);all('.timeline','',0);all('.timeline>li','l',120,3);
  all('.contact-intro','l',0);all('.form','r',100);all('.foot-main','',0);all('.foot-cols>div','',100);

  // header shadow after scrolling, and load the code-band photo only when it is near
  var nv=document.querySelector('.nav'),tk=0;
  window.addEventListener('scroll',function(){if(tk)return;tk=requestAnimationFrame(function(){tk=0;nv.classList.toggle('sc',scrollY>8)})},{passive:true});
  var cb=document.querySelector('.codeband');
  if(io&&cb){var o2=new IntersectionObserver(function(es){if(es[0].isIntersecting){cb.classList.add('on');o2.disconnect()}},{rootMargin:'600px'});o2.observe(cb)}else if(cb)cb.classList.add('on');

  // carousel: centered dots, auto-advance every 5s (pauses on hover, focus, touch, off-screen, open pop-up)
  function carousel(track){
    var box=el('div','dots'),btns=[],pages=1,cur=0,hold=false,seen=false,tm=0,rs=0;
    track.parentNode.insertBefore(box,track.nextSibling);
    function pw(){return track.clientWidth+(parseFloat(getComputedStyle(track).columnGap)||0)}
    function go(i){track.scrollTo({left:Math.min(i*pw(),track.scrollWidth-track.clientWidth),behavior:RM?'auto':'smooth'})}
    function sync(){
      var max=track.scrollWidth-track.clientWidth,i=track.scrollLeft>=max-4?pages-1:Math.round(track.scrollLeft/pw());
      cur=Math.max(0,Math.min(pages-1,i));btns.forEach(function(x,k){x.setAttribute('aria-current',String(k===cur))});
    }
    function build(){
      var max=track.scrollWidth-track.clientWidth,n=max>4?Math.ceil(max/pw()-.02)+1:1;
      if(n!==btns.length){
        box.replaceChildren();btns=[];
        for(var k=0;k<n;k++)(function(k){var x=el('button');x.type='button';x.setAttribute('aria-label','Go to slide '+(k+1)+' of '+n);x.onclick=function(){go(k);restart()};box.appendChild(x);btns.push(x)})(k);
      }
      pages=n;box.classList.toggle('off',n<2);sync();
    }
    function tick(){if(!hold&&seen&&!document.hidden&&!d.open&&pages>1)go(cur+1>=pages?0:cur+1)}
    function restart(){clearInterval(tm);if(!RM)tm=setInterval(tick,5000)}
    track.addEventListener('scroll',function(){if(rs)return;rs=requestAnimationFrame(function(){rs=0;sync()})},{passive:true});
    var z=0;window.addEventListener('resize',function(){clearTimeout(z);z=setTimeout(build,150)});
    ['pointerenter','focusin','touchstart'].forEach(function(ev){track.addEventListener(ev,function(){hold=true},{passive:true})});
    ['pointerleave','focusout','touchend'].forEach(function(ev){track.addEventListener(ev,function(){hold=false;restart()},{passive:true})});
    track.addEventListener('wheel',restart,{passive:true});
    if(io)new IntersectionObserver(function(es){seen=es[0].isIntersecting}).observe(track);else seen=true;
    restart();setTimeout(build,60);
    return build;
  }

  // Content comes from the Supabase database (assets/config.js). If that is not set up yet, or is unreachable,
  // it falls back to the last copy this browser saw, then to the old data/*.json files.
  var PF=window.PF||{},DB=PF.url&&PF.key&&!/YOUR-/.test(PF.url),ALL=null;
  function pub(p){return !p?'':/^(https?:|assets\/|\/)/.test(p)?p:PF.url+'/storage/v1/object/public/'+(PF.bucket||'media')+'/'+p}
  function norm(r){return{id:r.id,kind:r.kind,title:r.title,category:r.category,bio:r.bio,tech:r.tech||[],links:r.links||[],image:pub(r.image),w:r.w,h:r.h,video:r.video,projectId:r.project_id||r.projectId,visible:r.visible!==false}}
  function fromFiles(){
    return Promise.all([['project','projects'],['design','designs'],['video','videos']].map(function(k){
      return fetch('data/'+k[1]+'.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():[]}).catch(function(){return[]}).then(function(a){return a.map(function(x){x.kind=k[0];return norm(x)})});
    })).then(function(a){return[].concat(a[0],a[1],a[2])});
  }
  function everything(){
    if(ALL)return ALL;
    if(!DB)return ALL=fromFiles();
    return ALL=fetch(PF.url+'/rest/v1/items?select=id,kind,title,category,bio,tech,links,image,w,h,video,project_id,visible&order=position.asc',{headers:{apikey:PF.key}})
      .then(function(r){if(!r.ok)throw 0;return r.json()})
      .then(function(rows){try{localStorage.setItem('pf_cache',JSON.stringify(rows))}catch(e){}return rows.map(norm)})
      .catch(function(){try{var c=JSON.parse(localStorage.getItem('pf_cache'));if(c&&c.length)return c.map(norm)}catch(e){}return fromFiles()});
  }
  function get(kind){return everything().then(function(a){return a.filter(function(i){return i.kind===kind&&i.visible!==false})})}
  function reveal(id){document.getElementById(id).hidden=false;document.getElementById('nav-'+id).hidden=false}

  get('project').then(function(a){
    P=a;var w=document.getElementById('work');
    a.forEach(function(it,i){var s=tile(it,'shot');rv(s,'z',(i%3)*90);w.appendChild(s)});carousel(w);
  }).catch(function(){document.getElementById('work').textContent='Projects could not be loaded right now.'});

  get('design').then(function(a){
    if(!a.length)return;reveal('design');
    var g=document.getElementById('designs'),f=document.getElementById('filters'),cats=[],up=null;
    a.forEach(function(it){if(it.category&&cats.indexOf(it.category)<0)cats.push(it.category);var s=tile(it,'dz');s.dataset.cat=it.category||'';rv(s,'z',(g.children.length%4)*90);g.appendChild(s)});
    up=carousel(g);
    if(cats.length<2)return;
    ['All'].concat(cats).forEach(function(c,n){
      var x=el('button',n?'':'on',c);x.type='button';
      x.onclick=function(){f.querySelectorAll('button').forEach(function(y){y.classList.toggle('on',y===x)});
        g.querySelectorAll('.dz').forEach(function(z){z.hidden=n&&z.dataset.cat!==c});g.scrollLeft=0;up()};
      f.appendChild(x);
    });
  }).catch(function(){});

  get('video').then(function(a){
    if(!a.length)return;reveal('video');
    var g=document.getElementById('videos');a.forEach(function(it,i){var s=tile(it,'vz');rv(s,'z',(i%3)*90);g.appendChild(s)});carousel(g);
  }).catch(function(){});

  // Contact form. With a Web3Forms key in the form's data-web3forms-key attribute it sends the message
  // itself (spam-checked); without a key it falls back to opening the visitor's mail app.
  var f=document.getElementById('form'),key=f.getAttribute('data-web3forms-key'),stat=document.getElementById('fstat'),btn=f.querySelector('button');
  function say(m,c){stat.textContent=m;stat.className='fstat '+(c||'')}
  if(key){
    var cap=false;
    function loadCap(){if(cap)return;cap=true;var h=el('div','h-captcha');h.setAttribute('data-captcha','true');f.insertBefore(h,btn);var sc=document.createElement('script');sc.src='https://web3forms.com/client/script.js';sc.async=true;sc.defer=true;document.body.appendChild(sc)}
    f.addEventListener('focusin',loadCap,{once:true});
  }
  f.addEventListener('submit',function(e){
    e.preventDefault();
    if(!key){
      var body='Name: '+f.first.value+' '+f.last.value+'\nEmail: '+f.email.value+'\n\n'+f.message.value;
      location.href='mailto:ahmad0006arshad@gmail.com?subject='+encodeURIComponent('Portfolio enquiry from '+f.first.value)+'&body='+encodeURIComponent(body);return;
    }
    if(f.botcheck.checked)return;
    var tok=f.querySelector('[name="h-captcha-response"]');
    if(tok&&!tok.value){say('Please tick the “I am human” box first.','bad');return}
    var data={access_key:key,subject:'Portfolio enquiry from '+f.first.value,from_name:'Portfolio website',name:f.first.value+' '+f.last.value,email:f.email.value,message:f.message.value,botcheck:''};
    if(tok)data['h-captcha-response']=tok.value;
    btn.disabled=true;say('Sending…');
    fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data)})
      .then(function(r){return r.json()}).then(function(j){
        if(!j.success)throw new Error(j.message||'failed');
        f.reset();if(window.hcaptcha)try{hcaptcha.reset()}catch(x){}
        say('Thank you! Your message was sent. I will get back to you soon.','ok');
      }).catch(function(){say('Sorry, the message could not be sent. Please email me directly instead.','bad')})
      .then(function(){btn.disabled=false});
  });
})();
