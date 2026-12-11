export const LEVELS = ['Beginner','Intermediate','Advanced'];
export const levelForScore = n => n <= 1 ? 0 : n <= 3 ? 1 : 2;
export function newTopicState(level=0){return {level,attempts:[],recent:[],wrongStreak:0,usedIds:[],message:'Starting level chosen from your diagnostic.'};}
export function applyAnswer(state,{correct,hintUsed,questionId,durationSeconds=null}){
  const attempts=[...state.attempts,{correct,hintUsed,questionId,level:state.level,at:new Date().toISOString(),durationSeconds}];
  // A hint-assisted answer is logged but does not affect promotion or incorrect streaks.
  if(hintUsed)return {...state,attempts,usedIds:[...state.usedIds,questionId],message:'Hint-assisted answer recorded. Your level stays the same.'};
  const recent=[...state.recent,correct].slice(-4);
  const wrongStreak=correct?0:state.wrongStreak+1;
  const base={...state,attempts,recent,wrongStreak,usedIds:[...state.usedIds,questionId]};
  if(wrongStreak>=2){
    const next=Math.max(0,state.level-1);
    return {...base,level:next,recent:[],wrongStreak:0,message:next<state.level?'Two incorrect answers in a row: moving down one level for more practice.':'Two incorrect answers in a row: staying at Beginner and reviewing the explanation.'};
  }
  // Only evaluate when four unassisted answers at the same level have been received.
  if(recent.length===4 && recent.filter(Boolean).length>=3){
    const next=Math.min(2,state.level+1);
    return {...base,level:next,recent:[],wrongStreak:0,message:next>state.level?'At least 3 of your last 4 unassisted answers were correct: moving up one level.':'Strong work! You are already at Advanced.'};
  }
  return {...base,message:correct?'Correct answer recorded. Keep practicing to build your streak.':'Try the explanation and another question.'};
}
export function pickQuestion(bank,topic,state){
 const options=bank.filter(q=>q.topic===topic&&q.level===state.level);
 const unseen=options.filter(q=>!state.usedIds.includes(q.id));
 // Reuse after exhausting this level; avoid showing the last question twice in a row.
 const pool=unseen.length?unseen:options.filter(q=>q.id!==state.attempts.at(-1)?.questionId);
 return (pool.length?pool:options)[0]||null;
}
export function exportTopicSummary(progress){return Object.fromEntries(Object.entries(progress).map(([k,v])=>[k,{level:LEVELS[v.level],attempts:v.attempts.length,unassistedCorrect:v.attempts.filter(a=>a.correct&&!a.hintUsed).length,hintAssisted:v.attempts.filter(a=>a.hintUsed).length}]))}
