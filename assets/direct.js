/* Builds the direct (recruiter) page from window.PORTFOLIO, the P block in index.html.
   If anything fails, the simple page already rendered by index.html stays as it is.
   Design: big headline + one comic poster, ruled sections, dropdowns. No tickers, tiles or rainbow cards. */
(function(){
"use strict";
var P=window.PORTFOLIO,main=document.querySelector("main.direct");
if(!P||!main)return;
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function add(parent){for(var i=1;i<arguments.length;i++)if(arguments[i])parent.appendChild(arguments[i]);return parent}
function img(src,cls,alt){var e=el("img",cls);e.src=src;e.alt=alt||"";e.loading="lazy";e.onerror=function(){e.remove()};return e}
function link(label,href,cls,id){var a=el("a",cls,label);a.href=href;if(/^https?:/i.test(href)){a.target="_blank";a.rel="noopener"}if(id)a.id=id;return a}
function animatePortrait(poster,avatar,headshot){
  var canvas=el("canvas","d-portrait-pixels"),source=el("canvas"),photo=el("canvas");
  var ctx=canvas.getContext("2d"),sample=source.getContext("2d",{willReadFrequently:true}),photoCtx=photo.getContext("2d");
  if(!ctx||!sample||!photoCtx)return;
  canvas.setAttribute("aria-hidden","true");
  poster.insertBefore(canvas,poster.lastElementChild);
  poster.classList.add("has-pixels");

  var root=document.documentElement;
  var reduced=matchMedia("(prefers-reduced-motion:reduce)");
  var hoverInput=matchMedia("(any-hover:hover)"),hovered=false;
  var progress=0,goal=0,frame=0,lastTime=0,introStart=null,tiles=[],bites=[],biteStart=0,width=0,height=0;
  var INTRO_HOLD_MS=500,INTRO_BITE_MS=1000;
  var lanes=[{direction:1,delay:0},{direction:-1,delay:.12},{direction:1,delay:.06},{direction:-1,delay:.17}];
  var bug=["010000001010","001000001100","001111111100","011222211110","112222221331",
           "012422221311","112222221331","011222211110","001111111100","001000001100","010000001010"];
  var bugColors=["","#121626","#ef5950","#fff8dd","#ffae50"];

  function buildTiles(){
    var w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return false;
    if(w===width&&h===height)return true;
    width=source.width=photo.width=canvas.width=w;
    height=source.height=photo.height=canvas.height=h;
    tiles=[];
    bites=[];
    var avatarHeight=avatar.clientHeight;
    var scale=Math.min(w/avatar.naturalWidth,avatarHeight/avatar.naturalHeight);
    var imageWidth=avatar.naturalWidth*scale,imageHeight=avatar.naturalHeight*scale;
    sample.drawImage(avatar,(w-imageWidth)/2,h-imageHeight,imageWidth,imageHeight);
    var photoScale=Math.max(w/headshot.naturalWidth,h/headshot.naturalHeight);
    var photoWidth=headshot.naturalWidth*photoScale,photoHeight=headshot.naturalHeight*photoScale;
    photoCtx.drawImage(headshot,(w-photoWidth)/2,(h-photoHeight)/2,photoWidth,photoHeight);
    var rgba=null;
    try{rgba=sample.getImageData(0,0,w,h).data}catch(e){ /* Local file URLs can restrict pixel reads. */ }

    var size=Math.max(5,Math.round(w/48));
    for(var y=0;y<h;y+=size)for(var x=0;x<w;x+=size){
      var tileWidth=Math.min(size,w-x),tileHeight=Math.min(size,h-y),occupied=!rgba;
      for(var row=y;row<y+tileHeight&&!occupied;row++)for(var col=x;col<x+tileWidth;col++){
        if(rgba[(row*w+col)*4+3]>24){occupied=true;break}
      }
      if(!occupied)continue;
      var angle=Math.atan2(y+tileHeight/2-h*.63,x+tileWidth/2-w*.5);
      var distance=Math.max(w,h)*(.32+.48*Math.random());
      tiles.push({x:x,y:y,w:tileWidth,h:tileHeight,
        dx:Math.cos(angle)*distance,dy:Math.sin(angle)*distance-h*.14,delay:.21*Math.random()});
    }
    var biteSize=Math.max(8,Math.round(w/29));
    for(var y=0;y<h;y+=biteSize)for(var x=0;x<w;x+=biteSize){
      var lane=lanes[Math.min(lanes.length-1,Math.floor((y+biteSize/2)*lanes.length/h))];
      var across=lane.direction===1?(x+biteSize/2)/w:1-(x+biteSize/2)/w;
      bites.push({x:x,y:y,w:Math.min(biteSize,w-x),h:Math.min(biteSize,h-y),
        direction:lane.direction,when:Math.min(.96,lane.delay+.73*across+.07*Math.random())});
    }
    return true;
  }
  function drawBugs(eaten){
    var pixel=Math.max(3,Math.round(width/95));
    lanes.forEach(function(lane,i){
      var travel=(eaten-lane.delay)/.75;
      if(travel<=0||travel>=1)return;
      var x=(lane.direction===1?travel:1-travel)*width;
      var y=(i+.5)*height/lanes.length+Math.sin(travel*21+i)*pixel;
      ctx.save();
      ctx.globalAlpha=Math.min(1,travel*16,(1-travel)*16);
      ctx.translate(Math.round(x),Math.round(y));
      ctx.scale(lane.direction,1);
      bug.forEach(function(line,row){
        for(var col=0;col<line.length;col++){
          if(line[col]==="0")continue;
          ctx.fillStyle=bugColors[line[col]];
          ctx.fillRect((col-6)*pixel,(row-5)*pixel,pixel,pixel);
        }
      });
      ctx.restore();
    });
  }
  function drawEatenPhoto(eaten,opacity){
    ctx.globalAlpha=opacity;
    ctx.drawImage(photo,0,0);
    bites.forEach(function(bit){
      if(bit.when<=eaten)ctx.clearRect(bit.x,bit.y,bit.w,bit.h);
    });
    bites.forEach(function(bit){
      var age=(eaten-bit.when)/.135;
      if(age<=0||age>=1)return;
      ctx.globalAlpha=opacity*(1-age);
      var size=1-.75*age;
      ctx.drawImage(photo,bit.x,bit.y,bit.w,bit.h,
        bit.x+bit.direction*bit.w*age*1.9,bit.y+bit.h*age*.75,bit.w*size,bit.h*size);
    });
    ctx.globalAlpha=1;
  }
  function photoOpacity(p){return Math.max(0,Math.min(1,(p-.1)/.76))}
  function draw(){
    var dispersing=progress>0&&progress<1;
    if(progress===0||(progress===1&&goal===1))biteStart=0;
    var eaten=biteStart?Math.max(0,1-progress/biteStart):0;
    var eating=biteStart>0&&eaten>0;
    var reveal=photoOpacity(progress),bittenOpacity=photoOpacity(biteStart);
    poster.classList.toggle("is-avatar-displaced",progress>0);
    poster.classList.toggle("is-dispersing",dispersing);
    poster.classList.toggle("is-being-eaten",eating);
    poster.style.setProperty("--headshot-opacity",String(reveal));
    poster.style.setProperty("--issue-opacity",String(1-(eating?bittenOpacity*(1-eaten):reveal)));
    if(!dispersing)return;
    ctx.clearRect(0,0,width,height);
    if(eating)drawEatenPhoto(eaten,bittenOpacity);
    tiles.forEach(function(tile){
      var t=Math.max(0,(progress-tile.delay)/(1-tile.delay));
      var travel=t*t*(3-2*t),size=1-.52*travel;
      ctx.globalAlpha=1-t*t;
      ctx.drawImage(source,tile.x,tile.y,tile.w,tile.h,
        tile.x+tile.dx*travel+tile.w*(1-size)/2,tile.y+tile.dy*travel+tile.h*(1-size)/2,
        tile.w*size,tile.h*size);
    });
    ctx.globalAlpha=1;
    if(eating)drawBugs(eaten);
  }
  function step(now){
    if(introStart!==null){
      var elapsed=Math.max(0,now-introStart-INTRO_HOLD_MS);
      progress=Math.max(0,1-elapsed/INTRO_BITE_MS);
      draw();
      if(progress>0)frame=requestAnimationFrame(step);
      else {introStart=null;frame=0;sync()}
      return;
    }
    var delta=Math.max(0,Math.min(40,now-lastTime))/(goal?800:biteStart?760:650);
    lastTime=Math.max(lastTime,now);
    progress=goal?Math.min(1,progress+delta):Math.max(0,progress-delta);
    draw();
    frame=progress===goal?0:requestAnimationFrame(step);
  }
  function sync(){
    if(root.dataset.mode!=="direct"||(introStart!==null&&!reduced.matches))return;
    var next=hovered||poster.matches(":focus-visible")?1:0;
    if(goal===1&&next===0&&!biteStart&&progress>.31)biteStart=progress;
    goal=next;
    if(reduced.matches){
      cancelAnimationFrame(frame);frame=0;introStart=null;progress=goal;draw();
    }else if(!frame&&progress!==goal&&buildTiles()){
      lastTime=performance.now();frame=requestAnimationFrame(step);
    }
  }
  function enterMode(){
    cancelAnimationFrame(frame);
    frame=0;introStart=null;progress=goal=0;
    hovered=hoverInput.matches&&poster.matches(":hover");
    if(root.dataset.mode==="direct"&&!reduced.matches&&buildTiles()){
      progress=biteStart=1;
      introStart=performance.now();
      frame=requestAnimationFrame(step);
    }
    draw();
    if(introStart===null)sync();
  }
  poster.addEventListener("pointerenter",function(e){if(e.pointerType!=="touch"){hovered=true;sync()}});
  poster.addEventListener("pointerleave",function(){hovered=false;sync()});
  poster.addEventListener("focus",sync);
  poster.addEventListener("blur",sync);
  reduced.addEventListener("change",sync);
  window.addEventListener("resize",function(){if(frame&&buildTiles())draw()});
  new MutationObserver(enterMode).observe(root,{attributes:true,attributeFilter:["data-mode"]});
  enterMode();
}
function section(id,title,note){var s=el("section","d-sec");s.id=id;var rail=el("div","d-rail"),body=el("div","d-body");add(rail,el("h2",null,title),note?el("p","d-sub",note):null);add(s,rail,body);return {el:s,body:body}}
function bio(id){for(var i=0;i<P.bio.length;i++)if(P.bio[i].id===id)return P.bio[i];return {}}
function fold(title,sub,right){
  var d=el("details","d-fold"),s=el("summary"),t=el("span","d-ft");
  add(t,el("span","d-name",title),sub?el("span","d-sub",sub):null);
  add(s,t,right?el("span","d-side",right):null);add(d,s);
  var b=el("div","d-inner");add(d,b);return {el:d,body:b};
}

var page=document.createDocumentFragment();

/* ---------- projects: only what GitHub returns (public repos with the topic "portfolio"); nothing typed in here ---------- */
var GH_USER=String(P.links.github).replace(/\/+$/,"").split("/").pop(),CACHE="gh-projects-v1";
function clean(s){return (s||"").replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu,"").replace(/\s+/g," ").trim()}
function ago(iso){var d=Math.floor((Date.now()-new Date(iso).getTime())/864e5);if(d<1)return "today";if(d===1)return "yesterday";if(d<31)return d+" days ago";if(d<365){var m=Math.round(d/30);return m+(m>1?" months ago":" month ago")}var y=Math.round(d/365);return y+(y>1?" years ago":" year ago")}
function pick(list){return list.filter(function(r){return !r.fork&&!r.private&&(r.topics||[]).indexOf("portfolio")>-1})
  .map(function(r){return {name:r.name,url:r.html_url,desc:clean(r.description),lang:r.language||"",stars:r.stargazers_count||0,pushed:r.pushed_at,lic:r.license&&r.license.spdx_id!=="NOASSERTION"?r.license.spdx_id:""}})
  .sort(function(a,b){return b.stars-a.stars||new Date(b.pushed)-new Date(a.pushed)})}
function project(r){
  var f=fold(r.name,null,r.lang);
  var meta=[r.stars?r.stars+(r.stars>1?" stars":" star"):"",r.lic?r.lic+" license":"","Updated "+ago(r.pushed)].filter(Boolean).join(", ");
  add(f.body,el("p",null,r.desc||"See the code on GitHub."),el("p","d-sub d-meta",meta),link("Open on GitHub",r.url,"d-open"));
  return f.el;
}
function showProjects(box,list){
  box.textContent="";
  list.forEach(function(r,i){var d=project(r);d.open=i===0;add(box,d)});
}
function loadProjects(box){
  var saved=null;try{saved=JSON.parse(localStorage.getItem(CACHE))}catch(e){}
  if(saved&&saved.length)showProjects(box,saved);
  function failed(){if(saved&&saved.length)return;box.textContent="";add(box,add(el("p","d-sub","GitHub did not answer just now. "),link("See my repositories on GitHub",P.links.github)))}
  if(!window.fetch)return failed();
  fetch("https://api.github.com/users/"+GH_USER+"/repos?per_page=100&sort=pushed").then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(list){
    var items=pick(list);if(!items.length)return failed();
    try{localStorage.setItem(CACHE,JSON.stringify(items))}catch(e){}
    showProjects(box,items);
  }).catch(failed);
}

