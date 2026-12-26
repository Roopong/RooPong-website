const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav a");
const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxClose = document.querySelector(".lightbox-close");
const lightboxPrev = document.querySelector(".lightbox-prev");
const lightboxNext = document.querySelector(".lightbox-next");
const lightboxMeta = document.querySelector(".lightbox-meta");
const lightboxMetaStep = document.querySelector(".lightbox-meta-step");
const lightboxMetaTitle = document.querySelector(".lightbox-meta-title");
const lightboxMetaPhoto = document.querySelector(".lightbox-meta-photo");
const lightboxMetaCopy = document.querySelector(".lightbox-meta-copy");
const lightboxTriggers = Array.from(document.querySelectorAll(".lightbox-trigger"));
let lightboxIndex = 0;
let touchStartX = null;
let touchStartY = null;
let isPinchingLightbox = false;
let lightboxTouchResetTimer = null;
let lightboxMaxTouchPoints = 0;
let lastLightboxPinchEndedAt = 0;
const mobileNavQuery = window.matchMedia("(max-width: 820px)");
const protectionSections = {
    "elevator-lobby": { step: "01", title: "梯廳保護", copy: "施工期間維護梯廳公設完整" },
    corridor: { step: "02", title: "走道保護", copy: "施工期間維護走道環境整潔" },
    "interior-route": { step: "03", title: "室內動線", copy: "施工期間維護室內搬運動線" },
    parking: { step: "04", title: "停車格保護", copy: "施工期間維護停車格與動線" }
};

function updateHeaderState() {
    if (!header) {
        return;
    }

    header.classList.toggle("is-scrolled", window.scrollY > 24);
}

function closeMobileNav() {
    if (!siteNav || !navToggle || !mobileNavQuery.matches) {
        return;
    }

    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
}

if (navToggle && siteNav) {
    navToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = siteNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
    });
}

navLinks.forEach((link) => {
    link.addEventListener("click", closeMobileNav);
});

document.addEventListener("click", (event) => {
    if (!siteNav || !navToggle || !siteNav.classList.contains("is-open")) {
        return;
    }

    const target = event.target;
    if (!(target instanceof Node) || siteNav.contains(target) || navToggle.contains(target)) {
        return;
    }

    closeMobileNav();
});

function resetDesktopNav() {
    if (!siteNav || !navToggle || !window.matchMedia("(min-width: 821px)").matches) {
        return;
    }

    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
}

function getLightboxSource(trigger) {
    return trigger?.dataset.lightboxSrc || trigger?.querySelector("img")?.getAttribute("src") || "";
}

function showLightboxImage(index) {
    if (!lightboxImage || !lightboxTriggers.length) {
        return;
    }

    lightboxIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
    const trigger = lightboxTriggers[lightboxIndex];
    lightboxImage.src = getLightboxSource(trigger);
    lightboxImage.alt = trigger.dataset.lightboxAlt || "";
    updateLightboxMeta(trigger);
    lightbox.dispatchEvent(new Event("photochange"));
}

function isLightboxZoomed() {
    return Boolean(window.visualViewport && (
        window.visualViewport.scale > 1.01 ||
        window.visualViewport.offsetLeft > 1 ||
        window.visualViewport.offsetTop > 1
    ));
}

function isRecentlyPinchingLightbox() {
    return Date.now() - lastLightboxPinchEndedAt < 520;
}

function resetLightboxTouchState() {
    isPinchingLightbox = false;
    touchStartX = null;
    touchStartY = null;
    lightboxMaxTouchPoints = 0;
}

function scheduleLightboxTouchReset() {
    window.clearTimeout(lightboxTouchResetTimer);
    lastLightboxPinchEndedAt = Date.now();
    lightboxTouchResetTimer = window.setTimeout(resetLightboxTouchState, 520);
}

