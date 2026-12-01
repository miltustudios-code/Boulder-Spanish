export const DATA_FIELDS=['activities','extension_items','fresh_check','review_items','assigned_followup'];
export const allQuestions=l=>DATA_FIELDS.flatMap(k=>l[k]||[]);
export function normalise(value){return String(value??'').normalize('NFC').toLocaleLowerCase('es').replace(/[¿¡?!.,;:…"“”‘’()]/g,'').replace(/\s+/g,' ').trim();}
export function evaluate(q,response){
  if(q.type==='single_choice')return {correct:response===q.correct_option_id,orthography:false,feedback:response===q.correct_option_id?q.feedback_correct:q.feedback_by_option?.[response]||'Compare your choice with the example and try again.'};
  const n=normalise(response);
  if((q.accepted_answers||[]).some(x=>normalise(x)===n))return {correct:true,orthography:false,feedback:q.feedback_correct};
  if((q.accepted_with_orthography_feedback||[]).some(x=>normalise(x)===n))return {correct:true,orthography:true,feedback:`The meaning is right. Notice the spelling in “${q.correct_display}”. ${q.feedback_correct}`};
  const known=Object.entries(q.feedback_by_response||{}).find(([key])=>normalise(key)===n);
  return {correct:false,needsReview:!known&&n.split(' ').length>2,orthography:false,feedback:known?.[1]||q.feedback_other||'Compare the intended meaning with the model, then try a different example.'};
}
export function questionKey(qid,context=''){return context?`${qid}@${context}`:qid;}
export function evidence(attempts={}){
  const entries=Object.values(attempts).filter(x=>x.attempts?.length);
  return {tried:entries.length,independent:entries.filter(x=>x.attempts[0].correct&&!x.attempts[0].supported&&!x.attempts[0].repeat).length,supported:entries.filter(x=>x.completed&&(x.attempts[0].supported||!x.attempts[0].correct)).length,completed:entries.filter(x=>x.completed).length};
}
export function lessonEvidence(l,store){const ids=new Set(allQuestions(l).map(x=>x.id)),grouped={};for(const [key,value] of Object.entries(store.answers||{})){const id=key.split('@')[0];if(!ids.has(id))continue;const r=grouped[id]||(grouped[id]={attempts:[],completed:false});r.attempts.push(...value.attempts);r.completed ||= value.completed;}for(const v of Object.values(grouped))v.attempts.sort((a,b)=>a.at-b.at);return evidence(grouped);}
export function phaseItems(l,stage,phase){const ids=new Set(stage.activity_ids);return allQuestions(l).filter(q=>ids.has(q.id)&&(phase==='listen'?q.phase.startsWith('listen'):phase==='read'?q.phase.startsWith('read'):!q.phase.startsWith('listen')&&!q.phase.startsWith('read')));}
export function nextStage(l,store){return l.stages.find(s=>!store.stages?.[s.id]?.finishedAt)||l.stages[0];}
export function resumeLesson(l,store){
  const [,lessonId,stageId,step]=String(store.lastRoute||'').split('/');
  const stage=l.stages.find(s=>s.id===`${l.id}-${stageId}`);
  if(lessonId===l.id&&stage&&!store.stages?.[stage.id]?.finishedAt&&['goal','listen','notice','practice','read','write','speak','check','finish'].includes(step))return store.lastRoute;
  return `lesson/${l.id}/${nextStage(l,store).id.slice(-1)}/goal`;
}
export function reviewQuestions(l,store){
  let stages=l.stages.filter(s=>store.stages?.[s.id]?.startedAt||store.stages?.[s.id]?.finishedAt);if(!stages.length)stages=[l.stages[0]];
  const ids=[...new Set(stages.flatMap(s=>s.review_ids))];
  const count=id=>Object.entries(store.answers||{}).filter(([key,r])=>key.split('@')[0]===id&&r.attempts?.length).length;
  return l.review_items.filter(q=>ids.includes(q.id)).sort((a,b)=>count(a.id)-count(b.id)).slice(0,4);
}
export function reviewSchedule(l,store,time=Date.now()){
  const finished=l.stages.map(s=>store.stages?.[s.id]?.finishedAt||0).filter(Boolean);
  if(!finished.length)return {due:false,dueAt:null,reviews:0};
  const base=Math.max(...finished),history=(store.reviews?.[l.id]||[]).filter(t=>t>=base).sort((a,b)=>a-b);
  const days=[1,3,7,7][Math.min(history.length,3)],dueAt=(history.at(-1)||base)+days*86400000;
  return {due:time>=dueAt,dueAt,reviews:history.length};
}
export function supportNeeded(l,store){
  const found=new Map();
  for(const q of allQuestions(l)){
    const records=Object.entries(store.answers||{}).filter(([k])=>k.split('@')[0]===q.id).map(([,v])=>v);
    if(records.some(r=>r.attempts?.length&&(!r.attempts[0].correct||r.attempts[0].supported)))for(const tag of q.skill_tags)found.set(tag,(found.get(tag)||0)+1);
  }
  return [...found].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]);
}
