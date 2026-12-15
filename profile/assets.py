import sys,io,json,base64
from PIL import Image,ImageOps
from fontTools import subset
from fontTools.ttLib import TTFont
if len(sys.argv)==1:
    photo=ImageOps.fit(Image.open('profile/avatar.jpg').convert('L'),(40,40))
    print(json.dumps(list(ImageOps.autocontrast(photo,cutoff=1).getdata())))
else:
    font=TTFont('profile/mono.ttf')
    s=subset.Subsetter()
    s.populate(text=sys.stdin.read())
    s.subset(font)
    out=io.BytesIO()
    font.save(out)
    print(base64.b64encode(out.getvalue()).decode())
