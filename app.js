(() => {
  "use strict";
  const KEY = "contractflow.local.v1";
  const $ = (id) => document.getElementById(id);
  const fields = ["artist","promoter","eventName","type","eventDate","venue","performanceTime","duration","fee","advance","paymentDate","status","requirements","terms"];
  const headers = ["id",...fields,"createdAt","updatedAt"];
  let state = loadState();
  let selectedId = null;
  let toastTimer;

  function loadState() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return {contracts:[], activity:[]};
      const parsed = JSON.parse(raw);
      return {contracts:Array.isArray(parsed.contracts)?parsed.contracts:[],activity:Array.isArray(parsed.activity)?parsed.activity:[]};
    } catch (err) {
      console.warn("ContractFlow storage could not be read.", err);
      return {contracts:[],activity:[]};
    }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (err) { notify("Could not save. Export a backup and check browser storage."); return false; }
  }
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  }
  function money(value) {
    return new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(Number(value)||0);
  }
  function date(value, options) {
    if (!value) return "—";
    const d = new Date(value + "T00:00:00");
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN",options||{day:"2-digit",month:"short",year:"numeric"});
  }
  function dayDiff(value) {
    if (!value) return 99999;
    const target = new Date(value+"T00:00:00");
    const today = new Date(); today.setHours(0,0,0,0);
    return Math.ceil((target-today)/86400000);
  }
  function id() { return "CF-"+Date.now().toString(36).toUpperCase()+"-"+Math.random().toString(36).slice(2,6).toUpperCase(); }
  function log(message) {
    state.activity.unshift({at:new Date().toISOString(),message});
    state.activity = state.activity.slice(0,50);
  }
  function notify(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>$("toast").classList.remove("show"),2600);
  }
  function setPage(page) {
    const names = {overview:"Overview",contracts:"Contracts",timeline:"Dates & deadlines"};
    ["overview","contracts","timeline"].forEach(name=>$($(name+"Page")).classList.toggle("hidden",name!==page));
    document.querySelectorAll("[data-page]").forEach(btn=>btn.classList.toggle("active",btn.dataset.page===page));
    $("pageName").textContent = names[page] || "Overview";
    location.hash = page;
    render();
  }
  function statusPill(s) { return '<span class="pill '+esc(s)+'">'+esc(s)+'</span>'; }
  function table(rows) {
    if (!rows.length) return '<div class="empty">No contracts here yet. Create your first booking to get started.</div>';
    return '<table class="data-table"><thead><tr><th>ARTIST / ACT</th><th>EVENT</th><th>DATE</th><th>FEE</th><th>STATUS</th></tr></thead><tbody>'+
      rows.map(c=>'<tr data-open="'+esc(c.id)+'"><td class="artist-cell"><b>'+esc(c.artist)+'</b><small>'+esc(c.id)+'</small></td><td>'+esc(c.eventName)+'</td><td>'+date(c.eventDate)+'</td><td>'+money(c.fee)+'</td><td>'+statusPill(c.status)+'</td></tr>').join("")+
      '</tbody></table>';
  }
  function upcoming(limit, days) {
    return state.contracts.filter(c=>c.status!=="Cancelled" && dayDiff(c.eventDate)>=0 && dayDiff(c.eventDate)<=days).sort((a,b)=>a.eventDate.localeCompare(b.eventDate)).slice(0,limit);
  }
  function render() {
    const all = state.contracts;
    const active = all.filter(c=>["Draft","Pending","Confirmed"].includes(c.status));
    $("navCount").textContent = all.length;
    $("activeCount").textContent = active.length;
    $("confirmedCount").textContent = all.filter(c=>c.status==="Confirmed").length;
    $("feeTotal").textContent = money(all.reduce((sum,c)=>sum+Number(c.fee||0),0));
    $("upcomingCount").textContent = upcoming(100,30).length;
    $("recentList").innerHTML = table([...all].sort((a,b)=>(b.updatedAt||"").localeCompare(a.updatedAt||"")).slice(0,5));
    $("nextList").innerHTML = upcoming(4,90).map(c=>'<div class="next-item"><div class="datebox"><b>'+date(c.eventDate,{day:"2-digit"})+'</b><small>'+date(c.eventDate,{month:"short"}).toUpperCase()+'</small></div><div><b>'+esc(c.eventName)+'</b><small>'+esc(c.artist)+' · '+esc(c.venue||"Venue TBC")+'</small></div></div>').join("") || '<div class="empty">No upcoming dates. Add a contract to build your timeline.</div>';
    const q = $("search").value.trim().toLowerCase();
    const st = $("statusFilter").value;
    const ty = $("typeFilter").value;
    const filtered = all.filter(c=>{
      const match = [c.id,c.artist,c.promoter,c.eventName,c.venue].join(" ").toLowerCase().includes(q);
      return match && (st==="all"||c.status===st) && (ty==="all"||c.type===ty);
    }).sort((a,b)=>(a.eventDate||"").localeCompare(b.eventDate||""));
    $("contractList").innerHTML = table(filtered);
    $("resultCount").textContent = filtered.length+" records";
    $("storageInfo").textContent = all.length+" contracts stored locally on this device.";
    const timeline = all.flatMap(c=>[
      {date:c.eventDate,kind:"PERFORMANCE",c},
      {date:c.paymentDate,kind:"PAYMENT DUE",c}
    ]).filter(x=>x.date && dayDiff(x.date)>=-1 && dayDiff(x.date)<=90 && x.c.status!=="Cancelled").sort((a,b)=>a.date.localeCompare(b.date));
    $("timelineList").innerHTML = timeline.map(x=>'<div class="timeline-item"><div class="timeline-date">'+date(x.date)+'</div><div class="timeline-dot"></div><div><b>'+esc(x.c.eventName)+' — '+esc(x.c.artist)+'</b><small>'+esc(x.c.venue||"Venue TBC")+' · '+statusPill(x.c.status)+'</small><div class="timeline-kind">'+x.kind+'</div></div></div>').join("") || '<div class="empty">No dates in the next 90 days.</div>';
  }
  function openForm(record) {
    $("contractForm").reset();
    $("recordId").value = record ? record.id : "";
    $("formTitle").textContent = record ? "Edit contract" : "Create a contract";
    fields.forEach(key=>{ if (record && $(key)) $(key).value = record[key] == null ? "" : record[key]; });
    if (!record) { $("advance").value="0"; $("status").value="Draft"; }
    $("formOverlay").classList.remove("hidden");
    $("artist").focus();
  }
  function close(id) { $(id).classList.add("hidden"); }
  function saveForm(event) {
    event.preventDefault();
    const recordId = $("recordId").value;
    const previous = state.contracts.find(c=>c.id===recordId);
    const data = {};
    fields.forEach(key=>data[key] = $(key).value.trim());
    data.fee = Number(data.fee)||0;
    data.advance = Number(data.advance)||0;
    if (data.advance > data.fee) { notify("Advance cannot exceed the total fee."); $("advance").focus(); return; }
    if (previous) {
      Object.assign(previous,data,{updatedAt:new Date().toISOString()});
      log("Updated "+data.eventName);
    } else {
      state.contracts.push({id:id(),...data,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
      log("Created "+data.eventName);
    }
    persist(); close("formOverlay"); render(); notify(previous?"Contract updated":"Contract created");
  }
  function details(record) {
    selectedId = record.id;
    $("detailTitle").textContent = record.eventName;
    $("detailMeta").innerHTML = esc(record.artist)+" · "+esc(record.id)+" · "+statusPill(record.status);
    const blocks = [
      ["Artist / act",record.artist],["Promoter / client",record.promoter],["Contract type",record.type],["Event date",date(record.eventDate)],["Venue",record.venue],["Performance time",record.performanceTime],["Duration",record.duration],["Status",record.status],["Total fee",money(record.fee)],["Advance / deposit",money(record.advance)],["Balance",money(Math.max(0,Number(record.fee)-Number(record.advance)))],["Payment due",date(record.paymentDate)],["Technical / hospitality requirements",record.requirements],["Special terms / notes",record.terms]
    ];
    $("detailBody").innerHTML = '<div class="detail-grid">'+blocks.map((b,i)=>'<div class="detail-block '+(i>=12?"full":"")+'"><small>'+esc(b[0])+'</small><b>'+esc(b[1]||"—")+'</b></div>').join("")+'</div>';
    $("detailOverlay").classList.remove("hidden");
  }
  function current() { return state.contracts.find(c=>c.id===selectedId); }
  function deleteSelected() {
    const c=current(); if(!c) return;
    if(!confirm("Delete the contract for "+c.eventName+"? This cannot be undone.")) return;
    state.contracts=state.contracts.filter(x=>x.id!==selectedId);
    log("Deleted "+c.eventName); persist(); close("detailOverlay"); render(); notify("Contract deleted");
  }
  function printRecord() {
    const c=current(); if(!c) return;
    const w=window.open("","_blank","width=900,height=900");
    if(!w) { notify("Allow pop-ups to print the contract."); return; }
    const line=(label,value)=>'<div><small>'+esc(label)+'</small><b>'+esc(value||"—")+'</b></div>';
    w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>'+esc(c.eventName)+' — Agreement draft</title><style>body{font:14px Arial,sans-serif;color:#182230;max-width:850px;margin:45px auto;padding:0 24px}header{border-bottom:3px solid #1e7774;padding-bottom:18px}small{display:block;color:#66758a;font-size:10px;text-transform:uppercase;letter-spacing:1px}h1{margin:8px 0}h2{font-size:14px;margin:28px 0 12px;color:#226d70}.grid{display:grid;grid-template-columns:1fr 1fr;gap:13px}.grid div{background:#f3f6f8;padding:12px;border-radius:6px}.grid b{display:block;margin-top:5px;white-space:pre-wrap}.notice{margin-top:28px;padding:13px;background:#fff6df;font-size:11px;line-height:1.6}.sign{display:grid;grid-template-columns:1fr 1fr;gap:40px;margin-top:65px}.sign div{border-top:1px solid #9ba6b2;padding-top:9px;font-size:11px}@media print{body{margin:20mm}}</style></head><body><header><small>CONTRACTFLOW · AGREEMENT DRAFT · '+esc(c.id)+'</small><h1>'+esc(c.eventName)+'</h1><small>Prepared '+date(new Date().toISOString().slice(0,10))+' · Status: '+esc(c.status)+'</small></header><h2>PARTIES & PERFORMANCE</h2><div class="grid">'+line("Artist / act",c.artist)+line("Promoter / client",c.promoter)+line("Contract type",c.type)+line("Event date",date(c.eventDate))+line("Venue",c.venue)+line("Performance time",c.performanceTime)+line("Duration",c.duration)+'</div><h2>FEE & PAYMENT</h2><div class="grid">'+line("Total fee",money(c.fee))+line("Advance / deposit",money(c.advance))+line("Balance",money(Math.max(0,c.fee-c.advance)))+line("Payment due",date(c.paymentDate))+'</div><h2>TECHNICAL & HOSPITALITY</h2><p>'+esc(c.requirements||"To be agreed by the parties.")+'</p><h2>SPECIAL TERMS</h2><p>'+esc(c.terms||"No additional terms recorded.")+'</p><div class="notice"><b>DRAFT FOR REVIEW.</b> This document is generated for administrative convenience and is not legal advice. The parties should review all terms, applicable laws, cancellation provisions, tax treatment and dispute resolution before signing.</div><div class="sign"><div>Artist / authorised representative<br>Name & signature / date</div><div>Promoter / authorised representative<br>Name & signature / date</div></div><script>window.onload=()=>window.print();<\/script></body></html>');
    w.document.close();
  }
  function download(name,content,type) {
    const blob=new Blob([content],{type});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a"); a.href=url; a.download=name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }
  function exportJson() {
    download("contractflow-backup-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify({app:"ContractFlow Local",version:1,exportedAt:new Date().toISOString(),contracts:state.contracts,activity:state.activity},null,2),"application/json");
    notify("JSON backup exported");
  }
  function csvCell(value) { const s=String(value==null?"":value); return '"'+s.replace(/"/g,'""')+'"'; }
  function exportCsv() {
    const content=[headers.join(","),...state.contracts.map(c=>headers.map(h=>csvCell(c[h])).join(","))].join("\r\n");
    download("contractflow-contracts-"+new Date().toISOString().slice(0,10)+".csv","\uFEFF"+content,"text/csv;charset=utf-8");
    notify("CSV exported");
  }
  function parseCsv(text) {
    const rows=[]; let row=[],cell="",quoted=false;
    for(let i=0;i<text.length;i++) {
      const ch=text[i], next=text[i+1];
      if(quoted) { if(ch==='"' && next==='"'){cell+='"';i++;} else if(ch==='"') quoted=false; else cell+=ch; }
      else if(ch==='"') quoted=true;
      else if(ch===","){row.push(cell);cell="";}
      else if(ch==="\n"){row.push(cell);rows.push(row);row=[];cell="";}
      else if(ch!=="\r") cell+=ch;
    }
    if(cell.length||row.length){row.push(cell);rows.push(row);}
    const head=(rows.shift()||[]).map(x=>x.replace(/^\uFEFF/,"").trim());
    return rows.filter(r=>r.some(x=>x.trim())).map(r=>Object.fromEntries(head.map((h,i)=>[h,r[i]||""])));
  }
  async function importFile(file,kind) {
    if(!file) return;
    try {
      const text=await file.text();
      if(kind==="json") {
        const parsed=JSON.parse(text);
        if(!Array.isArray(parsed.contracts)) throw new Error("This JSON file does not contain a contracts array.");
        const existing=new Set(state.contracts.map(c=>c.id));
        parsed.contracts.forEach(c=>{if(c.id && !existing.has(c.id)) state.contracts.push(c);});
        if(Array.isArray(parsed.activity)) state.activity=[...parsed.activity,...state.activity].slice(0,50);
      } else {
        parseCsv(text).forEach(row=>{
          const c={}; headers.forEach(h=>c[h]=row[h]||"");
          c.id=c.id||id(); c.fee=Number(c.fee)||0;c.advance=Number(c.advance)||0;c.status=c.status||"Draft";
          c.createdAt=c.createdAt||new Date().toISOString();c.updatedAt=new Date().toISOString();
          if(!state.contracts.some(x=>x.id===c.id)) state.contracts.push(c);
        });
      }
      log("Imported "+file.name); persist(); render(); notify("Import completed"); file.value="";
    } catch(err) { notify("Import failed: "+err.message); }
  }
  document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.page)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>setPage(b.dataset.go)));
  $("newTop").addEventListener("click",()=>openForm());
  $("newContract").addEventListener("click",()=>openForm());
  $("timelineNew").addEventListener("click",()=>openForm());
  $("contractForm").addEventListener("submit",saveForm);
  $("search").addEventListener("input",render);
  $("statusFilter").addEventListener("change",render);
  $("typeFilter").addEventListener("change",render);
  document.addEventListener("click",event=>{
    const row=event.target.closest("[data-open]");
    if(row){const c=state.contracts.find(x=>x.id===row.dataset.open);if(c)details(c);}
  });
  document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>close(b.dataset.close)));
  document.querySelectorAll(".overlay").forEach(ov=>ov.addEventListener("click",e=>{if(e.target===ov)close(ov.id);}));
  document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelectorAll(".overlay:not(.hidden)").forEach(o=>close(o.id));});
  $("dataOpen").addEventListener("click",()=>$("dataOverlay").classList.remove("hidden"));
  $("backupLink").addEventListener("click",()=>$("dataOverlay").classList.remove("hidden"));
  $("helpOpen").addEventListener("click",()=>$("helpOverlay").classList.remove("hidden"));
  $("exportJson").addEventListener("click",exportJson);
  $("exportCsv").addEventListener("click",exportCsv);
  $("csvQuick").addEventListener("click",exportCsv);
  $("importJson").addEventListener("change",e=>importFile(e.target.files[0],"json"));
  $("importCsv").addEventListener("change",e=>importFile(e.target.files[0],"csv"));
  $("resetData").addEventListener("click",()=>{if(confirm("Permanently remove all local ContractFlow records and activity? Export a backup first if needed.")){state={contracts:[],activity:[]};persist();render();notify("Workspace reset");}});
  $("editRecord").addEventListener("click",()=>{const c=current();if(c){close("detailOverlay");openForm(c);}});
  $("deleteRecord").addEventListener("click",deleteSelected);
  $("printRecord").addEventListener("click",printRecord);
  $("today").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"}).toUpperCase();
  setPage(location.hash.replace("#","")||"overview");
})();