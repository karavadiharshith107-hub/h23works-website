const menuToggle=document.querySelector('.menu-toggle');const nav=document.querySelector('#nav');
if(menuToggle&&nav){menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false')}));}
const yearElement=document.querySelector('#year');if(yearElement)yearElement.textContent=new Date().getFullYear();
// Custom cursor + broad pointer highlight. Native pointer remains available for touch devices.
if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.body.classList.add('custom-pointer');
 const cursor=document.createElement('div');cursor.className='custom-cursor';cursor.setAttribute('aria-hidden','true');document.body.appendChild(cursor);
 const glow=document.querySelector('.cursor-glow');
 let pointerX=innerWidth/2,pointerY=innerHeight/2,framePending=false;
 cursor.style.left='0';cursor.style.top='0';cursor.style.transform='translate3d(-50%,-50%,0)';
 if(glow){glow.style.left='0';glow.style.top='0';glow.style.transform='translate3d(-50%,-50%,0)'}
 document.addEventListener('pointermove',e=>{pointerX=e.clientX;pointerY=e.clientY;if(!framePending){framePending=true;requestAnimationFrame(()=>{const transform='translate3d('+pointerX+'px,'+pointerY+'px,0) translate(-50%,-50%)';cursor.style.transform=transform;if(glow)glow.style.transform=transform;framePending=false;});}});
 document.querySelectorAll('a,button,summary,select,input,textarea,.service-card,.project-card').forEach(el=>{el.addEventListener('mouseenter',()=>cursor.classList.add('is-hover'));el.addEventListener('mouseleave',()=>cursor.classList.remove('is-hover'))});
}
// GA4 contact-intent events. Never include form values or personal information.
function trackContactIntent(eventName){
 if(location.hostname!=='h23works.com'||!window.h23Analytics?.isGranted())return;
 try{if(typeof window.gtag==='function')window.gtag('event',eventName);}catch(_){/* Analytics must not interrupt enquiries. */}
}
document.addEventListener('click',event=>{
 const link=event.target instanceof Element?event.target.closest('a[href]'):null;
 if(!link)return;
 let url;try{url=new URL(link.href,location.href);}catch(_){return;}
 if(url.protocol==='https:'&&['wa.me','api.whatsapp.com'].includes(url.hostname))trackContactIntent('whatsapp_click');
 else if(url.protocol==='mailto:'&&url.pathname.toLowerCase()==='h23workss@gmail.com'||url.protocol==='https:'&&url.hostname==='mail.google.com'&&url.searchParams.get('to')?.toLowerCase()==='h23workss@gmail.com')trackContactIntent('email_click');
});
const form=document.querySelector('#contactForm');
if(form){form.addEventListener('submit',async e=>{e.preventDefault();trackContactIntent('contact_form_submit');const status=document.querySelector('#formStatus');const data=new FormData(form);const payload=new URLSearchParams();for(const key of ['name','company','email','service','message'])payload.append(key,data.get(key)||'');status.textContent='Sending your enquiry…';
/* Preview mode: connect to the existing H23 Apps Script endpoint when available. */
const endpoint='https://script.google.com/macros/s/AKfycbwg5pZKvs32_PbmMFATSSln6OVFZb0rR5A8kDtYmkFU2Z65ArLKhMtwAhBxxEyNct4M2A/exec';
try{const context=await window.h23Analytics?.leadContext();if(context){for(const [key,value] of Object.entries(context))payload.set(key,value);}await fetch(endpoint,{method:'POST',body:payload,mode:'no-cors'});status.textContent='Your enquiry was sent for processing. Delivery cannot be confirmed on this page. If you do not receive a response, please email h23workss@gmail.com.';form.reset();}
catch(err){const body=`H23 Website Enquiry\\n\\nName: ${data.get('name')}\\nCompany: ${data.get('company')||'Not provided'}\\nEmail: ${data.get('email')}\\nService: ${data.get('service')}\\n\\nMessage:\\n${data.get('message')}`;status.textContent='Could not submit automatically. Opening a Gmail draft…';const gmail=`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent('h23workss@gmail.com')}&su=${encodeURIComponent('H23 Website Enquiry - '+data.get('service'))}&body=${encodeURIComponent(body)}`;window.open(gmail,'_blank','noopener,noreferrer');}
});}


// Homepage-only scroll reveal. Inner pages keep all content visible immediately.
if(document.querySelector('.home-hero') && !matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
 const revealGroups=['.home-intro-copy','.home-intro-image','.home-preview .section-heading','.preview-card','.home-service-heading','.mini-service','.home-bottom-cta'];
 const targets=[...new Set(revealGroups.flatMap(selector=>Array.from(document.querySelectorAll(selector))))];
 if(targets.length){
  document.documentElement.classList.add('js-home-reveal');
  targets.forEach((el)=>{
   el.classList.add('home-reveal');
   if(el.matches('.home-intro-copy'))el.classList.add('home-reveal-left');
   if(el.matches('.home-intro-image'))el.classList.add('home-reveal-right');
   const siblingIndex=el.parentElement?Array.from(el.parentElement.children).filter(node=>node.matches('.home-reveal')).indexOf(el):0;
   el.style.setProperty('--home-reveal-delay',Math.min(Math.max(siblingIndex,0)*65,260)+'ms');
  });
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('home-is-visible');observer.unobserve(entry.target);}});
  },{threshold:0.08,rootMargin:'0px 0px -24px 0px'});
  targets.forEach(el=>observer.observe(el));
 }
}


// H23 Works: Keep navigation highlighting in sync with page sections.
const navElement = document.querySelector('#nav');const navLinks = navElement
? Array.from(navElement.querySelectorAll('a[href^="#"]'))  : [];
const sections = navLinks
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(section => section && section.matches('main section[id]'));

if (navLinks.length && sections.length) {
  let ticking = false;
  let clickLockUntil = 0;

  const setActive = (id) => {
    navLinks.forEach(link => {
      const active = link.hash === `#${id}`;
      link.classList.toggle('active', active);

      if (active) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      const target = document.querySelector(link.getAttribute('href'));
      if (!target) return;

      setActive(target.id);
      clickLockUntil = Date.now() + 700;
    });
  });

  const updateActiveFromScroll = () => {
    ticking = false;

    if (Date.now() < clickLockUntil) return;

    const header = document.querySelector('.topbar');
    const activationY =
      (header?.getBoundingClientRect().height || 78) + 24;

    let current = sections[0];

    sections.forEach(section => {
      if (section.getBoundingClientRect().top <= activationY) {
        current = section;
      }
    });

    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2
    ) {
      current = sections[sections.length - 1];
    }

    setActive(current.id);
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateActiveFromScroll);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  window.addEventListener('load', requestUpdate);

  window.addEventListener('hashchange', () => {
    const target = document.querySelector(location.hash);
    if (target && target.matches('main section[id]')) {
      setActive(target.id);
    }
  });

  requestUpdate();
}