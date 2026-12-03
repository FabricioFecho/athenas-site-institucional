const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const mobileNav = window.matchMedia('(max-width: 650px)');

function closeMenu() {
  nav?.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.setAttribute('aria-label', 'Abrir menu');
  document.querySelectorAll('.nav-group.is-open').forEach(group => group.classList.remove('is-open'));
}

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  });
  document.querySelectorAll('.nav-group > a').forEach(link => link.addEventListener('click', event => {
    if (!mobileNav.matches) return;
    event.preventDefault();
    const group = link.closest('.nav-group');
    const open = group.classList.toggle('is-open');
    link.setAttribute('aria-expanded', String(open));
  }));
  nav.querySelectorAll('.dropdown a, .main-nav > a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  mobileNav.addEventListener('change', closeMenu);
}

// Reveal sections on entry; unsupported browsers keep all content visible.
const revealTargets = document.querySelectorAll('.intro-grid, .principles article, .service-card, .manifesto p, .method-steps article, .contact-grid > div, .contact-form');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('reveal-ready');
  revealTargets.forEach(element => element.classList.add('reveal'));
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
  }), { threshold: 0.12 });
  revealTargets.forEach(element => revealObserver.observe(element));
}

// Card tilt is restricted to mouse/trackpad so touch stays predictable.
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--tilt-x', `${-y * 3}deg`);
      card.style.setProperty('--tilt-y', `${x * 3}deg`);
      card.classList.add('is-pointed');
    });
    card.addEventListener('pointerleave', () => card.classList.remove('is-pointed'));
  });
}

// Configure the business destination when ATHENAS selects its commercial channel.
const ATHENAS_CONTACT = { email: '', whatsapp: '' };
const form = document.querySelector('#contactForm');
const note = document.querySelector('#formNote');
if (form) {
  const canEmail = Boolean(ATHENAS_CONTACT.email);
  const canWhatsApp = Boolean(ATHENAS_CONTACT.whatsapp);
  const submit = form.querySelector('[type="submit"]');
  if (!canEmail && !canWhatsApp) submit.disabled = true;
  else note.textContent = 'Seus dados serão encaminhados diretamente à equipe ATHENAS.';
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!canEmail && !canWhatsApp) { note.textContent = 'O canal de atendimento ainda não foi definido. Tente novamente mais tarde.'; return; }
    const data = new FormData(form);
    const lines = [`Nome: ${data.get('name')}`, `E-mail: ${data.get('email')}`, `Interesse: ${data.get('service')}`, `Mensagem: ${data.get('message')}`];
    if (canEmail) {
      const subject = encodeURIComponent(`Novo contato pelo site ATHENAS — ${data.get('service')}`);
      location.href = `mailto:${ATHENAS_CONTACT.email}?subject=${subject}&body=${encodeURIComponent(lines.join('\n'))}`;
    } else {
      const body = encodeURIComponent(`Olá! Vim pelo site da ATHENAS.\n${lines.join('\n')}`);
      window.open(`https://wa.me/${ATHENAS_CONTACT.whatsapp.replace(/\D/g, '')}?text=${body}`, '_blank', 'noopener');
    }
    note.textContent = 'Seu pedido foi preparado para envio. Confira a mensagem no canal de contato.';
  });
}