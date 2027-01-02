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

  // Show only the chosen region until the visitor asks for the rest. Without JavaScript all nine show.
  var tl = $('timeline'), tlAll = $('tl-all');
  function allRegions(open) {
    if (!tl || !tlAll) return;
    tl.classList.toggle('one', !open);
    tlAll.setAttribute('aria-expanded', String(open));
    tlAll.textContent = open ? 'Show only my region' : 'See all nine regions';
  }
  if (tl && tlAll) { tlAll.hidden = false; allRegions(false); tlAll.addEventListener('click', function () { allRegions(tl.classList.contains('one')); }); }

  // Postcode lookup: finds the region from the property's postcode using postcodes.io.
  var PCR = { 'West Midlands': 'wm', 'East of England': 'ee', 'East Midlands': 'em', 'South East': 'se', 'Yorkshire and The Humber': 'yh', 'North West': 'nw', 'North East': 'ne', 'London': 'ln', 'South West': 'sw' };
  var AREAS = { Birmingham: 'birmingham', Coventry: 'coventry', Dudley: 'dudley', Sandwell: 'sandwell', Solihull: 'solihull', Walsall: 'walsall', Wolverhampton: 'wolverhampton', Cambridge: 'cambridge', Colchester: 'colchester', Ipswich: 'ipswich', Luton: 'luton', Norwich: 'norwich', Peterborough: 'peterborough', 'Southend-on-Sea': 'southend-on-sea' };
  if ($('pc-form')) $('pc-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var out = $('pc-out'), raw = $('pc-in').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    function say(t) { out.textContent = t; out.hidden = false; if (/list below/.test(t)) allRegions(true); }
    if (!/^[A-Z]{1,2}[0-9][A-Z0-9]?[0-9][A-Z]{2}$/.test(raw)) { say('Enter the full postcode of the rental property, for example B17 8LG.'); return; }
    say('Looking that up…');
    fetch('https://api.postcodes.io/postcodes/' + encodeURIComponent(raw)).then(function (r) { return r.json(); }).then(function (d) {
      var x = d && d.result;
      if (!x) { say('We could not find that postcode. Check it, or pick your region from the list below.'); return; }
      if (x.country !== 'England' || !PCR[x.region]) { say(x.postcode + ' is in ' + (x.country || 'another part of the UK') + '. This register covers England only. Scotland, Wales and Northern Ireland have their own schemes.'); return; }
      var id = PCR[x.region], r = REGIONS[id]; show(id);
      out.textContent = x.postcode + ' is in ' + (x.admin_district ? x.admin_district + ', ' : '') + x.region + '. Register by ' + long.format(utc(r.e)) + '. ';
      if (AREAS[x.admin_district]) { var l = document.createElement('a'); l.href = 'areas/' + AREAS[x.admin_district] + '/'; l.textContent = 'What ' + x.admin_district + ' landlords need to know'; out.appendChild(l); }
      if ($('f-postcode') && !$('f-postcode').value.trim()) { $('f-postcode').value = x.postcode; near(); }
      out.hidden = false; count('postcode-lookup');
    }).catch(function () { say('The lookup is not responding. Pick your region from the list below.'); });
  });
  document.querySelectorAll('#timeline .row').forEach(function (b) {
    var stt = status(REGIONS[b.dataset.r]);
    if (stt.k === 'closed') b.classList.add('closed');
    if (stt.k === 'open') b.classList.add('open');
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
    // Links from our own pages pick a region without counting as a card scan: /?rg=wm
    var qg = (window.location.search.match(/[?&]rg=([a-z]{2})(?:&|$)/) || [])[1];
    if (qg && REGIONS[qg]) { $('region').value = qg; show(qg); } else { show($('region').value || 'wm'); }
  }

  // Calendar file built in the browser: nothing is sent anywhere.
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(a, plus) { var d = new Date(Date.UTC(a[0], a[1] - 1, a[2] + (plus || 0))); return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()); }
  function esc(t) { return t.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,'); }
  function parts(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? [+m[1], +m[2], +m[3]] : null; }
  function vevent(o) {
    var L = ['BEGIN:VEVENT', 'UID:' + o.uid + '@landlordregisterready.co.uk',
      'DTSTAMP:' + ymd([now.getFullYear(), now.getMonth() + 1, now.getDate()]) + 'T000000Z',
      'DTSTART;VALUE=DATE:' + ymd(o.d), 'DTEND;VALUE=DATE:' + ymd(o.d, 1)];
    if (o.yearly) L.push('RRULE:FREQ=YEARLY');
    L.push('SUMMARY:' + esc(o.title), 'DESCRIPTION:' + esc(o.text), 'URL:' + o.url);
    o.alarms.forEach(function (n) { L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(o.title) + ' in ' + n + ' days', 'TRIGGER:-P' + n + 'D', 'END:VALARM'); });
    L.push('END:VEVENT'); return L;
  }
  var SITE = 'https://landlordregisterready.co.uk/';
  function makeReminder(src, opts) {
    var id = $('region').value, r = REGIONS[id]; if (!r) return;
    var sel = $('region'), name = sel.options[sel.selectedIndex].text;
    opts = opts || { deadline: true };
    var ev = [], kinds = [];
    if (opts.deadline) { kinds.push('deadline'); ev.push(vevent({ uid: id + '-deadline', d: r.e, title: 'Landlord register deadline: ' + name,
      text: 'Last day to register rental properties in ' + name + ' on the government register. Register at https://www.gov.uk/register-your-rental-property . Guide: ' + SITE,
      url: SITE, alarms: [60, 30, 7] })); }
    if (opts.deadline && !opts.reg) { kinds.push('annual'); var y1 = [r.e[0] + 1, r.e[1], r.e[2]];
      ev.push(vevent({ uid: id + '-annual-check', d: y1, yearly: true, title: 'Landlord register: yearly check',
      text: 'About a year since your regional registration deadline. Your registration renews yearly, on the date you registered, and a gas safety check is needed every 12 months. Check your renewal on GOV.UK: https://www.gov.uk/register-your-rental-property . Check your certificates and get renewal quotes: ' + SITE + '?src=renew-annual#get-certificates',
      url: SITE + '?src=renew-annual#get-certificates', alarms: [30, 7] })); }
    if (opts.reg) { kinds.push('reg'); var a1 = [opts.reg[0] + 1, opts.reg[1], opts.reg[2]];
      ev.push(vevent({ uid: 'reg-renewal-' + ymd(a1), d: a1, yearly: true, title: 'Landlord register: yearly renewal due',
      text: 'Your registration on the government landlord register is due for its yearly renewal around now. Renew on GOV.UK: https://www.gov.uk/register-your-rental-property . Check your certificates are still in date: ' + SITE + '?src=renew-reg',
      url: SITE + '?src=renew-reg', alarms: [30, 7] })); }
    if (opts.gas) { kinds.push('gas'); var g = [opts.gas[0] + 1, opts.gas[1], opts.gas[2]];
      ev.push(vevent({ uid: 'gas-' + ymd(g), d: g, yearly: true, title: 'Gas safety check due',
      text: 'Your gas safety record runs out today. A Gas Safe registered engineer has to check the property every 12 months. Get a renewal quote through Landlord Register Ready: ' + SITE + '?src=renew-gas#get-certificates',
      url: SITE + '?src=renew-gas#get-certificates', alarms: [30, 7] })); }
    if (opts.elec) { kinds.push('elec'); ev.push(vevent({ uid: 'elec-' + ymd(opts.elec), d: opts.elec, title: 'Electrical safety report (EICR) expires',
      text: 'Your electrical safety report runs out today. Get a renewal quote through Landlord Register Ready: ' + SITE + '?src=renew-elec#get-certificates',
      url: SITE + '?src=renew-elec#get-certificates', alarms: [60, 30] })); }
    if (opts.epc) { kinds.push('epc'); ev.push(vevent({ uid: 'epc-' + ymd(opts.epc), d: opts.epc, title: 'EPC expires',
      text: 'Your energy performance certificate runs out today. Get a renewal quote through Landlord Register Ready: ' + SITE + '?src=renew-epc#get-certificates',
      url: SITE + '?src=renew-epc#get-certificates', alarms: [60, 30] })); }
    if (!ev.length) return false;
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Landlord Register Ready//EN'];
    ev.forEach(function (e) { lines = lines.concat(e); });
    lines.push('END:VCALENDAR');
    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'landlord-reminders-' + id + '.ics';
    document.body.appendChild(a); a.click(); a.remove();
    count('calendar-download'); if (src) count(src);
    kinds.forEach(function (k) { if (k !== 'deadline') count('remind-' + k); });
    return true;
  }
  $('cal-btn').addEventListener('click', function () { makeReminder(); });
  document.querySelectorAll('details.how').forEach(function (d) { d.addEventListener('toggle', function () { if (d.open) count('how-to-check-open'); }); });
  var ready = $('ready');
  if (ready) ready.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.dataset.a, out = $('ready-a');
      ready.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      out.innerHTML = a === 'yes'
        ? 'Good. You are ready to register.'
        : 'Open "How to check yours" on each card below.';
      out.hidden = false;
      count('ready-' + a);
    });
  });
  var panel = $('remind-panel');
  if ($('cal-btn-2') && panel) {
    $('cal-btn-2').addEventListener('click', function () { panel.hidden = !panel.hidden; this.setAttribute('aria-expanded', String(!panel.hidden)); if (!panel.hidden) count('reminder-panel-open'); });
    $('remind-go').addEventListener('click', function () {
      var o = { deadline: $('rm-deadline').checked }, msg = $('remind-msg'), missing = false;
      [['reg', 'rm-reg'], ['gas', 'rm-gas'], ['elec', 'rm-elec'], ['epc', 'rm-epc']].forEach(function (p) {
        if (!$(p[1]).checked) return;
        var d = parts($(p[1] + '-d').value); if (d) o[p[0]] = d; else missing = true;
      });
      if (missing) { msg.textContent = 'Add a date for each reminder you have ticked.'; msg.hidden = false; return; }
      var ok = makeReminder('reminder-button', o);
      msg.textContent = ok ? 'Done. Open the downloaded file to add the reminders to your calendar.' : 'Tick at least one reminder.';
      msg.hidden = false;
    });
  }
  var rs = /[?&]src=renew-(reg|gas|elec|epc|annual)(?:&|$|#)/.exec(window.location.search + '&');
  if (rs) count('return-' + rs[1]);

  document.querySelectorAll('[data-pick]').forEach(function (a) {
    a.addEventListener('click', function () { var c = $(a.dataset.pick); if (c && !c.checked) c.click(); });
  });


  // Anonymous counters: running totals only, no cookies, nothing about the visitor.
  function count(key) {
    try { fetch('https://abacus.jasoncameron.dev/hit/landlordregisterready/' + key, { mode: 'no-cors', keepalive: true }).catch(function () {}); } catch (e) {}
  }
  count('home-view');
  if (/[?&]src=acct(?:&|$)/.test(window.location.search)) count('accountant-scan');
  if (/[?&]src=agent(?:&|$)/.test(window.location.search)) count('agent-scan');
  // A partner firm's own link: /?src=acct-firm-name or /?src=agent-firm-name
  // A regional card: /?src=landlord-ee, acct-ee or agent-ee. Counted in the card's total and in a total for that region.
  var rg = /[?&]src=(landlord|acct|agent)-(wm|ee|em|se|yh|nw|ne|ln|sw)(?:&|$)/.exec(window.location.search);
  if (rg) { var rk = { landlord: 'landlord-scan', acct: 'accountant-scan', agent: 'agent-scan' }[rg[1]]; count(rk); count(rk + '-' + rg[2]); }
  var pr = rg ? null : /[?&]src=(acct|agent)-([a-z0-9-]{2,40})(?:&|$)/.exec(window.location.search);
  if (pr) { count(pr[1] === 'acct' ? 'accountant-scan' : 'agent-scan'); count('ref-' + pr[1] + '-' + pr[2]); }
  // Remember which card, newsletter or firm link this visit came from, for this tab only, so an enquiry can record it.
  var ch = /[?&]src=((?:acct|agent)(?:-[a-z0-9-]{2,40})?|landlord|news|agentnews|poppadoms)(?:&|$)/.exec(window.location.search);
  if (rg) { try { sessionStorage.setItem('lrr-src', rg[1]); } catch (e) {} }
  else if (ch) { try { sessionStorage.setItem('lrr-src', ch[1]); } catch (e) {} }
  // A town page can pre-tick one certificate: /?c=epc
  var qc = (window.location.search.match(/[?&]c=(gas|elec|epc)(?:&|$)/) || [])[1];
  if (qc && $('c-' + qc)) { $('c-' + qc).checked = true; count('town-' + qc); }
  if (/[?&]src=landlord(?:&|$)/.test(window.location.search)) count('landlord-scan');
  if (/[?&]src=poppadoms(?:&|$)/.test(window.location.search)) count('ref-poppadoms');
  if (/[?&]src=news(?:&|$)/.test(window.location.search)) count('newsletter-visit');
  if (/[?&]src=agentnews(?:&|$)/.test(window.location.search)) count('agent-newsletter-visit');
  if (window.location.hash === '#get-certificates') count('quote-arrival');
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a') : null; if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.slice(-17) === '#get-certificates') count('quote-click');
    else if (h.indexOf('mailto:') === 0) count('email-click');
  });
  var form = $('enquiry'), errors = $('errors'), notice = $('notice');
  // Portfolio landlords: ask for the other postcodes when more than one property is chosen.
  var cnt = $('f-count'), more = $('f-more-wrap');
  function portfolio() {
    var many = cnt.value !== '1';
    more.hidden = !many;
    $('f-postcode-l').textContent = many ? 'Postcode of the first rental property' : 'Postcode of the rental property';
  }
  cnt.addEventListener('change', portfolio);
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest ? ev.target.closest('a[data-portfolio]') : null; if (!a) return;
    cnt.value = '5 or more'; portfolio(); count('portfolio-click');
  });
  portfolio();
  // Which postcode districts our approved firms take requests for. Source: the Firms sheet, rows approved by Paul.
  // Last updated 30 Dec 2026. A bare area ('IP') means every district in it; [from, to] pairs are district numbers.
  var COVER = {
    'c-gas': { WS: 1, WV: 1, DY: 1, TF: 1, LN: [[1, 13]], PE: [[10, 25]], NG: [[22, 24], [31, 34]], DN: [[21, 21]] },
    'c-elec': { WV: [[1, 14]], WS: [[1, 6], [10, 12]], DY: [[3, 3]], TF: [[1, 8], [10, 12]], ST: [[16, 21]], IP: 1, CO: 1 },
    'c-epc': { B: [[26, 28], [36, 37], [40, 40], [90, 94]], NN: 1, NG: 1, DE: 1, LN: 1, LE: 1, S: 1, DN: 1, IP: [[1, 10], [14, 14], [21, 22], [24, 25]], NR: [[1, 18], [35, 35]] }
  };
  var WHO = { 'c-gas': 'a gas engineer', 'c-elec': 'an electrician', 'c-epc': 'an EPC assessor' };
  function covered(id, area, num) {
    var c = COVER[id][area]; if (!c) return false; if (c === 1) return true;
    return c.some(function (r) { return num >= r[0] && num <= r[1]; });
  }
  function near() {
    var box = $('near'); if (!box) return;
    var m = /^([A-Z]{1,2})(\d{1,2})[A-Z]?\d[A-Z]{2}$/.exec($('f-postcode').value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
    var ids = ['c-gas', 'c-elec', 'c-epc'].filter(function (id) { return $(id).checked; });
    if (!m || !ids.length) { box.hidden = true; box.textContent = ''; return; }
    var yes = [], no = [];
    ids.forEach(function (id) { (covered(id, m[1], +m[2]) ? yes : no).push(WHO[id]); });
    box.textContent = '';
    function line(cls, t) { var p = document.createElement('p'); p.className = cls; p.textContent = t; box.appendChild(p); }
    if (yes.length) line('yes', 'We have ' + yes.join(' and ') + ' covering ' + m[1] + m[2] + '.');
    if (no.indexOf(WHO['c-gas']) > -1) line('no', 'We don\'t have a gas engineer for ' + m[1] + m[2] + ' yet. You can find one on the Gas Safe Register.');
    var rest = no.filter(function (x) { return x !== WHO['c-gas']; });
    if (rest.length) line('no', 'We don\'t have ' + rest.join(' or ') + ' for ' + m[1] + m[2] + ' yet. You can still ask. We\'ll look for one, and email you if we can\'t find anyone.');
    box.hidden = false;
  }
  ['c-gas', 'c-elec', 'c-epc'].forEach(function (id) { $(id).addEventListener('change', near); });
  $('f-postcode').addEventListener('input', near);
  near();
  // Two steps: the property first, contact details second. Without JavaScript the whole form shows.
  var step2 = $('step2'), nextWrap = $('next-wrap'), nextBtn = $('f-next');
  if (step2 && nextWrap && nextBtn) {
    step2.style.display = 'none'; nextWrap.hidden = false;
    nextBtn.addEventListener('click', function () {
      var p = [];
      if (!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test($('f-postcode').value.trim())) p.push('Enter the full postcode of the rental property, like B13 8AB.');
      if (!$('f-beds').value) p.push('Choose the number of bedrooms.');
      if (!['c-gas', 'c-elec', 'c-epc'].some(function (id) { return $(id).checked; })) p.push('Tick at least one certificate.');
      if (p.length) {
        errors.innerHTML = '<strong>Please fix ' + (p.length === 1 ? 'this' : 'these') + ' first:</strong><ul></ul>';
        var ul = errors.querySelector('ul');
        p.forEach(function (x) { var li = document.createElement('li'); li.textContent = x; ul.appendChild(li); });
        errors.style.display = 'block'; errors.focus(); return;
      }
      errors.style.display = 'none';
      // Certificates we have no firm for yet. Say so here instead of taking a request we cannot pass on.
      var NO_FIRM_YET = { 'c-gas': true };
      var cover = $('cover-note'), gasLink = '<a href="https://www.gassaferegister.co.uk/" rel="noopener">Gas Safe Register</a>';
      var affGas = ' Or book online with <a id="aff-gas" href="https://www.awin1.com/cread.php?awinmid=25022&awinaffid=3197087" target="_blank" rel="sponsored nofollow noopener">Energy Performance Certificates UK</a>, a national booking service. We earn a commission if you book through that link.';
      if (cover) cover.style.display = 'none';
      // Gas requests are taken only where an approved gas engineer covers the postcode: see COVER['c-gas'] above.
      var pcNum = +((($('f-postcode').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^[A-Z]{1,2}(\d{1,2})[A-Z]?\d[A-Z]{2}$/) || [])[1] || 0);
      var pcArea = (($('f-postcode').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^[A-Z]{1,2}/) || [''])[0];
      // Anonymous demand count: postcode area (letters only, never the full postcode) by certificate.
      if (pcArea) { [['c-gas', 'gas'], ['c-elec', 'eicr'], ['c-epc', 'epc']].forEach(function (c) { if ($(c[0]).checked) { count('dem-' + c[1]); count('dem-' + pcArea.toLowerCase() + '-' + c[1]); } }); }
      if (cover && $('c-gas').checked && NO_FIRM_YET['c-gas'] && !covered('c-gas', pcArea, pcNum)) {
        count('unmet-gas');
        var others = $('c-elec').checked || $('c-epc').checked;
        cover.innerHTML = others
          ? '<strong>We do not have a gas engineer for your area yet.</strong> We will pass on the rest of your request. For the gas safety check, find a registered engineer on the ' + gasLink + '.' + affGas
          : '<strong>We do not have a gas engineer for your area yet,</strong> so we cannot arrange a gas safety quote here. You can find a registered engineer near you on the ' + gasLink + '.' + affGas + ' If you also need an electrical report or an EPC, tick it above and carry on.';
        cover.style.display = 'block';
        var ag = $('aff-gas'); if (ag) ag.addEventListener('click', function () { count('aff-gas'); });
        if (!others) { cover.focus(); return; }
      }
      step2.style.display = ''; nextWrap.hidden = true; count('form-step1');
      var h = $('step2-h'); if (h) h.focus();
    });
  }
  form.addEventListener('submit', function (ev) {
    if (step2 && step2.style.display === 'none') { ev.preventDefault(); if (nextBtn) nextBtn.click(); return; }
    var problems = [];
    var name = $('f-name').value.trim(), email = $('f-email').value.trim(), pc = $('f-postcode').value.trim();
    var picked = ['c-gas', 'c-elec', 'c-epc'].filter(function (id) { return $(id).checked; });
    if (!name) problems.push('Enter your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) problems.push('Enter an email address, like name@example.com.');
    if ($('f-phone').value.replace(/\D/g, '').length < 10) problems.push('Enter a phone number the firm can reach you on.');
    if (!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(pc)) problems.push('Enter the full postcode of the rental property, like B13 8AB.');
    if (!$('f-type').value) problems.push('Choose the type of property.');
    if (!$('f-beds').value) problems.push('Choose the number of bedrooms.');
    if (!$('f-let').value) problems.push('Say whether the property is tenanted at the moment.');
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
      notice.innerHTML = '<strong>Sorry, that did not send.</strong> Nothing has been stored. Please email <a href="mailto:hello@landlordregisterready.co.uk">hello@landlordregisterready.co.uk</a> instead.';
      notice.style.display = 'block'; notice.focus();
      return;
    }
    // Send in the background so a failure can be shown here instead of on a bare error page.
    ev.preventDefault();
    var thanks = new URL('thanks/', window.location.href.split('#')[0].split('?')[0]).href + '?r=' + encodeURIComponent($('region').value || '');
    var btn = form.querySelector('button[type=submit]'), label = btn.textContent;
    $('f-region').value = $('region').value || ''; try { if ($('f-src')) $('f-src').value = sessionStorage.getItem('lrr-src') || 'direct'; } catch (e) {} var data = new FormData(form); data.delete('redirect');
    btn.disabled = true; btn.textContent = 'Sending...';
    function failed() {
      btn.disabled = false; btn.textContent = label;
      notice.innerHTML = '<strong>Sorry, that did not send.</strong> Nothing has been stored. Please email <a href="mailto:hello@landlordregisterready.co.uk">hello@landlordregisterready.co.uk</a> with your postcode and the certificates you need.';
      notice.style.display = 'block'; notice.focus(); count('form-failed');
    }
    fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: data })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .then(function (j) { if (j && j.success) { count('form-sent'); window.location.href = thanks; } else { window.__lrrFormError = j && j.message; failed(); } })
      .catch(failed);
  });
})();
