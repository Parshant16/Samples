import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL(name,import.meta.url));
export function buildShowroom(){
  const script=(read('app.js').toString()+'\n'+read('experiences.js').toString()).replace('SHOWROOM_PHOTO','data:image/jpeg;base64,'+read('counter.jpg').toString('base64')).replace('GATHERING_PHOTO','data:image/jpeg;base64,'+read('gathering.jpg').toString('base64'));
  return read('index.html').toString().replace('/*SHOWROOM_CSS*/',()=>read('site.css').toString()).replace('/*SHOWROOM_JS*/',()=>script);
}
