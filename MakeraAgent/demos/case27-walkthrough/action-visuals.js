/* Explanatory diagrams from recorded inputs and results. No Studio connection. */
window.S3Visuals=(()=>{
  'use strict';
  const data=window.S3_DATA;
  const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const n=(v,d=1)=>Number(v).toLocaleString('en-US',{maximumFractionDigits:d});
  const C={blue:'#126ca0',pale:'#e6f3fa',orange:'#c37619',red:'#b64037',green:'#267154',ink:'#172e3c',gray:'#728997'};
  const labels={get_studio_state:'Check what is open',new_project:'Start a clean project',import_file:'Open a drawing or model',get_model_transform:'Measure the part and its position',list_features:'Find flat and curved surfaces',set_camera_view:'Change the viewing angle',capture_viewport:'Take a picture',set_model_visibility:'Show or hide a model',move_model:'Move the part',get_tool_details:'Inspect one cutting bit',list_tools:'Look for suitable cutting bits',extract_planar_boundaries:'Trace a floor outline',create_machining_boundary:'Draw the edge of a cutting area',set_layer_visibility:'Show or hide construction lines',list_objects:'Locate the drawn outlines',create_toolpath:'Plan one cut',generate_toolpath:'Calculate the cutter route',update_toolpath:'Change a cutting plan',delete_toolpaths:'Remove rejected cutting plans',reorder_toolpaths:'Choose the cutting order',save_project:'Save the project',assign_tool_numbers:'Label the cutting bits',validate_cam_plan:'Check the cutting plan',get_toolpath_geometry:'Measure the routes',isolate_toolpaths:'Choose which routes to display',get_camera_state:'Remember the viewing angle',restore_camera_state:'Return to a saved viewing angle',simulation_start:'Set up a cutting preview',simulation_play:'Run the cutting preview',simulation_status:'Check preview progress',simulation_set_display:'Change how the preview is drawn',simulation_repair_display:'Make the simulated material visible',simulation_export_stock:'Save the simulated material',compare_stock_to_model:'Compare the result with the intended shape',simulation_exit:'Leave the cutting preview',simulation_seek:'Move to the end of the preview',get_studio_events:'Check whether the software is busy',list_models:'List the models in the project',list_layers:'List the construction drawings',list_toolpaths:'List the cutting plans',show_toolpath_list:'Show the cutting plan list',orbit_camera:'Turn the view around the part',open_project:'Reopen the saved project',disconnect_studio:'End the software connection'};
  const renderers={model:modelAction,placement:placementAction,boundary:boundaryAction,tools:toolsAction,cut:cutAction,order:orderAction,camera:cameraAction,visibility:visibilityAction,simulation:simulationAction,stock_grid:gridAction,display_repair:displayAction,comparison:comparisonAction,motion:motionAction,validation:validationAction,project:projectAction,capture:captureAction,reading:readingAction,backing:backingAction,plot:plotAction,identity:identityAction,analysis:analysisAction,document:documentAction,documents:documentsAction};

  function renderAction(a){
    if(a.kind==='agent_message')return `<h2>The agent said</h2><div class="source-prose">${h(a.title)}</div><p class="visual-footnote">Recorded message · action ${a.line}</p>`;
    const v=a.visual,renderer=renderers[v.category];
    if(!renderer)throw Error('No visual renderer for '+v.category);
    const title=friendlyTitle(a),result=renderer(a,v);
    return `<div class="action-heading"><span class="visual-label">${v.category==='capture'?'Saved Studio picture':'Visual explanation of a recorded action'}</span><h2>${h(title)}</h2></div>${result}${a.failed?failure(a,v):''}<p class="visual-footnote">Recorded action ${a.line}${a.tool?' · '+h(a.tool):''}${a.elapsed_seconds!=null?' · '+n(a.elapsed_seconds)+' seconds':''}. Diagrams explain the request; they are not new machining simulations.</p>`;
  }

  function friendlyLabel(a){return a.tool?labels[a.tool]||a.tool.replaceAll('_',' '):a.kind==='agent_message'?'Agent message':a.visual.category==='reading'?'Read instructions':a.kind==='file_change'?'Update a working document':'Run a check'}
  function friendlyTitle(a){
    const v=a.visual||{};
    if(v.operation&&['cut','order'].includes(v.category))return `${labels[a.tool]||'Cutting plan'}: ${humanOperation(v.operation.name)}`;
    if(a.context?.summary&&a.kind!=='agent_message')return a.context.summary;
    if(v.category==='reading')return 'Read the job instructions and methods';
    if(a.kind==='file_change')return 'Update '+documentName(v.document_kind);
    if(v.category==='backing')return 'Check that the 2 mm base is still there';
    if(v.category==='plot')return 'Draw a picture of the shape errors';
    if(v.category==='analysis')return 'Inspect the shape measurements';
    if(v.category==='identity')return 'Check that the saved file is unchanged';
    if(a.kind==='agent_message')return a.title;
    return friendlyLabel(a);
  }

  function drawing(content,box='0 0 760 400',label='Explanatory diagram'){
    return `<svg class="action-diagram" viewBox="${box}" role="img" aria-label="${h(label)}">${content}</svg>`;
  }
  function caption(text){return `<p class="visual-caption">${h(text)}</p>`}
  function text(x,y,value,size=20,color=C.ink,anchor='start'){return `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${h(value)}</text>`}
  function wrappedText(x,y,value,max=21){
    const lines=[];let current='';for(const word of String(value).split(' ')){if((current+' '+word).trim().length>max&&current){lines.push(current);current=word}else current=(current+' '+word).trim()}if(current)lines.push(current);
    return lines.map((line,i)=>text(x,y+i*23,line,18,C.ink,'middle')).join('');
  }
  function arrow(x1,y1,x2,y2,color=C.blue){return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="3" marker-end="url(#arrow)" fill="none"/>`}
  function humanOperation(name){
    const plain={
      'Bulk open floor to 2mm backing':'Clear around the raised shapes',
      'Tall block caps':'Trim the two tall tops',
      'High stepped flat cap':'Trim the higher flat top',
      'Low flat bulk caps':'Trim the lower flat tops',
      'Low stepped flat caps':'Trim the lower flat tops',
      'Bounded roof bulk':'Remove extra material above the roofs',
      'Local roof preparation':'Prepare the roofs before smoothing',
      'Local 5 4 3 and 2mm passages':'Clear the narrow gaps',
      'One mm passage':'Clear the 1 mm gap',
      'Local sloped and rounded roof finish':'Smooth the two roofs',
      'Two mm passage open entry':'Clear the 2 mm gap and its entrance',
      'One mm passage open entry':'Clear the 1 mm gap and its entrance',
      'Local 2mm ball roof preparation':'Prepare the roofs with the 2 mm rounded bit',
      'Local ball roof preparation':'Prepare the roofs with a rounded bit',
      'Fine 2mm ball roof pass':'Smooth the roofs with the 2 mm rounded bit',
      'Fine roof surface pass':'Smooth the final roof surfaces',
      'Local layered sloped and rounded roof finish':'Smooth the roofs at repeated heights',
      'Fine roof pass':'Smooth the roofs',
      'Local gap-left':'Clear the gap on the left',
      'Local gap-lowsteps':'Clear the gap beside the lower steps',
      'Local gap-right':'Clear the gap on the right',
      'Local gap-roofs':'Clear the gap between the roofs',
      'Local layered ball preparation':'Remove material in layers above the roofs',
    };
    const original=String(name||'Cutting operation').replace(/^\d+\s*/, '');
    return plain[original]||original;
  }
  function plainSentence(a){
    const map={model:'The computer measures the digital part before choosing where to cut.',placement:'The part must sit at the right height inside the starting block.',boundary:'This line tells the software where a cut is allowed to go. It is not a cut itself.',tools:'A wide cutting bit removes material quickly. A narrow bit fits into tighter gaps.',cut:'This is one instruction for removing material, with a chosen bit and cutting depth.',order:'The cuts need a safe order: remove open material before working in restricted areas.',camera:'Only the view changes. The model and the planned cuts stay in place.',visibility:'Hide drawing clutter so the part is easier to inspect. Hiding an item does not cut material.',simulation:'The computer tries the planned cuts on a digital block before any real machining.',stock_grid:'The software stores where material remains in many small vertical columns.',comparison:'Compare the material that remains with the shape that was requested.',motion:'Measure how far the cutting bit would travel along each calculated route.',validation:'Check that the planned work is connected, ordered and assigned to real operations.',project:'This action manages the saved project, not the physical machine.'};
    return map[a.visual.category]||'';
  }

  function modelSVG(options={}){
    const mesh=data.mesh,view=options.view||'iso';
    const direction=view==='top'?[0,0,1]:view==='side'?[1,0,.1]:options.camera?subtract(options.camera.eye,options.camera.target):[1,-1,.85];
    const forward=unit(direction),right=unit(cross(Math.abs(forward[2])>.99?[0,1,0]:[0,0,1],forward)),up=unit(cross(forward,right));
    const coords=[];for(let i=0;i<mesh.positions.length;i+=3)coords.push(toWorld(mesh.positions.slice(i,i+3),options.raise||0));
    const corners=boxPoints(options.stock||{length:80,width:60,height:30});
    const all=options.blank?corners:options.stockWire?coords.concat(corners):coords;
    const raw=all.map(p=>[dot(p,right),-dot(p,up)]),min=[Math.min(...raw.map(p=>p[0])),Math.min(...raw.map(p=>p[1]))],max=[Math.max(...raw.map(p=>p[0])),Math.max(...raw.map(p=>p[1]))];
    const scale=Math.min(690/(max[0]-min[0]),330/(max[1]-min[1]));
    const project=p=>[380+(dot(p,right)-(min[0]+max[0])/2)*scale,195+(-dot(p,up)-(min[1]+max[1])/2)*scale];
    let triangles=[];
    if(options.blank){
      const polys=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]];
      triangles=polys.map((ids,i)=>({points:ids.map(k=>corners[k]),color:['#91bed5','#c1deed','#7aa9c3','#a0c8dc','#8eb7ce','#b8d5e5'][i]}));
    }else{
      for(let i=0;i<mesh.indices.length;i+=3){
        const points=mesh.indices.slice(i,i+3).map(k=>coords[k]),face=mesh.face_ids[i/3];
        const normal=unit(cross(subtract(points[1],points[0]),subtract(points[2],points[0]))),light=.55+.4*Math.abs(dot(normal,unit([1,-.5,1.3])));
        const selected=(options.faces||[]).includes(face),color=selected?`rgb(${Math.round(235*light)},${Math.round(165*light)},${Math.round(68*light)})`:`rgb(${Math.round(190*light)},${Math.round(213*light)},${Math.round(227*light)})`;
        triangles.push({points,color,face});
      }
    }
    triangles.sort((a,b)=>a.points.reduce((s,p)=>s+dot(p,forward),0)/a.points.length-b.points.reduce((s,p)=>s+dot(p,forward),0)/b.points.length);
    let content=triangles.map(t=>`<polygon points="${t.points.map(p=>project(p).map(v=>v.toFixed(2)).join(',')).join(' ')}" fill="${t.color}"${options.blank?' stroke="#51788f" stroke-width="1"':''}/>`).join('');
    if(options.stockWire&&!options.blank){const edges=[[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];content+=edges.map(([a,b])=>`<line x1="${project(corners[a])[0]}" y1="${project(corners[a])[1]}" x2="${project(corners[b])[0]}" y2="${project(corners[b])[1]}" stroke="#5d92b2" stroke-width="1.5" stroke-dasharray="6 5"/>`).join('')}
    for(const [kind,color] of [['excess',C.orange],['overcut',C.red]])for(const source of options.errors?.[kind]||[]){const point=project(toWorld(source));content+=`<circle cx="${point[0]}" cy="${point[1]}" r="2.3" fill="${color}" opacity=".8"/>`}
    return drawing(content,'0 0 760 400','Digital part drawn from its saved CAD mesh');
  }
  function subtract(a,b){return a.map((v,i)=>v-b[i])}
  function dot(a,b){return a.reduce((s,v,i)=>s+v*b[i],0)}
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
  function unit(a){const norm=Math.hypot(...a)||1;return a.map(v=>v/norm)}
  function toWorld(p,raise=0){return [-p[1],p[0]+8.5,p[2]+raise]}
  function boxPoints(stock){const x=(stock.length||80)/2,y=(stock.width||60)/2,z=stock.height||30;return [[-x,-y,0],[x,-y,0],[x,y,0],[-x,y,0],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]]}
  function modelWithControls(options={}){return `<div class="model-controls"><button data-model-view="iso">3D view</button><button data-model-view="top">Look from above</button><button data-model-view="side">Look from the side</button></div><div class="model-holder" data-options="${h(JSON.stringify(options))}">${modelSVG(options)}</div>`}

  function modelAction(a,v){
    if(a.tool==='import_file'&&/\.dxf$/i.test(v.path_name||''))return boundaryAction(a,v);
    const isStock=/stock\.step/i.test(v.path_name||'');
    const faces=v.face_groups?.filter(f=>f.kind==='plane').flatMap(f=>f.faces).slice(0,8)||[];
    return `<p class="plain-purpose">${h(isStock?'Open the second drawing to check the starting block dimensions.':plainSentence(a))}</p>${modelWithControls({faces:a.tool==='list_features'?faces:[],stockWire:isStock,blank:isStock})}${v.feature_count?factRow([['Surfaces found',v.feature_count],['What is being inspected','Flat faces and curved faces']]):''}${caption(a.tool==='list_features'?(a.failed?'This request was rejected. No surface measurements were returned, so there are no query results highlighted here. This is a simplified drawing of the saved model.':'Orange highlights some of the flat surfaces returned by this query. The recorded query returned surface measurements, not a finished cutting plan.'):'Created from the saved CAD mesh; it is a model illustration, not a simulated cut.')}`;
  }

  function placementDiagram(v){
    const delta=Array.isArray(v.move_mm)?v.move_mm.map(Number):[0,0,-4],z=Math.abs(delta[2]||0);
    const panel=(x,after)=>`<g transform="translate(${x} 0)"><rect x="30" y="60" width="230" height="240" fill="#eef4f7" stroke="#8eaabc" stroke-dasharray="7 5"/><rect x="65" y="${after?130:100}" width="160" height="${after?170:170}" fill="#b5d3e2" stroke="${after?C.green:C.red}" stroke-width="2"/><rect x="30" y="284" width="230" height="16" fill="#bfe0ce" stroke="#267154"/>${text(145,340,after?'After the move':'Before the move',22,C.ink,'middle')}</g>`;
    return drawing(panel(10,false)+panel(410,true)+arrow(300,170,410,170)+text(355,144,`${n(z)} mm ${delta[2]<0?'down':'up'}`,20,C.blue,'middle'),'0 0 730 370','Move the model before and after');
  }
  function placementAction(a,v){return `<p class="plain-purpose">${h(plainSentence(a))}</p>${placementDiagram(v)}${caption(a.failed?'This request was rejected. The diagram shows the move it tried to request; it was not applied.':'Only the digital part moved. Its shape and size stayed the same.')}`}

  function boundarySVG(v={}){
    const map=p=>[380+p[0]*6,230-p[1]*6],rect=b=>{const p=map([b.min[0],b.max[1]]);return `M${p[0]} ${p[1]}h${(b.max[0]-b.min[0])*6}v${(b.max[1]-b.min[1])*6}h${-(b.max[0]-b.min[0])*6}Z`};
    let content=`<rect x="140" y="50" width="480" height="360" fill="${C.pale}" stroke="#82a9bf"/>`;
    const bounds=v.operation?.selected_bounds||v.layer_bounds||[];
    if(bounds.length)content+=`<path d="${bounds.map(rect).join(' ')}" fill="#88bfdd" fill-opacity=".4" fill-rule="evenodd" stroke="${C.blue}" stroke-width="3" stroke-dasharray="7 3"/>`;
    for(const f of data.features){content+=`<path d="${rect(f.bounds)}" fill="#fff" stroke="#7c94a3" stroke-width="1.5"/>`}
    const shape=v.boundary;
    if(shape?.kind==='rectangle')content+=`<path d="${rect(shape)}" fill="none" stroke="${C.orange}" stroke-width="4"/>`;
    if(shape?.points?.length)content+=`<path d="M${shape.points.map(p=>map(p).join(',')).join('L')}Z" fill="none" stroke="${C.orange}" stroke-width="4"/>`;
    return drawing(content,'0 0 760 450','Top view of the part and requested cutting outlines');
  }
  function boundaryAction(a,v){return `<p class="plain-purpose">${h(plainSentence({visual:{category:'boundary'}}))}</p>${boundarySVG(v)}<div class="diagram-legend"><span class="legend-blue">Blue: starting block / requested cutting area</span><span class="legend-orange">Orange: newly requested outline, when recorded</span><span>White: raised shapes to keep</span></div>${caption('Created from recorded bounds and outlines. This explains the cutting area; it does not display a calculated cutter route.')}`}

  function cutterSVG(tool={},label='Cutting bit'){
    const diameter=Number(tool.diameter??tool.diameter_mm??2),reach=Number(tool.fluteLength??tool.flute_length_mm??30),ball=tool.type===0||tool.cutter_type==='ball_nose';
    const width=Math.max(9,diameter*14),x=180-width/2,tip=ball?`Q180 326 ${x+width} 300`:`H${x+width}`;
    return drawing(`${text(180,30,label,23,C.ink,'middle')}<rect x="157" y="55" width="46" height="90" fill="#9cabb4" stroke="#45677c"/><path d="M${x} 140V300${tip}V140Z" fill="#a7c7d9" stroke="#2c607e" stroke-width="2"/><path d="M${x} 175L${x+width} 155M${x} 215L${x+width} 195M${x} 255L${x+width} 235M${x} 292L${x+width} 272" stroke="#356480" stroke-width="2"/>${text(180,360,`${n(diameter,3)} mm wide`,23,C.blue,'middle')}${text(180,391,`${n(reach)} mm cutting length`,18,C.ink,'middle')}`,'0 0 360 420','Cutting bit with its recorded diameter and flute length');
  }
  function toolsAction(a,v){
    if(a.tool==='assign_tool_numbers')return orderAction(a,v);
    const tools=v.cutter?[v.cutter]:v.tools||[];
    return `<p class="plain-purpose">${h(plainSentence(a))}</p><div class="cutter-gallery">${tools.map(t=>`<div>${cutterSVG(t,t.type===0||t.cutter_type==='ball_nose'?'Rounded-end bit':'Flat-end bit')}</div>`).join('')}</div>${factRow([['Matches found',v.total_matches??tools.length],['Material','Acrylic plastic']])}${caption('Tool dimensions come from this reply. A catalog size alone does not prove that the real holder can reach the cut.')}`;
  }

  function cutAction(a,v){
    const op=v.operation||{name:'Requested cut',tool:{},depth:{}},tool=op.tool||{},faces=op.selected_faces||[];
    const illustration=faces.length?modelSVG({faces}):boundarySVG(v);
    const end=op.depth?.endDepth,start=op.depth?.startDepth,layer=tool.stepDown,spacing=tool.stepOverMM;
    return `<p class="plain-purpose">${h(plainSentence(a))}</p><div class="visual-split"><div><h3>Where this cut belongs</h3>${illustration}</div><div><h3>The chosen cutting bit</h3>${cutterSVG(tool,tool.type===0?'Rounded end':'Flat end')}</div></div>${factRow([['Bit width',tool.diameter!=null?n(tool.diameter,3)+' mm':'Not given'],['Depth below block top',end!=null?`${n(start||0)} → ${n(end)} mm`:'Not given'],['One depth layer',layer!=null?n(layer,3)+' mm':'Not given'],['Sideways gap between tracks',spacing!=null?n(spacing,3)+' mm':'Not given']])}${layerPicture(op)}${a.tool==='generate_toolpath'?statusStrip(v.route_available?'The software returned a calculated route.':'No usable calculated route was returned.',v.route_available?'good':'bad'):statusStrip(a.tool==='update_toolpath'?'The cutting instructions were changed.':'The cutting instructions were created.','neutral')}${caption('The area and layers are explanatory diagrams made from this request. They are not a replay of the actual cutter motion.')}`;
  }

  function layerPicture(op){
    const layer=Number(op.tool?.stepDown)||1,end=Number(op.depth?.endDepth)||28,start=Number(op.depth?.startDepth)||0,count=Math.ceil((end-start)/layer),single=op.single_surface_pass;
    let rows='';for(let i=0;i<Math.min(count,9);i++)rows+=`<line x1="70" y1="${65+i*16}" x2="490" y2="${65+i*16}" stroke="${i===0?C.orange:'#9bb8c9'}" stroke-width="${i===0?5:1.5}"/>`;
    return drawing(`<rect x="70" y="50" width="420" height="165" fill="#edf5fa" stroke="#8ca6b7"/>${single?`<path d="M80 165Q230 80 480 125" fill="none" stroke="${C.orange}" stroke-width="5"/>`:rows}${arrow(530,65,530,200)}${text(550,105,single?'Follow the final surface':`Up to ${count} depth levels`,23)}${text(550,143,single?'One fine surface pass':`${n(layer,3)} mm per layer`,19,C.blue)}`,'0 0 980 245','Explanation of depth layers or a final surface-following pass');
  }

  function orderAction(a,v){
    const ops=v.operations||[];
    const items=ops.slice(0,14).map((op,i)=>`<div class="order-row"><b>${i+1}</b><span>${h(humanOperation(op.name))}</span>${op.tool?.number?`<small>Bit ${op.tool.number}</small>`:''}</div>`).join('');
    return `<p class="plain-purpose">${h(a.tool==='delete_toolpaths'?'Remove rejected plans from the project. This does not undo a physical cut.':a.tool==='assign_tool_numbers'?'Give each different cutting bit its own number, so the instructions refer to the right bit.':plainSentence({visual:{category:'order'}}))}</p>${items?`<div class="order-picture">${items}</div>`:documentFlow('Cutting plans','Choose / remove / order','Updated plan list')}${caption('This is the operation list returned at this point in the run, not necessarily the final twelve cuts.')}`;
  }

  function cameraAction(a,v){return `<p class="plain-purpose">${h(plainSentence(a))}</p>${modelWithControls({camera:v.camera,view:/top/i.test(v.view||'')?'top':undefined})}${caption('Created view of the saved model using the recorded viewing direction when available. Change the view above to understand the shape.')}`}
  function visibilityAction(a,v){
    const hidden=v.visible===false;
    return `<p class="plain-purpose">${h(plainSentence(a))}</p><div class="visual-split"><div><h3>Construction lines visible</h3>${boundarySVG(v)}</div><div><h3>${hidden?'Requested: hide these lines':'Requested: change the display'}</h3>${modelSVG({stockWire:a.tool==='set_model_visibility'&&!hidden})}</div></div>${caption('Left: a drawing aid. Right: the model remains. Display controls do not remove plastic or change the execution order.')}`;
  }

  function simulationAction(a,v){
    const progress=v.progress,percent=progress==null?null:Math.round(progress*100),finish=v.finished_observed;
    const bar=drawing(`<rect x="70" y="80" width="620" height="55" rx="8" fill="#e6edf2"/><rect x="70" y="80" width="${620*(progress||0)}" height="55" rx="8" fill="${finish?C.green:C.blue}"/>${text(380,205,percent==null?'Prepare the software test':percent+'% on the preview slider',31,C.ink,'middle')}${text(380,250,finish?'Native simulator reported completion':a.tool==='simulation_exit'?'Return to the editing view':'Watch the software try the planned cuts',20,C.blue,'middle')}`,'0 0 760 300','The recorded preview progress');
    return `<p class="plain-purpose">${h(plainSentence(a))}</p>${bar}${factRow([['Planned cuts in this test',v.operation_count??'Not given'],['Preview sample size',v.pitch_mm!=null?n(v.pitch_mm,3)+' mm':'Default / not stated']])}${caption('This progress diagram is created from this reply. Reaching the end of the preview does not by itself prove that the shape is correct.')}`;
  }

  function gridSVG(){
    let cells='';for(let row=0;row<8;row++)for(let col=0;col<16;col++){const high=(col>3&&col<7||col>9&&col<13)&&row>1&&row<6;cells+=`<rect x="${70+col*31}" y="${60+row*25}" width="28" height="22" fill="${high?'#6c9bb6':'#c6e0d1'}" stroke="white"/>`}
    return drawing(cells+text(320,309,'Many small columns record where material remains',22,C.ink,'middle'),'0 0 650 350','Explanatory grid of sampled material columns');
  }
  function gridAction(a,v){return `<p class="plain-purpose">${h(plainSentence(a))}</p>${gridSVG()}${factRow([['Columns saved',v.native_columns??'Recorded in the stock file'],['Spacing between samples',v.native_pitch_mm!=null?n(v.native_pitch_mm,3)+' mm':'Recorded in the stock file']])}${caption('Illustration of the storage method, not the actual distribution of material in this saved stock.')}`}
  function displayAction(){return `<p class="plain-purpose">The simulation had material, but the display was not showing it. Repair the picture before judging the result.</p><div class="visual-split"><div><h3>Before</h3><img class="visual-photo" src="assets/04-top-v01-stock.png" alt="Blank-looking preview"/></div><div><h3>What the display repair made visible</h3><img class="visual-photo" src="assets/05-top-v01-stock-repaired.png" alt="Simulated material visible"/></div></div>${caption('These are the saved before/after pictures from the first display repair. Later display-repair calls repeat this type of fix; these images are not claimed as captures of every call.')}`}
  function comparisonAction(a,v){
    if(a.failed)return `<p class="plain-purpose">The software tried to compare the simulated material with the original part.</p>${documentFlow('Original shape','Identity check failed','Comparison stopped',true)}`;
    return `<p class="plain-purpose">${h(plainSentence(a))}</p>${modelWithControls({errors:v.errors})}<div class="diagram-legend"><span class="legend-red">Red: material missing from the intended part</span><span class="legend-orange">Orange: extra material left over</span></div>${factRow([['Shape overlap',v.metrics?.iou!=null?n(v.metrics.iou*100,2)+'%':'Not returned'],['Missing material',v.metrics?.overcut_mm3!=null?n(v.metrics.overcut_mm3,2)+' mm³':'Not returned'],['Extra material',v.metrics?.excess_mm3!=null?n(v.metrics.excess_mm3,2)+' mm³':'Not returned']])}${caption('Created projection of actual sampled error locations from this comparison. A high overlap score can still hide a local defect.')}`;
  }

  function motionAction(a,v){
    const rows=v.motion||[],max=Math.max(1,...rows.map(x=>x.length_m));
    return `<p class="plain-purpose">${h(plainSentence(a))}</p><div class="motion-picture">${rows.map(op=>`<div><span>${h(humanOperation(op.name))}</span><div class="motion-track"><i style="width:${op.length_m/max*100}%"></i></div><b>${n(op.length_m)} m</b></div>`).join('')}</div>${factRow([['Total route length',n(v.total_length_m,2)+' m']])}${caption('These bars use the measured routes at this exact step. A longer route often means more machining, but it is not an actual machine-time measurement.')}`;
  }
  function validationAction(a,v){return `<p class="plain-purpose">${h(plainSentence({visual:{category:'validation'}}))}</p>${drawing(checkmark(150,145,'Operations connected',v.configuration_valid!==false)+checkmark(390,145,'Work accounted for',v.task_complete!==false)+checkmark(630,145,'Saved order inspected',!a.failed),'0 0 780 290','Plan checks explained visually')}${factRow([['Checks reported',v.checks_passed??'File summary'],['Operations checked',v.operations_checked??'Recorded plan'],['Warnings',v.warning_count??'See saved review']])}${caption('A plan can pass these checks and still leave a visible defect. The simulated shape needs a separate inspection.')}`}
  function checkmark(x,y,label,good){return `<circle cx="${x}" cy="${y-40}" r="42" fill="${good?'#dcefe5':'#f9dfdc'}"/><path d="${good?`M${x-23} ${y-41}l16 16l30 -37`:`M${x-17} ${y-57}l34 34m0 -34l-34 34`}" fill="none" stroke="${good?C.green:C.red}" stroke-width="6"/>${text(x,y+40,label,18,C.ink,'middle')}`}

  function projectAction(a,v){
    if(a.tool==='new_project')return `<p class="plain-purpose">Start with an empty digital project and define the rectangular block of acrylic.</p>${modelSVG({blank:true,stock:v.stock})}${factRow([['Length',n(v.stock.length)+' mm'],['Width',n(v.stock.width)+' mm'],['Height',n(v.stock.height)+' mm']])}`;
    const verb=a.tool==='open_project'?'Load the saved plan':a.tool==='save_project'?'Store the current plan':a.tool==='disconnect_studio'?'Close the tool connection':'Inspect the current project';
    return `<p class="plain-purpose">${h(verb)}. This changes files or the software session, not a real machine.</p>${documentFlow('Digital project',verb,a.tool==='disconnect_studio'?'Session ended':'Project ready')}${v.path_count!=null?factRow([['Operations in the reply',v.path_count]]):''}`;
  }
  function captureAction(a,v){return v.image?`<p class="plain-purpose">This is the picture the agent saved at this exact step.</p><img class="visual-photo large-photo" src="assets/${h(v.image)}" alt="The actual saved Studio capture"/>${caption('Original Studio image. You are seeing the picture itself, not its filename.')}`:`<p>No saved picture could be matched to this request.</p>${modelSVG()}`}

  function readingAction(a,v){
    const docs=(v.documents||[]).filter(key=>data.documents[key]);
    return `<p class="plain-purpose">The agent reads the instructions before choosing what to do.</p><div class="reading-tabs">${docs.map((key,i)=>`<button data-read-doc="${h(key)}" class="${i===0?'selected':''}">${h(documentTitle(key))}</button>`).join('')}</div><div class="source-prose document-text">${h(data.documents[docs[0]]||'The recorded command read the supplied job files.')}</div>${caption('Saved Markdown text supplied to the agent. Some commands read selected sections; this viewer lets you read the whole saved file.')}`;
  }
  function documentTitle(key){const names={'task.md':'The job','SKILL.md':key.includes('strategy')?'S3 method':'General machining rules','machining.md':'How to create cuts','inspection.md':'How to check the result','optimization.md':'How to reduce wasteful travel','stock-accuracy.md':'Shape comparison','project-integrity.md':'Backups and restoration','native-stock.md':'Saving simulated material','workholding.md':'Keeping the part attached'};return names[key.split('/').pop()]||key.split('/').pop().replace('.md','').replaceAll('-',' ')}
  function backingAction(a,v){return `<p class="plain-purpose">Check that the thin base holding everything together has not been cut through.</p>${backingSVG()}${factRow([['Sample columns checked',n(v.checked_columns,0)],['Columns missing the 2 mm base',n(v.missing_columns,0)]])}${statusStrip(v.missing_columns===0?'Every sampled column still has the base.':'Some sampled columns are missing base material.',v.missing_columns===0?'good':'bad')}${v.also_checked_identity?caption('This command also checked the saved project fingerprint.'):''}`}
  function backingSVG(){return drawing(`<path d="M70 230V110H190V230H260V160H390V230H600" fill="#bdd5e3" stroke="#62869c" stroke-width="2"/><rect x="70" y="230" width="530" height="23" fill="#b8ddc8" stroke="#267154"/>${arrow(650,230,650,253,C.green)}${text(650,288,'2 mm base',23,C.green,'middle')}${text(335,322,'Keep this layer across the entire block',22,C.ink,'middle')}`,'0 0 760 370','Two millimetres of retained base beneath the shaped part')}
  function plotAction(a,v){return v.failed?`${documentFlow('Shape-error samples','Drawing helper unavailable','No picture made',true)}${caption('The plotting library was missing on this attempt. A later command used a different available drawing method.')}`:`<p class="plain-purpose">Turn the measured error locations into a picture the agent can inspect.</p><img class="visual-photo plot-photo" src="assets/${h(v.image)}" alt="Recorded shape error plot"/>${caption('Actual plot saved by this command.')}`}
  function identityAction(){return `<p class="plain-purpose">Give the saved project a digital fingerprint, then compare it with the expected fingerprint.</p>${documentFlow('Saved project','Fingerprint check','Same saved content')}${caption('This checks file identity. It does not check machining quality.')}`}
  function analysisAction(a,v){return `<p class="plain-purpose">Inspect the measurements to locate unwanted material or missing material.</p>${overlapSVG()}${v.failed?statusStrip('This analysis command failed; it did not establish a new result.','bad'):caption('Created explanation of what the numerical analysis is looking for. Exact error pictures appear on the comparison and plotting steps.')}`}
  function documentAction(a,v){
    const md=(v.files||[]).find(file=>file.endsWith('.md')&&data.documents['output/'+file]);
    if(md)return `<h3>Final saved ${h(md.replace('.md','').replaceAll('-',' '))}</h3><div class="source-prose">${h(data.documents['output/'+md])}</div>${caption('Final saved Markdown. The log records this edit, but not the complete historical text of every revision.')}`;
    const name=documentName(v.document_kind);
    return `<p class="plain-purpose">${h(v.document_kind==='failed-write'?'The attempt to write the plan failed.':`Write or revise ${name}.`)}</p>${documentFlow('Observations and choices',name,v.document_kind==='failed-write'?'Write failed':'Working document updated',v.document_kind==='failed-write')}${documentMini(v.document_kind)}${caption('Created picture of this document’s purpose. The log records the edit; it does not preserve every earlier document revision.')}`;
  }
  function documentName(kind){return ({plan:'the machining plan',checks:'the plan-check report',review:'the result review',comparison:'the shape-comparison record',helper:'a small checking program',backing:'the base-thickness check',backup:'a backup of the project',record:'a working record','failed-write':'the machining plan'})[kind]||'a working record'}
  function documentsAction(){return `<p class="plain-purpose">Check that the supplied digital model and block drawing are available.</p>${documentFlow('Part drawing','Read the supplied files','Block drawing')}`}
  function documentMini(kind){const labels=kind==='plan'?['Shapes to keep','Areas to cut','Chosen bits','Cutting order']:kind==='helper'?['Saved measurements','Small calculation','Readable result']:kind==='comparison'?['Wanted shape','Simulated result','Differences']:['What was checked','What changed','What is unresolved'];return `<div class="document-mini">${labels.map((label,i)=>`<div><b>${i+1}</b>${h(label)}</div>`).join('')}</div>`}
  function documentFlow(left,middle,right,bad=false){return drawing(`<rect x="30" y="65" width="190" height="145" rx="5" fill="#e8f3fa" stroke="#7ba3bb"/><path d="M50 95h140M50 120h110M50 145h130M50 170h85" stroke="#92b5c9" stroke-width="7"/>${arrow(235,138,310,138)}<rect x="320" y="86" width="140" height="104" rx="5" fill="${bad?'#f8e1de':'#f2f5f7'}" stroke="${bad?C.red:'#87a1b0'}"/>${text(390,145,bad?'!':'✓',42,bad?C.red:C.green,'middle')}${arrow(470,138,545,138,bad?C.red:C.blue)}<rect x="555" y="65" width="175" height="145" rx="5" fill="${bad?'#f8e1de':'#e0efe7'}" stroke="${bad?C.red:C.green}"/>${wrappedText(125,255,left)}${wrappedText(390,255,middle)}${wrappedText(642,255,right)}`,'0 0 760 330','Explanation of information moving through a check or document update')}
  function overlapSVG(){return drawing(`<rect x="100" y="70" width="280" height="180" fill="#cee2ef" stroke="#4c7894" stroke-width="3"/><rect x="260" y="125" width="280" height="180" fill="#f1c98b" fill-opacity=".7" stroke="#be7a1f" stroke-width="3"/><rect x="260" y="125" width="120" height="125" fill="#b8ddc8"/>${text(170,45,'Wanted shape',22,C.blue,'middle')}${text(540,345,'Simulated material',22,C.orange,'middle')}${text(320,198,'Both',24,C.green,'middle')}${text(135,350,'Missing part',20,C.red)}${arrow(180,325,180,180,C.red)}${text(620,75,'Extra material',20,C.orange,'middle')}${arrow(610,90,480,180,C.orange)}`,'0 0 760 390','Shape overlap explained with two simple areas')}
  function statusStrip(message,kind){return `<div class="visual-status ${kind}">${h(message)}</div>`}
  function factRow(pairs){return `<div class="visual-facts">${pairs.map(([label,value])=>`<div><small>${h(label)}</small><b>${h(value)}</b></div>`).join('')}</div>`}
  function failure(a,v){const error=v.error||{reason:'This attempt did not finish successfully'};return `<div class="action-failure"><h3>This attempt failed</h3><p>${h(error.reason)}</p>${error.allowed?drawing(`<circle cx="210" cy="90" r="65" fill="#f8e1de"/>${text(210,108,error.sent,45,C.red,'middle')}${arrow(300,90,440,90)}<circle cx="550" cy="90" r="65" fill="#dcefe5"/>${text(550,108,'≤ '+error.allowed,38,C.green,'middle')}${text(210,198,'Requested in one reply',19,C.ink,'middle')}${text(550,198,'Allowed per reply',19,C.ink,'middle')}`,'0 0 760 240','Rejected surface count and maximum allowed count'):''}</div>`}

  function bind(container){
    container.querySelectorAll('[data-read-doc]').forEach(button=>button.onclick=()=>{container.querySelector('.document-text').textContent=data.documents[button.dataset.readDoc];container.querySelectorAll('[data-read-doc]').forEach(x=>x.classList.toggle('selected',x===button))});
    container.querySelectorAll('[data-model-view]').forEach(button=>button.onclick=()=>{const holder=button.closest('.model-controls').nextElementSibling,options=JSON.parse(holder.dataset.options);options.view=button.dataset.modelView;delete options.camera;holder.innerHTML=modelSVG(options)});
  }

  function ruleVisual(key,rule){
    const plain={scope:'Keep the wanted shape and leave a thin base beneath it.',alignment:'Place the part correctly before deciding how deep to cut.',inventory:'Look over the entire part before deciding which areas need work.',bulk:'Use a wide bit to remove most of the unwanted material.',local:'Use smaller or finer cuts only where they are needed.',entry:'Check where one cut meets another. Small corners can be missed.',quality:'Check the combined result, not just whether each operation calculated.',tools:'The bit must fit the gap and reach the required depth.',output:'Ask the software to calculate a real route, then check that it produced one.',display:'Make the simulated material visible before judging it.',critic:'Look at the material left after all the planned cuts.',diagnostic:'Try a smaller test to understand a suspicious result.',restore:'Reopen the saved result and make sure it is the one you checked.'};
    const picture=key==='alignment'?placementDiagram({move_mm:[0,0,-4]}):key==='tools'?cutterSVG({diameter:2,fluteLength:30},'Must fit and reach'):key==='scope'?backingSVG():key==='diagnostic'?gridSVG():key==='quality'||key==='critic'?overlapSVG():key==='bulk'||key==='local'?documentFlow('Wide bit: open areas','Smaller bit: tight gaps','Fine cut: roof finish'):key==='entry'?boundarySVG({boundary:{kind:'rectangle',min:[12,-12],max:[25,12]}}):modelSVG();
    return `<h2>The rule in everyday language</h2><p class="plain-purpose">${h(plain[key])}</p>${picture}<details class="original-instruction"><summary>Read the original skill instruction</summary><div class="source-prose">${h(rule.text)}</div></details>`;
  }

  return {renderAction,friendlyLabel,friendlyTitle,bind,ruleVisual,modelSVG,modelWithControls,cutterSVG,layerPicture,boundarySVG,backingSVG,gridSVG,overlapSVG,drawing,factRow,documentFlow,humanOperation};
})();
