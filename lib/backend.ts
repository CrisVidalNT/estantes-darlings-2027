import {createClient} from '@supabase/supabase-js';import type {Snapshot} from './model';
const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const client=url&&key?createClient(url,key):null;
export function backend(){if(!client)throw Error('Configure o Supabase para acessar as estantes reais.');return client}
export async function snapshot():Promise<Snapshot>{const {data,error}=await backend().rpc('darling_snapshot');if(error)throw error;return data as Snapshot}
export async function write(command:string,p:Record<string,unknown>){const {error}=await backend().rpc('darling_write',{command,p});if(error)throw error}
export async function upload(file:File,uid:string){if(!file.type.startsWith('image/'))throw Error('Escolha uma imagem.');if(file.size>8*1024*1024)throw Error('A imagem deve ter até 8 MB.');const path=uid+'/'+crypto.randomUUID();const {error}=await backend().storage.from('estantes-imagens').upload(path,file,{contentType:file.type});if(error)throw error;return path}
export async function signed(path:string){const {data,error}=await backend().storage.from('estantes-imagens').createSignedUrl(path,3600);return error?null:data.signedUrl}
