/* Aurelia Cove: original procedural resort geometry and visitor experience. */
const scene = document.querySelector('a-scene');
const world = document.getElementById('world');
const visitor = document.getElementById('visitor');
const C = {
  stone: '#d8c4a0', ivory: '#f1ddba', teak: '#845331', dark: '#30413b',
  gold: '#c79b50', bronze: '#73512c', glass: '#78a9a5', leaf: '#50763c',
  sand: '#d5b98a', fabric: '#eee0bf', water: '#49aeb0'
};
let seed=47;
function random() { seed=(seed*1664525+1013904223)>>>0; return seed/4294967296; }
function entity(parent, attrs={}) {
  const el=document.createElement('a-entity');
  Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
  parent.appendChild(el);
  return el;
}
const vec=(x,y,z)=>`${x} ${y} ${z}`;
function group(p,x=0,y=0,z=0) { return entity(p,{position:vec(x,y,z)}); }
function shape(p,primitive,x,y,z,geometry,material,rotation) {
  const a={position:vec(x,y,z),geometry:{primitive,...geometry},material};
  if(rotation) a.rotation=rotation;
  return entity(p,a);
}
function mat(color, extra={}) { return {color,roughness:.82,...extra}; }
function box(p,x,y,z,w,h,d,color,extra={},rot) {
  return shape(p,'box',x,y,z,{width:w,height:h,depth:d},mat(color,extra),rot);
}
function cyl(p,x,y,z,r,h,color,rt=r,segments=12,extra={},rot) {
  return shape(p,'cone',x,y,z,{radiusBottom:r,radiusTop:rt,height:h,segmentsRadial:segments,segmentsHeight:1},mat(color,extra),rot);
}
function sphere(p,x,y,z,r,color,scale='1 1 1',detail=0) {
  const e=shape(p,'icosahedron',x,y,z,{radius:r,detail},mat(color));
  e.setAttribute('scale',scale); return e;
}
function slab(p,x,y,z,w,d,texture,repeat='1 1',color='#ffffff') {
  return shape(p,'plane',x,y,z,{width:w,height:d},
    mat(color,{src:texture,repeat}),'-90 0 0');
}
function texturedBox(p,x,y,z,w,h,d,texture,repeat='1 1') {
  return shape(p,'box',x,y,z,{width:w,height:h,depth:d},mat('#ffffff',{src:texture,repeat}));
}
function ring(p,x,y,z,r,t,color,rot='-90 0 0',extra={}) {
  return shape(p,'torus',x,y,z,{radius:r,radiusTubular:t,segmentsRadial:8,segmentsTubular:36},mat(color,extra),rot);
}
function sign(p,text,sub,x,y,z,w,h) {
  const id='sign-'+Math.floor(random()*1000000);
  const canvas=document.createElement('canvas');
  canvas.id=id; canvas.width=1024; canvas.height=220; canvas.hidden=true;
  const ctx=canvas.getContext('2d');
  ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillStyle='#f7d69b'; ctx.font='500 84px Georgia';
  ctx.fillText(text,512,sub?83:110,980);
  if(sub) { ctx.font='600 28px Arial'; ctx.fillStyle='#ead6ae'; ctx.fillText(sub,512,164,950); }
  document.body.appendChild(canvas);
  return shape(p,'plane',x,y,z,{width:w,height:h},{shader:'flat',src:'#'+id,transparent:true,side:'double'});
}
function shadow(p,x,z,rx,rz) {
  const s=shape(p,'circle',x,.023,z,{radius:1,segments:32},{color:'#263c31',transparent:true,opacity:.23,shader:'flat',depthWrite:false},'-90 0 0');
  s.setAttribute('scale',vec(rx,rz,1));
}
function bollard(p,x,z) {
  cyl(p,x,.08,z,.14,.16,C.dark);
  cyl(p,x,.43,z,.065,.65,C.bronze);
  cyl(p,x,.77,z,.105,.17,'#ffe2a0',.105,12,{emissive:'#e9a955',emissiveIntensity:.45});
  cyl(p,x,.87,z,.14,.055,C.bronze,.1);
}
function palm(p,x,z,height=5) {
  const tree=group(p,x,0,z);
  shadow(tree,.45,-.25,1.45,1);
  const lean=(random()-.5)*.85;
  for(let i=0;i<5;i++) {
    const a=i/5, b=(i+1)/5;
    const x0=lean*a*a, x1=lean*b*b;
    const dx=x1-x0, dy=height/5;
    const rot=-Math.atan2(dx,dy)*180/Math.PI;
    cyl(tree,(x0+x1)/2,(a+b)*height/2,0,.20*(1-a*.47),Math.hypot(dx,dy),
      i%2?'#866747':'#96764f',.20*(1-b*.47),8,{},vec(0,0,rot));
    cyl(tree,x0,a*height+.03,0,.215*(1-a*.47),.07,'#6f553d',.21*(1-a*.47),8);
  }
  const crown=group(tree,lean,height,0);
  crown.setAttribute('animation__sway',{property:'rotation',from:'0 0 -2',to:'0 0 2',dur:3400+random()*1200,dir:'alternate',loop:true,easing:'easeInOutSine'});
  for(let i=0;i<9;i++) {
    const f=entity(crown,{rotation:vec(0,i*40+random()*7,(i%3-1)*11)});
    entity(f,{'cove-frond':{length:height*(.40+random()*.12),color:['#648845','#78984b','#456f38'][i%3]}});
  }
  for(let i=0;i<3;i++) sphere(crown,(random()-.5)*.3,-.14,(random()-.5)*.3,.13,'#77633b');
}
function shrub(p,x,z,size=.7,flowers=false) {
  const g=group(p,x,0,z);
  sphere(g,0,size*.4,0,size,'#50743e','1 .62 1',1);
  sphere(g,size*.45,size*.5,.1,size*.65,'#718f48','1 .7 1',0);
  if(flowers) for(let i=0;i<4;i++) {
    const a=i*1.57;
    sphere(g,Math.cos(a)*size*.55,size*(.7+random()*.22),Math.sin(a)*size*.55,size*.15,
      i%2?'#f1c977':'#d98c81');
  }
}
function chair(p,x,y,z,angle=0) {
  const g=group(p,x,y,z); g.setAttribute('rotation',vec(0,angle,0));
  for(const xx of [-.32,.32]) for(const zz of [-.72,.72]) cyl(g,xx,.2,zz,.035,.4,C.bronze,.035,8);
  box(g,0,.38,0,.78,.1,1.95,C.teak);
  box(g,0,.47,.23,.69,.12,1.35,C.fabric);
  box(g,0,.69,-.72,.69,.12,.76,C.fabric,{},'32 0 0');
  box(g,0,.88,-.88,.55,.14,.23,'#d9b47a',{},'32 0 0');
}
function umbrella(p,x,z) {
  cyl(p,x,.08,z,.35,.16,C.stone);
  cyl(p,x,1.45,z,.042,2.9,C.bronze,.035,8);
  shape(p,'cone',x,2.85,z,{radiusBottom:1.45,radiusTop:.12,height:.53,segmentsRadial:10},mat('#e6c78e',{side:'double'}));
  sphere(p,x,3.17,z,.10,C.gold);
}
function table(p,x,z) {
  cyl(p,x,.12,z,.45,.18,C.bronze);
  cyl(p,x,.51,z,.085,.8,C.bronze);
  cyl(p,x,.96,z,.72,.13,C.ivory,.72,24);
  cyl(p,x,1.1,z,.11,.2,C.gold,.08,10);
  sphere(p,x,1.25,z,.14,'#648845','1 .8 1');
}
function diningChair(p,x,z,angle) {
  const g=group(p,x,0,z); g.setAttribute('rotation',vec(0,angle,0));
  for(const xx of [-.23,.23]) for(const zz of [-.22,.22]) cyl(g,xx,.23,zz,.028,.46,C.bronze,.028,6);
  box(g,0,.49,0,.55,.12,.56,C.fabric);
  box(g,0,.78,-.25,.55,.53,.09,C.teak);
}
function marker(p,x,y,z,id) {
  const m=entity(p,{position:vec(x,y,z),geometry:{primitive:'sphere',radius:.34},
    material:{color:'#e8bc78',transparent:true,opacity:.025,depthWrite:false},
    class:'interactable','cove-hotspot':{destination:id}});
  const visual=group(m);
  visual.setAttribute('scale','.72 .72 .72');
  ring(visual,0,0,0,.24,.035,'#ffe0a0','0 0 0',{emissive:'#b77d30',emissiveIntensity:.8});
  sphere(visual,0,0,0,.085,'#ffe1a4');
  visual.setAttribute('animation__float',{property:'position',from:'0 -.07 0',to:'0 .07 0',dur:1600,dir:'alternate',loop:true,easing:'easeInOutSine'});
}

