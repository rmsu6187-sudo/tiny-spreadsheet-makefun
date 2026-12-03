import*as f from'node:fs';
const[V,NA,RF,DV,NM,NQ,CI]='#VALUE!,#N/A,#REF!,#DIV/0!,#NUM!,#NAME?,#CIRC!'.split(',').map(s=>'\x01'+s);const M=Math,S=v=>typeof v=='string',N=v=>typeof v=='number',B=v=>typeof v=='boolean';const er=v=>S(v)&&v[0]=='\x01',fin=x=>isFinite(x)?x:NM;
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<[=>]?|>=|[-+*/^&=<>%(),]))/gy;const cof=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){const ts=[...src.matchAll(TR)];let i=0;const io=v=>ts[i]?.[5]==v;
const b=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=['b',ts[i++][5],a,nx()];return a;};
const p=()=>{const t=ts[i++];
if(t[1]||t[2])return['l',t[1]?+t[1]:t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[g,q]=t[3].replaceAll('$','').split(':').map(cof),d=q||g;return['g',[M.min(g[0],d[0]),M.min(g[1],d[1]),M.max(g[0],d[0]),M.max(g[1],d[1])],g==d];}
if(t[4]){const w=t[4].toUpperCase();
if(io('(')){const a=[];i++;while(!io(')')&&(a.push(c()),io(',')))i++;i++;return['f',w,a];}
return w=='TRUE'||w=='FALSE'?['l',w=='TRUE']:['w',w];}
const e=c();return i++,e;};
const u=()=>io('-')||io('+')?['u',ts[i++][5],u()]:p();
const c=b(b(b(b(b(()=>{let a=u();while(io('%'))i++,a=['p',a];return a;},'^'),'*/'),'+-'),'&'),'=<> < > <= >=');
return c();}
const tn=v=>{if(v==null)return 0;if(N(v)||er(v))return v;if(B(v))return v?1:0;const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);return m?(m[2]?+m[1]/100:+m[1]):V;};
const tt=v=>{if(S(v))return v;if(v==null)return'';if(B(v))return v?'TRUE':'FALSE';return v==0?'0':''+ +v.toPrecision(15);};const tb=v=>{if(B(v))return v;if(er(v))return v;if(v==null)return false;if(N(v))return v!=0;const u=v.toUpperCase();return u=='TRUE'||u=='FALSE'?u=='TRUE':V;};
const rk=v=>N(v)?0:S(v)?1:2;const df=o=>o==null||N(o)?0:S(o)?'':false;const od=(a,b)=>{if(a==null)a=df(b);if(b==null)b=df(a);const x=rk(a),y=rk(b);if(x!=y)return x<y?-1:1;if(S(a))a=a.toLowerCase(),b=b.toLowerCase();return a<b?-1:a>b?1:0;};
function sheet(cs){const at=[];
for(const[w,s]of cs){const[c,r]=cof(w),f=s[0]=='=';at[r*32+c]=f?{c,r,a:parse(s.slice(1))}:{c,r,a:null,v:s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s};}
const F=at.filter(x=>x?.a);
for(const x of F){const o=[],t=[x.a];while(t[0]){const n=t.pop();if(n[0]=='g'){const q=n[1];for(const y of F)if(y.c>=q[0]&&y.c<=q[2]&&y.r>=q[1]&&y.r<=q[3])o.push(y);}else t.push(...(n[0]=='f'?n[2]:n[0]=='p'?n.slice(1):n.slice(2)));}x.d=o;}
for(const x of F){const s=new Set(),t=[...x.d];while(t[0]){const y=t.pop();if(y==x){x.v=CI;break;}if(!s.has(y))s.add(y),t.push(...y.d);}}
const cv=(c,r)=>{const x=at[r*32+c];return!x?null:!x.a?x.v:x.v??(x.v=ev(x.a)??0);};
const ro=n=>n[0]=='g'?n[1]:null;const co=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(cv(c,r));return o;};
const nums=(a,c)=>{const o=[];let n=0;for(const g of a){const q=ro(g);if(q){for(const v of co(q)){if(er(v)){if(c)continue;return v;}if(N(v))c?n++:o.push(v);}}else if(c){const v=ev(g);if(N(v)||B(v)||S(v)&&!er(tn(v)))n++;}else{const v=tn(ev(g));if(er(v))return v;o.push(v);}}return c?n:o;};
const lk=(v,l,t)=>{if(v==null||er(v))return -1;let d=-1,k=0;for(const x of l){if(x!=null&&!er(x)&&rk(x)==rk(v)){const o=od(x,v);if(t==0&&o==0)return k;if(t!=0)if(t==1?o<=0:o>=0)d=k;else break;}k++;}return d;};
const wi=a=>(x=>er(x)?x:M.trunc(x))(tn(ev(a)));const lkq=(a,lo,hi)=>{if(a.length<lo||a.length>hi)return V;const v=ev(a[0]),q=ro(a[1]);return er(v)?v:v==null?NA:q?[v,q]:V;};
const side=(a,l)=>{if(!a.length||a.length>2)return V;const t=tt(ev(a[0]));if(er(t))return t;const n=a.length==2?wi(a[1]):1;if(er(n))return n;if(n<0)return V;return l?t.slice(0,n):n==0?'':t.slice(-n);};
const part=(a,k)=>{if(a.length!=1)return V;let n=tn(ev(a[0]));if(er(n))return n;n=M.floor(n);if(n<61||n>2958465)return NM;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k];};
const ag=(a,m)=>{const xs=nums(a);if(er(xs))return xs;if(!xs.length)return m==1?DV:0;if(m>1)return(m==2?M.min:M.max)(...xs);const s=xs.reduce((p,q)=>p+q);return fin(m==1?s/xs.length:s);};
const FN={__proto__:null,SUM:a=>ag(a),AVERAGE:a=>ag(a,1),MIN:a=>ag(a,2),MAX:a=>ag(a,3),COUNT:a=>nums(a,1),IF:a=>{if(a.length<2||a.length>3)return V;const c=tb(ev(a[0]));return er(c)?c:c?ev(a[1]):a.length==3?ev(a[2]):false;},VLOOKUP:a=>{const g=lkq(a,3,4);if(er(g))return g;const[v,q]=g;const c=wi(a[2]);if(er(c))return c;const ap=a.length==4?tb(ev(a[3])):true;if(er(ap))return ap;if(c<1||c>q[2]-q[0]+1)return c<1?V:RF;const k=lk(v,co([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?NA:cv(q[0]+c-1,q[1]+k);},INDEX:a=>{if(a.length<2||a.length>3)return V;const q=ro(a[0]);if(!q)return V;let c=1,r=wi(a[1]);if(a.length==3)c=wi(a[2]);if(er(r)||er(c))return er(r)?r:c;if(a.length<3&&q[1]==q[3]&&q[2]>q[0])c=r,r=1;if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return RF;return cv(q[0]+c-1,q[1]+r-1);},MATCH:a=>{const g=lkq(a,2,3);if(er(g))return g;const[v,q]=g;const t=a.length==3?wi(a[2]):1;if(er(t))return t;if(q[1]!=q[3]&&q[0]!=q[2])return NA;const k=lk(v,co(q),M.sign(t));return k<0?NA:k+1;},CONCAT:a=>{let s='';for(const g of a){const q=ro(g);for(const v of q?co(q):[ev(g)]){const t=tt(v);if(er(t))return t;s+=t;}}return s;},LEFT:a=>side(a,1),RIGHT:a=>side(a),LEN:a=>{if(a.length!=1)return V;const t=tt(ev(a[0]));return er(t)?t:t.length;},DATE:a=>{if(a.length!=3)return V;const p=a.map(wi);for(const x of p)if(er(x))return x;if(p[0]<1900||p[0]>9999)return NM;const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;return s<61||s>2958465?NM:s;},YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function binop(op,a,b){if(op=='&'){const s=tt(a),t=tt(b);return er(s)?s:er(t)?t:s+t;}if('=<>'.includes(op[0])){if(er(a))return a;if(er(b))return b;const o=od(a,b);return[o==0,o!=0,o<0,o>0,o<=0,o>=0]['=,<>,<,>,<=,>='.split(',').indexOf(op)];}const x=tn(a),y=tn(b);if(er(x))return x;if(er(y))return y;if(op=='^'){const p=x**y;return x==0?(y==0?NM:y<0?DV:0):p!=p?NM:fin(p);}return op=='/'&&y==0?DV:fin(op=='+'?x+y:op=='-'?x-y:op=='*'?x*y:x/y);}
function ev(n){const t=n[0];if(t=='l')return n[1];if(t=='g')return n[2]?cv(n[1][0],n[1][1]):V;if(t=='w')return NQ;if(t=='u'||t=='p'){if(t=='u'&&n[1]=='+')return ev(n[2]);const x=tn(ev(n[t=='u'?2:1]));return er(x)?x:t=='p'?x/100:x==0?0:-x;}if(t=='f')return FN[n[1]]?FN[n[1]](n[2]):NQ;return binop(n[1],ev(n[2]),ev(n[3]));}
return r=>cv(...cof(r));}const fmt=v=>er(v)?v.slice(1):B(v)?v?'TRUE':'FALSE':S(v)?JSON.stringify(v):v==null?'0':''+v;const E=process.env,I=E.MAKEFUN_INPUT_DIR??'/input',O=E.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of f.readdirSync(I)){const cs=f.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n').filter(l=>l).map(l=>l.split('\t')),vo=sheet(cs),o=[];for(const[w,s]of cs)if(s[0]=='=')o.push(w+'\t'+fmt(vo(w)));f.mkdirSync(O+'/'+id,{recursive:true});f.writeFileSync(O+'/'+id+'/values.txt',o.length?o.join('\n')+'\n':'');}
