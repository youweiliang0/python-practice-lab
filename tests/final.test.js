import test from 'node:test';
import assert from 'node:assert/strict';
import {TOPICS} from '../src/data.js';
import {rowsForExport,makeCSV,makeJSON} from '../src/export.js';

test('all final beginner lessons contain guided explanation and variation',()=>{
  assert.equal(TOPICS.length,3);
  for(const topic of TOPICS){
    assert.ok(topic.objective && topic.intro && topic.example && topic.takeaway);
    assert.ok(topic.walkthrough.length>=3);
    assert.ok(topic.variationCode && topic.selfCheck && topic.selfCheckPrompt);
  }
});
test('CSV and JSON carry optional usability data',()=>{
  const state={scores:null,postScores:null,answers:{},postAnswers:null,progress:{},evaluation:{sus:[4,2,4,2,4,2,4,2,4,2],helpful:'Clear lessons',clear:'',suggestions:'More questions'}};
  const csv=makeCSV(state),json=JSON.parse(makeJSON(state));
  assert.match(csv,/usability_sus/);
  assert.match(csv,/usability_score/);
  assert.match(csv,/usability_comment/);
  assert.match(csv,/Clear lessons/);
  assert.equal(json.usability.susScore,75);
  assert.equal(rowsForExport(state).filter(r=>r.recordType==='usability_sus').length,10);
});
test('CSV protects against spreadsheet formula injection in free text',()=>{
  const state={progress:{},evaluation:{sus:Array(10).fill(null),helpful:'=HYPERLINK("bad")'}};
  const csv=makeCSV(state);
  assert.ok(csv.includes("'=HYPERLINK"));
});
