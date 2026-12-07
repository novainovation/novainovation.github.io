import { mkdir,writeFile } from 'node:fs/promises';
await mkdir('licenses',{recursive:true});
for(const [file,url] of [
  ['three-MIT.txt','https://raw.githubusercontent.com/mrdoob/three.js/r170/LICENSE'],
  ['Inter-OFL.txt','https://raw.githubusercontent.com/rsms/inter/master/LICENSE.txt'],
  ['JetBrainsMono-OFL.txt','https://raw.githubusercontent.com/JetBrains/JetBrainsMono/master/OFL.txt'],
  ['fflate-MIT.txt','https://raw.githubusercontent.com/101arrowz/fflate/master/LICENSE'],
  ['Lenis-MIT.txt','https://raw.githubusercontent.com/darkroomengineering/lenis/main/LICENSE'],
]){
  const r=await fetch(url);
  if(!r.ok){console.warn(`${r.status}: ${url}`);continue;}
  await writeFile('licenses/'+file,await r.text());
  console.log(file);
}
