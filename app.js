function sampleItems(){const date=n=>{const d=new Date();d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)};return [['飲料水',12,180],['非常食',6,10],['乾電池',8,365],['懐中電灯',2,20],['携帯トイレ',10,730],['救急セット',1,90]].map(([name,qty,n])=>({name,qty,date:date(n),demo:true}))}
const $=s=>document.querySelector(s), store=(k,v)=>localStorage.setItem('markuma-'+k,JSON.stringify(v)), read=(k,d)=>{try{return JSON.parse(localStorage.getItem('markuma-'+k))??d}catch{return d}};
let settings=read('settings',{lang:'ja',dark:false,area:'川崎市',motion:true,days:30}), items=read('items',sampleItems()), tab=0, map, layer, marker, hazard=0, level=0, busy=false, mapView=null, testLayer=null, hazardLayer=null;
const dict={ja:['ハザードマップ','災害情報','防災の備え','設定','洪水','津波','土石流','地すべり','火山','注意','警戒','危険','読み込み中…','更新','現在地','備蓄品','追加','品名','数量','期限','削除','言語','テーマ','マイエリア','アニメーション','交換通知（日数）','ニュース','警報・注意報'],zh:['灾害地图','灾害信息','防灾准备','设置','洪水','海啸','泥石流','滑坡','火山','注意','警戒','危险','加载中…','刷新','当前位置','防灾物资','添加','名称','数量','有效期','删除','语言','主题','关注地区','动画','提前提醒天数','新闻','预警'],en:['Hazard map','Disaster info','Supplies','Settings','Flood','Tsunami','Debris flow','Landslide','Volcano','Caution','Alert','Danger','Loading…','Refresh','Location','Supplies','Add','Item','Quantity','Expiry','Delete','Language','Theme','My area','Animation','Reminder days','News','Warnings']};
const t=i=>dict[settings.lang][i], tr=(a,b,c)=>({ja:a,zh:b,en:c})[settings.lang], esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hazards=['hongshui','haixiao','nishiliu','shantihuapo','huoshan'], colors=['huang','cheng','hong'];

