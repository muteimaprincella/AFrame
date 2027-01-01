from PIL import Image, ImageDraw, ImageFilter
import random, math
from pathlib import Path

random.seed(34)
out = Path(__file__).resolve().parents[1] / "assets"
out.mkdir(parents=True, exist_ok=True)

def grain(base, size=512, amount=9):
    im = Image.new("RGB", (size, size))
    px = im.load()
    for y in range(size):
        for x in range(size):
            n = random.gauss(0, amount)
            px[x,y] = tuple(max(0,min(255,int(c+n))) for c in base)
    return im

stone = grain((203, 184, 151), amount=7)
d = ImageDraw.Draw(stone, "RGBA")
for row in range(4):
    y = row*128
    d.line((0,y,512,y), fill=(107,91,70,150), width=3)
    d.line((0,y+3,512,y+3), fill=(247,228,193,100), width=2)
    for x in range(-128 if row%2 else 0, 513, 256):
        d.line((x,y,x,y+128),fill=(107,91,70,145),width=3)
stone.save(out/"limestone.webp", quality=85)

wood = grain((121,76,42), amount=6)
d = ImageDraw.Draw(wood,"RGBA")
for x in range(0,512,32):
    d.rectangle((x,0,x+2,512),fill=(48,27,15,190))
    d.line((x+3,0,x+3,512),fill=(226,163,91,100),width=1)
    for j in range(18):
        xx=x+random.randrange(4,31)
        yy=random.randrange(512)
        d.line((xx,yy,xx+random.choice([-1,0,1]),yy+random.randrange(8,95)),fill=(62,36,19,55),width=1)
wood.save(out/"teak.webp",quality=85)
grass=grain((89,119,66),amount=11)
d=ImageDraw.Draw(grass,"RGBA")
for i in range(16000):
    x=random.randrange(512); y=random.randrange(512)
    d.line((x,y,x+random.choice([-1,0,1]),y-3),fill=random.choice([(139,156,83,120),(55,85,45,120),(165,164,99,90)]))
grass.save(out/"garden.webp",quality=80)
water=grain((44,158,164),amount=4)
d=ImageDraw.Draw(water,"RGBA")
for i in range(2000):
    x=random.randrange(-30,512); y=random.randrange(512)
    d.arc((x,y,x+random.randrange(12,65),y+random.randrange(2,9)),0,175,fill=(169,232,218,random.randrange(25,90)),width=1)
water.save(out/"water.webp",quality=83)

# A softly graded, original panoramic sky with layered cloud wisps.
w,h=1024,512
sky=Image.new("RGB",(w,h)); p=sky.load()
stops=[(0,(48,103,153)),(.30,(103,171,205)),(.49,(221,222,193)),(.53,(229,219,185)),(1,(127,150,137))]
for y in range(h):
    t=y/(h-1)
    for a,b in zip(stops,stops[1:]):
        if a[0]<=t<=b[0]:
            f=(t-a[0])/(b[0]-a[0]); c=tuple(int(a[1][k]*(1-f)+b[1][k]*f) for k in range(3)); break
    for x in range(w): p[x,y]=c
cloud=Image.new("RGBA",(w,h)); d=ImageDraw.Draw(cloud)
for i in range(95):
    x=random.randrange(w); y=random.randrange(65,230); r=random.randrange(12,65)
    for offset in (-w,0,w):
        d.ellipse((x+offset-r,y-r*.10,x+offset+r,y+r*.10),fill=(255,246,220,random.randrange(15,50)))
cloud=cloud.filter(ImageFilter.GaussianBlur(7))
sky=Image.alpha_composite(sky.convert("RGBA"),cloud).convert("RGB")
sky.save(out/"sky.webp",quality=88)
