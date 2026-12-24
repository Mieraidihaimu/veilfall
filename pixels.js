// Finer logical grid than the old 16-bit plate. Expand overscan on wide
// displays, and keep whole device pixels even at fractional browser zoom.
const grid={width:640,height:360,unit:2.45}
const canvas=document.getElementById('screen'),display=canvas.getContext('2d')
function surface(){
  return document.createElement('canvas').getContext('2d',{willReadFrequently:true})
}
const scene=surface(),overlay=surface(),backdrop=surface()
let c=scene,W,H,zoom,originX,originY,unit=grid.unit
function resize(){
  const w=canvas.width=Math.round(innerWidth*devicePixelRatio)
  const h=canvas.height=Math.round(innerHeight*devicePixelRatio)
  zoom=Math.max(1,Math.floor(Math.min(w/(w<h?360:grid.width),h/grid.height)))
  W=Math.ceil(w/zoom);H=Math.ceil(h/zoom)
  originX=Math.floor((w-W*zoom)/2);originY=Math.floor((h-H*zoom)/2)
  display.imageSmoothingEnabled=false
  for(const layer of [scene,overlay]){
    layer.canvas.width=W+4;layer.canvas.height=H+4
  }
}
resize();addEventListener('resize',resize)

// Each row is an eight-step ramp, from deep shadow to rim light.
// Saturation stays low: ash, weathered metal, dried blood, fog, bone.
const inks=[
  '08090b 121418 1c2026 2a3038 454c56 6a727c 9aa2aa c8ced2', // steel
  '120e0c 241c16 3a2e22 5a4630 7a6240 9a7e52 b89a68 d4c09a', // brass
  '14080a 2a1012 4a1818 6e2422 8e3430 a84840 c07060 d8a090', // crimson & fire
  '0a1014 121c24 1c2c38 2a4250 3e5c6a 5a7884 8aa0a8 c4d0d4', // frost
  '100e12 1c1820 2c2630 443c48 5e5460 7a7080 a098a4 c8c2c8', // dusk
  '0c100e 161c18 243028 364438 4c5c4a 6a7864 8e9a86 b8c0b0', // verdigris
  '101214 1a1e22 282e34 3c444c 586068 788088 a0a8ae c8ced2', // mist
  '14100e 241c18 3a2e26 564438 746050 94806a b8a48c d8ccb8'  // dawn
].join(' ').split(' ')
const palette=inks.map(hex=>parseInt(hex,16))
// Precompute nearest ink for RGB555. The hot loop only looks up a packed RGBA.
const swatch=new Uint32Array(32768)
for(let i=0;i<swatch.length;i++){
  const r=(i>>10)*8+4,g=((i>>5)&31)*8+4,b=(i&31)*8+4
  let best=Infinity
  for(const rgb of palette){
    const red=rgb>>16,green=(rgb>>8)&255,blue=rgb&255
    const d=3*(r-red)**2+4*(g-green)**2+2*(b-blue)**2
    if(d<best){best=d;swatch[i]=0xff000000|(blue<<16)|(green<<8)|red}
  }
}
function inkLayer(layer,distant=false){
  const frame=layer.getImageData(0,0,layer.canvas.width,layer.canvas.height)
  const bytes=frame.data,pixels=new Uint32Array(bytes.buffer)
  for(let i=0,j=0;i<pixels.length;i++,j+=4){
    if(bytes[j+3]<112){pixels[i]=0;continue}
    let r=bytes[j],g=bytes[j+1],b=bytes[j+2]
    const l=.3*r+.5*g+.2*b
    r=l+(r-l)*.62;g=l+(g-l)*.62;b=l+(b-l)*.62
    if(distant){r=22+r*.72;g=22+g*.72;b=24+b*.72}
    pixels[i]=swatch[((r>>3)<<10)|((g>>3)<<5)|(b>>3)]
  }
  layer.putImageData(frame,0,0)
}
function gradePlate(layer,id=0){
  const frame=layer.getImageData(0,0,layer.canvas.width,layer.canvas.height)
  const bytes=frame.data
  const sunlit=[4,5,6,7].includes(id)
  const keep=sunlit?.2:.28,gain=sunlit?.58:.7,lift=sunlit?10:14,cap=sunlit?108:148
  for(let j=0;j<bytes.length;j+=4){
    if(bytes[j+3]<8)continue
    let r=bytes[j],g=bytes[j+1],b=bytes[j+2]
    const l=.3*r+.59*g+.11*b
    r=l+(r-l)*keep;g=l+(g-l)*keep;b=l+(b-l)*keep
    r=r*gain+lift;g=g*(gain-.02)+lift-1;b=b*(gain-.04)+lift
    const luma=.3*r+.59*g+.11*b
    if(luma>cap){const k=cap/luma;r*=k;g*=k;b*=k}
    bytes[j]=Math.max(0,Math.min(255,r))
    bytes[j+1]=Math.max(0,Math.min(255,g))
    bytes[j+2]=Math.max(0,Math.min(255,b))
  }
  layer.putImageData(frame,0,0)
}
function present(layer,x=0,y=0,smooth=false){
  const image=layer.canvas
  display.imageSmoothingEnabled=!!smooth
  display.drawImage(image,originX+Math.round(x*zoom),originY+Math.round(y*zoom),image.width*zoom,image.height*zoom)
  display.imageSmoothingEnabled=false
}
let plateKey=''
function scenery(id,floor,pan){
  const image=arenas[id]
  const height=Math.ceil((floor+4)/ledges[id])
  const width=Math.max(W+44,Math.ceil(height*1.778))
  const key=[id,width,height,H].join('/')
  if(!image.naturalWidth){display.fillStyle='#121418';display.fillRect(0,0,canvas.width,canvas.height);return}
  if(plateKey!==key){
    backdrop.canvas.width=width;backdrop.canvas.height=H+8
    backdrop.fillStyle='#0a0b0d';backdrop.fillRect(0,0,width,H+8)
    const h=image.naturalHeight/([2,4,5,6,7,8].includes(id)?2:1)
    backdrop.imageSmoothingEnabled=true
    backdrop.imageSmoothingQuality='high'
    backdrop.drawImage(image,0,lowerPlate.includes(id)?h:0,image.naturalWidth,h,0,0,width,height)
    gradePlate(backdrop,id)
    plateKey=key
  }
  present(backdrop,(W-width)/2+clamp(pan,(W-width)/2,(width-W)/2),-4,true)
}