// MARKUMA — use the same rounded 24-unit grid for every interface icon.
// Only the interface uses these shapes. Character illustrations keep their original colours.
const iconShapes = {
  map: '<path d="M5 8a3.1 3.1 0 1 1 4-4.5 10 10 0 0 1 6 0A3.1 3.1 0 1 1 19 8c.4.9.6 1.8.6 2.9 0 4.3-4.6 8.7-6.7 10.5a1.4 1.4 0 0 1-1.8 0C9 19.6 4.4 15.2 4.4 10.9 4.4 9.8 4.6 8.9 5 8Z"/><circle cx="12" cy="10.5" r="3.1"/>',
  alerts: '<path d="M12 4V2.5M5.8 11a6.2 6.2 0 1 1 12.4 0c0 2.1.5 3.4 1.4 4.7.6 1 .1 2.1-1.1 2.1h-13c-1.2 0-1.7-1.1-1.1-2.1.9-1.3 1.4-2.6 1.4-4.7ZM9.8 20.5a3.1 3.1 0 0 0 4.4 0M2.1 8.2A10 10 0 0 1 4.4 4M21.9 8.2A10 10 0 0 0 19.6 4"/>',
  pack: '<path d="M9 5a3 3 0 0 1 6 0M3.5 11a6 6 0 0 1 6-6h5a6 6 0 0 1 6 6v7.5a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3ZM8 9h8M14.5 9v1.7M7.5 21v-2.1a2.15 2.15 0 1 1 2.7-3.3q1.8-.5 3.6 0a2.15 2.15 0 1 1 2.7 3.3V21"/>',
  settings: '<path d="m9.5 4.4.4-1.3a1.4 1.4 0 0 1 1.3-1h1.6a1.4 1.4 0 0 1 1.3 1l.4 1.3 2.8 1.6 1.4-.3a1.4 1.4 0 0 1 1.5.7l.8 1.4a1.4 1.4 0 0 1-.2 1.6l-1 1.1v3l1 1.1a1.4 1.4 0 0 1 .2 1.6l-.8 1.4a1.4 1.4 0 0 1-1.5.7l-1.4-.3-2.8 1.6-.4 1.3a1.4 1.4 0 0 1-1.3 1h-1.6a1.4 1.4 0 0 1-1.3-1l-.4-1.3L6.7 18l-1.4.3a1.4 1.4 0 0 1-1.5-.7L3 16.2a1.4 1.4 0 0 1 .2-1.6l1-1.1v-3l-1-1.1A1.4 1.4 0 0 1 3 7.8l.8-1.4a1.4 1.4 0 0 1 1.5-.7l1.4.3Z"/><circle cx="12" cy="12" r="3.6"/>',
  refresh: '<path d="M20.5 8.8A9 9 0 0 0 4.4 7.2M21 4v5.2h-5.2M3.5 15.2a9 9 0 0 0 16.1 1.6M3 20v-5.2h5.2"/>',
  locate: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.7" stroke="none" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/>',
  external: '<path d="M14 3.5h6.5V10M20 4l-9.2 9.2M9 5H6a2.5 2.5 0 0 0-2.5 2.5v10.4A2.6 2.6 0 0 0 6.1 20.5h10.4A2.5 2.5 0 0 0 19 18v-3"/>',
  plus: '<path d="M4.5 12h15M12 4.5v15"/>',
  minus: '<path d="M4.5 12h15"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  trash: '<path d="M3.5 6.5h17M9 6.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M5.5 7l.9 11.8a2.5 2.5 0 0 0 2.5 2.3h6.2a2.5 2.5 0 0 0 2.5-2.3L18.5 7M10 10.5v6M14 10.5v6"/>',
  replay: '<path d="M3.9 8a9 9 0 1 1-.5 7M3.5 3v5.5H9"/><path fill="currentColor" stroke="none" d="M10 9.3a.8.8 0 0 1 1.2-.7l4.3 2.7a.8.8 0 0 1 0 1.4l-4.3 2.7a.8.8 0 0 1-1.2-.7Z"/>',
  down: '<path d="m6.5 9 5.5 5.5L17.5 9"/>',
  check: '<path d="m5 12 4.7 4.7L19 7.3"/>',
  globe: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.1" ry="9.5"/><path d="M2.5 12h19"/>',
  moon: '<path d="M21 14.3a9.4 9.4 0 0 1-11.2-11.4A9.4 9.4 0 1 0 21 14.3Z"/><path d="M17.5 3v5M15 5.5h5"/>',
  motion: '<circle cx="12" cy="12" r="9.5"/><path d="M10 8.4a.4.4 0 0 1 .6-.3l5.2 3.6a.4.4 0 0 1 0 .6l-5.2 3.6a.4.4 0 0 1-.6-.3Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3.5"/><path d="M7.5 2.5V7m9-4.5V7M3 10.5h18M8 15.5h.1m3.9 0h.1"/>',
  water: '<path d="M11 3a1.2 1.2 0 0 1 2 0c1.7 2.5 6 7 6 11.2a7 7 0 0 1-14 0C5 10 9.3 5.5 11 3ZM8.8 14.2a3.2 3.2 0 0 0 2.3 3"/>',
  food: '<ellipse cx="12" cy="5.6" rx="7.5" ry="2.8"/><path d="M4.5 5.6v12.8c0 1.6 3.4 2.8 7.5 2.8s7.5-1.2 7.5-2.8V5.6M5 16c3.2 1.9 10.8 1.9 14 0M10 12.8h4"/>',
  battery: '<rect x="2.7" y="6.2" width="16" height="11.6" rx="2.6"/><path d="M21.5 10v4M6.8 12h5.4M9.5 9.3v5.4"/>',
  torch: '<path d="M5.5 3.5h13v4l-3 4v8a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-8l-3-4Zm.5 4h12M12 13.5v1.8"/>',
  paper: '<ellipse cx="9" cy="12" rx="6" ry="9"/><ellipse cx="9" cy="12" rx="2" ry="3.3"/><path d="M9 3h6c3.3 0 6 4 6 9v9H9"/>',
  aid: '<rect x="2.5" y="6.5" width="19" height="14.5" rx="3.5"/><path d="M8.5 6V5c0-1.4.9-2 2-2h3c1.1 0 2 .6 2 2v1M9 13.8h6m-3-3v6"/>',
  box: '<rect x="2.8" y="4" width="18.4" height="5" rx="1.7"/><path d="M4.5 9v9a2.5 2.5 0 0 0 2.5 2.5h10a2.5 2.5 0 0 0 2.5-2.5V9M10 13h4"/>'
};

