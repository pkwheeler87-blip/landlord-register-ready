(function () {
  var DAY = 86400000;
  var REGIONS = {
    wm: { s: [2026, 12, 15], e: [2027, 3, 14], where: 'Includes Birmingham, Coventry, Staffordshire, Shropshire, Herefordshire, Warwickshire and Worcestershire.' },
    ee: { s: [2027, 1, 15], e: [2027, 4, 14], where: 'Includes Norfolk, Suffolk, Cambridgeshire, Essex, Hertfordshire and Bedfordshire.' },
    em: { s: [2027, 2, 15], e: [2027, 5, 14], where: 'Includes Derbyshire, Nottinghamshire, Leicestershire, Northamptonshire, Rutland and most of Lincolnshire.' },
    se: { s: [2027, 3, 15], e: [2027, 6, 14], where: 'Includes Kent, Surrey, Sussex, Hampshire, Berkshire, Oxfordshire, Buckinghamshire and the Isle of Wight.' },
    yh: { s: [2027, 4, 15], e: [2027, 7, 14], where: 'Includes North, South, West and East Yorkshire and northern Lincolnshire.' },
    nw: { s: [2027, 5, 15], e: [2027, 8, 14], where: 'Includes Greater Manchester, Merseyside, Lancashire, Cheshire and Cumbria.' },
    ne: { s: [2027, 6, 15], e: [2027, 9, 14], where: 'Includes Tyne and Wear, County Durham, Northumberland and Teesside.' },
    ln: { s: [2027, 7, 15], e: [2027, 10, 14], where: 'Covers every London borough and the City of London.' },
    sw: { s: [2027, 8, 15], e: [2027, 11, 14], where: 'Includes Cornwall, Devon, Dorset, Somerset, Bristol, Gloucestershire and Wiltshire.' }
  };
  function utc(a) { return Date.UTC(a[0], a[1] - 1, a[2]); }
  function $(id) { return document.getElementById(id); }
  function days(n) { return n + (n === 1 ? ' day' : ' days'); }
  if (!$('region')) return;

  var now = new Date();
  var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  var long = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

  function status(r) {
    var s = utc(r.s), e = utc(r.e);
    if (today < s) return { k: 'soon', n: Math.round((s - today) / DAY) };
    if (today <= e) return { k: 'open', n: Math.round((e - today) / DAY) };
    return { k: 'closed', n: Math.round((today - e) / DAY) };
  }

  function show(id) {
    var r = REGIONS[id]; if (!r) return;
    var st = status(r), pill = $('r-pill'), big = $('r-big');
    pill.className = 'pill ' + st.k;
    big.className = 'big num';
    if (st.k === 'open') {
      pill.textContent = 'Registration open';
      big.textContent = st.n === 0 ? 'Last day to register' : days(st.n) + ' left to register';
      if (st.n <= 30) big.className += ' warn';
    } else if (st.k === 'soon') {
      pill.textContent = 'Opens in ' + days(st.n);
      big.textContent = 'Register by ' + long.format(utc(r.e));
    } else {
      pill.textContent = 'Deadline passed';
      big.textContent = 'Closed ' + days(st.n) + ' ago';
      big.className += ' warn';
    }
    $('r-window').textContent = long.format(utc(r.s)) + ' to ' + long.format(utc(r.e));
    $('r-where').textContent = r.where + (st.k === 'soon' ? ' You can register early.' : '');
    $('region').value = id;
    var b2 = $('cal-btn-2'); if (b2) b2.textContent = 'Create a reminder for ' + $('region').options[$('region').selectedIndex].text;
    document.querySelectorAll('#timeline .row').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.r === id ? 'true' : 'false');
    });
  }

  $('region').addEventListener('change', function () { show(this.value); });
  document.querySelectorAll('#timeline .row').forEach(function (b) {
    if (status(REGIONS[b.dataset.r]).k === 'closed') b.classList.add('closed');
    b.addEventListener('click', function () { show(b.dataset.r); });
  });

  var axisStart = Date.UTC(2026, 11, 1), pos = (today - axisStart) / (365 * DAY);
  if (pos >= 0 && pos <= 1) { var t = $('today'); t.style.left = (pos * 100).toFixed(2) + '%'; t.style.display = 'block'; }

  // A card or QR link can pre-select a region: /?r=wm
  var qr = (window.location.search.match(/[?&]r=([a-z]{2})(?:&|$)/) || [])[1];
  if (qr && REGIONS[qr]) {
    show(qr);
    if (typeof count === 'function') count('card-scan');
    var cb = $('cal-btn'); if (cb && cb.scrollIntoView) cb.scrollIntoView({ block: 'center' });
  } else {
    show($('region').value || 'wm');
  }

  // Calendar file built in the browser: nothing is sent anywhere.
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(a, plus) { var d = new Date(Date.UTC(a[0], a[1] - 1, a[2] + (plus || 0))); return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()); }
  function makeReminder(src) {
    var id = $('region').value, r = REGIONS[id]; if (!r) return;
    var sel = $('region'), name = sel.options[sel.selectedIndex].text;
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Landlord Register Ready//EN', 'BEGIN:VEVENT',
      'UID:' + id + '-deadline@landlordregisterready.co.uk', 'DTSTAMP:' + ymd([now.getFullYear(), now.getMonth() + 1, now.getDate()]) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(r.e), 'DTEND;VALUE=DATE:' + ymd(r.e, 1),
      'SUMMARY:Landlord register deadline: ' + name,
      'DESCRIPTION:Last day to register rental properties in ' + name + ' on the government register. Register at https://www.gov.uk/register-your-rental-property . Guide: https://landlordregisterready.co.uk/',
      'URL:https://landlordregisterready.co.uk/'];
    [60, 30, 7].forEach(function (d) { lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Landlord register deadline in ' + d + ' days', 'TRIGGER:-P' + d + 'D', 'END:VALARM'); });
    lines.push('END:VEVENT', 'END:VCALENDAR');
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'landlord-register-deadline-' + id + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    count('calendar-download'); if (src) count(src);
  }
  $('cal-btn').addEventListener('click', function () { makeReminder(); });
  document.querySelectorAll('.check-q').forEach(function (l) { l.addEventListener('click', function () { count('check-to-quote'); }); });
  var ready = $('ready');
  if (ready) ready.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.dataset.a, out = $('ready-a');
      ready.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      out.innerHTML = a === 'yes'
        ? 'Good. Create your reminder above and you are set.'
        : 'Check the date on each one before your window closes. <a href="#check">Use the two-minute check below</a>.';
      out.hidden = false;
      count('ready-' + a);
    });
  });
  if ($('cal-btn-2')) $('cal-btn-2').addEventListener('click', function () { makeReminder('reminder-button'); });

  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { var c = $(a.dataset.pick); if (c && !c.checked) c.click(); });
  });


  // Anonymous counters: running totals only, no cookies, nothing about the visitor.
  function count(key) {
    try { fetch('https://abacus.jasoncameron.dev/hit/landlordregisterready/' + key, { mode: 'no-cors', keepalive: true }).catch(function () {}); } catch (e) {}
  }
  count('home-view');
  if (/[?&]src=acct(?:&|$)/.test(window.location.search)) count('accountant-scan');
  if (window.location.hash === '#get-certificates') count('quote-arrival');
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a') : null; if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.slice(-17) === '#get-certificates') count('quote-click');
    else if (h.indexOf('mailto:') === 0) count('email-click');
  });
  var form = $('enquiry'), errors = $('errors'), notice = $('notice');
  form.addEventListener('submit', function (ev) {
    var problems = [];
    var name = $('f-name').value.trim(), email = $('f-email').value.trim(), pc = $('f-postcode').value.trim();
    var picked = ['c-gas', 'c-elec', 'c-epc'].filter(function (id) { return $(id).checked; });
    if (!name) problems.push('Enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) problems.push('Enter an email address, like name@example.com.');
    if (!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(pc)) problems.push('Enter the full postcode of the rental property, like B13 8AB.');
    if (!picked.length) problems.push('Tick at least one certificate.');
    if (!$('f-consent').checked) problems.push('Tick the box to agree to us passing your details on, or we cannot send your request.');
    if (problems.length) {
      ev.preventDefault();
      notice.style.display = 'none';
      errors.innerHTML = '<strong>Please fix ' + (problems.length === 1 ? 'this' : 'these') + ' before sending:</strong><ul></ul>';
      var ul = errors.querySelector('ul');
      problems.forEach(function (p) { var li = document.createElement('li'); li.textContent = p; ul.appendChild(li); });
      errors.style.display = 'block'; errors.focus();
      return;
    }
    errors.style.display = 'none';
    count('form-attempt');
    // Until a real Web3Forms access key is set, say so plainly and send nothing.
    if ($('f-key').value === 'WEB3FORMS_ACCESS_KEY') {
      ev.preventDefault();
      notice.style.display = 'block'; notice.focus();
      return;
    }
    // Send the visitor back to this site's thank-you page, whatever address it is served from.
    $('f-redirect').value = new URL('thanks/', window.location.href.split('#')[0]).href;
  });
})();
