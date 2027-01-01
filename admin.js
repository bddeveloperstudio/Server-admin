// JS Eva Admin Panel JS - Server URL ekhane bosaben!
const API = "https://js-signalcraft-server.onrender.com"; // Apnar Render URL
let adminEmail = "";

async function login(){
  let email=document.getElementById("email").value;
  let password=document.getElementById("pass").value;
  let r=await fetch(API+"/api/admin-login",{method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email,password})});
  let d=await r.json();
  if(d.success){ adminEmail=email; document.getElementById("panel").style.display="block"; alert("Welcome Ostad!"); loadData(); }
  else alert(d.error);
}
async function loadData(){
  let s=await (await fetch(API+"/api/admin-settings")).json();
  let st=s.settings;
  document.getElementById("paidPrice").value=st.paidPriceMonthly;
  document.getElementById("apiPrice").value=st.apiPriceMonthly;
  document.getElementById("freeLimit").value=st.freeLimitPerDay;
  document.getElementById("bkash").value=st.paymentBkash||"";
  document.getElementById("nagad").value=st.paymentNagad||"";
  document.getElementById("bankName").value=st.paymentBankName||"";
  document.getElementById("bankAcc").value=st.paymentBankAccount||"";
  document.getElementById("bankHolder").value=st.paymentBankHolder||"";

  let p=await (await fetch(API+"/api/payments")).json();
  document.getElementById("payments").innerText=JSON.stringify(p.payments,null,2);
  let l=await (await fetch(API+"/api/admin-logs")).json();
  document.getElementById("logs").innerText="Blocked: "+JSON.stringify(l.blocked)+"\n\nLogs:\n"+JSON.stringify(l.logs,null,2);
}
async function saveSettings(){
  let body={ paidPriceMonthly:Number(document.getElementById("paidPrice").value), apiPriceMonthly:Number(document.getElementById("apiPrice").value), freeLimitPerDay:Number(document.getElementById("freeLimit").value), paymentBkash:document.getElementById("bkash").value, paymentNagad:document.getElementById("nagad").value, paymentBankName:document.getElementById("bankName").value, paymentBankAccount:document.getElementById("bankAcc").value, paymentBankHolder:document.getElementById("bankHolder").value };
  let r=await fetch(API+"/api/admin-settings",{method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)});
  let d=await r.json(); alert(d.success?"Settings Save Hoise!":"Vul!");
}
async function changePass(){
  let oldPassword=document.getElementById("oldPass").value;
  let newPassword=document.getElementById("newPass").value;
  let r=await fetch(API+"/api/admin-change-password",{method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email:adminEmail, oldPassword, newPassword})});
  let d=await r.json(); alert(d.success?d.message:d.error);
}