// One logical pixel per 3.75 simulation units. Expand the overscan on
// wide displays, and use whole device pixels even at fractional browser zoom.
const grid={width:416,height:234,unit:3.75}
const canvas=document.getElementById('screen'),display=canvas.getContext('2d')
function surface(){
  return document.createElement('canvas').getContext('2d',{willReadFrequently:true})
}
const scene=surface(),overlay=surface(),backdrop=surface()
let c=scene,W,H,zoom,originX,originY,unit=grid.unit
function resize(){
  const w=canvas.width=Math.round(innerWidth*devicePixelRatio)
  const h=canvas.height=Math.round(innerHeight*devicePixelRatio)
  zoom=Math.max(1,Math.floor(Math.min(w/(w<h?320:grid.width),h/grid.height)))
  W=Math.ceil(w/zoom);H=Math.ceil(h/zoom)
  originX=Math.floor((w-W*zoom)/2);originY=Math.floor((h-H*zoom)/2)
  display.imageSmoothingEnabled=false
  for(const layer of [scene,overlay]){
    layer.canvas.width=W+4;layer.canvas.height=H+4
  }
}
resize();addEventListener('resize',resize)

// Each row is an eight-step ramp, from deep shadow to rim light.
const inks=[
  '070911 101321 1b2031 2a3449 475872 728399 a4b5c1 e3edf1', // steel
  '160e16 312128 573731 81533c b47c49 dca557 f8d383 fff1c2', // brass
  '260e20 4d1226 7b1d2b b42d32 e64130 ff6946 ff9f71 ffd4ad', // crimson & fire
  '081729 112d48 214564 30688a 4595b6 70cbe0 a1eff5 ebffff', // frost
  '130f24 2c1d41 4b3061 704883 9863ad be92d5 dfb9ed ffe4fc', // dusk
  '091a20 13342f 215346 34775a 53a975 8bda91 c4f597 eaffc5', // verdigris
  '161726 25283d 3e425b 5a607b 7885a0 94aaca b4cce0 d6e8ea', // mist
  '261828 452639 6f3b49 9c5559 c57b72 eaa285 f3c6a1 fffbee'  // dawn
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
    if(distant){r=24+r*.77;g=27+g*.77;b=32+b*.77}
    pixels[i]=swatch[((r>>3)<<10)|((g>>3)<<5)|(b>>3)]
  }
  layer.putImageData(frame,0,0)
}
function present(layer,x=0,y=0){
  const image=layer.canvas
  display.drawImage(image,originX+Math.round(x*zoom),originY+Math.round(y*zoom),image.width*zoom,image.height*zoom)
}
let plateKey=''
function scenery(id,floor,pan){
  const image=arenas[id]
  const height=Math.ceil((floor+4)/ledges[id])
  const width=Math.max(W+44,Math.ceil(height*1.778))
  const key=[id,width,height,H].join('/')
  if(!image.naturalWidth){display.fillStyle='#1b2031';display.fillRect(0,0,canvas.width,canvas.height);return}
  if(plateKey!==key){
    backdrop.canvas.width=width;backdrop.canvas.height=H+8
    backdrop.fillStyle='#070911';backdrop.fillRect(0,0,width,H+8)
    const h=image.naturalHeight/(id===4||id===5?2:1)
    // Filter the painted source once, before indexing it to the native grid.
    backdrop.imageSmoothingQuality='high'
    backdrop.save()
    if(duskTints[id]){backdrop.translate(width,0);backdrop.scale(-1,1)}
    backdrop.drawImage(image,0,id===5?h:0,image.naturalWidth,h,0,0,width,height)
    if(duskTints[id]){
      backdrop.globalCompositeOperation='color';backdrop.globalAlpha=.72
      backdrop.fillStyle=duskTints[id];backdrop.fillRect(0,0,width,height)
    }
    backdrop.restore()
    inkLayer(backdrop,true)
    plateKey=key
  }
  present(backdrop,(W-width)/2+clamp(pan,(W-width)/2,(width-W)/2),-4)
}

// Seven-row bitmap font. Columns are stored top bit first, with a one-pixel gap.
const glyphs={}
function letters(chars,columns){
  columns.split(' ').forEach((hex,i)=>glyphs[chars[i]]=hex.match(/../g).map(v=>parseInt(v,16)))
}
letters('ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  '3f4848483f 7f49494936 3e41414122 7f4141221c 7f49494941 7f48484840 3e4145492e 7f0808087f 417f41 0201417e 7f08142241 7f01010101 7f2010207f 7f1008047f 3e4141413e 7f48484830 3e4145423d 7f484c4a31 3149494946 40407f4040 7e0101017e 7c0201027c 7f0204027f 6314081463 6010081060 4345495161')
letters('0123456789','3e4549513e 21417f0101 2345494931 2241494936 0c14247f04 7249494946 3e49494926 4047485060 3649494936 324949493e')
letters(" .,:·/+-!?%[]'<>→←◆○□×“”", '0000 01 0102 14 08 030c3060 081c08 080808 7d 2040454830 6214081323 7f41 417f 60 081422 221408 08082a1c08 081c2a0808 081c3e1c08 1c22414141221c 7f41414141417f 2214081422 30603060 60306030')
const glyph=ch=>glyphs[ch]||glyphs['?']
function lettering(value){
  return String(value).toUpperCase().replaceAll('’',"'").replaceAll('−','-').replaceAll('‹','<').replaceAll('›','>')
}
function measure(value){
  let width=0
  for(const ch of lettering(value))width+=glyph(ch).length+1
  return width-1
}
function textAt(value,x,y,size,color='#fff1c2',align='center'){
  const m=c.getTransform(),label=lettering(value)
  const scale=m.a===1&&size>=14?2:1
  const width=measure(label)*scale
  let left=Math.round(x*m.a+m.e-(align==='left'?0:align==='right'?width:width/2))
  const top=Math.round(y*m.d+m.f)-7*scale
  c.save();c.resetTransform()
  for(const shadow of [1,0]){
    let u=left
    c.fillStyle=shadow?'#070911':color
    for(const ch of label){
      for(const bits of glyph(ch)){
        for(let j=0;j<7;j++)if(bits&(64>>j))c.fillRect(u,top+j*scale+shadow,scale,scale)
        u+=scale
      }
      u+=scale
    }
  }
  c.restore()
}
