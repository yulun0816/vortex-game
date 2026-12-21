"""把一張排了好幾個角色的透明 PNG 切成單張 WebP，存到 art/。在 repo 根目錄執行。
用法：python3 tools/cut_sprites.py 圖檔.png 尺寸 排數 名稱1 名稱2 ...
例如：python3 tools/cut_sprites.py a.png 128 2 skin_dog skin_cat skin_leo skin_bear skin_goat skin_horse
彼此有上下左右空隙時用這個（colcut）；形狀交錯、切不開時改在程式裡用 cut()。"""
from PIL import Image
import numpy as np, os, sys
from scipy import ndimage as nd
def comps(path,n,dil=18):
    im=Image.open(path).convert('RGBA');a=np.array(im)[:,:,3]>40
    m=nd.binary_dilation(a,iterations=dil);lab,k=nd.label(m)
    objs=nd.find_objects(lab);sizes=nd.sum(a,lab,range(1,k+1))
    order=np.argsort(-sizes)[:n];boxes=[]
    for i in order:
        sl=objs[i];boxes.append((sl[1].start,sl[0].start,sl[1].stop,sl[0].stop,i+1))
    return im,lab,boxes
def sq(im,size,pad=.04):
    bb=im.getbbox();im=im.crop(bb);s=int(max(im.size)*(1+pad*2));c=Image.new('RGBA',(s,s),(0,0,0,0));c.paste(im,((s-im.width)//2,(s-im.height)//2));return c.resize((size,size),Image.LANCZOS)
def cut(path,names,size,dil=18,grid=None):
    im,lab,boxes=comps(path,len(names),dil)
    if grid: boxes.sort(key=lambda b:(round(b[1]/grid),b[0]))
    else: boxes.sort(key=lambda b:b[0])
    out=[]
    for nm,(x0,y0,x1,y1,li) in zip(names,boxes):
        arr=np.array(im);mask=(lab==li);arr[~mask]=0;piece=Image.fromarray(arr).crop((x0,y0,x1,y1))
        p=sq(piece,size);p.save(f'art/{nm}.webp','WEBP',quality=80,method=6);out.append((nm,x1-x0,y1-y0,os.path.getsize(f'art/{nm}.webp')))
    return out
def runs1d(v,n,mingap=4):
    r=[];inr=False
    for x,val in enumerate(v):
        if val>0 and not inr: st=x;inr=True
        if val==0 and inr: r.append([st,x]);inr=False
    if inr: r.append([st,len(v)])
    r=[q for q in r if q[1]-q[0]>15]
    while len(r)>n:
        gaps=[r[i+1][0]-r[i][1] for i in range(len(r)-1)];i=gaps.index(min(gaps));r[i][1]=r[i+1][1];del r[i+1]
    return r
def colcut(path,names,size,rows=1):
    im=Image.open(path).convert('RGBA');a=(np.array(im)[:,:,3]>40)
    rr=runs1d(a.sum(1),rows) if rows>1 else [[0,a.shape[0]]]
    per=len(names)//rows;out=[];k=0
    for y0,y1 in rr:
        cc=runs1d(a[y0:y1].sum(0),per)
        for x0,x1 in cc:
            nm=names[k];k+=1;p=sq(im.crop((x0,y0,x1,y1)),size);p.save(f'art/{nm}.webp','WEBP',quality=80,method=6);out.append((nm,x1-x0,y1-y0))
    return out

if __name__=='__main__':
    print(colcut(sys.argv[1],sys.argv[4:],int(sys.argv[2]),rows=int(sys.argv[3])))