/* top */
var hero=el("section","d-hero");hero.id="about";
var left=el("div"),role=el("p","d-role"),h1=el("h1");
add(role,el("b",null,P.name),document.createTextNode("  /  "+P.title));
add(h1,document.createTextNode("I build automation "),el("span","d-mark","that works."));
var intro=el("p","d-intro","I lead an automation team at Copyright Integrity International. I build tools that remove manual work, and I take a project from the first idea to going live and fixing issues after.");
var actions=el("div","d-actions");
var story=el("button","d-cta","Watch my story (2 min)");story.type="button";story.onclick=function(){var b=document.getElementById("modeBtn");if(b)b.click()};
add(actions,link("Message me on LinkedIn",P.links.linkedin,"d-cta pri"),story,link("GitHub",P.links.github,"d-cta"));
add(left,role,h1,intro,actions);
var poster=el("div","d-portrait is-awaiting-headshot");
poster.setAttribute("role","img");
poster.setAttribute("aria-label","Portrait of "+P.name);
var avatar=img(P.avatar,"d-portrait-avatar",""),headshot=img(P.headshot,"d-portrait-photo","");
headshot.loading="eager";
avatar.loading="eager";
function finishPortrait(){
  animatePortrait(poster,avatar,headshot);
  poster.classList.remove("is-awaiting-headshot");
}
function showPortraitFallback(){poster.classList.remove("is-awaiting-headshot")}
avatar.addEventListener("error",showPortraitFallback,{once:true});
headshot.addEventListener("error",showPortraitFallback,{once:true});
headshot.addEventListener("load",function(){
  poster.classList.add("has-headshot");
  poster.tabIndex=0;
  if(avatar.naturalWidth)finishPortrait();
  else if(!avatar.complete)avatar.addEventListener("load",finishPortrait,{once:true});
},{once:true});
add(poster,avatar,headshot,el("span",null,"ISSUE #1"));
add(hero,left,poster);add(page,hero);
var facts=el("ul","d-proof");
P.facts.forEach(function(f){add(facts,add(el("li"),el("b",null,f.big),el("p",null,f.en)))});
add(page,facts);

