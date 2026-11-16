(function(root){
'use strict';
const day=86400000;
const books=[
 {id:1,title:'Discrete Mathematics and Its Applications',author:'Kenneth H. Rosen',category:'Mathematics',shelf:'A1',color:'#b9c5b1',ink:'#213d32',symbol:'∑',tag:'A foundation for everything',copies:4,damaged:0,year:2019},
 {id:2,title:'Introduction to Algorithms',author:'Thomas H. Cormen et al.',category:'Computer Science',shelf:'B1',color:'#dac5a5',ink:'#493626',symbol:'{ }',tag:'Think. Solve. Repeat.',copies:3,damaged:0,year:2022},
 {id:3,title:'Artificial Intelligence: A Modern Approach',author:'Stuart Russell & Peter Norvig',category:'Artificial Intelligence',shelf:'C1',color:'#b7bdcf',ink:'#313752',symbol:'✳',tag:'Explore what comes next',copies:1,damaged:1,year:2021},
 {id:4,title:'The Design of Everyday Things',author:'Don Norman',category:'Design',shelf:'D1',color:'#d9afa0',ink:'#582e24',symbol:'◒',tag:'See the ordinary differently',copies:3,damaged:0,year:2013},
 {id:5,title:'Linear Algebra and Its Applications',author:'Gilbert Strang',category:'Mathematics',shelf:'A2',color:'#b0c6c7',ink:'#22494a',symbol:'λ',tag:'A new dimension of thinking',copies:2,damaged:0,year:2016},
 {id:6,title:'Clean Code',author:'Robert C. Martin',category:'Computer Science',shelf:'B2',color:'#9eb3a4',ink:'#1d3c31',symbol:'</>',tag:'Make every line count',copies:2,damaged:0,year:2008},
 {id:7,title:'Deep Learning',author:'Ian Goodfellow et al.',category:'Artificial Intelligence',shelf:'C2',color:'#c9b8ca',ink:'#4a354e',symbol:'◎',tag:'Layers of possibility',copies:2,damaged:0,year:2016},
 {id:8,title:'Thinking, Fast and Slow',author:'Daniel Kahneman',category:'Humanities',shelf:'D2',color:'#d6c593',ink:'#51451e',symbol:'↗',tag:'Understand your own mind',copies:2,damaged:0,year:2011},
 {id:9,title:'Graph Theory',author:'Reinhard Diestel',category:'Mathematics',shelf:'A1',color:'#a7bcc7',ink:'#243d50',symbol:'⋈',tag:'Everything is connected',copies:2,damaged:0,year:2017},
 {id:10,title:'Database System Concepts',author:'Abraham Silberschatz et al.',category:'Computer Science',shelf:'B1',color:'#cfb6a3',ink:'#503a2a',symbol:'≡',tag:'Bring order to information',copies:1,damaged:0,year:2019},
 {id:11,title:'Pattern Recognition and Machine Learning',author:'Christopher M. Bishop',category:'Artificial Intelligence',shelf:'C1',color:'#c0c9a4',ink:'#3a4523',symbol:'∇',tag:'Find meaning in the patterns',copies:2,damaged:0,year:2006},
 {id:12,title:'The Elements of Typographic Style',author:'Robert Bringhurst',category:'Design',shelf:'D1',color:'#d5b7ad',ink:'#4e332b',symbol:'Aa',tag:'Where words find their form',copies:2,damaged:0,year:2012}
];
function seed(){return {version:1,books:JSON.parse(JSON.stringify(books)),loans:[{id:'seed1',bookId:1,user:'student',due:Date.now()+3*day,renewed:false},{id:'seed2',bookId:6,user:'student',due:Date.now()+10*day,renewed:false}],reservations:[{id:'q1',bookId:10,user:'other',name:'Aarav',created:Date.now()-day}],favorites:[2,4],notices:[],active:true,interests:['Computer Science','Mathematics'],theme:'light',role:'student'};}
function available(s,id){const b=s.books.find(b=>b.id===id);return Math.max(0,b.copies-b.damaged-s.loans.filter(l=>l.bookId===id).length);}
function eligibility(s,id,user='student'){
 const b=s.books.find(b=>b.id===id), loans=s.loans.filter(l=>l.user===user), queue=s.reservations.filter(r=>r.bookId===id), a=available(s,id);
 if(!s.active)return {ok:false,reason:'Your membership is inactive. Please contact the librarian.'};
 if(loans.some(l=>l.bookId===id))return {ok:false,reason:'You already have this book on loan.'};
 if(loans.some(l=>l.due<Date.now()))return {ok:false,reason:'Return your overdue books before borrowing another.'};
 if(loans.length>=4)return {ok:false,reason:'You have reached the four-book borrowing limit.'};
 if(!a)return {ok:false,reason:b.damaged?'The remaining stock includes damaged copies with torn pages. Please wait for new stock or a repair, and join the reservation queue.':'All copies are on loan. Join the reservation queue.'};
 if(queue.length&&queue[0].user!==user)return {ok:false,reason:'This book is reserved for the first student in the queue.'};
 return {ok:true,reason:'Active membership · no overdue books · usable copy available · queue priority confirmed.'};
}
function borrow(s,id){const e=eligibility(s,id);if(!e.ok)return e;s.loans.push({id:'l'+Date.now(),bookId:id,user:'student',due:Date.now()+14*day,renewed:false});s.reservations=s.reservations.filter(r=>!(r.bookId===id&&r.user==='student'));return {ok:true,reason:'Book borrowed. Your return date is in 14 days.'};}
function reserve(s,id){if(s.reservations.some(r=>r.bookId===id&&r.user==='student'))return {ok:false,reason:'You are already in this queue.'};if(s.loans.some(l=>l.bookId===id&&l.user==='student'))return {ok:false,reason:'You already have this book.'};if(!s.active)return {ok:false,reason:'An active membership is required to reserve.'};s.reservations.push({id:'q'+Date.now(),bookId:id,user:'student',name:'You',created:Date.now()});return {ok:true,reason:'Reservation added. You will see an in-app notice when your copy is ready.'};}
function combinations(n,k){if(k<0||k>n)return 0;k=Math.min(k,n-k);let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return Math.round(r);}
function floorObstacles(){const blocked=new Set();for(const x of [3,7,12,16])for(const z of [3,9])for(let a=x;a<x+2;a++)for(let b=z;b<z+4;b++)blocked.add(a+','+b);for(let x=8;x<=12;x++)blocked.add(x+',14');for(const x of [1,19])for(const z of [4,8,12]){blocked.add(x+','+z);blocked.add(x+','+(z+1));}return blocked;}
function pathfind(start,end,blocked=new Set(),w=21,h=17){if(blocked.has(start.join(','))||blocked.has(end.join(',')))return [];const q=[start],prev=new Map([[start.join(','),null]]);for(let i=0;i<q.length;i++){const p=q[i];if(p[0]===end[0]&&p[1]===end[1]){const path=[];let c=p;while(c){path.unshift(c);c=prev.get(c.join(','));}return path;}for(const [dx,dy]of [[1,0],[0,1],[-1,0],[0,-1]]){const v=[p[0]+dx,p[1]+dy],k=v.join(',');if(v[0]<0||v[0]>=w||v[1]<0||v[1]>=h||blocked.has(k)||prev.has(k))continue;prev.set(k,p);q.push(v);}}return [];}
function optimize(rate,steps=30){let x=0,y=0;const history=[];for(let i=0;i<=steps;i++){history.push({i,x,y,loss:(x-6)**2+2*(y-4)**2});x-=rate*2*(x-6);y-=rate*4*(y-4);}return history;}
const api={books,seed,available,eligibility,borrow,reserve,combinations,pathfind,floorObstacles,optimize,day};root.Lib=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
