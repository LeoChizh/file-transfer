// Upload over XMLHttpRequest so the page can show real progress and be
// cancelled; a plain form submit navigates away and reports nothing.
(function(){
  var form=document.querySelector("form"),bar=document.querySelector("progress"),
      status=document.getElementById("status"),
      button=form.querySelector("button[type=submit]"),
      cancel=document.getElementById("cancel"),
      list=document.querySelector("ul.card");
  function mb(n){return (n/1048576).toFixed(1)+" MB"}
  function speed(bytes,ms){
    if(ms<200)return "";  // too early for a meaningful number
    var bps=bytes/(ms/1000);
    return bps>=1048576?(bps/1048576).toFixed(1)+" MB/s"
                        :(bps/1024).toFixed(0)+" KB/s";
  }
  function idle(){
    button.disabled=false;cancel.style.display="none";
    bar.style.display="none";
  }
  function refresh(){
    // pull the fresh listing into the page instead of reloading it
    var xhr=new XMLHttpRequest();
    xhr.open("GET","./");
    xhr.onload=function(){
      if(xhr.status!==200)return;
      var doc=new DOMParser().parseFromString(xhr.responseText,"text/html"),
          fresh=doc.querySelector("ul.card");
      if(fresh)list.innerHTML=fresh.innerHTML;
    };
    xhr.send();
  }
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var started=Date.now();
    var xhr=new XMLHttpRequest();
    xhr.open("POST",form.action);
    xhr.upload.onprogress=function(ev){
      if(!ev.lengthComputable)return;
      bar.value=ev.loaded/ev.total;
      var text=Math.round(bar.value*100)+"% — "+
        mb(ev.loaded)+" of "+mb(ev.total),
          rate=speed(ev.loaded,Date.now()-started);
      status.textContent=rate?text+" — "+rate:text;
    };
    xhr.onload=function(){
      if(xhr.status>=200&&xhr.status<300){
        idle();form.reset();
        status.textContent="uploaded";
        refresh();
        return;
      }
      fail("upload failed ("+xhr.status+")");
    };
    xhr.onerror=function(){fail("upload failed — check the connection")};
    xhr.onabort=function(){idle();status.textContent="upload cancelled"};
    cancel.onclick=function(){xhr.abort()};
    function fail(msg){
      idle();status.textContent=msg;
    }
    button.disabled=true;cancel.style.display="block";
    bar.style.display="block";bar.value=0;
    status.style.display="block";status.textContent="0%";
    xhr.send(new FormData(form));
  });
})();