// Coastal terrain and the open sea beyond the resort.
slab(world,0,-.20,-15,360,360,'#water-map','48 48','#a0d0c7');
box(world,0,-.14,-3,70,.25,58,C.sand);
slab(world,0,.002,-3,68,56,'#grass-map','25 20');
for(let i=0;i<15;i++) {
  const x=-110+i*16, z=-68-random()*20;
  sphere(world,x,-2,z,8+random()*9,['#75877a','#809184','#879687'][i%3],`1 ${.22+random()*.4} .7`,1);
}
// Broad limestone promenade, border inlays and stepping paths.
slab(world,0,.035,4.5,4.5,24,'#stone-map','2 10');
for(const x of [-2.3,2.3]) {
  box(world,x,.042,4.5,.055,.035,24,C.gold);
  for(let z=-2;z<=15;z+=3.4) bollard(world,x*1.13,z);
}
slab(world,-10,.038,-1.8,16,2.1,'#stone-map','6 1');
slab(world,10,.038,-1.8,16,2.1,'#stone-map','6 1');
slab(world,12,.04,6.4,15,2.1,'#stone-map','6 1');

// 01 Welcome Pavilion: open-sided stone, timber and glass.
const welcome=group(world,0,0,-8);
shadow(welcome,0,0,8,5.3);
texturedBox(welcome,0,.16,0,14.5,.28,9.3,'#stone-map','5 3');
box(welcome,0,.085,4.95,9,.14,.65,C.stone);
slab(welcome,0,.31,0,14.1,8.9,'#stone-map','5 3');
texturedBox(welcome,0,2.17,-4.13,13.9,3.7,.32,'#wood-map','8 1');
for(const x of [-6.55,-3.5,3.5,6.55]) {
  box(welcome,x,2.23,4.02,.28,3.9,.28,C.teak);
  box(welcome,x,.46,4.02,.43,.27,.43,C.stone);
  box(welcome,x,4.02,4.02,.44,.15,.44,C.gold);
}
for(const x of [-6.55,6.55]) {
  box(welcome,x,2.23,-3.8,.28,3.9,.28,C.teak);
  box(welcome,x,2.18,0,.035,3.55,7.4,C.glass,{transparent:true,opacity:.28,side:'double',roughness:.14});
  for(const z of [-2.5,0,2.5]) box(welcome,x,2.15,z,.10,3.7,.10,C.bronze);
}
box(welcome,0,4.18,0,15.3,.23,10.3,C.gold);
texturedBox(welcome,0,4.48,0,15.6,.48,10.5,'#wood-map','7 1');
box(welcome,0,4.77,0,15.85,.14,10.7,C.dark);
box(welcome,0,4.90,0,14.7,.15,9.6,C.dark);
for(let x=-6.8;x<=6.8;x+=.45) box(welcome,x,5.05,0,.12,.18,9.2,C.teak);
box(welcome,0,4.48,5.32,6.2,.88,.12,C.dark);
sign(welcome,'AURELIA COVE','COASTAL RETREAT',0,4.48,5.39,6,.86);
// Ribbed timber and a limestone inset give the reception wall depth.
for(let x=-6.6;x<=6.6;x+=.29) {
  if(Math.abs(x)>1.55) box(welcome,x,2.18,-3.91,.055,3.55,.12,'#9c6940');
}
box(welcome,0,2.48,-3.90,2.85,2.65,.13,C.stone);
// Reception counter, illuminated strip and back-wall art.
texturedBox(welcome,0,.89,1.15,4.4,1.12,1.05,'#wood-map','3 1');
box(welcome,0,1.48,1.15,4.62,.16,1.22,C.ivory);
box(welcome,0,.47,1.69,4.25,.035,.03,C.gold,{emissive:'#c68935',emissiveIntensity:.3});
ring(welcome,0,2.7,-3.78,.77,.035,C.gold,'0 0 0');
sign(welcome,'AC','',0,2.7,-3.72,1,.45);
for(let x=-2.05;x<=2.05;x+=.17) {
  box(welcome,x,.95,1.695,.052,.87,.045,'#a06b42');
}
for(const x of [-2.4,0,2.4]) {
  cyl(welcome,x,3.71,.4,.022,.68,C.bronze);
  shape(welcome,'cone',x,3.32,.4,{radiusBottom:.28,radiusTop:.10,height:.24,segmentsRadial:16},mat(C.gold));
  sphere(welcome,x,3.2,.4,.14,'#ffdd91','1 .45 1',1);
}
for(const x of [-5.5,5.5]) {
  cyl(welcome,x,.57,2.2,.29,.5,C.stone,.22);
  sphere(welcome,x,1.12,2.2,.46,C.leaf,'1 1.35 1',1);
}
for(const x of [-4.75,4.75]) {
  box(welcome,x,1.88,-3.75,.18,.73,.15,C.bronze);
  box(welcome,x,1.88,-3.65,.09,.56,.06,'#ffe0a0',{emissive:'#df9d48',emissiveIntensity:.65});
}
marker(world,-5.1,1.65,-2.5,'welcome');

