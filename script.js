const menuToggle=document.querySelector('.menu-toggle');const nav=document.querySelector('#nav');
if(menuToggle&&nav){menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false')}));}
document.querySelector('#year').textContent=new Date().getFullYear();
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
const form=document.querySelector('#contactForm');
if(form){form.addEventListener('submit',async e=>{e.preventDefault();const status=document.querySelector('#formStatus');const data=new FormData(form);const payload=new URLSearchParams();for(const key of ['name','company','email','service','message'])payload.append(key,data.get(key)||'');status.textContent='Sending your enquiry…';
/* Preview mode: connect to the existing H23 Apps Script endpoint when available. */
const endpoint='https://script.google.com/macros/s/AKfycbwg5pZKvs32_PbmMFATSSln6OVFZb0rR5A8kDtYmkFU2Z65ArLKhMtwAhBxxEyNct4M2A/exec';
try{await fetch(endpoint,{method:'POST',body:payload,mode:'no-cors'});status.textContent='Your enquiry has been submitted. If you do not receive a response, please email h23workss@gmail.com.';form.reset();}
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
