(() => {
  'use strict';

  const DEFAULT_BASE_URL = 'https://aiapi.mertali.me';
  const KEY_STORAGE = 'cekilis.anthropicApiKey';
  const BASE_URL_STORAGE = 'cekilis.anthropicBaseUrl';
  const AUTH_MODE_STORAGE = 'cekilis.anthropicAuthMode';
  const MODEL_STORAGE = 'cekilis.anthropicModel';
  const DEFAULT_MODEL = 'claude-opus-5-5';
  const MAX_FILE_BYTES = 12 * 1024 * 1024;
  const MAX_MESSAGE_FILES_BYTES = 20 * 1024 * 1024;
  const MAX_SESSION_FILE_BYTES = 16 * 1024 * 1024;
  const MAX_TEXT_CHARS = 180_000;
  const MAX_MESSAGE_TEXT_CHARS = 500_000;

  const ICONS = {
    plus: '<path d="M12 5v14M5 12h14"/>',
    chat: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-5.1A7.47 7.47 0 0 1 1 11.5 7.5 7.5 0 0 1 8.5 4h4A7.5 7.5 0 0 1 20 11.5Z" transform="translate(1 -1)"/><path d="M8 9h7M8 13h5"/>',
    settings: '<path d="M12 8.3a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4Z"/><path d="m19.4 13.5 1.1.9-1.5 2.6-1.4-.5a7.9 7.9 0 0 1-1.6.9l-.3 1.5h-3l-.3-1.5a7.9 7.9 0 0 1-1.6-.9l-1.4.5-1.5-2.6 1.1-.9a7.5 7.5 0 0 1 0-1.9l-1.1-.9 1.5-2.6 1.4.5a7.9 7.9 0 0 1 1.6-.9l.3-1.5h3l.3 1.5a7.9 7.9 0 0 1 1.6.9l1.4-.5 1.5 2.6-1.1.9a7.5 7.5 0 0 1 0 1.9Z" transform="translate(-1 -1)"/>',
    'chevron-right': '<path d="m9 18 6-6-6-6"/>',
    'arrow-up': '<path d="M12 19V5M5.5 11.5 12 5l6.5 6.5"/>',
    paperclip: '<path d="m21.4 11.1-8.9 8.9a5.5 5.5 0 0 1-7.8-7.8l9.2-9.1a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.4-8.3"/>',
    file: '<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7M8 14h8M8 18h6"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20M8 7h7"/>',
    x: '<path d="m18 6-12 12M6 6l12 12"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/><path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7c1.4 0 2.7-.4 3.8-1"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8-8L22 7.4l-2 2 1.6 1.6-2.5 2.5-1.6-1.6-4 4"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20M12 2a15.3 15.3 0 0 0 0 20"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    refresh: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 9A7 7 0 0 1 18 6.4L20 12M4 12l2 5.6A7 7 0 0 0 18.4 15"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
    spark: '<path d="M12 2.5 14.4 9.6 21.5 12l-7.1 2.4L12 21.5l-2.4-7.1L2.5 12l7.1-2.4L12 2.5Z" fill="currentColor" stroke="none"/><path d="m19 2 .8 2.2L22 5l-2.2.8L19 8l-.8-2.2L16 5l2.2-.8L19 2Z" fill="currentColor" stroke="none"/>',
    'file-text': '<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7M8 14h8M8 18h6"/>',
    pdf: '<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7M8 14h8M8 17h5"/><path d="M8 11h3"/>',
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const svgIcon = (name, extraClass = '') => `<svg class="${extraClass}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.file}</svg>`;

  function getStored(key, fallback = '') {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  }
  function setStored(key, value) {
    try { localStorage.setItem(key, value); return true; } catch { return false; }
  }
  function removeStored(key) {
    try { localStorage.removeItem(key); } catch { /* Local storage can be disabled. */ }
  }

  let apiKey = getStored(KEY_STORAGE);
  let apiBaseUrl = getStored(BASE_URL_STORAGE, DEFAULT_BASE_URL) || DEFAULT_BASE_URL;
  let authMode = getStored(AUTH_MODE_STORAGE, 'bearer') === 'bearer' ? 'bearer' : 'api-key';
  let authModeManuallySet = false;
  let modelId = getStored(MODEL_STORAGE, DEFAULT_MODEL) || DEFAULT_MODEL;

  // Mert AI issues sk-ai tokens for its Claude Code-compatible Bearer endpoint.
  // Repair settings saved by the earlier direct-Anthropic version automatically.
  if (/^sk-ai-/i.test(apiKey.trim())) {
    apiBaseUrl = DEFAULT_BASE_URL;
    authMode = 'bearer';
    setStored(BASE_URL_STORAGE, apiBaseUrl);
    setStored(AUTH_MODE_STORAGE, authMode);
  }

  let activeSessionId = '';
  let sessions = [];
  let pendingFiles = [];
  let isSending = false;
  let activeController = null;
  let toastTimer = 0;
  let dragDepth = 0;

  function newSession() {
    return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title: 'Yeni sohbet', createdAt: Date.now(), messages: [], fileBytes: 0 };
  }

  const firstSession = newSession();
  sessions.push(firstSession);
  activeSessionId = firstSession.id;

  function getActiveSession() {
    return sessions.find((session) => session.id === activeSessionId) || sessions[0];
  }

  function setIcon(id, name) {
    const element = document.getElementById(id);
    if (element) element.innerHTML = svgIcon(name);
  }

  function initializeIcons() {
    setIcon('newChatIcon', 'plus');
    setIcon('settingsNavIcon', 'settings');
    setIcon('settingsArrow', 'chevron-right');
    setIcon('mobileMenu', 'menu');
    setIcon('sidebarClose', 'x');
    setIcon('topSettingsButton', 'settings');
    setIcon('eyebrowStar', 'spark');
    setIcon('setupIcon', 'key');
    setIcon('setupArrow', 'chevron-right');
    setIcon('ideaIcon', 'spark');
    setIcon('filesIcon', 'file');
    setIcon('codeIcon', 'code');
    setIcon('learnIcon', 'book');
    setIcon('cardArrow1', 'chevron-right');
    setIcon('cardArrow2', 'chevron-right');
    setIcon('cardArrow3', 'chevron-right');
    setIcon('cardArrow4', 'chevron-right');
    setIcon('shieldIcon', 'shield');
    setIcon('localNoteIcon', 'lock');
    setIcon('dropIcon', 'upload');
    setIcon('attachIcon', 'paperclip');
    setIcon('modalMark', 'spark');
    setIcon('baseUrlIcon', 'globe');
    setIcon('baseUrlCaptionIcon', 'shield');
    setIcon('authModeIcon', 'lock');
    setIcon('keyIcon', 'key');
    setIcon('keyCaptionIcon', 'shield');
    setIcon('privacyIcon', 'lock');
    setIcon('revealKeyButton', 'eye');
    setIcon('closeSettingsButton', 'x');
    setIcon('saveIcon', 'check');
    setIcon('toastIcon', 'check');
  }

  function formatSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10 * 1024 ? 1 : 0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(bytes < 10 * 1024 * 1024 ? 1 : 0)} MB`;
  }

  function fileExtension(name) {
    const last = String(name || '').split('.').pop();
    return last && last !== name ? last.toLowerCase() : '';
  }

  function guessMime(name) {
    const extension = fileExtension(name);
    const known = {
      pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', gif: 'image/gif', webp: 'image/webp',
      svg: 'image/svg+xml', txt: 'text/plain', md: 'text/markdown', markdown: 'text/markdown', csv: 'text/csv', tsv: 'text/tab-separated-values',
      json: 'application/json', xml: 'application/xml', html: 'text/html', htm: 'text/html', css: 'text/css', js: 'text/javascript', mjs: 'text/javascript', cjs: 'text/javascript',
      ts: 'text/typescript', jsx: 'text/jsx', tsx: 'text/tsx', py: 'text/x-python', rb: 'text/x-ruby', java: 'text/x-java-source', c: 'text/x-c', h: 'text/x-c',
      cpp: 'text/x-c++src', hpp: 'text/x-c++hdr', cs: 'text/plain', go: 'text/plain', rs: 'text/plain', php: 'text/plain', sh: 'text/x-shellscript', sql: 'text/x-sql',
      yaml: 'text/yaml', yml: 'text/yaml', toml: 'text/plain', ini: 'text/plain', log: 'text/plain', conf: 'text/plain', tex: 'text/plain',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', doc: 'application/msword', xls: 'application/vnd.ms-excel',
      ppt: 'application/vnd.ms-powerpoint', zip: 'application/zip', mp3: 'audio/mpeg', wav: 'audio/wav', mp4: 'video/mp4', mov: 'video/quicktime',
    };
    return known[extension] || 'application/octet-stream';
  }

  function isTextFile(file, mime) {
    const ext = fileExtension(file.name);
    const textExtensions = new Set(['txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'xml', 'html', 'htm', 'css', 'js', 'mjs', 'cjs', 'ts', 'jsx', 'tsx', 'py', 'rb', 'java', 'c', 'h', 'cpp', 'hpp', 'cs', 'go', 'rs', 'php', 'sh', 'sql', 'yaml', 'yml', 'toml', 'ini', 'log', 'conf', 'tex', 'svg', 'rst', 'ipynb', 'srt', 'vtt', 'env', 'gitignore', 'dockerfile', 'makefile']);
    return mime.startsWith('text/') || ['application/json', 'application/xml', 'application/javascript', 'application/x-yaml'].includes(mime) || textExtensions.has(ext);
  }

  function fileKind(file) {
    const mime = file.type || guessMime(file.name);
    if (mime === 'application/pdf' || fileExtension(file.name) === 'pdf') return 'pdf';
    if (['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(mime)) return 'image';
    if (isTextFile(file, mime)) return 'text';
    return 'other';
  }

  function fileIconFor(kind, name = '') {
    if (kind === 'image') return 'image';
    if (kind === 'pdf' || fileExtension(name) === 'pdf') return 'pdf';
    if (['js', 'ts', 'py', 'html', 'css', 'json', 'sql', 'sh'].includes(fileExtension(name))) return 'code';
    if (kind === 'text') return 'file-text';
    return 'file';
  }

  function addFiles(fileList) {
    const incoming = [...(fileList || [])];
    if (!incoming.length) return;
    let total = pendingFiles.reduce((sum, item) => sum + item.file.size, 0);
    let added = 0;
    for (const file of incoming) {
      if (file.size > MAX_FILE_BYTES) {
        showToast(`${file.name} 12 MB sınırını aşıyor.`, 'alert');
        continue;
      }
      if (total + file.size > MAX_MESSAGE_FILES_BYTES) {
        showToast('Tek mesajdaki dosyaların toplamı 20 MB ile sınırlı.', 'alert');
        continue;
      }
      pendingFiles.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, file });
      total += file.size;
      added += 1;
    }
    if (added) renderPendingFiles();
  }

  function renderPendingFiles() {
    const list = $('#pendingFiles');
    list.replaceChildren();
    pendingFiles.forEach((item) => {
      const kind = fileKind(item.file);
      const chip = document.createElement('div');
      chip.className = 'file-chip';
      const glyph = document.createElement('span');
      glyph.className = 'file-chip-icon';
      glyph.innerHTML = svgIcon(fileIconFor(kind, item.file.name));
      const copy = document.createElement('span');
      copy.className = 'file-chip-copy';
      const name = document.createElement('span');
      name.className = 'file-chip-name';
      name.textContent = item.file.name;
      const size = document.createElement('span');
      size.className = 'file-chip-size';
      size.textContent = `${formatSize(item.file.size)} · ${kind === 'other' ? 'dosya eklendi' : 'hazır'}`;
      copy.append(name, size);
      const remove = document.createElement('button');
      remove.className = 'file-chip-remove';
      remove.type = 'button';
      remove.setAttribute('aria-label', `${item.file.name} dosyasını kaldır`);
      remove.innerHTML = svgIcon('x');
      remove.addEventListener('click', () => {
        pendingFiles = pendingFiles.filter((candidate) => candidate.id !== item.id);
        renderPendingFiles();
        updateSendButton();
      });
      chip.append(glyph, copy, remove);
      list.append(chip);
    });
    updateSendButton();
  }

  function updateApiStatus() {
    const connected = Boolean(apiKey.trim());
    const button = $('#apiStatusButton');
    button.classList.toggle('connected', connected);
    $('#apiStatusText').textContent = connected ? 'Token hazır' : 'API ayarla';
    $('#sidebarKeyStatus').textContent = connected ? 'Bağlantı hazır' : 'API adresi ve token ekle';
    $('#setupCard').hidden = connected;
  }

  function suggestedAuthMode(baseUrl) {
    try {
      return new URL(baseUrl).hostname.toLowerCase() === 'api.anthropic.com' ? 'api-key' : 'bearer';
    } catch { return 'api-key'; }
  }

  function updateAuthModeUI() {
    const bearer = $('#authModeSelect').value === 'bearer';
    $('#tokenFieldLabel').textContent = bearer ? 'BEARER AUTH TOKEN' : 'ANTHROPIC API KEY';
    $('#apiKeyInput').placeholder = bearer ? 'sk-ai-…' : 'sk-ant-api03-…';
    $('#keyCaptionText').textContent = bearer
      ? 'ANTHROPIC_AUTH_TOKEN değerini buraya yapıştır. Token seçtiğin Base URL’e gönderilir.'
      : 'Anahtar yalnızca bu tarayıcıda saklanır; API isteği seçtiğin adrese gider.';
    $('#authModeCaption').textContent = bearer
      ? 'Sağlayıcın Claude Code ayarında ANTHROPIC_AUTH_TOKEN veriyorsa Bearer token seç.'
      : 'Resmî Anthropic API anahtarı x-api-key başlığıyla gönderilir.';
  }

  function normalizeBaseUrl(value) {
    const raw = String(value || '').trim();
    if (!raw) throw new Error('API Base URL alanını doldur.');
    let parsed;
    try { parsed = new URL(raw); }
    catch { throw new Error('Geçerli bir Base URL gir. Örnek: https://aiapi.mertali.me'); }
    const localHttp = parsed.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
    if (parsed.protocol !== 'https:' && !localHttp) throw new Error('Güvenlik için Base URL https:// ile başlamalıdır.');
    if (parsed.username || parsed.password || parsed.search || parsed.hash) throw new Error('Base URL içinde kullanıcı bilgisi, query veya # bölümü kullanma.');
    return `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '');
  }

  function messagesEndpoint(baseUrl) {
    const base = baseUrl.trim().replace(/\/+$/, '');
    if (/\/v1\/messages$/i.test(base) || /\/messages$/i.test(base)) return base;
    if (/\/v1$/i.test(base)) return `${base}/messages`;
    return `${base}/v1/messages`;
  }

  function isOfficialAnthropicBase(baseUrl) {
    try { return new URL(baseUrl).hostname.toLowerCase() === 'api.anthropic.com'; }
    catch { return false; }
  }

  function updateSendButton() {
    const inputHasText = $('#promptInput').value.trim().length > 0;
    const hasFiles = pendingFiles.length > 0;
    const button = $('#sendButton');
    button.innerHTML = svgIcon(isSending && activeController ? 'stop' : 'arrow-up');
    button.classList.toggle('is-stop', Boolean(isSending && activeController));
    if (isSending && activeController) {
      button.disabled = false;
      button.setAttribute('aria-label', 'Yanıtı durdur');
      return;
    }
    button.disabled = isSending || (!inputHasText && !hasFiles);
    button.setAttribute('aria-label', 'Mesajı gönder');
  }

  function renderThreadList() {
    const list = $('#threadList');
    list.replaceChildren();
    const sorted = [...sessions].sort((a, b) => b.createdAt - a.createdAt);
    $('#emptyThreadNote').hidden = sorted.length > 0;
    for (const session of sorted) {
      const button = document.createElement('button');
      button.className = `thread-button${session.id === activeSessionId ? ' active' : ''}`;
      button.type = 'button';
      button.title = session.title;
      const iconSpan = document.createElement('span');
      iconSpan.innerHTML = svgIcon('chat');
      const title = document.createElement('span');
      title.className = 'thread-title';
      title.textContent = session.title;
      button.append(iconSpan.firstElementChild, title);
      button.addEventListener('click', () => {
        activeSessionId = session.id;
        closeMobileSidebar();
        renderApp();
      });
      list.append(button);
    }
  }

  function createUserAttachmentCard(attachment) {
    const card = document.createElement('div');
    card.className = 'user-attachment';
    const glyph = document.createElement('span');
    glyph.className = 'attachment-type-icon';
    glyph.innerHTML = svgIcon(fileIconFor(attachment.kind, attachment.name));
    const details = document.createElement('span');
    details.className = 'attachment-details';
    const name = document.createElement('span');
    name.className = 'attachment-name';
    name.textContent = attachment.name;
    const meta = document.createElement('span');
    meta.className = 'attachment-meta';
    meta.textContent = `${formatSize(attachment.size)} · ${attachment.status || 'eklendi'}`;
    if (attachment.kind === 'other' || attachment.status === 'Sadece dosya bilgisi iletildi') meta.classList.add('attachment-warning');
    details.append(name, meta);
    card.append(glyph, details);
    return card;
  }

  function appendInline(parent, text) {
    const pattern = /(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s<>]+)/g;
    let cursor = 0;
    let match;
    while ((match = pattern.exec(text)) !== null) {
      if (match.index > cursor) parent.append(document.createTextNode(text.slice(cursor, match.index)));
      const token = match[0];
      if (token.startsWith('**') || token.startsWith('__')) {
        const strong = document.createElement('strong');
        strong.textContent = token.slice(2, -2);
        parent.append(strong);
      } else if (token.startsWith('`')) {
        const code = document.createElement('code');
        code.className = 'inline-code';
        code.textContent = token.slice(1, -1);
        parent.append(code);
      } else if (token.startsWith('*')) {
        const em = document.createElement('em');
        em.textContent = token.slice(1, -1);
        parent.append(em);
      } else {
        const markdownLink = token.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
        let label = markdownLink ? markdownLink[1] : token;
        let href = markdownLink ? markdownLink[2] : token;
        const trailing = markdownLink ? '' : (href.match(/[.,!?;:]+$/)?.[0] || '');
        if (trailing) href = href.slice(0, -trailing.length);
        const link = document.createElement('a');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = label;
        parent.append(link);
        if (trailing) parent.append(document.createTextNode(trailing));
      }
      cursor = pattern.lastIndex;
    }
    if (cursor < text.length) parent.append(document.createTextNode(text.slice(cursor)));
  }

  function createCodeCard(code, language, filename) {
    const card = document.createElement('div');
    card.className = 'code-card';
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const label = document.createElement('span');
    label.className = 'code-language';
    label.textContent = filename || language || 'metin';
    const actions = document.createElement('div');
    actions.className = 'code-actions';
    const copyButton = document.createElement('button');
    copyButton.className = 'code-action';
    copyButton.type = 'button';
    copyButton.innerHTML = `${svgIcon('copy')}<span>Kopyala</span>`;
    copyButton.addEventListener('click', async () => {
      const ok = await copyText(code);
      if (ok) {
        copyButton.innerHTML = `${svgIcon('check')}<span>Kopyalandı</span>`;
        window.setTimeout(() => { copyButton.innerHTML = `${svgIcon('copy')}<span>Kopyala</span>`; }, 1500);
      } else showToast('Panoya kopyalanamadı.', 'alert');
    });
    const downloadButton = document.createElement('button');
    downloadButton.className = 'code-action';
    downloadButton.type = 'button';
    downloadButton.innerHTML = `${svgIcon('download')}<span>İndir</span>`;
    downloadButton.addEventListener('click', () => downloadTextFile(code, filename || filenameForLanguage(language)));
    actions.append(copyButton, downloadButton);
    toolbar.append(label, actions);
    const pre = document.createElement('pre');
    const codeElement = document.createElement('code');
    codeElement.textContent = code;
    pre.append(codeElement);
    card.append(toolbar, pre);
    return card;
  }

  function filenameForLanguage(language) {
    const normalized = (language || '').toLowerCase().split(/[\s,]/)[0];
    const mapping = {
      js: 'kod.js', javascript: 'kod.js', jsx: 'kod.jsx', mjs: 'kod.mjs', ts: 'kod.ts', typescript: 'kod.ts', tsx: 'kod.tsx',
      py: 'kod.py', python: 'kod.py', html: 'kod.html', htm: 'kod.html', css: 'kod.css', scss: 'kod.scss', json: 'veri.json',
      yaml: 'veri.yaml', yml: 'veri.yml', md: 'notlar.md', markdown: 'notlar.md', csv: 'veri.csv', sql: 'sorgu.sql', sh: 'komut.sh',
      bash: 'komut.sh', shell: 'komut.sh', xml: 'veri.xml', svg: 'gorsel.svg', java: 'kod.java', c: 'kod.c', cpp: 'kod.cpp',
      go: 'kod.go', rust: 'kod.rs', rs: 'kod.rs', php: 'kod.php', ruby: 'kod.rb', txt: 'metin.txt', text: 'metin.txt',
    };
    return mapping[normalized] || 'metin.txt';
  }

  function renderMarkdown(container, text) {
    const lines = text.split('\n');
    let index = 0;
    let pendingFilename = '';
    while (index < lines.length) {
      const line = lines[index];
      if (!line.trim()) { index += 1; continue; }

      const fileMarker = line.match(/^\s*###\s+FILE:\s*(.+?)\s*$/i);
      if (fileMarker) {
        let next = index + 1;
        while (next < lines.length && !lines[next].trim()) next += 1;
        if (next < lines.length && /^\s*```/.test(lines[next])) {
          pendingFilename = fileMarker[1].trim();
          index += 1;
          continue;
        }
      }

      if (/^\s*```/.test(line)) {
        const language = line.replace(/^\s*```/, '').trim();
        index += 1;
        const codeLines = [];
        while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
          codeLines.push(lines[index]);
          index += 1;
        }
        if (index < lines.length) index += 1;
        const filename = pendingFilename;
        pendingFilename = '';
        container.append(createCodeCard(codeLines.join('\n'), language, filename));
        continue;
      }

      const heading = line.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        const element = document.createElement(`h${heading[1].length}`);
        appendInline(element, heading[2]);
        container.append(element);
        index += 1;
        continue;
      }

      if (/^\s*>/.test(line)) {
        const quote = document.createElement('blockquote');
        const quoteLines = [];
        while (index < lines.length && /^\s*>/.test(lines[index])) {
          quoteLines.push(lines[index].replace(/^\s*>\s?/, ''));
          index += 1;
        }
        appendInline(quote, quoteLines.join(' '));
        container.append(quote);
        continue;
      }

      const unordered = line.match(/^\s*[-*+]\s+(.+)$/);
      const ordered = line.match(/^\s*\d+[.)]\s+(.+)$/);
      if (unordered || ordered) {
        const list = document.createElement(ordered ? 'ol' : 'ul');
        while (index < lines.length) {
          const itemMatch = lines[index].match(ordered ? /^\s*\d+[.)]\s+(.+)$/ : /^\s*[-*+]\s+(.+)$/);
          if (!itemMatch) break;
          const item = document.createElement('li');
          appendInline(item, itemMatch[1]);
          list.append(item);
          index += 1;
        }
        container.append(list);
        continue;
      }

      const paragraphLines = [];
      while (index < lines.length && lines[index].trim() && !/^\s*```/.test(lines[index]) && !/^#{1,3}\s+/.test(lines[index]) && !/^\s*>/.test(lines[index]) && !/^\s*[-*+]\s+/.test(lines[index]) && !/^\s*\d+[.)]\s+/.test(lines[index])) {
        if (/^\s*###\s+FILE:\s*/i.test(lines[index])) break;
        paragraphLines.push(lines[index]);
        index += 1;
      }
      if (paragraphLines.length) {
        const paragraph = document.createElement('p');
        appendInline(paragraph, paragraphLines.join('\n'));
        container.append(paragraph);
      } else {
        // Avoid getting stuck on an unsupported markdown marker.
        const paragraph = document.createElement('p');
        appendInline(paragraph, line);
        container.append(paragraph);
        index += 1;
      }
    }
  }

  async function copyText(value) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        return true;
      }
      const temporary = document.createElement('textarea');
      temporary.value = value;
      temporary.style.position = 'fixed';
      temporary.style.opacity = '0';
      document.body.append(temporary);
      temporary.select();
      const copied = document.execCommand('copy');
      temporary.remove();
      return copied;
    } catch { return false; }
  }

  function safeFilename(name) {
    const clean = String(name || 'metin.txt').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').trim();
    return clean || 'metin.txt';
  }

  function downloadTextFile(content, name) {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = safeFilename(name);
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderMessage(message) {
    const row = document.createElement('article');
    row.className = `message-row ${message.role === 'user' ? 'message-user' : 'message-assistant'}`;
    if (message.role === 'user') {
      if (message.text) {
        const body = document.createElement('div');
        body.className = 'message-content';
        body.textContent = message.text;
        row.append(body);
      }
      if (message.attachments?.length) {
        const attachments = document.createElement('div');
        attachments.className = 'user-attachments';
        for (const attachment of message.attachments) attachments.append(createUserAttachmentCard(attachment));
        row.append(attachments);
      }
      return row;
    }

    const mark = document.createElement('div');
    mark.className = 'message-mark';
    const badge = document.createElement('span');
    badge.className = 'assistant-mark';
    badge.innerHTML = svgIcon('spark');
    const label = document.createElement('span');
    label.textContent = 'Claude';
    mark.append(badge, label);
    row.append(mark);

    if (message.error) {
      const error = document.createElement('div');
      error.className = 'assistant-error';
      const glyph = document.createElement('span');
      glyph.innerHTML = svgIcon('alert');
      const content = document.createElement('div');
      const errorText = document.createElement('div');
      errorText.textContent = message.text || 'Yanıt alınamadı.';
      const retry = document.createElement('button');
      retry.className = 'retry-button';
      retry.type = 'button';
      retry.innerHTML = `${svgIcon('refresh')}<span>Yeniden dene</span>`;
      retry.addEventListener('click', () => retryAssistant(message.id));
      content.append(errorText, retry);
      error.append(glyph, content);
      row.append(error);
      return row;
    }

    const body = document.createElement('div');
    body.className = 'message-content';
    if (message.text) renderMarkdown(body, message.text);
    if (message.streaming && !message.text) {
      const status = document.createElement('div');
      status.className = 'streaming-indicator';
      status.innerHTML = '<span class="typing-dots"><i></i><i></i><i></i></span><span>Claude düşünüyor…</span>';
      body.append(status);
    } else if (message.streaming && message.text) {
      const status = document.createElement('div');
      status.className = 'streaming-indicator';
      status.innerHTML = '<span class="typing-dots"><i></i><i></i><i></i></span><span>Yanıt yazılıyor…</span>';
      body.append(status);
    }
    if (message.text || message.streaming) row.append(body);
    if (message.stopped) {
      const stopped = document.createElement('div');
      stopped.className = 'stopped-note';
      stopped.textContent = 'Yanıt durduruldu.';
      row.append(stopped);
    }
    return row;
  }

  function renderConversation() {
    const session = getActiveSession();
    const hasMessages = session.messages.length > 0;
    $('#welcome').hidden = hasMessages;
    $('#messages').hidden = !hasMessages;
    $('#activeTitle').textContent = session.title;
    if (!hasMessages) return;

    const container = $('#conversation');
    const shouldStick = container.scrollHeight - container.scrollTop - container.clientHeight < 150;
    const messages = $('#messages');
    messages.replaceChildren(...session.messages.map(renderMessage));
    if (shouldStick) container.scrollTop = container.scrollHeight;
  }

  function renderApp() {
    renderThreadList();
    renderConversation();
    updateApiStatus();
    updateSendButton();
  }

  function showToast(message, iconName = 'check') {
    const toast = $('#toast');
    $('#toastText').textContent = message;
    setIcon('toastIcon', iconName);
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
  }

  function openSettings() {
    $('#apiKeyInput').value = apiKey;
    $('#apiBaseUrlInput').value = apiBaseUrl;
    $('#authModeSelect').value = authMode;
    $('#modelInput').value = modelId;
    authModeManuallySet = false;
    updateAuthModeUI();
    $('#settingsError').hidden = true;
    $('#settingsError').textContent = '';
    $('#apiKeyInput').type = 'password';
    setIcon('revealKeyButton', 'eye');
    $('#settingsModal').hidden = false;
    window.setTimeout(() => $('#apiBaseUrlInput').focus(), 30);
  }

  function closeSettings() {
    $('#settingsModal').hidden = true;
  }

  function openMobileSidebar() {
    document.body.classList.add('sidebar-open');
    $('#mobileShade').hidden = false;
  }

  function closeMobileSidebar() {
    document.body.classList.remove('sidebar-open');
    $('#mobileShade').hidden = true;
  }

  function updateSessionTitle(session, messageText, attachments) {
    if (session.messages.filter((message) => message.role === 'user').length > 1 || session.title !== 'Yeni sohbet') return;
    const seed = messageText.trim() || attachments.map((attachment) => attachment.name).join(', ') || 'Dosya sohbeti';
    session.title = seed.length > 35 ? `${seed.slice(0, 34).trim()}…` : seed;
    session.createdAt = Date.now();
  }

  function readAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Dosya okunamadı.'));
      reader.onload = () => {
        const result = String(reader.result || '');
        const comma = result.indexOf(',');
        resolve(comma >= 0 ? result.slice(comma + 1) : result);
      };
      reader.readAsDataURL(file);
    });
  }

  function readTextContent(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Metin dosyası okunamadı.'));
      reader.onload = () => resolve(String(reader.result || ''));
      reader.readAsText(file);
    });
  }

  async function prepareAttachments(attachments, message) {
    const blocks = [{ type: 'text', text: message.text || 'Lütfen eklediğim dosyaları incele.' }];
    let totalTextChars = 0;
    for (const attachment of attachments) {
      const { file } = attachment;
      const mime = file.type || guessMime(file.name);
      const kind = fileKind(file);
      attachment.kind = kind;
      attachment.status = 'İçerik hazırlanıyor';
      renderConversation();
      try {
        if (kind === 'image') {
          const base64 = await readAsBase64(file);
          blocks.push({ type: 'text', text: `Kullanıcının eklediği görsel: ${file.name}` });
          blocks.push({ type: 'image', source: { type: 'base64', media_type: mime, data: base64 } });
          attachment.status = 'Görsel Claude’a iletildi';
        } else if (kind === 'pdf') {
          const base64 = await readAsBase64(file);
          blocks.push({ type: 'text', text: `Kullanıcının eklediği PDF belgesi: ${file.name}` });
          blocks.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64 } });
          attachment.status = 'PDF Claude’a iletildi';
        } else if (kind === 'text') {
          let content = await readTextContent(file);
          const allowedChars = Math.min(MAX_TEXT_CHARS, Math.max(0, MAX_MESSAGE_TEXT_CHARS - totalTextChars));
          const truncated = content.length > allowedChars;
          if (!allowedChars) {
            blocks.push({ type: 'text', text: `\n\n[${file.name} dosyası bu mesaj için ayrılan metin sınırını aştığı için içeriği iletilmedi.]` });
            attachment.status = 'Metin sınırı aşıldı';
            continue;
          }
          content = content.slice(0, allowedChars);
          totalTextChars += content.length;
          if (truncated) content += '\n\n[Dosya/metin sınırı nedeniyle devamı kısaltıldı.]';
          blocks.push({ type: 'text', text: `\n\n--- ${file.name} (${mime}) ---\n${content}\n--- ${file.name} sonu ---` });
          attachment.status = truncated ? 'Metnin ilk bölümü iletildi' : 'Metin Claude’a iletildi';
        } else {
          blocks.push({ type: 'text', text: `\n\n[Kullanıcının eklediği dosya: ${file.name}; tür: ${mime}; boyut: ${formatSize(file.size)}. Bu dosya biçiminin ikili içeriği Claude Messages API tarafından doğrudan desteklenmediği için yalnızca dosya adı, türü ve boyutu iletildi. İçeriği inceleyebilmesi için PDF, desteklenen bir görsel veya metin biçimine dönüştürülmüş bir sürümünü iste.]` });
          attachment.status = 'Sadece dosya bilgisi iletildi';
        }
      } catch (error) {
        attachment.status = 'Dosya okunamadı';
        blocks.push({ type: 'text', text: `\n\n[${file.name} dosyasının içeriği okunamadı. Hata: ${error.message || 'bilinmeyen hata'}]` });
      }
      renderConversation();
    }
    message.blocks = blocks;
  }

  const SYSTEM_PROMPT = [
    'Yanıtlarını kullanıcının diliyle ver; varsayılan dil Türkçedir. Açık, nazik, doğrudan ve faydalı ol.',
    'Eklenen PDF, görsel ve metin dosyalarını dikkatlice incele. Kullanıcıya dosya türünün içeriğinin API tarafından okunamadığı açıkça belirtilmişse, dosyanın içeriğini görmüş gibi davranma.',
    'Kullanıcı indirilebilir bir metin/kod dosyası istediğinde kısa bir açıklamanın ardından her dosyayı şu biçimde sun: tek satırda `### FILE: dosya-adi.uzanti`, hemen ardından uygun dil etiketiyle tek bir üçlü ters tırnak kod bloğu içinde dosyanın tam içeriği. Dosya adında boşluk kullanma. Bu uygulama kod bloklarına indir ve kopyala düğmeleri ekler.',
    'Claude Messages API yanıtları metindir; gerçek ikili dosya, resim, ses veya video eki oluşturduğunu iddia etme. İkili biçimler istenirse uygun metin/kaynak dosyası, SVG/CSV/JSON gibi metin tabanlı bir alternatif veya oluşturma talimatı sun.',
    'Gerekli olduğunda belirsizlikleri belirt. Kod ve yapılandırma dosyalarında eksiksiz, çalıştırılabilir içerik sunmaya çalış.',
  ].join('\n');

  function apiErrorFromResponse(payload, status) {
    const message = payload?.error?.message || payload?.message || `API isteği başarısız oldu (HTTP ${status}).`;
    return new Error(message);
  }

  async function parseErrorResponse(response) {
    let body = '';
    try { body = await response.text(); } catch { /* Keep the HTTP status as a fallback. */ }
    if (body) {
      try { return apiErrorFromResponse(JSON.parse(body), response.status); }
      catch (error) {
        if (error instanceof SyntaxError) return new Error(body.slice(0, 600));
        return error;
      }
    }
    return new Error(`API isteği başarısız oldu (HTTP ${response.status}).`);
  }

  async function consumeEventStream(response, onText) {
    if (!response.body) throw new Error('Tarayıcı bu yanıt akışını okuyamadı.');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let fullText = '';

    const handleFrame = (frame) => {
      const data = frame.split('\n').filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trimStart()).join('\n');
      if (!data || data === '[DONE]') return;
      let event;
      try { event = JSON.parse(data); } catch { return; }
      if (event.type === 'error') throw new Error(event.error?.message || 'Anthropic yanıt akışında bir hata oluştu.');
      if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta' && typeof event.delta.text === 'string') {
        fullText += event.delta.text;
        onText(event.delta.text, fullText);
      }
    };

    while (true) {
      const { value, done } = await reader.read();
      buffer += decoder.decode(value || new Uint8Array(), { stream: !done }).replace(/\r\n/g, '\n');
      let divider = buffer.indexOf('\n\n');
      while (divider !== -1) {
        const frame = buffer.slice(0, divider);
        buffer = buffer.slice(divider + 2);
        handleFrame(frame);
        divider = buffer.indexOf('\n\n');
      }
      if (done) break;
    }
    if (buffer.trim()) handleFrame(buffer);
    return fullText;
  }

  function explainApiError(error) {
    const raw = String(error?.message || error || 'Bilinmeyen hata');
    const lower = raw.toLowerCase();
    if (lower.includes('model') && (lower.includes('not_found') || lower.includes('not found') || lower.includes('does not exist'))) {
      return `${raw} Ayarlar bölümünden hesabında etkin olan Claude model kimliğini kontrol et.`;
    }
    if (lower.includes('authentication') || lower.includes('invalid x-api-key') || lower.includes('api key') || lower.includes('unauthorized') || lower.includes('invalid token')) {
      return `${raw} Base URL ile doğrulama biçimini (x-api-key veya Bearer) sağlayıcının verdiği ayarlarla eşleştir; tokenı/anahtarı kontrol et.`;
    }
    if (lower.includes('rate_limit') || lower.includes('rate limit') || lower.includes('overloaded')) {
      return `${raw} Biraz bekleyip yeniden deneyebilirsin.`;
    }
    if (error instanceof TypeError || lower.includes('failed to fetch') || lower.includes('networkerror')) {
      return 'API sağlayıcısına bağlanılamadı. Base URL, internet bağlantısı ve sağlayıcının tarayıcıdan gelen CORS isteklerine izin verip vermediğini kontrol et.';
    }
    return raw;
  }

  async function runAssistant(session) {
    if (!apiKey.trim()) {
      activeController = null;
      isSending = false;
      openSettings();
      showToast('Sohbete devam etmek için API tokenını/anahtarını ekle.', 'key');
      updateSendButton();
      renderApp();
      return;
    }
    const assistantMessage = { id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, role: 'assistant', text: '', streaming: true };
    session.messages.push(assistantMessage);
    activeController = new AbortController();
    renderApp();
    updateSendButton();

    const apiMessages = session.messages
      .filter((message) => (message.role === 'user' && Array.isArray(message.blocks)) || (message.role === 'assistant' && !message.error && !message.streaming && typeof message.text === 'string' && message.text.length > 0))
      .map((message) => ({ role: message.role, content: message.role === 'user' ? message.blocks : message.text }));

    try {
      const baseUrl = normalizeBaseUrl(apiBaseUrl);
      const headers = {
        'content-type': 'application/json',
        'anthropic-version': '2023-06-01',
      };
      if (authMode === 'bearer') headers.authorization = `Bearer ${apiKey.trim()}`;
      else headers['x-api-key'] = apiKey.trim();
      if (isOfficialAnthropicBase(baseUrl)) headers['anthropic-dangerous-direct-browser-access'] = 'true';

      const response = await fetch(messagesEndpoint(baseUrl), {
        method: 'POST',
        signal: activeController.signal,
        headers,
        body: JSON.stringify({
          model: modelId.trim() || DEFAULT_MODEL,
          max_tokens: 8192,
          stream: true,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });
      if (!response.ok) throw await parseErrorResponse(response);
      await consumeEventStream(response, (_chunk, fullText) => {
        assistantMessage.text = fullText;
        renderConversation();
      });
      assistantMessage.streaming = false;
      if (!assistantMessage.text) assistantMessage.text = 'Yanıt alınamadı. Lütfen yeniden dene.';
    } catch (error) {
      assistantMessage.streaming = false;
      if (error?.name === 'AbortError') {
        assistantMessage.stopped = true;
        if (!assistantMessage.text) assistantMessage.text = '';
      } else {
        assistantMessage.error = true;
        assistantMessage.text = explainApiError(error);
      }
    } finally {
      activeController = null;
      isSending = false;
      renderApp();
      updateSendButton();
      $('#promptInput').focus({ preventScroll: true });
    }
  }

  async function retryAssistant(messageId) {
    if (isSending) return;
    if (!apiKey.trim()) {
      openSettings();
      showToast('Yeniden denemek için API tokenını/anahtarını ekle.', 'key');
      return;
    }
    const session = getActiveSession();
    const index = session.messages.findIndex((message) => message.id === messageId);
    if (index < 0 || !session.messages[index].error) return;
    session.messages.splice(index, 1);
    isSending = true;
    updateSendButton();
    await runAssistant(session);
  }

  async function sendCurrentMessage() {
    if (isSending) {
      if (activeController) activeController.abort();
      return;
    }
    const text = $('#promptInput').value.trim();
    const selected = pendingFiles.slice();
    if (!text && !selected.length) return;
    if (!apiKey.trim()) {
      openSettings();
      showToast('Önce API adresi ve token/anahtar bilgilerini ekle.', 'key');
      return;
    }

    const session = getActiveSession();
    const selectedBytes = selected.reduce((sum, { file }) => sum + file.size, 0);
    if (session.fileBytes + selectedBytes > MAX_SESSION_FILE_BYTES) {
      showToast('Bu sohbet için dosya sınırı doldu. Dosyaları yeni bir sohbette ekleyebilirsin.', 'alert');
      return;
    }
    session.fileBytes += selectedBytes;
    const attachmentInfo = selected.map(({ file }) => ({ name: file.name, size: file.size, kind: fileKind(file), status: 'Hazırlanıyor' }));
    const userMessage = { role: 'user', text, attachments: attachmentInfo, blocks: null };
    session.messages.push(userMessage);
    updateSessionTitle(session, text, selected.map(({ file }) => ({ name: file.name })));
    $('#promptInput').value = '';
    resizePrompt();
    pendingFiles = [];
    renderPendingFiles();
    isSending = true;
    renderApp();
    updateSendButton();

    try {
      await prepareAttachments(selected, userMessage);
      await runAssistant(session);
    } catch (error) {
      const failed = { id: `assistant-${Date.now()}`, role: 'assistant', text: explainApiError(error), error: true };
      session.messages.push(failed);
      isSending = false;
      activeController = null;
      renderApp();
    }
  }

  function resizePrompt() {
    const textarea = $('#promptInput');
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
    updateSendButton();
  }

  function openFilePicker() {
    if (isSending) return;
    $('#fileInput').click();
  }

  function bindEvents() {
    $('#newChatButton').addEventListener('click', () => {
      const session = newSession();
      sessions.push(session);
      activeSessionId = session.id;
      pendingFiles = [];
      renderPendingFiles();
      $('#promptInput').value = '';
      resizePrompt();
      closeMobileSidebar();
      renderApp();
      $('#promptInput').focus({ preventScroll: true });
    });
    $('#settingsButton').addEventListener('click', openSettings);
    $('#topSettingsButton').addEventListener('click', openSettings);
    $('#apiStatusButton').addEventListener('click', openSettings);
    $('#setupButton').addEventListener('click', openSettings);
    $('#closeSettingsButton').addEventListener('click', closeSettings);
    $('#cancelSettingsButton').addEventListener('click', closeSettings);
    $('#settingsModal').addEventListener('click', (event) => {
      if (event.target === $('#settingsModal')) closeSettings();
    });
    $('#mobileMenu').addEventListener('click', openMobileSidebar);
    $('#sidebarClose').addEventListener('click', closeMobileSidebar);
    $('#mobileShade').addEventListener('click', closeMobileSidebar);

    $('#apiBaseUrlInput').addEventListener('change', () => {
      if (!authModeManuallySet) $('#authModeSelect').value = suggestedAuthMode($('#apiBaseUrlInput').value);
      updateAuthModeUI();
    });
    $('#authModeSelect').addEventListener('change', () => {
      authModeManuallySet = true;
      updateAuthModeUI();
    });

    $('#settingsForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const newKey = $('#apiKeyInput').value.trim();
      const newModel = $('#modelInput').value.trim() || DEFAULT_MODEL;
      const errorBox = $('#settingsError');
      let newBaseUrl;
      try { newBaseUrl = normalizeBaseUrl($('#apiBaseUrlInput').value); }
      catch (error) {
        errorBox.textContent = error.message;
        errorBox.hidden = false;
        $('#apiBaseUrlInput').focus();
        return;
      }
      let newAuthMode = authModeManuallySet
        ? ($('#authModeSelect').value === 'bearer' ? 'bearer' : 'api-key')
        : (newBaseUrl !== apiBaseUrl ? suggestedAuthMode(newBaseUrl) : authMode);
      if (/^sk-ai-/i.test(newKey)) {
        newBaseUrl = DEFAULT_BASE_URL;
        newAuthMode = 'bearer';
        $('#apiBaseUrlInput').value = newBaseUrl;
        $('#authModeSelect').value = newAuthMode;
        updateAuthModeUI();
      }
      if (!newKey) {
        errorBox.textContent = newAuthMode === 'bearer' ? 'Devam etmek için Bearer token değerini gir.' : 'Devam etmek için API anahtarını gir.';
        errorBox.hidden = false;
        $('#apiKeyInput').focus();
        return;
      }
      apiKey = newKey;
      apiBaseUrl = newBaseUrl;
      authMode = newAuthMode;
      modelId = newModel;
      const savedKey = setStored(KEY_STORAGE, apiKey);
      const savedBaseUrl = setStored(BASE_URL_STORAGE, apiBaseUrl);
      const savedAuthMode = setStored(AUTH_MODE_STORAGE, authMode);
      const savedModel = setStored(MODEL_STORAGE, modelId);
      if (!savedKey || !savedBaseUrl || !savedAuthMode || !savedModel) {
        showToast('Ayarlar bu tarayıcıda kalıcı saklanamadı; bu oturumda kullanılacak.', 'alert');
      } else {
        showToast('API bağlantı ayarların bu tarayıcıya kaydedildi.', 'check');
      }
      closeSettings();
      renderApp();
    });

    $('#clearKeyButton').addEventListener('click', () => {
      apiKey = '';
      removeStored(KEY_STORAGE);
      $('#apiKeyInput').value = '';
      $('#settingsError').hidden = true;
      renderApp();
      showToast('API tokenı bu tarayıcıdan silindi.', 'check');
    });

    $('#revealKeyButton').addEventListener('click', () => {
      const input = $('#apiKeyInput');
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      setIcon('revealKeyButton', showing ? 'eye' : 'eye-off');
    });

    $('#promptInput').addEventListener('input', resizePrompt);
    $('#promptInput').addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        sendCurrentMessage();
      }
    });
    $('#promptInput').addEventListener('paste', (event) => {
      const files = [...(event.clipboardData?.items || [])].filter((item) => item.kind === 'file').map((item) => item.getAsFile()).filter(Boolean);
      if (files.length) addFiles(files);
    });
    $('#sendButton').addEventListener('click', () => {
      if (isSending && activeController) activeController.abort();
      else sendCurrentMessage();
    });
    $('#attachButton').addEventListener('click', openFilePicker);
    $('#fileInput').addEventListener('change', (event) => {
      addFiles(event.target.files);
      event.target.value = '';
    });

    $('#suggestionGrid').addEventListener('click', (event) => {
      const card = event.target.closest('[data-prompt]');
      if (!card) return;
      $('#promptInput').value = card.dataset.prompt || '';
      resizePrompt();
      $('#promptInput').focus({ preventScroll: true });
    });

    $('#composerZone').addEventListener('dragenter', (event) => {
      if (![...(event.dataTransfer?.types || [])].includes('Files')) return;
      event.preventDefault();
      dragDepth += 1;
      $('#dropOverlay').hidden = false;
    });
    $('#composerZone').addEventListener('dragover', (event) => {
      if (![...(event.dataTransfer?.types || [])].includes('Files')) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
    });
    $('#composerZone').addEventListener('dragleave', (event) => {
      if (!event.relatedTarget || !$('#composerZone').contains(event.relatedTarget)) {
        dragDepth = 0;
        $('#dropOverlay').hidden = true;
      } else {
        dragDepth = Math.max(0, dragDepth - 1);
        if (!dragDepth) $('#dropOverlay').hidden = true;
      }
    });
    $('#composerZone').addEventListener('drop', (event) => {
      event.preventDefault();
      dragDepth = 0;
      $('#dropOverlay').hidden = true;
      if (!isSending) addFiles(event.dataTransfer?.files);
    });

    document.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        $('#newChatButton').click();
      }
      if (event.key === 'Escape') {
        if (!$('#settingsModal').hidden) closeSettings();
        closeMobileSidebar();
      }
    });
  }

  initializeIcons();
  bindEvents();
  renderApp();
})();