function updateLightboxMeta(trigger) {
    if (!lightboxMeta || !lightboxMetaStep || !lightboxMetaTitle || !lightboxMetaPhoto || !lightboxMetaCopy) {
        return;
    }


    const sectionKey = Object.keys(protectionSections).find((key) => trigger.dataset.group === key);
    const section = sectionKey ? protectionSections[sectionKey] : null;

    if (!section) {
        lightboxMetaStep.textContent = (lightboxIndex + 1) + " / " + lightboxTriggers.length;
        lightboxMetaTitle.textContent = trigger.dataset.lightboxAlt;
        lightboxMeta.hidden = false;
        return;
    }

    const sectionImages = lightboxTriggers.filter((item) => item.dataset.group === sectionKey);
    const sectionImageNumber = sectionImages.indexOf(trigger) + 1;

    lightboxMetaStep.textContent = `${section.step} / ${String(Object.keys(protectionSections).length).padStart(2, "0")}`;
    lightboxMetaTitle.textContent = section.title;
    lightboxMetaPhoto.textContent = `${sectionImageNumber} / ${sectionImages.length}`;
    lightboxMetaCopy.textContent = section.copy;
    lightboxMeta.hidden = false;
}

function openLightbox(index) {
    if (!lightbox) {
        return;
    }

    lightbox.returnTo = [scrollX, scrollY];
    lightbox.showModal();
    showLightboxImage(index);
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lightboxClose?.focus();
}

function closeLightbox() {
    if (!lightbox) {
        return;
    }

    if (!lightbox.open || lightbox.classList.contains("leaving")) return;
    const finish = () => {
        lightbox.close();
        lightbox.classList.remove("leaving");
        window.scrollTo({left:lightbox.returnTo[0],top:lightbox.returnTo[1],behavior:"instant"});
    };
    if (lightbox.querySelector(".film") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        lightbox.classList.add("leaving");
        setTimeout(finish, 170);
    } else finish();
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    resetLightboxTouchState();
}

function showPrevLightboxImage() {
    showLightboxImage(lightboxIndex - 1);
}

function showNextLightboxImage() {
    showLightboxImage(lightboxIndex + 1);
}

lightboxTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();

        const clickedTrigger = event.currentTarget;
        const clickedIndex = lightboxTriggers.indexOf(clickedTrigger);
        if (clickedIndex < 0) {
            return;
        }

        openLightbox(clickedIndex);
    });
});

lightboxClose?.addEventListener("click", closeLightbox);
lightboxPrev?.addEventListener("click", showPrevLightboxImage);
lightboxNext?.addEventListener("click", showNextLightboxImage);

lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) {
        closeLightbox();
    }
});

lightbox?.addEventListener("touchstart", (event) => {
    if (event.target.closest(".film")) { resetLightboxTouchState(); return; }
    window.clearTimeout(lightboxTouchResetTimer);
    lightboxMaxTouchPoints = Math.max(lightboxMaxTouchPoints, event.touches.length);

    if (event.touches.length >= 2) {
        isPinchingLightbox = true;
        touchStartX = null;
        touchStartY = null;
        return;
    }

    if (isRecentlyPinchingLightbox() || isLightboxZoomed() || event.touches.length !== 1) {
        resetLightboxTouchState();
        return;
    }

    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
});

lightbox?.addEventListener("touchmove", (event) => {
    lightboxMaxTouchPoints = Math.max(lightboxMaxTouchPoints, event.touches.length);

    if (event.touches.length >= 2 || isLightboxZoomed()) {
        isPinchingLightbox = true;
        touchStartX = null;
        touchStartY = null;
    }
});

