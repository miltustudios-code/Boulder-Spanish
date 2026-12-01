export const stageGoals={
 'L1-A':['Introduce yourself by name.','Give your origin and current place of residence.','Ask a classmate their name and origin.'],
 'L1-B':['Add work or study to your introduction.','Say which languages you speak.','Link a few useful statements in your own introduction.'],
 'L1-C':['Explain why you are learning Spanish.','Connect your background, work and learning purpose.','Ask a follow-up question to keep the conversation going.'],
 'L2-A':['Say who you are or what you do.','Describe how you feel today.','Say where you are now.'],
 'L2-B':['Describe a usual personal trait.','Contrast that trait with how you feel today.','Give a reason using porque.'],
 'L2-C':['Describe another person or a group.','Match singular and plural forms in context.','Connect identity, feeling and location in a short description.'],
 'L3-A':['Suggest an activity and say what you prefer.','Give a reason for your choice.','Propose a time for the activity.'],
 'L3-B':['Respond when a proposed time does not work.','Suggest another time and a meeting place.','Reach a plan with a partner.'],
 'L3-C':['Explain why a plan needs to change.','Ask for clarification of the time or place.','Confirm the revised plan clearly.']
};
export const builderPrompts={
 'L1-A':'Choose a name, an origin and a residence. Build three statements, then try saying them without looking.',
 'L1-B':'Add work or study and languages to your introduction. Choose the phrases that fit your real or invented details.',
 'L1-C':'Connect your background with a reason for learning Spanish. Finish with a question for the other person.',
 'L2-A':'Build a description with three kinds of information: identity, today’s feeling and current location.',
 'L2-B':'Contrast your usual character with how you feel today. Choose a reason to explain the difference.',
 'L2-C':'Describe Ana and Marta together. Then add a statement about your own group, paying attention to plural forms.',
 'L3-A':'Choose an activity, a reason and a time. Say the proposal aloud before asking what your partner prefers.',
 'L3-B':'Your partner has class until five, so four o’clock will not work. Offer a later time and a clear meeting place.',
 'L3-C':'You agreed to visit the museum, but it is closed. Choose a new plan, ask a question to clarify the details and confirm the agreement.'
};
export function stageRoleplays(l,st){
 const n=st.id.slice(-1),turns=l.roleplay_turns;
 if(l.id==='L1')return n==='A'?turns.slice(0,2):n==='B'?[...turns.slice(0,3),{partner:'¿Qué idiomas hablas?',function:'Say which languages you speak.',model:'Hablo inglés y un poco de español.'}]:turns;
 if(l.id==='L2')return n==='A'?[
  {partner:'¿Trabajas o estudias?',function:'Give your role or occupation.',model:'Soy estudiante.'},
  {partner:'¿Cómo estás hoy?',function:'Describe your current feeling.',model:'Hoy estoy contenta.'},
  turns[2]
 ]:n==='B'?turns.slice(0,3):turns;
 return n==='A'?[turns[0],{partner:'¿A qué hora podemos ir?',function:'Suggest a time for the activity.',model:'Podemos ir a las cuatro.'}]:n==='B'?turns.slice(0,3):turns;
}
