// Anos de experiência e ano atual, sempre atualizados
const now = new Date();
document.querySelectorAll('[data-years-since]').forEach((el) => {
  el.textContent = String(now.getFullYear() - Number(el.dataset.yearsSince));
});
document.getElementById('ano').textContent = String(now.getFullYear());

// Fallback para navegadores sem scroll-driven animations
if (
  !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
  matchMedia('(prefers-reduced-motion: no-preference)').matches &&
  'IntersectionObserver' in window
) {
  document.documentElement.classList.add('js-reveal');
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

// Formulário de contato --------------------------------------------------
const form = document.getElementById('contact-form');
const statusEl = document.getElementById('form-status');
const FORM_ENDPOINT = 'https://formsubmit.co/ajax/rafael@kowal.com.br';

const setStatus = (message, isError = false) => {
  statusEl.textContent = message;
  statusEl.classList.toggle('is-error', isError);
};

if (form) {
  const fields = form.querySelectorAll('input:not([type="hidden"]):not([name="_honey"]), textarea');
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const touched = new WeakSet();

  const isUserInvalid = (el) =>
    supportsUserInvalid ? el.matches(':user-invalid') : touched.has(el) && !el.validity.valid;

  // Liga a mensagem de erro (data-error) ao campo somente enquanto ela aparece
  const syncAria = (el) => {
    const invalid = isUserInvalid(el);
    el.classList.toggle('user-invalid-fallback', !supportsUserInvalid && invalid);
    el.setAttribute('aria-invalid', String(invalid));
    const errorId = el.dataset.error;
    if (errorId) {
      if (invalid) el.setAttribute('aria-describedby', errorId);
      else el.removeAttribute('aria-describedby');
    }
  };

  fields.forEach((el) => {
    el.setAttribute('aria-invalid', 'false');
    el.addEventListener('blur', () => {
      if (el.value) touched.add(el);
      syncAria(el);
    });
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') syncAria(el);
    });
    // Tentativa de envio inválida: o navegador dispara 'invalid' e foca o 1º campo
    el.addEventListener('invalid', () => {
      touched.add(el);
      requestAnimationFrame(() => syncAria(el));
    });
  });

  // Só é chamado quando a validação nativa passa
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    setStatus('Enviando…');

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(form),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || String(result.success) !== 'true') throw new Error(result.message);

      form.reset();
      fields.forEach((el) => {
        touched.delete(el);
        syncAria(el);
      });
      setStatus('Mensagem enviada! Obrigado pelo contato, responderei em breve.');
    } catch {
      setStatus(
        'Não foi possível enviar agora. Tente novamente ou escreva para rafael@kowal.com.br.',
        true
      );
    } finally {
      button.disabled = false;
    }
  });

  // Retorno do envio sem JavaScript (redirecionamento do FormSubmit)
  if (new URLSearchParams(location.search).has('enviado')) {
    setStatus('Mensagem enviada! Obrigado pelo contato, responderei em breve.');
  }
}
