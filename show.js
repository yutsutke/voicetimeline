// 「話した言葉を大きな文字で見せる」ページ（show.html・big.html と en/ の同じ2つ）の動き。
// 声も文字もどこにも送らない・保存しない（声を文字にするのはブラウザの音声認識）。
(() => {
  const $ = (id) => document.getElementById(id);
  const tool = $('tool'), text = $('text'), talk = $('talk'), note = $('note');
  const stage = $('stage'), big = $('big'), again = $('again');
  const say = tool.dataset;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, problem = '';

  // 枠に入る一番大きい字にする（入りきらない長さなら、小さめの字で送って読む）
  function fit() {
    let lo = 22, hi = Math.max(22, Math.min(160, Math.floor(big.clientWidth / 3)));
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      big.style.fontSize = mid + 'px';
      if (big.scrollHeight <= big.clientHeight) lo = mid; else hi = mid - 1;
    }
    big.style.fontSize = lo + 'px';
  }
  function draw() {
    const words = text.value.trim();
    big.textContent = words || (rec ? stage.dataset.wait : problem);
    big.classList.toggle('wait', !words);
    if (!stage.hidden) fit();
    again.textContent = rec ? say.stop : say.talk;
    again.classList.toggle('rec', !!rec);
  }
  function open() { stage.hidden = false; draw(); again.focus(); }
  function close() { if (rec) rec.abort(); stage.hidden = true; talk.focus(); }
  function tell(message) { problem = message; note.textContent = message; draw(); }

  function listen() {
    if (rec) { rec.stop(); return; }
    const r = new SR(), before = text.value;
    let failed = '';
    r.lang = say.lang || navigator.language || 'en-US';
    r.interimResults = true;
    r.onresult = (e) => { text.value = Array.from(e.results, (x) => x[0].transcript).join(''); draw(); };
    r.onerror = (e) => { failed = e.error; };
    r.onend = () => {
      rec = null;
      const heard = !!text.value.trim();
      if (!heard) text.value = before; // 何も聞こえなければ、前の文字を消さない
      if (failed === 'aborted') tell('');
      else if (failed === 'not-allowed' || failed === 'service-not-allowed') tell(say.denied);
      else if (failed === 'network') tell(say.network);
      else if (failed && failed !== 'no-speech') tell(say.failed);
      else tell(heard ? '' : say.silent);
    };
    rec = r; text.value = ''; tell('');
    try { r.start(); } catch (e) { rec = null; text.value = before; tell(say.failed); }
    open();
  }

  talk.onclick = again.onclick = listen;
  $('show').onclick = () => { if (text.value.trim()) open(); else text.focus(); };
  for (const b of document.querySelectorAll('[data-say]')) b.onclick = () => { text.value = b.dataset.say; open(); };
  $('close').onclick = close;
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !stage.hidden) close(); });
  window.addEventListener('resize', () => { if (!stage.hidden) fit(); });
  if (!SR) { talk.disabled = true; again.hidden = true; note.textContent = say.nosupport; }
})();
