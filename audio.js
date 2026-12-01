// Spanish examples ship as local MP3 files. No speech service runs at playback time.
const manifest=await fetch('./assets/audio/manifest.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
const dialogueManifest=await fetch('./assets/audio/dialogue-voices.json').then(r=>r.ok?r.json():{}).catch(()=>({}));
const key=text=>String(text).normalize('NFC').toLocaleLowerCase('es').replace(/[¿¡?!.,;:…"“”‘’()]/g,'').replace(/\s+/g,' ').trim();
const clips=new Map(Object.entries(manifest).map(([text,file])=>[key(text),file]));
const speakerClips=new Map(Object.entries(dialogueManifest.clips||{}).map(([speaker,lines])=>[speaker,new Map(Object.entries(lines).map(([text,file])=>[key(text),file]))]));
const fragments=[...clips].sort((a,b)=>b[0].length-a[0].length);
let playbackToken=0,media;
export const spanishVoices=()=>('speechSynthesis' in window?window.speechSynthesis.getVoices().filter(v=>/^es[-_]/i.test(v.lang)):[]);
function player(){if(!media){media=new Audio();media.hidden=true;media.dataset.sampleAudio='true';media.preload='auto';document.body.append(media);}return media;}
function audioError(message){window.dispatchEvent(new CustomEvent('trail-audio-error',{detail:message}));}
export function stopSpeech(){playbackToken++;if(media){media.pause();media.removeAttribute('src');media.load();}window.speechSynthesis?.cancel();window.dispatchEvent(new CustomEvent('trail-audio',{detail:{playing:false,index:-1}}));}
export function pathsFor(text,speaker=''){
 const named=speakerClips.get(speaker),exact=named?.get(key(text));
 if(exact)return [exact];
 // Do not silently replace a named female character with the generic voice.
 if(named)return null;
 let rest=key(text),paths=[];if(clips.has(rest))return [clips.get(rest)];
 while(rest){const found=fragments.find(([phrase])=>rest===phrase||rest.startsWith(phrase+' '));if(!found)return null;paths.push(found[1]);rest=rest.slice(found[0].length).trim();}
 return paths.length?paths:null;
}
export function speak(lines,{slow=false,start=0,single=false,voiceURI=''}={}){
 stopSpeech();const token=playbackToken,original=Array.isArray(lines)?lines:[lines],voices=spanishVoices();
 const selected=original.slice(start,single?start+1:undefined).map((line,i)=>({text:typeof line==='string'?line:line.es,speaker:typeof line==='string'?'':line.speaker||'',index:start+i}));
 const local=selected.flatMap(line=>{const paths=pathsFor(line.text,line.speaker);return paths?paths.map(file=>({file,index:line.index,speaker:line.speaker})): [{missing:true}];});
 if((!voiceURI||selected.some(line=>line.speaker))&&local.length&&local.every(x=>!x.missing)){
  const audio=player();let at=0;
  const play=()=>{if(token!==playbackToken)return;if(at>=local.length){stopSpeech();return;}const item=local[at];audio.src='./assets/audio/'+item.file;audio.playbackRate=slow?.78:1;audio.preservesPitch=true;
   audio.onended=()=>{if(token===playbackToken){at++;play();}};
   audio.onerror=()=>{if(token===playbackToken){stopSpeech();audioError('This sample could not load. Try again or open the transcript.');}};
   audio.play().then(()=>{if(token===playbackToken)window.dispatchEvent(new CustomEvent('trail-audio',{detail:{playing:true,index:item.index,total:original.length,source:'local',speaker:item.speaker}}));}).catch(()=>{if(token===playbackToken){stopSpeech();audioError('Tap Play again to start audio, or use the transcript.');}});
  };play();return true;
 }
 if(!voices.length){audioError('This custom phrasing needs a Spanish device voice. You can hear the prepared examples and use the transcript.');return false;}
 if(selected.some(line=>speakerClips.has(line.speaker))){audioError('This character’s recording could not load. Please reload the page and try again.');return false;}
 let at=0;const voice=voices.find(v=>v.voiceURI===voiceURI)||voices.find(v=>v.lang.toLowerCase()==='es-mx')||voices.find(v=>/es-us|es-co|es-ar/i.test(v.lang))||voices[0];
 const play=()=>{if(token!==playbackToken)return;if(at>=selected.length){stopSpeech();return;}const line=selected[at],u=new SpeechSynthesisUtterance(line.text);u.lang=voice.lang;u.voice=voice;u.rate=slow?.73:.9;
  window.dispatchEvent(new CustomEvent('trail-audio',{detail:{playing:true,index:line.index,total:original.length,source:'device'}}));
  u.onend=()=>{if(token===playbackToken){at++;play();}};
  u.onerror=e=>{if(token===playbackToken&&!['interrupted','canceled'].includes(e.error)){stopSpeech();audioError('Audio could not play. Try again or open the transcript.');}};
  window.speechSynthesis.speak(u);
 };play();return true;
}
let dbPromise;
function recordingDB(){if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{const request=indexedDB.open('boulder-speaking',1);request.onupgradeneeded=()=>request.result.createObjectStore('takes',{keyPath:'id'});request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});return dbPromise;}
export async function putTake(record){const db=await recordingDB();return new Promise((resolve,reject)=>{const tx=db.transaction('takes','readwrite');tx.objectStore('takes').put(record);tx.oncomplete=()=>resolve(record);tx.onerror=()=>reject(tx.error);});}
export async function getTake(id){const db=await recordingDB();return new Promise((resolve,reject)=>{const r=db.transaction('takes').objectStore('takes').get(id);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
export async function deleteTake(id){const db=await recordingDB();return new Promise((resolve,reject)=>{const tx=db.transaction('takes','readwrite');tx.objectStore('takes').delete(id);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
export async function clearTakes(){const db=await recordingDB();return new Promise((resolve,reject)=>{const tx=db.transaction('takes','readwrite');tx.objectStore('takes').clear();tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);});}
let recorder,stream,chunks=[],began,recordingTimer;
export function isRecording(){return recorder?.state==='recording';}
export async function startRecording(onComplete,onTick){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Recording is not available in this browser. You can still use the text rehearsal.');
  stopSpeech();stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks=[];
  const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(x=>MediaRecorder.isTypeSupported(x));recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{});
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};began=Date.now();
  recorder.onstop=()=>{clearInterval(recordingTimer);const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});const seconds=Math.max(1,Math.round((Date.now()-began)/1000));stream.getTracks().forEach(t=>t.stop());onComplete({blob,seconds});};
  recorder.start();onTick(0);recordingTimer=setInterval(()=>{const seconds=Math.floor((Date.now()-began)/1000);onTick(seconds);if(seconds>=120)stopRecording();},1000);
}
export function stopRecording(){if(recorder?.state==='recording')recorder.stop();}
