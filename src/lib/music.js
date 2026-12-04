/* 「最近在聽」：把 Akira 貼的分享連結轉成官方嵌入播放器網址
   支援 Spotify（album / playlist / track）與 YouTube Music／YouTube（播放清單、單曲） */

export function musicEmbed(raw) {
  let u;
  try { u = new URL(String(raw || '').trim()); } catch { return null; }
  const host = u.hostname.replace(/^www\./, '');

  if (host === 'open.spotify.com') {
    const m = u.pathname.match(/\/(album|playlist|track)\/([A-Za-z0-9]+)/);
    if (!m) return null;
    return { platform: 'Spotify', href: u.href, embed: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, height: m[1] === 'track' ? 152 : 352 };
  }

  if (host === 'music.youtube.com' || host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    const platform = host === 'music.youtube.com' ? 'YouTube Music' : 'YouTube';
    const list = u.searchParams.get('list');
    if (list && /^[A-Za-z0-9_-]+$/.test(list)) {
      return { platform, href: u.href, embed: `https://www.youtube-nocookie.com/embed/videoseries?list=${list}`, height: 315 };
    }
    const v = host === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v');
    if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) {
      return { platform, href: u.href, embed: `https://www.youtube-nocookie.com/embed/${v}`, height: 315 };
    }
  }
  return null;
}
