// Optional offline asset build. Run from the repository root with kokoro-js
// 1.2.1 installed and FFmpeg available. Pass --all to regenerate every clip.
import {KokoroTTS} from 'kokoro-js'

import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import vm from 'node:vm'
const {chapters}=vm.runInNewContext(readFileSync('dist/story.js','utf8')+'\n;({chapters})')
const tts=await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'cpu'})
const ff=process.env.FFMPEG||'ffmpeg'
const roles=['bf_emma','bm_fable','af_heart','bm_george','bf_isabella','am_fenrir','af_nicole','bm_daniel','am_onyx','bf_lily']
const clips={}
// Only these performances carry over to the Flood Roads campaign.
for(const [id,role] of [[0,3],[1,4],[3,6],[4,8]]){
  clips['rage'+id]={role,text:chapters[id].defiance}
}
mkdirSync('dist/voices',{recursive:true})
const files={}
for(const [name,{role,text}] of Object.entries(clips)){
  const dest=files[name]='voices/'+name+'.mp3'
  if(!process.argv.includes('--all')&&existsSync('dist/'+dest))continue
  const wav=await tts.generate(text.replaceAll('Veyr','Vair').replaceAll('Nyx','Nix').replaceAll('Linn','Lynn').replaceAll('’',"'"),{voice:roles[role],speed:[.87,.94,.88,.83,.81,.80,.84,.92,.85,.87][role]})
  const pitch=[.95,1,1.02,.86,.96,.83,.90,.96,.91,1.04][role]
  const effect=role===2||role>=3&&role!==7?'aecho=0.85:0.84:80|165:0.24|0.13,':''
  execFileSync(ff,['-v','error','-y','-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-af','asetrate='+Math.round(24000*pitch)+',aresample=24000,'+effect+'highpass=f=65,loudnorm=I=-17:TP=-2:LRA=8','-ar','24000','-b:a','72k','dist/'+dest],{input:Buffer.from(wav.audio.buffer,wav.audio.byteOffset,wav.audio.byteLength)})
  console.log(name,roles[role],wav.audio.length/24000)
}
writeFileSync('dist/lines.js','const voiceFiles='+JSON.stringify(files,null,2)+'\n')