// 02 Guest villas, each with a shaded terrace and furnished interior.
function villa(p,x,z) {
  const v=group(p,x,0,z);
  shadow(v,0,0,4.6,4);
  texturedBox(v,0,.17,0,7,.3,6.4,'#stone-map','3 2');
  texturedBox(v,0,.34,2.5,6.8,.12,2.2,'#wood-map','3 1');
  texturedBox(v,0,1.95,-2.6,6.4,3.2,.25,'#wood-map','4 1');
  for(const xx of [-3.1,3.1]) {
    box(v,xx,1.95,-.7,.22,3.2,3.9,C.ivory);
    box(v,xx,1.95,2.9,.18,3.2,.18,C.teak);
  }
  for(const xx of [-2.1,0,2.1]) {
    box(v,xx,1.92,1.18,1.95,2.85,.035,C.glass,{transparent:true,opacity:.26,side:'double'});
    box(v,xx-1.02,1.94,1.18,.075,3.0,.075,C.bronze);
  }
  box(v,0,3.56,0,7.5,.22,7.2,C.gold);
  box(v,0,3.78,0,7.8,.26,7.4,C.dark);
  box(v,0,3.97,-.3,6.8,.13,6.4,C.teak);
  box(v,0,.62,-.65,2.5,.48,2.9,C.teak);
  box(v,0,.94,-.65,2.35,.22,2.75,C.fabric);
  box(v,0,1.12,-.7,2.37,.13,1.5,'#648682');
  for(const xx of [-.6,.6]) box(v,xx,1.15,-1.62,1,.22,.56,C.ivory);
  box(v,0,1.22,-2.25,2.65,1.4,.15,C.teak);
  for(const xx of [-1.8,1.8]) {
    cyl(v,xx,.7,-1.6,.27,.65,C.teak);
    cyl(v,xx,1.18,-1.6,.23,.32,C.ivory,.13);
  }
  chair(v,-2.1,.4,2.3,90);
}
villa(world,-17,-7.5);
villa(world,-25,-7.5);
marker(world,-20.3,1.8,-3.7,'villas');

