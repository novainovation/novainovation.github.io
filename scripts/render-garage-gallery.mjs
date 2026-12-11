import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export function renderGarageGallery({base,complete,checks,errors,captures}){
  const image=c=>`<section><h2>${c.viewport.width}×${c.viewport.height} / ${escape(c.name)}</h2><a href="current/${escape(c.file)}"><img loading="lazy" src="current/${escape(c.file)}" alt="${escape(c.name)}"></a></section>`;
  const featured=['1440x900-custom-picker.png','1440x900-ferrari-laferrari-quarter.png','1440x900-lamborghini-aventador-cabin-driver.png','1440x900-bmw-m4-widebody-cabin-seats.png'].map(file=>captures.find(c=>c.file===file)).filter(Boolean);
  return `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Nova / 5 cung đường · 5 cabin</title>
<style>body{margin:24px;background:#090c12;color:#dce2eb;font:14px system-ui;line-height:1.8}main{max-width:1440px;margin:auto}p{max-width:960px;color:#acb5c4}h1{font-weight:450}h2{font-size:14px;margin-top:28px}img{display:block;width:100%;border:1px solid #734452;border-radius:8px}a{color:#e6a6b5}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}summary{cursor:pointer;color:#e6a6b5;margin-top:36px}@media(max-width:800px){.grid{grid-template-columns:1fr}}</style>
<main><h1>Private collection / 5 cung đường · 5 cabin</h1>
<p>Jesko, LaFerrari, Aventador, Project Evo và M4 được chuẩn bị trong cùng một scene/renderer. Xe đang chọn theo suốt website: cabin, ngoại thất, sprint và cuộn ngược. Camera bay qua cung đường khác khi đổi xe; chỉ xe/đường đang xuất hiện được render. Menu đen–đỏ hỗ trợ bàn phím và có bộ chọn xe cố định.</p>
<p>Bốn cabin bổ sung là bản dựng nghệ thuật đen–đỏ: ghế thể thao, dashboard, màn hình, vô-lăng, chỉ khâu, carbon và đèn viền. Không phải bản CAD chính hãng hay API xe thật. File GLB gốc giữ nguyên; bề mặt nội thất được thay bằng bản sao có thể phục hồi. Kính Jesko luôn trong ở ngoại thất.</p>
<p>Nhạc chỉ được phép phát sau khi intro đã gỡ. Pause/mute vẫn được tôn trọng.</p>
<p><a href="${escape(base)}">Bản kiểm tra ↗</a> · <a href="https://novainovation.github.io/">GitHub Pages ↗</a> · <a href="https://github.com/novainovation/novainovation.github.io/actions">Trạng thái phát hành ↗</a></p>
<div class="grid">${featured.map(image).join('')}</div><h2>Validation / ${captures.length} captures</h2><p>${checks.map(escape).join('<br>')}</p>
<p>Complete: ${complete}. Unexpected errors: ${errors.length}. Ảnh WebGL từ bản build, không phải video. Số tài nguyên GPU và mẫu chuyển camera nằm trong current/review.json. Giữ cả bộ xe trong bộ nhớ là đánh đổi để chuyển nhanh; ẩn xe không giải phóng VRAM. Đây là viewport/touch mô phỏng, không phải benchmark laptop thực tế.</p>
<details><summary>Toàn bộ ${captures.length} ảnh desktop / laptop / touch</summary><div class="grid">${captures.map(image).join('')}</div></details></main></html>`;
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const report=JSON.parse(await readFile('evidence/garage-collection/current/review.json','utf8'));
  await writeFile('evidence/garage-collection/gallery.html',renderGarageGallery(report));
  console.log(`Rendered Garage gallery from ${report.captures.length} captures.`);
}
