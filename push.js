// 総探部ツール プッシュ通知の登録
(() => {
  const VAPID_PUBLIC = 'BCffIDz4Mj6Txr0W0NH1AT0L2-N0YQouYeP61a90a6yN0GgbQd_g6lmXMBtKDJRDE5ZQuFPb3lCnz8ek-7VuUSk';
  const GAS_URL = 'https://script.google.com/macros/s/AKfycbzuQxYOd6SmrmCcQ-cUhHXHzxc1U227bZmv5cmG9kFli2SvSc_NDyfSU7VKdndOPNX5/exec';
  const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4); const raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, c => c.charCodeAt(0)); };
  const isIOS = /iPhone|iPad/.test(navigator.userAgent);
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;

  const wrap = document.createElement('div');
  wrap.className = 'actions';
  wrap.innerHTML = '<button class="btn ghost" id="pushBtn" type="button">通知を受け取る</button>';
  const hint = document.createElement('p');
  hint.className = 'muted';
  const anchor = document.querySelector('#tab-home .actions');
  if (anchor) { anchor.after(hint); anchor.after(wrap); } else { document.body.append(wrap, hint); }
  const btn = wrap.querySelector('#pushBtn');


  // ホーム画面アプリはリンクの #k= が外れるため、初回だけリンク貼り付けで鍵を保存する
  try {
    if (!location.hash.match(/^#k=/) && !localStorage.getItem('sotan_k')) {
      const fix = document.createElement('button');
      fix.className = 'btn'; fix.type = 'button'; fix.textContent = '部長からのリンクを貼って開く';
      fix.addEventListener('click', () => {
        const v = prompt('部長から届いたリンクをそのまま貼ってください') || '';
        const m = v.match(/#k=([\w-]{20,})/) || v.match(/^([\w-]{20,})$/);
        if (m) { localStorage.setItem('sotan_k', m[1]); location.reload(); }
        else alert('リンクが読み取れませんでした');
      });
      wrap.append(fix);
    }
  } catch (e) {}
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    btn.disabled = true;
    hint.textContent = isIOS && !standalone
      ? 'iPhoneは、共有ボタンから「ホーム画面に追加」してから開くと通知を受け取れます。'
      : 'このブラウザでは通知を受け取れません。';
    return;
  }
  if (Notification.permission === 'granted') btn.textContent = '通知はオンです';
  btn.addEventListener('click', async () => {
    try {
      const reg = await navigator.serviceWorker.register('sw.js');
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { hint.textContent = '通知が許可されませんでした。ブラウザの設定から許可してください。'; return; }
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID_PUBLIC) });
      const name = prompt('名前を入れてください（例：海堂きらと）') || '';
      await fetch(GAS_URL, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ subscription: sub.toJSON(), name }) });
      btn.textContent = '通知はオンです';
      hint.textContent = 'ありがとう。新しいイベントが入ったら通知します。';
    } catch (e) {
      hint.textContent = '設定できませんでした。もう一度試してください。';
    }
  });
})();
