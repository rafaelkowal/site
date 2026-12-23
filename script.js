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
