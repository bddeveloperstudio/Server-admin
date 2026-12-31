// SignalCraft Admin - Central Hub v7.0 - 3 Files: admin.html + admin.css + admin.js
let COMPANY_SERVER = localStorage.getItem("sc_server") || "https://js-signalcraft-server.onrender.com";
let ADMIN_KEY = "SignalCraft-Ostad-2026-Secret-Key";
document.getElementById("serverUrl").value = COMPANY_SERVER;

function saveServer(){ COMPANY_SERVER=document.getElementById("serverUrl").value.trim(); localStorage.setItem("sc_server",COMPANY_SERVER); alert("Server URL Save Hoise!"); loadAll(); }
function showTab(id,btn){ document.querySelectorAll(".panel .card").forEach(c=>c.style.display="none"); document.getElementById("tab-"+id).style.display="block"; document.querySelectorAll(".tabs button").forEach(b=>b.classList.remove("active")); btn.classList.add("active"); if(id==="features") loadFeatures(); if(id==="division") loadDivisions(); if(id==="platform") loadPlatforms(); if(id==="server") loadServers(); if(id==="payment") loadPayment(); }

async function doLogin(){
  let email=document.getElementById("email").value.trim(), key=document.getElementById("key").value.trim(), pin=document.getElementById("pin").value.trim(), master=document.getElementById("master").value.trim();
  let err=document.getElementById("err");
  if(!email||!key||!pin||!master){ err.innerText="4 ta Dorja-i puron koren Ostad!"; return; }
  err.innerText="Server ke jigges kortesi...";
  try{
    let res=await fetch(COMPANY_SERVER+"/admin-login?email="+encodeURIComponent(email)+"&key="+encodeURIComponent(key)+"&pin="+encodeURIComponent(pin)+"&master="+encodeURIComponent(master));
    let data=await res.json();
    if(data.error){ err.innerText=data.error; return; }
    if(!data.success){ err.innerText="Server bollo - Dorja khulbe na!"; return; }
    localStorage.setItem("signalcraft_admin","yes"); localStorage.setItem("sc_token",data.token||"");
    document.getElementById("loginBox").style.display="none"; document.getElementById("adminPanel").style.display="block"; loadAll();
  }catch(e){ err.innerText="Server Offline! Render e Deploy den!"; }
}
async function loadAll(){
  try{ let r=await fetch(COMPANY_SERVER+"/api/stats"); let d=await r.json();
    document.getElementById("sVisits").innerText=d.visits||0; document.getElementById("sTools").innerText=d.toolsUsed||0;
    document.getElementById("sPlat").innerText=d.platforms||0; document.getElementById("sServ").innerText=d.servers||0;
    document.getElementById("sDiv").innerText=d.divisions||0; document.getElementById("sBlock").innerText=d.blockedIPs||0;
    document.getElementById("srvStatus").innerText="Server: Live ✅";
  }catch(e){ document.getElementById("srvStatus").innerText="Server: Offline ❌"; }
  loadDivisions(); loadPlatforms(); loadServers(); loadFeatures();
}
async function addDivision(){
  let id=document.getElementById("divId").value.trim(), name=document.getElementById("divName").value.trim(), icon=document.getElementById("divIcon").value.trim(), desc=document.getElementById("divDesc").value.trim();
  if(!id||!name) return alert("ID + Name lagbe!");
  let r=await fetch(COMPANY_SERVER+"/api/division-add",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":ADMIN_KEY},body:JSON.stringify({id,name,icon,type:"custom",desc})});
  let d=await r.json(); alert(d.message||d.error); loadDivisions();
}
async function loadDivisions(){ try{ let r=await fetch(COMPANY_SERVER+"/api/divisions"); let d=await r.json(); document.getElementById("divList").innerHTML=(d.divisions||[]).map(x=>`<div class="row"><span>${x.icon} ${x.name} - ${x.id}</span><span class="${x.enabled?'on':'off'}">${x.enabled?'ON ✅':'OFF ❌'}</span></div>`).join("")||"Kono Division nai!"; }catch(e){} }
async function addPlatform(){
  let id=document.getElementById("platId").value.trim(), name=document.getElementById("platName").value.trim(), url=document.getElementById("platUrl").value.trim();
  if(!id||!name) return alert("ID + Name lagbe!");
  let r=await fetch(COMPANY_SERVER+"/api/platform-add",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":ADMIN_KEY},body:JSON.stringify({id,name,url,type:"website"})});
  let d=await r.json(); if(d.key) alert("Platform Connected! Key: "+d.key+" - Copy kore rakhen!"); else alert(d.error||"Hoise!"); loadPlatforms();
}
async function loadPlatforms(){ try{ let r=await fetch(COMPANY_SERVER+"/api/platforms"); let d=await r.json(); document.getElementById("platList").innerHTML=(d.platforms||[]).map(x=>`<div class="row"><span>🌐 ${x.name} - ${x.id}</span><span class="on">Connected ✅</span></div>`).join(""); }catch(e){} }
async function addServer(){
  let id=document.getElementById("servId").value.trim(), name=document.getElementById("servName").value.trim(), url=document.getElementById("servUrl").value.trim();
  if(!id||!url) return alert("ID + URL lagbe!");
  let r=await fetch(COMPANY_SERVER+"/api/server-add",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":ADMIN_KEY},body:JSON.stringify({id,name,url,type:"extra"})});
  let d=await r.json(); alert(d.message||d.error); loadServers();
}
async function loadServers(){ try{ let r=await fetch(COMPANY_SERVER+"/api/servers"); let d=await r.json(); document.getElementById("servList").innerHTML=(d.servers||[]).map(x=>`<div class="row"><span>🖥️ ${x.name} - ${x.id}</span><span class="on">${x.status} ✅</span></div>`).join(""); }catch(e){} }
async function loadFeatures(){ try{ let r=await fetch(COMPANY_SERVER+"/api/features"); let d=await r.json(); let f=d.features||{}; document.getElementById("featList").innerHTML=Object.keys(f).map(k=>`<div class="row"><span>${k}</span><button class="btn2" onclick="toggleFeat('${k}',${!f[k]})">${f[k]?'ON ✅ - OFF Koren':'OFF ❌ - ON Koren'}</button></div>`).join(""); }catch(e){} }
async function toggleFeat(feature, enabled){ await fetch(COMPANY_SERVER+"/api/feature-toggle",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":ADMIN_KEY},body:JSON.stringify({feature,enabled})}); loadFeatures(); }
async function askAI(){ let q=document.getElementById("aiQ").value.trim(); if(!q) return alert("Proshno likhen!"); document.getElementById("aiAns").innerText="AI vabtese..."; let r=await fetch(COMPANY_SERVER+"/api/ai-ask",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q})}); let d=await r.json(); document.getElementById("aiAns").innerText=d.answer; }
async function trainAI(){ let q=document.getElementById("trainQ").value.trim(), a=document.getElementById("trainA").value.trim(); if(!q||!a) return alert("Proshno + Uttor lagbe!"); let r=await fetch(COMPANY_SERVER+"/api/ai-train",{method:"POST",headers:{"Content-Type":"application/json","x-api-key":ADMIN_KEY},body:JSON.stringify({question:q,answer:a})}); let d=await r.json(); alert(d.message||d.error); }
async function loadGuardian(){ let r=await fetch(COMPANY_SERVER+"/api/guardian-report",{headers:{"x-api-key":ADMIN_KEY}}); let d=await r.json(); document.getElementById("guardianOut").innerText=JSON.stringify(d,null,2); }
async function loadLogs(){ let r=await fetch(COMPANY_SERVER+"/api/logs",{headers:{"x-api-key":ADMIN_KEY}}); let d=await r.json(); document.getElementById("logsOut").innerText=JSON.stringify(d,null,2); }
async function downloadBackup(){ let r=await fetch(COMPANY_SERVER+"/api/backup",{headers:{"x-api-key":ADMIN_KEY}}); let d=await r.json(); let blob=new Blob([JSON.stringify(d,null,2)],{type:"application/json"}); let a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download="signalcraft-backup-"+Date.now()+".json"; a.click(); alert("Backup Download Hoise!"); }

// PAYMENT GATEWAY
function loadPayment(){
  document.getElementById("bkashNum").value=localStorage.getItem("sc_bkash")||"";
  document.getElementById("nagadNum").value=localStorage.getItem("sc_nagad")||"";
  document.getElementById("stripeKey").value=localStorage.getItem("sc_stripe")||"";
  let on=localStorage.getItem("sc_pay_on")||"off"; document.getElementById("payOn").value=on;
  document.getElementById("payStatus").innerText=on==="on"?"ON ✅":"OFF ❌"; document.getElementById("payStatus").className=on==="on"?"on":"off";
}
function savePayment(){
  let b=document.getElementById("bkashNum").value.trim(), n=document.getElementById("nagadNum").value.trim(), s=document.getElementById("stripeKey").value.trim(), on=document.getElementById("payOn").value;
  localStorage.setItem("sc_bkash",b); localStorage.setItem("sc_nagad",n); localStorage.setItem("sc_stripe",s); localStorage.setItem("sc_pay_on",on);
  document.getElementById("payMsg").innerText=on==="on" ? "Payment ON Hoise! Ekhon Customer bKash / Nagad e taka pathate parbe!" : "Payment OFF ache! Jokhon dorkar tokhon ON korben!";
  loadPayment();
  if(on==="on") toggleFeat("orders", true);
}
function logout(){ localStorage.removeItem("signalcraft_admin"); location.reload(); }
if(localStorage.getItem("signalcraft_admin")==="yes"){ document.getElementById("loginBox").style.display="none"; document.getElementById("adminPanel").style.display="block"; loadAll(); }