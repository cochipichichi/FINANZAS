/*!
  anime-lite.js — Tiny helper using Web Animations API
  (Not the official Anime.js library; built for this repo.)
*/
(function(){
  const easings = {
    linear: "linear",
    easeOutExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
    easeOutQuad: "cubic-bezier(0.11, 0, 0.5, 0)",
    easeInOutQuad: "cubic-bezier(0.45, 0, 0.55, 1)"
  };

  function toArray(targets){
    if(!targets) return [];
    if(typeof targets === "string") return Array.from(document.querySelectorAll(targets));
    if(targets instanceof Element) return [targets];
    return Array.from(targets);
  }

  function anime(opts){
    const {
      targets,
      duration = 650,
      delay = 0,
      easing = "easeOutExpo",
      opacity,
      translateY,
      translateX,
      scale,
      rotate,
      width,
      height,
      begin,
      complete,
      stagger = 0,
      fill = "both"
    } = (opts||{});

    const els = toArray(targets);
    begin && begin();

    const anims = els.map((el, i) => {
      const d = (typeof delay === "function" ? delay(el,i) : delay) + (stagger ? i*stagger : 0);

      const kf0 = {};
      const kf1 = {};
      const set = (prop, val) => {
        if(val == null) return;
        // If val is [from,to]
        if(Array.isArray(val)){
          kf0[prop] = val[0];
          kf1[prop] = val[1];
        }else{
          // auto from current
          kf1[prop] = val;
        }
      };

      // transform properties
      const t0 = [];
      const t1 = [];

      const addT = (name, val) => {
        if(val == null) return;
        if(Array.isArray(val)){
          t0.push(`${name}(${val[0]}${name.includes("translate")?"px":name==="rotate"?"deg":""})`);
          t1.push(`${name}(${val[1]}${name.includes("translate")?"px":name==="rotate"?"deg":""})`);
        }else{
          t1.push(`${name}(${val}${name.includes("translate")?"px":name==="rotate"?"deg":""})`);
        }
      };

      addT("translateX", translateX);
      addT("translateY", translateY);
      addT("scale", scale);
      addT("rotate", rotate);

      set("opacity", opacity);
      if(width!=null) set("width", width);
      if(height!=null) set("height", height);

      if(t0.length || t1.length){
        if(t0.length) kf0.transform = t0.join(" ");
        if(t1.length) kf1.transform = t1.join(" ");
      }

      const frames = Object.keys(kf0).length ? [kf0, kf1] : [kf1];

      try{
        return el.animate(frames, {duration, delay:d, easing: easings[easing] || easing, fill});
      }catch{
        // Fallback: no animation support
        Object.assign(el.style, kf1);
        return null;
      }
    });

    const finished = Promise.all(anims.filter(Boolean).map(a => a.finished.catch(()=>{})));
    finished.then(()=>complete && complete());

    return { finished };
  }

  anime.stagger = (step=80)=>step;

  window.anime = anime;
})();