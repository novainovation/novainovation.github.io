/** Nova's portfolio UI; supplied identity is centralized in profile.js. */
import { garageVehicles } from './vehicle-catalog.js';
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escapeUrl = (value, fallback = '#') => {
  const url = String(value ?? '').trim();
  const allowed = /^(https?:\/\/|mailto:|\/(?!\/)|\.{1,2}\/)/i.test(url) && !/[\u0000-\u001f\u007f]/.test(url);
  return escapeHtml(allowed ? url : fallback);
};
const icon = (path, filled = false) => `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const socialIcons = {
  github: icon('<path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1 .1-2-.5-2.5 3.5-.4 7-1.7 7-6A5 5 0 0 0 20 6c.2-1 .2-2-.3-3-1.5 0-3 1-4 1a13 13 0 0 0-7 0C7 3 5.5 3 4 3c-.5 1-.5 2-.3 3A5 5 0 0 0 2 9.5c0 4.3 3.5 5.6 7 6-.6.5-.5 1.5-.5 2.5v4"/>'),
  discord: icon('<path d="M8 5 5 6C3 9 2 12 2 17l5 2 1-2m8-12 3 1c2 3 3 6 3 11l-5 2-1-2M8 6h8M7 16c3 1 7 1 10 0"/><circle cx="8.5" cy="12" r="1"/><circle cx="15.5" cy="12" r="1"/>'),
  tiktok: icon('<path d="M14 3v12a4 4 0 1 1-4-4M14 3c1 4 3 5 6 5"/>'),
  facebook: icon('<path d="M14 22V13h3l.5-4H14V7c0-1 .5-2 2-2h2V1h-3c-4 0-5 2-5 5v3H7v4h3v9"/>'),
  mail: icon('<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>'),
  copy: icon('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
  arrow: icon('<path d="M7 17 17 7M7 7h10v10"/>'),
};
function renderSections(root, profile) {
  const name=escapeHtml(profile.name), discord=escapeUrl(profile.discord.profileUrl);
  const avatar=escapeUrl(profile.avatar, '/assets/icons/nova-mark.svg');
  const social=id=>profile.socials.find(s=>s.id===id);
  const skills=(profile.skills || []).map(skill => {
    const item=typeof skill==='string'?{name:skill}:skill || {};
    const percent=Math.max(0, Math.min(19, Math.round(Number(item.percent) || 0)));
    return `<div class="skill-bar-item"><div class="skill-bar-top"><span class="skill-name">${escapeHtml(item.name || 'Learning')}</span><span class="skill-pct mono">${percent}%</span></div><div class="skill-track" aria-hidden="true"><i class="skill-bar-fill" data-level="${percent}" style="width:${percent}%"></i></div></div>`;
  }).join('');
  const projects=(profile.projects || []).map((project, index) => {
    const url=escapeUrl(project.url);
    return `<article class="stealth-card work-card nova-project-card reveal-up" data-spotlight>
      <div class="nova-project-head"><span class="work-idx mono">${String(index+1).padStart(2,'0')}</span><h3 class="work-title">${escapeHtml(project.title)}</h3>${url!=='#'?`<span class="nova-project-link-icon" aria-hidden="true">${socialIcons.arrow}</span>`:''}</div>
      <p class="nova-body-copy">${escapeHtml(project.description || 'Chi tiết và demo đang chờ bổ sung.')}</p>
      ${url!=='#'?`<a class="stealth-mini-link nova-project-link mono" href="${url}" target="_blank" rel="noopener noreferrer"><span>${escapeHtml(project.url)}</span>${socialIcons.arrow}</a>`:'<span class="nova-project-status mono">DETAILS / DEMO PENDING</span>'}
      ${project.note?`<small class="nova-project-note">${escapeHtml(project.note)}</small>`:''}
    </article>`;
  }).join('');
  root.innerHTML=`
  <section class="sector sector-identity" id="sector-01" data-nav-index="0">
    <div class="shell"><div class="stealth-card identity-card reveal-up" id="hero-cockpit-card" data-spotlight>
      <div class="section-meta mono"><span>01 · IDENTITY</span><span class="presence-pill"><i class="presence-dot" data-lanyard-dot></i><span data-lanyard-text>DISCORD</span></span></div>
      <div class="nova-avatar-row"><img class="nova-avatar" src="${avatar}" alt="Avatar / logo của ${name}" width="54" height="54" decoding="async"><span class="nova-avatar-note mono">PERSONAL SPACE<br><span>CODING / GAMING</span></span></div>
      <h1 class="identity-title nova-title">${name}</h1>
      <p class="identity-sub">${escapeHtml(profile.role || profile.subtitle)}</p>
      <p class="identity-tagline mono">${escapeHtml(profile.tagline)}</p>
      <a class="stealth-cta-primary" href="${discord}" target="_blank" rel="noopener noreferrer"><span class="cta-left">${socialIcons.discord}<span>Kết nối với Nova</span></span>${socialIcons.arrow}</a>
      <div class="identity-actions" role="group" aria-label="Liên kết nhanh">
        ${['github','tiktok','facebook'].map(id=>`<a class="stealth-icon-btn" href="${escapeUrl(social(id).url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(social(id).label)} ${name}">${socialIcons[id]}<span>${escapeHtml(social(id).label)}</span></a>`).join('')}
      </div>
      <p class="nova-scroll-hint mono">SCROLL TO EXPLORE <span>↓</span></p>
    </div></div>
  </section>
  <section class="sector sector-about" id="sector-about" data-nav-index="0" aria-labelledby="nova-about-title">
    <div class="shell"><div class="panel-right nova-story-wrap">
      <div class="section-eyebrow mono"><span>02 · BEHIND THE NAME</span></div>
      <div class="stealth-card nova-story-card" data-spotlight>
        <span class="block-label mono">A LITTLE ABOUT ME</span><h2 class="nova-card-heading" id="nova-about-title">Still a work in progress.</h2>
        <p class="nova-body-copy">${escapeHtml(profile.bio)}</p>
        <div class="nova-current-chapter"><span class="mono">CURRENT CHAPTER</span><strong>${escapeHtml(profile.studyStatus || 'Đang đi học')}</strong></div>
        <div class="nova-skill-tags nova-interest-tags mono" aria-label="Sở thích">${(profile.interests || []).map(interest=>`<span>${escapeHtml(interest)}</span>`).join('')}</div>
      </div>
    </div></div>
  </section>
  <section class="sector sector-gaming sector-garage" id="sector-02" data-nav-index="1" aria-labelledby="garage-title">
    <div class="shell"><div class="panel-left gaming-wrap nova-garage-wrap">
      <div class="section-eyebrow mono reveal-up"><span>03 · THE GARAGE</span></div>
      <div class="stealth-card nova-garage reveal-up" data-garage data-spotlight>
       <div class="garage-heading"><span class="garage-monogram mono" aria-hidden="true">N</span><span class="mono">NOVA / PRIVATE COLLECTION</span><span class="garage-live mono">${String(garageVehicles.length).padStart(2,'0')} / MODELS</span></div>
        <h2 id="garage-title">The midnight collection.</h2>
         <p class="nova-body-copy">Jesko, LaFerrari, Aventador, Project Evo & M4. Chọn từng chiếc để khám phá trong Garage.</p>
        <label class="garage-label mono" for="garage-model">CHỌN MODEL</label>
         <select id="garage-model" class="garage-select" data-garage-model>${garageVehicles.filter(vehicle=>vehicle.available).map((vehicle,index)=>`<option value="${escapeHtml(vehicle.id)}">${String(index+1).padStart(2,'0')} — ${escapeHtml(vehicle.name)}</option>`).join('')}</select>
         <div class="garage-views mono" role="group" aria-label="Góc xem xe trong garage"><button type="button" data-garage-view="quarter" aria-pressed="true">3/4 Front</button><button type="button" data-garage-view="side" aria-pressed="false">Side</button><button type="button" data-garage-view="rear" aria-pressed="false">Rear</button></div>
         <div class="garage-views garage-cabin-views mono" role="group" aria-label="Nội thất Aventador được dựng thêm" data-garage-cabin hidden><button type="button" data-garage-view="driver" aria-pressed="false">Cabin / Driver</button><button type="button" data-garage-view="passenger" aria-pressed="false">Lounge</button><button type="button" data-garage-view="seats" aria-pressed="false">Seats</button></div>
         <div class="garage-specs mono"><span><strong>05</strong> MODELS AVAILABLE</span><span><strong>ON DEMAND</strong> LAZY LOAD</span></div>
         <div class="garage-pending"><strong data-garage-name>Koenigsegg Jesko</strong><span data-garage-detail>Jesko · model của Nova · cabin đen/đỏ</span><p data-garage-status role="status" aria-live="polite">Sẵn sàng.</p><div class="garage-progress" data-garage-progress hidden aria-hidden="true"><i></i></div><button type="button" class="garage-retry mono" data-garage-retry hidden>THỬ LẠI ↗</button></div>
        <p class="garage-footnote mono">ONE SHARED SCENE · NO EXTRA 3D CANVAS</p>
      </div>
    </div></div>
  </section>
  <section class="sector sector-skills" id="sector-skills" data-nav-index="2" aria-labelledby="nova-learning-title">
    <div class="shell"><div class="panel-right stack-wrap nova-learning-wrap">
      <div class="section-eyebrow mono"><span>04 · LEARNING MAP</span></div>
      <div class="stealth-card stack-card nova-learning-card" data-spotlight>
        <span class="block-label mono">SMALL STEPS / OPEN MIND</span><h2 class="nova-card-heading" id="nova-learning-title">Learning, not claiming.</h2>
        <p class="nova-draft-label mono">${escapeHtml(profile.skillsLabel || 'Tự đánh giá nháp · đang học')}</p>
        <p class="nova-body-copy">Những con số minh họa cho bản nháp cá nhân, không phải kết quả kiểm tra kỹ năng.</p>
        <div class="skill-bars-grid nova-learning-bars">${skills}</div>
      </div>
    </div></div>
  </section>
  <section class="sector sector-stack" id="sector-03" data-nav-index="2">
    <div class="shell"><div class="panel-left stack-wrap nova-project-wrap">
      <div class="section-eyebrow mono reveal-up"><span>05 · PROJECT SPACE</span></div>
      <div class="stealth-card nova-project-intro reveal-up"><h2 class="nova-card-heading">Built with Leno.</h2><p class="nova-body-copy">Một số dự án trong hệ sinh thái Leno — dự án chung của Nova và Chanh. Nội dung đối chiếu từ website công khai.</p></div>
      <div class="nova-project-list">${projects}</div>
    </div></div>
  </section>
  <section class="sector sector-cinema" id="sector-transform" data-nav-index="2" aria-label="Koenigsegg sẵn sàng bứt tốc trên cao tốc đêm">
    <div class="cinema-caption"><span class="mono cinema-kicker">06 / KOENIGSEGG JESKO · NIGHT DRIVE</span><h2>Built to<br>keep moving.</h2><p>Thân xe tối màu, ánh đèn lướt qua từng đường nét.<br>Jesko tiếp tục hành trình, sẵn sàng bứt tốc.</p><div class="cinema-meter"><i id="transform-meter"></i></div><span class="mono" id="transform-readout">SPRINT READY · 000%</span></div>
  </section>
  <section class="sector sector-cinema sector-walk sector-run" id="sector-walk" data-nav-index="2" aria-label="VMAX SPRINT — Koenigsegg bứt tốc trên cao tốc đêm">
    <div class="cinema-caption cinema-caption-right"><span class="mono cinema-kicker">07 / RUN TOWARD WHAT'S NEXT</span><h2>A little faster.<br>A little further.</h2><p>Từng vòng bánh lăn qua những vệt sáng trên đường.<br>Góc nhìn xoay từ phía trước ra phía sau, hành trình vẫn tiếp tục.</p><span class="mono">SCROLL-DRIVEN TRACK MODE ↕</span></div>
  </section>
  <section class="sector sector-cinema sector-depart" id="sector-depart" data-nav-index="2" aria-label="Góc nhìn phía sau — Koenigsegg lao vào màn đêm">
    <div class="cinema-caption"><span class="mono cinema-kicker">08 / THE ROAD AHEAD</span><h2>No looking<br>back.</h2><p>Góc nhìn phía sau. Con đường phía trước.<br>Một bóng hình xa dần, một hành trình chưa khép lại.</p><span class="mono">REAR VIEW / INTO THE DISTANCE</span></div>
  </section>
  <section class="sector sector-goals" id="sector-goals" data-nav-index="2" aria-labelledby="nova-goals-title">
    <div class="shell"><div class="panel-right nova-story-wrap">
      <div class="section-eyebrow mono"><span>09 · FOR THE DAYS AHEAD</span></div>
      <div class="stealth-card nova-story-card nova-goals-card" data-spotlight>
        <span class="block-label mono">FUTURE GOALS</span><h2 class="nova-card-heading" id="nova-goals-title">A future worth building.</h2>
        <div class="nova-goal-list">${(profile.goals || []).map((goal,index)=>`<div class="nova-goal"><span class="mono work-idx">${String(index+1).padStart(2,'0')}</span><div><h3>${escapeHtml(goal.title)}</h3><p class="nova-body-copy">${escapeHtml(goal.description)}</p></div></div>`).join('')}</div>
        <p class="nova-future-note mono">Mục tiêu tương lai · không phải thu nhập hiện tại.</p>
      </div>
    </div></div>
  </section>
  <section class="sector sector-connect" id="sector-04" data-nav-index="3">
    <div class="shell"><div class="panel-left connect-wrap">
      <div class="connect-header-row reveal-up"><div class="section-eyebrow mono"><span>10 · LET'S CONNECT</span></div>
        <button type="button" class="nova-signature-stage" id="nova-signature-stage" title="Vẽ lại chữ ký Nova Inovation" aria-label="Vẽ lại chữ ký Nova Inovation"><svg class="nova-signature-svg" viewBox="0 0 300 66" aria-label="Chữ ký Nova Inovation"><defs><linearGradient id="nova-signature-gradient"><stop stop-color="#fff"/><stop offset="1" stop-color="#8ca9cd"/></linearGradient><clipPath id="nova-signature-clip"><rect width="0" height="66"><animate attributeName="width" to="300" dur="1.4s" fill="freeze"/></rect></clipPath></defs><g clip-path="url(#nova-signature-clip)"><text x="8" y="39" fill="url(#nova-signature-gradient)" font-family="Inter,sans-serif" font-style="italic" font-size="27" font-weight="600">Nova Inovation</text><path d="M10 49 Q150 38 286 49" fill="none" stroke="#c8d8ef"/></g></svg></button>
      </div>
      <div class="stealth-card nova-contact-intro reveal-up"><h2>Có ý tưởng muốn chia sẻ?</h2><p>Cùng trò chuyện, kết nối hoặc tạo ra điều tiếp theo.</p><button class="stealth-mini-link mono" type="button" data-copy="${escapeHtml(profile.discord.userId)}" data-copy-label="Copy Discord UID">${socialIcons.copy}<span class="copy-label">Copy Discord UID</span></button></div>
      <div class="connect-grid reveal-up">${profile.socials.map(s=>`<a class="stealth-card connect-row" href="${escapeUrl(s.url)}" target="_blank" rel="noopener noreferrer" data-spotlight><span class="connect-ico">${socialIcons[s.id] || socialIcons.arrow}</span><span class="connect-text"><strong>${escapeHtml(s.label)}</strong><small class="mono">${escapeHtml(s.value)}</small></span><span class="connect-arrow">${socialIcons.arrow}</span></a>`).join('')}</div>
    </div></div>
  </section>`;
}
export { renderSections };
