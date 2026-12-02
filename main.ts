import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const[V,NA,RF,DV,NM,NQ,CI]=['#VALUE!','#N/A','#REF!','#DIV/0!','#NUM!','#NAME?','#CIRC!'].map(s=>'\x01'+s);
const er=v=>typeof v==='string'&&v.charCodeAt(0)===1;const fin=x=>Number.isFinite(x)?x:NM;

const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<[=>]?|>=|[-+*/^&=<>%(),]))/y;
const cof=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){const ts=[];let m;TR.lastIndex=0;
for(;(m=TR.exec(src));)ts.push(m);
let i=0;const io=v=>ts[i]?.[5]===v;

const bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a;};
const prim=()=>{const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q]=t[3].replaceAll('$','').split(':').map(cof),b=q||p;return['g',[Math.min(p[0],b[0]),Math.min(p[1],b[1]),Math.max(p[0],b[0]),Math.max(p[1],b[1])],p===b];}
if(t[4]){const w=t[4].toUpperCase();
if(io('(')){i++;const a=[];while(!io(')')){a.push(cmp());if(!io(','))break;i++;}i++;return['f',w,a];}
return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['w',w];}
const e=cmp();i++;return e;};
const un=()=>io('-')||io('+')?['u',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();while(io('%')){i++;a=['p',a];}return a;};const cmp=bin(bin(bin(bin(bin(pct,['^']),['*','/']),['+','-']),['&']),['=','<>','<','>','<=','>=']);
return cmp();}

const NR=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const tn=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(er(v))return v;if(typeof v==='boolean')return v?1:0;const m=NR.exec(v);return m?(m[2]?+m[1]/100:+m[1]):V;};
const tt=v=>{if(typeof v==='string')return v;if(v===null)return'';if(typeof v==='boolean')return v?'TRUE':'FALSE';return v===0?'0':''+Number(v.toPrecision(15));};

const tb=v=>{if(typeof v==='boolean')return v;if(er(v))return v;if(v===null)return false;if(typeof v==='number')return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:V;};
const rk=v=>typeof v==='number'?0:typeof v==='string'?1:2;const df=o=>o===null?0:typeof o==='number'?0:typeof o==='string'?'':false;

const od=(a,b)=>{if(a===null)a=df(b);
if(b===null)b=df(a);
const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;
const p=x===1?a.toLowerCase():a,q=x===1?b.toLowerCase():b;return p<q?-1:p>q?1:0;};