function uiIcon(name) {
  return `<svg class="ui-icon icon-${name}" width="24" height="24" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
    stroke-linejoin="round" aria-hidden="true" focusable="false">${iconShapes[name]}</svg>`;
}
const tabIcons = ['map', 'alerts', 'pack', 'settings'];
const supplyIcons = new Map([
  ['飲料水','water'], ['非常食','food'], ['乾電池','battery'],
  ['懐中電灯','torch'], ['携帯トイレ','paper'], ['救急セット','aid']
]);

function character(h=hazard,l=level){return `<span class="character"><img class="base" src="assets/${colors[l]}.svg" alt="${t(9+l)}"><img class="hazard" src="assets/${hazards[h]}.svg" alt="${t(4+h)}"></span>`}
function pin(l){const color=['#FFD900','#EA5514','#E60012'][l];return `<svg class="risk-pin" viewBox="-17 -24 34 41" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${t(9+l)}"><path d="M0 15Q-16 0 -14 -8Q-12 -20 0 -20Q12 -20 14 -8Q16 0 0 15" fill="${color}"/><circle cx="-10" cy="-17" r="5" fill="${color}"/><circle cx="10" cy="-17" r="5" fill="${color}"/><circle cy="-5" r="8" fill="white"/><path d="M0 -10V-5M0 -1V0" stroke="#3f2900" stroke-width="2.5" stroke-linecap="round"/></svg>`}
function legend(){return `<div class="risk-legend">${colors.map((_,i)=>`<div>${character(hazard,i)}<strong>${t(9+i)}</strong></div>`).join('')}</div>`}
function transition(fn,msg=t(12)){if(busy)return;busy=true;$('#loadingText').textContent=msg;$('#loading').hidden=false;setTimeout(async()=>{try{await fn()}finally{$('#loading').hidden=true;busy=false}},settings.motion?450:0)}

function render() {
  if (map) {
    mapView = {center:map.getCenter(), zoom:map.getZoom()};
    map.remove();
    map = null;
    hazardLayer = testLayer = null;
  }
  document.documentElement.lang = settings.lang;
  document.body.classList.toggle('dark', settings.dark);
  document.body.classList.toggle('no-motion', !settings.motion);
  $('#refresh').innerHTML = uiIcon('refresh');
  $('#refresh').setAttribute('aria-label', t(13));
  $('#refresh').title = t(13);
  $('#nav').innerHTML = tabIcons.map((name, i) => `
    <button type="button" data-tab="${i}" ${tab===i?'aria-current="page"':''}>
      <span class="nav-icon">${uiIcon(name)}</span><span>${t(i)}</span>
    </button>`).join('');
  $('#course-notice').textContent = tr(
    '授業課題・デモ版｜地図の警戒表示は架空です。ニュースは実際の報道です。',
    '课程作业・演示版｜地图预警为虚构，新闻为真实报道。',
    'Course project · Map alerts are fictional. News is real reporting.'
  );
  $('#main').innerHTML = `<h1>${t(tab)}</h1>`;
  [renderMap, renderNews, renderItems, renderSettings][tab]();
}

function externalLink(url, label) {
  return `<a class="external" href="${esc(url)}" target="_blank" rel="noopener noreferrer"><span>${esc(label)}</span>${uiIcon('external')}</a>`;
}

