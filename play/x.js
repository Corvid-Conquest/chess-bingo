var sets={Symbols:'♞',Letters:'N',Classic:'cburnett',Merida:'merida',Chessnut:'chessnut'};
function img(p){return '<img src="p/'+sets[opt.pc]+'/'+(side(p)?'b':'w')+p.toUpperCase()+'.svg">'}
function isImg(){return sets[opt.pc].length>1}
if(!sets[opt.pc])opt.pc='Classic';
(function(){var t=$('th'),h=document.createElement('h3'),box=document.createElement('div');h.textContent='Pieces';box.className='tiles';
 Object.keys(sets).forEach(function(k){var x=document.createElement('button');x.innerHTML='<b>'+(sets[k].length>1?'<img height="40" src="p/'+sets[k]+'/wN.svg">':sets[k])+'</b>'+k;x.className=k==opt.pc?'sel':'';
  x.onclick=function(){opt.pc=k;try{localStorage.o=JSON.stringify(opt)}catch(e){}[].forEach.call(box.children,function(c){c.className=c==x?'sel':''});sfx('tap');draw()};box.appendChild(x)});
 t.insertBefore(box,t.lastElementChild);t.insertBefore(h,box)})();

var sf,cache={},chain=Promise.resolve(),gen=0,coaching=false,tipmv=null,seen='';
function fen(){var r=[],i,j,e,row;for(i=0;i<8;i++){row='';e=0;for(j=0;j<8;j++){var p=B[i*8+j];if(p=='.')e++;else{row+=(e||'')+p;e=0}}r.push(row+(e||''))}
 var c=(rights[63]&&B[60]=='K'&&B[63]=='R'?'K':'')+(rights[56]&&B[60]=='K'&&B[56]=='R'?'Q':'')+(rights[7]&&B[4]=='k'&&B[7]=='r'?'k':'')+(rights[0]&&B[4]=='k'&&B[0]=='r'?'q':'');
 return r.join('/')+' '+(T?'b':'w')+' '+(c||'-')+' '+(ep<0?'-':N(ep))+' 0 1'}
var ms=900,reviewing=false,badge=null,onReview=function(){};
function search(f){return new Promise(function(res,rej){
 if(!sf){sf=new Worker('sf/stockfish-17.1-lite-single-03e3232.js');sf.postMessage('setoption name MultiPV value 2')}
 var out={cp:0,mate:null,pv:[],d:0,alt:null},w=f.split(' ')[1]=='w'?1:-1;sf.onerror=rej;
 sf.onmessage=function(e){var l=''+e.data,m=l.match(/ depth (\d+) .*?score (cp|mate) (-?\d+) (?!.*bound).* pv (.+)/);
  if(!m&&/score mate 0/.test(l)){out.mate=0;out.cp=-10000*w}
  if(m){var mt=m[2]=='mate',cp=mt?(w*m[3]>0?10000:-10000):w*m[3];
   if(/multipv 2 /.test(l))out.alt=cp;else{out.d=+m[1];out.pv=m[4].split(' ');out.cp=cp;out.mate=mt?w*m[3]:null}}
  if(l.indexOf('bestmove')==0)res(out)};
 sf.postMessage('position fen '+f);sf.postMessage('go movetime '+ms)})}
function evaluate(f,g){if(cache[f])return Promise.resolve(cache[f]);
 var p=chain.then(function(){return g==gen?search(f).then(function(r){return cache[f]=r}):null});chain=p.catch(function(){});return p}
