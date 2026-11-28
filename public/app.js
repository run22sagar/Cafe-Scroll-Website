"use strict";
const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const { name: brandName, label, email } = window.brand;
const studies = window.studies;
const services = [
  [["Visual identity", "Identité visuelle"], ["A name, a wordmark and a family of colours and type that feel like they belong together.", "Un nom, un logotype et un ensemble de couleurs et de caractères qui forment un tout."]],
  [["Editorial design", "Design éditorial"], ["Sequencing, paper and typography for publications that reward a closer look.", "Séquence, papier et typographie pour des publications qui invitent à regarder de plus près."]],
  [["Art direction", "Direction artistique"], ["A visual point of view for a shoot, an editorial series or a collection of objects.", "Un parti pris visuel pour une séance photo, une série éditoriale ou une collection d’objets."]]
];
const process = [
  [["Understand", "Comprendre"], ["What should someone notice, remember or do? The brief begins with that conversation.", "Que doit-on remarquer, retenir ou faire ? Le brief commence par cette conversation."]],
  [["Define", "Définir"], ["Choose the audience, the deliverables and the visual territory before making the first layout.", "Définir le public, les livrables et le territoire visuel avant la première maquette."]],
  [["Create", "Créer"], ["Test type, imagery and colour in tangible compositions. Refine the direction together.", "Tester images, couleurs et caractères dans des compositions concrètes, puis les affiner ensemble."]],
  [["Build", "Construire"], ["Bring the chosen direction into the browser and tune it for hands, keyboards and different screens.", "Adapter la direction choisie au navigateur, aux claviers et aux écrans de toutes tailles."]],
  [["Launch", "Lancer"], ["Check the details, prepare the assets and put the finished piece into the world.", "Vérifier les détails, préparer les fichiers et publier le projet."]],
  [["Grow", "Évoluer"], ["See how the work lives in use, then adjust the details that deserve another pass.", "Observer le projet en situation et affiner les détails qui le méritent."]]
];
const pictures = ["house-blend", "field-notes", "room-tone", "field", "coffee", "room"];
const src = key => "images/" + key + ".webp";
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const motion = matchMedia("(prefers-reduced-motion: reduce)");
let french = localStorage.getItem("aayu-language") === "fr";
let step = 0;
all("[data-name]").forEach(el => el.textContent = brandName);
document.title = brandName + " — Independent design";
$(".contact-action").href = "mailto:" + email;
$(".contact-action span").textContent = email;
all("[data-fr]").forEach(el => el.dataset.en = el.innerHTML);

// Draw the printed panels at high resolution so the carton stays sharp as it turns.
const packagePhoto = new Image();
packagePhoto.src = src("house-blend");
function drawPackaging() {
  all("[data-face]").forEach(canvas => {
    const c = canvas.getContext("2d");
    const blue = "#1262ec", black = "#10203a", paper = "#f3f1e9";
    c.fillStyle = paper;
    c.fillRect(0, 0, 600, 960);
    function type(text, x, y, size, color = black, condensed = false) {
      c.fillStyle = color;
      c.font = (condensed ? "800 " : "bold ") + size + "px " + (condensed ? "Display, Impact" : "Geist, Arial");
      c.fillText(text, x, y);
    }
    function flower(x, y, size, color) {
      c.save(); c.translate(x,y); c.fillStyle = color;
      for (let i=0; i<8; i++) {
        c.rotate(Math.PI/4); c.beginPath(); c.ellipse(0,-size*.44,size*.28,size*.57,0,0,Math.PI*2); c.fill();
      }
      c.restore();
    }
    function labelLine(y) { c.fillStyle = black; c.fillRect(40,y,520,3); }
    const side = canvas.dataset.face;
    if (side === "front") {
      flower(597,140,162,blue); flower(640,740,185,blue);
      type("INDEPENDENT",35,59,26,black,true); type("CREATIVE PRACTICE.",35,88,26,black,true);
      c.save(); c.translate(325,832); c.rotate(-Math.PI/2);
      c.font = "800 148px Display, Impact"; c.scale(695/c.measureText(label).width,2.65);
      type(label,0,0,148,blue,true); c.restore();
      type("100% FRESH IDEAS  →",35,918,25,black,true);
      c.fillStyle = paper; c.beginPath(); c.ellipse(518,906,47,26,0,0,2*Math.PI); c.fill(); c.lineWidth=3; c.strokeStyle=black; c.stroke();
      type("1 L",500,916,26,black,true);
    } else if (side === "right") {
      type(label,34,99,70,blue,true); type("FRESH IDEAS,",37,169,31,black,true); type("SERVED DAILY.",37,204,31,black,true);
      labelLine(240); type("TODAY’S INGREDIENT   ↗",37,292,25,black,true);
      if (packagePhoto.complete && packagePhoto.naturalWidth) {
        const width=packagePhoto.naturalWidth, height=packagePhoto.naturalHeight, crop=Math.min(width/520,height/340);
        c.drawImage(packagePhoto,(width-520*crop)/2,(height-340*crop)/2,520*crop,340*crop,40,324,520,340);
      }
      type("HOUSE BLEND",37,746,69,black,true); type("PACKAGING STUDY / 01",39,790,25,black,true); flower(590,955,115,blue);
    } else if (side === "back") {
      type("CREATIVE",35,121,107,blue,true); type("INGREDIENTS",35,222,95,blue,true);
      ["Art direction","Design","Typography","Motion","Curiosity"].forEach((item,i) => {labelLine(302+77*i); type(item,40,352+77*i,33); type("100%",448,352+77*i,31,blue,true);});
      type("MADE TO BE EXPLORED.",38,888,47,black,true);
    } else {
      type("BEST BEFORE",35,96,58,black,true); type("NEVER.",25,270,194,blue,true); labelLine(319);
      type("FROM",40,378,28,black,true); type(brandName,40,435,50);
      type("CONTACT",40,526,28,black,true); type(email,40,576,34);
      for(let i=0;i<79;i++){c.fillStyle=black; c.fillRect(45+i*6.5,713,1+(i*13%5),115);}
      type("01    2601    2026",40,876,26);
    }
  });
}
drawPackaging();
packagePhoto.addEventListener("load",drawPackaging);
document.fonts.load("800 40px Display").then(drawPackaging);
document.fonts.ready.then(drawPackaging);