function renderMap() {
  $('#main').insertAdjacentHTML('beforeend', `
    <div class="chips">
      ${hazards.map((_,i) => `<button data-hazard="${i}" aria-pressed="${i===hazard}">${t(i+4)}</button>`).join('')}
    </div>
    <div class="demo-toolbar">
      <label class="demo-check">
        <input type="checkbox" id="show-demo" checked><span>${uiIcon('check')}</span>
        ${tr('テストマーカー','测试标记','Demo markers')}
      </label>
      <span>${tr('架空の位置・危険度','虚构位置及风险','Fictional locations & severity')}</span>
    </div>
    <div id="map"></div>
    <p id="volcano-note" class="muted" hidden>${tr('火山の区域は公式サイトで確認してください。','火山风险请查看官方网站。','See official site for volcano zones.')}</p>
    <div class="row map-actions">
      <button id="loc">${uiIcon('locate')}${t(14)}</button>
      ${externalLink('https://disaportal.gsi.go.jp/',tr('公式ハザードマップ','官方灾害地图','Official hazard map'))}
    </div>
    <div class="panel">
      <div class="notice">${tr('地図は背景地図のみです。マーカーと危険度はすべて架空のテスト表示です。','地图仅为背景地图，所有标记及风险等级均为虚构测试信息。','Base map only. All markers and risk levels are fictional demonstrations.')}</div>
      ${legend()}
    </div>`);
  if (!window.L) {
    $('#map').textContent = tr('地図を取得できません','地图加载失败','Map unavailable');
    $('#map').className = 'unavailable';
    $('#show-demo').disabled = $('#loc').disabled = true;
    return;
  }
  map = L.map('map', {zoomControl:false})
    .setView(mapView?.center || [35.61,139.56], mapView?.zoom ?? 12);
  L.control.zoom({
    zoomInText:uiIcon('plus'), zoomOutText:uiIcon('minus'),
    zoomInTitle:tr('拡大','放大','Zoom in'), zoomOutTitle:tr('縮小','缩小','Zoom out')
  }).addTo(map);
  map.on('popupopen', event => {
    const close = event.popup.getElement()?.querySelector('.leaflet-popup-close-button');
    if (close) {
      close.innerHTML = uiIcon('close');
      close.setAttribute('aria-label', tr('閉じる','关闭','Close'));
    }
  });
  L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png',
    {attribution:'国土地理院',maxZoom:18}).addTo(map);
  updateHazardLayer();
  addTestMarkers();
  map.on('moveend', () => {mapView = {center:map.getCenter(),zoom:map.getZoom()}});
  $('#loc').onclick = () => {
    const current = map;
    const unavailable = () => {
      if (map === current) alert(tr('位置情報を取得できません','无法定位','Location unavailable'));
    };
    if (!navigator.geolocation) return unavailable();
    navigator.geolocation.getCurrentPosition(p => {
      if (map !== current) return;
      const ll = [p.coords.latitude,p.coords.longitude];
      map.setView(ll,15);
      L.circleMarker(ll,{radius:7,color:'#fff',fillColor:'#2478d5',fillOpacity:1}).addTo(map);
    }, unavailable, {timeout:10000});
  };
}

function updateMapControls() {
  const risk = $('.risk-legend');
  if (risk) risk.outerHTML = legend();
  document.querySelectorAll('[data-hazard]').forEach(button => {
    button.setAttribute('aria-pressed', String(+button.dataset.hazard === hazard));
  });
  $('#volcano-note').hidden = hazard !== 4;
}

const demoPoints=[[35.61,139.58,0,1],[35.62,139.57,1,1],[35.615,139.54,2,0],[35.63,139.56,3,2],[35.61,139.59,4,0],[35.59,139.57,4,2],[35.619,139.548,0,0],[35.596,139.575,0,2],[35.628,139.583,2,1],[35.602,139.535,3,0],[35.641,139.552,4,1],[35.585,139.598,1,2],[35.635,139.61,1,0],[35.612,139.605,2,2],[35.589,139.55,3,1]];
function updateHazardLayer(){if(!map)return;if(hazardLayer){map.removeLayer(hazardLayer);hazardLayer=null}const ids=['01_flood_l2_shinsuishin','04_tsunami_newlegend_data','05_dosekiryu','06_jisuberi'];if(false && ids[hazard])hazardLayer=L.tileLayer('https://disaportaldata.gsi.go.jp/raster/'+ids[hazard]+'/{z}/{x}/{y}.png',{opacity:.55,maxNativeZoom:17,attribution:'ハザードマップポータルサイト'}).addTo(map);$('#volcano-note').hidden=hazard!==4;}
function addTestMarkers(){if(!map)return;if(testLayer)map.removeLayer(testLayer);testLayer=L.layerGroup().addTo(map);for(const [lat,lng,h,l] of demoPoints){if(h!==hazard)continue;const icon=L.divIcon({className:'markuma-demo-icon',html:pin(l),iconSize:[34,41],iconAnchor:[17,39],popupAnchor:[0,-39]});L.marker([lat,lng],{icon,title:tr('テスト表示','测试标记','Demo marker')+' '+t(h+4),alt:tr('テスト表示','测试标记','Demo marker')}).bindPopup(`<strong>${tr('テスト表示','测试标记','Demo marker')} · ${t(h+4)}</strong><br>${t(l+9)}<br>${tr('架空の位置・危険度です。実際の災害情報ではありません。','虚构位置及风险等级，不代表真实灾害。','Fictional location and severity. Not actual hazard information.')}`).addTo(testLayer)}if(!$('#show-demo').checked)map.removeLayer(testLayer);$('#show-demo').onchange=e=>{if(e.target.checked)testLayer.addTo(map);else map.removeLayer(testLayer)}}

