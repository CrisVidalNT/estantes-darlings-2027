'use client';
import {useEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type KeyboardEvent,type ReactNode} from 'react';

type Item={id:string;label:string;node:ReactNode};
type Drag={id:string;pointer:number;y:number;startY:number;offset:number;order:string[];original:string[];frame:number;moved:boolean;lastTime:number};
type Props={items:Item[];enabled:boolean;busy:boolean;onStart:()=>void;onCommit:(ids:string[])=>Promise<void>};
function same(a:string[],b:string[]){return a.length===b.length&&a.every((v,i)=>v===b[i])}
export default function SortableShelf({items,enabled,busy,onStart,onCommit}:Props){
 const list=useRef<HTMLDivElement>(null),drag=useRef<Drag|null>(null),saving=useRef(false),alive=useRef(true);
 const [preview,setPreview]=useState<string[]|null>(null),[active,setActive]=useState(''),[announcement,setAnnouncement]=useState('');
 const ids=items.map(i=>i.id),byId=new Map(items.map(i=>[i.id,i]));
 const displayed=preview?[...preview.filter(id=>byId.has(id)),...ids.filter(id=>!preview.includes(id))]:ids;
 const canSort=enabled&&items.length>1;
 function row(id:string){return Array.from(list.current?.children??[]).find(el=>(el as HTMLElement).dataset.shelfId===id) as HTMLDivElement|undefined}
 function clearTransform(id:string){const content=row(id)?.firstElementChild as HTMLElement|undefined;if(content)content.style.transform=''}
 function clearDrag(){const d=drag.current;if(!d)return null;drag.current=null;cancelAnimationFrame(d.frame);clearTransform(d.id);try{if(list.current?.hasPointerCapture(d.pointer))list.current.releasePointerCapture(d.pointer)}catch{}return d}
 useEffect(()=>{alive.current=true;return()=>{alive.current=false;const d=drag.current;if(d)cancelAnimationFrame(d.frame);drag.current=null}},[]);
 useEffect(()=>{if(!enabled||busy){if(drag.current){clearDrag();setActive('');setPreview(null)}}},[enabled,busy]);
 async function persist(order:string[],label:string){
  if(saving.current)return;
  saving.current=true;setPreview(order);setAnnouncement('Salvando a posição de '+label+'.');
  try{await onCommit(order)}finally{saving.current=false;if(alive.current){setPreview(null);setAnnouncement('Reorganização encerrada.')}}
 }
 function frame(now:number){
  const d=drag.current;if(!d)return;
  const el=row(d.id),content=el?.firstElementChild as HTMLElement|undefined;
  if(!el||!content){cancel();return}
  if(d.moved){
   const elapsed=d.lastTime?Math.min(32,now-d.lastTime):16;d.lastTime=now;
   const bottom=Math.max(100,window.innerHeight-80),edge=76;
   const speed=d.y<edge?-Math.min(20,(edge-d.y)/3):d.y>bottom-edge?Math.min(20,(d.y-(bottom-edge))/3):0;
   if(speed)window.scrollBy(0,speed*elapsed/16);
   const rest=d.order.filter(id=>id!==d.id);
   let index=rest.findIndex(id=>{const r=row(id)?.getBoundingClientRect();return !!r&&d.y<r.top+r.height/2});
   if(index<0)index=rest.length;
   const next=[...rest.slice(0,index),d.id,...rest.slice(index)];
   if(!same(next,d.order)){d.order=next;setPreview(next)}
   content.style.transform='translateY('+(d.y-d.offset-el.getBoundingClientRect().top)+'px)';
  }
  d.frame=requestAnimationFrame(frame);
 }
 function start(e:ReactPointerEvent<HTMLButtonElement>,id:string){
  if(!canSort||busy||saving.current||drag.current||!e.isPrimary||e.button!==0)return;
  const el=row(id),root=list.current;if(!el||!root)return;
  e.preventDefault();onStart();
  try{root.setPointerCapture(e.pointerId)}catch{return}
  const original=displayed.slice();
  drag.current={id,pointer:e.pointerId,y:e.clientY,startY:e.clientY,offset:e.clientY-el.getBoundingClientRect().top,order:original,original,frame:0,moved:false,lastTime:0};
  setPreview(original);setActive(id);drag.current.frame=requestAnimationFrame(frame);
 }
 function move(e:ReactPointerEvent<HTMLDivElement>){const d=drag.current;if(!d||d.pointer!==e.pointerId)return;d.y=e.clientY;if(Math.abs(d.y-d.startY)>4)d.moved=true;e.preventDefault()}
 function cancel(){const d=clearDrag();if(d){setActive('');setPreview(null);setAnnouncement('Movimento cancelado.')}}
 function end(e:ReactPointerEvent<HTMLDivElement>){const d=drag.current;if(!d||d.pointer!==e.pointerId)return;e.preventDefault();const finished=clearDrag();setActive('');if(finished?.moved&&!same(finished.order,finished.original)){void persist(finished.order,byId.get(finished.id)?.label??'livro')}else setPreview(null)}
 function keyboard(e:KeyboardEvent<HTMLButtonElement>,id:string){if(e.key==='Escape'){cancel();return}if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;e.preventDefault();if(!canSort||busy||saving.current||drag.current)return;const pos=displayed.indexOf(id),next=pos+(e.key==='ArrowUp'?-1:1);if(next<0||next>=displayed.length)return;const order=displayed.slice();[order[pos],order[next]]=[order[next],order[pos]];onStart();void persist(order,byId.get(id)?.label??'livro')}
 return <><div ref={list} className={'sortable-shelf'+(canSort?' has-drag':'')} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={e=>{if(drag.current?.pointer===e.pointerId)cancel()}}>{displayed.map(id=>{const item=byId.get(id);if(!item)return null;return <div key={id} data-shelf-id={id} className={'shelf-sort-row'+(active===id?' shelf-sort-active':'')}><div className="shelf-card-content">{item.node}{canSort&&<button type="button" className="shelf-grip" title="Segure e arraste para mudar a posição" aria-label={'Reorganizar '+item.label+'. Use as setas do teclado ou arraste.'} disabled={busy} onPointerDown={e=>start(e,id)} onKeyDown={e=>keyboard(e,id)} onContextMenu={e=>e.preventDefault()}><svg viewBox="0 0 16 24" width="14" height="21" fill="currentColor" aria-hidden="true">{[5,12,19].flatMap(y=>[4,12].map(x=><circle key={x+'-'+y} cx={x} cy={y} r="1.65"/>))}</svg></button>}</div></div>})}</div><span className="shelf-sr-only" role="status" aria-live="polite">{announcement}</span></>
}