const scene = $(".scene"), carton = $(".carton"), stage = $(".stage");
let angle = -28, originX = 0, originAngle = 0, pointer = null, progress = 0;
function positionCarton() {
  const lift = clamp(progress/.39);
  carton.style.transform = "translate(" + (-lift*34) + "px," + (-lift*55) + "px) scale(" + (1-lift*.18) + ") rotateZ(" + (lift*112) + "deg) rotateX(-6deg) rotateY(" + (angle+lift*35) + "deg)";
}
scene.addEventListener("pointerdown",e => { if(e.button!==0)return; pointer=e.pointerId; originX=e.clientX; originAngle=angle; scene.setPointerCapture(pointer); });
scene.addEventListener("pointermove",e => { if(e.pointerId===pointer){angle=originAngle+(e.clientX-originX)*.7; positionCarton();updateStream();} });
function endDrag(){pointer=null}
scene.addEventListener("lostpointercapture",endDrag);
scene.addEventListener("keydown",e => {if(e.key==="ArrowLeft" || e.key==="ArrowRight"){e.preventDefault();angle+=(e.key==="ArrowRight"?30:-30);positionCarton();updateStream();}});

const projectTrack = $("#projects");
const gallery = $("#work");
const galleryStage = $(".gallery-stage");
const galleryWindow = $(".gallery-window");
const wideGallery = matchMedia("(min-width: 850px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)");
let currentStudy = -1;
let cardStride = 0;
const cards = studies.map((study, i) => {
  const article = document.createElement("article");
  article.className = "project";
  article.id = "project-" + study.image;
  const link = document.createElement("a");
  link.href = "/work/" + study.image + "/";
  link.className = "project-image";
  link.innerHTML = '<img loading="lazy" alt=""><span class="cat"></span><span class="case-arrow" aria-hidden="true">↗</span>';
  link.querySelector("img").src = src(study.image);
  link.querySelector("img").alt = study.alt;
  link.setAttribute("aria-label", study.title);
  const caption = document.createElement("div");
  caption.className = "project-caption";
  caption.innerHTML = '<h3><a></a></h3><p></p>';
  caption.querySelector("a").href = link.href;
  caption.querySelector("a").textContent = study.title;
  article.append(link, caption);
  const mark = document.createElement("a");
  mark.href = link.href;
  mark.className = "edition-mark edition-" + i;
  mark.textContent = study.title;
  $(".edition-links").append(mark);
  projectTrack.append(article);
  return article;
});
function measureGallery() {
  cardStride = cards[0].offsetWidth + parseFloat(getComputedStyle(projectTrack).columnGap || "0");
}
function renderGallery() {
  let position;
  if (wideGallery.matches) {
    const travel = gallery.offsetHeight - galleryStage.offsetHeight;
    position = clamp(-gallery.getBoundingClientRect().top / travel) * (cards.length - 1);
    projectTrack.style.transform = "translate3d(" + (-cardStride * position) + "px,0,0)";
  } else {
    projectTrack.style.transform = "";
    const line = innerHeight * .5;
    position = Math.max(0,cards.findLastIndex(card => card.getBoundingClientRect().top <= line));
  }
  $(".gallery-meter i").style.transform = "scaleX(" + ((position + 1) / cards.length) + ")";
  const index = Math.round(position);
  if (index === currentStudy) return;
  currentStudy = index;
  $("#counter").textContent = "0" + (index + 1) + " / 03";
  $("#prev").disabled = index === 0;
  $("#next").disabled = index === cards.length - 1;
  cards.forEach((card,i) => {
    card.classList.toggle("selected", i === index);
    card.querySelectorAll("a").forEach(link => link.tabIndex = !wideGallery.matches || i === index ? 0 : -1);
  });
}
function showStudy(index, smooth = false) {
  index = clamp(index, 0, cards.length - 1);
  const behavior = smooth && !motion.matches ? "smooth" : "instant";
  if (!wideGallery.matches) {
    cards[index].scrollIntoView({behavior, block:"start"}); return;
  }
  const start = scrollY + gallery.getBoundingClientRect().top;
  const travel = gallery.offsetHeight - galleryStage.offsetHeight;
  scrollTo({top:start + travel * index / (cards.length - 1), behavior});
}
$("#prev").onclick = () => showStudy(currentStudy - 1, true);
$("#next").onclick = () => showStudy(currentStudy + 1, true);
galleryWindow.onkeydown = event => {
  if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
  event.preventDefault(); showStudy(currentStudy + (event.key === "ArrowLeft" ? -1 : 1));
};
let dragStart = null;
galleryWindow.addEventListener("dragstart", event => event.preventDefault());
galleryWindow.addEventListener("pointerdown", event => {
  if (!wideGallery.matches || event.button !== 0) return;
  dragStart = [event.clientX, event.clientY, event.pointerId];
});
let suppressClick = false;
window.addEventListener("pointerup", event => {
  if (!dragStart || event.pointerId !== dragStart[2]) return;
  const dx = event.clientX - dragStart[0], dy = event.clientY - dragStart[1];
  dragStart = null;
  if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
  suppressClick = true;
  showStudy(currentStudy + (dx < 0 ? 1 : -1), true);
  setTimeout(() => suppressClick = false, 0);
});
window.addEventListener("pointercancel", () => dragStart = null);
galleryWindow.addEventListener("click", e => { if(suppressClick){e.preventDefault();e.stopPropagation()} }, true);
measureGallery();
new ResizeObserver(() => {measureGallery(); currentStudy = -1; renderGallery()}).observe(galleryWindow);
function paintStep(next) {
  step=clamp(next,0,process.length-1); const lang=Number(french);
  $("#step-number").textContent="0"+(step+1)+" / 06";
  $("#step-title").textContent=process[step][0][lang]; $("#step-copy").textContent=process[step][1][lang];
  all(".step-btn").forEach((b,i)=>b.setAttribute("aria-current",String(i===step)));
  $(".method-art").dataset.step=step; $(".method-art img").src=src(["coffee","field-notes","room-tone","house-blend","room-tone","field-notes"][step]);
}
function localize(){
  const lang=Number(french); document.documentElement.lang=french?"fr":"en";
  all("[data-fr]").forEach(el=>el.innerHTML=french?el.dataset.fr:el.dataset.en);
  $("#language").textContent=french?"EN":"FR";$("#language").setAttribute("aria-label",french?"Switch to English":"Switch to French");
  cards.forEach((card,i)=>{card.querySelector("p").textContent=studies[i].copy[lang];card.querySelector(".cat").textContent="0"+(i+1)+"  /  "+studies[i].category[lang]});
  $("#services").replaceChildren(...services.map(([title,copy],i)=>{
    const card=document.createElement("a");
    const project=studies[[0,1,2][i]];
    card.href="/work/"+project.image+"/";
    card.innerHTML="<h3>"+title[lang]+"</h3><p>"+copy[lang]+"</p><span>"+project.title+" ↗</span>";
    return card;
  }));
  $("#steps").replaceChildren(...process.map(([title], i) => {
    const button=document.createElement("button");
    button.className="step-btn";
    button.textContent="0"+(i+1)+" "+title[lang];
    function selectStep() {
      const block=$("#after-work");
      const travel=block.offsetHeight-$(".process-pin").offsetHeight;
      if(!motion.matches && travel>5) scrollTo({top:block.offsetTop+travel*i/(process.length-1),behavior:"instant"});
      paintStep(i);
    }
    button.onclick=selectStep;
    // A touch after a fling can finish on the button without a synthesized click.
    button.onpointerup=event=>{
      if(event.pointerType==="touch" && document.elementFromPoint(event.clientX,event.clientY)===button) selectStep();
    };
    return button;
  }));
  paintStep(step);
}
localize();$("#language").onclick=()=>{french=!french;localStorage.setItem("aayu-language",french?"fr":"en");localize();updateFilm()};
const theme=$("#theme");
document.body.classList.toggle("dark",localStorage.getItem("aayu-theme")==="dark");
theme.setAttribute("aria-pressed",String(document.body.classList.contains("dark")));
theme.onclick=()=>{const dark=document.body.classList.toggle("dark");theme.setAttribute("aria-pressed",String(dark));localStorage.setItem("aayu-theme",dark?"dark":"light")};