function renderNews() {
  $('#main').insertAdjacentHTML('beforeend', `
    <div class="panel feature">
      <img src="assets/sousuo.png" alt="">
      <div>
        <b>${t(27)}</b>
        <p class="muted">${tr('最新情報は公式発表を確認してください。','请以官方最新发布为准。','Check official updates.')}</p>
        <div class="official-links">
          ${externalLink('https://www.jma.go.jp/bosai/warning/','気象庁 警報・注意報')}
          ${externalLink('https://www.jma.go.jp/bosai/map.html#contents=earthquake_map','地震情報')}
        </div>
      </div>
    </div>
    <h2>${t(26)}</h2>
    <div id="news" class="panel" aria-live="polite"></div>
    <p>${externalLink('https://www3.nhk.or.jp/news/','NHK NEWS WEB')}</p>`);
  loadNews();
}

async function loadNews() {
  const target = $('#news');
  if (!target) return;
  target.textContent = tr('取得中…','正在获取…','Fetching…');
  try {
    const r = await fetch('data/news.json?ts='+Date.now(), {cache:'no-store',signal:AbortSignal.timeout(10000)});
    if (!r.ok) throw Error('HTTP '+r.status);
    const data = await r.json();
    if (!data.updated || !data.items.length) throw Error('empty');
    const fmt = d => new Date(d).toLocaleString(
      settings.lang==='ja'?'ja-JP':settings.lang==='zh'?'zh-CN':'en-GB', {timeZone:'Asia/Tokyo'});
    const delayed = Date.now()-Date.parse(data.updated)>7200000;
    target.innerHTML = `
      <p class="muted">${tr('実際の報道記事（日本語）・Google ニュース RSS','真实新闻（日语）・Google 新闻 RSS','Real news (Japanese) · Google News RSS')}<br>${tr('取得日時：','抓取时间：','Fetched: ')}${esc(fmt(data.updated))} JST</p>
      ${delayed ? `<p class="muted">${tr('更新が遅れています。','新闻更新延迟。','News update delayed.')}</p>` : ''}
      ${data.items.filter(x=>typeof x.url==='string'&&x.url.startsWith('https://')).map(x=>`
        <div class="item">
          ${externalLink(x.url,x.title)}
          <p class="muted">${esc(x.source)} · ${esc(fmt(x.date))} JST</p>
        </div>`).join('')}`;
  } catch {
    target.textContent = tr('ニュースを取得できません。初回更新を待つか、公式サイトをご確認ください。','暂未获取新闻，请等待首次更新或访问官方网站。','News unavailable. Wait for the first update or visit official sites.');
  }
}