// 03 Dining terrace with pergola, tables and seating.
const dining=group(world,17,0,-7.5);
shadow(dining,0,0,6.6,4.8);
texturedBox(dining,0,.18,0,11,.32,8.3,'#wood-map','6 4');
texturedBox(dining,0,1.8,-3.8,10.6,3.2,.22,'#wood-map','6 1');
box(dining,0,1.05,-2.9,8,1.45,.9,C.stone);
box(dining,0,1.83,-2.9,8.25,.13,1.05,C.ivory);
for(const x of [-5.1,0,5.1]) for(const z of [-3.8,3.8]) box(dining,x,1.95,z,.2,3.5,.2,C.teak);
for(const z of [-3.9,3.9]) box(dining,0,3.65,z,11.2,.24,.22,C.teak);
for(let x=-5.3;x<=5.3;x+=.48) box(dining,x,3.83,0,.15,.2,8.2,C.teak);
sign(dining,'SALT & PALM','TERRACE DINING',0,2.75,-3.66,3.6,.78);
for(const x of [-3,0,3]) {
  table(dining,x,.6);
  diningChair(dining,x-1,.6,90);
  diningChair(dining,x+1,.6,-90);
}
marker(world,12.4,1.8,-4.3,'dining');

// 04 Infinity pool, animated UVs, stone coping and sun loungers.
const pool=group(world,-9.2,0,5.4);
texturedBox(pool,0,.12,0,10,.24,10.4,'#stone-map','4 4');
box(pool,0,.24,0,7.4,.10,7.4,'#397f83');
const surface=slab(pool,0,.31,0,7.12,7.12,'#water-map','3 3','#b7f2e9');
surface.setAttribute('material','roughness',.22);
surface.setAttribute('cove-water','');
for(const xx of [-3.8,3.8]) box(pool,xx,.32,0,.28,.22,7.9,C.ivory);
for(const zz of [-3.8,3.8]) box(pool,0,.32,zz,7.9,.22,.28,C.ivory);
for(let i=0;i<3;i++) {
  const r=ring(pool,-1.9+i*1.9,.327,-1.6+i*1.4,.34,.009,'#a3ded5','-90 0 0',{transparent:true,opacity:.48});
  r.setAttribute('animation__ripple',{property:'scale',from:'.45 .45 .45',to:'1.5 1.5 1.5',dur:2300+i*400,loop:true,easing:'easeOutSine'});
}
for(const xx of [-3,0,3]) chair(pool,xx,.25,4.62,90);
umbrella(pool,-4.45,-1.9);
// Poolside details and floating toys.
function rubberDuck(p,x,z,angle) {
  const d=group(p,x,.33,z); d.setAttribute('rotation',vec(0,angle,0));
  sphere(d,0,.105,0,.21,'#ffd345','1.18 .69 .85',2);
  sphere(d,-.17,.17,0,.09,'#ffce36','1 .8 .8',1);
  sphere(d,.12,.25,0,.125,'#ffda4d','1 1 1',2);
  sphere(d,.24,.23,0,.073,'#f28b30','1.15 .46 .72',1);
  for(const zz of [-.093,.093]) sphere(d,.17,.27,zz,.022,'#302b24','1 1 1',1);
  sphere(d,-.025,.15,.145,.105,'#f3b82d','1 .48 .38',1);
  d.setAttribute('animation__bob',{property:'position',from:vec(x,.33,z),to:vec(x,.37,z),dur:1800+angle*8,dir:'alternate',loop:true,easing:'easeInOutSine'});
}
rubberDuck(pool,-1.9,1.15,25);
rubberDuck(pool,-1.25,1.65,-40);
rubberDuck(pool,1.85,-1.4,145);
const float=group(pool,.35,.42,.1);
ring(float,0,0,0,.48,.105,'#f59a91');
for(let i=0;i<8;i++) {
  const a=i*Math.PI/4;
  sphere(float,Math.cos(a)*.48,.015,Math.sin(a)*.48,.102,i%2?'#fff0ce':'#f59a91','1 .92 1',1);
}
float.setAttribute('animation__drift',{property:'rotation',from:'0 -6 0',to:'0 6 0',dur:3500,dir:'alternate',loop:true,easing:'easeInOutSine'});
// Stainless pool ladder and contrasting tread strips.
for(const x of [2.2,2.8]) {
  cyl(pool,x,.69,-3.56,.035,.78,'#cbd7d2',.035,12,{metalness:.65,roughness:.24});
  cyl(pool,x,.68,-4.12,.035,.7,'#cbd7d2',.035,12,{metalness:.65,roughness:.24});
  box(pool,x,1.07,-3.84,.07,.07,.57,'#dce3de',{metalness:.6,roughness:.24});
}
for(const y of [.12,.37,.62]) box(pool,2.5,y,-3.56,.64,.055,.16,'#a7b6b2',{metalness:.5});
for(const x of [-3.05,0,3.05]) {
  // Folded striped towels and a rolled towel on each lounger.
  const towel=group(pool,x,0,4.62); towel.setAttribute('rotation','0 90 0');
  box(towel,0,.79,0,.66,.09,.87,'#f3d9a7');
  for(let i=0;i<4;i++) box(towel,0,.84,-.33+i*.19,.65,.012,.047,'#548f90');
  cyl(towel,0,.92,.32,.105,.58,'#f7e3be',.105,16,{},'0 0 90');
}
for(const x of [-1.55,1.55]) {
  cyl(pool,x,.49,4.64,.07,.47,C.bronze);
  cyl(pool,x,.73,4.64,.30,.08,C.ivory,.30,24);
  cyl(pool,x,.88,4.64,.065,.24,'#f2b76e',.08,14,{transparent:true,opacity:.85});
  sphere(pool,x,.99,4.64,.058,'#f5d36f','1 .38 1',1);
}
// Mosaic accents along the coping and flower borders at the pool entrance.
for(let i=0;i<24;i++) {
  const x=-3.5+i*7/23;
  box(pool,x,.445,-3.8,.16,.018,.14,i%3===0?'#68a6a0':'#b5c6aa');
}
for(const x of [-3.1,3.1]) {
  const bed=group(pool,x,0,-4.65);
  box(bed,0,.29,0,2.5,.19,.72,C.stone);
  entity(bed,{position:'0 .39 0','cove-flower-bed':{width:2.3,depth:.62,seed:x<0?51:84}});
}

