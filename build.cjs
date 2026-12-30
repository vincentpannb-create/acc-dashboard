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
const data=[],errors=[]
for(const input of inputs){
  if(!fs.existsSync(input))throw Error('找不到输入 CSV：'+input)
  const parsed=Papa.parse(read(input),{header:true,skipEmptyLines:'greedy'})
  if(parsed.errors.length)errors.push(input+': '+JSON.stringify(parsed.errors))
  for(const row of parsed.data){delete row['Campaign Subtitle'];data.push(row)}
}
if(errors.length||!data.length)throw Error(errors.length?errors.join('\n'):'CSV 没有数据行')
const seen=new Set(),deduped=[]
for(const row of data){const k=[row.Date,row.Country,row.Currency,row['Campaign Name'],row['Campaign Start Date'],row['Campaign End Date'],row['Creator Name']?.trim(),row.ASIN].join('|');if(!seen.has(k)){seen.add(k);deduped.push(row)}}
const html=read('view.html').replace('/*parser*/',()=>read('papaparse.min.js')).replace('/*icons*/',()=>JSON.stringify(icons)).replace('/*source*/',()=>JSON.stringify(deduped).replaceAll('<','\\u003c')).replace('/*asinLibrary*/',()=>fs.existsSync('asin-library.json')?read('asin-library.json').replaceAll('<','\\u003c'):'{}').replace('/*app*/',()=>read('app.js'))
fs.writeFileSync(output,html)
console.log('rows='+deduped.length+' skipped='+ (data.length-deduped.length)+' bytes='+html.length)}
build()

