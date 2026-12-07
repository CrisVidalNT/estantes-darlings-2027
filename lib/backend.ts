import {createClient} from '@supabase/supabase-js';import type {Snapshot} from './model';
// This deployment is dedicated to the Darlings Supabase project.
// The publishable key is intentionally browser-visible; RLS and RPC authorization protect data.
// Never substitute a service-role or secret key here.
const expectedUrl="https://ibcsumtryritrkwouhus.supabase.co";
const expectedPublishableKey="sb_publishable_3onksskl2zenaZ8a3hzUaQ_UQmnGTEG";
const configuredUrl=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,'');
const configuredKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
// Ignore mismatched integration variables rather than silently contacting another database.
const url=configuredUrl===expectedUrl?configuredUrl:expectedUrl;
const key=configuredUrl===expectedUrl&&configuredKey===expectedPublishableKey?configuredKey:expectedPublishableKey;
export const client=createClient(url,key);
export function backend(){if(!client)throw Error('Configure o Supabase para acessar as estantes reais.');return client}
export async function snapshot():Promise<Snapshot>{const {data,error}=await backend().rpc('darling_snapshot');if(error)throw error;return data as Snapshot}
export async function write(command:string,p:Record<string,unknown>){const {error}=await backend().rpc('darling_write',{command,p});if(error)throw error}
export async function upload(file:File,uid:string){if(!file.type.startsWith('image/'))throw Error('Escolha uma imagem.');if(file.size>8*1024*1024)throw Error('A imagem deve ter até 8 MB.');const path=uid+'/'+crypto.randomUUID();const {error}=await backend().storage.from('estantes-imagens').upload(path,file,{contentType:file.type});if(error)throw error;return path}
export async function signed(path:string){const {data,error}=await backend().storage.from('estantes-imagens').createSignedUrl(path,3600);return error?null:data.signedUrl}
