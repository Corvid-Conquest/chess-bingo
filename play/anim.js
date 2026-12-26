(function(){
var css=document.createElement('style');css.textContent=
'#m .menu button[data-go=new]{height:calc(16*var(--vh));min-height:110px;font-size:34px;position:relative;overflow:hidden}#m .menu button[data-go=new] b{font-size:34px;line-height:38px}'+
'#m .menu button[data-go=set]{height:calc(11*var(--vh));min-height:80px;font-size:26px;gap:14px}#m .menu button[data-go=set] b{font-size:36px;line-height:40px}#m .menu button:not([data-go=new]):not([data-go=set]){height:calc(10*var(--vh))}'+
'#m #start{position:sticky;bottom:10px;z-index:3;width:94%;max-width:420px;padding:24px;font-size:30px;box-shadow:0 8px 24px #000a}'+
'#m .menu button[data-go=new]:after{content:"";position:absolute;top:0;bottom:0;width:30%;left:-50%;background:linear-gradient(90deg,transparent,#fff7,transparent);transform:skewX(-20deg);animation:shine 2.6s infinite}@keyframes shine{55%,100%{left:140%}}'+
'img.logo{animation:bob 3s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-8px) rotate(4deg);box-shadow:0 0 50px #ffd23faa}}'+
'#home h2{background:linear-gradient(100deg,#ffd23f 35%,#fff 50%,#ffd23f 65%) 0/250% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:gleam 3.5s linear infinite}@keyframes gleam{from{background-position:100% 0}to{background-position:-150% 0}}'+
'#m section,#m h2{position:relative;z-index:1}#fl{position:fixed;inset:0;overflow:hidden;pointer-events:none}#fl span{position:absolute;top:100%;opacity:.13;animation:rise linear infinite}@keyframes rise{to{transform:translateY(calc(-125*var(--vh))) rotate(360deg)}}'+
'button{transition:transform .12s,filter .12s}button:active{transform:scale(.93);filter:brightness(1.25)}'+
'.g i.pop{animation:pop .9s cubic-bezier(.2,1.6,.4,1)}@keyframes pop{0%{transform:scale(0) rotate(-180deg)}55%{transform:scale(1.7);box-shadow:0 0 18px 6px #ffd23f}100%{transform:none}}'+
'.q.sel span{animation:lift .7s ease-in-out infinite alternate}@keyframes lift{to{transform:translateY(-6%) scale(1.12)}}.q.chk{animation:warn .8s infinite alternate}@keyframes warn{to{filter:brightness(1.35)}}'+
'#win{position:fixed;left:8%;right:8%;top:36%;z-index:35;text-align:center;padding:22px;border-radius:22px;background:#08150ff2;border:3px solid #ffd23f;box-shadow:0 0 40px #ffd23f88;font-size:24px;font-weight:bold}#win b{display:block;font-size:56px}';
document.head.appendChild(css);
function fx(e,f,o){if(e&&e.animate)e.animate(f,o)}
function box(style,text){var d=document.createElement('div');d.style.cssText=style;if(text)d.textContent=text;document.body.appendChild(d);return d}
function gone(d,ms){setTimeout(function(){d.remove()},ms)}
var fl=document.createElement('div');fl.id='fl';$('m').insertBefore(fl,$('m').firstChild);
'♞♜♝♛♚♟♞♝♜♟♛♞'.split('').forEach(function(c,i){var s=document.createElement('span');s.textContent=c;s.style.cssText='left:'+(i*8.3)+'%;font-size:'+(26+(i*13)%38)+'px;animation-duration:'+(11+(i*7)%9)+'s;animation-delay:-'+(i*5)%17+'s';fl.appendChild(s)});
function burst(x,y,colors,n,far,chars){for(var i=0;i<n;i++){var a=Math.random()*6.28,r=far*(.4+Math.random()*.6),c=colors[i%colors.length];
 var d=box('position:fixed;pointer-events:none;z-index:46;left:'+x+'px;top:'+y+'px;'+(chars?'font-size:22px;color:'+c:'width:9px;height:9px;border-radius:2px;background:'+c),chars?chars[i%chars.length]:'');
 fx(d,[{transform:'translate(0,0) scale(1.3)',opacity:1},{transform:'translate('+Math.cos(a)*r+'px,'+(Math.sin(a)*r-40)+'px) rotate(200deg)',opacity:1,offset:.6},{transform:'translate('+Math.cos(a)*r*1.2+'px,'+(Math.sin(a)*r+90)+'px) rotate(420deg) scale(.4)',opacity:0}],{duration:chars?1800:650,easing:'cubic-bezier(.15,.7,.4,1)',fill:'forwards'});gone(d,chars?1850:680)}}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#m button');if(!b)return;
 fx(b,[{transform:'scale(.88)'},{transform:'scale(1.08)',offset:.6},{transform:'none'}],{duration:380});
 var d=box('position:fixed;pointer-events:none;z-index:40;width:30px;height:30px;border-radius:50%;border:3px solid #ffd23f;left:'+(e.clientX-18)+'px;top:'+(e.clientY-18)+'px');
 fx(d,[{transform:'scale(.3)',opacity:1},{transform:'scale(7)',opacity:0}],{duration:500,easing:'ease-out',fill:'forwards'});gone(d,520);burst(e.clientX,e.clientY,['#ffd23f','#fff'],8,60)},true);
