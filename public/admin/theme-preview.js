/* 後台「品牌色」即時預覽：還沒送出就能看到整站配色的樣子。
   配色表與對比規則從 /theme-lib.js 載入（= src/lib/theme.js），和前台完全一致。 */
(function () {
  var lib = null;
  var waiting = [];
  import('/theme-lib.js').then(function (m) {
    lib = m;
    waiting.forEach(function (f) { f(); });
  });

  function el(tag, style, children) {
    return h(tag, { style: style }, children);
  }

  var serif = '"Noto Serif TC","Songti TC","PMingLiU",serif';

  var ThemePreview = createClass({
    componentDidMount: function () {
      var self = this;
      if (!lib) waiting.push(function () { self.forceUpdate(); });
    },
    render: function () {
      if (!lib) return el('p', { padding: 24 }, '載入配色中…');
      var data = this.props.entry.getIn(['data']);
      var t = data && data.toJS ? data.toJS() : {};
      var r = lib.resolveTheme(t);
      var ink = lib.INK;
      var base = lib.PRESETS[t.preset] || lib.PRESETS[lib.DEFAULT_PRESET];
      var notes = [];
      if (t.paper && r.g.toUpperCase() !== String(t.paper).toUpperCase()) notes.push('你填的紙色太深，內文會看不清楚，網站會自動改用這組配色的預設紙色。');
      if (r.pc === ink) notes.push('主色在紙上不夠清楚，印章字和路線圖會自動改用墨色。');

      var dots = 'radial-gradient(circle,rgba(255,255,255,.35) 1px,transparent 1.5px) 0 0/6px 6px';
      var tag = function (txt, bg, fg, rot) {
        return el('span', { display: 'inline-block', background: bg, color: fg, border: '2px solid ' + ink, padding: '2px 10px', fontWeight: 700, fontSize: 15, transform: 'rotate(' + rot + 'deg)', margin: '0 8px 8px 0' }, txt);
      };

      var mock = el('div', { background: r.g, color: ink, border: '1.5px solid ' + ink, fontFamily: 'system-ui,"PingFang TC","Microsoft JhengHei",sans-serif' }, [
        el('div', { display: 'flex', gap: 16, padding: '22px 22px 10px', alignItems: 'flex-start', flexWrap: 'wrap' }, [
          el('div', { writingMode: 'vertical-rl', fontFamily: serif, fontWeight: 900, fontSize: 44, lineHeight: 1, background: 'linear-gradient(90deg,transparent 30%,' + r.s + ' 30%)' }, '陳家輝'),
          el('div', { position: 'relative', width: 130, height: 130, background: dots + ',' + (r.duo || r.p), flex: '0 0 auto' }, [
            el('span', { position: 'absolute', right: -8, bottom: -10, background: r.p, color: r.onp, border: '2px solid ' + r.g, writingMode: 'vertical-rl', fontFamily: serif, fontWeight: 900, fontSize: 13, padding: '5px 4px', transform: 'rotate(4deg)' }, '家輝')
          ]),
          el('div', { flex: '1 1 200px', minWidth: 0 }, [
            el('p', { fontFamily: serif, fontWeight: 900, fontSize: 22, margin: '0 0 10px' }, '把理念變成可以執行的方案'),
            el('div', {}, [tag('地方創生', r.s, r.ons, -2), tag('行銷企劃', r.card, ink, 1), tag('活動執行', r.p, r.onp, 1.5)]),
            el('p', { margin: '6px 0 0', fontSize: 14 }, [
              el('span', { fontFamily: serif, fontWeight: 900, fontSize: 26, background: 'linear-gradient(transparent 55%,' + r.s + ' 55%)' }, '150%'),
              '  成果數字'
            ])
          ])
        ]),
        el('div', { display: 'flex', alignItems: 'center', gap: 12, padding: '6px 22px 18px' }, [
          el('span', { width: 14, height: 14, borderRadius: '50%', background: r.pc, display: 'inline-block' }),
          el('span', { flex: 1, borderTop: '3px dashed ' + r.pc }),
          el('span', { border: '2px solid ' + r.pc, color: r.pc, fontWeight: 700, fontSize: 13, padding: '0 6px', transform: 'rotate(-3deg)' }, '2024–迄今'),
          el('span', { background: r.card, border: '1.5px solid ' + ink, padding: '4px 10px', fontSize: 14 }, '卡片底色')
        ]),
        el('div', { background: r.p, color: r.onp, padding: '18px 22px' }, [
          el('p', { fontFamily: serif, fontWeight: 900, fontSize: 26, margin: '0 0 8px' }, 'Call me maybe'),
          el('span', { borderBottom: '4px solid ' + r.s, paddingBottom: 2 }, 'Email'),
          el('span', { marginLeft: 14 }, [tag('專案企劃', r.s, r.ons, 0)])
        ])
      ]);

      var names = Object.keys(lib.PRESETS);
      var grid = el('div', { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(150px,1fr))', gap: 10, marginTop: 10 }, names.map(function (n) {
        var c = lib.PRESETS[n];
        var on = n === (lib.PRESETS[t.preset] ? t.preset : lib.DEFAULT_PRESET);
        return h('div', { key: n, style: { border: on ? '3px solid ' + ink : '1.5px solid #bbb', background: c.paper, padding: 8 } }, [
          el('div', { display: 'flex', height: 26, marginBottom: 6 }, [
            el('span', { flex: 2, background: c.primary }),
            el('span', { flex: 1, background: c.secondary })
          ]),
          el('div', { fontSize: 14, fontWeight: on ? 700 : 400, color: ink }, (on ? '✓ ' : '') + n)
        ]);
      }));

      var sw = function (label, hex, from) {
        return el('div', { display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }, [
          el('span', { width: 22, height: 22, background: hex, border: '1px solid ' + ink, display: 'inline-block' }),
          label + ' ' + hex + (from ? '' : '（你自訂）')
        ]);
      };

      return el('div', { padding: 20, fontFamily: 'system-ui,"PingFang TC","Microsoft JhengHei",sans-serif', color: ink, background: '#fff' }, [
        el('h2', { margin: '0 0 4px', fontSize: 20 }, '即時預覽（還沒送出）'),
        el('p', { margin: '0 0 14px', fontSize: 14, color: '#4a4742' }, '左邊一改，這裡就跟著變。確定後按「發佈」才會更新網站。'),
        mock,
        el('div', { display: 'flex', flexWrap: 'wrap', gap: '6px 18px', margin: '12px 0' }, [
          sw('主色', r.p, r.p === base.primary), sw('輔色', r.s, r.s === base.secondary), sw('紙色', r.g, r.g === base.paper)
        ]),
        notes.length ? el('div', { background: '#FFF4D6', border: '1.5px solid ' + ink, padding: '8px 12px', fontSize: 14, marginBottom: 12 }, notes.map(function (n, i) { return h('p', { key: i, style: { margin: 0 } }, '※ ' + n); })) : null,
        el('h3', { margin: '18px 0 0', fontSize: 16 }, '12 組現成配色'),
        grid
      ]);
    }
  });

  CMS.registerPreviewTemplate('theme', ThemePreview);
})();
