export const subjects=[['yo','I'],['tú','you · informal singular'],['él / ella / usted','he / she / you · formal'],['nosotros / nosotras','we'],['ellos / ellas / ustedes','they / you · plural'],['vosotros / vosotras','you · informal plural, Spain']];
export const endings={ar:['o','as','a','amos','an','áis'],er:['o','es','e','emos','en','éis'],ir:['o','es','e','imos','en','ís']};
export const verbs=[['hablar','to speak'],['estudiar','to study'],['trabajar','to work'],['caminar','to walk'],['cocinar','to cook'],['escuchar','to listen'],['practicar','to practise'],['viajar','to travel'],['comer','to eat'],['beber','to drink'],['aprender','to learn'],['comprender','to understand'],['correr','to run'],['vender','to sell'],['vivir','to live'],['escribir','to write'],['abrir','to open'],['compartir','to share'],['recibir','to receive'],['subir','to go up']];
export function conjugate(v,s){const f=v.slice(-2);if(!endings[f]||!Number.isInteger(s)||s<0||s>5)throw new Error('Choose a regular infinitive and a subject.');return v.slice(0,-2)+endings[f][s];}
export const normalise=s=>String(s).normalize('NFC').toLocaleLowerCase('es').trim().replace(/[¿?¡!.,;:]/g,'').replace(/\s+/g,' ');
const unaccent=s=>s.replace(/[áéíóú]/g,c=>({á:'a',é:'e',í:'i',ó:'o',ú:'u'}[c]));
export function grade(answer,expected){const a=normalise(answer),b=normalise(expected);return {correct:a===b,accent:a!==b&&unaccent(a)===unaccent(b)};}
const cues=['yo','tú','ella','nosotros','ustedes','vosotras'];
const sentence=(id,verb,subject,text,en)=>({id,verb,subject,prompt:text,en,answer:conjugate(verb,subject),family:verb.slice(-2)});
export const drills=verbs.flatMap(([v],i)=>[i%5,(i+2)%5].map((s,n)=>sentence(`drill-${i}-${n}`,v,s,`${cues[s]} · ${v}`,'')));
export const contexts=[
 ['hablar',0,'Yo ___ español con mi vecina.','I speak Spanish with my neighbour.'],
 ['estudiar',1,'¿___ español los martes? (tú)','Do you study Spanish on Tuesdays?'],
 ['trabajar',2,'Mi hermana ___ en Boulder.','My sister works in Boulder.'],
 ['caminar',3,'Ana y yo ___ por el parque.','Ana and I walk through the park.'],
 ['cocinar',4,'Mis amigos ___ en casa.','My friends cook at home.'],
 ['beber',0,'No ___ café por la noche. (yo)','I do not drink coffee at night.'],
 ['comer',1,'¿Qué ___ después de clase? (tú)','What do you eat after class?'],
 ['aprender',2,'Usted ___ muy rápido.','You learn very quickly.'],
 ['comprender',3,'Nosotras ___ la pregunta.','We understand the question.'],
 ['correr',4,'Ellos ___ los domingos.','They run on Sundays.'],
 ['vivir',0,'___ cerca de la escuela. (yo)','I live near the school.'],
 ['escribir',1,'¿A quién ___? (tú)','Who do you write to?'],
 ['abrir',2,'La tienda ___ a las nueve.','The shop opens at nine.'],
 ['compartir',3,'Mi compañero y yo ___ los apuntes.','My classmate and I share the notes.'],
 ['recibir',4,'Ustedes ___ un mensaje cada semana.','You receive a message every week.']
].map((x,i)=>sentence(`context-${i}`,...x));
export const checkpoint=[
 ['practicar',0,'Yo ___ español cada día.','I practise Spanish every day.'],
 ['vender',1,'Tú ___ libros.','You sell books.'],
 ['escribir',2,'Usted ___ un correo.','You write an email.'],
 ['estudiar',3,'Lucía y yo ___ juntas.','Lucía and I study together.'],
 ['beber',4,'Mis amigos ___ agua.','My friends drink water.'],
 ['vivir',3,'Nosotros ___ en Colorado.','We live in Colorado.'],
 ['escuchar',2,'Mi hermano ___ música.','My brother listens to music.'],
 ['comprender',0,'No ___ la pregunta. (yo)','I do not understand the question.'],
 ['abrir',1,'¿___ la ventana? (tú)','Do you open the window?'],
 ['trabajar',4,'Ana y Pedro ___ en una escuela.','Ana and Pedro work in a school.'],
 ['comer',3,'¿Dónde ___ hoy? (nosotros)','Where do we eat today?'],
 ['compartir',4,'Ellas ___ una mesa.','They share a table.']
].map((x,i)=>sentence(`check-${i}`,...x));
export const builders=[
 {en:'We live in Boulder.',words:['Boulder','vivimos','en','Nosotros'],answer:'Nosotros vivimos en Boulder.'},
 {en:'I do not drink coffee.',words:['café','bebo','No'],answer:'No bebo café.'},
 {en:'Do you speak Spanish? (tú)',words:['español','hablas','¿Tú','?'],answer:'¿Tú hablas español?'},
 {en:'My friends eat at home.',words:['en','comen','amigos','casa','Mis'],answer:'Mis amigos comen en casa.'},
 {en:'Ana and I write emails.',words:['correos','y','escribimos','Ana','yo'],answer:'Ana y yo escribimos correos.'},
 {en:'You all study on Tuesdays. (ustedes)',words:['los','estudian','martes','Ustedes'],answer:'Ustedes estudian los martes.'}
];
export function recordAttempt(state,q,response,help=false){state.records ||= {};const r=state.records[q.id] ||= {attempts:[]};const result=grade(response,q.answer);r.attempts.push({response,help,...result,at:Date.now()});r.done ||= result.correct;r.lastCorrect=result.correct;return result;}
export function reviewItems(state){return [...drills,...contexts,...checkpoint].filter(q=>{const r=state.records?.[q.id],lastCheck=state.checksHistory?.at(-1);return (r?.attempts?.length&&(!r.lastCorrect||!r.attempts[0].correct||r.attempts[0].help))||(!r?.lastCorrect&&lastCheck?.answers?.[q.id]&&!grade(lastCheck.answers[q.id],q.answer).correct);});}
