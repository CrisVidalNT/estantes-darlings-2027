export const normalize=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export const pending=(data,id)=>data.entries.filter(e=>e.book_id===id&&e.status!=='lido');
export const rank=data=>data.books.map(b=>({...b,count:new Set(pending(data,b.id).map(e=>e.member_id)).size})).filter(b=>b.count>0).sort((a,b)=>b.count-a.count||a.title.localeCompare(b.title,'pt-BR'));
export function distance(a,b){let r=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(r[j]+1,n[j-1]+1,r[j-1]+(a[i-1]===b[j-1]?0:1));r=n}return r[b.length]}
export function matches(value,q){let a=normalize(value),b=normalize(q);return !b||a.includes(b)||b.includes(a)||distance(a,b)<=Math.max(1,Math.floor(b.length*.18))}
export function common(data,a,b){let ids=new Set(data.entries.filter(e=>e.member_id===a&&e.status!=='lido').map(e=>e.book_id));return data.books.filter(x=>ids.has(x.id)&&data.entries.some(e=>e.member_id===b&&e.book_id===x.id&&e.status!=='lido'))}
