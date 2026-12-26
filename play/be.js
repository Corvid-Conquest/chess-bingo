// Chess Bingo engine: iterative deepening alpha-beta with quiescence; bingo is a win
var req=null,killers=[],V=[0,100,320,330,500,900,0],W=1e5,B,ep,cast,hit,cell,need,kp,stop,nodes;
var KN=[],KG=[],OR=[],DG=[],LN=[],CM=Array(64).fill(15);CM[60]=12;CM[63]=14;CM[56]=13;CM[4]=3;CM[7]=11;CM[0]=7;
for(let s=0;s<64;s++){let ray=(d,m)=>{let o=[],r=(s>>3)+d[0],f=s%8+d[1];while(r>=0&&r<8&&f>=0&&f<8&&o.length<m){o.push(r*8+f);r+=d[0];f+=d[1]}return o},
 o=[[1,0],[-1,0],[0,1],[0,-1]],d=[[1,1],[1,-1],[-1,1],[-1,-1]];
 KN[s]=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]].flatMap(x=>ray(x,1));KG[s]=o.concat(d).flatMap(x=>ray(x,1));OR[s]=o.map(x=>ray(x,8));DG[s]=d.map(x=>ray(x,8))}
for(let i=0;i<5;i++){LN.push(31<<5*i);LN.push(0x108421<<i)}LN.push(0x1041041,0x111110);
var won=c=>LN.some(l=>(hit[c]&l)==l);
function att(t,s){let r=(t>>3)+s,f=t%8;
 if(r>=0&&r<8&&((f&&B[r*8+f-1]==s)||(f<7&&B[r*8+f+1]==s)))return true;
 for(let x of KN[t])if(B[x]==2*s)return true;
 for(let x of KG[t])if(B[x]==6*s)return true;
 for(let y of OR[t])for(let x of y){let p=B[x];if(p){if(p==4*s||p==5*s)return true;break}}
 for(let y of DG[t])for(let x of y){let p=B[x];if(p){if(p==3*s||p==5*s)return true;break}}
 return false}
function gen(s){let o=[],add=(f,t,pr,fl)=>o.push(f|t<<6|(pr||0)<<12|(fl||0)<<16);
 for(let i=0;i<64;i++){let p=B[i]*s;if(p<=0)continue;
  if(p==1){let d=-8*s,t=i+d,f=i%8,last=s>0?0:7,go=(t,fl)=>{if(t>>3==last){add(i,t,5);add(i,t,2)}else add(i,t,0,fl)};
   if(!B[t]){go(t);if(i>>3==(s>0?6:1)&&!B[t+d])add(i,t+d,0,3)}
   for(let x of [-1,1]){if(f+x<0||f+x>7)continue;let c=t+x;if(B[c]*s<0)go(c);else if(c==ep)add(i,c,0,1)}}
  else if(p==2||p==6){for(let t of (p==2?KN:KG)[i])if(B[t]*s<=0)add(i,t)}
  else for(let y of p==3?DG[i]:p==4?OR[i]:OR[i].concat(DG[i]))for(let t of y){if(B[t]*s>0)break;add(i,t);if(B[t])break}}
 let h=s>0?60:4,b=s>0?1:4;
 if(B[h]==6*s&&!att(h,-s)){if(cast&b&&B[h+3]==4*s&&!B[h+1]&&!B[h+2]&&!att(h+1,-s))add(h,h+2,0,2);
  if(cast&b*2&&B[h-4]==4*s&&!B[h-1]&&!B[h-2]&&!B[h-3]&&!att(h-1,-s))add(h,h-2,0,2)}
 return o}
function make(m,s){let f=m&63,t=m>>6&63,pr=m>>12&15,fl=m>>16,c=s>0?0:1,cs=fl==1?t+8*s:t,u=[m,B[cs],cs,ep,cast,hit[c],kp[c],B[f]];
 B[cs]=0;B[t]=pr?pr*s:B[f];B[f]=0;if(u[7]*s==6)kp[c]=t;
 let j=cell[c][t];if(j>=0&&(!req||req[c][j]==Math.abs(u[7])))hit[c]|=1<<j;
 if(fl==2){let a=t>f?f+3:f-4,z=(f+t)>>1;B[z]=B[a];B[a]=0;if(cell[c][z]>=0&&(!req||req[c][cell[c][z]]==4))hit[c]|=1<<cell[c][z]}
 ep=fl==3?(f+t)>>1:-1;cast&=CM[f]&CM[t];return u}
function unmake(u,s){let m=u[0],f=m&63,t=m>>6&63,c=s>0?0:1;B[f]=u[7];B[t]=0;B[u[2]]=u[1];
 if(m>>16==2){let a=t>f?f+3:f-4,z=(f+t)>>1;B[a]=B[z];B[z]=0}ep=u[3];cast=u[4];hit[c]=u[5];kp[c]=u[6]}
