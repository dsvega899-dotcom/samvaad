/* Map work — plots a chapter's sites on the outline map of India.
   Calibration (equirectangular, fitted to the map's own extremes):
     x = 28.464*lon - 1896.4     y = 1227.1 - 31.70*lat
   Checked against Kanyakumari, westernmost Gujarat, Srinagar, Guwahati and Chennai. */
(function(){
  "use strict";
  var IW=922, IH=1088, A=28.464, B=-1896.4, C=-31.70, D=1227.1;
  function px(lo){ return (A*lo + B); }
  function py(la){ return (C*la + D); }
  function esc(s){ return String(s).replace(/[&<>"]/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];}); }

  function draw(sec){
    var cfg; try{ cfg=JSON.parse(sec.getAttribute('data-mapw')); }catch(e){ return; }
    var sites=cfg.sites||[]; if(!sites.length) return;
    var root = sec.getAttribute('data-root') || '';
    var pins='', list='';
    sites.forEach(function(s,i){
      var x=px(s.lo).toFixed(1), y=py(s.la).toFixed(1);
      pins+='<g class="mw-pin" data-i="'+i+'" tabindex="0" role="button" aria-label="'+esc(s.n)+'">'+
            '<circle class="mw-hit" cx="'+x+'" cy="'+y+'" r="26"></circle>'+
            '<circle class="mw-dot" cx="'+x+'" cy="'+y+'" r="15"></circle>'+
            '<text class="mw-num" x="'+x+'" y="'+(+y+6).toFixed(1)+'">'+(i+1)+'</text>'+
            '<text class="mw-lab" x="'+(+x+22).toFixed(1)+'" y="'+(+y+7).toFixed(1)+'">'+esc(s.n)+'</text></g>';
      list+='<li data-i="'+i+'"><b>'+esc(s.n)+'</b>'+(s.d?'<span>'+esc(s.d)+'</span>':'')+'</li>';
    });
    sec.innerHTML='<div class="mw-wrap"><div class="mw-fig">'+
      '<div class="mw-map">'+
        '<img src="'+root+'assets/india.png" alt="Outline map of India" loading="lazy">'+
        '<svg viewBox="0 0 '+IW+' '+IH+'" role="img" aria-label="The sites in this chapter marked on a map of India">'+pins+'</svg>'+
      '</div>'+
      '<p class="mw-note">Tap a pin, or a name in the list, to pick it out. Sites now in Pakistan or Afghanistan '+
      'fall outside the present border. The exam is answered on the official outline map.</p></div>'+
      '<ol class="mw-list">'+list+'</ol></div>';
    var pinEls=sec.querySelectorAll('.mw-pin'), liEls=sec.querySelectorAll('.mw-list li');
    function focus(i){
      pinEls.forEach(function(p){ p.classList.toggle('on', p.getAttribute('data-i')===String(i)); });
      liEls.forEach(function(l){ l.classList.toggle('on', l.getAttribute('data-i')===String(i)); });
    }
    pinEls.forEach(function(p){
      var i=p.getAttribute('data-i');
      ['mouseenter','focus','click'].forEach(function(ev){ p.addEventListener(ev,function(){focus(i);}); });
    });
    liEls.forEach(function(l){
      var i=l.getAttribute('data-i');
      ['mouseenter','click'].forEach(function(ev){ l.addEventListener(ev,function(){focus(i);}); });
    });
  }
  function run(){ Array.prototype.forEach.call(document.querySelectorAll('.mapw[data-mapw]'), draw); }
  run(); document.addEventListener('claude:rerun', run);
})();