function sq(u){var f=function(a){return 'abcdefgh'.indexOf(a[0])+8*(8-a[1])};return [f(u.slice(0,2)),f(u.slice(2,4)),u[4]]}
function snap(){return [B,T,ep,Object.assign({},rights),[Object.assign({},hits[0]),Object.assign({},hits[1])],last,pop]}
function back(k){B=k[0];T=k[1];ep=k[2];rights=k[3];hits=k[4];last=k[5];pop=k[6]}
function lineText(pv){var k=snap(),o=pv.slice(0,4).map(function(u){var m=sq(u);return step(m[0],m[1],m[2])});back(k);return o}
var names={p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'};
function loose(c){var o=[];B.forEach(function(p,i){if(side(p)!=c||p.toLowerCase()=='k'||!attacked(B,i,1-c))return;
 var x=B.slice();x[i]=c?'P':'p';if(!attacked(x,i,c))o.push(names[p.toLowerCase()]+' on '+N(i))});return o}
function advice(n){var me=T,a=loose(me),b=loose(1-me),t=[];
 if(attacked(B,B.indexOf(me?'k':'K'),1-me))return 'You are in check: move the king, block, or capture the attacker.';
 if(a.length)t.push('Your '+a[0]+' is attacked and undefended. Protect or move it.');
 if(b.length)t.push('The enemy '+b[0]+' is loose. Can you take it safely?');
 if(B.filter(function(p){return 'qrbnQRBN'.indexOf(p)>=0}).length<=4)t.push('Endgame: bring your king forward and push passed pawns.');
 else if(n<20){var home=me?[1,2,5,6]:[57,58,61,62];if(home.filter(function(i){return (me?'nb':'NB').indexOf(B[i])>=0}).length>1)t.push('Opening: develop knights and bishops and fight for the center.');
  else if(B[me?4:60]==(me?'k':'K'))t.push('Castle soon to keep your king safe.')}
 return t.slice(0,2).join(' ')||'Improve your least active piece and check every capture and threat.'}
function win(cp){return 100/(1+Math.exp(-.00368208*cp))}
var V={p:1,n:3,b:3,r:5,q:9,k:99};
function replay(mv){var k=snap(),prev=-1;
 B=('rnbqkbnr'+'p'.repeat(8)+'.'.repeat(32)+'P'.repeat(8)+'RNBQKBNR').split('');T=0;ep=-1;rights={0:1,7:1,56:1,63:1};hits=[{},{}];
 var o=mv.map(function(x){var z=x[1],c=T,p=B[x[0]].toLowerCase(),took=B[z]=='.'?0:V[B[z].toLowerCase()],r={f:fen(),n:0,rec:took>0&&z==prev};
  B.forEach(function(q,i){if(side(q)==c)r.n+=legal(i).length});step(x[0],z,x[2]);prev=z;
  var cheap=100;B.forEach(function(q,i){if(side(q)==T&&pseudo(B,i,true).indexOf(z)>=0)cheap=Math.min(cheap,V[q.toLowerCase()])});
  var y=B.slice();y[z]=c?'P':'p';
  r.sac=p!='p'&&p!='k'&&cheap<100&&V[p]-took>=2&&(!attacked(y,z,c)||cheap<V[p]);r.g=fen();return r});
 back(k);return o}
function label(a,b,r,x,c){
 var my=function(cp){return c?100-win(cp):win(cp)},wa=my(a.cp),wb=my(b.cp),d=Math.max(0,wa-wb),best=a.pv[0]&&a.pv[0].slice(0,4)==N(x[0])+N(x[1]);
 var l=r.n==1?['Forced','□','#aaa']:d<2&&r.sac&&wb>=45&&wa<97?['Brilliant','!!','#1bc7b1']:best&&a.alt!==null&&!r.rec&&wa-my(a.alt)>=10?['Great','!','#5aa8ff']:best?['Best','★','#7fd34e']:d<2?['Excellent','👍','#8fc95a']:d<5?['Good','✓','#a8c090']:wa>=70&&wb>=40&&wb<=55?['Miss','✖','#ff7b9c']:d<10?['Inaccuracy','?!','#f4d03f']:d<20?['Mistake','?','#f39c34']:['Blunder','??','#ff4d4d'];
 l.acc=best?100:Math.max(0,Math.min(100,103.17*Math.exp(-.04354*d)-3.17));return l}
function coach(){
 var box=$('coach');if(reviewing||!coaching||(net&&!ana))return;
 var f=fen(),mv=ana?line.slice(0,at_):(cur?cur.mv:[]),key=f+mv.length;if(key==seen){mark();return}seen=key;var g=++gen;tipmv=badge=null;
 var r=replay(mv).pop();box.textContent='Thinking…';
 (r?evaluate(r.f,g):Promise.resolve(null)).then(function(a){return evaluate(f,g).then(function(b){
  if(g!=gen||!b)return;
  var score=b.mate!==null?(b.mate?'Forced win in '+Math.abs(b.mate)+' for '+(b.mate>0?'White':'Black'):'Game over'):(b.cp>0?'+':'')+(b.cp/100).toFixed(1);
  var h='<span class="ev">'+score+'</span><small>'+(bingoOn?'Bingo engine':'Stockfish')+' · depth '+b.d+'</small><div class="bar"><i style="width:'+win(b.cp)+'%"></i></div>';
  if(a&&r){var x=mv[mv.length-1],l=label(a,b,r,x,1-T);badge={z:x[1],l:l};
   h+='<div class="vd" style="color:'+l[2]+'">'+l[1]+' '+x[3]+': '+l[0]+'</div>';
   if(l.acc<80&&a.pv[0])h+='<div>Better was '+a.pv[0].slice(0,2)+' → '+a.pv[0].slice(2,4)+'</div>'}
  if(b.pv.length){tipmv=sq(b.pv[0]);h+='<div class="bm">⭐ Best now: <b>'+lineText(b.pv).join(' ')+'</b></div><div class="tp">💡 '+advice(mv.length)+'</div>'}
  box.innerHTML=h;mark()})}).catch(function(){seen='';box.textContent='The engine could not start on this phone.'})}
function mark(){if(!coaching)return;if(tipmv)[tipmv[0],tipmv[1]].forEach(function(i){bd.children[i].classList.add('tip')});
 if(badge){var q=bd.children[badge.z];if(!q.querySelector('em')){var e=document.createElement('em');e.textContent=badge.l[1];e.style.background=badge.l[2];q.appendChild(e)}}}
function review(){
 var box=$('coach'),mv=full||[];if(!mv.length){box.textContent='Nothing to review yet. Open a saved game.';return}
 reviewing=true;ms=350;var g=++gen,P=replay(mv),fs=P.map(function(r){return r.f}).concat(P[P.length-1].g),E=[];
 fs.reduce(function(q,f,i){return q.then(function(){if(g!=gen)return;box.textContent='Reviewing position '+(i+1)+' of '+fs.length+'…';return evaluate(f,g).then(function(e){E[i]=e})})},Promise.resolve()).then(function(){
  if(g!=gen)return;ms=900;var tot=[{},{}],acc=[[],[]],list='';
  P.forEach(function(r,i){var c=i%2,l=label(E[i],E[i+1],r,mv[i],c);tot[c][l[0]]=(tot[c][l[0]]||0)+1;acc[c].push(l.acc);
   list+='<span style="color:'+l[2]+'">'+(c?'':(i/2+1)+'. ')+mv[i][3]+' '+l[1]+'</span> '});
  onReview({e:E,mv:mv,l:P.map(function(r,i){return label(E[i],E[i+1],r,mv[i],i%2)})});box.innerHTML=[0,1].map(function(c){var n=acc[c].length;return '<div><b>'+(c?'Black':'White')+(n?' '+Math.round(acc[c].reduce(function(a,b){return a+b})/n)+'% accuracy':'')+'</b>: '+Object.keys(tot[c]).map(function(k){return tot[c][k]+' '+k}).join(', ')+'</div>'}).join('')+list})}
$('cb').onclick=function(){coaching=!coaching;seen='';$('coach').className=coaching?'on':'';document.body.classList.toggle('coaching',coaching);draw()};

var net=null,mq=null,me=Math.random().toString(36).slice(2,10);
function pub(o){o.from=me;if(mq)mq.publish('chessbingo/v1/'+net.code,JSON.stringify(o),{qos:1})}
function send(){if(net&&net.peer)pub({t:'s',mv:cur.mv,clk:clk[net.me],why:over})}
function leave(){if(!net)return;pub({t:'bye'});mq.end();mq=null;net=null;flip=false;document.body.classList.remove('net')}
function status(t){$('ns').textContent=t;if(net&&$('m').style.display=='none')$('s').textContent=t}
function newCur(){var d=new Date();cur={id:d.getTime(),date:d.toISOString().slice(0,10).replace(/-/g,'.'),mv:[],bingo:bingoOn}}
function connect(code,host){
 leave();ana=false;net={code:code,me:host?0:1,peer:null};
 mq=mqtt.connect('wss://broker.emqx.io:8084/mqtt',{clientId:'cb'+me,clean:false});
 mq.on('connect',function(){mq.subscribe('chessbingo/v1/'+code,{qos:1},function(){if(net.peer){pub({t:'sync'});send()}else{if(!host)pub({t:'join'});status(host?'Code '+code+': waiting for your friend':'Looking for '+code+'…')}})});
 mq.on('offline',function(){status('Connection lost, retrying…')});
 mq.on('message',function(_,raw){var m;try{m=JSON.parse(raw)}catch(e){return}if(!net||m.from==me)return;
  if(m.t=='join'&&host&&(!net.peer||net.peer==m.from)){var first=!net.peer;net.peer=m.from;pub({t:'start',to:m.from,tc:tcv,bg:$('bg').value,cards:cards,rq:rq});if(first){hide();draw();sfx('start')}else send()}
  else if(m.t=='start'&&!host&&m.to==me&&!net.peer){net.peer=m.from;$('tc').value=m.tc;$('bg').value=m.bg;flip=true;reset();cards=m.cards;rq=m.rq||null;newCur();document.body.classList.add('net');hide();draw();sfx('start')}
  else if(m.from!=net.peer)return;
  else if(m.t=='sync')send();
  else if(m.t=='bye')status('Your friend left the game.');
  else if(m.t=='s'){for(var k=cur.mv.length;k<m.mv.length&&!over;k++){tick=Date.now();var x=m.mv[k];anim=[x[0],x[1]];move(x[0],x[1],x[2])}
   clk[1-net.me]=m.clk;if(m.why&&!over){over=m.why;sfx('end')}sel=-1;draw()}})}
$('host').onclick=function(){var c=Math.random().toString(36).slice(2,8).toUpperCase();connect(c,true);reset();newCur();document.body.classList.add('net');page('net');$('code').value=c;status('Send your friend the code '+c)};
$('join').onclick=function(){var c=$('code').value.trim().toUpperCase();if(c.length==6)connect(c,false);else status('Enter the 6-letter code.')};

var baseDraw=draw;draw=function(){
 $('b').classList.toggle('flip',flip);document.body.classList.toggle('letters',opt.pc=='Letters');baseDraw();
 B.forEach(function(p,i){if(p=='.')return;var x=bd.children[i].querySelector('span');if(isImg())x.innerHTML=img(p);else if(opt.pc=='Letters')x.textContent=p.toUpperCase()});
 if(flip){var c=$('c'),c1=$('c1'),h=c.innerHTML;c.innerHTML=c1.innerHTML;c1.innerHTML=h}
 if(net&&!net.peer)$('s').textContent='Waiting for your friend. Code '+net.code;
 else if(net&&!over)$('s').textContent+=T==net.me?' (you)':'';
 coach()};
var baseDown=bd.onpointerdown;bd.onpointerdown=function(e){if(net&&!ana&&(!net.peer||T!=net.me))return;baseDown(e)};
var baseGhost=bd.onpointermove;bd.onpointermove=function(e){baseGhost(e);if(drag&&drag.on&&isImg())gh.innerHTML=img(B[drag.i])};
var baseMove=move;move=function(a,z,pc){var who=T;baseMove(a,z,pc);if(net&&!ana&&who==net.me)send()};
var baseClock=clock;clock=function(){
 if(net&&!ana&&T!=net.me){if(tick&&!over&&tcv!='0,0'){var n=Date.now();clk[T]=Math.max(.01,clk[T]-(n-tick)/1000);tick=n}return}
 var was=over;baseClock();if(net&&over&&!was)send()};
var baseResign=rs.onclick,armedNet=0;rs.onclick=function(){if(!net)return baseResign();if(over||!net.peer)return;
 if(!armedNet){armedNet=1;rs.textContent='Tap again to resign';setTimeout(function(){armedNet=0;rs.textContent='Resign'},3000);return}
 armedNet=0;rs.textContent='Resign';over=(net.me?'Black resigned. White':'White resigned. Black')+' wins';send();draw()};
var baseMenu=menu;menu=function(){var t=tick;baseMenu();if(net){tick=t;if(!over&&net.peer)$('res').style.display=''}};
$('n').onclick=$('nav').children[4].onclick=function(){menu()};
var baseRes=$('res').onclick;$('res').onclick=function(){if(net)hide();else baseRes()};
var baseStart=$('start').onclick;$('start').onclick=function(){leave();baseStart();seen='';draw()};
var baseJump=jump;jump=function(n){leave();baseJump(n)};
function analyse(m){ana=true;full=m;line=m.slice();coaching=false;$('cb').onclick();jump(line.length);hide();draw()}
$('free').onclick=function(){analyse([])};
var baseList=list;list=function(ex){baseList(ex);$('free').style.display=ex?'none':'';
 if(!ex)[].forEach.call($('ls').querySelectorAll('button'),function(b,i){b.onclick=function(){analyse(games[i].mv)}})};
theme(opt.theme);draw();

// bots
var bot=null,bw=null,botKey='',LV=[null,{n:'Easy',skill:0,go:'depth 1',rnd:.45},{n:'Medium',skill:3,go:'depth 5',rnd:.1},{n:'Hard',skill:12,go:'depth 10',rnd:0},{n:'GM',skill:20,go:'',rnd:0}];
[['op','Choose your opponent',['Friend','Easy bot','Medium bot','Hard bot','GM bot'],[['🧑‍🤝‍🧑','Pass the phone'],['🐣','Makes lots of mistakes'],['🦊','A fair fight'],['🐉','Strong and sharp'],['👑','Full strength, thinks longer']]],
 ['col','Your color vs a bot',['White','Black'],[['♔','You move first'],['♚','Bot moves first']]]].forEach(function(a){
 var s=document.createElement('select');s.id=a[0];a[2].forEach(function(t,i){s.add(new Option(t,i))});$('start').parentNode.insertBefore(s,$('start'));tiles(a[0],a[1],a[3])});
var hb=document.createElement('button');hb.className='wide blue';hb.innerHTML='<b>🤖</b>Play bots<small>Easy up to GM</small>';
var nb=document.querySelector('.menu [data-go=net]');nb.parentNode.insertBefore(hb,nb);
hb.onclick=function(){if(!+$('op').value)$('op').previousElementSibling.children[2].onclick();page('new')};
function noBot(){if(bot){bot=null;flip=false}document.body.classList.remove('solo')}
function think(){
 var L=LV[bot.lv],game=cur,n=cur.mv.length,b=bot,t0=Date.now(),all=[];
 B.forEach(function(p,i){if(side(p)==T)legal(i).forEach(function(z){all.push([i,z])})});
 function play(m){setTimeout(function(){
  if(bot!==b||cur!==game||cur.mv.length!=n||over||ana)return;
  if($('m').style.display!='none'){botKey='';return}
  if(!all.some(function(x){return x[0]==m[0]&&x[1]==m[1]}))m=all[Math.random()*all.length|0];
  anim=[m[0],m[1]];sel=-1;move(m[0],m[1],m[2]);draw()},Math.max(0,700-(Date.now()-t0)))}
 function any(){play(all[Math.random()*all.length|0])}
 if(Math.random()<L.rnd)return any();
 try{if(bw&&bw.busy){bw.terminate();bw=null}if(!bw)bw=new Worker('sf/stockfish-17.1-lite-single-03e3232.js');
  bw.onerror=any;bw.onmessage=function(e){var l=''+e.data;if(l.indexOf('bestmove')==0){bw.busy=0;play(sq(l.split(' ')[1]))}};
  bw.postMessage('stop');bw.postMessage('setoption name Skill Level value '+L.skill);bw.postMessage('position fen '+fen());bw.busy=1;bw.postMessage('go '+(L.go||'movetime '+(tcv=='0,0'?5000:Math.max(300,Math.min(5000,clk[T]*40|0)))))}catch(e){any()}
}
var soloDraw=draw;draw=function(){soloDraw();if(!bot||ana)return;
 $('t'+(flip?1:0)).firstChild.textContent=bot.me?'White (bot)':'White';$('t'+(flip?0:1)).firstChild.textContent=bot.me?'Black':'Black (bot)';
 if(over||T==bot.me)return;
 $('s').textContent=LV[bot.lv].n+' bot is thinking…';
 var k=cur.id+':'+cur.mv.length;if(k!=botKey){botKey=k;think()}};
var soloDown=bd.onpointerdown;bd.onpointerdown=function(e){if(bot&&!ana&&T!=bot.me)return;soloDown(e)};
var soloStart=$('start').onclick;$('start').onclick=function(){
 noBot();soloStart();var lv=+$('op').value;if(!lv)return;
 bot={lv:lv,me:+$('col').value};flip=bot.me==1;botKey='';cur.bot={n:LV[lv].n,me:bot.me};document.body.classList.add('solo');draw()};
var soloRes=$('res').onclick;$('res').onclick=function(){soloRes();if(bot)draw()};
var soloResign=rs.onclick,armedBot=0;rs.onclick=function(){if(!bot||ana)return soloResign();if(over)return;
 if(!armedBot){armedBot=1;rs.textContent='Tap again to resign';setTimeout(function(){armedBot=0;rs.textContent='Resign'},3000);return}
 armedBot=0;rs.textContent='Resign';over=(bot.me?'Black resigned. White':'White resigned. Black')+' wins';sel=-1;sfx('end');draw()};
var soloJump=jump;jump=function(n){noBot();soloJump(n)};
var soloConnect=connect;connect=function(c,h){noBot();soloConnect(c,h)};
var soloPgn=pgn;pgn=function(g){var s=soloPgn(g);if(!g.bot)return s;var c=g.bot.me?'White':'Black';return s.replace('['+c+' "'+c+'"]','['+c+' "'+g.bot.n+' bot"]')};
