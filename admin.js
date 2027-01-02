// JS SignalCraft - Server Admin Panel - admin.js
let API = localStorage.getItem("JS_SERVER_URL") || "";
let token = "";
if(API) document.getElementById("serverUrl").value = API;

function saveUrl(){
  API = document.getElementById("serverUrl").value.trim();
  if(!API){ alert("Server URL din!"); return; }
  localStorage.setItem("JS_SERVER_URL", API);
  alert("Server Jukto Hoise - JS SignalCraft!");
}
async function login(){
  if(!API){ alert("Age Server URL din!"); return; }
  let email = document.getElementById("email").value.trim();
  let pass = document.getElementById("pass").value.trim();
  if(!email || !pass){ alert("Gmail + Password din!"); return; }
  try{
    let r = await fetch(API + "/api/admin-login", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ email, pass }) });
    let d = await r.json();
    if(!d.success){ alert(d.error); return; }
    token = d.token;
    document.getElementById("panel").style.display = "block";
    alert("Server Admin Login Hoise!");
    loadData();
  }catch(e){ alert("Server connect hocche na!"); }
}
async function loadData(){
  if(!token) return;
  try{
    let r = await fetch(API + "/api/admin-data", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ token }) });
    let d = await r.json();
    if(!d.success){ alert(d.error); return; }
    // Settings - Input e bosano!
    document.getElementById("paidPrice").value = d.settings.paidPriceMonthly;
    document.getElementById("apiPrice").value = d.settings.apiPriceMonthly;
    document.getElementById("freeLimit").value = d.settings.freeLimitPerDay;
    document.getElementById("bkash").value = d.settings.paymentBkash;
    document.getElementById("nagad").value = d.settings.paymentNagad;
    document.getElementById("bankName").value = d.settings.paymentBankName;
    document.getElementById("bankAcc").value = d.settings.paymentBankAccount;
    document.getElementById("bankHolder").value = d.settings.paymentBankHolder;
    document.getElementById("musicOn").value = String(d.settings.musicOn);
    document.getElementById("voiceOn").value = String(d.settings.voiceOn);
    document.getElementById("videoOn").value = String(d.settings.videoOn);

    // Payments!
    let payHtml = "";
    if(!d.payments.length) payHtml = "Kono Payment Request nai!";
    d.payments.forEach(p=>{
      payHtml += "ID: "+p.id+"\nEmail: "+p.email+"\nMethod: "+p.method+" | Trx: "+p.trxId+" | Num: "+p.senderNumber+"\nStatus: "+p.status+"\n";
      if(p.status==="pending"){
        payHtml += "[Approve korle - Paid hobe!]\n";
      }
      payHtml += "----\n";
    });
    document.getElementById("payments").innerText = payHtml;
    // Payments e Approve button - alada kore - prompt diye!
    window._payments = d.payments;

    // Users + Logs!
    let logHtml = "USERS ("+d.users.length+" jon):\n";
    d.users.forEach(u=>{ logHtml += "- "+u.email+" | Paid: "+(u.isPaid?"YES":"NO")+" | FreeUsed: "+u.freeUsed+"\n"; });
    logHtml += "\nBLOCKED IP ("+d.blockedIps.length+"): "+d.blockedIps.join(", ")+"\n\nLOGS:\n";
    d.logs.slice(-30).forEach(l=>{ logHtml += l.time.slice(11,19)+" - "+l.msg+"\n"; });
    document.getElementById("logs").innerText = logHtml;

    // Payment Approve - Prompt!
    // Admin chaile - Pay ID likhe Approve korte parbe!
  }catch(e){ alert("Data load hocche na!"); }
}
async function saveSettings(){
  let settings = {
    paidPriceMonthly: Number(document.getElementById("paidPrice").value),
    apiPriceMonthly: Number(document.getElementById("apiPrice").value),
    freeLimitPerDay: Number(document.getElementById("freeLimit").value),
    paymentBkash: document.getElementById("bkash").value.trim(),
    paymentNagad: document.getElementById("nagad").value.trim(),
    paymentBankName: document.getElementById("bankName").value.trim(),
    paymentBankAccount: document.getElementById("bankAcc").value.trim(),
    paymentBankHolder: document.getElementById("bankHolder").value.trim(),
    musicOn: document.getElementById("musicOn").value==="true",
    voiceOn: document.getElementById("voiceOn").value==="true",
    videoOn: document.getElementById("videoOn").value==="true"
  };
  let r = await fetch(API + "/api/admin-save-settings", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ token, settings }) });
  let d = await r.json();
  alert(d.success ? "Settings Save Hoise!" : d.error);
}
async function changePass(){
  let oldPass = document.getElementById("oldPass").value;
  let newPass = document.getElementById("newPass").value;
  let r = await fetch(API + "/api/admin-change-pass", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ token, oldPass, newPass }) });
  let d = await r.json();
  alert(d.success ? d.message : d.error);
}
async function approvePay(){
  let payId = prompt("Pay ID din - Payments e dekhun:");
  if(!payId) return;
  let r = await fetch(API + "/api/admin-payment-action", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ token, payId, action:"approve" }) });
  let d = await r.json(); alert(d.success ? d.message : d.error); loadData();
}
async function blockIp(){
  let ip = document.getElementById("blockIp").value.trim();
  if(!ip){ alert("IP din!"); return; }
  let r = await fetch(API + "/api/admin-block-ip", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ token, ip, action:"block" }) });
  let d = await r.json(); alert("IP Block Hoise!"); loadData();
}
async function unblockIp(){
  let ip = document.getElementById("blockIp").value.trim();
  if(!ip){ alert("IP din!"); return; }
  let r = await fetch(API + "/api/admin-block-ip", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ token, ip, action:"unblock" }) });
  let d = await r.json(); alert("IP Unblock Hoise!"); loadData();
}
// Payment Approve er jonno - Extra button - prompt diye!
// Admin - Payments dekhe - Pay ID copy kore - Approve korte parbe!
setInterval(()=>{ if(token) loadData(); }, 60000);