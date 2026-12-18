const test=require("node:test");
const assert=require("node:assert/strict");
const E=require("../web/engine.js");
const profile={role:"Data analyst",level:"Intermediate",style:"Step-by-step",goal:"Improve my communication",context:"Sample context"};
for(const mode of Object.keys(E.modes)){
  test(mode+" initial response uses goal and mode",()=>{
    const result=E.initial({...profile,mode});
    assert.ok(result.includes(profile.goal));
    assert.ok(result.includes(profile.role));
    assert.ok(result.includes("Complete one step"));
    assert.ok(result.length>100);
  });
}
test("meeting agenda and follow-up routing",()=>{
  assert.match(E.reply({...profile,mode:"meeting"},[],"Make an agenda"),/30-MINUTE AGENDA/);
  assert.match(E.reply({...profile,mode:"meeting"},[],"Follow-up plan"),/FOLLOW-UP PLAN/);
});
test("practice prompts and feedback disclose template limitation",()=>{
  assert.match(E.reply({...profile,mode:"practice"},[],"Retry"),/ROLE-PLAY/);
  assert.match(E.reply({...profile,mode:"practice"},[],"My example"),/does not independently grade/);
  assert.match(E.reply({...profile,mode:"practice"},[],"Development plan"),/PRACTICE PLAN/);
});
test("task checklist, risks, and validation",()=>{
  assert.match(E.reply({...profile,mode:"task"},[],"Build checklist"),/EXECUTION CHECKLIST/);
  assert.match(E.reply({...profile,mode:"task"},[],"Review risks"),/RISK REVIEW/);
  assert.match(E.reply({...profile,mode:"task"},[],"Validation criteria"),/VALIDATION CHECKLIST/);
});
test("bounded input",()=>assert.equal(E.trim("x".repeat(100),5),"xxxxx"));
