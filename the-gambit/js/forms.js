(function () {
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(title, body) {
    if (!toastEl) return;
    var titleEl = toastEl.querySelector('.toast-title');
    var bodyEl = toastEl.querySelector('.toast-body');
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.textContent = body;
    toastEl.classList.add('visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('visible');
    }, 5000);
  }

  var toastClose = document.querySelector('.toast-close');
  if (toastClose) {
    toastClose.addEventListener('click', function () {
      toastEl.classList.remove('visible');
      if (toastTimer) clearTimeout(toastTimer);
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function handleSubscribeForm(form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type="email"]');
      if (!input) return;
      var email = input.value.trim();
      if (!email) {
        input.focus();
        return;
      }
      if (!isValidEmail(email)) {
        input.style.borderColor = 'rgba(220,80,80,0.65)';
        input.focus();
        setTimeout(function () {
          input.style.borderColor = '';
        }, 2200);
        return;
      }
      input.value = '';
      showToast('Revisa tu inbox', 'Te hemos enviado un email de confirmación. Un paso más y ya eres parte de The Gambit.');
    });
  }

  document.querySelectorAll('.subscribe-form').forEach(handleSubscribeForm);

  var proBtn = document.getElementById('btn-subscribe-pro');
  if (proBtn) {
    proBtn.addEventListener('click', function () {
      showToast('Plan Gran Maestro', 'Te redirigimos al proceso de pago seguro. Un momento.');
    });
  }

  var leadForm = document.getElementById('lead-magnet-form');
  if (leadForm) {
    leadForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = leadForm.querySelector('input[type="email"]');
      if (!input) return;
      var email = input.value.trim();
      if (!email || !isValidEmail(email)) {
        if (input) {
          input.style.borderColor = 'rgba(220,80,80,0.65)';
          input.focus();
          setTimeout(function () { input.style.borderColor = ''; }, 2200);
        }
        return;
      }
      input.value = '';
      showToast('Guía en camino', 'Las 20 aperturas esenciales llegarán a tu inbox en los próximos minutos.');
    });
  }
})();
