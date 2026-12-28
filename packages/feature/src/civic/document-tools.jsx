import React,{useState,useEffect} from 'react'
import {rpc} from './knowledge-api.jsx'
import {BlockProse} from './storyline-rich-text.jsx'

export function parseTable(text,existing=[]){
  text=text.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
  const delimiter=text.split('\n')[0].includes('\t')?'\t':','
  let cell='',row=[],records=[],quoted=false
  for(let n=0;n<=text.length;n++){
    const c=text[n]??'\n'
    if(c==='"'){
      if(quoted&&text[n+1]==='"'){cell+='"';n++}
      else quoted=!quoted
    }else if(!quoted&&(c===delimiter||c==='\n')){
      row.push(cell);cell=''
      if(c==='\n'){if(row.some(v=>v.trim()))records.push(row);row=[]}
    }else cell+=c
  }
  if(quoted||records.length<2)throw Error('Include a header and data rows with matching quotes.')
  const names=records.shift().map(s=>s.trim())
  if(names.includes('')||new Set(names).size!==names.length||records.some(r=>r.length!==names.length))
    throw Error('Use unique column headings and the same number of fields in every row.')
  const columns=names.map((name,i)=>existing.find(c=>c.name===name)??{
    id:crypto.randomUUID(),name,type:records.every(r=>/^-?\d+(\.\d+)?$/.test(r[i]))?'number':'text'
  })
  return {columns,rows:records.map(r=>Object.fromEntries(columns.map((c,i)=>[c.id,r[i]])))}
}

function Grid({content,change}){
  const {columns=[],rows=[]}=content
  const [raw,setRaw]=useState(''),[preview,setPreview]=useState(null),[error,setError]=useState('')
  function inspect(text){
    setRaw(text);setError('');setPreview(null)
    try{setPreview(parseTable(text,columns))}catch(e){setError(e.message)}
  }
  const column=(id,patch)=>change({columns:columns.map(c=>c.id===id?{...c,...patch}:c)})
  return <>
    <label>Import CSV<input type="file" accept=".csv,.tsv" onChange={async e=>{const f=e.target.files[0];if(f)inspect(await f.text())}}/></label>
    <label>Paste table with headers<textarea value={raw} onChange={e=>inspect(e.target.value)}/></label>
    {error&&<p role="alert">{error}</p>}
    {preview&&<div><p>{preview.columns.map(c=>c.name).join(' · ')} — {preview.rows.length} rows</p>
      <pre style={{overflow:'auto'}}>{preview.rows.slice(0,3).map(r=>Object.values(r).join(' | ')).join('\n')}</pre>
      <button onClick={()=>{change(preview);setPreview(null);setRaw('')}}>Use table</button></div>}
    <div style={{overflow:'auto',maxHeight:440}}><table><thead><tr>{columns.map(c=><th key={c.id} style={{minWidth:145}}>
      <input aria-label="Column name" value={c.name} onChange={e=>column(c.id,{name:e.target.value})}/>
      <select aria-label="Column type" value={c.type} onChange={e=>column(c.id,{type:e.target.value})}><option>text</option><option>number</option><option>date</option></select>
      <input aria-label="Column units" placeholder="Units" value={c.units||''} onChange={e=>column(c.id,{units:e.target.value})}/>
      <button onClick={()=>{if(confirm('Remove this column? Review charts that use it.'))change({columns:columns.filter(x=>x!==c),rows:rows.map(({[c.id]:removed,...rest})=>rest)})}}>Remove column</button>
    </th>)}</tr></thead><tbody>{rows.map((r,n)=><tr key={n}>{columns.map(c=><td key={c.id}><input aria-label={c.name+' '+(n+1)} value={r[c.id]??''} onChange={e=>change({rows:rows.map((v,i)=>i===n?{...v,[c.id]:e.target.value}:v)})}/></td>)}
    <td><button onClick={()=>change({rows:rows.filter((_,i)=>i!==n)})}>Remove row</button></td></tr>)}</tbody></table></div>
    <button onClick={()=>change({columns:[...columns,{name:'Column '+(columns.length+1),type:'text',id:crypto.randomUUID()}]})}>Add column</button>
    <button onClick={()=>change({rows:[...rows,{}]})}>Add row</button>
    <label>Source attribution<input value={content.attribution||''} onChange={e=>change({attribution:e.target.value})}/></label>
  </>
}

