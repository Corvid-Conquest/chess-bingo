(function(){
if(!opt.v12){opt.v12=1;opt.hint=true;$('hint').checked=true;try{localStorage.o=JSON.stringify(opt)}catch(e){}}
var css=document.createElement('style');css.textContent=
'.q.mv:after,.q.pv:after{content:"";position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:36%;height:36%;border-radius:50%;box-sizing:border-box;z-index:2;background:#10243acc;border:2px solid #fff}'+
'.q.pv:after{background:#e8710acc}.q.mv.cap:after,.q.pv.cap:after{width:92%;height:92%;background:none;border:4px solid #e63946}'+
'.q em{position:absolute;right:-2px;top:-2px;z-index:3;min-width:calc(2.3*var(--vh));height:calc(2.3*var(--vh));border-radius:calc(2*var(--vh));font:bold calc(1.4*var(--vh))/calc(2.3*var(--vh)) sans-serif;color:#111;text-align:center}#b.flip em{right:auto;top:auto}#nav button{padding:0 11px}'+
'#m .menu{gap:10px;max-width:400px}#m .menu button{display:flex;flex-direction:column;align-items:center;justify-content:center;height:calc(11*var(--vh));min-height:74px;padding:4px;font-size:17px;line-height:1.25}'+
'#m .menu b{font-size:26px;line-height:32px}#m .menu #res,#m .menu [data-go=set]{height:calc(6.5*var(--vh));min-height:46px;flex-direction:row;gap:8px}#m .menu [data-go=set] small{display:none}#m .menu [data-go=set] b{font-size:20px}'+
'#m .menu .blue{font-size:17px}img.logo{width:calc(11*var(--vh));height:calc(11*var(--vh))}#home h2{font-size:30px}.tag{margin-bottom:10px}#m{padding-top:calc(2*var(--vh))}';
document.head.appendChild(css);
// tidy menu: one main action, a 3x2 grid, settings bar
var menuBox=document.querySelector('.menu'),q=function(s){return menuBox.querySelector(s)};
var botBtn=[].filter.call(menuBox.children,function(b){return /Play bots/.test(b.textContent)})[0];
[$('res'),q('[data-go=new]'),botBtn,q('[data-go=net]'),q('[data-go=an]'),q('[data-go=ex]'),q('[data-go=th]'),q('[data-go=how]'),q('[data-go=set]')].forEach(function(b,i){
 if(i>1&&i<8)b.classList.remove('wide');else b.classList.add('wide');menuBox.appendChild(b)});
// sounds: wooden knocks from filtered noise plus bell tones
var out,noiseBuf;
function ready(){if(!ac)ac=new AudioContext();ac.resume();if(!out){out=ac.createDynamicsCompressor();out.connect(ac.destination);
 noiseBuf=ac.createBuffer(1,ac.sampleRate/4,ac.sampleRate);var d=noiseBuf.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1}}
function env(src,at,dur,v){var g=ac.createGain(),t=ac.currentTime+at;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(g);g.connect(out);src.start(t);src.stop(t+dur+.02)}
function sine(f,at,dur,v){var o=ac.createOscillator();o.frequency.value=f;env(o,at,dur,v)}
function hiss(f,at,dur,v){var s=ac.createBufferSource(),b=ac.createBiquadFilter();s.buffer=noiseBuf;b.type='bandpass';b.frequency.value=f;b.Q.value=1.1;s.connect(b);env({connect:function(g){b.connect(g)},start:function(t){s.start(t)},stop:function(t){s.stop(t)}},at,dur,v)}
function wood(at,p,v){p*=.96+Math.random()*.08;hiss(p*7,at,.035,v);sine(p,at,.11,v*.8);sine(p*2.76,at,.05,v*.35)}
function bell(f,at,dur,v){[[1,1],[2,.35],[3.01,.15]].forEach(function(h){sine(f*h[0],at,dur/h[0],v*h[1])})}
var S={move:function(){wood(0,190,.8)},cap:function(){wood(0,135,1);hiss(2600,0,.09,.8);wood(.04,250,.45)},castle:function(){wood(0,185,.7);wood(.14,225,.75)},
 check:function(){wood(0,200,.7);bell(987.8,.03,.35,.3);bell(1318.5,.12,.6,.3)},
 mate:function(){wood(0,120,1);[784,659.3,523.3].forEach(function(f,i){bell(f,.1+i*.17,.6,.3)});[130.8,261.6,329.6,392].forEach(function(f){bell(f,.62,1.8,.18)})},
 end:function(){[523.3,659.3,784].forEach(function(f,i){bell(f,i*.12,.9,.28)})},start:function(){wood(0,190,.6);bell(392,.05,.5,.25);bell(587.3,.17,.8,.25)},tap:function(){hiss(3800,0,.02,.35);sine(720,0,.05,.18)}};
var legacySfx=sfx;
sfx=function(k){if(opt.pack=='legacy')return legacySfx(k);if(!opt.snd)return;try{ready();S[k]&&S[k]()}catch(e){}};
// legal moves for any piece you tap
var peek=-1,baseDown=bd.onpointerdown;
bd.onpointerdown=function(e){var i=at(e);
 if(i>=0&&B[i]!='.'&&$('pr').style.display!='block'&&!(sel>=0&&legal(sel).indexOf(i)>=0)&&(over||side(B[i])!=T||(bot&&!ana&&T!=bot.me)||(net&&!ana&&T!=net.me))){sel=-1;peek=peek==i?-1:i;sfx('tap');draw();return}
 peek=-1;baseDown(e)};
var baseDraw=draw;draw=function(){baseDraw();
 var i=sel>=0?sel:peek;if(i<0||B[i]=='.')return;
 var k=ep;if(side(B[i])!=T)ep=-1;var list=legal(i);ep=k;
 if(i==peek){bd.children[i].classList.add('sel');list.forEach(function(z){bd.children[z].classList.add('pv');if(B[z]!='.')bd.children[z].classList.add('cap')})}
 if(!list.length)$('s').textContent='That piece has no legal moves'};
var baseMove=move;move=function(a,z,pc){peek=-1;baseMove(a,z,pc)};
// review
var rv=document.createElement('button');rv.textContent='📊 Review';rv.onclick=function(){sfx('tap');if(!coaching)$('cb').onclick();review()};$('nav').appendChild(rv);
function stop(){reviewing=false;gen++;seen='';ms=900;peek=-1}
var baseJump=jump;jump=function(n){stop();baseJump(n)};
var baseMenu=menu;menu=function(){if(reviewing)stop();baseMenu()};
var baseStart=$('start').onclick;$('start').onclick=function(){stop();baseStart()};
})();
