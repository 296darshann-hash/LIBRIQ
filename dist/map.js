(function(){
'use strict';
const shelves=[{id:'A1',x:3,z:3,label:'Mathematics'},{id:'A2',x:3,z:9,label:'Mathematics'},{id:'B1',x:7,z:3,label:'Computer Science'},{id:'B2',x:7,z:9,label:'Computer Science'},{id:'C1',x:12,z:3,label:'Artificial Intelligence'},{id:'C2',x:12,z:9,label:'Artificial Intelligence'},{id:'D1',x:16,z:3,label:'Design'},{id:'D2',x:16,z:9,label:'Humanities'}];
const blocked=Lib.floorObstacles(),destinations={entrance:[10,16],desk:[10,15],quiet:[1,7],study:[19,7],returns:[14,16]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t*t*(3-2*t);
const colors=['#b26448','#63897e','#c8ad6d','#7289ab','#927a9e','#a3ad7d','#e0cbaa'];
class LibraryMap{
 constructor(canvas,{mini=false,onSelect=()=>{},onStatus=()=>{}}={}){
  this.c=canvas;this.ctx=canvas.getContext('2d');this.mini=mini;this.onSelect=onSelect;this.onStatus=onStatus;this.angle=-.63;this.tilt=.75;this.zoom=1.05;
  this.selected=null;this.selectedBook=null;this.carryingBook=null;this.returningBook=null;this.bookVisual=null;this.person=[10,16];this.path=[];this.step=0;this.playing=false;this.busy=false;this.status='Choose a book to explore the library.';
  this.labels=[];this.drag=null;this.moved=false;this.disposed=false;this.events=[];this.raf=null;this.animation=null;this.walkPhase=0;this.facing=1;
  this.reducedMotion=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;this.resize=new ResizeObserver(()=>this.draw());this.resize.observe(canvas);if(!mini)this.bind();this.draw();
 }
 listen(t,f,o){this.c.addEventListener(t,f,o);this.events.push([t,f,o]);}
 notify(t){this.status=t;if(!this.disposed)this.onStatus(t);}
 bind(){
  this.listen('pointerdown',e=>{this.drag=[e.clientX,e.clientY];this.moved=false;this.c.setPointerCapture(e.pointerId);});
  this.listen('pointermove',e=>{if(!this.drag)return;const dx=e.clientX-this.drag[0],dy=e.clientY-this.drag[1];if(Math.abs(dx)+Math.abs(dy)>2)this.moved=true;this.angle+=dx*.008;this.tilt=clamp(this.tilt+dy*.004,.25,1.25);this.drag=[e.clientX,e.clientY];this.draw();});
  this.listen('pointerup',e=>{this.drag=null;if(this.moved||this.busy||this.carryingBook)return;const r=this.c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const hit=this.labels.find(p=>Math.abs(p.x-x)<26&&Math.abs(p.y-y)<22);if(hit)this.onSelect(hit.s.id);});
  this.listen('pointercancel',()=>{this.drag=null;});
  this.listen('wheel',e=>{e.preventDefault();this.zoom=clamp(this.zoom-e.deltaY*.001,.6,2.1);this.draw();},{passive:false});
  this.listen('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')this.angle-=.1;if(e.key==='ArrowRight')this.angle+=.1;if(e.key==='ArrowUp')this.tilt=clamp(this.tilt+.1,.25,1.25);if(e.key==='ArrowDown')this.tilt=clamp(this.tilt-.1,.25,1.25);if(e.key==='+')this.zoom=clamp(this.zoom+.1,.6,2.1);if(e.key==='-')this.zoom=clamp(this.zoom-.1,.6,2.1);this.draw();});
 }
 reset(){this.angle=-.63;this.tilt=.75;this.zoom=1.05;this.draw();}
 _stop(){if(this.raf!==null)cancelAnimationFrame(this.raf);this.raf=null;if(this.animation){const resolve=this.animation.resolve;this.animation=null;resolve(false);}this.playing=false;this.walkPhase=0;}
 _animate(duration,update,pausable=false){
  this._stop();if(this.disposed)return Promise.resolve(false);if(this.reducedMotion){update(1);this.draw();return Promise.resolve(true);}
  return new Promise(resolve=>{this.animation={duration,update,resolve,elapsed:0,last:null,pausable};this.playing=true;
   const frame=t=>{this.raf=null;const a=this.animation;if(!a||this.disposed)return;if(a.last!==null)a.elapsed+=Math.min(t-a.last,50);a.last=t;const progress=clamp(a.elapsed/a.duration,0,1);a.update(progress);this.draw();if(progress>=1){this.animation=null;this.playing=false;this.walkPhase=0;a.resolve(true);return;}this.raf=requestAnimationFrame(frame);};this._frame=frame;this.raf=requestAnimationFrame(frame);
  });
 }
 route(id,origin='entrance'){
  if(this.busy)return this.path;this._stop();this.selected=id;const s=shelves.find(s=>s.id===id),end=s?[s.x-1,s.z+1]:destinations[id];
  const start=this.carryingBook?this.person.map(Math.round):(destinations[origin]||destinations.entrance);this.path=end?Lib.pathfind(start,end,blocked):[];this.step=0;if(!this.carryingBook)this.person=[...start];if(this.selectedBook&&this.selectedBook.shelf!==id&&!this.carryingBook)this.selectedBook=null;this.draw();return this.path;
 }
 async _walk(path,pausable=false){
  if(!path.length)return false;this.path=path;this.step=0;const start=[...this.person],nodes=[start,...path.slice(start[0]===path[0][0]&&start[1]===path[0][1]?1:0)];
  if(nodes.length<2){this.person=[...path.at(-1)];this.draw();return true;}
  const done=await this._animate((nodes.length-1)*165,t=>{const progress=t*(nodes.length-1),i=Math.min(nodes.length-2,Math.floor(progress)),v=progress-i,a=nodes[i],b=nodes[i+1];this.person=[mix(a[0],b[0],v),mix(a[1],b[1],v)];this.step=Math.min(path.length-1,Math.floor(progress));this.walkPhase=progress*Math.PI*2;this.facing=b[0]<a[0]?-1:b[0]>a[0]?1:this.facing;},pausable);
  if(done){this.person=[...path.at(-1)];this.step=path.length-1;this.draw();}return done;
 }
 play(){
  if(this.busy||this.disposed||!this.path.length)return;
  if(this.animation?.pausable){this.playing=!this.playing;if(!this.playing){if(this.raf!==null)cancelAnimationFrame(this.raf);this.raf=null;this.notify('Walkthrough paused.');}else{this.animation.last=null;this.raf=requestAnimationFrame(this._frame);this.notify('Following the walking route.');}return;}
  if(this.step>=this.path.length-1){if(this.carryingBook){this.notify('You have arrived. Return the book when you finish.');return;}this.person=[...this.path[0]];this.step=0;}
  this.notify('Following the walking route.');this._walk(this.path,true).then(ok=>{if(ok&&!this.disposed)this.notify('Arrived. Select a book to pick it up.');});
 }
 selectBook(book){
  if(this.busy||this.disposed||this.carryingBook)return false;
  if(!book||!shelves.some(s=>s.id===book.shelf)){this.selectedBook=null;this.draw();return false;}
  this.selectedBook=book;this.selected=book.shelf;this.notify(`${book.title} is highlighted at shelf ${book.shelf}.`);this.draw();return true;
 }
 _slot(book){const s=shelves.find(s=>s.id===book.shelf);return{x:s.x-.18,y:1.25,z:s.z+.55+(Number(book.id)%4)*.51};}
 async pickupBook(book){
  if(this.busy||this.disposed||this.carryingBook||!book||!shelves.some(s=>s.id===book.shelf))return false;
  this._stop();this.selectBook(book);this.busy=true;const s=shelves.find(s=>s.id===book.shelf),path=Lib.pathfind(this.person.map(Math.round),[s.x-1,s.z+1],blocked);
  if(!path.length){this.busy=false;this.notify('No route to this book is available.');return false;}this.notify(`Walking to ${book.title}.`);
  if(!await this._walk(path)){this.busy=false;return false;}this.notify('Pulling the book forward from the shelf.');
  const slot=this._slot(book),hand={x:this.person[0]-.03,y:1.02,z:this.person[1]-.15};this.bookVisual={...slot,book};
  const ok=await this._animate(950,t=>{const pulled={x:slot.x-.75,y:slot.y,z:slot.z},a=t<.45?slot:pulled,b=t<.45?pulled:hand,v=t<.45?ease(t/.45):ease((t-.45)/.55);this.bookVisual={x:mix(a.x,b.x,v),y:mix(a.y,b.y,v)+Math.sin(t*Math.PI)*.12,z:mix(a.z,b.z,v),book};});
  this.bookVisual=null;this.busy=false;if(!ok)return false;this.carryingBook=book;this.notify(`Carrying ${book.title}. Use the return box when you finish.`);this.draw();return true;
 }
 async returnBook(){
  if(this.busy||this.disposed||!this.carryingBook)return false;this._stop();this.busy=true;const book=this.carryingBook;this.notify('Walking to the return box beside the entrance.');
  const path=Lib.pathfind(this.person.map(Math.round),destinations.returns,blocked);if(!path.length||!await this._walk(path)){this.busy=false;return false;}
  const hand={x:this.person[0]-.03,y:1.02,z:this.person[1]-.15},drop={x:14.55,y:.96,z:17.15},slot=this._slot(book);this.returningBook=book;this.carryingBook=null;this.bookVisual={...hand,book};this.notify('Dropping the book into the return box.');
  if(!await this._animate(550,t=>{const u=ease(t);this.bookVisual={x:mix(hand.x,drop.x,u),y:mix(hand.y,drop.y,u)+Math.sin(t*Math.PI)*.55,z:mix(hand.z,drop.z,u),book};})){this.busy=false;return false;}
  this.notify(`Returning the book automatically to shelf ${book.shelf}.`);const front={x:slot.x-.7,y:slot.y,z:slot.z};
  if(!await this._animate(1450,t=>{const u=ease(t);this.bookVisual={x:mix(drop.x,front.x,u),y:mix(drop.y,front.y,u)+Math.sin(t*Math.PI)*3.3,z:mix(drop.z,front.z,u),book};})){this.busy=false;return false;}
  const ok=await this._animate(600,t=>{const u=ease(t);this.bookVisual={x:mix(front.x,slot.x,u),y:slot.y,z:slot.z,book};});this.bookVisual=null;this.returningBook=null;this.selectedBook=null;this.busy=false;
  if(ok){this.notify('Book returned to its shelf. Choose your next read.');this.draw();}return ok;
 }
 destroy(){this.disposed=true;this._stop();this.resize.disconnect();this.events.forEach(([t,f,o])=>this.c.removeEventListener(t,f,o));}
 draw(){
  if(this.disposed)return;const c=this.c,ctx=this.ctx,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,2);if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const dark=document.documentElement.dataset.theme==='dark',sc=Math.min(w/34,h/27)*this.zoom,co=Math.cos(this.angle),si=Math.sin(this.angle),st=Math.sin(this.tilt),ct=Math.cos(this.tilt);
  const project=(x,y,z)=>{x-=10;z-=8.5;const rx=x*co-z*si,rz=x*si+z*co;return[w/2+rx*sc,h*.56+rz*st*sc-y*ct*sc,rz*ct+y*st];};
  const poly=(points,color,stroke)=>{ctx.beginPath();points.forEach((p,i)=>{const v=project(...p);i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]);});ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.5;ctx.stroke();}};
  // A wider cutaway room surrounds the unchanged, obstacle-aware walking grid.
  poly([[-3,-.04,-3],[24,-.04,-3],[24,-.04,19],[-3,-.04,19]],dark?'#5c5746':'#c5ab83');
  for(let z=-3;z<19;z+=.75)for(let x=-3;x<26;x+=3){const offset=(Math.round((z+3)/.75)%2)*1.5,x0=Math.max(-3,x-offset),x1=Math.min(24,x+3-offset);if(x1>x0)poly([[x0,0,z],[x1,0,z],[x1,0,z+.74],[x0,0,z+.74]],dark?(Math.round(x+z)%2?'#655f4f':'#6e6653'):(Math.round(x+z)%2?'#d8c29c':'#cfb58d'),'#7d65451e');}
  poly([[7.4,.02,13.2],[12.8,.02,13.2],[12.8,.02,18.5],[7.4,.02,18.5]],dark?'#3d6255':'#75917b');poly([[20,.02,1],[23.2,.02,1],[23.2,.02,11],[20,.02,11]],dark?'#6e6960':'#c8b7a0');
  if(!dark){poly([[0,.025,-1],[4,.025,-1],[9,.025,6],[4,.025,6]],'#fff5c342');poly([[10,.025,-1],[14,.025,-1],[19,.025,6],[14,.025,6]],'#fff5c331');}
  const shadow=(x,z,rx,rz,alpha=.15)=>{const pts=[];for(let i=0;i<24;i++){const a=i/24*Math.PI*2;pts.push([x+Math.cos(a)*rx,.035,z+Math.sin(a)*rz]);}poly(pts,`rgba(30,36,26,${alpha})`);};
  shelves.forEach(s=>poly([[s.x-.2,.04,s.z],[s.x+2.4,.04,s.z+.5],[s.x+2.4,.04,s.z+4.3],[s.x-.2,.04,s.z+3.8]],'#343a2d20'));
  if(this.path.length){ctx.beginPath();this.path.forEach((p,i)=>{const a=project(p[0],.07,p[1]);i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]);});ctx.strokeStyle=dark?'#e9ae6f':'#b96b3c';ctx.lineWidth=this.mini?2:3;ctx.lineJoin='round';ctx.lineCap='round';ctx.setLineDash([sc*.22,sc*.13]);ctx.stroke();ctx.setLineDash([]);}
  const faces=[];
  const box=(x,z,ww,dd,hh,cols,y=0)=>{if(typeof cols==='string')cols=[cols,cols,cols];const a=[x,y,z],b=[x+ww,y,z],d=[x,y,z+dd],e=[x+ww,y,z+dd],A=[x,y+hh,z],B=[x+ww,y+hh,z],D=[x,y+hh,z+dd],E=[x+ww,y+hh,z+dd];[[a,b,B,A,cols[0]],[b,e,E,B,cols[1]],[e,d,D,E,cols[0]],[d,a,A,D,cols[1]],[A,B,E,D,cols[2]]].forEach(f=>{const color=f.pop();faces.push({points:f,color,depth:f.reduce((n,p)=>n+project(...p)[2],0)/4});});};
  const wood=['#a17b52','#795a3c','#cfac77'],darkwood=['#71583d','#5d4933','#b28f63'],active=this.selectedBook,absent=this.carryingBook||this.returningBook;
  shelves.forEach((s,i)=>{
   // Thin end boards, a central spine and open bays replace the old solid blocks.
   box(s.x,s.z,1.6,.13,2.6,wood);box(s.x,s.z+3.37,1.6,.13,2.6,wood);box(s.x+.78,s.z,.09,3.5,2.6,darkwood);
   for(let level=0;level<4;level++)box(s.x-.05,s.z,1.72,3.5,.11,wood,.12+level*.8);
   for(let row=0;row<3;row++)for(let j=0;j<6;j++){const chosen=row===1&&active?.shelf===s.id&&j===Number(active.id)%4,missing=row===1&&absent?.shelf===s.id&&j===Number(absent.id)%4;if(missing||(chosen&&this.bookVisual))continue;const col=chosen?(active.color||'#d5a657'):colors[(j+row+i)%colors.length],pull=chosen?.38:0,zz=s.z+.25+j*.51,yy=.24+row*.8,hh=.48+(j%3)*.075;box(s.x-.02-pull,zz,.66,.31,hh,[col,col,col],yy);box(s.x-.035-pull,zz+.025,.024,.26,.025,'#eadfc1',yy+hh*.72);box(s.x+.91,zz,.61,.31,hh,[colors[(j+row+i+2)%colors.length],'#a18b63','#d7c59d'],yy);}
   if(s.id===this.selected){box(s.x-.09,s.z-.05,1.8,.035,.08,'#d7a859',2.63);box(s.x-.09,s.z+3.5,1.8,.035,.08,'#d7a859',2.63);}
  });
  // Desk with a monitor and paper stack, plus a separate return box near the exit.
  box(8,14,4,1,1.05,['#386752','#2f5444','#a78c61']);box(7.9,13.9,4.2,1.2,.12,wood,1.05);box(9.6,14.25,.65,.12,.46,['#243332','#182624','#3a4e47'],1.18);box(9.67,14.22,.51,.025,.29,'#99bbb1',1.29);box(9.84,14.3,.1,.15,.16,'#3c4943',1.13);box(11,14.3,.6,.4,.09,'#e6dbc1',1.18);box(11.1,14.35,.52,.35,.05,'#bd8455',1.27);
  box(14.1,17,.95,.8,1.12,['#4d7865','#375a4a','#c3a16e']);box(14.2,17.02,.72,.06,.12,'#192f28',.86);box(14.05,16.95,1.05,.9,.08,wood,1.12);
  const table=(x,z)=>{box(x-.4,z,.8,1.4,.12,wood,.75);for(const xx of [x-.32,x+.23])for(const zz of [z+.12,z+1.16])box(xx,zz,.09,.09,.75,darkwood);box(x-.64,z+.35,.3,.66,.12,['#587b6b','#416454','#91a38b'],.4);box(x-.7,z+.35,.07,.66,.53,['#587b6b','#416454','#91a38b'],.4);box(x-.24,z+.25,.43,.48,.035,'#eee3c9',.89);box(x-.22,z+.28,.19,.42,.015,'#f9f1db',.93);};[1,19].forEach(x=>[4,8,12].forEach(z=>table(x,z)));
  for(const z of [2,6]){box(21.2,z,1.6,1.2,.48,['#a37a60','#805f4c','#c29a79']);box(21.2,z,1.6,.2,.75,['#a37a60','#805f4c','#c29a79'],.35);box(21.2,z,.2,1.2,.6,['#a37a60','#805f4c','#c29a79']);box(22.6,z,.2,1.2,.6,['#a37a60','#805f4c','#c29a79']);}box(20.8,4,2.4,1,.18,wood,.5);box(21.2,4.3,.7,.5,.08,'#708b88',.7);box(21.9,4.35,.5,.35,.06,'#b97e5d',.7);
  box(-2.7,-2.6,26.3,.22,.6,['#b2b9a4','#929d88','#e1e2d0']);box(-2.7,-2.5,.22,21.2,.45,['#b2b9a4','#929d88','#e1e2d0']);
  for(const x of [1,7,13,19]){box(x,-2.55,3.3,.1,2.5,[dark?'#456672':'#a9cbd1',dark?'#354d55':'#8db8bf',dark?'#567b81':'#c5e1df'],.6);for(const xx of [x,x+1.6,x+3.2])box(xx,-2.65,.09,.18,2.7,'#e0d5b6',.5);box(x,-2.65,3.3,.18,.09,'#e0d5b6',1.7);box(x,-2.65,3.3,.18,.09,'#e0d5b6',3.13);box(x,-2.68,3.3,.5,.1,wood,.55);}
  const plant=(x,z)=>{shadow(x,z,.7,.5,.13);box(x-.25,z-.25,.5,.5,.6,['#b27b55','#8b5c3f','#c99d6a']);box(x-.04,z-.04,.08,.08,1.4,'#776d43',.5);for(let j=0;j<5;j++){const a=j*2.4;box(x+Math.cos(a)*.25-.23,z+Math.sin(a)*.25-.2,.46,.4,.35,['#54795b','#426a4d','#88a273'],1.2+j*.13);}};[[-1,0],[-1,15.8],[22,13],[22,-1],[5,-1]].forEach(p=>plant(...p));
  for(const z of [4,8,12]){box(19.2,z+1,.05,.05,.65,'#a48b58',.85);box(19.05,z+.86,.37,.35,.15,['#c1aa73','#a48b58','#ead5a0'],1.48);}box(8.6,17.3,3.1,1.1,.025,['#c1a573','#a88e62','#c1a573']);
  const drawBook=(b,x,y,z)=>{const col=b?.color||'#ba7955';box(x-.12,z-.15,.25,.42,.52,[col,col,'#eee1bb'],y-.22);box(x-.125,z-.1,.025,.31,.035,'#f5e9c8',y+.15);};if(this.bookVisual){const b=this.bookVisual;shadow(b.x,b.z,.35,.25,.12);drawBook(b.book,b.x,b.y,b.z);}
  // Original miniature anime-inspired figures, depth-sorted with the furniture.
  const character=(x,z,{coat='#c77c4d',hair='#343232',skin='#e9be94',manager=false,walk=0,carry=null,seated=false,face=1}={})=>{
   shadow(x,z,.38,.25,.22);faces.push({depth:project(x,.85,z)[2],draw:()=>{const foot=project(x,seated?.32:0,z),sz=sc*.9,bob=Math.sin(walk*2)*.035*sc;ctx.save();ctx.translate(foot[0],foot[1]+bob);ctx.scale(face,1);
    const ellipse=(cx,cy,rx,ry,color)=>{ctx.beginPath();ctx.ellipse(cx*sz,cy*sz,rx*sz,ry*sz,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
    const line=(x1,y1,x2,y2,width,color)=>{ctx.beginPath();ctx.moveTo(x1*sz,y1*sz);ctx.lineTo(x2*sz,y2*sz);ctx.lineWidth=width*sz;ctx.strokeStyle=color;ctx.lineCap='round';ctx.stroke();};
    const rect=(x,y,w,h,color,r=.04)=>{ctx.beginPath();ctx.roundRect(x*sz,y*sz,w*sz,h*sz,r*sz);ctx.fillStyle=color;ctx.fill();};const swing=Math.sin(walk)*.13;
    line(-.14,-.57,-.17+swing,-.08,.16,'#324454');line(.14,-.57,.17-swing,-.08,.16,'#324454');ellipse(-.19+swing,-.025,.16,.08,'#28342f');ellipse(.19-swing,-.025,.16,.08,'#28342f');rect(-.37,-1.02,.22,.48,manager?'#5a6054':'#655a65',.1);rect(-.27,-1.17,.54,.68,coat,.11);rect(-.07,-1.15,.14,.54,'#f2eee3',.02);line(-.17,-1.17,0,-1.04,.07,'#f0e8d4');line(.17,-1.17,0,-1.04,.07,'#f0e8d4');line(0,-1.01,0,-.78,.055,manager?'#b59058':'#9c5543');if(manager)rect(.1,-.9,.13,.17,'#e7d3a4',.01);
    if(carry){line(-.28,-1.02,-.16,-.77,.14,coat);line(.28,-1.02,.2,-.74,.14,coat);rect(-.2,-1.02,.44,.44,carry.color||'#b97953',.03);rect(-.16,-.96,.34,.035,'#f4e4b9',.01);ellipse(-.2,-.78,.08,.07,skin);ellipse(.23,-.76,.08,.07,skin);}else{line(-.29,-1.05,-.34-swing,-.61,.14,coat);line(.29,-1.05,.34+swing,-.61,.14,coat);ellipse(-.34-swing,-.58,.08,.085,skin);ellipse(.34+swing,-.58,.08,.085,skin);}
    ellipse(0,-1.54,.39,.43,hair);ellipse(0,-1.47,.33,.34,skin);ellipse(-.34,-1.46,.07,.1,skin);ellipse(.34,-1.46,.07,.1,skin);ellipse(-.16,-1.74,.25,.18,hair);ellipse(.16,-1.79,.23,.15,hair);
    ctx.beginPath();ctx.moveTo(-.3*sz,-1.82*sz);ctx.lineTo(-.2*sz,-1.43*sz);ctx.lineTo(-.04*sz,-1.76*sz);ctx.lineTo(.1*sz,-1.47*sz);ctx.lineTo(.24*sz,-1.77*sz);ctx.closePath();ctx.fillStyle=hair;ctx.fill();
    ellipse(-.12,-1.46,.065,.09,'#fff8ed');ellipse(.13,-1.46,.065,.09,'#fff8ed');ellipse(-.11,-1.445,.037,.06,'#263e3b');ellipse(.14,-1.445,.037,.06,'#263e3b');ellipse(-.1,-1.46,.012,.02,'#fff');ellipse(.15,-1.46,.012,.02,'#fff');ellipse(-.23,-1.34,.05,.025,'#cd8e7e');ellipse(.23,-1.34,.05,.025,'#cd8e7e');line(-.04,-1.28,.055,-1.27,.018,'#885b4c');
    if(manager){ctx.strokeStyle='#514d43';ctx.lineWidth=Math.max(.7,sz*.025);for(const xx of [-.12,.13]){ctx.beginPath();ctx.ellipse(xx*sz,-1.46*sz,.1*sz,.105*sz,0,0,Math.PI*2);ctx.stroke();}line(-.02,-1.47,.03,-1.47,.02,'#514d43');}ctx.restore();
   }});
  };
  character(10.8,13.35,{coat:'#748574',hair:'#45433b',manager:true});character(.6,5.6,{coat:'#7496b4',hair:'#514039',seated:true,carry:{color:'#9e7b55'}});character(18.6,9.7,{coat:'#b78185',hair:'#343744',seated:true,carry:{color:'#8fa38b'}});character(22,6.55,{coat:'#b2a381',hair:'#604936',seated:true,carry:{color:'#a2b1b9'}});character(21.9,2.6,{coat:'#7e8e9e',hair:'#303c40',seated:true,carry:{color:'#d0ab76'}});character(this.person[0],this.person[1],{coat:'#b9663f',hair:'#393038',walk:this.walkPhase,carry:this.carryingBook,face:this.facing});
  faces.sort((a,b)=>a.depth-b.depth).forEach(f=>f.draw?f.draw():poly(f.points,f.color));
  const label=(text,x,y,z,color)=>{const p=project(x,y,z);ctx.font=`600 ${this.mini?8:11}px system-ui`;const tw=ctx.measureText(text).width;ctx.fillStyle=dark?'#1d3128ed':'#fffaf0ed';ctx.beginPath();ctx.roundRect(p[0]-tw/2-6,p[1]-9,tw+12,19,4);ctx.fill();ctx.fillStyle=color||(dark?'#e6eddd':'#35503e');ctx.textAlign='center';ctx.fillText(text,p[0],p[1]+4);return p;};
  this.labels=[];shelves.forEach(s=>{const p=label(s.id,s.x+.8,2.95,s.z+1.5,s.id===this.selected?'#b56b33':null);this.labels.push({x:p[0],y:p[1],s});});
  if(!this.mini){label('ENTRY',10,.2,18.4);label('LIBRARIAN',10.7,2.35,13.35);label('RETURN BOX',14.6,1.6,17.3);label('QUIET STUDY',-.7,.2,7);label('READING LOUNGE',22,.2,10.6);}
 }
}
window.LibraryMap=LibraryMap;window.LibraryShelves=shelves;
})();
