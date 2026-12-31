const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process')
process.chdir(__dirname)
const lucide=require('C:/Users/Administrator/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/lucide')
async function build(){
if(!fs.existsSync('papaparse.min.js')){
const data=Buffer.from(await (await fetch('https://registry.npmjs.org/papaparse/-/papaparse-5.5.3.tgz')).arrayBuffer())
if(crypto.createHash('sha512').update(data).digest('base64')!=='5QvjGxYVjxO59MGU2lHVYpRWBBtKHnlIAcSe1uNFCkkptUh63NFRj0FJQm7nR67puEruUci/ZkjmEFrjCAyP4A==')throw Error('Bad package')
fs.writeFileSync('papaparse.min.js',cp.execFileSync('tar',['-xzOf','-','package/papaparse.min.js'],{input:data}))
}
const read=f=>fs.readFileSync(f,'utf8')
if(!fs.existsSync('view.html'))return
let icons={}
for(let k of ['ChartNoAxesCombined','FileUp','Download','Settings2','CalendarDays','Users','Boxes','Megaphone','Link2','CircleAlert','ListChecks','Database','RotateCcw','X','ArrowUpRight','ChevronRight','Search','Check','Save','Filter','TrendingUp','MousePointerClick','ShoppingBag','Wallet','Percent','Coins','NotebookPen','Undo2'])icons[k]='<svg width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+lucide[k].map(([t,a])=>'<'+t+' '+Object.entries(a).map(([n,v])=>n+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const Papa=require('./papaparse.min.js')
const args=process.argv.slice(2)
let output='ACC运营看板.html'
if(args.length&&args.at(-1).toLowerCase().endsWith('.html'))output=args.pop()
const inputs=args.length?args:['C:/Users/Administrator/AppData/Local/Temp/result_0_169.csv']
const snapshots=new Map(),errors=[]
for(const input of inputs){
  if(!fs.existsSync(input))throw Error('找不到输入 CSV：'+input)
  const parsed=Papa.parse(read(input),{header:true,skipEmptyLines:'greedy'})
  if(parsed.errors.length)errors.push(input+': '+JSON.stringify(parsed.errors))
  const groups=new Map()
  for(const row of parsed.data){
    delete row['Campaign Subtitle'];delete row['活动名称']
    const storeKey=(row['店铺名']||'').trim().toUpperCase()
    const storeBrand={'AMZ5-US':'Ecarke','HK5-US':'Ecarke','AMZ8-US':'Livowalny','HK8-US':'Livowalny','AMZ11-US':'DIYtoolifz','HK11-US':'DIYtoolifz'}[storeKey]
    if(storeBrand)row['品牌名']=storeBrand
    const k=JSON.stringify([row['店铺名']||'默认店铺',row.Date,row.Country,row.Currency,row['Campaign Name'],row['Campaign Start Date'],row['Campaign End Date'],row['Creator Name']?.trim(),row.ASIN])
    if(!groups.has(k))groups.set(k,[])
    groups.get(k).push(row)
  }
  for(const [k,rows] of groups)snapshots.set(k,rows)
}
const data=[...snapshots.values()].flat()
if(errors.length||!data.length)throw Error(errors.length?errors.join('\n'):'CSV 没有数据行')
const columns=[...new Set(data.flatMap(Object.keys))]
const packed=JSON.stringify(data.map(r=>columns.map(k=>r[k]??''))).replaceAll('<','\\u003c')
fs.writeFileSync('acc-data.js','window.ACC_DATA=(()=>{const columns='+JSON.stringify(columns)+';return '+packed+'.map(values=>Object.fromEntries(columns.map((k,i)=>[k,values[i]])))})()')
const version=crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex')
const app=read('app.js').replace("'__ACC_DATA_VERSION__'",()=>JSON.stringify(version)).replace("'__ACC_SOURCE_LOG__'",()=>JSON.stringify(inputs.map(p=>path.basename(p)).join(' + ')+' · '+data.length+' 行'))
const html=read('view.html').replace('__ACC_DATA_VERSION__',version).replace('/*parser*/',()=>read('papaparse.min.js')).replace('/*icons*/',()=>JSON.stringify(icons)).replace('/*asinLibrary*/',()=>fs.existsSync('asin-library.json')?read('asin-library.json').replaceAll('<','\\u003c'):'{}').replace('/*app*/',()=>app)
fs.writeFileSync(output,html)
console.log('rows='+data.length+' bytes='+Buffer.byteLength(html)+' version='+version)}
build()

