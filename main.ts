import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const{trunc:tr,floor:fl,min:mn,max:mx,pow:pw,sign:sg}=Math;
const th=s=>{throw s};
const D='\x01#DIV/0!',V='\x01#VALUE!',R='\x01#REF!',M='\x01#NAME?',A='\x01#N/A',U='\x01#NUM!',C='\x01#CIRC!';
const K=v=>typeof v=='string'&&v[0]=='\x01';
const at=s=>[s.charCodeAt(0)&31,+s.slice(1)];
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
let Q,G;
function P(src){const ts=[];let m,i=0;Q=[];TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push([...m]);
const op=v=>ts[i]?.[5]===v;
const bin=(n,o,f)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5])){const p=ts[i++][5];a=f(p,a,n());}return a;};
const rect=t=>{const[p,q=p]=t.replaceAll('$','').split(':').map(at),g=[mn(p[0],q[0]),mn(p[1],q[1]),mx(p[0],q[0]),mx(p[1],q[1])];Q.push(g);return[g,p===q];};
const bc=(p,a,b)=>`B('${p}',()=>${a},()=>${b})`;
const prim=()=>{const t=ts[i++];
if(t[1])return t[1];
if(t[2])return JSON.stringify(t[2].slice(1,-1).replaceAll('""','"'));
if(t[3]){const[g,s]=rect(t[3]);return s?`G(${g[0]},${g[1]})`:`th(V)`;}
if(t[4]){const w=t[4].toUpperCase();
if(!op('('))return w==='TRUE'?'true':w==='FALSE'?'false':`th(M)`;
const nm=w;
if(nm==='IF'){const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;if(a.length<2||a.length>3)return `th(V)`;return `H(${a[0]})?${a[1]}:${a.length===3?a[2]:'false'}`;}
const a=[];
for(i++;!op(')');op(',')&&i++){const u=ts[i];
if(u&&u[3]&&ts[i+1]&&(ts[i+1][5]===','||ts[i+1][5]===')')){i++;const[g,s]=rect(u[3]);if(RF(nm,a.length))a.push(g);else a.push(s?`()=>G(${g[0]},${g[1]})`:`()=>th(V)`);}
else a.push('()=>'+cmp());}
i++;
if(!KN.includes(' '+nm+' '))return `th(M)`;
const cc=CC[nm];
if(cc&&(a.length<cc[0]||a.length>cc[1]))return `th(V)`;
return nm+'('+a.map(x=>Array.isArray(x)?JSON.stringify(x):x).join(',')+')';}
const e=cmp();i++;return e;};
const un=()=>(op('-')?(i++,`N(${un()})`):op('+')?(i++,un()):prim());
const pct=()=>{let a=un();for(;op('%');i++)a=`T(${a})/100`;return a;};
const cmp=bin(bin(bin(bin(bin(pct,['^'],bc),['*','/'],bc),['+','-'],bc),['&'],(p,a,b)=>`S(${a})+S(${b})`),['=','<>','<','>','<=','>='],(p,a,b)=>`cm(${a},${b},'${p}')`);
return cmp();}
const EPOCH=Date.UTC(1899,11,30)/864e5;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const T=v=>typeof v=='number'?v:v==null?0:typeof v=='boolean'?v?1:0:(v=NT.exec(v))?+v[1]/(v[2]?100:1):th(V);
const S=v=>v==null?'':typeof v=='string'?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
const H=v=>typeof v=='boolean'?v:v==null?false:typeof v=='number'?v!==0:(v=v.toUpperCase())==='TRUE'?true:v==='FALSE'?false:th(V);
const F=v=>Number.isFinite(v)?v:th(U);
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const bl=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const cr=(x,y)=>{if(typeof x=='string')x=x.toLowerCase(),y=y.toLowerCase();return x<y?-1:x>y?1:0;};
const cm=(x,y,o)=>{if(x==null)x=bl(y);if(y==null)y=bl(x);const a=rk(x),b=rk(y),r=a!==b?a<b?-1:1:cr(x,y);return{'=':r===0,'<>':r!==0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0}[o];};
const N=v=>{v=T(v);return v===0?0:-v;};
const B=(o,f,g)=>{const x=T(f()),y=T(g());return o==='+'?F(x+y):o==='-'?F(x-y):o==='*'?F(x*y):o==='/'?y===0?th(D):F(x/y):x===0?y?y<0?th(D):0:th(U):F(pw(x,y));};
const E=(q,fn)=>{for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)fn(c,r);};
const Z=a=>{const o=[];for(const x of a){if(Array.isArray(x))E(x,(c,r)=>{const v=G(c,r);if(typeof v=='number')o.push(v);});else o.push(T(x()));}return o;};
const SUM=(...a)=>F(Z(a).reduce((x,y)=>x+y,0));
const AVERAGE=(...a)=>{const s=Z(a);return s.length?F(s.reduce((x,y)=>x+y,0)/s.length):th(D);};
const MIN=(...a)=>{let m=1/0;for(const x of Z(a))m=x<m?x:m;return m===1/0?0:m;};
const MAX=(...a)=>{let m=-1/0;for(const x of Z(a))m=x>m?x:m;return m===-1/0?0:m;};
const COUNT=(...a)=>{let n=0;for(const x of a){if(Array.isArray(x))E(x,(c,r)=>{try{n+=typeof G(c,r)==='number'?1:0;}catch{}});else try{const v=x();n+=typeof v!=='string'&&v!=null?1:typeof v=='string'?(T(v),1):0;}catch{}}return n;};
const L=(v,q,t)=>{let f2=-1,k=0;z:for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++,k++){let x;try{x=G(c,r);}catch{x=null;}if(x==null||typeof x!==typeof v)continue;const o=cr(x,v);if(!t){if(o===0)return k;}else{if(t*o<=0)f2=k;else break z;}}return f2;};
const VLOOKUP=(v,q,c,a)=>{v=v();if(v==null)th(A);if(!Array.isArray(q))th(V);const col=tr(T(c())),ap=a?H(a()):true;if(col<1)th(V);if(col>q[2]-q[0]+1)th(R);const k=L(v,[q[0],q[1],q[0],q[3]],ap?1:0);if(k<0)th(A);return G(q[0]+col-1,q[1]+k);};
const INDEX=(q,r,c)=>{if(!Array.isArray(q))th(V);let row=tr(T(r())),col=1;if(c)col=tr(T(c()));else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)th(V);if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)th(R);return G(q[0]+col-1,q[1]+row-1);};
const MATCH=(v,q,t)=>{v=v();if(v==null)th(A);if(!Array.isArray(q))th(V);let ty=1;if(t)ty=sg(tr(T(t())));if(q[1]!==q[3]&&q[0]!==q[2])th(A);const k=L(v,q,ty);return k<0?th(A):k+1;};
const CONCAT=(...a)=>{let s='';for(const x of a){if(Array.isArray(x))E(x,(c,r)=>{s+=S(G(c,r));});else s+=S(x());}return s;};
const LEFT=(t,n)=>{const s=S(t());const k=n?tr(T(n())):1;if(k<0)th(V);return s.slice(0,k);};
const RIGHT=(t,n)=>{const s=S(t());const k=n?tr(T(n())):1;if(k<0)th(V);return k?s.slice(-k):'';};
const LEN=t=>S(t()).length;
const DATE=(y,m,d)=>{const Y=tr(T(y())),Mo=tr(T(m())),Da=tr(T(d()));if(Y<1900||Y>9999)th(U);const t=Y*12+Mo-1,yy=fl(t/12);const s=Date.UTC(yy,t-yy*12,1)/864e5+Da-1-EPOCH;if(s<61||s>2958465)th(U);return s;};
const p=(a,k)=>{const s=fl(T(a()));if(s<61||s>2958465)th(U);const d=new Date((s+EPOCH)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const YEAR=a=>p(a,0);
const MONTH=a=>p(a,1);
const DAY=a=>p(a,2);
const KN=' SUM AVERAGE MIN MAX COUNT VLOOKUP INDEX MATCH CONCAT LEFT RIGHT LEN DATE YEAR MONTH DAY ';
const CC={IF:[2,3],VLOOKUP:[3,4],INDEX:[2,3],MATCH:[2,3],LEFT:[1,2],RIGHT:[1,2],LEN:[1,1],DATE:[3,3],YEAR:[1,1],MONTH:[1,1],DAY:[1,1]};
const RF=(n,i)=>' SUM AVERAGE MIN MAX COUNT CONCAT '.includes(' '+n+' ')||(n==='VLOOKUP'&&i===1)||(n==='INDEX'&&i===0)||(n==='MATCH'&&i===1);
function W(text){
const cells=new Map(),order=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=at(ref),x={};if(s[0]==='='){x.ast=P(s.slice(1));x.refs=Q;order.push(ref);}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;cells.set(r*32+c,x);}
const nb=k=>{const x=cells.get(k),s=new Set();for(const q of x.refs)E(q,(cc,rr)=>{if(cells.get(rr*32+cc)?.ast)s.add(rr*32+cc);});return s;};
const cyc=new Set();
for(const ref of order){const[c,r]=at(ref),k=r*32+c;let s=new Set,st=[...nb(k)];while(st.length){let j=st.pop();if(j===k){cyc.add(k);break;}if(!s.has(j)){s.add(j);st.push(...nb(j));}}}
G=(c,r)=>{const k=r*32+c,x=cells.get(k);if(!x||!x.ast)return x?x.v:null;if(cyc.has(k))th(C);if('v' in x)return K(x.v)?th(x.v):x.v;try{return x.v=x.fn()??0;}catch(e){x.v=e;throw e;}};
for(const ref of order){const[c,r]=at(ref),x=cells.get(r*32+c);x.fn=eval('(function(){return '+x.ast+'})');}
const fmt=v=>K(v)?v.slice(1):typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):''+(v||0);
return order.map(ref=>{const[c,r]=at(ref);let v;try{v=G(c,r);}catch(err){v=err;}return`${ref}\t${fmt(v)}\n`;}).join('');}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',W(readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
