// Espacio Sintra — Interactive UI (Mobile Menu, Weekly Pricing Calendar + WhatsApp Calculator, Galería Lightbox)
document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu toggle
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Weekly Google-Calendar-style Tarifas Selector + Live Budget & WhatsApp Builder
  const events = Array.from(document.querySelectorAll('.gcal-event'));
  const calcTitle = document.getElementById('calc-title');
  const calcSub = document.getElementById('calc-sub');
  const calcTotal = document.getElementById('calc-total');
  const calcWaBtn = document.getElementById('calc-wa-btn');
  const extraLimpieza = document.getElementById('extra-limpieza');
  const extraNevera = document.getElementById('extra-nevera');

  if (events.length && calcTitle && calcTotal && calcWaBtn) {
    let activeEv = document.querySelector('.gcal-event.selected') || events[0];

    const updateCalculator = () => {
      const day = activeEv.dataset.day;
      const slot = activeEv.dataset.slot;
      const hours = activeEv.dataset.hours;
      const basePrice = Number(activeEv.dataset.price || 0);
      const extraHour = activeEv.dataset.extra || '';

      let total = basePrice;
      const extrasText = [];
      if (extraLimpieza && extraLimpieza.checked) {
        total += 30;
        extrasText.push('Servicio de limpieza (+30€)');
      }
      if (extraNevera && extraNevera.checked) {
        total += 20;
        extrasText.push('Nevera llena 20 uds (+20€)');
      }

      calcTitle.textContent = `${day} · ${slot} (${hours})`;
      calcSub.textContent = `Tarifa base: ${basePrice} € · Hora extra: ${extraHour} · Reserva con 50 € + fianza 100 €`;
      calcTotal.innerHTML = `${total} €<small>${extrasText.length ? 'Incluye extras seleccionados' : 'Tarifa base sin extras'}</small>`;

      const msgParts = [
        `¡Hola Espacio Sintra! Me gustaría consultar disponibilidad para:`,
        `• Día / Turno: ${day} — ${slot} (${hours}) [${basePrice}€]`
      ];
      if (extrasText.length) {
        msgParts.push(`• Extras: ${extrasText.join(' + ')}`);
      }
      msgParts.push(`• Total estimado: ${total}€`);
      msgParts.push(`¿Qué fechas tenéis libres?`);

      calcWaBtn.href = `https://api.whatsapp.com/send?phone=34681015983&text=${encodeURIComponent(msgParts.join('\n'))}`;
    };

    events.forEach((ev) => {
      ev.addEventListener('click', () => {
        events.forEach((e) => e.classList.remove('selected'));
        ev.classList.add('selected');
        activeEv = ev;
        updateCalculator();
        trackHoldingEvent('select_tarifa', `${ev.dataset.day || ''} · ${ev.dataset.slot || ''}`.trim());
      });
    });

    extraLimpieza?.addEventListener('change', updateCalculator);
    extraNevera?.addEventListener('change', updateCalculator);
    updateCalculator();
  }

  // Quick Shift Shortcuts on /reservar/ (CRO)
  const quickBtns = Array.from(document.querySelectorAll('.quick-shift-btn'));
  const quickTitle = document.getElementById('quick-title');
  const quickSub = document.getElementById('quick-sub');
  const quickPrice = document.getElementById('quick-price');
  const quickWaBtn = document.getElementById('quick-wa-btn');

  if (quickBtns.length && quickTitle && quickSub && quickPrice && quickWaBtn) {
    let activeQuick = document.querySelector('.quick-shift-btn.selected') || quickBtns[0];

    const updateQuickReserve = (btn) => {
      const shortcut = btn.dataset.shortcut || '';
      const label = btn.dataset.label || '';
      const day = btn.dataset.day || '';
      const slot = btn.dataset.slot || '';
      const hours = btn.dataset.hours || '';
      const price = Number(btn.dataset.price || 0);
      const extraHour = btn.dataset.extra || '';

      quickTitle.textContent = `${label} · ${hours}`;
      quickSub.textContent = `Tarifa base: ${price} € · Hora extra: ${extraHour} · Reserva con 50 € + fianza 100 €`;
      quickPrice.textContent = `${price} €`;
      quickWaBtn.dataset.shortcut = shortcut;

      const msgParts = [
        '¡Hola Espacio Sintra! Me gustaría consultar disponibilidad para:',
        `• Turno: ${label} (${day} — ${slot}, ${hours}) [${price}€]`,
        '¿Qué fechas tenéis libres?'
      ];
      quickWaBtn.href = `https://api.whatsapp.com/send?phone=34681015983&text=${encodeURIComponent(msgParts.join('\n'))}`;
    };

    quickBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        quickBtns.forEach((b) => {
          b.classList.remove('selected');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('selected');
        btn.setAttribute('aria-pressed', 'true');
        activeQuick = btn;
        updateQuickReserve(btn);

        const label = btn.dataset.label || `${btn.dataset.day || ''} · ${btn.dataset.slot || ''}`.trim();
        const shortcut = btn.dataset.shortcut || label;
        trackHoldingEvent('select_tarifa', `atajo_reservar: ${label}`);
        trackHoldingEvent('select_quick_shift', shortcut);

        const ctaPanel = document.getElementById('quick-cta-panel');
        if (ctaPanel && window.innerWidth <= 810) {
          const rect = ctaPanel.getBoundingClientRect();
          if (rect.bottom > window.innerHeight || rect.top < 0) {
            ctaPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      });
    });

    updateQuickReserve(activeQuick);
  }

  // Galeria lightbox
  const galleryImgs = Array.from(document.querySelectorAll('.galeria-item img'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  if (galleryImgs.length && lightbox && lightboxImg) {
    let idx = 0;
    const show = (i) => {
      idx = (i + galleryImgs.length) % galleryImgs.length;
      lightboxImg.src = galleryImgs[idx].src;
      lightboxImg.alt = galleryImgs[idx].alt;
      lightbox.classList.add('open');
    };
    galleryImgs.forEach((img, i) => img.parentElement.addEventListener('click', () => show(i)));
    document.getElementById('lightbox-close')?.addEventListener('click', () => lightbox.classList.remove('open'));
    document.getElementById('lightbox-prev')?.addEventListener('click', () => show(idx - 1));
    document.getElementById('lightbox-next')?.addEventListener('click', () => show(idx + 1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('open'); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') lightbox.classList.remove('open');
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  // Holding Analytics — Telemetría sin cookies (0 €/mes · 100% RGPD) + Tracking de WhatsApp
  initHoldingTelemetry();
});

const HOLDING_TELEMETRY_API = 'https://www.sivisecraft.es';
const HOLDING_PROJECT = 'espaciosintra';

function trackHoldingEvent(eventName, eventTarget = '') {
  if (window.location.pathname.startsWith('/admin')) return;
  const payload = JSON.stringify({
    project: HOLDING_PROJECT,
    event_name: eventName,
    event_target: String(eventTarget || '').slice(0, 128)
  });
  const url = `${HOLDING_TELEMETRY_API}/api/events`;
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url, new Blob([payload], { type: 'text/plain' }));
      return;
    }
  } catch (_e) {}
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: payload,
    keepalive: true
  }).catch(() => {});
}

