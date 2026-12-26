(function(){
// online: choose time control and game right on the online screen
var net=$('net'),first=net.querySelector('[data-go=new]'),status=$('ns');
function add(id,from,title,info){var s=document.createElement('select');s.id=id;[].forEach.call($(from).options,function(o){s.add(new Option(o.text,o.value))});s.value=$(from).value;net.insertBefore(s,first);tiles(id,title,info)}
add('otc','tc','Time control',[['🚀','1 minute'],['⚡','+2 per move'],['🔥','5 minutes'],['⏱️','10 minutes'],['🧠','+10 per move'],['♾️','Untimed']]);
add('obg','bg','Game',[['♟️','Classic'],['🎯','Five in a row']]);
var mk=document.createElement('button');mk.textContent='🌐 Create game';net.insertBefore(mk,first);net.insertBefore(status,first);first.remove();
function pick(id,i){$(id).previousElementSibling.children[i].onclick()}
mk.onclick=function(){pick('tc',$('otc').selectedIndex);pick('bg',$('obg').selectedIndex);$('host').onclick()};
// a new game always uses the highlighted cards
var start0=$('start').onclick;$('start').onclick=function(){['tc','bg'].forEach(function(id){[].forEach.call($(id).previousElementSibling.children,function(c,i){if(c.className=='sel')$(id).selectedIndex=i})});start0()};
// name en passant so it does not look like a mistake
var move0=move;move=function(a,z,pc){var passing=B[a].toLowerCase()=='p'&&z==ep;move0(a,z,pc);if(!passing)return;
 var d=document.createElement('div');d.textContent='En passant! The pawn that just passed is captured.';d.style.cssText='position:fixed;left:10%;right:10%;top:45%;z-index:36;background:#000d;border:2px solid #ffd23f;border-radius:14px;padding:12px;text-align:center;pointer-events:none';document.body.appendChild(d);setTimeout(function(){d.remove()},2200)};
// Easter egg: tap the menu logo to change its piece
var old=document.querySelector('#home .logo'),logo=document.createElement('div'),n=0;logo.className='logo';logo.innerHTML='<i><img src="p/cburnett/wN.svg"></i>';old.parentNode.replaceChild(logo,old);
logo.onclick=function(){n=(n+1)%6;var im=logo.querySelector('img');im.src='p/cburnett/w'+'NBRQKP'[n]+'.svg';sfx('tap');if(im.animate)im.animate([{transform:'rotateY(-180deg) scale(.3)'},{transform:'rotateY(20deg) scale(1.3)',offset:.7},{transform:'none'}],{duration:420})};
var css=document.createElement('style');css.textContent='#home div.logo{width:calc(12*var(--vh));height:calc(12*var(--vh));line-height:0;margin:0 auto;transform:none;display:flex;align-items:center;justify-content:center;border-radius:24px;background:repeating-conic-gradient(#eeeed2 0 25%,#5d8a4c 0 50%) 0 0/33.4% 33.4%;box-shadow:0 0 30px #ffd23f55;animation:bob 3s ease-in-out infinite}#home .logo i{display:flex;align-items:center;justify-content:center;width:68%;height:68%;border-radius:50%;background:#14291f;border:3px solid #ffd23f}#home .logo img{width:90%;height:90%}';
document.head.appendChild(css);
})();
