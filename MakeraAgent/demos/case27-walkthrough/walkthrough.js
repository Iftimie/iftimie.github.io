'use strict';
const D=window.S3_DATA;
const $=s=>document.querySelector(s);
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=1)=>Number(n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const clock=n=>n==null?'—':`${Math.floor(n/60).toString().padStart(2,'0')}:${Math.floor(n%60).toString().padStart(2,'0')}`;
const colors={bulk:'#126ca0',local:'#8c669e',prep:'#b76a0e',finish:'#267154',bad:'#b64037'};
const rules={
  scope:{title:'The brief defines the finished result',file:'task.md',text:'Shape the complete accessible top-side geometry, including the open spaces between the raised features. Leave a continuous 2 mm backing across the entire blank. Keep the part attached and defer perimeter release.'},
  alignment:{title:'Check stock alignment before choosing depths',file:'CAM.md',text:'Before setup-dependent CAM, compare actual stock/model bounds and placement with the intended finished dimensions and machining scope.'},
  inventory:{title:'Inspect the whole model before choosing approaches',file:'CAM.md',text:'For complete STEP proposals, start with compact list_features pages; follow next_offset to the end, retaining a compact inventory before planning. IDs are document-specific; face numbers are mesh-local.'},
  bulk:{title:'S3 · 1 — Find the main removal cost',file:'S3.md',text:'Identify the largest connected removable volume. Estimate which cut dominates travel, then compare that estimate with the calculated operation lengths.'},
  local:{title:'S3 · 2/3 — Coarse clearing, local preparation',file:'S3.md',text:'Compare the travel of a broad material-rated roughing pass plus local preparation with a roughing pass fine enough to feed the finisher directly. Apply fine spacing only to the surfaces requiring it.'},
  entry:{title:'S3 · 4 — Inspect both sides of local boundaries',file:'S3.md',text:'Inspect the transition on both sides of each local boundary. A boundary offset can leave a ledge or sweep across a sharp edge. Check preserved geometry and check the inside floor of bores in section.'},
  quality:{title:'S3 · 5 — Judge the combined result',file:'S3.md',text:'Record roughing travel, local travel and the features that needed cleanup. Accept a shorter dominant pass only after the combined operations meet the same cumulative geometry and engagement checks.'},
  tools:{title:'Tool size is not the only access constraint',file:'CAM.md',text:'Compare cutter diameter and corner radius with narrow passages and required internal radii before claiming access. Null dimensions are unknown; do not infer reach from names. Label hypothetical tools as requiring procurement.'},
  output:{title:'Calculation success needs owned, nonempty geometry',file:'CAM.md',text:'Inspect generated_geometry returned by generate_toolpath; native success without owned nonempty output is a failure. If an essential operation fails, retain its evidence and try a bounded diagnosis or alternative.'},
  display:{title:'Repair the material display before judging it',file:'CAM.md',text:'If Preview shows an empty stock box despite Display Material being enabled, call simulation_repair_display once in that preview and inspect a fresh capture. The repair does not change toolpaths or restart simulation.'},
  critic:{title:'Inspect final cumulative stock',file:'CAM.md',text:'Simulate the full ordered plan per setup, compare completed stock against CAD from matching useful views, and record evidence/verdicts in inspection.json. Correct clear defects in targeted repair cycles, resimulating affected work.'},
  diagnostic:{title:'A sampling diagnostic has a limited conclusion',file:'optimization.md',text:'Compare the complete ordered plan at the same normal simulation pitch using matching useful stock views, including local transitions and retention. Visually equivalent quality at the review resolution is not a physical tolerance certificate.'},
  restore:{title:'Restore and verify the actual handoff',file:'project-integrity.md',text:'Verify recovered document identity, placement, stock, setups, operation order and generated output against the checkpoint. Reopen the verified checkpoint if Studio offers a different project.'},
};
let index=0,operationIndex=0,tracePage=0,traceRange=null;
const chapters=[
  {id:'start',name:'The recorded run',title:'How S3 programmed this part',lead:'Case 27 · acrylic · one top-side setup',body:cover},
  {id:'brief',name:'Prompt and expectation',title:'What the agent was asked to deliver',lead:'The target geometry, the retained backing and the required evidence came from different instructions.',body:brief},
  {id:'skill',name:'Skill → action',title:'Five S3 rules, bound to this part',lead:'The skill supplies a method. The agent still has to choose the regions, cutters, depths and checks.',body:skill},
  {id:'geometry',name:'Reading the STEP',title:'From STEP surfaces to machining regions',lead:'It imported the model into Studio, queried geometry, then grouped faces by machining purpose.',body:geometry},
  {id:'alignment',name:'Alignment and backing',title:'The two imports did not initially share Z',lead:'The +90° Z rotation was already present. The target needed a 4 mm downward translation.',body:alignment},
  {id:'regions',name:'Bulk and local cuts',title:'Large open stock first; small cutters in gaps',lead:'Seven raised footprints become protected islands. Roofs and narrow passages get separate treatment.',body:regions},
  {id:'mcp',name:'What MCP does',title:'The agent specifies the cut; Studio calculates it',lead:'The log separates geometry queries, operation authoring, calculation and stock verification.',body:mcp},
  {id:'reference',name:'First calculation failures',title:'A hidden stock solid interfered with the roofs',lead:'The agent tested the same part in a fresh project without the imported stock reference.',body:reference},
  {id:'travel',name:'Measuring travel',title:'The layered roof pass was the first expensive cut',lead:'A motion report changed the plan: coarse ball preparation, then one fine surface pass.',body:travel},
  {id:'operations',name:'The final 12 operations',title:'What was finally saved',lead:'Select an operation to see its purpose, cutter, depths and contribution to travel.',body:operations},
  {id:'simulation',name:'Inspecting stock',title:'A blank-looking preview needed a display repair',lead:'The same calculated program became inspectable after repairing the material display.',body:simulation},
  {id:'entry',name:'Repair 1 · passage ends',title:'A boundary that ended too early left two cusps',lead:'The agent extended the 1 mm and 2 mm passage pockets into an already-cleared cross-channel.',body:entry},
  {id:'clearance',name:'Repair 2 · cutter envelope',title:'The 4 mm ball reached across a 3 mm gap',lead:'The stock comparison exposed overlap with the adjacent high flat. Both ball passes changed to 2 mm.',body:clearance},
  {id:'sampling',name:'Checking the roof texture',title:'A smaller diagnostic made the pitch comparison affordable',lead:'Same final cutter and program, same camera, two simulation grid pitches.',body:sampling},
  {id:'accuracy',name:'What the numbers mean',title:'One final stock, two comparison scopes',lead:'The agent excluded authorized surrounding backing; the benchmark used CAD bounds plus 1 mm.',body:accuracy},
  {id:'handoff',name:'Saved result and review',title:'The agent passed its check; the reviewer wanted more evidence',lead:'The result was restored and re-simulated before handoff. Some passage floors and ends remained hard to see.',body:handoff},
  {id:'effort',name:'Where the work went',title:'42 minutes includes calculation, checking and rework',lead:'The logs measure tool-call time. They do not measure a separate “thinking time.”',body:effort},
  {id:'actions',name:'All 484 actions',title:'The complete recorded action sequence',lead:'All calls, commands, file edits and emitted messages, in order. Returned data is shortened for reading.',body:trace},
];

function main(){
  $('#chapters').innerHTML=chapters.map((c,i)=>`<button class="chapter" data-chapter="${i}"><small>${String(i+1).padStart(2,'0')}</small>${esc(c.name)}</button>`).join('');
  $('#previous').onclick=()=>go(index-1);$('#next').onclick=()=>go(index+1);
  $('#open-log').onclick=()=>{traceRange=null;tracePage=0;go('actions')};$('#print').onclick=printOverview;
  $('#image-modal .image-close').onclick=()=>$('#image-modal').close();
  $('#image-modal').addEventListener('click',e=>{if(e.target===$('#image-modal'))$('#image-modal').close()});
  $('.modal-close').onclick=()=>$('#modal').close();
  $('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))$('#modal').close()});
  document.addEventListener('click',handleClick);
  document.addEventListener('keydown',handleActionKeys);
  document.addEventListener('keydown',e=>{if($('#modal').open||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();go(index+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(index-1)}});
  window.addEventListener('hashchange',()=>go(location.hash.slice(1),false));
  go(location.hash.slice(1)||0,false);
}

function go(value,updateHash=true){
  const found=typeof value==='number'?value:chapters.findIndex(c=>c.id===value);
  index=Math.max(0,Math.min(chapters.length-1,found<0?0:found));
  if(updateHash)history.replaceState(null,'',location.href.split('#')[0]+'#'+chapters[index].id);
  const c=chapters[index];
  $('#main').innerHTML=`<article class="scene" data-scene="${c.id}"><div class="eyebrow">${String(index+1).padStart(2,'0')} / ${esc(c.name)}</div><h1>${esc(c.title)}</h1><p class="lead">${esc(c.lead)}</p>${c.body()}</article>`;
  document.querySelectorAll('.chapter').forEach((el,i)=>el.classList.toggle('active',i===index));
  $('#position').textContent=`${index+1} / ${chapters.length}`;
  $('#previous').disabled=index===0;$('#next').disabled=index===chapters.length-1;
  window.scrollTo(0,0);
  if(c.id==='operations')renderOperation();
  if(c.id==='actions')bindTrace();
  window.S3Visuals.bind($('#main'));
  document.title=`${c.name} · Case 27 S3`;
  window.setTimeout(qaState,100);
}

function handleClick(e){
  const chapter=e.target.closest('[data-chapter]');if(chapter){go(Number(chapter.dataset.chapter));return}
  const jump=e.target.closest('[data-jump]');if(jump){if(jump.dataset.jump==='actions'){traceRange=null;tracePage=0}go(jump.dataset.jump);return}
  const rule=e.target.closest('[data-rule]');if(rule){showRule(rule.dataset.rule);return}
  const source=e.target.closest('[data-source]');if(source){showSource(source.dataset.source);return}
  const zoom=e.target.closest('[data-image]');if(zoom){openModal(`<h2>Saved Studio picture</h2><img src="assets/${esc(zoom.dataset.image)}" alt="Original unaltered Studio capture"><p class="note">Original capture. Labels belong to the presentation, not the native image.</p>`);return}
  const op=e.target.closest('[data-operation]');if(op){operationIndex=Number(op.dataset.operation);renderOperation();return}
  const tr=e.target.closest('[data-action]');if(tr){showAction(Number(tr.dataset.action));return}
  const range=e.target.closest('[data-lines]');if(range){traceRange=range.dataset.lines.split(',').map(Number);tracePage=0;go('actions');return}
}

function svg(content,box='0 0 900 500',label='Editable explanatory diagram'){
  return `<div class="diagram"><svg viewBox="${box}" role="img" aria-label="${esc(label)}">${content}</svg></div>`;
}

function figure(file,title,marks=[],box='0 105 640 480'){
  return `<figure class="figure"><div class="figure-title">${esc(title)}</div><svg data-image="${esc(file)}" viewBox="${box}" role="img" aria-label="${esc(title)}"><image href="assets/${esc(file)}" x="0" y="0" width="640" height="678"/>${marks.map(annotation).join('')}</svg><figcaption>Saved Studio picture · click to enlarge</figcaption></figure>`;
}

function annotation(m){
  const width=Math.max(75,m.text.length*10.4+20),color=m.color||colors.bulk;
  const x=m.align==='right'?m.x-width:m.x;
  return `<g class="annotation"><path d="M${m.x},${m.y}L${m.tx},${m.ty}" fill="none" stroke="${color}" stroke-width="2"/><circle cx="${m.tx}" cy="${m.ty}" r="5" fill="${color}"/><rect x="${x}" y="${m.y-24}" width="${width}" height="33" rx="3" stroke="${color}"/><text x="${x+10}" y="${m.y}" fill="${color}" font-size="19">${esc(m.text)}</text></g>`;
}

function evidence(keys,lines,note=''){
  return `<div class="evidence"><span>Why this step:</span>${keys.map(k=>`<button data-rule="${k}">${esc(rules[k].title.split(' — ')[0])}</button>`).join('<span class="separator">/</span>')}${lines?`<span class="separator">|</span><button data-lines="${lines}">See these steps ↗</button>`:''}${note?`<span>${esc(note)}</span>`:''}</div>`;
}

function cover(){return `<div class="layout two comparison-images">${figure('09-final-top-v01-cad.png','Target geometry',[], '20 170 600 400')}${figure('20-final-top-v01-stock.png','Delivered cumulative stock',[], '20 170 600 400')}</div><div class="facts"><div class="fact"><b>42m 03s</b><span>agent session, including waits</span></div><div class="fact"><b>393</b><span>MCP calls</span></div><div class="fact"><b>12</b><span>saved operations</span></div><div class="fact"><b>134.83 m</b><span>displayed path length</span></div><div class="fact"><b>4</b><span>cutters · 3 changes</span></div></div><p class="note">Recorded plan and actions from the retained S3 run. The explanations summarize its documented decisions; they are not a private thinking transcript.</p>`}

function brief(){return `<div class="layout wide-left"><div>${figure('01-source-cad.png','Supplied part',[
  {x:30,y:170,tx:211,ty:294,text:'Keep the original shape'},
  {x:270,y:570,tx:326,ty:484,text:'Keep 2 mm backing'},
], '0 125 640 480')}</div><div><h2>The job</h2><ul class="brief-list"><li>Acrylic, 80 × 60 × 30 mm<small>Configured stock, not an added part feature</small></li><li>Top-side shaping only<small>Open gaps count as required machining</small></li><li>Keep the full 2 mm backing<small>Perimeter release deferred</small></li><li>Proposed local tools allowed<small>Dimensions and procurement stated</small></li></ul><button class="text-button" data-source="task">Read the exact user brief</button><br><button class="text-button" data-source="prompt">Read the launcher prompt</button><br><button class="text-button" data-source="system">Read the system instructions</button></div></div><div class="flow"><div><b>Inputs</b><small>input.step + stock.step + brief</small></div><span>→</span><div><b>Agent's work</b><small>Discover, plan, program, simulate</small></div><span>→</span><div><b>Expected handoff</b><small>result.mks + coverage + matched stock evidence</small></div></div>${evidence(['scope'],'1,15')}`}

function skill(){
  const pairs=[['Find the largest removal','Open floor around seven islands; 6 mm flat end.'],['Compare bulk with local preparation','Reject fine layers over the entire blank.'],['Prepare only the finish regions','Separate coarse ball preparation from fine roof finishing.'],['Inspect local boundaries','Repair the two passage entries; reduce ball size at the high flat.'],['Judge the cumulative result','Complete stock simulation, backing check and CAD comparison.']];
  return `<div class="skill-steps">${pairs.map((x,i)=>`<div class="skill-step"><span class="number">${i+1}</span><div><b>${x[0]}</b><p>S3 rule ${i+1}</p></div><div class="concrete"><p>${x[1]}</p></div></div>`).join('')}</div><div class="layout two" style="margin-top:20px"><p class="note">The shared CAM skill adds document backup, alignment, tool reach, native output checks and final inspection.</p><div><button class="text-button" data-source="s3">Read the exact S3 skill used in this run</button><br><a class="text-button" href="sources/CAM.md">Open the frozen shared CAM skill</a></div></div>${evidence(['bulk','local','entry','quality'],'1,11')}`;
}

function geometry(){return `<div class="layout wide-left">${figure('03-top-v01-cad.png','The groups the agent identified',[
  {x:20,y:170,tx:200,ty:284,text:'Two tall blocks'},
  {x:380,y:220,tx:351,ty:325,text:'Two roof forms'},
  {x:420,y:525,tx:405,ty:415,text:'Three stepped flats'},
  {x:20,y:490,tx:226,ty:422,text:'Open floor'},
], '0 130 640 430')}<div><div class="comparison-number">43 → 10</div><p>Inferred surface records → planned feature families</p><div class="rule"><span class="tag">Geometry query</span><code>get_model_transform</code><small>Bounds, pose and native coordinate frame</small></div><div class="rule"><span class="tag">Feature query</span><code>list_features</code><small>41 planes + 2 cylindrical surface records</small></div><div class="rule"><span class="tag">Approach decision</span>No bore-axis families<small>One top setup was selected for the requested scope.</small></div><p class="note">The rounded roof produces cylindrical surface records. That does not make it a drillable hole.</p></div></div>${evidence(['inventory'],'16,65','The agent assigned its own F01–F10 inventory.')}`}

function alignment(){
  const draw=(x,after)=>`<g transform="translate(${x},0)"><text x="165" y="32" font-size="23" text-anchor="middle" font-weight="650">${after?'After translation':'Auto-centred import'}</text><rect x="35" y="80" width="270" height="300" fill="#eef3f6" stroke="#9caeb9" stroke-dasharray="6 5"/><rect x="70" y="${after?160:120}" width="200" height="220" fill="#b7ccd8" stroke="#126ca0" stroke-width="2"/><rect x="35" y="360" width="270" height="20" fill="${after?'#c9e6d9':'#dce4e9'}" stroke="#267154"/><line x1="15" y1="380" x2="320" y2="380" stroke="#172e3c"/><text x="165" y="413" font-size="18" text-anchor="middle">Blank bottom: native Z −15</text><text x="165" y="${after?349:320}" text-anchor="middle" font-size="18">${after?'Base top: Z −13':'Model bottom: Z −11'}</text><text x="165" y="454" text-anchor="middle" font-size="20" fill="${after?'#267154':'#b64037'}">${after?'2 mm base in the intended place':'Target sits 4 mm too high'}</text></g>`;
  return `<div class="layout wide-left">${svg(draw(10,false)+draw(430,true)+`<path d="M350 220H425" stroke="#126ca0" stroke-width="3" marker-end="url(#arrow)"/><text x="387" y="193" text-anchor="middle" font-size="20" fill="#126ca0">−4 mm</text>`,'0 0 800 480','Before and after the recorded four millimetre Z translation')}<div><h2>What it checked</h2><p>Both imports already carried +90° about Z.</p><p>The model and stock were centred independently in Z.</p><div class="api-example"><code>move_model</code><code>delta_mm: [≈0, 0, −4]</code></div><p class="note" style="margin-top:14px">No scaling. The finished floor is native Z −13, which is 28 mm below the stock top.</p></div></div>${evidence(['alignment'],'20,54','Explanatory cross-section; heights use the recorded native frame.')}`;
}

function footprint(){
  const mapX=x=>95+(x+40)*8,mapY=y=>70+(30-y)*8;
  const names=['Tall block','Tall block','Sloped roof','Rounded roof','High flat','Low flat','Low flat'];
  let content=`<rect x="95" y="70" width="640" height="480" fill="#e4f2fa" stroke="#126ca0" stroke-width="2"/><text x="415" y="38" text-anchor="middle" font-size="23">80 mm blank</text><text x="415" y="590" text-anchor="middle" font-size="19" fill="#126ca0">Blue: open stock for bulk clearing</text>`;
  D.features.forEach((f,i)=>{const a=f.bounds.min,b=f.bounds.max,x=mapX(a[0]),y=mapY(b[1]),w=(b[0]-a[0])*8,h=(b[1]-a[1])*8;const fill=i===2||i===3?'#ffe3b9':'#fff';const compact=h<45;content+=`<g class="step-footprint"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${i===2||i===3?'#b76a0e':'#647e8e'}" stroke-width="2"/><text x="${x+w/2}" y="${y+h/2+(compact?5:-3)}" font-size="15" text-anchor="middle" font-weight="650">F0${i+1}</text><text x="${compact?x+w+12:x+w/2}" y="${y+h/2+(compact?5:17)}" font-size="12" text-anchor="${compact?'start':'middle'}">${names[i]}</text></g>`});
  return svg(content,'45 0 740 625','Top footprints derived from recorded face-group bounds');
}

function regions(){return `<div class="layout wide-left">${footprint()}<div><h2>Three kinds of work</h2><div class="rule"><span class="tag">Bulk</span>6 mm flat end<small>1 mm layers · 3 mm stepover<br>Clear the floor and cap levels.</small></div><div class="rule" style="border-color:#8c669e"><span class="tag" style="color:#8c669e">Passages</span>1.5 mm and 0.8 mm flats<small>Local pockets for 5, 4, 3, 2 and 1 mm gaps.</small></div><div class="rule" style="border-color:#b76a0e"><span class="tag" style="color:#b76a0e">Roofs</span>Preparation + surface finish<small>Fine spacing stays on the two roof forms.</small></div><p class="note">The diagram shows feature footprints, not cutter-centre boundaries. The three local cutters in the final plan are proposed long-reach tools.</p></div></div><div class="layout two" style="margin-top:12px"><p class="note"><b>The agent's estimate:</b> ≈4,000 mm² ÷ 3 mm spacing × 28 layers ≈37 m before links. Measured floor clearing: 38.99 m.</p><p class="note"><b>Why not fine layers everywhere?</b> A 0.25 mm layer would require 112 depth passes instead of 28. This is a screening estimate, not a second calculated program.</p></div>${evidence(['bulk','local','tools'],'54,149')}`}

function mcp(){return `<div class="flow"><div><b>Agent</b><small>Select regions, tools and parameters</small></div><span>→</span><div><b>Native MCP bridge</b><small>Apply the requested Studio operation</small></div><span>→</span><div><b>Studio</b><small>Calculate paths and simulate stock</small></div><span>→</span><div><b>Returned evidence</b><small>Inspect output, errors and material</small></div></div><div class="layout two"><div><h2>A real bulk-pocket request</h2><div class="api-example"><code>create_toolpath</code><code>kind: pocket</code><code>name: Bulk open floor to 2mm backing</code><code>cutter: 6 mm flat · acrylic profile</code><code>startDepth: 0 · endDepth: 28</code><code>stepDown: 1 · stepOverMM: 3</code></div><p class="note" style="margin-top:12px">The full request also binds the outer loop and seven protected island loops. IDs are resolved in the current document.</p></div><div><h2>Different calls answer different questions</h2><div class="row-line"><code>extract_planar_boundaries</code><p class="note">Read a STEP section and produce floor outlines.</p></div><div class="row-line"><code>create_toolpath → generate_toolpath</code><p class="note">Author the operation, then calculate its motion.</p></div><div class="row-line"><code>simulation_export_stock</code><p class="note">Save the actual completed native material.</p></div><div class="row-line"><code>compare_stock_to_model</code><p class="note">Compare that material with the original STEP.</p></div></div></div>${evidence(['output'],'62,149','393 is the call count, not the number of cutting operations.')}`}

function reference(){return `<div class="layout wide-left">${svg(`<text x="190" y="35" text-anchor="middle" font-size="23" font-weight="650">First project</text><text x="650" y="35" text-anchor="middle" font-size="23" font-weight="650">Rebuilt project</text><rect x="60" y="85" width="260" height="205" fill="#e7edf1" stroke="#9aadb8" stroke-width="2" stroke-dasharray="7 6"/><path d="M115 245V150H165V245H190V190L230 165L270 190V245Z" fill="#a8bdca" stroke="#126ca0" stroke-width="2"/><text x="190" y="325" text-anchor="middle" font-size="19">Target + imported stock solid</text><text x="190" y="357" text-anchor="middle" fill="#b64037" font-size="20">Hidden did not mean excluded</text><path d="M365 195H470" stroke="#126ca0" stroke-width="3" marker-end="url(#arrow)"/><text x="420" y="155" text-anchor="middle" font-size="17">preserve</text><text x="420" y="176" text-anchor="middle" font-size="17">then rebuild</text><rect x="520" y="85" width="260" height="205" fill="none" stroke="#9aadb8" stroke-dasharray="7 6"/><path d="M575 245V150H625V245H650V190L690 165L730 190V245Z" fill="#a8bdca" stroke="#126ca0" stroke-width="2"/><text x="650" y="325" text-anchor="middle" font-size="19">Target only + configured blank</text><text x="650" y="357" text-anchor="middle" fill="#267154" font-size="20">Roof motion reaches the part</text>`,'0 0 850 390','Recorded project rebuild removing the imported stock reference')}<div><h2>Observed failures</h2><p class="red">Roof relief: empty output.</p><p class="red">Roof surface path: held at stock-top Z.</p><p>Same target transform and stock settings in the new project.</p><div class="rule"><span class="tag">Separate issue</span>Intersecting pocket rectangles were rejected.<small>The agent split the passages into separate operations and reused the same project tool.</small></div></div></div>${evidence(['output','restore'],'175,267','Diagram summarizes plan.repair_history[0–1]; it is not a native stock capture.')}`}

function travel(){
  const max=80,bar=(y,n,color,label)=>`<rect x="210" y="${y}" width="${n/max*600}" height="46" fill="${color}"/><text x="${218+n/max*600}" y="${y+30}" font-size="20">${fmt(n)} m</text><text x="195" y="${y+29}" font-size="19" text-anchor="end">${label}</text>`;
  const chart=svg(`<text x="210" y="35" font-size="21" font-weight="650">Roof-operation travel</text>${bar(70,78.403,colors.bad,'Layered fine pass')}${bar(150,23.857,colors.prep,'Coarse preparation')}${bar(215,3.374,colors.finish,'Fine finish')}<text x="210" y="330" font-size="30" font-weight="650">185.22 m → 134.05 m</text><text x="210" y="368" font-size="19" fill="#526773">First complete program → revised program</text>`,'0 0 900 410','Measured roof travel before and after splitting preparation from finishing');
  return `<div class="layout wide-left">${chart}<div><h2>The decision</h2><p>Stop repeating fine spacing through every roof layer.</p><p>Prepare with coarser spacing, then finish the roof surface once.</p><div class="rule"><span class="tag">S3 in action</span>Measure the dominant operation before optimizing.</div><p class="note">Those early paths were not yet verified equivalent in quality. Later clearance and entry repairs bring the delivered total to <b>134.83 m</b>.</p></div></div>${evidence(['bulk','local','quality'],'302,389','Sources: motion-baseline.json and motion-report.json.')}`;
}

function operations(){return `<div class="operation-layout"><div class="operation-list">${D.operations.map((o,i)=>`<button class="op" data-operation="${i}"><span class="op-fill" style="width:${o.length_m/38.992*100}%"></span><span class="op-num">${o.index}</span><span>${esc(shortOperation(o.name))}</span><span class="length">${fmt(o.length_m)} m</span></button>`).join('')}</div><div class="op-detail" id="op-detail"></div></div><div class="stage-bands">${[['Bulk',47.292913,colors.bulk],['Local flats',60.126178,colors.local],['Ball prep',24.570911,colors.prep],['Finish',2.838904,colors.finish]].map(([label,n,c])=>`<div title="${label}: ${fmt(n,3)} m" style="width:${n/134.828906*100}%;background:${c}">${n>5?label:''}</div>`).join('')}</div><div class="bar-legend"><span><i class="swatch" style="background:${colors.bulk}"></i>Bulk 47.29 m</span><span><i class="swatch" style="background:${colors.local}"></i>Local flats 60.13 m</span><span><i class="swatch" style="background:${colors.prep}"></i>Ball preparation 24.57 m</span><span><i class="swatch" style="background:${colors.finish}"></i>Fine finish 2.84 m</span></div>${evidence(['local','quality'],'685,741','31 creation calls included rebuilt, rejected and diagnostic operations. Only these 12 are in the delivered project.')}`}

function shortOperation(name){return name.replace(/^\d+\s*/,'').replace('Local ','').replace('to 2mm backing','to backing')}

function renderOperation(){
  const o=D.operations[operationIndex],t=o.tool;
  const purpose=operationIndex===0?'Clear open stock around the seven raised features. The island loops protect their footprints.':operationIndex<4?'Clear the stock above a flat feature level with the 6 mm bulk cutter.':operationIndex===4?'Bound roughing to the two roof regions and leave preparation material.':operationIndex<10?'Reach a restricted passage with a smaller flat cutter. Full-depth stock is removed in conservative layers.':operationIndex===10?'Prepare the roof residual with the same 2 mm ball used for the fine pass.':'Finish only the selected sloped and rounded roof faces at 0.2 mm spacing.';
  $('#op-detail').innerHTML=`<span class="compare-label">Operation ${o.index} of 12</span><h2>${esc(shortOperation(o.name))}</h2><p>${purpose}</p><dl><div><dt>Cutter</dt><dd>Ø${fmt(t.diameter,1)} mm ${operationIndex>=10?'ball':'flat'}</dd></div><div><dt>Travel</dt><dd>${fmt(o.length_m,3)} m</dd></div><div><dt>Depth from stock top</dt><dd>${fmt(o.depth.startDepth)} → ${fmt(o.depth.endDepth)} mm</dd></div><div><dt>Layer / stepdown</dt><dd>${fmt(t.stepDown,2)} mm</dd></div><div><dt>Stepover</dt><dd>${fmt(t.stepOverMM,2)} mm</dd></div><div><dt>Tool status</dt><dd>${t.planned?'Proposed':'Catalog'}</dd></div></dl><p class="note">${operationIndex===11?'The path is a surface-following finish; the stepdown field does not mean repeating a fine raster through the full stock.':t.planned?'The proposed cutter has 30 mm flute reach. Physical shaft, holder and rigidity suitability remain assumptions.':'The catalog cutter has 32 mm nominal flute length; physical stickout/holder clearance was not certified.'}</p>`;
  document.querySelectorAll('.op').forEach((e,i)=>e.classList.toggle('selected',i===operationIndex));
}

function simulation(){return `<div class="layout two comparison-images">${figure('04-top-v01-stock.png','Before display repair',[], '0 70 640 550')}${figure('05-top-v01-stock-repaired.png','After display repair',[], '0 70 640 550')}</div><div class="flow"><div><b>Wait for completion</b><small>Native endpoint, not just a successful calculation</small></div><span>→</span><div><b>Repair display binding</b><small>No new cuts and no path regeneration</small></div><span>→</span><div><b>Inspect and export stock</b><small>Material is now visible for the comparison</small></div></div>${evidence(['display','critic'],'390,418')}`}

function entry(){return `<div class="layout two comparison-images">${figure('06-top-v02-narrow-stock.png','Before: rounded stock cusps at the entries',[
  {x:225,y:190,tx:190,ty:298,text:'1 mm entry cusp',color:colors.bad},
  {x:250,y:550,tx:192,ty:479,text:'2 mm entry cusp',color:colors.bad},
], '70 150 460 430')}${figure('15-delivered-top-v02-stock.png','After: pockets extend into the cross-channel',[
  {x:225,y:190,tx:190,ty:298,text:'Entry cleared',color:colors.finish},
  {x:250,y:550,tx:192,ty:479,text:'Entry cleared',color:colors.finish},
], '70 150 460 430')}</div><div class="layout two" style="margin-top:16px"><p><b>Boundary change:</b> minimum X extended from 13 to 12 mm.</p><p><b>What stayed:</b> cutter geometry, cutting depths and the other operations.</p></div>${evidence(['entry','quality'],'419,467','Only those two pockets were recreated and recalculated; then the full sequence was simulated.')}`}

function clearance(){
  const half=(y,label,extent,bad)=>`<g transform="translate(0,${y})"><text x="20" y="23" font-size="22" font-weight="650">${label}</text><rect x="30" y="80" width="250" height="95" fill="#bacbd6" stroke="#647e8e"/><path d="M30 80L135 40L280 80" fill="#d5e0e6" stroke="#647e8e"/><rect x="490" y="50" width="160" height="125" fill="#bacbd6" stroke="#647e8e"/><text x="570" y="118" text-anchor="middle" font-size="19">High flat</text><line x1="280" y1="205" x2="490" y2="205" stroke="#172e3c" marker-start="url(#arrow)" marker-end="url(#arrow)"/><text x="385" y="234" text-anchor="middle" font-size="18">3 mm gap</text><path d="M280 85H${280+extent}" stroke="${bad?colors.bad:colors.finish}" stroke-width="16" opacity=".55"/><text x="${bad?405:385}" y="38" font-size="18" fill="${bad?colors.bad:colors.finish}">${bad?'Overlap reported':'Envelope fits'}</text></g>`;
  return `<div class="layout wide-left">${svg(half(0,'4 mm ball · rejected',280,true)+half(290,'2 mm ball · delivered',140,false),'0 0 720 550','Schematic of the recorded roof roll-off crossing into the adjacent flat')}<div><h2>The trigger</h2><p>Deviation samples fell on the adjacent high flat, not just the roof texture.</p><div class="rule"><span class="tag">Action</span>Stop the fine-grid diagnostic.<small>Correct the cutter envelope first.</small></div><div class="rule"><span class="tag">Replacement</span>2 mm long-reach ball<small>Both preparation and finish passes were regenerated.</small></div><p class="note">The schematic shows the recorded roll-off extent, not a measured physical tool/holder clearance model.</p></div></div>${evidence(['entry','tools','quality'],'644,741','Source: repair_history[3] and the emitted correction message.')}`;
}

function sampling(){return `<div class="layout two comparison-images">${figure('18-diagnostic-01-stock.png','0.10 mm grid · same 2 mm ball program',[], '20 50 600 570')}${figure('19-diagnostic-005-stock.png','0.05 mm grid · same camera and program',[], '20 50 600 570')}</div><div class="layout three" style="margin-top:20px"><div><h2>Why a small blank?</h2><p class="note">The full-size 0.05 mm run spent too long clearing bulk stock. The separate 20 × 30 × 8 mm diagnostic isolates the roofs.</p></div><div><h2>What it established</h2><p class="note">The bead-like pattern changes strongly with grid pitch while the roof outlines remain consistent.</p></div><div><h2>What it did not establish</h2><p class="note">It does not replace full-job stock evidence or certify physical surface finish and dimensions. The outside rim is diagnostic stock, not an added feature in result.mks.</p></div></div>${evidence(['diagnostic'],'645,861','The full proposal was preserved before creating the separate diagnostic project.')}`}

function accuracy(){
  const a=D.agent_comparison,b=D.stock_comparison;
  return `<div class="layout two"><div><span class="compare-label">Agent's comparison · retained surrounding backing excluded</span><div class="comparison-number">${fmt(a.iou*100,2)}% IoU</div><div class="metric-pair"><div><b>${fmt(a.excess_mm3,1)} mm³</b><small>sampled excess</small></div><div><b>${fmt(a.overcut_mm3,1)} mm³</b><small>sampled overcut</small></div></div><div class="rule"><span class="tag">Scope</span>Score the shaping.<small>Do not penalize the authorized surrounding backing.</small></div></div><div><span class="compare-label">Benchmark comparison · CAD bounds + 1 mm</span><div class="comparison-number">${fmt(b.stock_iou_pct,2)}% IoU</div><div class="metric-pair"><div><b>${fmt(b.stock_excess_mm3,1)} mm³</b><small>sampled excess</small></div><div><b>${fmt(b.stock_overcut_mm3,1)} mm³</b><small>sampled overcut</small></div></div><div class="rule"><span class="tag">Scope</span>Apply one campaign scoring region.<small>Retained material inside the margin contributes to excess.</small></div></div></div><div class="layout two" style="margin-top:15px"><div>${svg(`<rect x="50" y="55" width="540" height="120" fill="#e7edf1" stroke="#647e8e"/><rect x="110" y="15" width="110" height="140" fill="#b8cbd7" stroke="#126ca0"/><rect x="320" y="90" width="120" height="65" fill="#b8cbd7" stroke="#126ca0"/><rect x="50" y="155" width="540" height="20" fill="#b9dfcd" stroke="#267154"/><text x="325" y="220" text-anchor="middle" font-size="22" fill="#267154">480,000 columns checked · 0 missing the backing</text>`,'0 0 650 250','Read-only interval check of all native stock columns')}<p class="diagram-caption">Backing interval: native 0 to 2 mm in every sampled column.</p></div><div><h2>The input was voxelized</h2><p>Original STEP → sampled target.<br>Completed native stock → sampled material.</p><p class="note">The simulation was not converted to STEP. The stock-difference comparison is numerical evidence, alongside the matched views.</p><a class="text-button" href="${esc(D.raw_links.overlay)}">Open the interactive benchmark error overlay ↗</a></div></div>${evidence(['critic','quality'],'562,644','The two IoUs use different exclusions; they are not two different machining results.')}`;
}

function handoff(){return `<div class="layout wide-left">${figure('14-delivered-top-v01-stock.png','The full-size delivered stock',[
  {x:30,y:165,tx:245,ty:350,text:'Some passages are occluded',color:colors.prep},
  {x:250,y:570,tx:360,ty:470,text:'Backing retained',color:colors.finish},
], '0 120 640 470')}<div><div class="outcome"><span class="compare-label">Agent's final verdict</span><span class="status green">Practical review passed</span><p>Restored the saved project, verified all 12 operations, and completed the full stock simulation again.</p></div><div class="outcome" style="margin-top:25px;border-color:#b76a0e"><span class="compare-label">Independent review</span><span class="status warning">Insufficient evidence</span><p>The visible shape is preserved. The reviewer could not verify every narrow passage floor and end from the supplied views.</p></div><p class="note" style="margin-top:18px">The restored final stock payload was byte-identical to the reviewed stock. That proves restoration consistency; it does not resolve an occluded view.</p></div></div>${evidence(['restore','critic'],'862,948','Independent review happened after the solver session; its verdict is kept separate.')}`}

function effort(){
  const known=D.measured_native_seconds,other=D.run.agent_seconds-known;
  const bars=[['Simulation status / waits',D.tool_seconds.simulation_status,colors.bulk],['Stock comparisons',D.tool_seconds.compare_stock_to_model,colors.local],['Toolpath calculation',D.tool_seconds.generate_toolpath,colors.prep],['Other measured calls',known-D.tool_seconds.simulation_status-D.tool_seconds.compare_stock_to_model-D.tool_seconds.generate_toolpath,'#77929f'],['Outside measured calls',other,'#c7d4db']];
  return `<div class="layout wide-left">${svg(bars.map(([label,n,c],i)=>`<text x="12" y="${36+i*82}" font-size="19">${label}</text><rect x="12" y="${48+i*82}" width="${n/other*630}" height="22" fill="${c}"/><text x="${25+n/other*630}" y="${66+i*82}" font-size="18">${fmt(n/60)} min</text>`).join(''),'0 0 820 430','Measured API time and unallocated remainder of the agent session')}<div><h2>Visible work</h2><div class="facts"><div class="fact"><b>31</b><span>create-operation calls</span></div><div class="fact"><b>30</b><span>calculate calls</span></div><div class="fact"><b>7</b><span>simulation starts</span></div><div class="fact"><b>22</b><span>viewport captures</span></div></div><p>There were also 23 shell commands, 46 file-change records and 22 emitted agent messages.</p><p class="note">The ${fmt(other/60)} minute remainder includes reading, scripts, writing and runtime overhead. The logs do not split those into reliable per-activity durations.</p><button class="text-button" data-jump="actions">Inspect every recorded action →</button></div></div>${evidence(['bulk','quality'],'1,949','Measured calls can themselves include waiting. This is agent work time, not machine cutting time.')}`;
}

function trace(){return `<div class="trace-range" id="trace-range"></div><div class="trace-controls"><input id="trace-search" type="search" placeholder="Search a cut, shape, tool or instruction" aria-label="Search action history"><select id="trace-kind" aria-label="Filter action type"><option value="all">All steps</option><option value="mcp_tool_call">Software tools</option><option value="agent_message">Agent messages</option><option value="command_execution">Local checks / reading</option><option value="file_change">Document updates</option><option value="failed">Unsuccessful tries</option></select><label><input id="trace-utility" type="checkbox"> Hide camera / screen changes</label></div><div class="trace-summary"><span id="trace-count"></span><span>Click a step · J next / K previous action</span></div><table class="trace"><thead><tr><th>Time</th><th>Recorded action</th><th>What the agent was doing</th><th>Duration</th></tr></thead><tbody id="trace-rows"></tbody></table><div class="pager"><button id="trace-prev">←</button><span id="trace-page"></span><button id="trace-next">→</button></div><p class="audit-note">Tool timings were recorded. Message and edit timings are placed after the preceding tool call. All 484 actions remain available; clicking a row shows a visual explanation first. Scroll for context, exact tool names, inputs and outputs. Use J / K to move through the filtered actions.</p>`}

function bindTrace(){
  $('#trace-search').oninput=()=>{tracePage=0;renderTrace()};$('#trace-kind').onchange=()=>{tracePage=0;renderTrace()};$('#trace-utility').onchange=()=>{tracePage=0;renderTrace()};
  $('#trace-prev').onclick=()=>{tracePage--;renderTrace()};$('#trace-next').onclick=()=>{tracePage++;renderTrace()};renderTrace();
}

function renderTrace(){
  const search=$('#trace-search').value.toLowerCase().trim(),kind=$('#trace-kind').value,hide=$('#trace-utility').checked;
  const exactTool=Object.hasOwn(D.tool_counts,search);
  const utility=new Set(['set_layer_visibility','restore_camera_state','set_camera_view','get_camera_state','orbit_camera','simulation_set_display']);
  const selected=D.actions.map((a,i)=>({...a,position:i})).filter(a=>(!traceRange||a.line>=traceRange[0]&&a.line<=traceRange[1])&&(kind==='all'||kind==='failed'&&a.failed||a.kind===kind)&&(!hide||!utility.has(a.tool))&&(!search||(exactTool?a.tool===search:(JSON.stringify(a)+' '+window.S3Visuals.friendlyLabel(a)+' '+window.S3Visuals.friendlyTitle(a)).toLowerCase().includes(search))));
  actionSelection=selected.map(a=>a.position);
  const pages=Math.max(1,Math.ceil(selected.length/12));tracePage=Math.max(0,Math.min(tracePage,pages-1));
  $('#trace-rows').innerHTML=selected.slice(tracePage*12,tracePage*12+12).map(a=>{const title=window.S3Visuals.friendlyTitle(a);return `<tr data-action="${a.position}" class="${a.failed?'failed':''}"><td>${a.time_basis.startsWith('after')?'after ':''}${clock(a.time_seconds)}</td><td>${esc(window.S3Visuals.friendlyLabel(a))}</td><td>${esc(title.length>200?title.slice(0,200)+'…':title)}</td><td>${a.elapsed_seconds==null?'—':fmt(a.elapsed_seconds)+' s'}</td></tr>`}).join('');
  $('#trace-count').textContent=`${selected.length} of ${D.actions.length} actions · click a row for evidence`;
  $('#trace-page').textContent=`Page ${tracePage+1} / ${pages}`;$('#trace-prev').disabled=tracePage===0;$('#trace-next').disabled=tracePage===pages-1;
  $('#trace-range').innerHTML=traceRange?`Showing this chapter's transcript lines ${traceRange[0]}–${traceRange[1]}. <button class="text-button" id="clear-range">Show the entire run</button>`:'';
  if($('#clear-range'))$('#clear-range').onclick=()=>{traceRange=null;tracePage=0;renderTrace()};
}

let actionPosition=null;
let actionSelection=[];
let actionNavigationChoices=[];

function showAction(position){
  const a=D.actions[position];
  actionPosition=position;
  const choices=actionSelection.includes(position)?actionSelection:D.actions.map((_,i)=>i),at=choices.indexOf(position);
  actionNavigationChoices=choices;
  openModal(`<nav class="action-navigation" aria-label="Recorded action navigation"><button id="action-back" ${at===0?'disabled':''}>K · Previous action</button><span>Action ${position+1} / ${D.actions.length} · J next / K previous · Esc close</span><button id="action-forward" ${at===choices.length-1?'disabled':''}>Next action · J</button></nav>`+window.S3Visuals.renderAction(a));
  $('#action-back').onclick=()=>showAction(choices[at-1]);$('#action-forward').onclick=()=>showAction(choices[at+1]);
}

function handleActionKeys(e){
  if(e.ctrlKey||e.altKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)||$('#image-modal').open)return;
  const key=e.key.toLowerCase();if(!['j','k'].includes(key))return;
  if(!$('#modal').open&&chapters[index].id!=='actions')return;
  const choices=$('#modal').open?actionNavigationChoices:(actionSelection.length?actionSelection:D.actions.map((_,i)=>i));
  const current=choices.indexOf(actionPosition),next=current<0?(key==='j'?0:choices.length-1):Math.max(0,Math.min(choices.length-1,current+(key==='j'?1:-1)));
  if(choices.length){e.preventDefault();showAction(choices[next])}
}

function showRule(key){openModal(window.S3Visuals.ruleVisual(key,rules[key]))}
function showSource(key){const titles={task:'Exact user brief',prompt:'Exact launcher prompt',system:'Exact system instructions',s3:'Exact S3 skill used by this run'};openModal(`<h2>${titles[key]}</h2><pre class="prose">${esc(D.sources[key])}</pre><p class="note">Frozen input from this run. Later skill edits are not substituted here.</p>`)}
function openModal(html){$('#modal-content').innerHTML=html;if(!$('#modal').open)$('#modal').showModal();$('#modal').scrollTop=0;window.S3Visuals.bind($('#modal-content'));window.S3Details.bind($('#modal-content'))}

function printOverview(){
  const prior=index;$('#main').innerHTML=chapters.filter(c=>c.id!=='actions').map(c=>`<article class="scene"><h1>${esc(c.title)}</h1><p class="lead">${esc(c.lead)}</p>${c.body()}</article>`).join('');
  renderOperation();window.setTimeout(()=>{window.print();go(prior,false)},300);
}

function qaState(){
  const scene=$('.scene');
  const external=[...document.querySelectorAll('script[src],link[href],image[href]')].filter(e=>/^https?:/.test(e.getAttribute('src')||e.getAttribute('href')||''));
  document.body.dataset.qa=JSON.stringify({scene:chapters[index].id,actions:D.actions.length,operations:D.operations.length,externalAssets:external.length,overflow:document.documentElement.scrollWidth>innerWidth+2,title:scene.querySelector('h1').textContent});
}

main();