var basePage=page;page=function(id){basePage(id);var k=[].slice.call($(id).children),list=[];if(id=='home')k=k.slice(0,3).concat([].slice.call(document.querySelector('.menu').children));
 k.forEach(function(c){if(c.classList.contains('tiles'))list=list.concat([].slice.call(c.children));else list.push(c)});
 list.forEach(function(c,i){fx(c,[{opacity:0,transform:'perspective(700px) translateY(70px) rotateX(-60deg) scale(.8)'},{opacity:1,transform:'perspective(700px) translateY(-8px) rotateX(8deg) scale(1.03)',offset:.7},{opacity:1,transform:'none'}],{duration:560,delay:Math.min(i*55,700),easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})})};
// checkerboard wipe into the game, then pieces drop in
var baseHide=hide;hide=function(){baseHide();
 var w=box('position:fixed;inset:0;z-index:45;pointer-events:none;display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:'+innerWidth/6+'px');
 for(var i=0;i<6*Math.ceil(innerHeight*6/innerWidth);i++){var t=w.appendChild(document.createElement('i'));t.style.background=(i%6+(i/6|0))%2?'var(--d)':'var(--z)';
  fx(t,[{transform:'scale(1.02)'},{transform:'scale(0) rotate(90deg)'}],{duration:380,delay:120+(i%6+(i/6|0))*32,easing:'ease-in',fill:'forwards'})}
 gone(w,1100);
 setTimeout(function(){[].forEach.call(bd.querySelectorAll('.q span'),function(s,i){fx(s,[{opacity:0,transform:'translateY(-60px) scale(1.8)'},{opacity:1,transform:'translateY(3px) scale(.92)',offset:.8},{opacity:1,transform:'none'}],{duration:420,delay:350+i*22,fill:'backwards'})})},0)};
var baseMenu=menu;menu=function(){baseMenu();var w=$('win');if(w)w.remove();fx($('m'),[{clipPath:'circle(0% at 50% 85%)'},{clipPath:'circle(150% at 50% 85%)'}],{duration:450,easing:'ease-out'})};
var baseMove=move;move=function(a,z,pc){var hit=B[z]!='.',r=bd.children[z].getBoundingClientRect();baseMove(a,z,pc);
 if(hit){burst(r.left+r.width/2,r.top+r.height/2,['#ff5d5d','#ffd23f','#fff'],18,r.width*1.6);fx(bd,[{translate:'0 0'},{translate:'-6px 3px'},{translate:'5px -3px'},{translate:'0 0'}],{duration:220})}};
var shown='',baseDraw=draw;draw=function(){baseDraw();if(!over){shown='';var w=$('win');if(w)w.remove();return}
 if(ana||over==shown)return;shown=over;var d=box('','');d.id='win';var t=document.createElement('b');t.textContent=/draw/i.test(over)?'🤝':'🏆';d.appendChild(t);d.appendChild(document.createTextNode(over));d.onclick=function(){d.remove()};
 fx(d,[{transform:'scale(.2) rotate(-12deg)',opacity:0},{transform:'scale(1.12) rotate(3deg)',opacity:1,offset:.7},{transform:'none'}],{duration:600,delay:250,fill:'backwards'});gone(d,4500);
 burst(innerWidth/2,innerHeight*.42,['#ffd23f','#ff5d5d','#5aa8ff','#7fd34e'],46,innerWidth*.6,['♞','♛','★','●','♜','✦'])};
// sound style
var s=document.createElement('select');s.id='sp';s.add(new Option('Improved','improved'));s.add(new Option('Legacy','legacy'));s.value=opt.pack=='legacy'?'legacy':'improved';
$('test').parentNode.insertBefore(s,$('test'));tiles('sp','Sound style',[['✨','Wooden knocks and bells'],['📟','The original beeps']]);
[].forEach.call(s.previousElementSibling.children,function(b){var pick=b.onclick;b.onclick=function(){pick();opt.pack=s.value;try{localStorage.o=JSON.stringify(opt)}catch(e){}sfx('move')}});
})();
