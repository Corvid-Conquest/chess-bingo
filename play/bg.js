(function(){
var anaBingo=false,anaCards=null,anaRq=null,data=null,worker=null,wait={},nid=0;
function nm(q){return N(q)}
var fen0=fen;fen=function(){var f=fen0();if(!bingoOn)return f;
 return f+' bg '+JSON.stringify({b:B.join(''),t:T,c:(f.indexOf('K',f.indexOf(' '))>0?1:0)|(f.split(' ')[2].indexOf('Q')>=0?2:0)|(f.split(' ')[2].indexOf('k')>=0?4:0)|(f.split(' ')[2].indexOf('q')>=0?8:0),ep:ep,cards:cards,rq:rq,hits:[Object.keys(hits[0]).map(Number),Object.keys(hits[1]).map(Number)]})};
var search0=search;search=function(f,t){var i=f.indexOf(' bg ');if(i<0)return search0(f);
 return new Promise(function(res,rej){if(!worker){worker=new Worker('be.js');worker.onmessage=function(e){wait[e.data.id](e.data.r);delete wait[e.data.id]};worker.onerror=rej}
  var m=JSON.parse(f.slice(i+4));m.id=++nid;m.ms=t||Math.max(600,ms*1.6);wait[m.id]=res;worker.postMessage(m)})};
var think0=think;think=function(){if(!bingoOn)return think0();
 var L=LV[bot.lv],b=bot,game=cur,n=cur.mv.length;
 search(fen(),Math.min([0,40,250,900,4000][bot.lv],tcv=="0,0"?4000:Math.max(100,clk[T]*40))).then(function(r){setTimeout(function(){
  if(bot!==b||cur!==game||cur.mv.length!=n||over||ana)return;if($('m').style.display!='none'){botKey='';return}
  var all=[];B.forEach(function(p,i){if(side(p)==T)legal(i).forEach(function(z){all.push([i,z])})});
  var m=r.pv[0]&&Math.random()>=L.rnd?sq(r.pv[0]):all[Math.random()*all.length|0];if(!all.some(function(x){return x[0]==m[0]&&x[1]==m[1]}))m=all[0];anim=[m[0],m[1]];sel=-1;move(m[0],m[1],m[2]);draw()},600)})};
// lines of a card: cells still missing
function lines(c){var o=[],i,j,L=[[0,6,12,18,24],[4,8,12,16,20]];for(i=0;i<5;i++){var r=[],k=[];for(j=0;j<5;j++){r.push(5*i+j);k.push(5*j+i)}L.push(r,k)}
 return L.map(function(l){return l.map(function(x){return cards[c][x]}).filter(function(q){return q>=0&&!hits[c][q]})}).sort(function(a,b){return a.length-b.length})}
var advice0=advice;advice=function(n){var t=advice0(n);if(!bingoOn)return t;var me=lines(T)[0],them=lines(1-T)[0];
 var who=function(c){return function(q){return (rq?{P:'pawn',N:'knight',B:'bishop',R:'rook',Q:'queen'}[rq[c][cards[c].indexOf(q)]]+' to ':'')+nm(q)}};return '🎯 Your closest line needs '+me.map(who(T)).join(', ')+'.'+(them.length==1?' Danger: your opponent wins by reaching '+who(1-T)(them[0])+'. Guard that square.':'')+' '+t};
// cards in saved games and PGN
function withCards(){if(cur&&bingoOn){cur.cards=cards;cur.rq=rq}}
var newCur0=newCur;newCur=function(){newCur0();withCards()};
function card(k,r){return k.map(function(q,i){return q<0?'FREE':(r?r[i]:'')+nm(q)}).join(' ')}
var pgn0=pgn;pgn=function(g){var s=pgn0(g);return g.bingo&&g.cards?s.replace('\n\n','\n[WhiteCard "'+card(g.cards[0],g.rq&&g.rq[0])+'"]\n[BlackCard "'+card(g.cards[1],g.rq&&g.rq[1])+'"]\n\n'):s};
function coachOff(){coaching=false;$('coach').className='';document.body.classList.remove('coaching');anaBingo=false;data=null}
var start0=$('start').onclick;$('start').onclick=function(){coachOff();start0();withCards();save()};
['host','join'].forEach(function(id){var f=$(id).onclick;$(id).onclick=function(){coachOff();f()}});
// draw rules
var move0=move;move=function(a,z,pc){var quiet=B[z]=='.'&&B[a].toLowerCase()!='p';move0(a,z,pc);if(ana||over)return;
 cur.half=quiet?(cur.half||0)+1:0;if(!cur.seen){cur.seen={};cur.seen['rnbqkbnr'+'p'.repeat(8)+'.'.repeat(32)+'P'.repeat(8)+'RNBQKBNR'+0+'0,7,56,63'+-1]=1}var k=B.join('')+T+Object.keys(rights)+ep;cur.seen[k]=(cur.seen[k]||0)+1;
 var left=B.join('').replace(/[.k]/gi,'');
 over=cur.seen[k]>2?'Threefold repetition: draw':cur.half>=100?'Fifty-move rule: draw':!bingoOn&&(/^[nb]?$/i.test(left)||/^b+$/i.test(left)&&new Set(B.map(function(q,i){return /b/i.test(q)?(i%8+(i>>3))%2:-1}).filter(function(v){return v>=0})).size==1)?'Not enough material: draw':'';if(over)sfx('end')};
// analysis
function open(g,bingo){anaCards=g.cards||null;anaRq=g.rq||null;anaBingo=bingo&&!!anaCards;data=null;analyse(g.mv)}
function deal(){var k=$('bg').value;$('bg').value=1;reset();var c=cards;$('bg').value=k;return c}
var jump0=jump;jump=function(n){fixed=anaBingo?{cards:anaCards,rq:anaRq}:null;jump0(n);fixed=null;if(anaBingo){cards=anaCards;bingoOn=1;seen='';draw()}chips()};
function chips(){if(!ana)return;$('ml').innerHTML=line.map(function(x,i){var l=data&&data.mv[i]===x&&data.l[i];
  return '<span data-n="'+(i+1)+'"'+(i+1==at_?' class="on"':'')+(l?' style="color:'+l[2]+'"':'')+'>'+(i%2?'':(i/2+1)+'. ')+x[3]+(l?' '+l[1]:'')+'</span>'}).join('')||'Start position. Move pieces to explore.';
 var g=$('gr');if(!data){g.innerHTML='';return}var n=data.e.length-1||1;
 g.innerHTML='<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M0 40'+data.e.map(function(e,i){return 'L'+(i*100/n)+' '+(40-win(e.cp)*.4)}).join('')+'L100 40Z" fill="#fff"/><path d="M0 20H100" stroke="#888" stroke-width=".4"/><path d="M'+(Math.min(at_,n)*100/n)+' 0V40" stroke="#ffb000" stroke-width="1"/></svg>'}
$('ml').onclick=function(e){var n=e.target.dataset.n;if(n)jump(+n)};
var gr=document.createElement('div');gr.id='gr';$('ml').parentNode.insertBefore(gr,$('ml'));
gr.onclick=function(e){if(!data)return;var r=gr.getBoundingClientRect();jump(Math.round((e.clientX-r.left)/r.width*(data.e.length-1)))};
onReview=function(d){data=d;chips()};
var mode=document.createElement('button');mode.onclick=function(){if(!anaCards){anaCards=deal();anaRq=rq}anaBingo=!anaBingo;data=null;jump(at_);sfx('tap')};$('nav').appendChild(mode);
var draw0=draw;draw=function(){draw0();if(!ana)return;mode.textContent=anaBingo?'🎯 Bingo':'♟ Chess';chips();
 if(!anaBingo||!bingoOn)return;
 [0,1].forEach(function(c){if(lines(c)[0].length==0)$('s').textContent=(c?'Black':'White')+' has BINGO'});
 cards[T].forEach(function(q){if(q>=0&&!hits[T][q])bd.children[q].classList.add('bsq')});
 lines(T).forEach(function(l){if(l.length==1)bd.children[l[0]].classList.add('bwin')})};
mark=function(){var old=bd.querySelector('.ar');if(old)old.remove();if(!coaching)return;
 if(tipmv){var a=tipmv[0],z=tipmv[1],x=a%8+.5,y=(a>>3)+.5,X=z%8+.5,Y=(z>>3)+.5,g=Math.atan2(Y-y,X-x),p=function(d,s){return (X-d*Math.cos(g)+s*Math.sin(g))+' '+(Y-d*Math.sin(g)-s*Math.cos(g))};
  bd.insertAdjacentHTML('beforeend','<svg class="ar" viewBox="0 0 8 8"><path d="M'+x+' '+y+'L'+p(.35,0)+'" stroke="#1e90ff" stroke-width=".17" stroke-linecap="round"/><path d="M'+p(0,0)+'L'+p(.45,.27)+'L'+p(.45,-.27)+'Z" fill="#1e90ff"/></svg>')}
 if(badge){var q=bd.children[badge.z];if(!q.querySelector('em')){var e=document.createElement('em');e.textContent=badge.l[1];e.style.background=badge.l[2];q.appendChild(e)}}};
// lists, import
var free=document.createElement('button');free.id='freeb';free.textContent='🎯 New bingo analysis board';$('free').parentNode.insertBefore(free,$('free').nextSibling);
free.onclick=function(){open({mv:[],cards:deal(),rq:rq},true)};
$('free').textContent='♟ New chess analysis board';
var f0=$('free').onclick;$('free').onclick=function(){anaBingo=false;anaCards=null;data=null;f0()};
var imp=document.createElement('div');imp.innerHTML='<textarea id="pt" rows="3" placeholder="Paste a PGN here"></textarea><button>📋 Import and analyze</button><p id="pe"></p>';$('ls').parentNode.insertBefore(imp,$('ls'));
function parse(t){
 var cs=['White','Black'].map(function(c){var m=t.match(new RegExp('\\['+c+'Card "([^"]+)"'));return m&&m[1].trim().split(/\s+/).map(function(s){return s=='FREE'?-1:'abcdefgh'.indexOf(s.slice(-2)[0])+8*(8-s.slice(-1))})});
 var rs=['White','Black'].map(function(c){var m=t.match(new RegExp('\\['+c+'Card "([^"]+)"'));return m&&m[1].trim().split(/\s+/).map(function(s){return s.length==3?s[0]:''})});
 var words=t.replace(/\[[^\]]*\]|\{[^}]*\}|\([^)]*\)|\d+\.+|1-0|0-1|1\/2-1\/2|\*/g,' ').trim().split(/\s+/).filter(Boolean);
 reset();var mv=words.map(function(w){var want=w.replace(/[+#!?]/g,'').replace(/0/g,'O'),found=null;
  B.forEach(function(p,i){if(!found&&side(p)==T)legal(i).forEach(function(z){['q','r','b','n'].forEach(function(pc){if(!found&&san(i,z,pc)==want)found=[i,z,pc]})})});
  if(!found)throw w;return found.concat(step(found[0],found[1],found[2]))});
 if(!mv.length)throw 'no moves';
 var ok=cs[0]&&cs[1]&&cs[0].length==25&&cs[1].length==25,r=t.match(/\[Result "([^"]+)"/);
 return {id:Date.now(),date:'imported',mv:mv,res:r?r[1]:'*',why:'',bingo:ok?1:0,cards:ok?cs:undefined,rq:ok&&rs[0].join('')?rs:null}}
imp.querySelector('button').onclick=function(){var g;try{g=parse($('pt').value)}catch(e){$('pe').textContent='Could not read that PGN (stopped at: '+e+').';return}
 games.unshift(g);try{localStorage.g=JSON.stringify(games.slice(0,30))}catch(e){}$('pe').textContent='';open(g,!!g.bingo)};
var list0=list;list=function(ex){list0(ex);imp.style.display=free.style.display=ex?'none':'';
 [].forEach.call($('ls').querySelectorAll('.row'),function(row,i){var g=games[i];if(g.bingo)row.insertBefore(document.createTextNode('🎯 Chess Bingo'+(g.cards?'':' (cards not saved: chess analysis only)')+' · '),row.firstChild);
  if(!ex)row.querySelector('button').onclick=function(){open(g,!!g.bingo)}})};
var css=document.createElement('style');css.textContent=
'#b{position:relative}.ar{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4;opacity:.85}.q.tip{outline:0}'+
'.q.bsq{box-shadow:inset 0 0 0 2px #ffb000}.q.bwin{box-shadow:inset 0 0 0 4px #ff2fd0}'+
'body.ana,body.coaching{overflow-y:auto;justify-content:flex-start;gap:8px}body.ana>*,body.coaching>*{flex-shrink:0}body.coaching:not(.ana) .k{display:block}'+
'body.ana #b{width:min(94vw,calc(54*var(--vh)));order:1}body.ana #nav{order:2;gap:6px}body.ana #coach{order:3}body.ana #cb{order:4}body.ana #gr{order:5}body.ana #ml{order:6}body.ana #c1,body.ana #c{order:7}body.ana #c1 .k{transform:none}'+
'body.ana #nav button{height:44px;border-radius:22px;background:#ffffff1f;color:#fff;font-size:16px;padding:0 12px}'+
'body #coach{width:94vw;max-width:520px;max-height:none;background:#06150fe8;border:1px solid #ffffff2b;border-radius:16px;padding:12px;font-size:15px;line-height:1.45;box-shadow:0 6px 20px #0006}'+
'.ev{display:inline-block;background:#fff;color:#111;border-radius:10px;padding:1px 12px;font:900 26px sans-serif;margin-right:10px}#coach .bar{height:10px;margin:8px 0}'+
'.vd{border-left:5px solid;background:#ffffff14;border-radius:8px;padding:8px 10px;margin:6px 0;font-weight:bold}.bm{background:#1e90ff33;border-radius:8px;padding:8px 10px;margin:6px 0}.tp{opacity:.92}'+
'body.ana #ml{display:flex;flex-wrap:wrap;gap:5px;max-height:none;justify-content:center;font-size:14px}#ml span{background:#0006;border-radius:8px;padding:5px 8px;font-weight:bold}#ml span.on{background:#ffd23f;color:#111!important}'+
'#gr{width:94vw;max-width:520px;display:none}body.ana #gr:not(:empty){display:block}#gr svg{display:block;width:100%;height:64px;background:#333;border-radius:10px}'+
'#pt{width:90%;border-radius:10px;padding:8px;border:0}';
document.head.appendChild(css);
})();
