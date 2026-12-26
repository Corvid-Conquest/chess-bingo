(function(){
var root=document.getElementById('in'),au=null,done=false,started=false;
var css=document.createElement('style');css.textContent=
'#in{display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}'+
'#in .stage{position:relative;width:min(74vw,calc(42*var(--vh)));height:min(74vw,calc(42*var(--vh)));perspective:700px}'+
'#in .bd{position:absolute;inset:0;display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(5,1fr);gap:4px;transform:rotateX(34deg)}'+
'#in .bd i{border-radius:6px;background:#1d4d39}#in .bd i:nth-child(even){background:#2f7357}'+
'#in .kn{position:absolute;left:18%;top:6%;width:64%;height:64%;filter:drop-shadow(0 16px 14px #000b) drop-shadow(0 0 18px #ffd23f88)}'+
'#in .ring{position:absolute;left:25%;top:35%;width:50%;height:30%;border:3px solid #ffd23f;border-radius:50%;opacity:0}'+
'#in .tt{font:900 min(13vw,58px)/1.05 sans-serif;letter-spacing:.12em;color:#fff;margin-top:calc(3*var(--vh));display:flex}#in .tt span{display:inline-block}'+
'#in .tt.go{color:#ffd23f;margin-top:0;text-shadow:0 0 24px #ffd23f66}#in .ln{height:3px;width:60%;margin-top:14px;background:linear-gradient(90deg,transparent,#ffd23f,transparent)}'+
'#in small{position:absolute;bottom:calc(5*var(--vh));color:#ffffff66;font-size:13px}';
document.head.appendChild(css);
function el(tag,cls,parent){var e=document.createElement(tag);if(cls)e.className=cls;(parent||root).appendChild(e);return e}
function anim(e,frames,delay,dur,ease){e.animate(frames,{delay:delay,duration:dur,easing:ease||'cubic-bezier(.2,.8,.2,1)',fill:'both'})}
var stage=el('div','stage'),board=el('div','bd',stage),tiles=[];
for(var i=0;i<25;i++)tiles.push(el('i','',board));
var ring=el('div','ring',stage),kn=el('img','kn',stage),words=['CHESS','BINGO'].map(function(w,n){
 var line=el('div','tt'+(n?' go':''));return w.split('').map(function(c){var s=el('span','',line);s.textContent=c;return s})});
var rule=el('div','ln');el('small').textContent='Tap to skip';

// original jingle: wooden knocks, a rising five-note line, a deep landing, a warm chord and sparkle
function jingle(){
 if(!opt.snd)return;
 try{au=new AudioContext();au.resume();var out=au.createDynamicsCompressor();out.connect(au.destination);var t0=au.currentTime+.05;
  var note=function(f,at,dur,vol,type,attack,to){var o=au.createOscillator(),g=au.createGain(),t=t0+at;o.type=type||'sine';o.frequency.setValueAtTime(f,t);
   if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+(attack||.01));g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.05)};
  note(520,.05,.09,.4,'triangle',.005,200);note(620,.25,.09,.4,'triangle',.005,240);
  [293.66,369.99,440,493.88,587.33].forEach(function(f,i){var at=.6+i*.17;note(f,at,.5,.35,'triangle');note(f*2,at,.25,.08)});
  note(150,1.55,.9,.9,'sine',.008,36);note(90,1.55,.3,.3,'square',.005,45);
  [146.83,220,369.99,440,659.25].forEach(function(f){note(f,1.62,2.3,.16,'triangle',.12);note(f*1.004,1.62,2.3,.1,'sine',.2)});
  [1174.66,1479.98,1760,2349.32].forEach(function(f,i){note(f,2.15+i*.09,.9,.09)});
 }catch(e){}
}
function end(fast){
 if(done)return;done=true;
 if(fast&&au)au.close();else if(au)setTimeout(function(){au.close()},1500);
 anim(root,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.15)'}],0,fast?200:550,'ease-in');
 setTimeout(function(){root.remove()},fast?220:600);
}
function play(){
 if(started)return;started=true;jingle();
 tiles.forEach(function(t,i){anim(t,[{opacity:0,transform:'translateY(60px) rotateY(100deg) scale(.3)'},{opacity:1,transform:'none'}],((i%5)+(i/5|0))*55,520)});
 [20,16,12,8,4].forEach(function(c,i){tiles[c].animate([{filter:'brightness(1)',background:'#2f7357'},{background:'#fff6c2',boxShadow:'0 0 34px #ffd23f',transform:'translateZ(30px)',offset:.35},{background:'#ffd23f',boxShadow:'0 0 16px #ffd23f88',transform:'none'}],{delay:600+i*170,duration:420,fill:'forwards'})});
 anim(kn,[{opacity:0,transform:'translateY(-90vh) rotate(-25deg) scale(2)'},{opacity:1,transform:'translateY(4%) rotate(3deg) scale(.94,.88)',offset:.75},{opacity:1,transform:'translateY(-5%) scale(1.03)',offset:.88},{opacity:1,transform:'none'}],1250,450,'cubic-bezier(.5,0,.8,.6)');
 anim(ring,[{opacity:1,transform:'scale(.3)'},{opacity:0,transform:'scale(3.4)'}],1580,800,'ease-out');
 ring.animate([{opacity:0},{opacity:0}],{duration:1580});
 anim(board,[{translate:'0 0'},{translate:'0 14px'},{translate:'0 -7px'},{translate:'0 0'}],1560,330,'ease-out');
 words.forEach(function(w,n){w.forEach(function(s,i){
  anim(s,[{opacity:0,transform:'translateY(40px) scale(1.8)',filter:'blur(10px)'},{opacity:1,transform:'none',filter:'blur(0)'}],1700+n*230+i*65,480);
  s.animate([{color:'#fff',textShadow:'0 0 26px #fff'},{}],{delay:2600+(n*5+i)*45,duration:300})})});
 anim(rule,[{transform:'scaleX(0)',opacity:0},{transform:'scaleX(1)',opacity:1}],2300,700);
 setTimeout(function(){end(false)},3900);
}
root.onclick=function(){end(true)};
kn.onload=kn.onerror=play;setTimeout(play,600);kn.src='p/cburnett/wN.svg';
})();
