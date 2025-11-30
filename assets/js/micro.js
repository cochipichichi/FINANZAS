(function(){
  // Ripple on buttons
  function addRipple(btn, ev){
    const rect = btn.getBoundingClientRect();
    const x = (ev.clientX - rect.left);
    const y = (ev.clientY - rect.top);
    const s = document.createElement("span");
    s.className = "ripple";
    s.style.left = x + "px";
    s.style.top  = y + "px";
    btn.appendChild(s);
    anime({targets:s, scale:[1,18], opacity:[0.85,0], duration:650, easing:"easeOutExpo", complete:()=>s.remove()});
  }

  function bindRipples(){
    document.querySelectorAll(".btn").forEach(btn=>{
      btn.addEventListener("pointerdown", (ev)=>addRipple(btn, ev), {passive:true});
    });
  }

  function floatBadge(){
    const b = document.querySelector(".badge span");
    if(!b) return;
    anime({
      targets:b,
      translateY:[0,-3],
      duration:1800,
      easing:"easeInOutQuad",
      direction:"alternate"
    });
  }

  window.__micro = { bindRipples, floatBadge };
})();