marker(world,-12,1.85,2,'pool');

// 05 Garden court with an original bronze sculpture and circular seating.
const garden=group(world,15,0,7);
slab(garden,0,.045,0,11,9,'#stone-map','5 4');
cyl(garden,0,.12,0,2.25,.18,C.stone,2.25,40);
cyl(garden,0,.25,0,1.75,.12,C.dark,1.75,40);
entity(garden,{'gltf-model':'#sculpture-model',position:'0 .32 0',scale:'1.25 1.25 1.25'});
for(const x of [-4.2,4.2]) {
  box(garden,x,.49,0,.55,.18,3.3,C.teak);
  for(const z of [-1.2,1.2]) box(garden,x,.23,z,.36,.45,.36,C.stone);
}
for(let x=-5;x<=5;x+=1.4) {
  shrub(garden,x,-4.25,.56,true);
  shrub(garden,x,4.25,.56,true);
}
// Brass inlays trace the sculpture basin and the edge of the courtyard.
ring(garden,0,.065,0,2.58,.022,C.gold);
ring(garden,0,.065,0,2.72,.012,C.bronze);
for(const z of [-4.12,4.12]) {
  box(garden,0,.067,z,10.7,.025,.045,C.gold);
}
// Four raised limestone beds frame the court, leaving the entrance open.
for(const z of [-5.25,5.25]) for(const x of [-2.85,2.85]) {
  const bed=group(garden,x,0,z);
  texturedBox(bed,0,.17,0,4.55,.32,1.18,'#stone-map','2 1');
  box(bed,0,.335,0,4.38,.035,1.03,'#504733');
  for(const zz of [-.57,.57]) box(bed,0,.36,zz,4.6,.08,.09,C.ivory);
  for(const xx of [-2.25,2.25]) box(bed,xx,.36,0,.1,.08,1.16,C.ivory);
  entity(bed,{position:'0 .36 0','cove-flower-bed':{
    width:4.3,depth:.98,seed:Math.round(120+x*12+z*7)}});
}
for(const x of [-5.05,5.05]) for(const z of [-3.65,3.65]) {
  cyl(garden,x,.13,z,.19,.2,C.bronze);
  cyl(garden,x,.31,z,.12,.21,'#ffdfa0',.12,12,{emissive:'#f4a94d',emissiveIntensity:.65});
  cyl(garden,x,.44,z,.17,.06,C.gold,.12);
}
marker(world,9.6,1.8,7,'garden');

