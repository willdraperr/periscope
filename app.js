/* Renders issues/<n>.json. issues.json lists issues, newest first. Text supports *italic* only. */
(function(){
var root=document.documentElement,dots=[].slice.call(document.querySelectorAll('.dot'));
function save(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function sync(){dots.forEach(function(d){d.setAttribute('aria-pressed',String(d.dataset.accent===root.dataset.accent))})}
function accent(a){root.dataset.accent=a;save('dispatch-accent',a);sync()}
function mode(){var n=root.dataset.mode==='dark'?'light':'dark';root.dataset.mode=n;save('dispatch-theme',n);checked()}
function checked(){document.getElementById('mode').setAttribute('aria-checked',String(root.dataset.mode==='dark'))}
checked();
dots.forEach(function(d){d.onclick=function(){accent(d.dataset.accent)}});sync();
document.getElementById('mode').onclick=mode;
document.addEventListener('keydown',function(e){
  if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
  var k=e.key.toLowerCase();
  if(k==='m')mode();
  if(k==='c'){var i=dots.findIndex(function(d){return d.dataset.accent===root.dataset.accent});accent(dots[(i+1)%dots.length].dataset.accent)}
});

function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;
  if(text)String(text).split('*').forEach(function(s,i){n.appendChild(i%2?Object.assign(document.createElement('em'),{textContent:s}):document.createTextNode(s))});return n}
function link(l){var a=el('a',null,l.t);if(/^https:\/\//.test(l.u)){a.href=l.u;a.target='_blank';a.rel='noopener'}return a}
function links(list){var p=el('p','links');(list||[]).forEach(function(l,i){if(i)p.append(' · ');p.append(link(l))});return p}
function story(s){
  var a=el('article');a.append(el('h2',null,s.title),el('p','date',s.date));
  (s.body||[]).forEach(function(b){var p=el('p');if(b.label)p.append(el('span','label',b.label+' '));p.append(el('span',null,b.text));a.append(p)});
  if(s.ask){var q=el('p','ask');q.append(el('span',null,'To talk about'),document.createTextNode(s.ask));a.append(q)}
  a.append(links(s.links));return a}
function extra(x){var s=el('section','extra');s.append(el('h2',null,x.title));
  x.items.forEach(function(it){var p=el('p');if(it.label)p.append(el('span','label',it.label+' '));p.append(el('span',null,it.text));s.append(p,links(it.links))});return s}

var box=document.getElementById('stories');
function get(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
get('issues.json').then(function(list){
  var want=location.hash.replace('#issue-','');
  function show(no){
    var meta=list.find(function(m){return String(m.no)===String(no)})||list[0];
    return get('issues/'+meta.no+'.json').then(function(d){
      document.getElementById('issue-line').textContent='No. '+meta.no+' · '+meta.date;
      document.getElementById('teasers').textContent=d.teasers.join(' · ');
      box.replaceChildren.apply(box,d.stories.map(story).concat((d.extras||[]).map(extra),d.note?[el('p','note',d.note)]:[]));
      var ul=document.getElementById('issues');ul.replaceChildren();
      list.forEach(function(m){var li=el('li'),a=el('a',null,'No. '+m.no+' · '+m.date);a.href='#issue-'+m.no;
        if(m===meta)a.setAttribute('aria-current','page');li.append(a);ul.append(li)});
    })}
  window.addEventListener('hashchange',function(){var m=location.hash.match(/^#issue-(\d+)$/);if(m){show(m[1]);scrollTo(0,0)}});
  return show(want);
}).catch(function(){box.replaceChildren(el('p',null,'This issue did not load. Reload the page to try again.'))});
})();
