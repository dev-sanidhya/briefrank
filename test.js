const T=require('./mktest.js')(__dirname);const {ctx}=T;
const mins=JSON.parse(ctx.SAMPLE_INPUTS[1]),briefs=JSON.parse(ctx.SAMPLE_INPUTS[0]);
const r=ctx.rank(briefs,mins);
T.eq('ranking order',r.map(x=>x.id),['B1','B3','B4','B2']);
const by=Object.fromEntries(r.map(x=>[x.id,x]));
// B1: ratio 1.5 -> 35, days 30 -> 20, clarity 2 -> 16, smb 10, repeat 12 = 93
T.eq('B1 score',by.B1.score,93);
// B3: ratio 2.25 -> 35, days 21 -> 20, clarity 1 -> 8, enterprise 15, repeat 12 = 90
T.eq('B3 score',by.B3.score,90);
// B4: ratio 0.5 -> 0, days 14 -> 20, clarity 2 -> 16, startup 6 = 42
T.eq('B4 score',by.B4.score,42);
// B2: ratio 0.33 -> 0, days 5 -> -5, clarity 0, startup 6 = 1
T.eq('B2 score',by.B2.score,1);
T.eq('book a call for strong briefs',by.B1.next,'Book a scoping call this week.');
T.eq('ask for details when the brief is vague',ctx.score({type:'brand video',budget:400000,days:20,hasReferences:false,hasFormats:false,brandSize:'smb'},mins).next,'Ask for references and the formats needed before quoting.');
T.eq('decline when the budget is far below',by.B4.next,'Decline politely, or offer a smaller scope.');
T.eq('B2 is declined too',by.B2.next,'Decline politely, or offer a smaller scope.');
T.eq('mid-band sends a qualifying email',ctx.score({type:'brand video',budget:300000,days:10,hasReferences:true,hasFormats:true,brandSize:'startup'},mins).next,'Send a short qualifying email, then quote.');
T.eq('the best possible brief scores 98 (the rules cannot exceed 100)',ctx.score({type:'brand video',budget:9e9,days:99,hasReferences:true,hasFormats:true,brandSize:'enterprise',repeat:true},mins).score,98);
T.eq('score never goes below zero',ctx.score({type:'brand video',budget:1,days:1,brandSize:''},mins).score,0);
T.eq('unknown type has no minimum, budget counts as fine',ctx.score({type:'new thing',budget:1,days:20,hasReferences:true,hasFormats:true,brandSize:'smb'},mins).score>=ctx.score({type:'brand video',budget:1,days:20,hasReferences:true,hasFormats:true,brandSize:'smb'},mins).score,true);
T.truthy('reasons are given',by.B1.why.indexOf('likely repeat work')>-1);T.truthy('rush noted',by.B2.why.indexOf('rush timeline')>-1);
T.eq('ranking does not mutate input',briefs[0].id,'B1');
const out=ctx.run(ctx.SAMPLE_INPUTS);T.eq('three stats',out.stats.length,3);T.eq('two briefs deserve a call',out.stats[1][1],2);T.eq('top score',out.stats[2][1],93);T.eq('table rows',out.table.rows.length,4);T.eq('top three explained',out.items.length,3);
T.truthy('bad json',ctx.run(['{x','{}']).error.indexOf('valid JSON')>-1);T.truthy('empty list',ctx.run(['[]','{}']).error.indexOf('non-empty')>-1);
T.done();
