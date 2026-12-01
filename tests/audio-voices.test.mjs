import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url)));
const data=read('assets/learning-content.json'),manifest=read('assets/audio/manifest.json'),cast=read('assets/audio/dialogue-voices.json');
const events=[],players=[];
globalThis.fetch=async path=>({ok:true,json:async()=>path.includes('dialogue-voices')?cast:manifest});
globalThis.window={speechSynthesis:{getVoices:()=>[],cancel(){}},dispatchEvent:e=>events.push(e)};
globalThis.document={body:{append(){}}};
globalThis.Audio=class{constructor(){this.dataset={};players.push(this);}play(){return Promise.resolve();}pause(){}removeAttribute(){this.src='';}load(){}};
const {pathsFor,speak,stopSpeech}=await import('../audio.js');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('Every dialogue turn resolves to the correct cast recording',()=>{
 for(const l of data.lessons)for(const s of l.stages)for(const line of s.dialogue){
  const files=pathsFor(line.es,line.speaker);assert.ok(files?.length,`${s.id}: ${line.speaker}`);
  if(cast.speakers[line.speaker])assert.equal(files[0],cast.clips[line.speaker][line.es]);
 }
 assert.notEqual(cast.speakers.Ana.voice,cast.speakers.Marta.voice);
});
test('Identical text has separate female and male recordings',()=>{
 const text='¿Estudias español aquí?';assert.notDeepEqual(pathsFor(text,'Lucía'),pathsFor(text,'Ben'));
 assert.equal(pathsFor('not prepared','Lucía'),null,'A female character cannot silently use the generic male voice');
});
test('Full conversation changes files by speaker even with a saved device-voice preference',async()=>{
 const dialogue=data.lessons[0].stages[0].dialogue;
 assert.equal(speak(dialogue,{voiceURI:'previous-custom-voice'}),true);
 const player=players[0];await tick();
 for(let i=0;i<dialogue.length;i++){
  assert.ok(player.src.endsWith(pathsFor(dialogue[i].es,dialogue[i].speaker)[0]));
  const event=events.filter(e=>e.type==='trail-audio'&&e.detail.playing).at(-1);
  assert.equal(event.detail.speaker,dialogue[i].speaker);assert.equal(event.detail.index,i);
  player.onended();await tick();
 }
});
test('Single-line replay and slow mode retain the speaker and original line index',async()=>{
 const dialogue=data.lessons[0].stages[0].dialogue;
 speak(dialogue,{start:2,single:true,slow:true});await tick();
 const p=players[0];assert.equal(p.playbackRate,.78);assert.ok(p.src.includes('dialogue-daniela-'));
 assert.equal(events.filter(e=>e.type==='trail-audio'&&e.detail.playing).at(-1).detail.index,2);
 const callback=p.onended;stopSpeech();callback();await tick();assert.equal(p.src,'');
});
