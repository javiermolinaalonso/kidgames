/* ==========================================================================
   ColeJuegos · Ajustes solo para la app (Capacitor). scripts/app-web.js copia
   este archivo a app/www/js/ y lo carga en cada página de la copia; la web no
   lo usa.
   - Carpetas → index.html: el servidor local de Capacitor responde la portada
     a cualquier ruta sin extensión, así que "cursos/3-primaria/" no serviría.
   - Enlaces externos (currículo, licencias, correo): no se abren en la app.
     Tras una «puerta para adultos» (una multiplicación) se abren en el
     navegador del sistema (Capacitor lanza un Intent para URLs de fuera).
   ========================================================================== */
(function () {
  'use strict';

  // Rutas de carpeta que se generan en JS (courseUrl, appUrl('')) → index.html
  if (typeof window.appUrl === 'function') {
    const base = window.appUrl;
    window.appUrl = function (p) {
      const url = base(p);
      return url.replace(/^([^?#]*\/)([?#].*)?$/, (m, dir, rest) => dir + 'index.html' + (rest || ''));
    };
  }

  // Voz: la webview de Android no trae speechSynthesis. Se imita lo que usa js/core.js
  // (speak, cancel, getVoices, SpeechSynthesisUtterance) con el motor de voz del sistema
  // (plugin @capacitor-community/text-to-speech; sin red si la voz está descargada).
  const cap = window.Capacitor;
  if (!('speechSynthesis' in window) && cap && cap.nativePromise &&
      (cap.PluginHeaders || []).some(p => p.name === 'TextToSpeech')) {
    const tts = (method, options) => cap.nativePromise('TextToSpeech', method, options || {}).catch(() => {});
    window.SpeechSynthesisUtterance = function (text) {
      this.text = String(text || ''); this.lang = 'es-ES'; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null;
    };
    window.speechSynthesis = {
      speaking: false,
      onvoiceschanged: null,
      getVoices: () => [],
      cancel: () => tts('stop'),
      speak: u => tts('speak', { text: u.text, lang: u.lang, rate: u.rate, pitch: u.pitch, volume: u.volume, queueStrategy: 0 })
    };
  }

  const isExternal = a => {
    const href = a.getAttribute('href') || '';
    if (/^(mailto|tel):/i.test(href)) return true;
    return /^https?:$/.test(a.protocol) && a.host !== location.host;
  };

  function fixDirectory(a) {
    if (a.host !== location.host || !/^https?:$/.test(a.protocol)) return;
    if (a.pathname.endsWith('/')) a.pathname += 'index.html';
  }

  function adultGate(url) {
    if (document.querySelector('.cj-gate')) return;
    const x = 3 + Math.floor(Math.random() * 7), y = 3 + Math.floor(Math.random() * 7);
    const host = /^mailto:/i.test(url) ? 'tu aplicación de correo' : 'el navegador';
    const box = document.createElement('div');
    box.className = 'cj-gate';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'cj-gate-title');
    box.innerHTML = `
      <form class="cj-gate-card">
        <h2 id="cj-gate-title">Pregunta para personas adultas</h2>
        <p>Este enlace se abre fuera de ColeJuegos, en ${host}. Para continuar, responde:</p>
        <label>¿Cuánto es ${x} × ${y}? <input type="number" inputmode="numeric" required></label>
        <p class="cj-gate-error" hidden>No es correcto.</p>
        <div class="cj-gate-actions">
          <button type="button" class="btn" data-cancel>Cancelar</button>
          <button type="submit" class="btn btn-primary">Abrir</button>
        </div>
      </form>`;
    const close = () => box.remove();
    box.querySelector('[data-cancel]').addEventListener('click', close);
    box.addEventListener('click', e => { if (e.target === box) close(); });
    box.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      if (Number(box.querySelector('input').value) === x * y) { close(); window.location.href = url; }
      else {
        box.querySelector('.cj-gate-error').hidden = false;
        box.querySelector('input').value = '';
        box.querySelector('input').focus();
      }
    });
    document.body.appendChild(box);
    box.querySelector('input').focus();
  }

  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented) return;
    if (isExternal(a)) { e.preventDefault(); adultGate(a.href); return; }
    fixDirectory(a);
    if (a.target === '_blank') a.removeAttribute('target');
  }, true);

  const style = document.createElement('style');
  style.textContent = `
    .cj-gate { position: fixed; inset: 0; z-index: 9999; display: grid; place-items: center; padding: 1rem; background: rgba(43, 33, 24, .55); }
    .cj-gate-card { max-width: 24rem; width: 100%; padding: 1.25rem; border-radius: 1rem; background: #FFFDF8; color: #2B2118; font: inherit; box-shadow: 0 10px 30px rgba(0, 0, 0, .25); }
    .cj-gate-card h2 { margin: 0 0 .5rem; font-size: 1.2rem; }
    .cj-gate-card label { display: block; margin: .75rem 0; font-weight: 700; }
    .cj-gate-card input { display: block; width: 100%; margin-top: .4rem; padding: .6rem; font-size: 1.2rem; border: 2px solid #F6EBD7; border-radius: .6rem; box-sizing: border-box; }
    .cj-gate-actions { display: flex; gap: .5rem; justify-content: flex-end; }
    .cj-gate-error { color: #B3261E; }`;
  document.head.appendChild(style);
})();