/* how I work */
var ab=section("profile","About");
P.about.slice(1).forEach(function(a){add(ab.body,el("p",null,a.en))});
add(page,ab.el);

/* work */
var wk=section("work","Work");
var shots={0:bio("now"),2:bio("intern")};
P.work.forEach(function(w,i){
  var f=fold(w.title,w.org+", "+w.place,w.when),ul=el("ul");
  if(w.id)f.el.id=w.id;
  f.el.open=i===0;
  w.bullets.forEach(function(b){add(ul,el("li",null,b))});
  add(f.body,ul);
  var s=shots[i];
  if(s&&s.img){var logo=s.fit==="contain",im=img(s.img,"d-shot"+(logo?" logo":""),w.org);if(s.pos)im.style.objectPosition=s.pos;add(f.body,im)}
  add(wk.body,f.el);
});
add(page,wk.el);

/* projects */
var pr=section("projects","Projects","Pulled live from my GitHub.");
var box=el("div");add(box,el("p","d-sub","Loading projects from GitHub..."));
add(pr.body,box);add(page,pr.el);
loadProjects(box);

/* skills */
var sk=section("skills","Skills");
P.skills.forEach(function(s,i){var f=fold(s.h);f.el.open=i===0;add(f.body,el("p",null,s.t));add(sk.body,f.el)});
add(page,sk.el);

