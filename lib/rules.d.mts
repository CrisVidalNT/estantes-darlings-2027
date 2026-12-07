import type {Snapshot,Book,Entry} from './model';
export function normalize(s:string):string;
export function pending(data:Snapshot,id:string):Entry[];
export function rank(data:Snapshot):(Book&{count:number})[];
export function distance(a:string,b:string):number;
export function matches(value:string,q:string):boolean;
export function common(data:Snapshot,a:string,b:string):Book[];
