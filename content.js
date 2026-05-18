(() => {
  'use strict';

  if (document.getElementById('geet-root')) return;

  // ── State ──────────────────────────────────────────────────────────────────
  let recognition = null;
  let isListening = false;
  let sourceLang = 'de';
  let targetLang = 'en';
  let translateTimer = null;
  let finalBuffer = '';

  // ── Build UI ───────────────────────────────────────────────────────────────
  const root = document.createElement('div');
  root.id = 'geet-root';
  root.innerHTML = `
    <div id="geet-panel">
      <div id="geet-header">
        <span id="geet-logo">⚡ Geet</span>
        <div id="geet-header-actions">
          <button id="geet-minimize-btn" title="Minimize">−</button>
        </div>
      </div>

      <div id="geet-body">
        <div id="geet-lang-row">
          <span class="lang-pill" id="geet-src-label">DE</span>
          <button id="geet-swap-btn" title="Swap languages">⇄</button>
          <span class="lang-pill" id="geet-tgt-label">EN</span>
        </div>

        <button id="geet-toggle-btn" class="geet-btn--idle">
          <span id="geet-btn-icon">🎤</span>
          <span id="geet-btn-text">Start Transcribing</span>
        </button>

        <div id="geet-output">
          <div class="geet-box-label">Original</div>
          <div class="geet-box" id="geet-original">
            <span class="geet-placeholder">Your speech will appear here…</span>
          </div>
          <div id="geet-divider">↓ Translation</div>
          <div class="geet-box geet-box--translated" id="geet-translated">
            <span class="geet-placeholder">Translation will appear here…</span>
          </div>
        </div>

        <div id="geet-status"></div>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  // ── Element refs ───────────────────────────────────────────────────────────
  const panel       = root.querySelector('#geet-panel');
  const header      = root.querySelector('#geet-header');
  const body        = root.querySelector('#geet-body');
  const toggleBtn   = root.querySelector('#geet-toggle-btn');
  const swapBtn     = root.querySelector('#geet-swap-btn');
  const minimizeBtn = root.querySelector('#geet-minimize-btn');
  const srcLabel    = root.querySelector('#geet-src-label');
  const tgtLabel    = root.querySelector('#geet-tgt-label');
  const originalBox = root.querySelector('#geet-original');
  const translated  = root.querySelector('#geet-translated');
  const statusEl    = root.querySelector('#geet-status');

  // ── Drag ──────────────────────────────────────────────────────────────────
  let dragging = false, ox = 0, oy = 0, px = 0, py = 0;

  header.addEventListener('mousedown', e => {
    if (e.target.tagName === 'BUTTON') return;
    dragging = true;
    const r = panel.getBoundingClientRect();
    ox = e.clientX - r.left;
    oy = e.clientY - r.top;
    px = r.left;
    py = r.top;
    e.preventDefault();
  });

  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    panel.style.left   = `${e.clientX - ox}px`;
    panel.style.top    = `${e.clientY - oy}px`;
    panel.style.right  = 'auto';
    panel.style.bottom = 'auto';
  });

  document.addEventListener('mouseup', () => { dragging = false; });

  // ── Minimize ──────────────────────────────────────────────────────────────
  let minimized = false;
  minimizeBtn.addEventListener('click', () => {
    minimized = !minimized;
    body.style.display = minimized ? 'none' : 'block';
    minimizeBtn.textContent = minimized ? '+' : '−';
  });

  // ── Swap languages ────────────────────────────────────────────────────────
  swapBtn.addEventListener('click', () => {
    [sourceLang, targetLang] = [targetLang, sourceLang];
    srcLabel.textContent = sourceLang.toUpperCase();
    tgtLabel.textContent = targetLang.toUpperCase();
    clearOutput();
    if (isListening) {
      stopListening();
      startListening();
    }
  });

  // ── Toggle listening ──────────────────────────────────────────────────────
  toggleBtn.addEventListener('click', () => {
    isListening ? stopListening() : startListening();
  });

  function startListening() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setStatus('Speech recognition not supported. Use Chrome.');
      return;
    }

    finalBuffer = '';
    clearOutput();

    recognition = new SR();
    recognition.continuous      = true;
    recognition.interimResults  = true;
    recognition.lang            = sourceLang === 'de' ? 'de-DE' : 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      isListening = true;
      setBtn(true);
      setStatus('Listening…');
    };

    recognition.onresult = e => {
      let interim = '';
      let newFinal = '';

      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) {
          newFinal += t + ' ';
        } else {
          interim += t;
        }
      }

      if (newFinal) {
        finalBuffer += newFinal;
        setOriginal(finalBuffer.trim(), false);
        scheduleTranslation(finalBuffer.trim());
      } else if (interim) {
        setOriginal(finalBuffer + interim, true);
      }
    };

    recognition.onerror = e => {
      if (e.error === 'not-allowed') {
        setStatus('Microphone blocked — allow access in browser settings.');
      } else if (e.error === 'no-speech') {
        setStatus('No speech detected. Keep talking…');
        return;
      } else if (e.error !== 'aborted') {
        setStatus(`Error: ${e.error}`);
      }
      isListening = false;
      setBtn(false);
    };

    recognition.onend = () => {
      if (isListening) {
        // Auto-restart to keep it continuous
        try { recognition.start(); } catch (_) {}
      } else {
        setBtn(false);
        setStatus('Stopped.');
      }
    };

    recognition.start();
  }

  function stopListening() {
    isListening = false;
    recognition?.stop();
    recognition = null;
    setBtn(false);
    setStatus('Stopped.');
  }

  // ── Translate ─────────────────────────────────────────────────────────────
  function scheduleTranslation(text) {
    clearTimeout(translateTimer);
    translateTimer = setTimeout(() => doTranslate(text), 600);
  }

  async function doTranslate(text) {
    if (!text.trim()) return;
    setStatus('Translating…');
    try {
      const pair = `${sourceLang}|${targetLang}`;
      const url  = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${pair}`;
      const res  = await fetch(url);
      const data = await res.json();

      if (data.responseStatus === 200) {
        setTranslated(data.responseData.translatedText);
        setStatus('');
      } else {
        setStatus('Translation failed — try again.');
      }
    } catch (err) {
      setStatus('Network error — check your connection.');
    }
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  function setBtn(active) {
    toggleBtn.className = active ? 'geet-btn--active' : 'geet-btn--idle';
    root.querySelector('#geet-btn-icon').textContent = active ? '⏹' : '🎤';
    root.querySelector('#geet-btn-text').textContent = active ? 'Stop' : 'Start Transcribing';
  }

  function setOriginal(text, isInterim) {
    originalBox.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = text;
    if (isInterim) span.style.opacity = '0.6';
    originalBox.appendChild(span);
  }

  function setTranslated(text) {
    translated.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = text;
    translated.appendChild(span);
  }

  function clearOutput() {
    originalBox.innerHTML = '<span class="geet-placeholder">Your speech will appear here…</span>';
    translated.innerHTML  = '<span class="geet-placeholder">Translation will appear here…</span>';
    finalBuffer = '';
  }

  function setStatus(msg) {
    statusEl.textContent = msg;
  }
})();
