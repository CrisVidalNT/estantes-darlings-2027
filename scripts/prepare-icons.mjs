import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
const publicDir=fileURLToPath(new URL('../public/',import.meta.url));
const input=join(publicDir,'darlings-icon-v3.webp');
const sizes=[['apple-touch-icon-v3.png',180],['apple-touch-icon.png',180],['icon-192-v3.png',192],['icon-512-v3.png',512]];
for(const [name,size] of sizes){
 await sharp(input).resize(size,size,{fit:'contain',background:'#410811',kernel:'lanczos3'}).removeAlpha().png().toFile(join(publicDir,name));
}
console.log('Darlings: approved artwork resized for iOS and Android.');
