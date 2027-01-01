// JS Eva - Admin Panel JS - FINAL - Ekhane Server Jukto Korben!
let API = localStorage.getItem("EVA_SERVER_URL") || "https://js-signalcraft-server.onrender.com";
document.addEventListener("DOMContentLoaded", () => {
  const el = document.getElementById("serverUrl");
  if (el) el.value = API;
});
let adminEmail = "";

function saveUrl(){
  const v = document.getElementById("serverUrl").value.trim();
  if(!v){ alert("Server URL din!"); return; }
  API = v.replace(/\/$/, "");
  localStorage.setItem("EVA_SERVER_URL", API);
  alert("Server Jukto Hoise! - " + API);
}

async function login(){
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("pass").value;
  if(!email || !password){ alert("Gmail + Password lagbe!"); return; }
  try{
    const r = await fetch(API + "/api/admin-login", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ email, password }) });
    const d = await r.json();
    if(d.success){ adminEmail = email; document.getElementById("panel").style.display="block"; alert("Welcome Ostad!"); loadData(); }
    else alert(d.error || "Login Vul!");
  }catch(e){ alert("Server Connect Hocche Na! URL Check Koren! - " + e.message); }
}

async function loadData(){
  try{
    const s = await (await fetch(API + "/api/admin-settings")).json();
    const st = s.settings || {};
    document.getElementById("paidPrice").value = st.paidPriceMonthly || 499;
    document.getElementById("apiPrice").value = st.apiPriceMonthly || 999;
    document.getElementById("freeLimit").value = st.freeLimitPerDay || 6;
    document.getElementById("bkash").value = st.paymentBkash || "";
    document.getElementById("nagad").value = st.paymentNagad || "";
    document.getElementById("bankName").value = st.paymentBankName || "";
    document.getElementById("bankAcc").value = st.paymentBankAccount || "";
    document.getElementById("bankHolder").value = st.paymentBankHolder || "";

    const p = await (await fetch(API + "/api/payments")).json();
    let html = "";
    if(!p.payments || p.payments.length===0) html = "Kono Payment Request nai!";
    else {
      for(const x of p.payments){
        html += "ID: " + x.id + " | Email: " + x.email + " | Method: " + x.method + " | TrxID: " + x.trxId + " | Status: " + x.status + "\n";
        html += "<button onclick=\"approvePay('" + x.id + "')\">Approve ✅</button> <button onclick=\"rejectPay('" + x.id + "')\">Reject ❌</button>\n\n";
      }
    }
    document.getElementById("payments").innerHTML = html;

    const l = await (await fetch(API + "/api/admin-logs")).json();
    document.getElementById("logs").innerText = "Blocked: " + JSON.stringify(l.blocked) + "\n\nUsers:\n" + JSON.stringify(l.users, null, 2) + "\n\nLogs:\n" + JSON.stringify(l.logs, null, 2);
  }catch(e){ alert("Load Vul! - " + e.message); }
}

async function saveSettings(){
  const body = {
    paidPriceMonthly: Number(document.getElementById("paidPrice").value),
    apiPriceMonthly: Number(document.getElementById("apiPrice").value),
    freeLimitPerDay: Number(document.getElementById("freeLimit").value),
    paymentBkash: document.getElementById("bkash").value,
    paymentNagad: document.getElementById("nagad").value,
    paymentBankName: document.getElementById("bankName").value,
    paymentBankAccount: document.getElementById("bankAcc").value,
    paymentBankHolder: document.getElementById("bankHolder").value
  };
  const r = await fetch(API + "/api/admin-settings", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(body) });
  const d = await r.json();
  alert(d.success ? "Settings Save Hoise!" : "Vul!");
}

async function changePass(){
  const oldPassword = document.getElementById("oldPass").value;
  const newPassword = document.getElementById("newPass").value;
  if(!newPassword || newPassword.length < 8){ alert("Notun Password 8+!"); return; }
  const r = await fetch(API + "/api/admin-change-password", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ email: adminEmail, oldPassword, newPassword }) });
  const d = await r.json();
  alert(d.success ? d.message : d.error);
}

async function approvePay(payId){
  const r = await fetch(API + "/api/payment-approve", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ payId }) });
  const d = await r.json();
  alert(d.success ? d.message : d.error);
  loadData();
}

async function rejectPay(payId){
  await fetch(API + "/api/payment-reject", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ payId }) });
  alert("Reject Hoise!");
  loadData();
}

async function blockIp(){
  const ip = document.getElementById("blockIp").value;
  if(!ip){ alert("IP din!"); return; }
  await fetch(API + "/api/admin-block-ip", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ ip }) });
  alert("IP Block Hoise!");
  loadData();
}

async function unblockIp(){
  const ip = document.getElementById("blockIp").value;
  if(!ip){ alert("IP din!"); return; }
  await fetch(API + "/api/admin-unblock-ip", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ ip }) });
  alert("IP Unblock Hoise!");
  loadData();
}