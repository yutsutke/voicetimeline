// App Store へのリンクに、どのページ・どの紹介から来たかの名前（計測名）を付ける。人を見分けるものは付けない。
//   計測名: site-<ページ>-<ja|en>[-<紹介の名前>]  例: site-show-ja / site-show-ja-note
//   紹介の名前は、載せたリンクの ?from=note から（英小文字と数字・8字まで）
// 数は App Store Connect の「キャンペーン」に出る（App Store の側の集計だけ。ここからは何も送らない）。
(() => {
  const PT = '129086201'; // App Store Connect のプロバイダトークン（秘密ではない＝リンクに載る番号。空なら何もしない）
  const m = location.pathname.match(/\/(en\/)?(?:([a-z]+)\.html)?$/);
  if (!PT || !m) return;
  const from = new URLSearchParams(location.search).get('from') || '';
  const name = ['site', m[2] || 'home', m[1] ? 'en' : 'ja'].concat(/^[a-z0-9]{1,8}$/.test(from) ? from : []).join('-');
  for (const a of document.querySelectorAll('a[href^="https://apps.apple.com/"]')) {
    a.href = `${a.href.split('?')[0]}?pt=${PT}&ct=${name}&mt=8`;
  }
  // サイトの中を移っても、紹介の名前を持って行く
  if (name.split('-')[3]) for (const a of document.querySelectorAll('a[href]')) {
    const u = new URL(a.href);
    if (u.origin === location.origin && /(\/|\.html)$/.test(u.pathname)) { u.searchParams.set('from', from); a.href = u.href; }
  }
})();
