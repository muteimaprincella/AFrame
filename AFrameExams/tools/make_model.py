import math, json, struct
from pathlib import Path

data=bytearray()
views=[]
accessors=[]
meshes=[]
materials=[
    {"name":"Brushed bronze","pbrMetallicRoughness":{"baseColorFactor":[0.72,0.39,0.12,1],"metallicFactor":0.72,"roughnessFactor":0.28}},
    {"name":"Basalt plinth","pbrMetallicRoughness":{"baseColorFactor":[0.12,0.19,0.17,1],"metallicFactor":0.08,"roughnessFactor":0.78}}
]
def accessor(values,fmt,component,typ,target,limits=False):
    while len(data)%4: data.append(0)
    start=len(data)
    flat=[v for row in values for v in row] if isinstance(values[0],tuple) else values
    data.extend(struct.pack("<"+fmt*len(flat),*flat))
    views.append({"buffer":0,"byteOffset":start,"byteLength":len(data)-start,"target":target})
    a={"bufferView":len(views)-1,"componentType":component,"count":len(values),"type":typ}
    if limits:
        a["min"]=[min(v[i] for v in values) for i in range(3)]
        a["max"]=[max(v[i] for v in values) for i in range(3)]
    accessors.append(a)
    return len(accessors)-1
def mesh(name,verts,norms,indices,mat):
    pos=accessor(verts,"f",5126,"VEC3",34962,True)
    nor=accessor(norms,"f",5126,"VEC3",34962)
    ind=accessor(indices,"H",5123,"SCALAR",34963)
    meshes.append({"name":name,"primitives":[{"attributes":{"POSITION":pos,"NORMAL":nor},"indices":ind,"material":mat}]})
def rotate(v,ay,az):
    x,y,z=v
    x,z=x*math.cos(ay)+z*math.sin(ay),-x*math.sin(ay)+z*math.cos(ay)
    return (x*math.cos(az)-y*math.sin(az),x*math.sin(az)+y*math.cos(az),z)
for k,(ay,az,rx,ry) in enumerate([(-.45,-.34,.63,.94),(.55,.36,.55,.82)]):
    verts=[]; norms=[]; inds=[]
    for i in range(48):
        u=2*math.pi*i/48
        for j in range(8):
            v=2*math.pi*j/8
            n=(math.cos(u)*math.cos(v),math.sin(u)*math.cos(v),math.sin(v))
            p=(rx*math.cos(u)+.065*n[0],ry*math.sin(u)+.065*n[1],.065*n[2])
            x,y,z=rotate(p,ay,az)
            verts.append((x,y+1.23,z))
            norms.append(rotate(n,ay,az))
    for i in range(48):
        for j in range(8):
            a=i*8+j; b=((i+1)%48)*8+j; c=((i+1)%48)*8+(j+1)%8; d=i*8+(j+1)%8
            inds.extend([a,b,d,b,c,d])
    mesh("Bronze wave "+str(k+1),verts,norms,inds,0)
verts=[]; norms=[]; inds=[]
for i in range(32):
    a=2*math.pi*i/32
    for y in (0,.28):
        verts.append((.68*math.cos(a),y,.68*math.sin(a)))
        norms.append((math.cos(a),0,math.sin(a)))
for i in range(32):
    a=2*i; b=2*((i+1)%32)
    inds.extend([a,a+1,b,b,a+1,b+1])
start=len(verts)
verts.append((0,.28,0)); norms.append((0,1,0))
for i in range(32):
    a=2*math.pi*i/32
    verts.append((.68*math.cos(a),.28,.68*math.sin(a))); norms.append((0,1,0))
for i in range(32): inds.extend([start,start+1+(i+1)%32,start+1+i])
mesh("Basalt base",verts,norms,inds,1)
g={"asset":{"version":"2.0","generator":"Aurelia Cove original procedural model"},"scene":0,
   "scenes":[{"nodes":[0,1,2]}],"nodes":[{"mesh":i} for i in range(3)],
   "meshes":meshes,"materials":materials,"buffers":[{"byteLength":len(data)}],
   "bufferViews":views,"accessors":accessors}
j=json.dumps(g,separators=(",",":")).encode()
j+=b" "*((-len(j))%4)
data.extend(b"\0"*((-len(data))%4))
total=12+8+len(j)+8+len(data)
(Path(__file__).resolve().parents[1] / "assets" / "cove-sculpture.glb").write_bytes(
    struct.pack("<III",0x46546c67,2,total)+struct.pack("<II",len(j),0x4e4f534a)+j+
    struct.pack("<II",len(data),0x004e4942)+data)