function sheet(cells){const at=new Map();
for(const cl of cells){const s=cl[1],f=s[0]==='=',cc=cof(cl[0]);at.set(cc[1]*32+cc[0],{c:cc[0],r:cc[1],f,ast:f?parse(s.slice(1)):null,v:f?undefined:s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s});}
const forms=[...at.values()].filter(x=>x.f);
for(const x of forms){const out=[],st=[x.ast];while(st.length){const n=st.pop();if(n[0]==='g'){const q=n[1];for(const y of forms)if(y.c>=q[0]&&y.c<=q[2]&&y.r>=q[1]&&y.r<=q[3])out.push(y);}else st.push(...(n[0]==='b'?[n[2],n[3]]:n[0]==='u'?[n[2]]:n[0]==='p'?[n[1]]:n[0]==='f'?n[2]:[]));}x.d=out;}
for(const x of forms){const seen=new Set(),st=[...x.d];while(st.length){const y=st.pop();if(y===x){x.z=1;break;}if(seen.has(y))continue;seen.add(y);for(const z of y.d)st.push(z);}}
const cv=(c,r)=>{const x=at.get(r*32+c);if(!x)return null;if(!x.f)return x.v;if(x.z)return CI;if(x.v===undefined)x.v=ev(x.ast)??0;return x.v;};
const ro=n=>n[0]==='g'?n[1]:null;const co=q=>{const out=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)out.push(cv(c,r));return out;};
const nums=(a,cnt)=>{const out=[];let n=0;for(const g of a){const q=ro(g);if(q){for(const v of co(q)){if(er(v)){if(cnt)continue;return v;}if(typeof v==='number')cnt?n++:out.push(v);}}else if(cnt){const v=ev(g),t=typeof v;if(t==='number'||t==='boolean'||(t==='string'&&!er(tn(v))))n++;}else{const v=tn(ev(g));if(er(v))return v;out.push(v);}}return cnt?n:out;};
const lk=(v,list,t)=>{if(v===null||er(v))return -1;let fd=-1,k=0;for(const x of list){if(x!==null&&!er(x)&&rk(x)===rk(v)){const o=od(x,v);if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)fd=k;else break;}k++;}return fd;};
const wi=a=>{const x=tn(ev(a));return er(x)?x:Math.trunc(x);};const lkq=(a,lo,hi)=>{if(a.length<lo||a.length>hi)return V;const v=ev(a[0]);if(er(v))return v;if(v===null)return NA;const q=ro(a[1]);return q?[v,q]:V;};
const side=(a,left)=>{if(!a.length||a.length>2)return V;const t=tt(ev(a[0]));if(er(t))return t;const n=a.length===2?wi(a[1]):1;if(er(n))return n;if(n<0)return V;return left?t.slice(0,n):n===0?'':t.slice(-n);};
const part=(a,k)=>{if(a.length!==1)return V;let n=tn(ev(a[0]));if(er(n))return n;n=Math.floor(n);if(n<61||n>2958465)return NM;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const ag=(a,mode)=>{const xs=nums(a);if(er(xs))return xs;if(!xs.length)return mode===1?DV:0;if(mode>1)return(mode===2?Math.min:Math.max)(...xs);const s=xs.reduce((p,q)=>p+q,0);return fin(mode===1?s/xs.length:s);};
const FN={__proto__:null,
SUM:a=>ag(a,0),AVERAGE:a=>ag(a,1),MIN:a=>ag(a,2),MAX:a=>ag(a,3),COUNT:a=>nums(a,1),
IF:a=>{if(a.length<2||a.length>3)return V;const c=tb(ev(a[0]));return er(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{const g=lkq(a,3,4);if(er(g))return g;const[v,q]=g;const col=wi(a[2]);if(er(col))return col;const ap=a.length===4?tb(ev(a[3])):true;if(er(ap))return ap;if(col<1)return V;if(col>q[2]-q[0]+1)return RF;const k=lk(v,co([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?NA:cv(q[0]+col-1,q[1]+k);},
INDEX:a=>{if(a.length<2||a.length>3)return V;const q=ro(a[0]);if(!q)return V;let col=1,row=wi(a[1]);if(a.length===3)col=wi(a[2]);if(er(row))return row;if(er(col))return col;if(a.length<3&&q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)return V;if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return RF;return cv(q[0]+col-1,q[1]+row-1);},
MATCH:a=>{const g=lkq(a,2,3);if(er(g))return g;const[v,q]=g;const t=a.length===3?wi(a[2]):1;if(er(t))return t;if(q[1]!==q[3]&&q[0]!==q[2])return NA;const k=lk(v,co(q),Math.sign(t));return k<0?NA:k+1;},
CONCAT:a=>{let s='';for(const g of a){const q=ro(g);for(const v of q?co(q):[ev(g)]){const t=tt(v);if(er(t))return t;s+=t;}}return s;},
LEFT:a=>side(a,true),RIGHT:a=>side(a,false),
LEN:a=>{if(a.length!==1)return V;const t=tt(ev(a[0]));return er(t)?t:t.length;},
DATE:a=>{if(a.length!==3)return V;const p=a.map(wi);for(const x of p)if(er(x))return x;if(p[0]<1900||p[0]>9999)return NM;const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s<61||s>2958465?NM:s;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function binop(op,a,b){if(op==='&'){const s=tt(a);if(er(s))return s;const t=tt(b);return er(t)?t:s+t;}
if(op==='='||op[0]==='<'||op[0]==='>'){if(er(a))return a;if(er(b))return b;const o=od(a,b);return[o===0,o!==0,o<0,o>0,o<=0,o>=0][['=','<>','<','>','<=','>='].indexOf(op)];}
const x=tn(a);if(er(x))return x;const y=tn(b);if(er(y))return y;
if(op==='/')return y===0?DV:fin(x/y);
if(op==='^'){const p=Math.pow(x,y);return x===0?(y===0?NM:y<0?DV:0):p!==p?NM:fin(p);}
return fin(op==='+'?x+y:op==='-'?x-y:x*y);}


function ev(n){const t=n[0];
if(t==='l')return n[1];
if(t==='g')return n[2]?cv(n[1][0],n[1][1]):V;
if(t==='w')return NQ;
if(t==='u'&&n[1]==='+')return ev(n[2]);
if(t==='u'||t==='p'){const x=tn(ev(t==='u'?n[2]:n[1]));return er(x)?x:t==='p'?x/100:x===0?0:-x;}
if(t==='f')return FN[n[1]]?FN[n[1]](n[2]):NQ;
return binop(n[1],ev(n[2]),ev(n[3]));}

return ref=>cv(ref.charCodeAt(0)-64,+ref.slice(1));}
const fmt=v=>er(v)?v.slice(1):typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):v===null?'0':''+v;
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of readdirSync(I)){const cells=[];
for(const line of readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n'))if(line)cells.push(line.split('\t'));
const valueOf=sheet(cells),out=[];
for(const cl of cells)if(cl[1][0]==='=')out.push(cl[0]+'\t'+fmt(valueOf(cl[0])));
mkdirSync(O+'/'+id,{recursive:true});writeFileSync(O+'/'+id+'/values.txt',out.length?out.join('\n')+'\n':'');}