/* education */
var ed=section("education","Education");
var wrap=el("div","d-edu"),pics=[bio("mca"),bio("bsc")];
P.education.forEach(function(e,i){
  var fig=el("figure"),cap=el("figcaption");
  add(cap,el("h3",null,e.title),el("p","d-sub",e.org),el("span","d-when",e.when+"  \u00b7  "+e.note));
  add(fig,pics[i]&&pics[i].img?img(pics[i].img,null,e.org):null,cap);add(wrap,fig);
});
add(ed.body,wrap);add(page,ed.el);

/* contact + youtube */
var end=el("section","d-end");end.id="contact";
var row=el("div","d-actions");
add(row,link("Message me on LinkedIn",P.links.linkedin,"d-cta pri","lnkLi"),
  link(P.contact.email,P.links.email,"d-cta","lnkEmail"),link(P.contact.phone,P.links.phone,"d-cta","lnkPhone"),
  link("GitHub",P.links.github,"d-cta","lnkGh"),link("YouTube",P.links.youtube,"d-cta","lnkYt"));
add(end,el("h2",null,"Want to work together?"),el("p",null,"Tell me which task your team keeps doing by hand."),row);
var yt=el("div","d-yt");yt.id="youtube";
add(yt,el("h3",null,"SWEHUL on YouTube"),el("p",null,"My own channel. It is still small, but I keep posting and learning. I also make AI videos and posts for clients."));
add(end,yt);add(page,end);

main.textContent="";main.appendChild(page);

/* the header nav was written for the old order */
var nav=document.querySelector("header nav");
if(nav){nav.textContent="";[["About","profile"],["Work","work"],["Projects","projects"],["Skills","skills"],["Education","education"],["Contact","contact"]].forEach(function(n){var a=el("a",null,n[0]);a.href="#"+n[1];nav.appendChild(a)})}
/* a link to a closed dropdown opens it */
function openHash(){var t=location.hash&&document.getElementById(location.hash.slice(1));if(!t)return;if(t.tagName==="DETAILS")t.open=true;t.scrollIntoView()}
window.addEventListener("hashchange",openHash);openHash();
})();