function lettering(value){
  return String(value).toUpperCase().replaceAll('’',"'").replaceAll('−','-').replaceAll('‹','<').replaceAll('›','>')
}
function hudFont(size){
  return '400 '+size+'px Cinzel, Garamond, serif'
}
function measure(value){
  overlay.font=hudFont(10)
  overlay.letterSpacing='0.06em'
  return overlay.measureText(lettering(value)).width
}
function textAt(value,x,y,size,color='#d4c09a',align='center'){
  const m=c.getTransform(),label=lettering(value)
  const title=m.a===1&&size>=14
  const px=title?Math.max(15,size+2):10
  const width=(()=>{c.save();c.resetTransform();c.font=hudFont(px);c.letterSpacing=title?'0.12em':'0.06em';const w=c.measureText(label).width;c.restore();return w})()
  let left=Math.round(x*m.a+m.e-(align==='left'?0:align==='right'?width:width/2))
  const top=Math.round(y*m.d+m.f)
  c.save();c.resetTransform()
  c.font=hudFont(px)
  c.letterSpacing=title?'0.12em':'0.06em'
  c.textAlign='left'
  c.textBaseline='alphabetic'
  c.fillStyle='#07080acc'
  c.fillText(label,left+1,top+1)
  c.fillStyle=color
  c.fillText(label,left,top)
  c.restore()
}
