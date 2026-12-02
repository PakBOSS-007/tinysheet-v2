import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const{trunc:tr,floor:fl,min:mn,max:mx,pow:pw,sign:sg}=Math;
const K=v=>typeof v=='string'&&v[0]=='\x01';
const D='\x01#DIV/0!',V='\x01#VALUE!',R='\x01#REF!',M='\x01#NAME?',A='\x01#N/A',U='\x01#NUM!',C='\x01#CIRC!';
const at=s=>[s.charCodeAt(0)&31,+s.slice(1)];
const RX=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
let Q;
function parse(src){const ts=[];let m,i=0;Q=[];RX.lastIndex=0;
while(RX.lastIndex<src.length&&(m=RX.exec(src)))ts.push([...m]);
const op=v=>ts[i]?.[5]===v;
const bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]))a=['b',ts[i++][5],a,n()];return a;};
const prim=()=>{const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(at),g=[mn(p[0],q[0]),mn(p[1],q[1]),mx(p[0],q[0]),mx(p[1],q[1])];Q.push(g);return['g',g,p===q];}
if(t[4]){const w=t[4].toUpperCase(),a=[];
if(!op('('))return['l',{'TRUE':true,'FALSE':false}[w]??M];
for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a];}
const e=cmp();i++;return e;};
const un=()=>(op('-')||op('+')?['u',ts[i++][5],un()]:prim());
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();}
const EPOCH=Date.UTC(1899,11,30)/864e5;
const NT=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const T=v=>{if(typeof v=='number')return v;if(v==null)return 0;if(K(v))return v;if(typeof v=='boolean')return+v;const m=NT.exec(v);return m?+m[1]/(m[2]?100:1):V;};
const S=v=>typeof v=='string'?v:v==null?'':typeof v=='boolean'?(v?'TRUE':'FALSE'):String(Number(v.toPrecision(15)));
const H=v=>{if(typeof v=='boolean')return v;if(K(v))return v;if(v==null)return false;if(typeof v=='number')return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:V;};
const rk=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const bl=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const cr=(x,y)=>{if(typeof x=='string'){x=x.toLowerCase();y=y.toLowerCase();}return x<y?-1:x>y?1:0;};
const cp=(x,y,o)=>{if(x==null)x=bl(y);if(y==null)y=bl(x);const r=rk(x)!==rk(y)?rk(x)<rk(y)?-1:1:cr(x,y);return{'=':r===0,'<>':r!==0,'<':r<0,'>':r>0,'<=':r<=0,'>=':r>=0}[o];};
const lk=(v,a,t)=>{let f=-1;for(let k=0;k<a.length;k++){const x=a[k];if(x==null||K(x)||typeof x!==typeof v)continue;const o=cr(x,v);if(!t){if(o===0)return k;}else if(t*o<=0)f=k;else break;}return f;};
const vc=(a,l,h)=>a.length<l||a.length>h;
function sheet(cs){
const map=new Map(),fs=[];
for(const x of cs){const f=x.s[0]==='=';x.f=f;if(f){x.a=parse(x.s.slice(1));x.refs=Q;fs.push(x);}else x.v=x.s[0]==="'"?x.s.slice(1):x.s==='TRUE'?true:x.s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(x.s)?+x.s:x.s;map.set(x.r*32+x.c,x);}
const nb=f=>{const o=[];for(const q of f.refs)for(const g of fs)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])o.push(g);return o;};
const cyc=new Set();
for(const f of fs){const seen=new Set(),st=nb(f);while(st.length){const x=st.pop();if(x===f){cyc.add(f);break;}if(!seen.has(x)){seen.add(x);st.push(...nb(x));}}}
const get=(c,r)=>{const x=map.get(r*32+c);if(!x||!x.f)return x?x.v:null;if(cyc.has(x))return C;if(x.v===undefined)x.v=ev(x.a)??0;return x.v;};
const cs2=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o;};
const ns=a=>{const o=[];for(const n of a){if(n[0]==='g'){for(const v of cs2(n[1])){if(K(v))return v;if(typeof v=='number')o.push(v);}}else{const v=T(ev(n));if(K(v))return v;o.push(v);}}return o;};
const G=n=>n[0]==='g'?n[1]:V;
const wh=v=>K(v)?v:tr(v);
const fi=x=>Number.isFinite(x)?x:U;
function sd(a,l){if(vc(a,1,2))return V;const t=S(ev(a[0]));if(K(t))return t;const n=a.length===2?wh(T(ev(a[1]))):1;if(K(n))return n;if(n<0)return V;return l?t.slice(0,n):n===0?'':t.slice(-n);}
function pt(a,k){if(vc(a,1,1))return V;let n=T(ev(a[0]));if(K(n))return n;n=fl(n);if(n<61||n>2958465)return U;const d=new Date((n+EPOCH)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];}
const FN={
SUM:a=>{const s=ns(a);if(K(s))return s;let t=0;for(const x of s)t+=x;return fi(t);},
AVERAGE:a=>{const s=ns(a);if(K(s))return s;if(!s.length)return D;let t=0;for(const x of s)t+=x;return fi(t/s.length);},
MIN:a=>{const s=ns(a);if(K(s))return s;let m=s.length?s[0]:0;for(const x of s)if(x<m)m=x;return m;},
MAX:a=>{const s=ns(a);if(K(s))return s;let m=s.length?s[0]:0;for(const x of s)if(x>m)m=x;return m;},
COUNT:a=>{let n=0;for(const x of a){if(x[0]==='g'){for(const v of cs2(x[1]))if(typeof v=='number')n++;}else{const v=ev(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&!K(T(v))))n++;}}return n;},
IF:a=>{if(vc(a,2,3))return V;const c=H(ev(a[0]));if(K(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{if(vc(a,3,4))return V;const v=ev(a[0]);if(K(v))return v;if(v==null)return A;const q=G(a[1]);if(K(q))return q;const c=wh(T(ev(a[2])));if(K(c))return c;const x=a.length===4?H(ev(a[3])):true;if(K(x))return x;if(c<1)return V;if(c>q[2]-q[0]+1)return R;const k=lk(v,cs2([q[0],q[1],q[0],q[3]]),x?1:0);if(k<0)return A;return get(q[0]+c-1,q[1]+k);},
INDEX:a=>{if(vc(a,2,3))return V;const q=G(a[0]);if(K(q))return q;let r=wh(T(ev(a[1])));if(K(r))return r;let c;if(a.length===3){c=wh(T(ev(a[2])));if(K(c))return c;}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}else c=1;if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return R;return get(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{if(vc(a,2,3))return V;const v=ev(a[0]);if(K(v))return v;if(v==null)return A;const q=G(a[1]);if(K(q))return q;let t=1;if(a.length===3){t=wh(T(ev(a[2])));if(K(t))return t;t=sg(t);}if(q[1]!==q[3]&&q[0]!==q[2])return A;const k=lk(v,cs2(q),t);return k<0?A:k+1;},
CONCAT:a=>{let o='';for(const n of a){if(n[0]==='g')for(const v of cs2(n[1])){const t=S(v);if(K(t))return t;o+=t;}else{const t=S(ev(n));if(K(t))return t;o+=t;}}return o;},
LEFT:a=>sd(a,1),
RIGHT:a=>sd(a,0),
LEN:a=>{if(vc(a,1,1))return V;const t=S(ev(a[0]));return K(t)?t:t.length;},
DATE:a=>{if(vc(a,3,3))return V;const p=[];for(const n of a){const x=wh(T(ev(n)));if(K(x))return x;p.push(x);}const[y,m,d]=p;if(y<1900||y>9999)return U;const s=Date.UTC(y,m-1,d)/864e5-EPOCH;if(s<61||s>2958465)return U;return s;},
YEAR:a=>pt(a,0),
MONTH:a=>pt(a,1),
DAY:a=>pt(a,2),
};
function bn(op,a,b){
if(op==='&'){const s=S(a);if(K(s))return s;const t=S(b);return K(t)?t:s+t;}
if('=<>'.includes(op[0])){if(K(a))return a;if(K(b))return b;return cp(a,b,op);}
const x=T(a);if(K(x))return x;const y=T(b);if(K(y))return y;
if(op==='+')return fi(x+y);
if(op==='-')return fi(x-y);
if(op==='*')return fi(x*y);
if(op==='/')return y===0?D:fi(x/y);
if(x===0&&y===0)return U;
if(x===0&&y<0)return D;
const p=pw(x,y);return Number.isNaN(p)?U:fi(p);}
function ev(n){const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?get(n[1][0],n[1][1]):V;
if(k==='n')return M;
if(k==='u'){if(n[1]==='+')return ev(n[2]);const x=T(ev(n[2]));return K(x)?x:x===0?0:-x;}
if(k==='p'){const x=T(ev(n[1]));return K(x)?x:x/100;}
if(k==='f'){const f=FN[n[1]];return f===undefined?M:f(n[2]);}
return bn(n[1],ev(n[2]),ev(n[3]));}
const fmt=v=>K(v)?v.slice(1):typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):v==null?'0':String(v||0);
const ls=fs.map(f=>f.ref+'\t'+fmt(get(f.c,f.r)));return ls.length?ls.join('\n')+'\n':'';}
for(const id of readdirSync(I).sort()){mkdirSync(O+'/'+id,{recursive:true});const cs=[];for(const l of readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n')){if(!l)continue;const[ref,s]=l.split('\t'),[c,r]=at(ref);cs.push({ref,c,r,s});}writeFileSync(O+'/'+id+'/values.txt',sheet(cs));}