const reelSection=$(".reel-section"), reelStage=$(".reel-stage");
pictures.concat(pictures,pictures).slice(0,15).forEach((key,i)=>{
  const img=new Image(); img.src=src(key); img.alt=""; img.loading="lazy"; img.style.setProperty("--leave",.18+((i*7)%15)/17); $(".wall").append(img);
});
const film=$("#film"), play=$("#play"), sound=$("#sound");
let wantsFilm=!motion.matches, reelVisible=false;
function updateFilm(){
  reelStage.classList.toggle("view-film", !film.muted);
  if(reelVisible && wantsFilm && !document.hidden) film.play().catch(()=>{play.textContent="▶"});
  else film.pause();
  play.textContent=wantsFilm && reelVisible?"Ⅱ":"▶";
  play.setAttribute("aria-label",wantsFilm?"Pause reel":"Play reel");
  sound.textContent=film.muted?(french?"Écouter le film":"Watch with sound"):(french?"Couper le son":"Mute sound");
  sound.setAttribute("aria-pressed",String(!film.muted));
}
play.onclick=()=>{wantsFilm=film.paused;updateFilm()};
sound.onclick=()=>{film.muted=!film.muted;if(!film.muted)wantsFilm=true;updateFilm()};
film.ontimeupdate=()=>{const t=film.currentTime;$("#timecode").textContent=[Math.floor(t/60),Math.floor(t)%60,Math.floor((t%1)*24)].map(n=>String(n).padStart(2,"0")).join(":")};
new IntersectionObserver(([entry])=>{reelVisible=entry.isIntersecting;updateFilm()},{threshold:.05}).observe(reelStage);
document.addEventListener("visibilitychange",updateFilm);
const fluid = $(".fluid-layer");
const ink = fluid.getContext("2d");
function updateStream() {
  if(progress<=.12 || progress>=.89){fluid.hidden=true;return}
  fluid.hidden=false;
  const {width,height,top}=stage.getBoundingClientRect();
  const pixelScale=Math.min(devicePixelRatio,1.5);
  const w=Math.round(width*pixelScale), h=Math.round(height*pixelScale);
  if(fluid.width!==w || fluid.height!==h){fluid.width=w;fluid.height=h}
  ink.setTransform(pixelScale,0,0,pixelScale,0,0);
  ink.clearRect(0,0,width,height);
  const mouth=$(".spout").getBoundingClientRect();
  const x=mouth.x, y=mouth.y-top;
  const floor=height*.90;
  const fall=clamp((progress-.17)/.10);
  const fill=clamp((progress-.39)/.37);
  const surface=floor-height*1.16*fill;
  const tip=y+(Math.max(surface,y)-y)*fall;
  const ribbon=Math.min(width,height)*.015*clamp((progress-.16)/.05);
  ink.fillStyle="#fcfcf8";
  if(progress<.63 && fall>0 && tip>y){
    ink.beginPath();ink.moveTo(x-ribbon*.25,y);
    ink.bezierCurveTo(x-ribbon*1.2,y+(tip-y)*.3,x+ribbon*.4,tip-12,x-ribbon*1.65,tip);
    ink.lineTo(x+ribbon*1.7,tip);
    ink.bezierCurveTo(x+ribbon*.4,tip-14,x+ribbon*.8,y+(tip-y)*.45,x+ribbon*.3,y);
    ink.fill();
  }
  if(fall>.93){
    const radius=Math.max(1,width*.19*clamp((progress-.255)/.13));
    ink.beginPath();ink.ellipse(x,floor,radius,Math.max(2,radius*.095),0,0,Math.PI*2);ink.fill();
    ink.strokeStyle="#e8f1fd88";ink.lineWidth=1.5;ink.beginPath();ink.ellipse(x,floor,radius*1.08,Math.max(2,radius*.126),0,0,Math.PI*2);ink.stroke();
  }
  if(fill>0){
    const waveX=width*.22, amp=height*.016*Math.sin(Math.PI*fill);
    function level(px){return height*(1.025-1.12*fill)+amp*Math.sin(px/waveX*3.1+fill*13)+amp*.4*Math.sin(px/waveX*5.7-fill*12)}
    ink.beginPath();ink.moveTo(-2,height+2);
    for(let px=-2;px<=width+9;px+=8)ink.lineTo(px,level(px));
    ink.lineTo(width+10,height+2);ink.closePath();
    const milk=ink.createLinearGradient(0,0,0,height);milk.addColorStop(0,"#ffffff");milk.addColorStop(1,"#edf1f8");ink.fillStyle=milk;ink.fill();
    ink.beginPath();for(let px=0;px<=width+9;px+=8)ink.lineTo(px,level(px)+6);
    ink.strokeStyle="#d8e0ed";ink.stroke();
  }
}
function scrollScenes(){
  renderGallery();
  const cut=$(".word-cut"), cutProgress=clamp(-cut.getBoundingClientRect().top/(cut.offsetHeight-$(".word-pin").offsetHeight || 1));
  cut.style.setProperty("--zoom",1+cutProgress*.95);
  const dock=$(".dock");dock.hidden=reelSection.getBoundingClientRect().bottom>innerHeight*1.18;
  const reduced=motion.matches;
  const opening=$(".opening"), box=opening.getBoundingClientRect();
  progress=reduced?0:clamp(-box.top/(opening.offsetHeight-stage.clientHeight||1));
  stage.style.setProperty("--size",Math.min(stage.clientHeight*.65/420,stage.clientWidth*.78/270,1.65));
  const pool=clamp((progress-.47)/.32);stage.style.setProperty("--pool",pool);stage.style.setProperty("--fade",1-clamp((progress-.48)/.18));stage.style.setProperty("--msg",clamp((progress-.64)/.17));
  stage.style.setProperty("--header-ink",pool>.89?"#11213e":"#fff");
  stage.style.setProperty("--hint-opacity",1-clamp(progress/.12));
  stage.classList.toggle("flooded",progress>.75);scene.inert=progress>.65;positionCarton();updateStream();
  const reelProgress=reduced?1:clamp(-reelSection.getBoundingClientRect().top/(reelSection.offsetHeight-reelStage.clientHeight||1));
  const expand=clamp(reelProgress/.48);
  $(".reel-brand").inert=reelProgress<.18; $(".reel-info").inert=reelProgress<.18;
  reelStage.style.setProperty("--reel-scale",.37+.63*expand);
  reelStage.style.setProperty("--intro-label",clamp((reelProgress-.16)/.22));
  reelStage.style.setProperty("--tile-reveal",clamp((reelProgress-.52)/.26)*1.25);
  reelStage.style.setProperty("--tiles-scale",2.25-expand*1.25);
  if(!reduced && $("#after-work").offsetHeight - $(".process-pin").offsetHeight > 5){const section=$("#after-work");const p=clamp(-section.getBoundingClientRect().top/(section.offsetHeight-$(".process-pin").clientHeight||1));const next=Math.round((process.length-1)*p);if(next!==step)paintStep(next);}
}
let pending=false;
function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;scrollScenes()});}
window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);motion.addEventListener("change",()=>{wantsFilm=!motion.matches;updateFilm();schedule()});scrollScenes();
const profileEmail=$(".profile-email");
profileEmail.href="mailto:"+email;
profileEmail.textContent=email;
const letterImage=$(".letter-image");
[...label].forEach((letter,i)=>{
  if(letter===" "){$(".letter-row").append(document.createElement("span"));return}
  const studyIndex=i%studies.length;
  const study=studies[studyIndex];
  const button=document.createElement("button");
  button.textContent=letter;
  button.setAttribute("aria-label",letter+" — "+study.title);
  function previewStudy(){letterImage.style.setProperty("--letter-photo","url("+src(study.image)+")")}
  button.onpointerenter=previewStudy;
  button.onfocus=previewStudy;
  button.onclick=()=>{
    showStudy(studyIndex);

    cards[studyIndex].querySelector("a").focus({preventScroll:true});
  };
  $(".letter-row").append(button);
});
