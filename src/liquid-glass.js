/**
 * Clear optical bevels and spring pressure, without a frosted full-card blur.
 * Inspired by zolph.netlify.app glass-lens.js & glass.css.
 */
export function initLiquidGlass() {
  if (typeof document === 'undefined') return;
  if (!document.getElementById('glassFilters')) {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.id = 'glassFilters';
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none;opacity:0;';
    svg.innerHTML = `
      <defs>
        <filter id="glassRefract" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.018" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="1.4" result="softNoise" />
          <feDisplacementMap in="SourceGraphic" in2="softNoise" scale="10" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    `;
    document.body.appendChild(svg);
  }

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const cards = document.querySelectorAll('.glass, .stealth-card, .stealth-nav-pill, .stealth-bottom-bar, .cinema-caption');
  const active = new Set();
  window.addEventListener('pointerup', () => {active.forEach(reset=>reset());active.clear();}, {passive:true});
  window.addEventListener('pointercancel', () => {active.forEach(reset=>reset());active.clear();}, {passive:true});
  cards.forEach((el) => {
    el.classList.add('glass');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    if (reduced || el.classList.contains('stealth-bottom-bar')) return;
    let raf = 0;
    const reset = () => {
      if(raf){cancelAnimationFrame(raf);raf=0;}
      el.style.setProperty('--glass-press', '0');
      el.style.setProperty('--glass-rx', '0deg');
      el.style.setProperty('--glass-ry', '0deg');
      active.delete(reset);
    };
    el.addEventListener('pointerdown', () => {
      el.style.setProperty('--glass-press', '1');
      active.add(reset);
    }, { passive: true });
    el.addEventListener('pointermove', (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.setProperty('--glass-px', `${(nx + 0.5) * 100}%`);
        el.style.setProperty('--glass-py', `${(ny + 0.5) * 100}%`);
        el.style.setProperty('--glass-rx', `${(-ny * 2.2).toFixed(2)}deg`);
        el.style.setProperty('--glass-ry', `${(nx * 2.2).toFixed(2)}deg`);
      });
    }, { passive: true });
    el.addEventListener('pointerleave', reset, { passive: true });
  });
}
