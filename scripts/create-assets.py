"""Create original code-drawn demo artwork and optimize generated project imagery."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math, subprocess, urllib.request, re

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'dist/assets'
OUT.mkdir(parents=True, exist_ok=True)
FONT = 'C:/Windows/Fonts/arialbd.ttf'
REGULAR = 'C:/Windows/Fonts/arial.ttf'
def font(size, bold=True): return ImageFont.truetype(FONT if bold else REGULAR, size)
def save(im, name):
    im.convert('RGB').save(OUT / (name+'.webp'), 'WEBP', quality=87, method=6)
    small = im.copy(); small.thumbnail((640,640)); small.convert('RGB').save(OUT / (name+'-small.webp'),'WEBP',quality=80,method=6)
def textfit(draw, xy, text, width, size, color):
    f=font(size)
    while draw.textlength(text,font=f)>width: size-=1;f=font(size)
    draw.text(xy,text,font=f,fill=color,stroke_width=0)

# Original vector-like typographic poster, designed for this site.
poster=Image.new('RGB',(1400,1000),'#d8fb00');d=ImageDraw.Draw(poster)
d.text((65,62),'FORM / EXPERIMENT NO.01',font=font(20,False),fill='#20211e')
d.text((1160,62),'DYG.',font=font(27),fill='#20211e')
for y,line in [(150,'FORM'),(350,'FOLLOWS'),(550,'FEELING.')]:textfit(d,(55,y),line,1290,220,'#20211e')
d.line((65,828,1335,828),fill='#20211e',width=2)
d.text((65,867),'A STUDY IN TYPE, RHYTHM\nAND VISUAL EXPRESSION.',font=font(20,False),fill='#20211e',spacing=9)
for i in range(24):
    a=i*math.pi/12;cx,cy=1220,902;r1,r2=25,68
    d.line((cx+math.cos(a)*r1,cy+math.sin(a)*r1,cx+math.cos(a)*r2,cy+math.sin(a)*r2),fill='#20211e',width=7)
save(poster,'form')
detail=Image.new('RGB',(1400,1000),'#22241f');d=ImageDraw.Draw(detail)
for i,letter in enumerate('FORM'):d.text((45+i*330,205),letter,font=font(450),fill='#d8fb00')
d.text((70,80),'01 / THE TYPOGRAPHIC SYSTEM',font=font(20,False),fill='#d8fb00')
d.line((70,770,1330,770),fill='#696d5b',width=2)
d.text((70,810),'Aa Bb Cc Dd Ee Ff Gg Hh Ii Jj Kk Ll Mm',font=font(48),fill='#f6f6f2')
d.text((70,900),'ABCDEFGHIJKLMNOPQRSTUVWXYZ   /   0123456789',font=font(26,False),fill='#a7ac97')
save(detail,'form-detail')

generated=Path('C:/Users/Administrator/.codex/generated_images/01a23ea0-1920-71c1-b879-32f1149ef4b0')
for source,name in [('exec-a1771947-fb3f-4964-b3b4-70262c74d5cf.png','aura'),('exec-b38dbcf4-e8bb-42ac-b3c1-f88cc201f6b2.png','elsewhere'),('exec-16bd3e10-96dd-47aa-a759-3213c6ed5ed7.png','still')]:
    im=Image.open(generated/source).convert('RGB');im.thumbnail((1400,1400));save(im,name)

# Original motion study; the same algorithm renders the poster and real MP4.
def motion_frame(w,h,phase):
    im=Image.new('RGB',(w,h),'#1b191d');d=ImageDraw.Draw(im);s=w/1400
    cx,cy=w*.5,h*.52
    for i in range(42,0,-1):
        r=(i*9+50)*s;angle=i*.105+phase
        xo=math.sin(angle)*54*s;yo=math.cos(angle*.8)*24*s
        col=(max(70,min(255,int(250-i*2.4))),max(40,min(255,int(110-i*.9))),max(30,min(255,int(70+i*.5))))
        pts=[]
        for j in range(121):
            a=j/120*2*math.pi;px=math.cos(a)*r;py=math.sin(a)*r*.58
            pts.append((cx+xo+px*math.cos(angle)-py*math.sin(angle),cy+yo+px*math.sin(angle)+py*math.cos(angle)))
        d.line(pts,fill=col,width=max(1,int(4*s)))
    d.text((int(65*s),int(62*s)),'PULSE / MOTION STUDY',font=font(max(10,int(20*s)),False),fill='#ebe4dc')
    d.text((int(65*s),int(850/1000*h)),'EVERYTHING\nIS IN MOTION.',font=font(max(12,int(37*s))),fill='#ebe4dc')
    d.text((int(w*.78),int(h*.9)),'DYG. / 2026',font=font(max(9,int(18*s)),False),fill='#c6b4a4')
    return im
save(motion_frame(1400,1000,0),'pulse')
save(motion_frame(1400,1000,2),'pulse-detail')
cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-vcodec','rawvideo','-s','840x600','-pix_fmt','rgb24','-r','24','-i','-','-an','-c:v','libx264','-preset','fast','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart',str(OUT/'pulse.mp4')]
proc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i in range(96):proc.stdin.write(motion_frame(840,600,i/96*math.pi*2).tobytes())
proc.stdin.close()
if proc.wait():raise RuntimeError('Video encoding failed')

# Original website concept composition with a locally generated landscape image.
web=Image.new('RGB',(1400,1000),'#d5d2e0');d=ImageDraw.Draw(web)
d.rounded_rectangle((114,117,1296,898),radius=12,fill='#b4afbf')
d.rounded_rectangle((100,95,1280,875),radius=8,fill='#f5f3ed')
d.rectangle((100,160,1280,161),fill='#dddcd5')
d.text((143,114),'still.',font=font(29),fill='#292e26')
d.text((880,123),'Spaces     Philosophy     Contact',font=font(15,False),fill='#454d3e')
d.text((145,205),'SPACE TO SLOW DOWN.',font=font(12,False),fill='#686c62')
d.text((140,240),'A quieter\nkind of living.',font=font(73,False),fill='#323d31',spacing=0)
d.text((850,304),'Thoughtful spaces.\nA little closer to nature.\nA little closer to yourself.',font=font(17,False),fill='#65695d',spacing=10)
land=Image.open(OUT/'still.webp');land=land.resize((1094,385));web.paste(land,(143,454))
save(web,'still-web')
detailweb=Image.new('RGB',(1400,1000),'#f2f0e9');d=ImageDraw.Draw(detailweb)
d.text((70,60),'still.',font=font(42),fill='#323d31');d.text((70,170),'Less, but\nwith meaning.',font=font(120,False),fill='#323d31')
d.rectangle((70,560,600,900),fill='#d8dcd0');d.text((100,600),'01 / SPACE\n02 / LIGHT\n03 / BALANCE',font=font(38,False),fill='#323d31',spacing=20)
land=Image.open(OUT/'still.webp');land.thumbnail((650,650));detailweb.paste(land,(690,490));save(detailweb,'web-detail')

grid=Image.new('RGB',(1400,1000),'#e36b41');d=ImageDraw.Draw(grid)
for row in range(3):
    for col in range(4):
        x,y=100+col*310,90+row*280
        if (row+col)%2==0:d.ellipse((x,y,x+245,y+245),fill='#252421')
        else:
            for k in range(10):d.arc((x+k*10,y+k*10,x+245-k*10,y+245-k*10),0,270,fill='#252421',width=5)
d.rectangle((0,877,1400,1000),fill='#e36b41');d.text((70,904),'COMMON GROUND',font=font(58),fill='#252421');d.text((1110,922),'DYG. / 2025',font=font(20,False),fill='#252421');save(grid,'common')

og=Image.new('RGB',(1200,630),'#f6f6f2');d=ImageDraw.Draw(og)
d.text((60,40),'DYG.',font=font(48),fill='#20211e');d.text((64,153),'IDEAS INTO',font=font(140),fill='#20211e');d.text((64,302),'IMPACT.',font=font(155),fill='#20211e')
d.ellipse((875,330,1110,565),fill='#d8fb00')
for i in range(12):
    a=i*math.pi/6;d.line((993+math.cos(a)*25,448+math.sin(a)*25,993+math.cos(a)*82,448+math.sin(a)*82),fill='#20211e',width=15)
d.text((70,550),'INDEPENDENT VISUAL DESIGNER / PORTFOLIO',font=font(20,False),fill='#65665e');og.save(OUT/'og.webp','WEBP',quality=90)
print('Created local WebP artwork, responsive variants, OG image and a 4-second MP4.')
