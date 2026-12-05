function score(b, mins) {
  var min = mins[b.type] || 0, pts = 0, why = [];
  var ratio = min ? b.budget / min : 1;
  if (ratio >= 1.5) { pts += 35; why.push('budget is well above the usual minimum'); } else if (ratio >= 1) { pts += 25; why.push('budget meets the minimum'); } else if (ratio >= 0.7) { pts += 8; why.push('budget is ' + Math.round((1 - ratio) * 100) + '% under the minimum'); } else { why.push('budget is far below the minimum'); }
  if (b.days >= 14) { pts += 20; why.push('realistic timeline'); } else if (b.days >= 7) { pts += 10; why.push('tight timeline'); } else { pts -= 5; why.push('rush timeline'); }
  var clarity = (b.hasReferences ? 1 : 0) + (b.hasFormats ? 1 : 0); pts += clarity * 8; if (clarity === 2) why.push('clear brief'); else if (clarity === 0) why.push('vague brief');
  var scale = { startup: 6, smb: 10, enterprise: 15 }[b.brandSize] || 0; pts += scale;
  if (b.repeat) { pts += 12; why.push('likely repeat work'); }
  pts = Math.max(0, Math.min(100, pts));
  var next = ratio < 0.7 ? 'Decline politely, or offer a smaller scope.' : clarity === 0 ? 'Ask for references and the formats needed before quoting.' : pts >= 70 ? 'Book a scoping call this week.' : pts >= 45 ? 'Send a short qualifying email, then quote.' : 'Add to the nurture list.';
  return { id: b.id, client: b.client, type: b.type, score: pts, next: next, why: why };
}
function rank(briefs, mins) { return briefs.map(function (b) { return score(b, mins); }).sort(function (a, b) { return b.score - a.score; }); }
function run(inputs) {
  var b, m; try { b = JSON.parse(inputs[0]); m = JSON.parse(inputs[1] || '{}'); } catch (e) { return { error: 'Both inputs must be valid JSON: ' + e.message }; }
  if (!Array.isArray(b) || !b.length) return { error: 'Briefs must be a non-empty JSON array.' };
  var r = rank(b, m);
  return { stats: [['briefs', r.length], ['book a call now', r.filter(function (x) { return x.score >= 70; }).length], ['top score', r[0].score]], table: { head: ['#', 'Client', 'Type', 'Score', 'Next step'], rows: r.map(function (x, i) { return [i + 1, x.client, x.type, x.score, x.next]; }) }, items: r.slice(0, 3).map(function (x) { return { sev: x.score >= 70 ? 'ok' : 'low', title: x.client + ' (' + x.score + ')', text: x.why.join(', ') + '.' }; }) };
}
var SAMPLE_INPUTS = [
  JSON.stringify([
    { id: 'B1', client: 'Urban Brew', type: 'brand video', budget: 450000, days: 30, hasReferences: true, hasFormats: true, brandSize: 'smb', repeat: true },
    { id: 'B2', client: 'Zephyr Apps', type: 'social content', budget: 20000, days: 5, hasReferences: false, hasFormats: false, brandSize: 'startup', repeat: false },
    { id: 'B3', client: 'Orion Bank', type: 'campaign design', budget: 900000, days: 21, hasReferences: true, hasFormats: false, brandSize: 'enterprise', repeat: true },
    { id: 'B4', client: 'Kiran Studio', type: 'brand video', budget: 150000, days: 14, hasReferences: true, hasFormats: true, brandSize: 'startup', repeat: false }
  ], null, 1),
  JSON.stringify({ 'brand video': 300000, 'social content': 60000, 'campaign design': 400000 }, null, 1)
];