// Planting is deliberately clustered along the edges of the paths.
for(const [x,z,h] of [
  [-4.4,-4.6,4.8],[4.8,-5.2,5.3],[-5.1,1,5.7],[5.4,1.5,5.5],
  [-14.8,2,5.3],[-15,10,5.8],[-5.3,11,5.1],[5.8,10.5,5.6],
  [9.3,1.5,5.7],[22,3,5.5],[22,11,5.8],[-23,-2,5.6],
  [-29,-9,5.5],[23,-10,5.8],[-10,-12,5.3],[9,-13,5.4]
]) palm(world,x,z,h);
for(let i=0;i<12;i++) {
  const z=-1+i*1.35;
  shrub(world,-3.15,z,.38,i%2===0);
  shrub(world,3.25,z,.38,i%2!==0);
}
for(let i=0;i<12;i++) {
  shrub(world,-28+i*1.5,-12,.7,true);
  shrub(world,10+i*1.1,-12,.7,true);
}

// Low-intensity practical lights become visible in the evening preset.
const practicals=[];
for(const [x,y,z] of [[0,3.3,-7.5],[-17,2.8,-7.5],[17,3.1,-7],[15,2.5,7]]) {
  practicals.push(entity(world,{position:vec(x,y,z),light:{type:'point',color:'#ffd18b',intensity:0,distance:9,decay:2}}));
}

