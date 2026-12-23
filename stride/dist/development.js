function weeklyText() {
  const a = activity(d.logs, day)
  const latest = d.reviews[0]
  const summary = a.current+' check-ins over '+a.active+' active days, compared with '+a.previous+' check-ins in the previous seven days.'
  return summary + (latest && !latest.done ? '\nYour commitment — '+latest.next : '\n'+focusTip())
}

function reviewPanel() {
  const a = activity(d.logs, day)
  const peak = Math.max(1,...a.counts)
  const bars = a.days.map((date,i) => {
    const label = new Date(date+'T12:00').toLocaleDateString('en-US',{weekday:'short'})
    return '<div title="'+fmt(date)+'">'+a.counts[i]+'<div class="bar" style="height:'+
      (3+46*a.counts[i]/peak)+'px"></div><small>'+label+'</small></div>'
  }).join('')
  const history = d.reviews.map((r,i) => `<div class="entry">
    <small>${fmt(r.date)} · ${r.done?'Completed':'Open commitment'}</small>
    <p>${esc(r.win)}</p><h3>${esc(r.next)}</h3>
    <button class="outline" onclick="toggleReview(${i})">${r.done?'Reopen':'Mark complete'}</button>
    <button onclick="review(${i})">Edit</button></div>`).join('')
  return `<div class="card weekly"><div class="row"><h2>Last 7 days</h2>
    <button class="outline end" onclick="review()">Weekly review</button></div>
    <div class="bars">${bars}</div>
    <p class="note">${a.current} check-ins · ${a.active} active days · ${a.previous} check-ins in the prior week</p>
    ${history || 'Review your week to capture a win and choose your next action.'}</div>`
}

function review(i) {
  const r = d.reviews[i] || {date:day(),done:false}
  openForm('Weekly review',area('What changed or what did you learn?','win',r.win)+
    area('What will you do in the next seven days?','next',r.next), f => {
      const item = {...r,...f}
      if(i == null) d.reviews.unshift(item)
      else d.reviews[i] = item
      page = 2
    }, i == null ? null : () => d.reviews.splice(i,1))
}
function toggleReview(i) {
  d.reviews[i].done = !d.reviews[i].done
  save()
  render()
}

function skill(i) {
  const s = d.skills[i] || {level:1}
  openForm('Skill development',field('Skill','name',s.name)+
    field('Confidence from 1 (new) to 5 (can teach)','level',s.level,'type=number min=1 max=5 required')+
    area('Evidence of practice or a project link','evidence',s.evidence,'')+
    area('Next practice exercise','practice',s.practice), f => {
      d.skills[i ?? d.skills.length] = {...f,level:Number(f.level)}
    }, i == null ? null : () => d.skills.splice(i,1))
}
function skillPanel() {
  return '<div class="card"><div class="row"><h2>Skill development</h2><button class="primary end" onclick="skill()">＋ Add skill</button></div><p class="note">Rate your confidence, record evidence and plan your next practice session.</p>'+
    (d.skills.map((s,i) => `<div class="entry"><button class="title" onclick="skill(${i})">${esc(s.name)} ↗</button>
      <p>Confidence · ${s.level}/5</p><div class="track"><div style="background:#287c73;width:${20*s.level}%"></div></div>
      <p class="note">${esc(s.evidence || 'No evidence logged yet')}</p><strong>Next exercise</strong><p>${esc(s.practice)}</p></div>`).join('') ||
      '<p>Try adding SQL, dashboard design or interview practice.</p>')+'</div>'
}
