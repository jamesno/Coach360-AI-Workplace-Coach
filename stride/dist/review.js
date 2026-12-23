// Pure calculations shared by the UI and the Node test suite.
function activity(logs, dateAt) {
  const days = Array.from({length:14}, (_, i) => dateAt(i - 13))
  const counts = days.map(date => logs.filter(log => log.date === date).length)
  const sum = entries => entries.reduce((a,b) => a + b, 0)
  return {
    days: days.slice(7), counts: counts.slice(7),
    current: sum(counts.slice(7)), previous: sum(counts.slice(0,7)),
    active: counts.slice(7).filter(Boolean).length
  }
}

function upgrade(plan) {
  const skills = plan.skills ?? []
  const reviews = plan.reviews ?? []
  if (!Array.isArray(skills) || !skills.every(s => s && typeof s.name === 'string'
    && typeof s.evidence === 'string' && typeof s.practice === 'string'
    && [1,2,3,4,5].includes(s.level))) throw Error('Invalid skills')
  if (!Array.isArray(reviews) || !reviews.every(r => r && typeof r.date === 'string'
    && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && typeof r.win === 'string'
    && typeof r.next === 'string' && typeof r.done === 'boolean')) throw Error('Invalid reviews')
  return {...plan, skills, reviews, version:2}
}
if (typeof module !== 'undefined') module.exports = {activity, upgrade}
