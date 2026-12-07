(() => {
'use strict';
const $=id=>document.getElementById(id), input=$('mediaInput'), mediaList=$('mediaList'), video=$('videoPreview'), image=$('imagePreview'), empty=$('monitorEmpty');
let media=[], clips=[], selectedMedia=null, selectedClip=null, objectURL=null, filter='all', ai=null, ffmpeg=null, nextClip=1, zoom=10, undoStack=[];
const typeOf=f=>f.type.startsWith('video/')?'video':f.type.startsWith('image/')?'image':f.type.startsWith('audio/')?'audio':'other';
const fmt=n=>n<1048576?`${(n/1024).toFixed(0)} KB`:`${(n/1048576).toFixed(1)} MB`;
const status=t=>$('aiStatus').textContent=t, message=t=>$('timelineMessage').textContent=t;
function preview(m){selectedMedia=m;if(objectURL)URL.revokeObjectURL(objectURL);objectURL=URL.createObjectURL(m.file);video.pause();video.hidden=true;image.hidden=true;empty.hidden=true;if(m.type==='video'){video.src=objectURL;video.hidden=false;}else if(m.type==='image'){image.src=objectURL;image.hidden=false;}else{empty.hidden=false;empty.querySelector('h2').textContent='Audio selected';empty.querySelector('p').textContent='Audio is ready to add to an audio track.';} $('previewName').textContent=m.file.name;$('propertyName').textContent=m.file.name;$('propertyType').textContent=m.type.toUpperCase();$('propertySize').textContent=fmt(m.file.size);renderMedia();}
function renderMedia(){mediaList.replaceChildren();let list=media.filter(m=>filter==='all'||m.type===filter);$('mediaCount').textContent=media.length;if(!list.length){let e=document.createElement('div');e.className='empty';e.textContent='No media imported yet.';mediaList.append(e);return;}for(let m of list){let row=document.createElement('div');row.className='media-item'+(m===selectedMedia?' selected':'');row.draggable=true;row.dataset.id=m.id;let icon=document.createElement('div');icon.className='media-icon';icon.textContent=m.type==='video'?'▶':m.type==='image'?'▧':'♫';let meta=document.createElement('div');meta.className='media-meta';let name=document.createElement('div');name.className='media-name';name.textContent=m.file.name;let info=document.createElement('div');info.className='media-type';info.textContent=`${m.type.toUpperCase()} · ${fmt(m.file.size)}`;meta.append(name,info);let add=document.createElement('button');add.className='add-media';add.textContent='Add';add.onclick=e=>{e.stopPropagation();addClip(m)};row.append(icon,meta,add);row.onclick=()=>preview(m);row.ondragstart=e=>e.dataTransfer.setData('media-id',m.id);mediaList.append(row);}}
function lane(kind){return [...document.querySelectorAll('.track-lane')].find(x=>x.dataset.kind===kind)}
function saveUndo(){undoStack.push(clips.map(c=>({id:c.id,media:c.media,kind:c.kind,start:c.start,end:c.end,lane:c.lane})));if(undoStack.length>30)undoStack.shift();}
function layoutClip(c){const duration=Math.max(.5,(c.end??c.media.duration??10)-c.start);c.el.style.left=(c.start*zoom)+'px';c.el.style.width=Math.max(48,duration*zoom)+'px';c.el.title=`${c.media.file.name} · ${c.start.toFixed(1)}s–${(c.end??c.media.duration??10).toFixed(1)}s`;}
function addClip(m,target){let kind=m.type==='audio'?'audio':'video';target=target||lane(kind);if(!target||target.dataset.kind!==kind){message('Audio must be placed on an audio track; video/images on video tracks.');return;}saveUndo();let c={id:nextClip++,media:m,kind,start:0,end:m.duration||null,lane:target};let el=document.createElement('button');el.type='button';el.className='clip'+(kind==='audio'?' audio':'');el.textContent=m.file.name;el.onclick=()=>selectClip(c);el.draggable=true;el.ondragstart=e=>e.dataTransfer.setData('clip-id',String(c.id));c.el=el;target.append(el);clips.push(c);layoutClip(c);selectClip(c);message(`Added ${m.file.name}`);}
function selectClip(c){selectedClip=c;selectedMedia=c.media;document.querySelectorAll('.clip').forEach(e=>e.classList.toggle('selected',e===c.el));preview(c.media);$('trimIn').value=c.start;$('trimOut').value=c.end??(c.media.duration||0);}
function addTrack(kind){let row=document.createElement('div');row.className='track';row.dataset.kind=kind;let n=[...document.querySelectorAll('.track')].filter(x=>x.dataset.kind===kind).length+1;let label=document.createElement('div');label.className='track-label';let b=document.createElement('b');b.textContent=(kind==='video'?'V':'A')+n;let s=document.createElement('span');s.textContent=(kind==='video'?'Video ':'Audio ')+n;label.append(b,s);let l=document.createElement('div');l.className='track-lane'+(kind==='audio'?' audio-lane':'');l.dataset.kind=kind;row.append(label,l);$('trackList').append(row);enableDrop(l);}
function enableDrop(l){l.ondragover=e=>{e.preventDefault();l.classList.add('drag-over')};l.ondragleave=()=>l.classList.remove('drag-over');l.ondrop=e=>{e.preventDefault();l.classList.remove('drag-over');let m=media.find(x=>x.id===e.dataTransfer.getData('media-id'));if(m)addClip(m,l);};}
function removeClip(){if(!selectedClip)return status('Select a clip first.');saveUndo();selectedClip.el.remove();clips=clips.filter(c=>c!==selectedClip);selectedClip=null;message('Selected clip deleted.');}
function splitClip(){if(!selectedClip)return status('Select a timeline clip first.');let c=selectedClip,duration=c.media.duration||video.duration||10,at=video.currentTime||duration*Number($('playhead').value)/100, end=c.end??duration;if(at<=c.start+.05||at>=end-.05)return status('Move playhead inside the selected clip.');saveUndo();let second={...c,id:nextClip++,start:at,el:null};c.end=at;layoutClip(c);let el=document.createElement('button');el.type='button';el.className=c.el.className;el.textContent=c.media.file.name+' (2)';el.onclick=()=>selectClip(second);second.el=el;second.lane.append(el);clips.push(second);layoutClip(second);selectClip(second);message('Clip split.');}
input.onchange=()=>{for(let f of input.files){let t=typeOf(f);if(t==='other')continue;let m={id:'m'+(media.length+1),file:f,type:t,duration:0};media.push(m);if(t==='video'||t==='audio'){let u=URL.createObjectURL(f),el=document.createElement(t);el.preload='metadata';el.onloadedmetadata=()=>{m.duration=el.duration;URL.revokeObjectURL(u)};el.src=u;}}renderMedia();input.value='';};
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');filter=t.dataset.filter;renderMedia();});
document.querySelectorAll('.track-lane').forEach(enableDrop);$('addVideoTrack').onclick=()=>addTrack('video');$('addAudioTrack').onclick=()=>addTrack('audio');$('duplicateClip').onclick=()=>{if(!selectedClip)return status('Select a clip to duplicate.');saveUndo();const c=selectedClip,copy={...c,id:nextClip++,start:(c.end??c.media.duration??10),end:(c.end??c.media.duration??10)+(c.end-c.start),el:null};const el=document.createElement('button');el.type='button';el.className=c.el.className;el.textContent=c.media.file.name+' copy';el.onclick=()=>selectClip(copy);copy.el=el;copy.lane.append(el);clips.push(copy);layoutClip(copy);selectClip(copy);message('Clip duplicated.');};$('undoEdit').onclick=()=>{const snap=undoStack.pop();if(!snap)return status('Nothing to undo.');clips.forEach(c=>c.el.remove());clips=snap.map(x=>{const c={...x,el:document.createElement('button')};c.el.type='button';c.el.className='clip'+(c.kind==='audio'?' audio':'');c.el.textContent=c.media.file.name;c.el.onclick=()=>selectClip(c);c.lane.append(c.el);layoutClip(c);return c;});selectedClip=null;message('Last timeline change undone.');};$('clearTimeline').onclick=()=>{if(!clips.length)return;saveUndo();document.querySelectorAll('.track-lane').forEach(l=>l.replaceChildren());clips=[];selectedClip=null;message('Timeline cleared.');};$('deleteClip').onclick=removeClip;$('splitClip').onclick=splitClip;
$('applyTrim').onclick=()=>{if(!selectedClip)return status('Select a timeline clip first.');let a=Number($('trimIn').value),b=Number($('trimOut').value);if(a<0||b<=a)return status('Trim Out must be greater than Trim In.');saveUndo();selectedClip.start=a;selectedClip.end=b;layoutClip(selectedClip);message(`Trim applied: ${a.toFixed(1)}s – ${b.toFixed(1)}s`);};
$('playhead').oninput=()=>{if(video.duration)video.currentTime=video.duration*Number($('playhead').value)/100;};video.ontimeupdate=()=>{if(video.duration)$('playhead').value=video.currentTime/video.duration*100;};
$('timelineZoom').oninput=()=>{zoom=Number($('timelineZoom').value);clips.forEach(layoutClip);$('timeRuler').style.backgroundSize=(zoom*10)+'px 100%';};function setPreviewScale(v){v=Math.max(15,Math.min(100,Number(v)||50));$('previewScale').value=v;video.style.maxWidth=v+'%';video.style.maxHeight=Math.min(100,v+5)+'%';image.style.maxWidth=v+'%';image.style.maxHeight=Math.min(100,v+5)+'%';$('previewScaleLabel').textContent='PREVIEW · '+v+'%'+(v===50?' · FIT':'');}
$('previewScale').oninput=()=>setPreviewScale($('previewScale').value);
$('previewFit').onclick=()=>setPreviewScale(50);
setPreviewScale(50);
$('saveProject').onclick=()=>{let p={app:'VEXILON STUDIO AI',version:'1.0',media:media.map(m=>({name:m.file.name,type:m.type,size:m.file.size})),clips:clips.map(c=>({media:c.media.file.name,type:c.kind,trimIn:c.start,trimOut:c.end})),warning:'Manifest only: source media is not embedded. Re-import source files when reopening.'};download(new Blob([JSON.stringify(p,null,2)],{type:'application/json'}),'vexilon-project.json');};
function download(blob,name){let u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);}
async function loadFFmpeg(){if(ffmpeg?.loaded)return;const mod=await import('https://esm.sh/@ffmpeg/ffmpeg@0.12.15?bundle');const util=await import('https://esm.sh/@ffmpeg/util@0.12.2?bundle');const FFmpegClass=mod.FFmpeg;const toBlobURL=util.toBlobURL;ffmpeg=new FFmpegClass();ffmpeg.on('log',({message})=>{$('exportStatus').textContent=message.slice(-110)});let base='https://unpkg.com/@ffmpeg/core@0.12.10/dist/umd';await ffmpeg.load({coreURL:await toBlobURL(base+'/ffmpeg-core.js','text/javascript'),wasmURL:await toBlobURL(base+'/ffmpeg-core.wasm','application/wasm')});}
$('exportProject').onclick=async()=>{let items=clips.filter(c=>c.kind==='video'&&c.media.type==='video');if(!items.length){alert('Add at least one video clip to the timeline.');return;}try{$('exportProject').disabled=true;$('exportProject').textContent='Rendering…';await loadFFmpeg();let args=[];for(let i=0;i<items.length;i++){let c=items[i],fn=`input${i}.mp4`;await ffmpeg.writeFile(fn,new Uint8Array(await c.media.file.arrayBuffer()));args.push('-ss',String(c.start),'-to',String(c.end ?? c.media.duration ?? 999999),'-i',fn);}let filters=items.map((_,i)=>`[${i}:v:0]`).join('')+`concat=n=${items.length}:v=1:a=0[v]`;await ffmpeg.exec([...args,'-filter_complex',filters,'-map','[v]','-an','-c:v','libx264','-preset','ultrafast','-crf','23','-movflags','+faststart','output.mp4']);let data=await ffmpeg.readFile('output.mp4');download(new Blob([data.buffer],{type:'video/mp4'}),'vexilon-export.mp4');status('MP4 export complete.');}catch(e){status('Export failed: '+e.message);alert('MP4 export failed. Some source videos may lack audio or have incompatible codecs. Try one standard MP4 video.');}finally{$('exportProject').disabled=false;$('exportProject').textContent='Export';}}
async function importWebLLM(){
  let last;
  for(const url of ['https://esm.run/@mlc-ai/web-llm','https://esm.sh/@mlc-ai/web-llm?bundle']){
    try{return await import(url);}catch(e){last=e;}
  }
  throw new Error('Could not load the WebLLM library from either CDN. Check internet access, browser extensions and content blockers. '+(last?.message||''));
}
$('loadAI').onclick=async()=>{
  const btn=$('loadAI');
  try{
    if(!window.isSecureContext)throw Error('Secure context required. Open the editor on its https:// GitHub Pages address.');
    if(!navigator.gpu)throw Error('WebGPU is unavailable. Update Chrome/Edge, enable hardware acceleration and check that your graphics driver supports WebGPU. Basic editing commands remain available.');
    status('Checking graphics adapter…');
    const adapter=await navigator.gpu.requestAdapter();
    if(!adapter)throw Error('No compatible WebGPU graphics adapter was found.');
    const model=$('aiModel').value;
    btn.disabled=true;btn.textContent='Loading model…';$('aiEngineState').textContent='Checking GPU…';
    status('Loading the local AI engine. The first download may be around 1 GB or more. Keep this tab open.');
    const webllm=await importWebLLM();
    if(typeof webllm.CreateMLCEngine!=='function')throw Error('The AI library loaded but CreateMLCEngine was not found.');
    ai=await webllm.CreateMLCEngine(model,{
      initProgressCallback:(p)=>{const t=p?.text||p?.progressText||'Preparing local model…';status(t);$('aiEngineState').textContent='Loading…';}
    });
    $('aiEngineState').textContent='Ready · Local';
    btn.textContent='AI Model Loaded ✓';
    status('Local AI is ready. Try: “Add all videos to the timeline” or “Make a short edit from my selected clip”.');
  }catch(e){
    ai=null;$('aiEngineState').textContent='Not loaded';btn.textContent='Retry Load Free Local AI';
    status('AI could not start: '+(e?.message||String(e)));
  }finally{btn.disabled=false;}
};
function parseAIJSON(raw){
  const clean=String(raw||'').replace(/```(?:json)?/gi,'').trim();
  const a=clean.indexOf('{'),b=clean.lastIndexOf('}');
  if(a<0||b<a)throw Error('The local model did not return a valid action plan. Please rephrase your instruction.');
  return JSON.parse(clean.slice(a,b+1));
}
function runActions(actions){
  let applied=0;
  for(const a of actions){
    if(a.action==='add_all_videos'){
      const items=media.filter(m=>m.type==='video');
      for(const m of items){addClip(m);applied++;}
    }else if(a.action==='add_selected'){
      if(selectedMedia){addClip(selectedMedia);applied++;}
    }else if(a.action==='delete_selected'){
      if(selectedClip){removeClip();applied++;}
    }else if(a.action==='split_selected'){
      if(selectedClip){const before=clips.length;splitClip();if(clips.length>before)applied++;}
    }else if(a.action==='trim_selected'&&selectedClip){
      const [x,y]=String(a.value||'').split(',').map(Number);
      if(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>x){selectedClip.start=x;selectedClip.end=y;$('trimIn').value=x;$('trimOut').value=y;message(`AI applied trim: ${x}s–${y}s`);applied++;}
    }
  }
  return applied;
}
function basicCommand(prompt){
  const p=prompt.toLowerCase();
  if(/add (all )?(videos|video clips)|put all videos|add every video|saari videos|tamam videos|sab videos/.test(p))return [{action:'add_all_videos'}];
  if(/add (selected|this) (media|clip|file)|put (this|selected) (media|clip|file)|selected (media|clip|file) add|is ko timeline/.test(p))return [{action:'add_selected'}];
  if(/delete|remove|hatao|mita do/.test(p))return [{action:'delete_selected'}];
  if(/split|cut (the )?clip|clip ko divide/.test(p))return [{action:'split_selected'}];
  const m=p.match(/trim(?: the)?(?: selected)?(?: clip)?(?: from)?\s+(\d+(?:\.\d+)?)\s*(?:s|sec|seconds)?\s+(?:to|until|-)\s*(\d+(?:\.\d+)?)/);
  if(m)return [{action:'trim_selected',value:m[1]+','+m[2]}];
  return null;
}
$('prepareRequest').onclick=async()=>{let prompt=$('aiPrompt').value.trim();if(!prompt)return status('Enter an editing instruction.');try{let actions,messageText;if(ai){status('AI is interpreting your request…');let inventory=media.map(m=>({id:m.id,name:m.file.name,type:m.type}));let r=await ai.chat.completions.create({messages:[{role:'system',content:'You are the VEXILON STUDIO timeline editing planner. Return JSON only with shape {\"actions\":[{\"action\":\"add_all_videos\"|\"add_selected\"|\"delete_selected\"|\"split_selected\"|\"trim_selected\",\"value\":\"start,end for trim\"}],\"message\":\"short explanation\"}. Only choose actions that exist. Never claim to create captions, effects, transitions, music or render features because they are not implemented. If request cannot be done with these actions, return an empty actions array and explain the limitation.'},{role:'user',content:`Instruction: ${prompt}\nAvailable media: ${JSON.stringify(inventory)}\nSelected media: ${selectedMedia?.file.name||'none'}\nSelected clip: ${selectedClip?.media.file.name||'none'}`}],temperature:0.1,response_format:{type:'json_object'}});let plan=parseAIJSON(r.choices?.[0]?.message?.content);actions=Array.isArray(plan.actions)?plan.actions:[];messageText=plan.message||'Local AI plan received.';}else{actions=basicCommand(prompt);if(!actions){status('Command not recognized in basic mode. Load the free local AI model for natural-language instructions, or try: “add all videos”, “add selected media”, “split selected clip”, “delete selected clip”, or “trim selected clip from 2 to 8”.');return;}messageText='Basic editing command executed. Load the local AI model for broader natural-language understanding.';}let n=runActions(actions);status(n?`${messageText} (${n} action(s) applied.)`:'No action applied. Select the required media or timeline clip first.');}catch(e){status('AI request failed: '+e.message);}};
})();
