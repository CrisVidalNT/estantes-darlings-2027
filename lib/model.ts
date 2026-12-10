export type Member={id:string;name:string;avatar:string|null;role:string};
export type Book={id:string;title:string;author:string};
export type Entry={member_id:string;book_id:string;status:'pendente'|'lendo'|'lido';finished_on:string|null;shelf_position?:number|null};
export type Snapshot={members:Member[];books:Book[];entries:Entry[];photos:{member_id:string;book_id:string;path:string}[];interests:{member_id:string;book_id:string;month:number}[];plans:{book_id:string;month:number}[]};
export const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