function score(s){let v=0,big=0;for(let p of B){let a=Math.abs(p);if(a>1&&a<6)big+=V[a]}
 for(let i=0;i<64;i++){let p=B[i];if(!p)continue;let g=p>0?1:-1,a=p*g,c=14-Math.abs(2*(i%8)-7)-Math.abs(2*(i>>3)-7),adv=g>0?6-(i>>3):(i>>3)-1;
  v+=g*(V[a]+(a==1?adv*adv*2+c*2:a==2?c*5:a==3?c*3:a==6?(big<2600?c*5:-c*4):c))}
 for(let c=0;c<2;c++){let g=c?-1:1;for(let l of LN){let x=hit[c]&l,n=0;while(x){x&=x-1;n++}v+=g*[0,3,12,35,110,0][n];
   if(n==4&&!req){let q=need[c][31-Math.clz32(l&~hit[c])];if(att(q,g))v+=g*70}}}
 return v*s}
function order(o,c,killer){let k=m=>{let t=m>>6&63,x=Math.abs(B[t]),j=cell[c][t];return (x?1e3+V[x]-V[Math.abs(B[m&63])]/10:0)+(j>=0&&!(hit[c]>>j&1)?50:0)};let v=o.map(m=>[m==killer?900:k(m),m]).sort((a,b)=>b[0]-a[0]);return v.map(x=>x[1])}
function search(s,d,a,b,ply){
 if(!(++nodes&1023)&&Date.now()>stop)throw 0;
 let c=s>0?0:1,q=d<=0,legal=0;
 if(q){let v=score(s);
  for(let m of gen(s)){let j=cell[c][m>>6&63];if(j<0||hit[c]>>j&1)continue;let u=make(m,s),w=won(c)&&!att(kp[c],-s);unmake(u,s);if(w)return W-ply}
  if(v>=b||ply>12)return v;if(v>a)a=v}
 if(!q&&d>2&&b<9e4&&!att(kp[c],-s)&&score(s)>=b){let e=ep;ep=-1;let v=-search(-s,d-3,-b,1-b,ply+1);ep=e;if(v>=b)return b}
 for(let m of order(gen(s),c,killers[ply])){if(q&&!B[m>>6&63])continue;let u=make(m,s);
  if(att(kp[c],-s)){unmake(u,s);continue}legal++;
  let v=won(c)?W-ply:-search(-s,d-1,-b,-a,ply+1);unmake(u,s);
  if(v>a){a=v;if(a>=b){if(!B[m>>6&63])killers[ply]=m;break}}}
 if(!q&&!legal)return att(kp[c],-s)?ply-W:0;
 return a}
function think(x){
 B=[...x.b].map(ch=>'.PNBRQK'.indexOf(ch.toUpperCase())*(ch==ch.toUpperCase()?1:-1));ep=x.ep;cast=x.c;nodes=0;
 need=x.cards;req=x.rq&&x.rq.map(k=>k.map(ch=>'.PNBRQK'.indexOf(ch)));cell=x.cards.map(k=>{let a=Array(64).fill(-1);k.forEach((q,i)=>{if(q>=0)a[q]=i});return a});
 hit=x.cards.map((k,c)=>k.reduce((m,q,i)=>q<0||x.hits[c].includes(q)?m|1<<i:m,0));kp=[B.indexOf(6),B.indexOf(-6)];
 let s=x.t?-1:1,c=x.t,out={cp:0,mate:null,pv:[],d:0,alt:null};
 let lose=()=>{out.mate=0;out.cp=-1e4*s;return out};
 if(won(1-c))return lose();
 let list=order(gen(s),c).filter(m=>{let u=make(m,s),ok=!att(kp[c],-s);unmake(u,s);return ok});
 if(!list.length)return att(kp[c],-s)?lose():out;
 let white=v=>Math.abs(v)>9e4?Math.sign(v)*s*1e4:v*s,name=q=>'abcdefgh'[q%8]+(8-(q>>3));
 stop=Infinity;let end=Date.now()+(x.ms||900),keep=[B.slice(),ep,cast,hit.slice(),kp.slice()];
 try{for(let d=1;d<30;d++){let best=-2*W,second=-2*W,bm=0;
   for(let m of list){let u=make(m,s),v=won(c)?W:-search(-s,d-1,-2*W,-second,1);unmake(u,s);
    if(v>best){second=best;best=v;bm=m}else if(v>second)second=v}
   list=[bm,...list.filter(m=>m!=bm)];let f=bm&63,t=bm>>6&63,pr=bm>>12&15;
   out={d:d,cp:white(best),alt:list.length>1?white(second):null,pv:[name(f)+name(t)+(pr==5?'q':pr==2?'n':'')],mate:Math.abs(best)>9e4?Math.sign(best)*s*Math.ceil((W-Math.abs(best)+1)/2):null};
   stop=end;if(Math.abs(best)>9e4||Date.now()>end-(x.ms||900)/2)break}}
 catch(e){if(e!==0)throw e;[B,ep,cast,hit,kp]=keep}
 return out}
self.onmessage=e=>self.postMessage({id:e.data.id,r:think(e.data)});
