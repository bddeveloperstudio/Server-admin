// JS Eva - Admin Panel JS - v4 FIXED
// Repo: Server Admin Panel Repo
// File: admin.js - admin.html er sathe thakbe!

const API = "https://js-signalcraft-server.onrender.com";
let adminEmail = "";

async function login(){
  let email = document.getElementById("email").value.trim();
  let password = document.getElementById("pass").value;
  if(!email || !password){ alert("Gmail + Password 2tai lagbe!"); return; }
  try{
    let r = await fetch(API + "/api/admin-login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: password })
    });
    let d = await r.json();
    if(d.success){
      adminEmail = email;
      document.getElementById("panel").style.display = "block";
      alert("Welcome Ostad! 2 Dorja Khulse!");
      loadData();
    } else {
      alert(d.error || "Login Vul!");
    }
  }catch(e){ alert("Server er sathe connect hocche na! - " + e.message); }
}

async function loadData(){
  try{
    // 1. Settings
    let s = await (await fetch(API + "/api/admin-settings")).json();
    let st = s.settings || {};
    document.getElementById("paidPrice").value = st.paidPriceMonthly || 499;
    document.getElementById("apiPrice").value = st.apiPriceMonthly || 999;
    document.getElementById("freeLimit").value = st.freeLimitPerDay || 6;
    document.getElementById("bkash").value = st.paymentBkash || "";
    document.getElementById("nagad").value = st.paymentNagad || "";
    document.getElementById("bankName").value = st.paymentBankName || "";
    document.getElementById("bankAcc").value = st.paymentBankAccount || "";
    document.getElementById("bankHolder").value = st.paymentBankHolder || "";
    document.getElementById("musicOn").value = String(st.musicOn);
    document.getElementById("voiceOn").value = String(st.voiceOn);
    document.getElementById("videoOn").value = String(st.videoOn);

    // 2. Payments
    let p = await (await fetch(API + "/api/payments")).json();
    let html = "";
    if(!p.payments || p.payments.length === 0){
      html = "Kono Payment Request nai!";
    } else {
      for(let x of p.payments){
        html += "ID: " + x.id + " | Email: " + x.email + " | Method: " + x.method + " | TrxID: " + x.trxId + " | Amount: " + x.amount + " | Status: " + x.status + "\n";
        html += "<button onclick=\"approvePay('" + x.id + "')\">Approve ✅</button> <button onclick=\"rejectPay('" + x.id + "')\">Reject ❌</button>\n\n";
      }
    }
    document.getElementById("payments").innerHTML = html;

    // 3. Logs
    let l = await (await fetch(API + "/api/admin-logs")).json();
    document.getElementById("logs").innerText = "Blocked IP: " + JSON.stringify(l.blocked) + "\n\nUsers:\n" + JSON.stringify(l.users, null, 2) + "\n\nLogs:\n" + JSON.stringify(l.logs, null, 2);
  }catch(e){ alert("Load korte problem! - " + e.message); }
}

async function saveSettings(){
  let body = {
    paidPriceMonthly: Number(document.getElementById("paidPrice").value),
    apiPriceMonthly: Number(document.getElementById("apiPrice").value),
    freeLimitPerDay: Number(document.getElementById("freeLimit").value),
    paymentBkash: document.getElementById("bkash").value,
    paymentNagad: document.getElementById("nagad").value,
    paymentBankName: document.getElementById("bankName").value,
    paymentBankAccount: document.getElementById("bankAcc").value,
    paymentBankHolder: document.getElementById("bankHolder").value,
    musicOn: document.getElementById("musicOn").value === "true",
    voiceOn: document.getElementById("voiceOn").value === "true",
    videoOn: document.getElementById("videoOn").value === "true"
  };
  let r = await fetch(API + "/api/admin-settings", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify(body) });
  let d = await r.json();
  alert(d.success ? "Settings Save Hoise!" : "Vul!");
}

async function changePass(){
  let oldPassword = document.getElementById("oldPass").value;
  let newPassword = document.getElementById("newPass").value;
  if(!newPassword || newPassword.length < 8){ alert("Notun Password - Minimum 8 okkhor!"); return; }
  let r = await fetch(API + "/api/admin-change-password", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ email: adminEmail, oldPassword: oldPassword, newPassword: newPassword }) });
  let d = await r.json();
  alert(d.success ? d.message : d.error);
}

async function approvePay(payId){
  let r = await fetch(API + "/api/payment-approve", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ payId: payId }) });
  let d = await r.json();
  alert(d.success ? d.message : d.error);
  loadData();
}

async function rejectPay(payId){
  await fetch(API + "/api/payment-reject", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ payId: payId }) });
  alert("Reject Hoise!");
  loadData();
}

async function blockIp(){
  let ip = document.getElementById("blockIp").value;
  if(!ip){ alert("IP din!"); return; }
  await fetch(API + "/api/admin-block-ip", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ ip: ip }) });
  alert("IP Block Hoise!");
  loadData();
}

async function unblockIp(){
  let ip = document.getElementById("blockIp").value;
  if(!ip){ alert("IP din!"); return; }
  await fetch(API + "/api/admin-unblock-ip", { method:"POST", headers:{ "Content-Type":"application/json" }, body: JSON.stringify({ ip: ip }) });
  alert("IP Unblock Hoise!");
  loadData();
}