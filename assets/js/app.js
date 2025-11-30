(function(){
  const LS={THEME:"fin_theme",SCALE:"fin_scale",LANG:"fin_lang",PEOPLE:"fin_people",CATS:"fin_categories",TX:"fin_transactions",BUDGETS:"fin_budgets"};
  const DEFAULT_CATS=["Supermercado","Deudas","Varias","Bencina","Cositas Ñami"];
  const DEFAULT_PEOPLE=["Pancho","Belén"];

  const uid=()=>Math.random().toString(16).slice(2)+Date.now().toString(16);
  const getJSON=(k,f)=>{try{const r=localStorage.getItem(k);return r?JSON.parse(r):f}catch{return f}};
  const setJSON=(k,v)=>localStorage.setItem(k,JSON.stringify(v));

  const ensureSeed=()=>{
    const p=getJSON(LS.PEOPLE,null);
    if(!Array.isArray(p)||!p.length) setJSON(LS.PEOPLE,DEFAULT_PEOPLE.map(n=>({id:uid(),name:n})));
    const c=getJSON(LS.CATS,null);
    if(!Array.isArray(c)||!c.length) setJSON(LS.CATS,DEFAULT_CATS.map(n=>({id:uid(),name:n})));
    if(!Array.isArray(getJSON(LS.TX,null))) setJSON(LS.TX,[]);
    const b=getJSON(LS.BUDGETS,null);
    if(!b||typeof b!=="object") setJSON(LS.BUDGETS,{});
  };

  const fmtCLP=(n)=>"$"+Math.round(Number(n||0)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,".");
  const monthKeyFromDate=(d)=>/^\d{4}-\d{2}-\d{2}$/.test(d)?d.slice(0,7):"";
  const monthLabel=(m)=>{
    if(!m) return "";
    const [y,mm]=m.split("-").map(Number);
    const dt=new Date(y,(mm||1)-1,1);
    const loc=(localStorage.getItem(LS.LANG)||"es")==="en"?"en-US":"es-CL";
    return dt.toLocaleDateString(loc,{year:"numeric",month:"long"});
  };

  const esc=(s)=>String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));

  const speak=(txt)=>{
    try{
      if(!("speechSynthesis" in window)) return;
      if(localStorage.getItem("fin_speak")!=="1") return;
      window.speechSynthesis.cancel();
      const u=new SpeechSynthesisUtterance(txt);
      u.lang=(localStorage.getItem(LS.LANG)||"es")==="en"?"en-US":"es-CL";
      window.speechSynthesis.speak(u);
    }catch{}
  };

  const applyThemeScale=()=>{
    const th=localStorage.getItem(LS.THEME)||"dark";
    document.documentElement.setAttribute("data-theme",th);
    const sc=parseFloat(localStorage.getItem(LS.SCALE)||"1");
    document.documentElement.style.setProperty("--fontScale",String(Math.max(0.85,Math.min(1.25,sc))));
  };

  const bindGlobalControls=()=>{
    const theme=document.getElementById("btnTheme");
    const inc=document.getElementById("btnIncFont");
    const dec=document.getElementById("btnDecFont");
    const lang=document.getElementById("btnLang");
    const sp=document.getElementById("btnSpeak");
    if(theme) theme.onclick=()=>{
      const now=document.documentElement.getAttribute("data-theme")||"dark";
      localStorage.setItem(LS.THEME,now==="dark"?"light":"dark");
      applyThemeScale(); window.I18N?.apply(); speak("Tema");
      anime({targets:document.body, opacity:[0.7,1], duration:220, easing:"easeOutQuad"});
    };
    const bump=(d)=>{
      const cur=parseFloat(localStorage.getItem(LS.SCALE)||"1");
      localStorage.setItem(LS.SCALE,String(Math.max(0.85,Math.min(1.25,+(cur+d).toFixed(2)))));
      applyThemeScale();
      anime({targets:document.documentElement, scale:[1.00,1.01], duration:140, easing:"easeOutQuad"});
    };
    if(inc) inc.onclick=()=>bump(0.05);
    if(dec) dec.onclick=()=>bump(-0.05);
    if(lang) lang.onclick=()=>{
      const cur=localStorage.getItem(LS.LANG)||"es";
      localStorage.setItem(LS.LANG,cur==="es"?"en":"es");
      window.I18N?.apply(); speak("Idioma");
      anime({targets:document.querySelectorAll("[data-i18n]"), opacity:[0.5,1], duration:220, easing:"easeOutQuad", stagger:8});
    };
    if(sp) sp.onclick=()=>{
      const cur=localStorage.getItem("fin_speak")==="1";
      localStorage.setItem("fin_speak",cur?"0":"1");
      window.I18N?.apply();
      speak(cur?"Lector desactivado":"Lector activado");
      anime({targets:sp, rotate:[0, -8], duration:180, easing:"easeOutQuad"});
      setTimeout(()=>anime({targets:sp, rotate:[-8,0], duration:180, easing:"easeOutQuad"}), 120);
    };

    applyThemeScale();
  };

  const listPeople=()=>getJSON(LS.PEOPLE,[]);
  const listCats=()=>getJSON(LS.CATS,[]);
  const listTx=()=>getJSON(LS.TX,[]);
  const saveTx=(a)=>setJSON(LS.TX,a);
  const budgets=()=>getJSON(LS.BUDGETS,{});
  const setBudget=(m,amt)=>{const b=budgets();b[m]=amt;setJSON(LS.BUDGETS,b)};
  const getBudget=(m)=>{const v=budgets()[m];return Number.isFinite(+v)?+v:0};
  const txForMonth=(m)=>listTx().filter(t=>t.monthKey===m);
  const sum=(arr)=>arr.reduce((a,b)=>a+b,0);

  // CSV
  const splitCSV=(line)=>{
    const r=[]; let c=""; let q=false;
    for(let i=0;i<line.length;i++){
      const ch=line[i];
      if(q){
        if(ch === '"'){
          if(line[i+1] === '"'){ c+='"'; i++; }
          else q=false;
        }else c+=ch;
      }else{
        if(ch === '"') q=true;
        else if(ch === ','){ r.push(c); c=""; }
        else c+=ch;
      }
    }
    r.push(c);
    return r;
  };

  const toCSV=(rows)=>{
    const h=["id","date","monthKey","type","personId","categoryId","amount","note"];
    const escCSV=(s)=>{
      const t=String(s??"");
      return /[",\n]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t;
    };
    return [h.join(",")].concat(rows.map(r=>h.map(k=>escCSV(r[k]??"")).join(","))).join("\n");
  };

  const parseCSV=(txt)=>{
    const lines = txt.replace(/\r\n/g,"\n").replace(/\r/g,"\n").split("\n").filter(l=>l.trim().length);
    if(!lines.length) return [];
    const h = splitCSV(lines[0]).map(x=>x.trim());
    const out=[];
    for(let i=1;i<lines.length;i++){
      const cols=splitCSV(lines[i]);
      const row={}; h.forEach((k,ix)=>row[k]=cols[ix]??"");
      const amt = Number(row.amount);
      out.push({
        id: row.id || uid(),
        date: row.date,
        monthKey: row.monthKey || monthKeyFromDate(row.date),
        type: row.type === "income" ? "income" : "expense",
        personId: row.personId || "",
        categoryId: row.categoryId || "",
        amount: Number.isFinite(amt) ? amt : 0,
        note: row.note || ""
      });
    }
    return out;
  };

  const downloadText=(name,text)=>{
    const blob=new Blob([text],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url; a.download=name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),800);
  };

  const computeMonth=(m)=>{
    const tx=txForMonth(m);
    const incomes=tx.filter(t=>t.type==="income");
    const expenses=tx.filter(t=>t.type==="expense");
    const incT=sum(incomes.map(t=>t.amount));
    const expT=sum(expenses.map(t=>t.amount));
    const people=listPeople();
    const cats=listCats();

    const incBy=people.map(p=>({
      id:p.id,name:p.name,
      income:sum(incomes.filter(t=>t.personId===p.id).map(t=>t.amount))
    })).sort((a,b)=>b.income-a.income);

    const expBy=cats.map(c=>({
      id:c.id,name:c.name,
      expense:sum(expenses.filter(t=>t.categoryId===c.id).map(t=>t.amount)),
      count:expenses.filter(t=>t.categoryId===c.id).length
    })).filter(x=>x.expense>0||x.count>0).sort((a,b)=>b.expense-a.expense);

    const freqCat=expBy.slice().sort((a,b)=>b.count-a.count);

    const notes={};
    tx.forEach(t=>{
      const n=(t.note||"").trim();
      if(!n) return;
      const k=n.toLowerCase();
      notes[k]=(notes[k]||0)+1;
    });
    const topNotes=Object.entries(notes).map(([note,count])=>({note,count}))
      .sort((a,b)=>b.count-a.count).slice(0,5);

    const budget=getBudget(m);
    const suggestions=[];
    if(budget>0){
      const pct=expT/budget;
      if(pct>=1) suggestions.push({icon:"🚨",key:"sug_over_budget",extra:`${fmtCLP(expT)} / ${fmtCLP(budget)}`});
      else if(pct>=0.85) suggestions.push({icon:"⚠️",key:"sug_close_budget",extra:`${Math.round(pct*100)}%`});
      else suggestions.push({icon:"✅",key:"sug_ok_budget",extra:`${Math.round(pct*100)}%`});
    }else{
      suggestions.push({icon:"🎯",key:"sug_set_budget",extra:""});
    }

    if(expBy.length){
      const top=expBy[0];
      suggestions.push({icon:"📌",key:"sug_top_cat",extra:`${top.name} (${fmtCLP(top.expense)})`});
      const superC=expBy.find(c=>/super|supermercado/i.test(c.name));
      if(superC && incT>0){
        const p=superC.expense/incT;
        if(p>0.25) suggestions.push({icon:"🛒",key:"sug_super_high",extra:`${Math.round(p*100)}%`});
      }
    }else{
      suggestions.push({icon:"🧾",key:"sug_no_expenses_yet",extra:""});
    }

    const debt=expBy.find(c=>/deuda/i.test(c.name));
    if(debt && debt.expense>0) suggestions.push({icon:"📉",key:"sug_debt_track",extra:fmtCLP(debt.expense)});

    return {m,incT,expT,balance:incT-expT,incBy,expBy,freqCat,topNotes,suggestions,budget,tx};
  };

  const setText=(id,txt)=>{const el=document.getElementById(id); if(el) el.textContent=txt;};

  const countUp=(el, target, prefix="$")=>{
    const n = Number(target)||0;
    const duration=620;
    const start=0;
    const t0=performance.now();
    function tick(now){
      const p=Math.min(1,(now-t0)/duration);
      const eased=1-Math.pow(1-p,3);
      const val=start+(n-start)*eased;
      el.textContent = prefix ? fmtCLP(val) : String(Math.round(val));
      if(p<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  };

  const renderDashboard=(m)=>{
    const d=computeMonth(m);

    const elInc=document.getElementById("kpiIncome");
    const elExp=document.getElementById("kpiExpense");
    const elBal=document.getElementById("kpiBalance");
    if(elInc) countUp(elInc, d.incT, "$");
    if(elExp) countUp(elExp, d.expT, "$");
    if(elBal) countUp(elBal, d.balance, "$");

    setText("kpiIncomeSub",monthLabel(m));
    setText("kpiExpenseSub",d.budget>0?`${fmtCLP(d.budget)} presupuesto`:"—");
    setText("kpiBalanceSub",d.budget>0?`${Math.round((d.expT/d.budget)*100)}% del presupuesto`:"—");

    let topName="—",topSub="—";
    if(d.freqCat.length){ topName=d.freqCat[0].name; topSub=`${d.freqCat[0].count} veces`; }
    else if(d.topNotes.length){ topName=d.topNotes[0].note; topSub=`${d.topNotes[0].count} veces`; }
    setText("kpiTop",topName); setText("kpiTopSub",topSub);

    const catList=document.getElementById("catList");
    catList.innerHTML="";
    const maxExp=Math.max(1,...d.expBy.map(x=>x.expense));
    if(!d.expBy.length){
      catList.innerHTML=`<div class="notice">🧾 <span data-i18n="no_cat_yet">Aún no hay gastos registrados este mes.</span></div>`;
    }else{
      d.expBy.forEach(c=>{
        const pct=Math.round((c.expense/maxExp)*100);
        const line=document.createElement("div"); line.className="item pop";
        line.innerHTML=`
          <div class="left" style="min-width:0;flex:1">
            <div class="name">${esc(c.name)}</div>
            <div class="meta">${c.count} movs · ${pct}%</div>
            <div class="progress" aria-hidden="true"><div style="width:0%"></div></div>
          </div>
          <div style="text-align:right;min-width:140px">
            <div style="font-weight:900">${fmtCLP(c.expense)}</div>
            <div class="tag out">gasto</div>
          </div>`;
        catList.appendChild(line);
        const bar=line.querySelector(".progress>div");
        requestAnimationFrame(()=>anime({targets:bar, width:["0%",""+pct+"%"], duration:680, easing:"easeOutExpo"}));
      });
    }

    const incWrap=document.getElementById("incomePeople");
    incWrap.innerHTML="";
    const maxInc=Math.max(1,...d.incBy.map(x=>x.income));
    if(!d.incBy.length || d.incT===0){
      incWrap.innerHTML=`<div class="notice">👤 <span data-i18n="no_income_yet">Aún no hay ingresos (sueldos) este mes.</span></div>`;
    }else{
      d.incBy.forEach(p=>{
        const pct=Math.round((p.income/maxInc)*100);
        const line=document.createElement("div"); line.className="item pop";
        line.innerHTML=`
          <div class="left" style="min-width:0;flex:1">
            <div class="name">${esc(p.name)}</div>
            <div class="meta">${pct}%</div>
            <div class="progress" aria-hidden="true"><div style="width:0%"></div></div>
          </div>
          <div style="text-align:right;min-width:140px">
            <div style="font-weight:900">${fmtCLP(p.income)}</div>
            <div class="tag in">ingreso</div>
          </div>`;
        incWrap.appendChild(line);
        const bar=line.querySelector(".progress>div");
        requestAnimationFrame(()=>anime({targets:bar, width:["0%",""+pct+"%"], duration:680, easing:"easeOutExpo"}));
      });
    }

    const most=document.getElementById("mostUsed");
    most.innerHTML="";
    const blocks=[];
    if(d.freqCat.length) blocks.push({title:"📦 Categorías",rows:d.freqCat.slice(0,5).map(x=>`${x.name} — ${x.count}x`)});
    if(d.topNotes.length) blocks.push({title:"🏷️ Notas",rows:d.topNotes.map(x=>`${x.note} — ${x.count}x`)});
    if(!blocks.length){
      most.innerHTML=`<div class="notice">⭐ <span data-i18n="no_most_used">Aún no hay suficiente información para “más usado”.</span></div>`;
    }else{
      blocks.forEach(b=>{
        const box=document.createElement("div"); box.className="notice pop";
        box.innerHTML=`<strong>${b.title}</strong><div style="margin-top:8px">${b.rows.map(r=>`• ${esc(r)}`).join("<br/>")}</div>`;
        most.appendChild(box);
      });
    }

    const sug=document.getElementById("suggestions");
    sug.innerHTML="";
    d.suggestions.forEach(s=>{
      const div=document.createElement("div"); div.className="notice pop";
      div.innerHTML=`<strong>${s.icon}</strong> <span data-i18n="${s.key}"></span> ${s.extra?`<span class="tag" style="margin-left:8px">${esc(s.extra)}</span>`:""}`;
      sug.appendChild(div);
    });

    const tb=document.getElementById("txTable");
    tb.innerHTML="";
    const pMap=new Map(listPeople().map(x=>[x.id,x]));
    const cMap=new Map(listCats().map(x=>[x.id,x]));
    const tx=d.tx.slice().sort((a,b)=>(a.date||"").localeCompare(b.date||""));
    if(!tx.length){
      tb.innerHTML=`<tr><td colspan="6" style="color:var(--muted)" data-i18n="no_tx">Sin transacciones en este mes.</td></tr>`;
    }else{
      tx.forEach(t=>{
        const tr=document.createElement("tr");
        const who=t.type==="income"?(pMap.get(t.personId)?.name||"—"):(cMap.get(t.categoryId)?.name||"—");
        const tag=t.type==="income"?`<span class="tag in">ingreso</span>`:`<span class="tag out">gasto</span>`;
        tr.innerHTML=`
          <td>${esc(t.date||"")}</td>
          <td>${tag}</td>
          <td>${esc(who)}</td>
          <td>${esc(t.note||"")}</td>
          <td style="font-weight:900">${fmtCLP(t.amount)}</td>
          <td>
            <button class="btn small" data-act="edit" data-id="${t.id}">✏️</button>
            <button class="btn small danger" data-act="del" data-id="${t.id}">🗑️</button>
          </td>`;
        tb.appendChild(tr);
      });
    }

    tb.querySelectorAll("button[data-act]").forEach(b=>{
      b.onclick=()=>{
        const id=b.getAttribute("data-id"), act=b.getAttribute("data-act");
        if(act==="del"){
          const rowBtn=b;
          anime({targets:rowBtn.closest("tr"), opacity:[1,0], translateX:[0,12], duration:220, easing:"easeOutQuad", complete:()=>{
            saveTx(listTx().filter(x=>x.id!==id));
            renderDashboard(m);
          }});
          speak("Eliminado");
        }
        if(act==="edit") location.href=`registro.html#edit=${encodeURIComponent(id)}`;
      };
    });

    window.I18N?.apply();

    // Entrance micro-anim
    anime({targets:".pop", opacity:[0,1], translateY:[8,0], duration:420, easing:"easeOutQuad", stagger:18});
  };

  const initDashboard=()=>{
    ensureSeed(); bindGlobalControls(); window.__micro?.bindRipples(); window.__micro?.floatBadge();

    const monthPick=document.getElementById("monthPick");
    const now=new Date();
    const def=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
    monthPick.value=def;

    const budgetLimit=document.getElementById("budgetLimit");
    budgetLimit.value=getBudget(def)?String(getBudget(def)):"";

    const update=()=>{
      const m=monthPick.value||def;
      budgetLimit.value=getBudget(m)?String(getBudget(m)):"";
      renderDashboard(m);
    };
    monthPick.onchange=()=>{update(); speak("Mes");};

    document.getElementById("btnQuickAdd")?.addEventListener("click",()=>location.href="registro.html");
    document.getElementById("btnSaveBudget")?.addEventListener("click",()=>{
      const m=monthPick.value||def;
      const amt=Number(String(budgetLimit.value||"").replace(/[^\d]/g,""));
      setBudget(m, Number.isFinite(amt)?amt:0);
      anime({targets:"#budgetLimit", translateX:[0,-4], duration:90, easing:"easeOutQuad", complete:()=>anime({targets:"#budgetLimit", translateX:[-4,0], duration:90, easing:"easeOutQuad"})});
      renderDashboard(m); speak("Presupuesto guardado");
    });

    document.getElementById("btnExport")?.addEventListener("click",()=>{
      const csv=toCSV(listTx());
      const d=new Date();
      const stamp=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}`;
      downloadText(`finanzas_transacciones_${stamp}.csv`, csv);
      speak("Exportado");
      anime({targets:"#btnExport", scale:[1,1.04], duration:160, easing:"easeOutQuad", complete:()=>anime({targets:"#btnExport", scale:[1.04,1], duration:160, easing:"easeOutQuad"})});
    });

    document.getElementById("fileImport")?.addEventListener("change",async(ev)=>{
      const file=ev.target.files?.[0]; if(!file) return;
      const text=await file.text();
      const incoming=parseCSV(text);
      const current=listTx();
      const map=new Map(current.map(r=>[r.id,r]));
      incoming.forEach(r=>map.set(r.id,r));
      const merged=Array.from(map.values()).sort((a,b)=>(a.date||"").localeCompare(b.date||""));
      saveTx(merged);
      renderDashboard(monthPick.value||def); speak("Importado");
      ev.target.value="";
    });

    document.getElementById("btnClearMonth")?.addEventListener("click",()=>{
      const m=monthPick.value||def;
      anime({targets:"#txTable", opacity:[1,0.3], duration:160, easing:"easeOutQuad"});
      saveTx(listTx().filter(t=>t.monthKey!==m));
      renderDashboard(m); speak("Mes borrado");
    });

    // Page entrance
    anime({targets:".card,.kpi", opacity:[0,1], translateY:[10,0], duration:520, easing:"easeOutQuad", stagger:22});

    update();
  };

  const initRegister=()=>{
    ensureSeed(); bindGlobalControls(); window.__micro?.bindRipples(); window.__micro?.floatBadge();

    const txDate=document.getElementById("txDate");
    const txType=document.getElementById("txType");
    const wrapPerson=document.getElementById("wrapPerson");
    const wrapCategory=document.getElementById("wrapCategory");
    const txPerson=document.getElementById("txPerson");
    const txCategory=document.getElementById("txCategory");
    const txNote=document.getElementById("txNote");
    const txAmount=document.getElementById("txAmount");
    const peopleList=document.getElementById("peopleList");
    const categoryList=document.getElementById("categoryList");
    const newCat=document.getElementById("newCat");
    const dlg=document.getElementById("dlgPerson");
    const personName=document.getElementById("personName");

    const today=new Date();
    txDate.value=`${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

    const toggle=()=>{
      const inc=txType.value==="income";
      wrapPerson.style.display=inc?"block":"none";
      wrapCategory.style.display=inc?"none":"block";
      anime({targets:inc?wrapPerson:wrapCategory, opacity:[0,1], translateY:[8,0], duration:260, easing:"easeOutQuad"});
    };
    txType.onchange=()=>{toggle(); speak(txType.value==="income"?"Ingreso":"Gasto");};

    const refresh=()=>{
      txPerson.innerHTML="";
      listPeople().forEach(p=>{
        const o=document.createElement("option"); o.value=p.id; o.textContent=p.name; txPerson.appendChild(o);
      });
      txCategory.innerHTML="";
      listCats().forEach(c=>{
        const o=document.createElement("option"); o.value=c.id; o.textContent=c.name; txCategory.appendChild(o);
      });
      renderManage();
      window.I18N?.apply();
    };

    const getEditId=()=>{
      const m=location.hash.match(/edit=([^&]+)/);
      return m?decodeURIComponent(m[1]):"";
    };

    const loadEdit=()=>{
      const id=getEditId(); if(!id) return;
      const t=listTx().find(x=>x.id===id); if(!t) return;
      txDate.value=t.date||txDate.value;
      txType.value=t.type||"expense";
      toggle();
      if(t.type==="income") txPerson.value=t.personId||txPerson.value;
      else txCategory.value=t.categoryId||txCategory.value;
      txNote.value=t.note||"";
      txAmount.value=String(t.amount||"");
      speak("Editando");
    };

    const parseAmt=()=>Number(String(txAmount.value||"").replace(/[^\d]/g,""))||0;

    const reset=()=>{
      txType.value="income";
      toggle();
      txNote.value="";
      txAmount.value="";
      txDate.focus();
    };

    document.getElementById("btnReset").onclick=reset;

    document.getElementById("btnSaveTx").onclick=()=>{
      const date=txDate.value;
      const m=monthKeyFromDate(date);
      const type=txType.value==="income"?"income":"expense";
      const amount=parseAmt();
      const note=(txNote.value||"").trim();
      if(!date||!m) return alert("Fecha inválida.");
      if(amount<=0) return alert("Ingresa un monto mayor a 0.");

      const editId=getEditId();
      const row={
        id: editId || uid(),
        date, monthKey:m, type,
        personId: type==="income" ? (txPerson.value||"") : "",
        categoryId: type==="expense" ? (txCategory.value||"") : "",
        amount, note
      };

      const all=listTx();
      const ix=all.findIndex(x=>x.id===row.id);
      if(ix>=0) all[ix]=row; else all.push(row);
      all.sort((a,b)=>(a.date||"").localeCompare(b.date||""));
      saveTx(all);

      if(editId) location.hash="";
      anime({targets:"#btnSaveTx", scale:[1,1.05], duration:160, easing:"easeOutQuad", complete:()=>anime({targets:"#btnSaveTx", scale:[1.05,1], duration:160, easing:"easeOutQuad"})});
      reset(); speak("Guardado");
    };

    document.getElementById("btnAddCategory").onclick=()=>{
      const name=(newCat.value||"").trim();
      if(!name) return;
      const cats=listCats();
      if(cats.some(c=>c.name.toLowerCase()===name.toLowerCase())){ newCat.value=""; return; }
      cats.push({id:uid(),name});
      setJSON(LS.CATS,cats);
      newCat.value="";
      refresh(); speak("Categoría agregada");
    };

    document.getElementById("btnAddPerson").onclick=()=>{
      personName.value="";
      dlg.showModal();
      setTimeout(()=>personName.focus(),50);
    };
    document.getElementById("btnPersonCancel").onclick=()=>dlg.close();

    document.getElementById("btnPersonSave").onclick=()=>{
      const name=(personName.value||"").trim();
      if(!name) return;
      const people=listPeople();
      if(people.some(p=>p.name.toLowerCase()===name.toLowerCase())){ dlg.close(); return; }
      people.push({id:uid(),name});
      setJSON(LS.PEOPLE,people);
      dlg.close();
      refresh(); speak("Persona agregada");
    };

    const renderManage=()=>{
      peopleList.innerHTML="";
      listPeople().forEach(p=>{
        const div=document.createElement("div"); div.className="item pop";
        div.innerHTML=`<div class="left"><div class="name">👤 ${esc(p.name)}</div><div class="meta">Ingreso (sueldo)</div></div><div><button class="btn small danger" data-del-person="${p.id}">🗑️</button></div>`;
        peopleList.appendChild(div);
      });

      categoryList.innerHTML="";
      listCats().forEach(c=>{
        const div=document.createElement("div"); div.className="item pop";
        div.innerHTML=`<div class="left"><div class="name">🏷️ ${esc(c.name)}</div><div class="meta">Categoría de gastos</div></div><div><button class="btn small danger" data-del-cat="${c.id}">🗑️</button></div>`;
        categoryList.appendChild(div);
      });

      peopleList.querySelectorAll("button[data-del-person]").forEach(b=>{
        b.onclick=()=>{
          const id=b.getAttribute("data-del-person");
          anime({targets:b.closest(".item"), opacity:[1,0], translateX:[0,10], duration:180, easing:"easeOutQuad", complete:()=>{
            setJSON(LS.PEOPLE,listPeople().filter(x=>x.id!==id));
            saveTx(listTx().map(t=>t.personId===id?{...t,personId:""}:t));
            refresh();
          }});
          speak("Persona eliminada");
        };
      });

      categoryList.querySelectorAll("button[data-del-cat]").forEach(b=>{
        b.onclick=()=>{
          const id=b.getAttribute("data-del-cat");
          anime({targets:b.closest(".item"), opacity:[1,0], translateX:[0,10], duration:180, easing:"easeOutQuad", complete:()=>{
            setJSON(LS.CATS,listCats().filter(x=>x.id!==id));
            saveTx(listTx().map(t=>t.categoryId===id?{...t,categoryId:""}:t));
            refresh();
          }});
          speak("Categoría eliminada");
        };
      });

      anime({targets:".pop", opacity:[0,1], translateY:[8,0], duration:360, easing:"easeOutQuad", stagger:16});
    };

    refresh();
    toggle();
    loadEdit();

    anime({targets:".card", opacity:[0,1], translateY:[12,0], duration:520, easing:"easeOutQuad", stagger:20});
  };

  window.Finanzas={initDashboard,initRegister};
})();