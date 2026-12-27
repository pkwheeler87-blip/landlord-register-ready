// First-year registration fee if a landlord registers their first property today.
// Formula and examples: GOV.UK "Register your rental property service: guidance for landlords", Fee for the service.
(function () {
  var DAY = 86400000, FEE = 65, CHARGE_FROM = Date.UTC(2027, 10, 15);
  function feeOn(y, m, d) {
    var reg = Date.UTC(y, m, d), renew = Date.UTC(y + 1, m, d);
    var yearLength = Math.round((renew - reg) / DAY);
    var freeDays = Math.max(0, Math.round((CHARGE_FROM - reg) / DAY));
    return Math.floor((FEE / yearLength) * (yearLength - freeDays) * 100 + 1e-9) / 100;
  }
  if (typeof module !== 'undefined') { module.exports = feeOn; return; }
  var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
  var v = {}; p.forEach(function (x) { v[x.type] = +x.value; });
  var fee = feeOn(v.year, v.month - 1, v.day);
  var when = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  var nodes = document.querySelectorAll('[data-fee-today]');
  for (var i = 0; i < nodes.length; i++) {
    if (fee >= FEE) { nodes[i].hidden = true; continue; }
    var f = nodes[i].querySelector('[data-fee]'), d = nodes[i].querySelector('[data-fee-date]');
    if (f) f.textContent = '£' + fee.toFixed(2);
    if (d) d.textContent = when;
    nodes[i].hidden = false;
  }
})();
