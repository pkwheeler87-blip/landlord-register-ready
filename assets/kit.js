// Personal link, QR code and checklist for partner firms. Runs in the browser only: nothing typed here is sent anywhere.
(function () {
  var SITE = 'https://landlordregisterready.co.uk';
  var kind = document.documentElement.getAttribute('data-kit') || 'acct';
  var $ = function (id) { return document.getElementById(id); };
  var name = $('kit-name'); if (!name) return;
  var news = $('news-text'), newsOriginal = news ? news.textContent : '';
  function count(key) { try { fetch('https://abacus.jasoncameron.dev/hit/landlordregisterready/' + key, { mode: 'no-cors', keepalive: true }).catch(function () {}); } catch (e) {} }
  function slugify(s) { return s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, ''); }
  var counted = false;
  function draw() {
    var firm = name.value.replace(/[<>]/g, '').trim().slice(0, 60), slug = slugify(firm), out = $('kit-out');
    if (slug.length < 2) { out.hidden = true; if (news) news.textContent = newsOriginal; return; }
    var src = kind + '-' + slug, link = SITE + '/?src=' + src;
    $('kit-link').textContent = link.replace('https://', '');
    $('kit-link').setAttribute('data-link', link);
    $('kit-check').href = '../checklist/?from=' + encodeURIComponent(firm) + '&src=' + src;
    $('kit-tell').href = 'mailto:hello@landlordregisterready.co.uk?subject=' + encodeURIComponent('Our link: ' + firm) + '&body=' + encodeURIComponent('Firm: ' + firm + '\nOur link: ' + link + '\n\nPlease send us our numbers.');
    if (news) news.textContent = newsOriginal.replace(/landlordregisterready\.co\.uk\/\?src=[a-z]+/, 'landlordregisterready.co.uk/?src=' + src);
    var q = qrcode(0, 'M'); q.addData(link); q.make();
    var n = q.getModuleCount(), scale = 10, pad = 4, size = (n + pad * 2) * scale;
    var c = document.createElement('canvas'); c.width = c.height = size;
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, size, size); x.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var col = 0; col < n; col++) if (q.isDark(r, col)) x.fillRect((col + pad) * scale, (r + pad) * scale, scale, scale);
    var url = c.toDataURL('image/png');
    $('kit-qr').innerHTML = ''; var img = new Image(); img.src = url; img.alt = 'QR code for ' + link; img.width = 180; img.height = 180; $('kit-qr').appendChild(img);
    $('kit-png').href = url; $('kit-png').setAttribute('download', 'landlord-register-qr-' + slug + '.png');
    out.hidden = false;
    if (!counted) { counted = true; count(kind === 'agent' ? 'agent-kit-made' : 'accountant-kit-made'); }
  }
  name.addEventListener('input', draw);
  $('kit-copy').addEventListener('click', function () {
    var link = $('kit-link').getAttribute('data-link'), msg = $('kit-msg');
    function done() { msg.textContent = 'Copied.'; }
    function fallback() { var r = document.createRange(); r.selectNodeContents($('kit-link')); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); msg.textContent = 'The link is selected: press Ctrl+C or Cmd+C.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, fallback); else fallback();
  });
})();
