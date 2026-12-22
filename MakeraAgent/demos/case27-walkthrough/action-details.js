/* Add context and full evidence below the existing visual explanations. */
window.S3Details=(()=>{
  const D=window.S3_DATA,V=window.S3Visuals;
  const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const original=V.renderAction;
  V.renderAction=a=>{
    const picture=original(a),c=a.context||{};
    const context=renderContext(a);
    const visual=a.kind==='file_change'?`<div class="action-heading"><span class="visual-label">Recorded document edit</span><h2>${h(c.summary)}</h2></div>${context}${editFacts(c)}<details class="earlier-diagram"><summary>Earlier overview diagram (general illustration)</summary>${picture}</details>`:picture.replace(/(<div class="action-heading">[\s\S]*?<\/div>)/,'$1'+context);
    return visual+renderOperationEvidence(a)+renderDetails(a);
  };

  function renderContext(a){
    const c=a.context||{},why=c.operation_reason;
    return `<div class="context-stage">${h(c.stage)}${a.tool?` <code>makera.${h(a.tool)}</code>`:''}</div><div class="action-context"><div><small>What this step is for</small><p>${h(why?.goal||c.purpose)}</p>${why?`<p>${h(why.reason)}</p>`:''}</div>${c.outcome?`<div><small>What happened</small><p>${h(c.outcome)}</p></div>`:''}</div>${c.repeat_reason?`<p class="repeat-explanation"><b>Why again?</b> ${h(c.repeat_reason)}</p>`:''}${c.import_number?`<p class="record-fact"><code>${h(c.filename)}</code> · import ${c.import_number} of this file in the record</p>`:''}${c.calculation_number?`<p class="record-fact">Calculation ${c.calculation_number} of this named cut${c.previous_calculation_line?' · previous calculation at transcript line '+c.previous_calculation_line:''}</p>`:''}`;
  }

  function editFacts(c){
    const check=c.latest_plan_check;
    return `<div class="edit-files">${(c.filenames||[]).map(name=>`<div><span class="file-icon">▤</span><code>${h(name)}</code></div>`).join('')}</div>${check?`<h3>Most recent preceding tool validation · transcript line ${check.line}</h3>${V.factRow([['Configuration consistent',String(check.configuration_valid)],['Task coverage complete',String(check.task_complete)],['Checks passed',check.checks_passed],['Warnings',check.warning_count]])}<p class="note">These are the preceding tool's results, not the contents of this intermediate file revision. Later simulation observations can still reveal a problem.</p>`:''}<p class="note">${h(c.revision_note)}</p>`;
  }

  function renderOperationEvidence(a){
    const op=D.operations.find(op=>op.name===a.visual?.operation?.name);
    if(!op||!['create_toolpath','update_toolpath','generate_toolpath'].includes(a.tool))return '';
    return operationEvidence(op);
  }

  function operationEvidence(op){
    const replay=D.operation_evidence,entry=replay?.operations.find(x=>x.id===op.id);
    if(!entry)return '';
    const before=replay.operations.find(x=>x.index===entry.index-1);
    return `<section class="operation-evidence"><h2>Actual Studio pictures · final cut ${op.index}</h2><p class="picture-purpose"><b>${h(op.explanation.goal)}</b> ${h(op.explanation.reason)}</p><p class="note">Added by a later replay of the saved final project. These pictures illustrate the final version of this cut; the action above may belong to an earlier revision. All original diagrams and pictures remain available.</p><div class="evidence-gallery">${photo(entry.images.path_image.file,'Only this operation’s calculated toolpath','Blue lines show this cut. The target model supplies the shape reference.')}${photo(entry.images.stock_image.file,`Cumulative simulation after cuts 1–${op.index}`,'This is what remains after every cut up to this one, not this cut alone.')}</div>${before?`<details class="before-picture"><summary>Compare with the cumulative stock before this cut</summary>${photo(before.images.stock_image.file,`Before cut ${op.index}: cuts 1–${op.index-1}`,'Same saved viewing angle and 0.1 mm simulation grid.')}</details>`:`<p class="note">Before cut 1: the uncut 80 × 60 × 30 mm block.</p>`}<p class="record-fact">Native completion recorded · ${entry.prefix.length} ordered cuts included · 0.1 mm grid${replay.replayed_stock_matches_original_columns?' · Final replay material is byte-identical to the original reviewed material.':''}</p></section>`;
  }

  function photo(file,title,caption){return `<figure><h3>${h(title)}</h3><button class="evidence-zoom" data-evidence-image="${h(file)}" data-evidence-title="${h(title)}"><img loading="lazy" src="${h(file)}" alt="${h(title)}"></button><figcaption>${h(caption)} Click to enlarge.</figcaption></figure>`}

  function renderDetails(a){
    const t=a.technical||{},c=a.context||{};
    let content='';
    if(a.tool){
      content=`<h3>Recorded MCP exchange</h3><p class="endpoint-label">Server <code>${h(t.server)}</code> · tool <code>${h(t.tool)}</code></p><p class="note">The recording contains an MCP tool call, not an HTTP URL. Inputs and text/structured outputs below are complete recorded values, without the earlier viewer's shortening. Image content is displayed above.</p>${codePanel('Inputs',t.inputs,true)}${codePanel('Outputs',t.outputs)}${t.error?codePanel('Call error',t.error,true):''}`;
    }else if(a.kind==='command_execution'){
      content=`<h3>Recorded local command</h3><p>Exit code: <b>${h(t.exit_code)}</b></p>${codePanel('Command',t.command)}${codePanel('Command output',t.outputs)}`;
    }else if(a.kind==='file_change'){
      content=`<h3>What the log actually records</h3>${codePanel('Edit metadata',t.changes,true)}<p class="note">${h(c.revision_note)}</p>${(c.final_file_snapshots||[]).map(f=>codePanel('Final saved '+f.name+' — not this historical revision',f.content)).join('')}`;
    }
    const msg=c.preceding_message;
    const source=msg?`<details class="agent-context"><summary>What the agent had said before this step · transcript line ${msg.line}</summary><blockquote>${h(msg.text)}</blockquote><p class="note">This is a recorded message. It supplies context; it is not proof of an unspoken reason for every following action.</p></details>`:'';
    const setup=(c.setup_actions||[]).length?`<h3>Steps that set up this picture</h3><ol class="setup-actions">${c.setup_actions.map(x=>`<li><b>${h(x.summary)}</b><small>${h(x.tool)} · transcript line ${x.line}</small></li>`).join('')}</ol>`:'';
    return `<section class="action-detail-section"><h2>Details of this exact step</h2><p class="note">Action ${a.ordinal} of ${D.actions.length} · transcript line ${a.line} · ${h(a.status)}${a.elapsed_seconds!=null?' · '+a.elapsed_seconds+' seconds':''}</p>${setup}${source}${content}<p class="note">${h(c.basis)}</p></section>`;
  }

  function codePanel(title,value,open=false){
    const text=typeof value==='string'?value:JSON.stringify(value,null,2);
    return `<details class="recorded-payload"${open?' open':''}><summary>${h(title)}</summary><pre>${h(text??'No value recorded')}</pre></details>`;
  }

  function bind(container){
    container.querySelectorAll('[data-evidence-image]').forEach(button=>button.onclick=e=>{
      e.stopPropagation();const dialog=document.querySelector('#image-modal');dialog.querySelector('h2').textContent=button.dataset.evidenceTitle;dialog.querySelector('img').src=button.dataset.evidenceImage;dialog.querySelector('img').alt=button.dataset.evidenceTitle;dialog.showModal();
    });
  }
  return {renderContext,renderDetails,operationEvidence,bind};
})();