function renderItems() {
  const due = x => x.date && ((new Date(x.date+'T23:59:59')-Date.now())/86400000)<=settings.days;
  const n = items.filter(due).length;
  $('#main').insertAdjacentHTML('beforeend', `
    <p class="muted">${tr('初期登録品はサンプルです。自由に追加・削除できます。','初始物资为示例，可自由添加或删除。','Initial supplies are samples. Add or delete freely.')}</p>
    <div class="panel feature">
      <img src="assets/feichangdai.png" alt="">
      <div>
        <b>${items.length} ${t(15)}</b>
        <p class="${n?'danger':'muted'}">${n} ${tr('件の交換・点検時期','件需要更换或检查','due for replacement/check')}</p>
      </div>
    </div>
    <form id="add" class="panel">
      <div class="row">
        <input name="name" type="text" required placeholder="${t(17)}" aria-label="${t(17)}">
        <input name="qty" type="number" min="1" value="1" required aria-label="${t(18)}">
      </div>
      <label class="row date-field">${uiIcon('calendar')}${t(19)}<input name="date" type="date"></label>
      <button>${uiIcon('plus')}${t(16)}</button>
    </form>
    <div class="panel supplies">
      ${items.length?items.map((x,i)=>`
        <div class="item supply">
          <div class="supply-icon">${uiIcon(supplyIcons.get(x.name) || 'box')}</div>
          <div>
            <b>${esc(x.name)} × ${esc(x.qty)}</b> ${x.demo?'<small>DEMO</small>':''}
            <p class="muted">${esc(x.date || '—')}</p>
            ${due(x)?`<span class="danger">${tr('交換・点検時期','需要更新','Due soon')}</span>`:''}
          </div>
          <button class="ghost" data-del="${i}" aria-label="${t(20)} ${esc(x.name)}">${uiIcon('trash')}<span>${t(20)}</span></button>
        </div>`).join('') : tr('備蓄品を登録しよう','添加你的防灾物资','Add your supplies')}
    </div>`);
  $('#add').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    items.push({name:f.get('name'),qty:f.get('qty'),date:f.get('date')});
    store('items',items);
    transition(render);
  };
}

function renderSettings() {
  const row = (key,shape,label,control) => `
    <div class="item row setting">
      <label for="${key}">${uiIcon(shape)}${t(label)}</label>${control}
    </div>`;
  const toggle = key => `<input id="${key}" class="switch" type="checkbox" role="switch" ${settings[key]?'checked':''}>`;
  $('#main').insertAdjacentHTML('beforeend', `
    <div class="panel settings">
      ${row('lang','globe',21,`<span class="select"><select id="lang"><option value="ja">日本語</option><option value="zh">简体中文</option><option value="en">English</option></select>${uiIcon('down')}</span>`)}
      ${row('dark','moon',22,toggle('dark'))}
      ${row('area','map',23,`<input id="area" value="${esc(settings.area)}">`)}
      ${row('motion','motion',24,toggle('motion'))}
      ${row('days','calendar',25,`<input id="days" type="number" min="0" max="365" value="${esc(settings.days)}">`)}
    </div>
    <div class="panel about">
      <img src="assets/zuozhe.svg" width="85" alt="">
      <h2>MARKUMA</h2>
      <p>危険をマーク！マークマが知らせるよ！</p>
      <p class="muted">${tr('試作版・緊急時は公的機関の情報を優先してください。','原型版本，紧急时请以官方信息为准。','Prototype. Follow official instructions in emergencies.')}</p>
      <button id="replay">${uiIcon('replay')}${tr('起動画面を再生','重播启动动画','Replay intro')}</button>
    </div>`);
  $('#lang').value = settings.lang;
  for (const k of ['lang','dark','area','motion','days']) {
    $('#'+k).onchange = e => {
      const v = e.target;
      settings[k] = v.type==='checkbox' ? v.checked : v.type==='number' ? Math.max(0,Math.min(365,+v.value)) : v.value;
      store('settings',settings);
      transition(render);
    };
  }
  $('#replay').onclick = () => location.reload();
}

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tab!==undefined){const next=+b.dataset.tab;if(next!==tab)transition(()=>{tab=next;render()})}if(b.dataset.hazard!==undefined){hazard=+b.dataset.hazard;updateMapControls();updateHazardLayer();addTestMarkers()};if(b.dataset.del!==undefined){items.splice(+b.dataset.del,1);store('items',items);transition(render)}});$('#refresh').onclick=()=>{if(tab===0){updateHazardLayer();return}transition(async()=>{if(tab===1)await loadNews();else render()})};render();if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
