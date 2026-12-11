import test from 'node:test';
import assert from 'node:assert/strict';
import {TOPICS,DIAGNOSTIC} from '../src/data.js';
import {POST_ASSESSMENT,gradeAssessment,comparison,scoreSUS,SUS_ITEMS} from '../src/assessment.js';
import {makeCSV,makeJSON,rowsForExport} from '../src/export.js';

test('post-assessment has 12 distinct questions distributed across 3 objectives',()=>{
 assert.equal(POST_ASSESSMENT.length,12);
 const ids=new Set(POST_ASSESSMENT.map(q=>q.id));assert.equal(ids.size,12);
 for(const t of TOPICS)assert.equal(POST_ASSESSMENT.filter(q=>q.topic===t.id).length,4);
 for(const q of POST_ASSESSMENT){assert.equal(q.answers.length,4);assert.ok(q.correct>=0&&q.correct<4);assert.ok(!DIAGNOSTIC.some(d=>d.code===q.code && d.topic===q.topic));}
});
test('scores correct, wrong, unanswered and topic breakdown',()=>{
 const answers=Object.fromEntries(POST_ASSESSMENT.map(q=>[q.id,q.correct]));
 let r=gradeAssessment(POST_ASSESSMENT,answers);assert.equal(r.total,12);assert.deepEqual(Object.values(r.byTopic),[4,4,4]);
 answers['post-v1']=-1;r=gradeAssessment(POST_ASSESSMENT,answers);assert.equal(r.total,11);assert.equal(r.byTopic.variables,3);
});
test('individual pre/post gains can be positive or negative',()=>{
 const before=Object.fromEntries(DIAGNOSTIC.map(q=>[q.id,q.correct]));
 const after=Object.fromEntries(POST_ASSESSMENT.map(q=>[q.id,q.correct]));
 after['post-c1']=-1;const result=comparison(before,after);
 assert.equal(result.before.total,12);assert.equal(result.after.total,11);assert.equal(result.totalGain,-1);assert.equal(result.gains.conditions,-1);
});
test('SUS scoring handles all ten responses and incomplete survey',()=>{
 assert.equal(SUS_ITEMS.length,10);assert.equal(scoreSUS([5,1,5,1,5,1,5,1,5,1]),100);
 assert.equal(scoreSUS([1,5,1,5,1,5,1,5,1,5]),0);assert.equal(scoreSUS([3,3,3,3,3,3,3,3,3,3]),50);
 assert.equal(scoreSUS([5,1]),null);
});
test('CSV escaping and JSON export include assessment and practice logs',()=>{
 const state={answers:{},scores:{variables:1,conditions:2,loops:3},postAnswers:null,postScores:null,progress:{loops:{level:1,attempts:[{questionId:'q,1',correct:true,hintUsed:false,level:1,at:'2026-11-25T00:00:00Z',durationSeconds:5}]}}};
 const csv=makeCSV(state);assert.match(csv,/"q,1"/);assert.ok(csv.startsWith('\uFEFF'));assert.equal(rowsForExport(state).length,4);
 const data=JSON.parse(makeJSON(state));assert.equal(data.practice.loops.attempts.length,1);assert.equal(data.scoreComparison,null);
});
