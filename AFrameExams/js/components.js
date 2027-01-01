/* Original A-Frame components for Aurelia Cove. */
AFRAME.registerComponent('cove-hotspot', {
  schema: { destination: { type: 'string' } },
  init() {
    this.onEnter = () => this.el.firstElementChild.setAttribute('scale', '.9 .9 .9');
    this.onLeave = () => this.el.firstElementChild.setAttribute('scale', '.72 .72 .72');
    this.onClick = () => window.dispatchEvent(new CustomEvent('cove-select', {
      detail: { destination: this.data.destination }
    }));
    this.el.addEventListener('mouseenter', this.onEnter);
    this.el.addEventListener('mouseleave', this.onLeave);
    this.el.addEventListener('click', this.onClick);
  },
  remove() {
    this.el.removeEventListener('mouseenter', this.onEnter);
    this.el.removeEventListener('mouseleave', this.onLeave);
    this.el.removeEventListener('click', this.onClick);
  }
});

/* Each frond is a single mesh of tapered leaflets and a central rib. */
AFRAME.registerComponent('cove-frond', {
  schema: { length: { default: 2.5 }, color: { type: 'color', default: '#598344' } },
  init() {
    const T = AFRAME.THREE, L = this.data.length, vertices = [];
    const point = (t, side = 0) => [L*t, L*(0.30*Math.sin(t*Math.PI)-0.22*t*t), side];
    const tri = (a,b,c) => vertices.push(...a,...b,...c);
    for (let i=0; i<18; i++) {
      const t=i/18, u=(i+1)/18, a=point(t), b=point(u);
      tri([a[0],a[1],-.018],[a[0],a[1],.018],b);
      if (i<2) continue;
      for (const s of [-1,1]) {
        const width=L*.19*Math.sin(Math.PI*t)**.7;
        const tip=[a[0]+L*.13,a[1]-L*.075,s*width];
        const mid=[a[0]+L*.045,a[1]+L*.012,s*width*.44];
        tri(a,mid,tip);
        tri(a,tip,[a[0]+L*.045,a[1]-.014,s*width*.44]);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    const mat=new T.MeshStandardMaterial({color:this.data.color,side:T.DoubleSide,roughness:.88});
    this.el.setObject3D('mesh',new T.Mesh(geo,mat));
  },
  remove() {
    const mesh=this.el.getObject3D('mesh');
    if (mesh) { mesh.geometry.dispose(); mesh.material.dispose(); this.el.removeObject3D('mesh'); }
  }
});

/* Animate the water UVs without adding a large number of moving meshes. */
AFRAME.registerComponent('cove-water', {
  tick(time) {
    if (!this.map) {
      const mesh=this.el.getObject3D('mesh');
      if (!mesh || !mesh.material || !mesh.material.map) return;
      this.map=mesh.material.map.clone();
      mesh.material.map=this.map;
      mesh.material.needsUpdate=true;
    }
    this.map.offset.x = (time*.000018)%1;
    this.map.offset.y = .025*Math.sin(time*.0007);
  },
  remove() { if (this.map) this.map.dispose(); }
});

/* Batched botanical meshes keep the flower borders light in VR. */
AFRAME.registerComponent('cove-flower-bed', {
  schema: { width: {default: 4}, depth: {default: 1}, seed: {default: 1} },
  init() {
    const T=AFRAME.THREE, d=this.data, parts=[];
    let state=d.seed>>>0;
    const rand=()=>{state=(1664525*state+1013904223)>>>0; return state/4294967296;};
    const stem=new T.CylinderGeometry(.012,.018,1,5);
    const leaf=new T.SphereGeometry(1,6,4);
    const petal=new T.SphereGeometry(1,7,5);
    const center=new T.SphereGeometry(1,7,4);
    const batches=new Map();
    const add=(geo,color,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{
      if(!batches.has(geo)) batches.set(geo,[]);
      const obj=new T.Object3D(); obj.position.set(x,y,z);
      obj.scale.set(sx,sy,sz); obj.rotation.set(rx,ry,rz); obj.updateMatrix();
      batches.get(geo).push([obj.matrix.clone(),new T.Color(color)]);
    };
    const colors=['#e78e86','#f0b0ae','#f3d17d','#b69bdd','#fff0cf'];
    const count=Math.round(d.width*d.depth*15);
    for(let i=0;i<count;i++) {
      const x=(rand()-.5)*(d.width-.22), z=(rand()-.5)*(d.depth-.2);
      const h=.22+rand()*.42, a=rand()*Math.PI*2;
      add(stem,'#608443',x,h/2,z,1,h,1);
      for(let j=0;j<2;j++) {
        const b=a+j*Math.PI;
        add(leaf,j?'#76974d':'#4f793d',x+Math.cos(b)*.065,h*.42,z+Math.sin(b)*.065,
          .105,.038,.042,0,-b,.38);
      }
      const color=colors[Math.floor(rand()*colors.length)];
      for(let j=0;j<5;j++) {
        const b=a+j*Math.PI*2/5;
        add(petal,color,x+Math.cos(b)*.055,h,z+Math.sin(b)*.055,
          .066,.035,.041,0,-b,0);
      }
      add(center,'#e5ac42',x,h+.018,z,.033,.032,.033);
    }
    const material=new T.MeshStandardMaterial({roughness:.85});
    for(const [geo,items] of batches) {
      const mesh=new T.InstancedMesh(geo,material,items.length);
      items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix); mesh.setColorAt(i,color);});
      mesh.instanceMatrix.needsUpdate=true;
      this.el.object3D.add(mesh); parts.push(mesh);
    }
    this.parts=parts; this.material=material;
  },
  remove() {
    (this.parts||[]).forEach(m=>{this.el.object3D.remove(m); m.geometry.dispose();});
    if(this.material) this.material.dispose();
  }
});