export function Figure({chart}){
  const series=chart.series||[],values=series.flatMap(s=>s.points.map(p=>Number(p.value))).filter(Number.isFinite)
  if(!values.length)return <p>Select numeric columns to preview the chart.</p>
  const low=Math.min(0,...values),high=Math.max(0,...values),y=v=>190-(v-low)*170/(high-low||1)
  const colours=[/^#[a-f0-9]{6}$/i.test(chart.colour)?chart.colour:'#08796c','#d47127','#416bad','#884a9f']
  return <figure style={{margin:'24px 0'}}><h3>{chart.title}</h3>
    <svg aria-label={chart.title||'Chart preview'} role="img" viewBox="0 0 600 230" width="100%">
      <path d={'M40 '+y(0)+'H590'} stroke="#99aaa9"/>
      {[low,high].map((v,i)=><text fontSize="11" key={i} x={0} y={y(v)+4}>{v}</text>)}
      {series.map((s,k)=>{
        const w=530/s.points.length,x=i=>50+w*(i+.5),color=colours[k%4]
        return <g key={k}>{chart.kind==='line'?<path fill="none" stroke={color} strokeWidth="3" d={s.points.map((p,i)=>p.value==null?'':((i&&s.points[i-1].value!=null?'L':'M')+x(i)+' '+y(p.value))).join(' ')}/>:s.points.map((p,i)=><rect key={i} fill={color} x={x(i)-w*.4+k*w*.8/series.length} width={w*.76/series.length} y={Math.min(y(0),y(p.value))} height={Math.abs(y(0)-y(p.value))}/>)}
          {!k&&s.points.map((p,i)=>i%Math.ceil(s.points.length/6)===0?<text key={i} x={x(i)} y={215} fontSize="11" textAnchor="middle">{p.label}</text>:null)}</g>
      })}</svg>
    {series.map((s,k)=><strong style={{color:colours[k%4],marginRight:16}} key={k}>{s.name}</strong>)} {chart.units}
    <figcaption>{chart.summary} {chart.annotation} {chart.attribution}</figcaption>
    <details><summary>Chart data</summary><table><thead><tr><th>Label</th>{series.map((s,i)=><th key={i}>{s.name}</th>)}</tr></thead>
    <tbody>{series[0]?.points.map((p,n)=><tr key={n}><td>{p.label}</td>{series.map((s,i)=><td key={i}>{s.points[n]?.value}</td>)}</tr>)}</tbody></table></details>
  </figure>
}

export function Tools({row,data,content,setContent,template,setTemplate}){
  const change=patch=>setContent(c=>({...c,...patch}))
  const refs=content.embeds||[], find=id=>data.items.find(i=>i.id===id)
  const uses=data.links.filter(l=>l.to_item_id===row.id&&l.anchor?.embedded).map(l=>find(l.from_item_id)?.title)
  const dataset=find(refs[0]?.id)?.content,cols=dataset?.columns||[],ys=content.ys||[]
  const chart=row.kind==='chart'
  if(row.kind==='dataset')return <><p>Used by {uses.join(', ')||'no charts yet'}</p><Grid {...{content,change}}/></>
  if(!chart&&row.kind!=='document')return null
  return <>
    {!chart&&<label>Document template<select value={template.key} onChange={e=>setTemplate({key:e.target.value,version:1})}>
      {['article','research','analysis','explainer','briefing','update','methodology'].map(k=><option key={k} value={k}>{k==='research'?'Research report':k}</option>)}</select></label>}
    <label>{chart?'Dataset':'Attach chart or citation'}<select value="" onChange={e=>{
      const i=find(e.target.value);if(!i)return
      const r={id:i.id,version:i.version}
      change(chart?{embeds:[r],x:'',ys:[],kind:content.kind||'bar'}:{embeds:[...refs,r]})
    }}><option value="">Select saved content</option>
    {data.items.filter(i=>(chart?i.kind==='dataset':['source','chart'].includes(i.kind))&&!refs.some(r=>r.id===i.id)).map(i=><option key={i.id} value={i.id}>{i.title} · {i.status}</option>)}</select></label>
    {refs.map(r=>{const i=find(r.id);return <p key={r.id}>{i?.title||'Unavailable'} · v{r.version} {i&&i.version!==r.version&&<button onClick={()=>change({embeds:refs.map(v=>v===r?{id:i.id,version:i.version}:v)})}>Review and use v{i.version}</button>}
      <button onClick={()=>change({embeds:refs.filter(v=>v!==r)})}>Detach</button></p>})}
    {chart&&<>
      <p>Used by {uses.join(', ')||'no documents yet'}</p>
      <label>Chart type<select value={content.kind||'bar'} onChange={e=>change({kind:e.target.value})}><option>bar</option><option>line</option></select></label>
      <label>Horizontal axis<select value={content.x||''} onChange={e=>change({x:e.target.value,ys:ys.filter(v=>v!==e.target.value)})}><option value="">Select a label column</option>{cols.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
      {cols.filter(c=>c.id!==content.x).map(c=><label key={c.id}><input type="checkbox" checked={ys.includes(c.id)} onChange={e=>change({ys:e.target.checked?[...ys,c.id]:ys.filter(v=>v!==c.id)})}/>{c.name}</label>)}
      <label>Series colour<input type="color" value={content.colour||'#08796c'} onChange={e=>change({colour:e.target.value})}/></label>
      <label>Annotation<input value={content.annotation||''} onChange={e=>change({annotation:e.target.value})}/></label>
      {ys.some(y=>!cols.some(c=>c.id===y))||content.x&&!cols.some(c=>c.id===content.x)?<p role="alert">A mapped column was removed. Select the dataset again.</p>:
        <Figure chart={{...content,series:dataset?ys.map(y=>({name:cols.find(c=>c.id===y)?.name,points:dataset.rows.map(r=>({label:r[content.x],value:Number(r[y])}))})):content.points?[{name:row.title,points:content.points}]:[]}}/>}
    </>}
  </>
}

export function Release({api,camp,row}){
 const [msg,show]=useState('')
 async function publish(){
  if(!confirm('Publish this approved version and its plotted values on a public page?'))return
  try{await rpc('content_publish_document',{org_id:api.brand,campaign_id:camp,item:row.id,expected_version:row.version},api.token);show('Published')}
  catch(e){show(e.message)}
 }
 return <><button onClick={publish}>Publish document</button> {msg} <a href={'/documents/'+row.id}>Public page</a></>
}

export function Receive({api,camp,reload}){
 const [bundle,set]=useState(null),[preview,display]=useState(null),[error,warn]=useState('')
 async function receive(b,apply){
  try{warn('');const result=await rpc('content_receive',{org_id:api.brand,campaign_id:camp,bundle:b,expected_version:preview?.expected??null,apply},api.token)
   if(result.replayed){display(null);warn('Already imported');return}
   if(apply){display(null);reload(result.item)}else display(result)
  }catch(e){warn(e.message)}
 }
 return <details><summary>Import finished work</summary><input type="file" accept=".json" onChange={async e=>{
  display(null);try{const b=JSON.parse(await e.target.files[0].text());set(b);await receive(b,false)}catch(err){warn(err.message)}
 }}/>
 {error&&<p role="alert">{error}</p>}{preview&&<><pre style={{maxHeight:350,overflow:'auto'}}>{JSON.stringify({current:preview.current?.content,incoming:preview.incoming},null,2)}</pre>
 <button onClick={()=>receive(bundle,true)}>{preview.expected?'Replace reviewed local draft':'Import private draft'}</button></>}</details>
}

export function PublicDocument({id,revision}){
 const [doc,set]=useState(),[error,warn]=useState('')
 useEffect(()=>{if(!id)return;const ctl=new AbortController();set(undefined);warn('')
 rpc('web_document',{item:id,revision:revision?Number(revision):null},null,ctl.signal).then(v=>{if(!ctl.signal.aborted)set(v)}).catch(e=>{if(!ctl.signal.aborted)warn(e.message)})
 return ()=>ctl.abort()},[id,revision])
 if(!doc)return <p>{error||(doc===undefined?'Loading document…':'Publication unavailable')}</p>
 return <article style={{maxWidth:780,margin:'40px auto',padding:'0 20px',lineHeight:1.65}}>
 <small>{doc.template} · Version {doc.version}</small><h1>{doc.title}</h1><p>{doc.summary}</p>
 <h2>{doc.question}</h2><p>{doc.findings}</p><BlockProse value={doc.body||''} sources={doc.sources||[]}/>
 {doc.charts?.map((c,i)=><Figure key={i} chart={c}/>)}{doc.methodology&&<><h3>Methodology</h3><p>{doc.methodology}</p></>}<p>{doc.limitations}</p>
 {doc.sources?.map((s,i)=><p key={i} id={'editorial-source-'+s.id}>{s.publisher} {/^https?:\/\//i.test(s.url)?<a href={s.url}>{s.title}</a>:s.title}</p>)}</article>
}

export function Pins({data,chosen,choose}){
 return <div>{data.releases?.map(p=>{
   const n=chosen.findIndex(v=>v.release===p.id)
   return <button key={p.id} onClick={()=>choose(n<0?[...chosen,{release:p.id}]:chosen.filter((_,i)=>i!==n))}>
     {n<0?'+ ':n+1+' · '}{p.title} · Published v{p.version}</button>
 })}</div>
}

export function Pinned({doc}){
 return <><a href={'/documents/'+doc.id+'?revision='+doc.version}>Read version {doc.version}</a>
 {doc.charts?.map((c,i)=><Figure key={i} chart={c}/>)}</>
}
