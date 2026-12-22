(function(){
var C=window.ABTA||{};
function post(path,data){
  return fetch(C.FUNCTIONS_URL+"/"+path,{method:"POST",headers:{"Content-Type":"application/json","apikey":C.ANON_KEY,"Authorization":"Bearer "+C.ANON_KEY},body:JSON.stringify(data)})
   .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||"error");return j})});
}
var MSG={name:"Enter your name",email:"Enter your email address",organisation:"Enter your organisation",job_title:"Enter your job title",country:"Enter your country",message:"Enter your message",speaker_name:"Enter the speaker\u2019s name",speaker_role:"Enter the speaker\u2019s role",tier:"Select a membership type",period:"Select how you want to pay",interest:"Select what you are interested in",agree:"Select the box to confirm you agree",amount:"Enter an amount of \u00a33 or more"};
function labelText(el){var l=el.id&&document.querySelector('label[for="'+el.id+'"]');return l?l.textContent.replace(/\(optional\)/i,"").trim():el.name}
function problem(el){
  var v=(el.type==="checkbox")?(el.checked?"x":""):String(el.value||"").trim();
  if(el.required&&!v){return MSG[el.name]||((el.tagName==="SELECT"?"Select ":"Enter ")+labelText(el).toLowerCase())}
  if(v&&el.type==="email"&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)){return"Enter an email address in the correct format, like name@example.com"}
  if(v&&el.type==="url"&&!/^https?:\/\/\S+\.\S+/.test(v)){return"Enter a web address in the correct format, like https://example.com"}
  if(v&&el.type==="number"&&el.min!==""&&Number(v)<Number(el.min)){return MSG[el.name]||("Enter a number of "+el.min+" or more")}
  if(v&&el.type==="number"&&isNaN(Number(v))){return"Enter a number, like 25"}
  return null;
}
var baseTitle=document.title;
function clearErrors(f){
  var s=f.querySelector(".err-summary");if(s)s.remove();
  f.querySelectorAll(".err-text").forEach(function(e){e.remove()});
  f.querySelectorAll("[aria-invalid]").forEach(function(e){e.removeAttribute("aria-invalid");e.removeAttribute("aria-describedby")});
  document.title=baseTitle;
}
function validate(f){
  clearErrors(f);
  var errs=[];
  f.querySelectorAll("input,select,textarea").forEach(function(el){
    if(el.type==="hidden"||el.name==="company_website"||el.disabled)return;
    var m=problem(el);if(m)errs.push({el:el,msg:m});
  });
  if(!errs.length)return true;
  var sum=document.createElement("div");sum.className="err-summary";sum.setAttribute("role","alert");sum.tabIndex=-1;
  var h=document.createElement("h2");h.textContent="There is a problem";sum.appendChild(h);
  var ul=document.createElement("ul");
  errs.forEach(function(e,i){
    var el=e.el;if(!el.id)el.id="f-auto-"+i;
    var li=document.createElement("li"),a=document.createElement("a");a.href="#"+el.id;a.textContent=e.msg;
    a.addEventListener("click",function(ev){ev.preventDefault();el.focus()});li.appendChild(a);ul.appendChild(li);
    var p=document.createElement("p");p.className="err-text";p.id=el.id+"-err";
    var b=document.createElement("span");b.className="sr-only";b.textContent="Error: ";p.appendChild(b);p.appendChild(document.createTextNode(e.msg));
    var host=el.closest(".field")||el.parentNode;host.insertBefore(p,el.closest("label")&&el.type==="checkbox"?el.closest("label"):el);
    el.setAttribute("aria-invalid","true");el.setAttribute("aria-describedby",p.id);
    el.addEventListener("input",function(){var q=document.getElementById(p.id);if(q)q.remove();el.removeAttribute("aria-invalid");el.removeAttribute("aria-describedby")},{once:true});
  });
  sum.appendChild(ul);f.insertBefore(sum,f.firstChild);
  document.title="Error: "+baseTitle;sum.focus();
  return false;
}
function show(box,ok,text){box.className="msg "+(ok?"ok":"err");box.textContent=text}
document.querySelectorAll("form[data-form]").forEach(function(f){
  f.addEventListener("submit",function(ev){
    ev.preventDefault();
    var box=f.querySelector(".msg"),btn=f.querySelector("button[type=submit]");
    if(!validate(f)){return}
    if(!C.FUNCTIONS_URL||C.FUNCTIONS_URL.indexOf("YOUR-PROJECT")>-1){show(box,false,"This form is not switched on yet. Please email abta@abta.africa.");return}
    var d={type:f.getAttribute("data-form")};
    new FormData(f).forEach(function(v,k){d[k]=v});
    var old=btn.textContent;btn.disabled=true;btn.textContent="Sending…";
    var path=(d.type==="support")?"abta-checkout":"abta-forms";
    post(path,d).then(function(j){
      if(j.checkout_url){show(box,true,"Thank you. Taking you to secure payment…");location.href=j.checkout_url;return}
      f.reset();btn.textContent=old;btn.disabled=false;
      show(box,true,j.message||"Thank you. We have received your message and will reply by email.");
      if(d.type==="membership"&&j.pay){var a=document.createElement("a");a.className="btn btn-gold";a.style.marginTop="12px";a.style.width="100%";a.textContent="Pay for your membership";a.href="#";a.addEventListener("click",function(e2){e2.preventDefault();a.textContent="Opening payment…";post("abta-checkout",{type:"membership",application_id:j.application_id,tier:d.tier,period:d.period,email:d.email}).then(function(k){location.href=k.checkout_url}).catch(function(){a.textContent="Payment could not start. We will email you a payment link."})});box.appendChild(document.createElement("br"));box.appendChild(a)}
    }).catch(function(){btn.disabled=false;btn.textContent=old;show(box,false,"Sorry, that did not send. Please try again or email abta@abta.africa.")});
  });
});
})();
