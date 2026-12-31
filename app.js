const $=id=>document.getElementById(id),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),num=x=>x.toLocaleString('en-US'),pct=(a,b)=>b?(100*a/b).toFixed(2)+'%':'—',money=x=>prefix+(x/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),uniq=(a,f)=>[...new Set(a.map(f))].sort(),key=JSON.stringify
function date(s){
let m=/^(\d\d?)-([A-Za-z]{3})-(\d{4})$/.exec(s.trim())
let t=m?m[3]+'-'+String(1+'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(m[2].toLowerCase())).padStart(2,'0')+'-'+m[1].padStart(2,'0'):s.trim()
if(!/^(19|20)\d\d-\d\d-\d\d$/.test(t)||isNaN(Date.parse(t))||new Date(t).toISOString().slice(0,10)!==t)throw Error('日期无法识别：'+s)
return t}
function parseRow(r,source){
let field=n=>{if(!r[n]?.trim())throw Error('缺少 '+n);return r[n].trim()},val=(n,m=1)=>{let s=field(n);if(!/^-?\d+(\.\d+)?$/.test(s)||!Number.isFinite(+s)||(m===1&&!Number.isSafeInteger(+s)))throw Error(n+' 无效：'+s);return Math.round(+s*m)}
source=r['店铺名']?.trim()||source
let storeKey=source.toUpperCase()
let name=field('Campaign Name'),start=date(field('Campaign Start Date')),end=date(field('Campaign End Date')),cc=field('Currency').toUpperCase(),region=field('Country')+' · '+cc
let brand=({ 'AMZ5-US':'Ecarke','HK5-US':'Ecarke','AMZ8-US':'Livowalny','HK8-US':'Livowalny','AMZ11-US':'DIYtoolifz','HK11-US':'DIYtoolifz' }[storeKey])||r['品牌名']?.trim()||(name.split('|')[0]||name).replace(/^\s*[^\p{L}\p{N}]*/u,'').replace(/[^\p{L}\p{N}()_-]/gu,' ').trim()||'Unknown'
if(!/^[A-Z]{3}$/.test(cc))throw Error('币种无效')
return {source,region,cc,name,brand,start,end,campaign:key([source,region,name,start,end]),d:date(field('Date')),creator:field('Creator Name'),raw:r['Creator Name'],asin:field('ASIN').toUpperCase(),c:val('Clicks'),o:val('Orders'),s:val('Sales',100),p:val('Spend',100),rate:r['Commission Rate'],budget:r['Campaign Budget'],status:r.Status}}
const seed={rows:sample.map(r=>parseRow(r,'默认店铺')),asinLibrary:asinLibrary||{},version:'__ACC_DATA_VERSION__',log:['__ACC_SOURCE_LOG__'],tasks:{},limit:100}
let db,st=seed,view=[],prefix='$',tab='pair',reportMode='creator',sort='s',dir=-1,page=0,tableRows=[],pairs=[],plot=[],curr=[],storeOK=false,expanded='',kpi='s'
const dims=['region','source','asin','creator'],labels=['全部 Marketplace','全部店铺','全部 ASIN','全部 Creator']
function write(x){return new Promise((resolve,reject)=>{if(!db)return reject(Error('浏览器不支持本地存储'));const t=db.transaction('data','readwrite');t.objectStore('data').put(x,'current');t.oncomplete=resolve;t.onabort=()=>reject(Error('本地保存失败，请检查可用空间'))})}
async function save(x){await write(x);st=x;$('modal').close()}
function load(){return new Promise((ok,no)=>{const q=indexedDB.open('ACC_local_1230_'+location.pathname,1);q.onupgradeneeded=()=>q.result.createObjectStore('data');q.onerror=no;q.onsuccess=()=>{db=q.result;const g=db.transaction('data').objectStore('data').get('current');g.onsuccess=()=>{if(g.result){st={...seed,tasks:g.result.tasks||{},limit:g.result.limit??seed.limit}};storeOK=true;ok()};g.onerror=no}})}
function options(id,arr,txt,blank){let sel=$(id),old=sel.value;sel.replaceChildren();if(blank)sel.add(new Option(blank,''));for(const v of arr)sel.add(new Option(txt(v),v));if(arr.includes(old))sel.value=old}
function syncDateButtons(){for(const id of ['from','to']){let input=$(id),text=$(id+'Text');if(input&&text)text.textContent=input.value?input.value.replaceAll('-','/'):(id==='from'?'开始日期':'结束日期')}}
let pickerTarget='',pickerMonth=''
function renderDatePicker(){let p=$('datePicker'),[y,m]=pickerMonth.split('-').map(Number),first=new Date(Date.UTC(y,m-1,1)).getUTCDay(),days=new Date(Date.UTC(y,m,0)).getUTCDate(),selected=$(pickerTarget)?.value||'',cells='',years=uniq(st.rows,r=>r.d.slice(0,4)).sort((a,b)=>b.localeCompare(a));for(let i=0;i<first;i++)cells+='<i></i>';for(let d=1;d<=days;d++){let ds=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');cells+='<button type="button" data-date="'+ds+'" class="'+(ds===selected?'selected':'')+'">'+d+'</button>'}p.innerHTML='<div class="date-picker-selects"><select data-picker-year aria-label="日期年份">'+years.map(v=>'<option value="'+v+'" '+(v===String(y)?'selected':'')+'>'+v+'年</option>').join('')+'</select><select data-picker-month aria-label="日期月份">'+Array.from({length:12},(_,i)=>i+1).map(v=>'<option value="'+v+'" '+(v===m?'selected':'')+'>'+v+'月</option>').join('')+'</select></div><div class="date-picker-head"><button type="button" data-nav="-1">‹</button><strong>'+y+'年'+m+'月</strong><button type="button" data-nav="1">›</button></div><div class="date-picker-week"><span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span></div><div class="date-picker-grid">'+cells+'</div>'}
function openDatePicker(target,anchor){pickerTarget=target;pickerMonth=($(target).value||new Date().toISOString().slice(0,10)).slice(0,7);renderDatePicker();let p=$('datePicker'),r=anchor.getBoundingClientRect();p.hidden=false;p.style.left=Math.min(r.left,window.innerWidth-p.offsetWidth-8)+'px';p.style.top=Math.min(r.bottom+6,window.innerHeight-p.offsetHeight-8)+'px'}
function closeDatePicker(){let p=$('datePicker');if(p)p.hidden=true;pickerTarget=''}
function top10(rows,f){return groups(rows,r=>r[f]).sort((a,b)=>b.s-a.s).slice(0,10).map(x=>x.k)}
function recentMonthRange(dates){if(!dates.length)return['',''];let hi=dates.at(-1),d=new Date(hi+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-29);let start=d.toISOString().slice(0,10);return[dates.find(x=>x>=start)||dates[0],hi]}
function init(region=''){
dims.forEach(x=>$(x).value='');options('region',top10(st.rows,'region'),x=>x,labels[0]);if(region)$('region').value=region;cascade(0)}
function cascade(i){
let a=st.rows
dims.forEach((f,j)=>{if(j>i){$(f).value='';options(f,top10(a,f),v=>{if(f!=='campaign')return v;let [s,,n,b,e]=JSON.parse(v);return n+' · '+s+' · '+b+' 至 '+e},labels[j])}
if($(f).value)a=a.filter(r=>r[f]===$(f).value)})
curr=a;let dates=uniq(a,r=>r.d),range=recentMonthRange(dates)
$('from').value=range[0];$('to').value=range[1];render()}
function groups(rows,get){let g=new Map()
for(const r of rows){let k=get(r);if(!g.has(k))g.set(k,{k,r,c:0,o:0,p:0,s:0});let a=g.get(k);for(const f of ['c','o','p','s'])a[f]+=r[f]}
return [...g.values()]}
function total(rows){return groups(rows,()=>1)[0]||{c:0,o:0,p:0,s:0}}
const pair=r=>key([r.campaign,r.creator,r.asin]),title=r=>r.creator+' × '+r.asin
const kpiDefs=[['MousePointerClick','Clicks','c'],['ShoppingBag','Conversions','o'],['Coins','Sales','s'],['Wallet','Commission','p'],['TrendingUp','ROAS','roas']]
function metricValue(x,m){return m==='c'?x.c:m==='o'?x.o:m==='s'?x.s/100:m==='p'?x.p/100:(x.p?x.s/x.p:0)}
function metricText(x,m){return m==='c'||m==='o'?num(x[m]):m==='roas'?(x.p?(x.s/x.p).toFixed(2)+'×':'—'):money(x[m])}
function shortProductTitle(asin,fallback=''){let t=asinLibrary?.[asin]?.title||fallback||asin;return t.length>64?t.slice(0,61)+'…':t}
function productThumb(asin,cls='asin-mini'){let src=asinLibrary?.[asin]?.image||'';return src?'<img class="'+cls+'" src="'+src+'" alt="'+esc(asin)+'">':''}
function expansion(k){
let brandExpand=reportMode==='brand'&&tab==='brand'
if((reportMode!=='creator'&&reportMode!=='product'&&!brandExpand)||!expanded||expanded!==k||(tab!=='creator'&&tab!=='asin'&&!brandExpand))return ''
let base=view.filter(r=>r[tab]===k),field=brandExpand?'source':tab==='creator'?'asin':'creator',items=groups(base,r=>r[field]).sort((a,b)=>b.s-a.s).slice(0,10)
if(brandExpand)return '<tr class="expand-row"><td colspan="8"><div class="nested-title">该 Brand 的店铺细分</div><table class="nested-table"><thead><tr><th>店铺</th><th>点击</th><th>转化</th><th>销售额</th><th>佣金</th><th>ROAS</th></tr></thead><tbody>'+items.map(x=>'<tr><td>'+esc(x.r.source)+'</td><td>'+num(x.c)+'</td><td>'+num(x.o)+'</td><td>'+money(x.s)+'</td><td>'+money(x.p)+'</td><td>'+(x.p?(x.s/x.p).toFixed(2)+'×':'—')+'</td></tr>').join('')+'</tbody></table></td></tr>'
return '<tr class="expand-row"><td colspan="8"><div class="nested-title">'+(tab==='creator'?'该 Creator 销售额前 10 的 ASIN':'该 ASIN 销售额前 10 的 Creator')+'</div><table class="nested-table"><thead><tr><th>'+ (tab==='creator'?'ASIN':'Creator') +'</th><th>点击</th><th>转化</th><th>销售额</th><th>佣金</th><th>ROAS</th></tr></thead><tbody>'+items.map(x=>{let cell=field==='asin'?'<span class="asin-cell">'+productThumb(x.r.asin)+'<span><b>'+esc(x.r.asin)+'</b><small>'+esc(shortProductTitle(x.r.asin,x.r.name))+'</small></span></span>':esc(x.r[field]);return '<tr><td>'+cell+'</td><td>'+num(x.c)+'</td><td>'+num(x.o)+'</td><td>'+money(x.s)+'</td><td>'+money(x.p)+'</td><td>'+(x.p?(x.s/x.p).toFixed(2)+'×':'—')+'</td></tr>'}).join('')+'</tbody></table></td></tr>'
}
function render(){
let lo=$('from').value,hi=$('to').value
syncDateButtons()
view=curr.filter(r=>(!lo||r.d>=lo)&&(!hi||r.d<=hi));prefix=curr[0]?.cc==='USD'?'$':(curr[0]?.cc||'')+' '
let a=total(view),n=uniq(view,r=>r.creator).length,m=uniq(view,r=>r.asin).length
let performanceMode=reportMode==='performance',targetTrend=(reportMode==='product'&&$('asin').value)||(reportMode==='creator'&&$('creator').value),showTrend=performanceMode||targetTrend
$('performancePanel').style.display=showTrend?'block':'none'
$('salesPanel').style.display=performanceMode?'none':'block'
$('breakdownPanel').style.display=performanceMode?'none':'block'
let titles={creator:['Creator Report','ACC creator performance report'],product:['Product Report','ACC product performance report'],performance:['Performance Report','ACC performance trend report'],brand:['Brand Report','ACC brand performance report']}
let [reportTitle,reportSubtitle]=titles[reportMode]||titles.creator
$('reportTitle').textContent=reportTitle
$('reportSubtitle').textContent=reportSubtitle+' · Amazon Creator Connections'
$('reportTabs').querySelectorAll('[data-report]').forEach(b=>b.classList.toggle('on',b.dataset.report===reportMode))
if($('scope'))$('scope').textContent=num(view.length)+' 条明细   ·   '+uniq(view,r=>r.campaign).length+' 个活动   ·   '+m+' 个 ASIN   ·   '+n+' 个 Creator 名称'
$('salesToggle').style.display=reportMode==='creator'?'flex':'none'
$('stats').innerHTML=kpiDefs.map(([ic,l,m])=>'<div><button type="button" class="'+(kpi===m?'active':'')+'" data-kpi="'+m+'" aria-pressed="'+(kpi===m)+'"><span>'+I[ic]+l+'</span><b>'+(view.length?metricText(a,m):'—')+'</b></button></div>').join('')

if(showTrend){
  let metricLabel=kpiDefs.find(x=>x[2]===kpi)?.[1]||'Sales'; $('performanceMetricTitle').textContent=performanceMode?metricLabel+' trend':(reportMode==='product'?'ASIN trend':'Creator trend'); let daily=groups(view,r=>r.d).sort((x,y)=>x.k.localeCompare(y.k)), max=Math.max(1,...daily.map(x=>metricValue(x,kpi))), w=760,h=220,pad={l:42,r:12,t:16,b:34}, sx=(w-pad.l-pad.r)/Math.max(1,daily.length-1), sy=(h-pad.t-pad.b)/max
  let pts=daily.map((x,i)=>{let xx=pad.l+i*sx,yy=h-pad.b-metricValue(x,kpi)*sy;return xx+','+yy}).join(' ')
  let labelStep=Math.max(1,Math.ceil(daily.length/8)),marks=daily.map((x,i)=>{let xx=pad.l+i*sx,yy=h-pad.b-metricValue(x,kpi)*sy,label=(i===0||i===daily.length-1||i%labelStep===0)?'<text x="'+xx+'" y="'+(h-10)+'" text-anchor="middle" fill="#617481" font-size="10">'+x.k.slice(5)+'</text>':'';return '<line x1="'+xx+'" y1="'+(h-pad.b)+'" x2="'+xx+'" y2="'+yy+'" stroke="#a7cec8" stroke-width="2"/>'+label}).join('')
  $('performanceChart').innerHTML=daily.length?'<svg class="trend-svg" viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><line x1="'+pad.l+'" y1="'+(h-pad.b)+'" x2="'+(w-pad.r)+'" y2="'+(h-pad.b)+'" stroke="#dbe5e8"/><polyline points="'+pts+'" fill="none" stroke="#087468" stroke-width="2.5"/>'+marks+'<text x="'+pad.l+'" y="'+(pad.t+4)+'" fill="#617481" font-size="10">'+(kpi==='s'||kpi==='p'?'$':kpi==='roas'?'':'')+(kpi==='roas'?max.toFixed(2)+'×':num(Math.round(max)))+'</text></svg>':'<div class="empty">没有符合筛选条件的数据</div>'
  let desc=[...daily].reverse(), rows=desc.map(x=>'<tr><td>'+x.k+'</td><td>'+num(x.c)+'</td><td>'+num(x.o)+'</td><td>'+money(x.s)+'</td><td>'+money(x.p)+'</td><td>'+(x.p?(x.s/x.p).toFixed(2)+'×':'—')+'</td></tr>').join(''), ta=total(view)
  $('dailyGrid').innerHTML='<table><thead><tr><th>Date</th><th>Clicks</th><th>Conversions</th><th>Sales</th><th>Commission</th><th>ROAS</th></tr></thead><tbody>'+rows+'<tr><td><b>Total</b></td><td><b>'+num(ta.c)+'</b></td><td><b>'+num(ta.o)+'</b></td><td><b>'+money(ta.s)+'</b></td><td><b>'+money(ta.p)+'</b></td><td><b>'+(ta.p?(ta.s/ta.p).toFixed(2)+'×':'—')+'</b></td></tr></tbody></table>'
  $('hint').textContent=performanceMode?'Performance 按日汇总当前筛选范围；数据来自 Amazon ACC 原始导出。':(reportMode==='product'?'当前选定 ASIN 按日汇总当前筛选范围；数据来自 Amazon ACC 原始导出。':'当前选定 Creator 按日汇总当前筛选范围；数据来自 Amazon ACC 原始导出。')
  $('info').textContent='本地数据 · '+st.log.at(-1)+' · 无外部 API、无 OpenAI 依赖 · 最后刷新 '+new Date().toLocaleString('zh-CN',{hour12:false})
  if(performanceMode)return
}

let topField=reportMode==='product'?'asin':reportMode==='brand'?'brand':'creator',metricLabel=kpiDefs.find(x=>x[2]===kpi)?.[1]||'Sales',topSales=groups(view,r=>r[topField]).sort((x,y)=>metricValue(y,kpi)-metricValue(x,kpi)).slice(0,10),topMax=metricValue(topSales[0]||{c:0,o:0,s:0,p:0},kpi)||1
$('salesTitle').textContent=metricLabel
$('salesSub').textContent=(reportMode==='product'?'按 ASIN 汇总':reportMode==='brand'?'按 Brand 汇总':'按 Creator 汇总')+' · '+metricLabel+' 排名前 10'
$('topSales').innerHTML=topSales.length?topSales.map((x,i)=>{let label=x.r[topField],thumb=topField==='asin'?productThumb(x.r.asin,'sales-thumb'):'',small=(reportMode==='creator'||reportMode==='brand')?'':shortProductTitle(x.r.asin,x.r.name),sub=small?'<small>'+esc(small)+'</small>':'';return '<div class="sales-row"><div class="rank">'+(i+1)+'</div><div class="sales-name"><span class="entity-line">'+thumb+esc(label)+'</span>'+sub+'</div><div class="sales-track"><div class="sales-fill" style="width:'+Math.max(2,100*metricValue(x,kpi)/topMax)+'%"></div></div><div class="sales-value">'+metricText(x,kpi)+'</div></div>'}).join(''):'<div class="empty">没有符合筛选条件的数据</div>'

$('tabs').innerHTML=reportMode==='brand'?'<button class="on" data-tab="brand">Brand</button>':[['pair','Creator × ASIN'],['creator','Creator'],['asin','ASIN'],['campaign','活动']].map(([v,l])=>'<button class="'+(tab===v?'on':'')+'" data-tab="'+v+'">'+l+'</button>').join('')
$('breakdownSub').textContent=reportMode==='brand'?'按 Brand 汇总 · 销售额排名前 30':'按销售额排序，仅显示前 30 项'
let getGroup=tab==='pair'?pair:(r=>r[tab]),tableRows=groups(view,getGroup).sort((a,b)=>b.s-a.s).slice(0,30)
if(sort!=='s')tableRows.sort((a,b)=>dir*((b[sort]||0)-(a[sort]||0)))
let q=$('search').value.trim().toLowerCase();if(q)tableRows=tableRows.filter(x=>(title(x.r)+' '+x.r.name+' '+x.r.asin+' '+x.r.creator+' '+x.r.brand).toLowerCase().includes(q))
let pages=Math.max(1,Math.ceil(tableRows.length/10));if(page>=pages)page=pages-1
let shown=tableRows.slice(page*10,page*10+10),showActions=((reportMode==='creator'||reportMode==='product')&&(tab==='creator'||tab==='asin'))||(reportMode==='brand'&&tab==='brand'),headers=['对象','点击','转化','销售额','佣金','ROAS','数据源'];if(showActions)headers.push('操作')
let body=shown.map(x=>{let label=tab==='pair'?title(x.r):tab==='creator'?x.r.creator:tab==='asin'?x.r.asin:tab==='brand'?x.r.brand:x.r.name;let labelHtml=tab==='asin'?'<span class="asin-cell">'+productThumb(x.r.asin)+'<span><b>'+esc(label)+'</b><small>'+esc(shortProductTitle(x.r.asin,x.r.name))+'</small></span></span>':esc(label);let detailAttr=tab==='asin'?' data-detail="'+esc(x.k)+'" class="asin-detail"':'';let action=showActions?'<td><button class="expand" data-key="'+esc(x.k)+'">'+(expanded===x.k?'收起':'展开')+'</button></td>':'';return '<tr><td'+detailAttr+'>'+labelHtml+'</td><td>'+num(x.c)+'</td><td>'+num(x.o)+'</td><td>'+money(x.s)+'</td><td>'+money(x.p)+'</td><td>'+(x.p?(x.s/x.p).toFixed(2)+'×':'—')+'</td><td>ACC · '+esc(x.r.cc)+'</td>'+action+'</tr>'+expansion(x.k)}).join('')
$('grid').innerHTML='<table><thead><tr>'+headers.map((x,i)=>'<th data-sort="'+['k','c','o','s','p','r','z','z'][i]+'">'+x+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table>'
$('foot').innerHTML='<span>显示 '+(tableRows.length? page*10+1:0)+'–'+Math.min((page+1)*10,tableRows.length)+' / '+tableRows.length+' 个汇总</span><span><button id="prev" '+(page?'':'disabled')+'>上一页</button><button id="next" '+(page+1<pages?'':'disabled')+'>下一页</button></span>'
$('hint').textContent=(st.rows.some(r=>r.d<r.start)?'数据提示：发现活动开始日期前的表现记录，已原样保留；请核对 Amazon 报表的归因日期口径。 ':'')+'筛选下拉只显示销售额前 10 个对象；Breakdown 只显示销售额前 30 项。数据来自 Amazon ACC 原始导出。'
$('info').textContent='本地数据 · '+st.log.at(-1)+' · 无外部 API、无 OpenAI 依赖 · 最后刷新 '+new Date().toLocaleString('zh-CN',{hour12:false})
}function detail(k){
let rr=view.filter(r=>(tab==='pair'?pair(r):r[tab])===k),a=total(rr),r=rr[0],product=asinLibrary?.[r.asin]||{}
$('mt').textContent=tab==='pair'?title(r):tab==='creator'?r.creator:tab==='asin'?r.asin:r.name
$('mb').innerHTML='<div class="asin-product">'+(product.image?'<img class="asin-thumb" src="'+product.image+'" alt="'+esc(product.title||r.asin)+'">':'')+'<div><div class="asin-title">'+esc(product.title||r.name)+'</div><p class="muted">'+esc(r.name)+'<br>'+esc(r.asin)+' · '+esc(r.region)+' · '+esc(r.start)+' 至 '+esc(r.end)+'</p></div></div><div class="stats" style="grid-template-columns:repeat(4,1fr);padding:12px 0"><div><span>点击</span><b>'+num(a.c)+'</b></div><div><span>订单</span><b>'+num(a.o)+'</b></div><div><span>销售额</span><b>'+money(a.s)+'</b></div><div><span>CVR</span><b>'+pct(a.o,a.c)+'</b></div></div><label>跟进状态<select id="taskState"><option>待跟进</option><option>观察中</option><option>已处理</option></select></label><label>跟进备注<textarea id="taskNote" placeholder="记录原因、下一步和复查日期"></textarea></label>'
let tk=key([tab,k]);$('taskState').value=st.tasks[tk]?.state||'待跟进';$('taskNote').value=st.tasks[tk]?.note||'';$('mf').innerHTML='<button class="primary" id="saveTask">保存跟进</button><button id="close2">取消</button>';$('modal').showModal();$('saveTask').onclick=async()=>{st.tasks[tk]={state:$('taskState').value,note:$('taskNote').value,at:new Date().toISOString()};await save(st);render()};$('close2').onclick=()=>$('modal').close()
}
function download(){let head=['Date','Country','Status','Currency','Campaign Name','Campaign Start Date','Campaign End Date','Commission Rate','Campaign Budget','Creator Name','ASIN','Spend','Clicks','Orders','Sales'];let lines=[head.join(',')].concat(st.rows.map(r=>[r.d,r.region.split(' · ')[0],r.status,r.cc,r.name,r.start,r.end,r.rate,r.budget,r.raw,r.asin,r.p/100,r.c,r.o,r.s/100].map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')));let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([lines.join('\\r\\n')],{type:'text/csv;charset=utf-8'}));a.download='acc-dashboard-data.csv';a.click();URL.revokeObjectURL(a.href)}
function wire(){
$('brand').innerHTML=I.ChartNoAxesCombined+'<span>ACC 运营看板</span><small>Amazon Creator Connections</small>';let now=new Date(),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');$('tools').innerHTML='<span class="update-time">数据更新时间：'+today+'</span>';$('reset').innerHTML=I.RotateCcw;$('reset').setAttribute('aria-label','刷新数据')
$('source').add(new Option('全部店铺',''));$('source').add(new Option('默认店铺','默认店铺'));$('region').add(new Option('全部国家/币种',''));$('asin').add(new Option('全部 ASIN',''));$('creator').add(new Option('全部 Creator',''))
dims.forEach((f,i)=>{$(f).onchange=()=>{page=0;expanded='';cascade(i)}})
$('filters').onclick=e=>{let b=e.target.closest('.date-box');if(!b&&e.target.closest('.filter-cell.date'))b=$('fromButton');if(b)openDatePicker(b.dataset.dateTarget,b)}
$('datePicker').onclick=e=>{e.stopPropagation();let n=e.target.closest('[data-nav]');if(n){let [y,m]=pickerMonth.split('-').map(Number),d=new Date(Date.UTC(y,m-1+Number(n.dataset.nav),1));pickerMonth=d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0');renderDatePicker();return}let day=e.target.closest('[data-date]');if(day&&pickerTarget){$(pickerTarget).value=day.dataset.date;closeDatePicker();render()}}
$('datePicker').onchange=e=>{let y=e.target.closest('[data-picker-year]'),m=e.target.closest('[data-picker-month]');if(!y&&!m)return;let [cy,cm]=pickerMonth.split('-').map(Number);pickerMonth=(y?.value||String(cy))+'-'+String(m?.value||cm).padStart(2,'0');renderDatePicker()}
document.addEventListener('click',e=>{if(!e.target.closest('.date-box')&&!e.target.closest('#datePicker'))closeDatePicker()})
$('from').onchange=render;$('to').onchange=render;$('search').oninput=()=>{page=0;render()};$('reset').onclick=()=>{page=0;expanded='';render()};$('week').onclick=()=>{let d=new Date(),to=d.toISOString().slice(0,10),from=new Date(d-6*864e5).toISOString().slice(0,10);$('from').value=from;$('to').value=to;render()}
$('stats').onclick=e=>{let b=e.target.closest('[data-kpi]');if(b){kpi=b.dataset.kpi;render()}}
$('reportTabs').onclick=e=>{let b=e.target.closest('[data-report]');if(!b)return;if(['creator','product','performance','brand'].includes(b.dataset.report)){reportMode=b.dataset.report;tab=reportMode==='brand'?'brand':'pair';page=0;expanded='';render()}}
$('tabs').onclick=e=>{let b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;page=0;expanded='';render()}};$('grid').onclick=e=>{let d=e.target.closest('[data-detail]');if(d){detail(d.dataset.detail);return}let b=e.target.closest('.expand');if(b){expanded=expanded===b.dataset.key?'':b.dataset.key;render()}};$('foot').onclick=e=>{if(e.target.id==='prev'){page--;expanded='';render()}if(e.target.id==='next'){page++;expanded='';render()}}
$('grid').addEventListener('click',e=>{let th=e.target.closest('[data-sort]');if(th){let x=th.dataset.sort;if(sort===x)dir*=-1;else{sort=x;dir=-1}render()}})
$('close').onclick=()=>$('modal').close()
}
load().then(()=>{wire();init()}).catch(e=>{document.body.innerHTML='<main class="pad"><h1>无法初始化本地数据</h1><p>'+esc(e.message)+'</p></main>'})