const destinations=[
  {id:'welcome',name:'Reception',title:'The Welcome Pavilion',category:'01 / ARRIVAL EXPERIENCE',
    description:'A warm coastal arrival framed by teak, stone and open skies.',from:[0,1.7,13],look:[0,1.65,-5]},
  {id:'villas',name:'Guest villas',title:'The Teak Villas',category:'02 / GUEST ACCOMMODATION',
    description:'Private, furnished retreats with shaded terraces and tropical planting.',from:[-10.5,1.7,-.2],look:[-17,1.55,-7.5]},
  {id:'dining',name:'Dining',title:'Salt & Palm Terrace',category:'03 / TERRACE DINING',
    description:'An open-air dining pavilion beneath a handcrafted timber pergola.',from:[10,1.7,-.3],look:[17,1.5,-7.5]},
  {id:'pool',name:'Pool',title:'The Lagoon Pool',category:'04 / POOL & RELAXATION',
    description:'A tranquil turquoise pool with animated water and sun loungers.',from:[-4.25,1.7,9.4],look:[-9.2,.5,4.4]},
  {id:'garden',name:'Garden',title:'The Sculpture Garden',category:'05 / OUTDOOR RETREAT',
    description:'A planted courtyard centred on an original bronze wave sculpture.',from:[8.1,1.7,10.4],look:[15,1.2,7]}
];
const icons={
  welcome:'<path d="M3 13 12 5l9 8M5 12v8h14v-8M9 20v-6h6v6"/>',
  villas:'<path d="m3 12 9-7 9 7M5 11v9h14v-9M9 20v-6h6v6M17 7V4h2v5"/>',
  dining:'<path d="M6 3v7c0 2 4 2 4 0V3M8 3v18M17 21V3c-4 3-4 9 0 10"/>',
  pool:'<path d="M3 17q3-3 6 0t6 0 6 0M3 21q3-3 6 0t6 0 6 0M8 13V5a2 2 0 0 1 4 0M14 13V5a2 2 0 0 1 4 0M8 9h6"/>',
  garden:'<path d="M12 21V10M12 16c-6 0-8-4-8-9 5 0 8 3 8 9ZM12 13c6 0 8-4 8-9-5 0-8 3-8 9Z"/>'
};
let selected=0;
const buttons=document.getElementById('destination-buttons');
destinations.forEach((d,i)=>{
  const b=document.createElement('button');
  b.type='button'; b.className='destination';
  b.setAttribute('aria-current',i===0?'true':'false');
  b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[d.id]}</svg><span><span class="num">0${i+1}</span><span class="name">${d.name}</span></span>`;
  b.addEventListener('click',()=>selectDestination(i,true));
  buttons.appendChild(b);
});
function selectDestination(i,move) {
  const d=destinations[i];
  if(!d) return;
  selected=i;
  document.getElementById('place-title').textContent=d.title;
  document.getElementById('place-category').textContent=d.category;
  document.getElementById('place-description').textContent=d.description;
  [...buttons.children].forEach((b,n)=>b.setAttribute('aria-current',n===i?'true':'false'));
  if(!move) return;
  visitor.setAttribute('position',vec(...d.from));
  const dx=d.look[0]-d.from[0], dy=d.look[1]-d.from[1], dz=d.look[2]-d.from[2];
  const yaw=Math.atan2(-dx,-dz), pitch=Math.atan2(dy,Math.hypot(dx,dz));
  const look=visitor.components['look-controls'];
  if(look) {
    look.yawObject.rotation.y=yaw;
    look.pitchObject.rotation.x=pitch;
  }
  visitor.object3D.rotation.set(pitch,yaw,0,'YXZ');
  const movement=visitor.components['wasd-controls'];
  if(movement && movement.velocity) movement.velocity.set(0,0,0);
}
window.addEventListener('cove-select',e=>{
  const i=destinations.findIndex(d=>d.id===e.detail.destination);
  if(i>=0) selectDestination(i,true);
});

let night=false;
document.getElementById('time-toggle').addEventListener('click',()=>{
  night=!night;
  document.getElementById('time-label').textContent=night?'Evening':'Golden hour';
  document.getElementById('time-toggle').setAttribute('aria-label',night?'Switch to golden hour lighting':'Switch to night lighting');
  document.getElementById('ambient').setAttribute('light','intensity',night ? .28 : .72);
  document.getElementById('sunlight').setAttribute('light','intensity',night ? .23 : 1.15);
  document.getElementById('sunlight').setAttribute('light','color',night?'#96b9ff':'#ffe2ab');
  document.getElementById('sky-light').setAttribute('light','intensity',night ? .24 : .55);
  document.querySelector('a-sky').setAttribute('material','color',night?'#536b9c':'#ffffff');
  scene.setAttribute('fog','color',night?'#455977':'#d6e2d9');
  practicals.forEach(e=>e.setAttribute('light','intensity',night?2.1:0));
});
let noticeTimer;
function notice(message) {
  const n=document.getElementById('notice');
  n.textContent=message; n.hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>n.hidden=true,4500);
}
document.getElementById('vr-button').addEventListener('click',()=>{
  if(!scene.hasLoaded) { notice('The resort is still loading. Please try again shortly.'); return; }
  try {
    const result=scene.enterVR();
    if(result && result.catch) result.catch(()=>notice('VR is unavailable on this device. Desktop exploration remains available.'));
  } catch(e) { notice('VR is unavailable on this device. Desktop exploration remains available.'); }
});
function ready() { document.getElementById('loading').hidden=true; }
if(scene.hasLoaded) ready();
else scene.addEventListener('loaded',ready,{once:true});
// Avoid leaving the visitor behind the loading screen if a browser blocks an asset.
setTimeout(ready,18000);
