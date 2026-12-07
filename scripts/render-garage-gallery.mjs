import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderGarageGallery({base,complete,checks,errors,captures}){
  const image=c=>`<section><h2>${c.viewport.width}×${c.viewport.height} / ${escape(c.name)}</h2><a href="current/${escape(c.file)}"><img loading="lazy" src="current/${escape(c.file)}" alt="${escape(c.name)}"></a></section>`;
  const featured=['1440x900-ferrari-laferrari-quarter.png','1440x900-bmw-m4-widebody-side.png','1440x900-aventador-cabin-driver.png','1440x900-aventador-cabin-seats.png'].map(file=>captures.find(c=>c.file===file)).filter(Boolean);
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nova / Garage 5 xe & Aventador cabin</title><style>body{margin:24px;background:#090c12;color:#dce2eb;font:14px system-ui;line-height:1.8}main{max-width:1440px;margin:auto}p{max-width:960px;color:#acb5c4}h1{font-weight:450}h2{font-size:14px;margin-top:28px}img{display:block;width:100%;border:1px solid #734452;border-radius:8px}a{color:#e6a6b5}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}summary{cursor:pointer;color:#e6a6b5;margin-top:36px}@media(max-width:800px){.grid{grid-template-columns:1fr}}</style><main><h1>Garage / 5 xe · bánh xoay đúng tâm</h1><p>Jesko giữ cabin và hành trình chính. Ferrari LaFerrari đã quay mũi về cùng hướng +Z; Ferrari, Lamborghini Aventador, Apollo Project Evo và BMW M4 dùng rig bốn bánh đo từ file gốc. Aventador có cabin đen–đỏ với Driver / Lounge / Seats. Chỉ nạp thêm model khi chọn và dùng chung một renderer.</p><p>Nhạc không gọi phát trong lúc loading hoặc lưỡi hái đang chém; chỉ bắt đầu sau khi intro sẵn sàng và đã được gỡ. Nếu trình duyệt chặn autoplay, thử lại bằng thao tác sau khi vào trang. Pause/mute vẫn được tôn trọng.</p><p><a href="${escape(base)}">Mở bản local ↗</a> · <a href="https://novainovation.github.io/">GitHub Pages ↗</a> · <a href="https://github.com/novainovation/novainovation.github.io/actions">Trạng thái phát hành ↗</a></p><div class="grid">${featured.map(image).join('')}</div><h2>Validation / ${captures.length} captures</h2><p>${checks.map(escape).join('<br>')}</p><p>Complete: ${complete}. Unexpected errors: ${errors.length}. Ảnh WebGL từ bản build local trước khi phát hành, không phải video dựng sẵn. File nguồn và Jesko GLB giữ nguyên. Đây là kiểm tra viewport/touch mô phỏng, không phải benchmark laptop thực tế.</p><details><summary>Toàn bộ ${captures.length} ảnh desktop / laptop / touch</summary><div class="grid">${captures.map(image).join('')}</div></details></main></html>`;
}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const report=JSON.parse(await readFile('evidence/garage-collection/current/review.json','utf8'));
  await writeFile('evidence/garage-collection/gallery.html',renderGarageGallery(report));
  console.log(`Rendered Garage gallery from ${report.captures.length} captures.`);
}
