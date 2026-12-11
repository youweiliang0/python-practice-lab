import {TOPICS} from './data.js';
import {comparison,scoreSUS} from './assessment.js';

const esc=value=>{let x=value==null?'':typeof value==='object'?JSON.stringify(value):String(value);if(typeof value==='string' && /^[\t\r\n ]*[=+@-]/.test(x))x="'"+x;return /[",\n\r]/.test(x)?'"'+x.replace(/"/g,'""')+'"':x};
export function rowsForExport(state){
 const result=[];
 const cmp=state.postAnswers?comparison(state.answers,state.postAnswers):null;
 for(const t of TOPICS){
  const progress=state.progress?.[t.id];
  result.push({recordType:'topic_summary',topic:t.id,questionId:'',correct:'',hintUsed:'',level:progress?.level??'',timestamp:'',durationSeconds:'',diagnosticScore:state.scores?.[t.id]??'',postScore:state.postScores?.[t.id]??'',gain:cmp?.gains[t.id]??''});
  for(const a of progress?.attempts||[]){result.push({recordType:'practice_attempt',topic:t.id,questionId:a.questionId,correct:a.correct,hintUsed:a.hintUsed,level:a.level,timestamp:a.at,durationSeconds:a.durationSeconds??'',diagnosticScore:'',postScore:'',gain:''})}
 }
 if(state.evaluation){
  const e=state.evaluation;
  for(let i=0;i<10;i++){
   if(e.sus?.[i]!=null)result.push({recordType:'usability_sus',questionId:`sus_${i+1}`,response:e.sus[i]});
  }
  const susTotal=scoreSUS(e.sus);
  if(susTotal!==null)result.push({recordType:'usability_score',response:susTotal});
  for(const [name,value] of [['what_worked_well',e.helpful],['what_was_confusing',e.clear],['suggested_improvements',e.suggestions]]){
   if(value)result.push({recordType:'usability_comment',questionId:name,response:value});
  }
 }
 return result;
}
export function makeCSV(state){
 const columns=['recordType','topic','questionId','correct','hintUsed','level','timestamp','durationSeconds','diagnosticScore','postScore','gain','response'];
 return '\uFEFF'+[columns.join(','),...rowsForExport(state).map(r=>columns.map(c=>esc(r[c])).join(','))].join('\r\n')+'\r\n';
}
export function makeJSON(state){
 return JSON.stringify({formatVersion:1,exportedAt:new Date().toISOString(),diagnostic:{answers:state.answers,scores:state.scores,completedAt:state.diagnosticCompletedAt||null},postAssessment:{answers:state.postAnswers,scores:state.postScores,completedAt:state.postCompletedAt||null},scoreComparison:state.postAnswers?comparison(state.answers,state.postAnswers):null,practice:state.progress,usability:state.evaluation?{...state.evaluation,susScore:scoreSUS(state.evaluation.sus)}:null},null,2);
}
