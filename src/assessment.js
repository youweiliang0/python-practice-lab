import {DIAGNOSTIC, TOPICS} from './data.js';

// Matched by learning objective and format, but different from the diagnostic items.
export const POST_ASSESSMENT = [
 {id:'post-v1',topic:'variables',prompt:'What is printed?',code:'count = 9\nprint(count)',answers:['count','9','"count"','Error'],correct:1},
 {id:'post-v2',topic:'variables',prompt:'Which value is a string?',code:'item = "27"',answers:['27','False','"27"','2.7'],correct:2},
 {id:'post-v3',topic:'variables',prompt:'What is the value of points?',code:'points = 6\npoints = points + 2',answers:['6','2','62','8'],correct:3},
 {id:'post-v4',topic:'variables',prompt:'What is printed?',code:'first = "7"\nsecond = "3"\nprint(first + second)',answers:['73','10','7 + 3','Error'],correct:0},
 {id:'post-c1',topic:'conditions',prompt:'What is printed?',code:'age = 16\nif age >= 18:\n    print("Adult")\nelse:\n    print("Minor")',answers:['Adult','Minor','Both','Nothing'],correct:1},
 {id:'post-c2',topic:'conditions',prompt:'Which operator checks whether two values are equal?',code:'if points __ 20:',answers:['=','!=','==','=>'],correct:2},
 {id:'post-c3',topic:'conditions',prompt:'What is printed?',code:'grade = 75\nif grade >= 90:\n    print("A")\nelif grade >= 70:\n    print("B")\nelse:\n    print("C")',answers:['A','B','C','A and B'],correct:1},
 {id:'post-c4',topic:'conditions',prompt:'What is printed?',code:'x = 8\nif x > 5 and x <= 10:\n    print("Yes")\nelse:\n    print("No")',answers:['No','Both','Error','Yes'],correct:3},
 {id:'post-l1',topic:'loops',prompt:'Which numbers are printed?',code:'for n in range(4):\n    print(n)',answers:['1, 2, 3, 4','0, 1, 2, 3, 4','0, 1, 2, 3','4'],correct:2},
 {id:'post-l2',topic:'loops',prompt:'How many times is Done printed?',code:'for i in range(6):\n    print("Done")',answers:['5','6','7','0'],correct:1},
 {id:'post-l3',topic:'loops',prompt:'What is printed?',code:'sum_value = 0\nfor n in range(2, 5):\n    sum_value += n\nprint(sum_value)',answers:['9','5','14','6'],correct:0},
 {id:'post-l4',topic:'loops',prompt:'What is printed?',code:'for n in range(1, 8, 2):\n    print(n)',answers:['1, 2, 3, 4, 5, 6, 7','1, 3, 5, 7, 9','0, 2, 4, 6','1, 3, 5, 7'],correct:3},
];

export function gradeAssessment(bank,answers){
 const byTopic=Object.fromEntries(TOPICS.map(t=>[t.id,0]));
 for(const q of bank){if(answers?.[q.id]===q.correct)byTopic[q.topic]++}
 return {byTopic,total:Object.values(byTopic).reduce((a,b)=>a+b,0),maximum:bank.length};
}
export function comparison(diagnosticAnswers,postAnswers){
 if(!diagnosticAnswers||!postAnswers)return null;
 const before=gradeAssessment(DIAGNOSTIC,diagnosticAnswers),after=gradeAssessment(POST_ASSESSMENT,postAnswers);
 const gains=Object.fromEntries(TOPICS.map(t=>[t.id,after.byTopic[t.id]-before.byTopic[t.id]]));
 return {before,after,gains,totalGain:after.total-before.total};
}
export function scoreSUS(responses){
 if(!Array.isArray(responses)||responses.length!==10||responses.some(x=>!Number.isInteger(x)||x<1||x>5))return null;
 return responses.reduce((sum,x,i)=>sum+(i%2===0?x-1:5-x),0)*2.5;
}
export const SUS_ITEMS=[
 'I think that I would like to use this system frequently.',
 'I found the system unnecessarily complex.',
 'I thought the system was easy to use.',
 'I think that I would need the support of a technical person to be able to use this system.',
 'I found the various functions in this system were well integrated.',
 'I thought there was too much inconsistency in this system.',
 'I would imagine that most people would learn to use this system very quickly.',
 'I found the system very cumbersome to use.',
 'I felt very confident using the system.',
 'I needed to learn a lot of things before I could get going with this system.'
];
