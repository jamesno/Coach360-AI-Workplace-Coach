const test = require('node:test')
const assert = require('node:assert/strict')
const {activity, upgrade} = require('../dist/review')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')

test('Compares adjacent weeks and excludes older and future entries', () => {
  const logs = [-14,-13,-7,-1,0,0,1].map(date => ({date}))
  const a = activity(logs, n=>n)
  assert.deepEqual([a.current,a.previous,a.active],[3,2,2])
  assert.deepEqual(a.counts,[0,0,0,0,0,1,2])
})
test('Migrates an earlier plan without changing its history', () => {
  const original = {vision:'Build',goals:[],logs:[{qty:2}],chat:['Hello']}
  assert.deepEqual(upgrade(original),{...original,version:2,skills:[],reviews:[]})
})
test('Rejects invalid confidence scores and malformed reviews', () => {
  assert.throws(()=>upgrade({skills:[{name:'SQL',level:10,practice:'Join',evidence:''}]}))
  assert.throws(()=>upgrade({reviews:[{}]}))
})
function harness(){
  const elements = {}
  const context = vm.createContext({
    document:{querySelector:s=>elements[s]??={},querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem:()=>{}}
  })
  const run = code=>vm.runInContext(code,context)
  for(const file of ['profile','review','development','app']){
    run(fs.readFileSync(path.join(__dirname,'../dist',file+'.js'),'utf8'))
  }
  return run
}
test('Renders all five views and escapes user text',()=>{
  const run=harness()
  for(let i=0;i<5;i++) assert.ok(run('page='+i+';render();$("#left").innerHTML').length>80)
  assert.match(run('d.vision="<script>";page=0;render();$("#left").innerHTML'),/&lt;script>/)
})
test('Skill coaching suggests the recorded exercise',()=>{
  const run=harness()
  run('d.skills=[{name:"SQL",practice:"Join two tables",level:2,evidence:""}]')
  assert.match(run('answer("Help me build a skill")'),/Join two tables/)
})
test('Weekly review remembers commitments until completed',()=>{
  const run=harness()
  run('d.reviews=[{date:day(),win:"Learned",next:"Practice joins",done:false}]')
  assert.match(run('weeklyText()'),/Practice joins/)
  assert.doesNotMatch(run('toggleReview(0);weeklyText()'),/Practice joins/)
})
