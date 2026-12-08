import type {Metadata,Viewport} from 'next';import type {ReactNode} from 'react';import './style.css';
export const metadata:Metadata={title:'Darlings • TBR 2027',description:'Estantes das Darlings',manifest:'/manifest.webmanifest',appleWebApp:{capable:true,title:'Darlings'},icons:{icon:[{url:'/icon.svg',type:'image/svg+xml'},{url:'/icon-192-v2.png',sizes:'192x192',type:'image/png'}],apple:[{url:'/apple-touch-icon-v2.png',sizes:'180x180',type:'image/png'}]}};
export const viewport:Viewport={themeColor:'#68162d',width:'device-width',initialScale:1};
export default function Layout({children}:{children:ReactNode}){return <html lang="pt-BR"><body>{children}</body></html>}
