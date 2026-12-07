import type {Snapshot} from './model';
const names=['Cris','Bia','Ana','Gabi','Lu','Lia','Nina','Mel','Ju','Mari','Luna','Clara'];
const titles=[['Quarta Asa','Rebecca Yarros',10],['Caraval','Stephanie Garber',9],['Divinos Rivais','Rebecca Ross',7],['Powerless','Lauren Roberts',5],['Sem Coração','Marissa Meyer',3]] as const;
export const demo:Snapshot={members:names.map((name,i)=>({id:'m'+i,name,role:i===0?'representante':'leitora',avatar:null})),books:titles.map(([title,author],i)=>({id:'b'+i,title,author})),entries:titles.flatMap(([, ,count],i)=>Array.from({length:count},(_,j)=>({member_id:'m'+((j+(i>2?2:0))%12),book_id:'b'+i,status:'pendente' as const,finished_on:null}))),photos:[],interests:Array.from({length:6},(_,i)=>({member_id:'m'+i,book_id:'b1',month:1})),plans:[]};