function initHoldingTelemetry() {
  if (window.location.pathname.startsWith('/admin')) return;
  const sessionId = (crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36));
  const startTs = Date.now();
  const params = new URLSearchParams(window.location.search);
  const utm = params.get('utm_source') || params.get('ref') || '';
  const rawRef = document.referrer || '';
  const externalRef = rawRef && !rawRef.includes('espaciosintra.es') ? rawRef : '';
  const cleanPath = window.location.pathname || '/';

  const sendPing = (isUnload = false) => {
    const elapsedSec = Math.min(3600, Math.max(1, Math.round((Date.now() - startTs) / 1000)));
    const payload = JSON.stringify({
      project: HOLDING_PROJECT,
      session_id: sessionId,
      path: cleanPath,
      referrer: utm || externalRef || '',
      duration_sec: elapsedSec
    });
    const url = `${HOLDING_TELEMETRY_API}/api/telemetry`;
    if (isUnload && navigator.sendBeacon) {
      try {
        navigator.sendBeacon(url, new Blob([payload], { type: 'text/plain' }));
        return;
      } catch (_e) {}
    }
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: payload,
      keepalive: true
    }).catch(() => {});
  };

  sendPing(false);
  setInterval(() => {
    if (document.visibilityState === 'visible') sendPing(false);
  }, 20000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendPing(true);
  });
  window.addEventListener('pagehide', () => sendPing(true));

  // Tracking global de clics a WhatsApp y teléfono en todas las páginas
  document.addEventListener('click', (e) => {
    const link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!link) return;
    const href = (link.getAttribute('href') || '').toLowerCase();

    if (href.includes('wa.me') || href.includes('whatsapp.com')) {
      let zone = 'contenido';
      if (link.id === 'calc-wa-btn') {
        const calcTitle = document.getElementById('calc-title');
        zone = calcTitle && calcTitle.textContent
          ? `calculadora: ${calcTitle.textContent.trim()}`
          : 'calculadora';
      } else if (link.id === 'quick-wa-btn') {
        const shortcut = link.dataset.shortcut || 'default';
        const quickTitle = document.getElementById('quick-title');
        zone = quickTitle && quickTitle.textContent
          ? `atajo_reservar [${shortcut}]: ${quickTitle.textContent.trim()}`
          : `atajo_reservar [${shortcut}]`;
      } else if (link.closest('#mobile-drawer')) {
        zone = 'menu_movil';
      } else if (link.closest('header')) {
        zone = 'header';
      } else if (link.closest('footer')) {
        zone = 'footer';
      }
      trackHoldingEvent('click_whatsapp', `${zone} (${cleanPath})`);
    } else if (href.startsWith('tel:')) {
      trackHoldingEvent('click_phone', cleanPath);
    }
  });
}
