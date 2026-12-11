(function(){
  var b=document.querySelector('.burger'),m=document.getElementById('menu');
  b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)});
  m.addEventListener('click',function(e){if(e.target.tagName==='A'){m.classList.remove('open');b.setAttribute('aria-expanded',false)}});

  var d=document.getElementById('lb'),img=d.querySelector('img'),t=document.getElementById('lbt'),info=document.getElementById('lbi'),P=[];
  function el(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function ok(u){return /^https?:\/\//i.test(u)}
  function show(it){
    img.src=it.image;img.alt=it.alt||it.title;t.textContent=it.title;info.replaceChildren();
    if(it.category)info.appendChild(el('p','cat',it.category));
    if(it.bio)info.appendChild(el('p','bio',it.bio));
    if(it.tech&&it.tech.length){info.appendChild(el('h4',0,'Technologies & tools'));var u=el('ul','chips');it.tech.forEach(function(x){u.appendChild(el('li',0,x))});info.appendChild(u)}
    var rel=it.projectId&&P.filter(function(p){return p.id===it.projectId})[0];
    if(rel){var r=el('button','rel','Used on: '+rel.title);r.onclick=function(){show(rel)};info.appendChild(r)}
    (it.links||[]).filter(function(l){return ok(l.url)}).forEach(function(l){var a=el('a','ext',l.label||l.url);a.href=l.url;a.target='_blank';a.rel='noopener';info.appendChild(a)});
    if(!d.open)d.showModal();
    d.querySelector('.lbimg').scrollTop=0;
  }
  function tile(it,cls){
    var s=el('button',cls),i=el('img');i.src=it.image;i.alt=it.alt||it.title;i.loading='lazy';
    if(it.w&&it.h){i.width=it.w;i.height=it.h}
    s.appendChild(i);s.onclick=function(){show(it)};return s;
  }
  d.querySelector('.close').addEventListener('click',function(){d.close()});
  d.addEventListener('click',function(e){if(e.target===d)d.close()});

  function get(f){return fetch('data/'+f+'.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(a){return a.filter(function(i){return i.visible!==false})})}

  get('projects').then(function(a){
    P=a;var w=document.getElementById('work');
    a.forEach(function(it){w.appendChild(tile(it,'shot'))});
  }).catch(function(){document.getElementById('work').textContent='Projects could not be loaded right now.'});

  get('designs').then(function(a){
    if(!a.length)return;
    document.getElementById('design').hidden=false;document.getElementById('nav-design').hidden=false;
    var g=document.getElementById('designs'),f=document.getElementById('filters'),cats=[];
    a.forEach(function(it){if(it.category&&cats.indexOf(it.category)<0)cats.push(it.category);var s=tile(it,'dz');s.dataset.cat=it.category||'';g.appendChild(s)});
    if(cats.length<2)return;
    ['All'].concat(cats).forEach(function(c,n){
      var x=el('button',n?'':'on',c);x.type='button';
      x.onclick=function(){f.querySelectorAll('button').forEach(function(y){y.classList.toggle('on',y===x)});
        g.querySelectorAll('.dz').forEach(function(z){z.hidden=n&&z.dataset.cat!==c})};
      f.appendChild(x);
    });
  }).catch(function(){});

  // Static hosting has no server to receive the form, so open the visitor's mail app with the message filled in.
  document.getElementById('form').addEventListener('submit',function(e){
    e.preventDefault();var f=e.target;
    var body='Name: '+f.first.value+' '+f.last.value+'\nEmail: '+f.email.value+'\n\n'+f.message.value;
    location.href='mailto:ahmad0006arshad@gmail.com?subject='+encodeURIComponent('Portfolio enquiry from '+f.first.value)+'&body='+encodeURIComponent(body);
  });
})();