lightbox?.addEventListener("touchend", (event) => {
    lightboxMaxTouchPoints = Math.max(lightboxMaxTouchPoints, event.touches.length, event.changedTouches.length);

    if (isPinchingLightbox || lightboxMaxTouchPoints >= 2 || isRecentlyPinchingLightbox() || event.touches.length > 0 || isLightboxZoomed()) {
        if (event.touches.length === 0) {
            scheduleLightboxTouchReset();
        }
        return;
    }

    if (touchStartX === null || touchStartY === null || event.changedTouches.length !== 1) {
        resetLightboxTouchState();
        return;
    }

    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    const swipeDistanceX = touchEndX - touchStartX;
    const swipeDistanceY = touchEndY - touchStartY;

    resetLightboxTouchState();

    if (Math.abs(swipeDistanceX) < 50 || Math.abs(swipeDistanceY) > 40) {
        return;
    }

    if (swipeDistanceX > 0) {
        showPrevLightboxImage();
        return;
    }

    showNextLightboxImage();
});

lightbox?.addEventListener("touchcancel", () => {
    if (isPinchingLightbox || lightboxMaxTouchPoints >= 2) {
        lastLightboxPinchEndedAt = Date.now();
    }

    resetLightboxTouchState();
});

lightbox?.addEventListener("gesturestart", () => {
    window.clearTimeout(lightboxTouchResetTimer);
    isPinchingLightbox = true;
    lightboxMaxTouchPoints = 2;
});

lightbox?.addEventListener("gesturechange", () => {
    isPinchingLightbox = true;
    lightboxMaxTouchPoints = 2;
});

lightbox?.addEventListener("gestureend", scheduleLightboxTouchReset);

document.addEventListener("keydown", (event) => {
    if (!lightbox?.classList.contains("is-open")) {
        return;
    }

    if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
    }

    if (event.key === "ArrowLeft") {
        showPrevLightboxImage();
    }

    if (event.key === "ArrowRight") {
        showNextLightboxImage();
    }
});

window.addEventListener("scroll", updateHeaderState);
window.addEventListener("resize", resetDesktopNav);
updateHeaderState();
resetDesktopNav();

document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && siteNav.classList.contains('is-open')){
        closeMobileNav();
        navToggle.focus();
    }
});
lightbox?.addEventListener('cancel',e=>{e.preventDefault();closeLightbox()});
const photos=[...document.querySelectorAll('.frames img')];
if(photos.length){
    let current=0, start=null;
    const showSlide=offset=>{
        current=(current+offset+photos.length)%photos.length;
        photos.forEach((photo,i)=>{
            photo.classList.toggle('active',i===current);
            photo.classList.toggle('inactive',i!==current);
            photo.setAttribute('aria-hidden',String(i!==current));
        });
        document.querySelector('#count').textContent=String(current+1).padStart(2,'0');
        document.querySelector('.track').style.setProperty('--x',current*100+'%');
    };
    showSlide(0);
    document.querySelectorAll('.slides button').forEach((b,i)=>b.addEventListener('click',()=>showSlide(i?1:-1)));
    const hero=document.querySelector('.hero');
    hero.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
    hero.addEventListener('touchend',e=>{
        if(!start || isLightboxZoomed())return;
        const t=e.changedTouches[0],dx=t.clientX-start.clientX;
        if(Math.abs(dx)>55 && Math.abs(t.clientY-start.clientY)<40)showSlide(dx>0?-1:1);
        start=null;
    },{passive:true});
}
const brief=document.querySelector('#brief');
brief?.addEventListener('submit',e=>{
    e.preventDefault();
    const data=new FormData(brief);
    const msg=['您好，我想向六本木研諮詢裝修。'];
    for(const [key,label] of [['kind','空間類型'],['area','區域'],['size','坪數'],['notes','預算與需求']]){
        const value=data.get(key).trim();
        if(value)msg.push(label+'：'+value);
    }
    window.open(brief.action+'/?'+encodeURIComponent(msg.join('\n')),'_blank','noopener,noreferrer');
});
const contact=document.querySelector('#consult')||document.querySelector('footer');
function quickButton(){
    document.body.classList.toggle('show-quick',window.scrollY>window.innerHeight*.75 && contact.getBoundingClientRect().top>window.innerHeight);
}
window.addEventListener('scroll',quickButton,{passive:true});
window.addEventListener('resize',quickButton);
quickButton();
