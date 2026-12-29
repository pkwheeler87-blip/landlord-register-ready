/* Holiday Lets quote form. Separate from the landlord form in site.js: different email subject, no landlord deadline. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, form = $('h-form'); if (!form) return;
  var errors = $('h-errors'), notice = $('h-notice');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var p = [];
    if (!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test($('h-postcode').value.trim())) p.push('Enter the full postcode of the holiday let, like TF1 1AA.');
    if (!$('h-beds').value) p.push('Choose the number of bedrooms.');
    if (!['h-gas', 'h-elec', 'h-epc'].some(function (i) { return $(i).checked; })) p.push('Tick at least one check.');
    if (!$('h-type').value) p.push('Choose the type of property.');
    if (!$('h-name').value.trim()) p.push('Enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('h-email').value.trim())) p.push('Enter an email address, like name@example.com.');
    if ($('h-phone').value.replace(/\D/g, '').length < 10) p.push('Enter a phone number the firm can reach you on.');
    if (!$('h-consent').checked) p.push('Tick the box to agree to us passing your details on, or we cannot send your request.');
    notice.style.display = 'none';
    if (p.length) {
      errors.innerHTML = '<strong>Please fix ' + (p.length === 1 ? 'this' : 'these') + ' before sending:</strong><ul></ul>';
      var ul = errors.querySelector('ul');
      p.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
      errors.style.display = 'block'; errors.focus(); return;
    }
    errors.style.display = 'none';
    var btn = form.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = 'Sending...';
    function show(html) { notice.innerHTML = html; notice.style.display = 'block'; notice.focus(); }
    function failed() {
      btn.disabled = false; btn.textContent = 'Request quotes';
      show('<strong>Sorry, that did not send.</strong> Please email <a href="mailto:hello@landlordregisterready.co.uk">hello@landlordregisterready.co.uk</a> with your postcode and what you need.');
    }
    fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        if (!j || !j.success) { failed(); return; }
        form.style.display = 'none';
        show('<strong>Thanks, your request has been sent.</strong> If we have a firm for your area, it will contact you with a price. If not, we will email you to say so. You don\u2019t have to book.');
      }).catch(failed);
  });
})();
