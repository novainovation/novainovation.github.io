"""Generate seamless, locally authored 512px PBR tiles, in cabin length units."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree

dest = Path(__file__).resolve().parents[1] / 'public/assets/cabin-surfaces'
dest.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(4091)
size = 512
y, x = np.indices((size, size))

def noise(sigma):
    field = gaussian_filter(rng.normal(size=(size,size)), sigma, mode='wrap')
    return field / field.std()

def save(name, data):
    image = Image.fromarray(np.uint8(np.clip(data,0,1)*255 + .0))
    image.save(dest / (name + '.webp'), quality=94, method=6)

def normals(name, height, tile_width):
    # Height and tile width are measured in metres, so the gradient is dimensionless.
    dx=(np.roll(height,-1,1)-np.roll(height,1,1))*size/(2*tile_width)
    dy=(np.roll(height,-1,0)-np.roll(height,1,0))*size/(2*tile_width)
    field=np.stack([-dx,dy,np.ones_like(dx)],axis=-1)
    field/=np.linalg.norm(field,axis=-1,keepdims=True)
    save(name,field*.5+.5)

grid=34
cells=np.indices((grid,grid)).reshape(2,-1).T
sites=(cells+rng.uniform(.08,.92,cells.shape))*size/grid
coords=np.stack([(y+3*noise(14))%size,(x+4*noise(10))%size],axis=-1)
dist,_=cKDTree(sites,boxsize=size).query(coords,k=2)
pebbles=1-np.exp(-((dist[:,:,1]-dist[:,:,0])/2.7)**1.4)
macro=noise(26)
creases=np.exp(-((noise(34)+.24*noise(8))/.10)**2)
hide=.76+.095*pebbles+.033*macro-.062*creases+.017*noise(.65)
height=.00024*pebbles-.00027*creases+.00007*macro+.000014*noise(.65)
save('hide-dye',hide)
normals('hide-normal',height,.065)
save('hide-roughness',.84+.06*(1-pebbles)+.045*noise(9)+.013*noise(.7))

# Small staggered holes with dark interiors and a slightly compressed lip.
row=np.floor((y+8)/16)
hole=np.hypot((x+row*8+8)%16-8,(y+8)%16-8)
punched=np.clip((hole-1.0)/1.7,0,1)
save('perforated-dye',hide*(.20+.80*punched))
normals('perforated-normal',height-.00033*(1-punched),.075)

# Fine oriented nap sits over broader shifts caused by brushing the pile.
fiber=gaussian_filter(rng.normal(size=(size,size)),(.55,2.6),mode='wrap')
direction=noise(35)
nap=.71+.065*direction+.045*noise(5)+.075*fiber/fiber.std()
save('microsuede',nap)
normals('microsuede-normal',.00003*nap+.000015*fiber/fiber.std(),.085)

# Square warp/weft coordinate system. The weave step advances one tow per
# row, and the placement of the cut part supplies the laminate's angle.
pitch=16
warp=((x//pitch-y//pitch)%4)<2
cross=np.where(warp,x,y)
along=np.where(warp,y,x)
crown=np.sin(np.pi*(cross%pitch+.5)/pitch)**.55
filaments=(.5+.5*np.cos(cross*2*np.pi/3))*.042
crimp=.5+.5*np.cos(2*np.pi*(along+pitch/2)/(pitch*2))
twill=.22+crown*np.where(warp,.30,.19)+filaments-.035*crimp+.009*noise(.7)
save('twill',twill)
normals('twill-normal',.000026*crown-.000010*crimp+.00002*filaments,.14)
save('twill-roughness',.58+.19*(1-crown)+.1*crimp+.02*noise(4))
