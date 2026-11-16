(function(){
'use strict';
const shelves=[{id:'A1',x:3,z:3,label:'Mathematics'},{id:'A2',x:3,z:9,label:'Mathematics'},{id:'B1',x:7,z:3,label:'Computer Science'},{id:'B2',x:7,z:9,label:'Computer Science'},{id:'C1',x:12,z:3,label:'Artificial Intelligence'},{id:'C2',x:12,z:9,label:'Artificial Intelligence'},{id:'D1',x:16,z:3,label:'Design'},{id:'D2',x:16,z:9,label:'Humanities'}];
const blocked=Lib.floorObstacles();
const destinations={entrance:[10,16],desk:[10,15],quiet:[1,7],study:[19,7],accessible:[10,16]};
class LibraryMap{
 constructor(canvas,{mini=false,onSelect=()=>{}}={}){this.c=canvas;this.ctx=canvas.getContext('2d');this.mini=mini;this.onSelect=onSelect;this.angle=-.63;this.tilt=.75;this.zoom=1;this.selected=null;this.path=[];this.step=0;this.playing=false;this.labels=[];this.drag=null;this.moved=false;this.disposed=false;this.resize=new ResizeObserver(()=>this.draw());this.resize.observe(canvas);this.events=[];if(!mini)this.bind();this.draw();}
 listen(type,fn,opt){this.c.addEventListener(type,fn,opt);this.events.push([type,fn,opt]);}
 bind(){this.listen('pointerdown',e=>{this.drag=[e.clientX,e.clientY];this.moved=false;this.c.setPointerCapture(e.pointerId)});this.listen('pointermove',e=>{if(!this.drag)return;const dx=e.clientX-this.drag[0],dy=e.clientY-this.drag[1];if(Math.abs(dx)+Math.abs(dy)>2)this.moved=true;this.angle+=dx*.008;this.tilt=Math.max(.25,Math.min(1.25,this.tilt+dy*.004));this.drag=[e.clientX,e.clientY];this.draw()});this.listen('pointerup',e=>{this.drag=null;if(this.moved)return;const r=this.c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const hit=this.labels.find(p=>Math.abs(p.x-x)<35&&Math.abs(p.y-y)<25);if(hit)this.onSelect(hit.s.id)});this.listen('wheel',e=>{e.preventDefault();this.zoom=Math.max(.6,Math.min(1.9,this.zoom-e.deltaY*.001));this.draw()},{passive:false});this.listen('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)){e.preventDefault();if(e.key==='ArrowLeft')this.angle-=.1;if(e.key==='ArrowRight')this.angle+=.1;if(e.key==='ArrowUp')this.tilt=Math.min(1.25,this.tilt+.1);if(e.key==='ArrowDown')this.tilt=Math.max(.25,this.tilt-.1);if(e.key==='+')this.zoom=Math.min(1.9,this.zoom+.1);if(e.key==='-')this.zoom=Math.max(.6,this.zoom-.1);this.draw()}});}
 reset(){this.angle=-.63;this.tilt=.75;this.zoom=1;this.draw()}
 route(id,origin='entrance'){this.selected=id;const s=shelves.find(s=>s.id===id),end=s?[s.x-1,s.z+1]:destinations[id];this.path=end?Lib.pathfind(destinations[origin]||destinations.entrance,end,blocked):[];this.step=0;this.playing=false;this.draw();return this.path;}
 play(){if(!this.path.length)return;this.playing=!this.playing;if(!this.playing)return;if(this.step>=this.path.length-1)this.step=0;let last=0;const tick=t=>{if(this.disposed||!this.playing)return;if(t-last>280){this.step=Math.min(this.step+1,this.path.length-1);last=t;this.draw();if(this.step===this.path.length-1){this.playing=false;return;}}requestAnimationFrame(tick)};requestAnimationFrame(tick);}
 destroy(){this.disposed=true;this.playing=false;this.resize.disconnect();this.events.forEach(([t,f,o])=>this.c.removeEventListener(t,f,o));}
 draw(){const c=this.c,ctx=this.ctx,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio||1,2);c.width=w*dpr;c.height=h*dpr;ctx.scale(dpr,dpr);const dark=document.documentElement.dataset.theme==='dark';ctx.clearRect(0,0,w,h);const sc=Math.min(w/29,h/23)*this.zoom,co=Math.cos(this.angle),si=Math.sin(this.angle),st=Math.sin(this.tilt),ct=Math.cos(this.tilt);
 const project=(x,y,z)=>{x-=10;z-=8;const rx=x*co-z*si,rz=x*si+z*co;return [w/2+rx*sc,h*.57+rz*st*sc-y*ct*sc,rz*ct+y*st]};
 const poly=(points,color,stroke)=>{ctx.beginPath();points.forEach((p,i)=>{const v=project(...p);i?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1])});ctx.closePath();ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=.6;ctx.stroke()}};
 poly([[-1,0,-1],[21,0,-1],[21,0,17],[-1,0,17]],dark?'#253e35':'#e8e5d9',dark?'#456052':'#cbc9bc');
 ctx.strokeStyle=dark?'#344c41':'#d8d7cc';ctx.lineWidth=.5;for(let x=0;x<=20;x++){let a=project(x,.01,0),b=project(x,.01,16);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}for(let z=0;z<=16;z++){let a=project(0,.01,z),b=project(20,.01,z);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}
 // A route uses walkable cells only; shelves are obstacles in the same grid.
 if(this.path.length){ctx.beginPath();this.path.forEach((p,i)=>{let a=project(p[0],.07,p[1]);i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1])});ctx.strokeStyle='#cd7d4f';ctx.lineWidth=this.mini?3:5;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}
 const faces=[];const box=(x,z,ww,dd,hh,colors,y=0)=>{const a=[x,y,z],b=[x+ww,y,z],d=[x,y,z+dd],e=[x+ww,y,z+dd],A=[x,y+hh,z],B=[x+ww,y+hh,z],D=[x,y+hh,z+dd],E=[x+ww,y+hh,z+dd];[[a,b,B,A,colors[0]],[b,e,E,B,colors[1]],[e,d,D,E,colors[0]],[d,a,A,D,colors[1]],[A,B,E,D,colors[2]]].forEach(f=>{const color=f.pop();faces.push({points:f,color,depth:f.reduce((n,p)=>n+project(...p)[2],0)/4})})};
 const palette=['#a9835d','#846346','#d2b28a'];
 shelves.forEach((s,i)=>{const sel=s.id===this.selected;box(s.x,s.z,1.7,3.5,2.4,sel?['#28735b','#1a5746','#79ac86']:palette);for(let row=0;row<3;row++){box(s.x-.03,s.z,1.76,3.5,.09,['#685843','#64523b','#ddc09b'],.3+row*.7);for(let j=0;j<8;j++){const cols=['#6f8e7d','#c4825d','#d9cba4','#778c9e','#afab89'];let col=cols[(j+row+i)%cols.length];box(s.x-.05,s.z+.12+j*.4,.12,.26,.4+(j%3)*.06,[col,col,col],.39+row*.7)}}});
 box(8,14,4,1,1,['#416853','#345441','#7c987b']);
 [1,19].forEach(x=>{[4,8,12].forEach(z=>{box(x-.4,z,.8,1.4,.75,['#c5b28e','#a29478','#e2d4b2']);box(x-.6,z+.4,.3,.6,.4,['#668277','#4d6a5e','#91a398'])})});
 // Low perimeter walls preserve the cutaway view from every camera angle.
 box(-.7,-.7,21.4,.2,.7,['#adbaa7','#96a48f','#d2d8c6']);box(-.7,0,.2,16,.5,['#adbaa7','#96a48f','#d2d8c6']);
 faces.sort((a,b)=>a.depth-b.depth).forEach(f=>poly(f.points,f.color));
 const label=(text,x,y,z,color)=>{const p=project(x,y,z);ctx.font=`600 ${this.mini?9:11}px system-ui`;const tw=ctx.measureText(text).width;ctx.fillStyle=dark?'#152d25ee':'#fffef8ee';ctx.beginPath();ctx.roundRect(p[0]-tw/2-7,p[1]-10,tw+14,20,5);ctx.fill();ctx.fillStyle=color||(dark?'#dce7dc':'#244638');ctx.textAlign='center';ctx.fillText(text,p[0],p[1]+4);return p;};
 this.labels=[];shelves.forEach(s=>{let p=label(s.id,s.x+.8,3,s.z+1.5,s.id===this.selected?'#b96838':null);this.labels.push({x:p[0],y:p[1],s})});
 if(!this.mini){label('ENTRY',10,.1,16.5);label('HELP DESK',10,1.5,14);label('QUIET ZONE',.5,.2,7);label('STUDY ZONE',19.5,.2,7)}
 let person=this.path.length?this.path[this.step]:[10,16];let p=project(person[0],.6,person[1]);ctx.beginPath();ctx.arc(p[0],p[1],this.mini?4:7,0,Math.PI*2);ctx.fillStyle='#d67c48';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 }
}
window.LibraryMap=LibraryMap;window.LibraryShelves=shelves;
})();
