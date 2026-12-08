'use client';
import {useEffect,useRef,useState} from 'react';
type Props={file:File|null;onChange:(file:File|null)=>void;label:string;disabled?:boolean;portrait?:boolean;onProcessingChange?:(processing:boolean)=>void};
function PhotoIcon({camera=false}:{camera?:boolean}){return <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{camera?<><path d="M4 7h4l2-3h4l2 3h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="4"/></>:<><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 16-5-5L5 21"/></>}</svg>}
export default function PhotoPicker({file,onChange,label,disabled,portrait=false,onProcessingChange}:Props){
 const gallery=useRef<HTMLInputElement>(null),native=useRef<HTMLInputElement>(null),video=useRef<HTMLVideoElement>(null),stream=useRef<MediaStream|null>(null),generation=useRef(0);
 const [camera,setCamera]=useState<'closed'|'opening'|'open'>('closed'),[ready,setReady]=useState(false),[error,setError]=useState(''),[preview,setPreview]=useState(''),[processing,setProcessing]=useState(false);
 function stopTracks(){generation.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null}
 function closeCamera(){stopTracks();setCamera('closed');setReady(false)}
 useEffect(()=>{onProcessingChange?.(processing);return()=>onProcessingChange?.(false)},[processing,onProcessingChange]);
 useEffect(()=>()=>{generation.current++;stream.current?.getTracks().forEach(t=>t.stop());stream.current=null},[]);
 useEffect(()=>{if(!file){setPreview('');return}const url=URL.createObjectURL(file);setPreview(url);return()=>URL.revokeObjectURL(url)},[file]);
 useEffect(()=>{if(camera==='open'&&video.current&&stream.current){video.current.srcObject=stream.current;void video.current.play().catch(()=>setError('Toque no vídeo para iniciar a câmera.'))}},[camera]);
 async function choose(f:File|undefined){
  if(!f)return;
  if(!f.type.startsWith('image/')&&!/\.(heic|heif|jpg|jpeg|png|webp|avif|gif)$/i.test(f.name)){setError('Selecione uma imagem.');return}
  closeCamera();setError('');setProcessing(true);
  const token=generation.current;
  const url=URL.createObjectURL(f);
  try{
   const img=new Image();await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(Error('Imagem incompatível'));img.src=url;});
   const max=portrait?900:1600,scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
   const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));
   const ctx=c.getContext('2d');if(!ctx)throw Error('Não foi possível preparar a imagem.');
   ctx.fillStyle='#ffffff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
   const blob=await new Promise<Blob|null>(resolve=>c.toBlob(resolve,'image/jpeg',.86));
   if(!blob||blob.size>5*1024*1024)throw Error('Não foi possível reduzir a foto. Escolha outra imagem.');
   if(token===generation.current)onChange(new File([blob],portrait?'perfil.jpg':'capa.jpg',{type:'image/jpeg'}));
  }catch{
   if(token===generation.current)setError('Não foi possível abrir esta imagem. Tente uma captura de tela em JPEG ou PNG, ou use a câmera do dispositivo.');
  }finally{URL.revokeObjectURL(url);if(token===generation.current)setProcessing(false)}
 }
 async function openCamera(){
  closeCamera();setError('');
  if(/Android/i.test(navigator.userAgent)){native.current?.click();return}
  if(!navigator.mediaDevices?.getUserMedia){native.current?.click();setError('Se o dispositivo não abrir a câmera, escolha uma foto da galeria.');return}
  const token=++generation.current;setCamera('opening');
  try{
   const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:portrait?'user':'environment'},width:{ideal:1600},height:{ideal:1200}}});
   if(token!==generation.current){s.getTracks().forEach(t=>t.stop());return}
   stream.current=s;setCamera('open')
  }catch(e){
   if(token!==generation.current)return;closeCamera();
   const name=e instanceof DOMException?e.name:'';
   setError(name==='NotAllowedError'?'A câmera foi bloqueada. Permita o acesso nas configurações do navegador ou use uma foto da galeria.':name==='NotFoundError'?'Não encontramos uma câmera neste dispositivo. Use uma foto da galeria ou tente pelo celular.':'Não foi possível abrir a câmera. Tente novamente ou use a galeria.');
  }
 }
 function capture(){
  const v=video.current;if(!v||!v.videoWidth||!v.videoHeight)return;
  const c=document.createElement('canvas'),scale=Math.min(1,1600/Math.max(v.videoWidth,v.videoHeight));c.width=Math.round(v.videoWidth*scale);c.height=Math.round(v.videoHeight*scale);
  const ctx=c.getContext('2d');if(!ctx){setError('Não foi possível capturar a imagem.');return}ctx.drawImage(v,0,0,c.width,c.height);
  const token=generation.current;
  c.toBlob(blob=>{if(token!==generation.current)return;if(!blob){setError('Não foi possível capturar a imagem.');return}choose(new File([blob],'foto-capa-'+Date.now()+'.jpg',{type:'image/jpeg'}))},'image/jpeg',.88);
 }
 return <fieldset className="photo-picker" disabled={disabled||processing}><legend>{label} <small>(opcional)</small></legend>
 <input ref={gallery} type="file" accept="image/*" hidden onChange={e=>{choose(e.target.files?.[0]);e.target.value=''}}/>
 <input ref={native} type="file" accept="image/*" capture={portrait?'user':'environment'} hidden onChange={e=>{choose(e.target.files?.[0]);e.target.value=''}}/>
 {processing&&<p role="status">Preparando a foto…</p>}
 {camera==='closed'&&<><div className="photo-options"><button type="button" onClick={()=>void openCamera()}><PhotoIcon camera/><strong>{file?'Tirar outra foto':'Tirar foto'}</strong><small>Abrir câmera</small></button><button type="button" onClick={()=>{setError('');gallery.current?.click()}}><PhotoIcon/><strong>Escolher foto</strong><small>Galeria ou arquivos</small></button></div>
 {file&&preview&&<div className="photo-preview"><img src={preview} alt="Prévia da foto selecionada"/><div><strong>Foto selecionada</strong><small>Será enviada ao salvar.</small><button type="button" className="link" onClick={()=>onChange(null)}>Remover foto</button></div></div>}</>}
 {camera==='opening'&&<div className="camera-panel"><p role="status">Solicitando acesso à câmera…</p><button type="button" className="outline" onClick={closeCamera}>Cancelar</button></div>}
 {camera==='open'&&<div className="camera-panel"><video ref={video} autoPlay playsInline muted onCanPlay={()=>setReady(true)} onClick={()=>void video.current?.play().catch(()=>setError('Não foi possível iniciar o vídeo.'))}/><p>{portrait?'Enquadre seu rosto e capture a imagem.':'Enquadre a capa do livro e capture a imagem.'}</p><div className="camera-actions"><button type="button" className="outline" onClick={closeCamera}>Cancelar</button><button type="button" className="primary" disabled={!ready} onClick={capture}>Capturar foto</button></div></div>}
 {error&&<div className="photo-error" role="alert">{error}<button type="button" className="link" onClick={()=>{closeCamera();native.current?.click()}}>Usar câmera do dispositivo</button></div>}
 </fieldset>
}