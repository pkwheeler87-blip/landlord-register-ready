// Making Tax Digital section: start-date check, income sum, price filter, time and quote calculators.
// Everything runs in the browser. Nothing is sent or saved.
(function(){
var $=function(i){return document.getElementById(i)},num=function(i){var v=$(i).value;return v===''?null:+v};
var gbp=function(x){return '£'+x.toLocaleString('en-GB',{minimumFractionDigits:x%1?2:0,maximumFractionDigits:2})};
// Start-date rules: GOV.UK, "Find out if and when you need to use Making Tax Digital for Income Tax".
// Income is self-employment plus property, before expenses. The thresholds are "more than", not "at least".
function start(a){
 if(a.a24>50000)return 2026;
 if(a.a25>30000)return 2027;
 if(a.a26>20000)return 2028;
 return 0;
}
window.MTD={start:start};
var fill=function(o,big,small,list,hint){o.innerHTML='<span class="pill soon">'+small+'</span><div class="big num">'+big+'</div><ul>'+list.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'+(hint?'<p class="where">'+hint+'</p>':'')};
var c=$('chk');
if(c){var run=function(){
 var o=$('chk-out'),a={a24:num('c-24'),a25:num('c-25'),a26:num('c-26')},v=[a.a24,a.a25,a.a26];
 if(v.some(function(x){return x!==null&&!(x>=0)})){fill(o,'Check the numbers','Something is not right',['Use amounts of £0 or more.']);return}
 if(v.every(function(x){return x===null})){fill(o,'Your start date','Fill in the boxes above',['Use the total before expenses, not your profit.','If you are also a landlord, add the rent your tenants paid you.']);return}
 var y=start(a),ex=$('c-ex').checked,h=ex?'You ticked a circumstance that can mean an exemption or a delay. Check it on GOV.UK before you do anything else.':'A guide, not tax advice. HMRC works from the tax returns you send.';
 // A later year can only be trusted once the earlier ones are known
 var gap=(y===0&&v.indexOf(null)>-1)||(y===2027&&a.a24===null)||(y===2028&&(a.a24===null||a.a25===null));
 if(gap)h='You left a year blank, and it could change this answer. '+h;
 if(y===2026)fill(o,'You should have started','Your likely start date was 6 April 2026',['Sign up now if you have not. Late updates in 2026 to 2027 do not earn penalty points.','Next update due: <strong>7 February 2027</strong>, then 7 May 2027.','Your 2025 to 2026 tax return is still due by 31 January 2027 in the usual way.'],h);
 else if(y===2027)fill(o,'6 April 2027','Your likely start date',['First update due: <strong>7 August 2027</strong>.','No penalty points for late updates in your first year. The yearly return still counts.','Choose software before April, so your records start on day one.'],h);
 else if(y===2028)fill(o,'6 April 2028','Your likely start date',['First update due: <strong>7 August 2028</strong>.','This rests on your 2026 to 2027 income, so check again when the year ends.','You have time. There is no need to pay for anything yet.'],h);
 else fill(o,gap?'Not on these figures':'Not required yet','Your likely answer',['You carry on with a normal Self Assessment return.','Check again each year. From April 2028 the line is £20,000 before expenses.'],h)};
 c.addEventListener('input',run);c.addEventListener('change',run);run()}
var tb=$('ptabs');
if(tb)tb.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;tb.querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});document.querySelectorAll('.stack tbody tr').forEach(function(r){r.hidden=b.dataset.t!=='all'&&r.dataset.t!==b.dataset.t})});
var PD=$('pd')?JSON.parse($('pd').textContent):[];
var up=$('inc');
if(up){var add=function(){var s=0,bad=false,any=false;up.querySelectorAll('input').forEach(function(i){if(i.value!==''){any=true;var x=+i.value;if(!(x>=0))bad=true;s+=x}});var o=$('inc-out');
 o.innerHTML=bad?'<h3>Check the numbers</h3><p>Use amounts of £0 or more.</p>':!any?'<h3>Your qualifying income</h3><p>Fill in the boxes to add it up.</p>':'<h3>'+gbp(Math.round(s))+'</h3><p>'+(s>50000?'That is over all three thresholds.':s>30000?'That is over the £30,000 and £20,000 thresholds.':s>20000?'That is over the £20,000 threshold only.':'That is not over any of the thresholds.')+'</p><p>Which threshold matters depends on the tax year this income belongs to. <a href="../">Find your start date</a>.</p>'};
 up.addEventListener('input',add);add()}
var wf=$('worth');
if(wf){var ws=function(){var o=$('worth-out'),r=num('w-rate'),q=num('w-q'),y=num('w-y');
 if([r,q,y].some(function(x){return x===null||!(x>=0)})){o.innerHTML='<h3>Fill in all three</h3><p>Use 0 or more in each box.</p>';return}
 var h=q*4+y,t=h*r,ok=PD.filter(function(x){return x.t==='accountant'&&x.y<=t});
 o.innerHTML='<h3>'+h.toLocaleString('en-GB')+(h===1?' hour':' hours')+' a year, worth '+gbp(Math.round(t))+'</h3><p>That is the most it makes sense to pay someone, and only if they save you all of it. You still have to hand over your records and approve the figures.</p>'+(ok.length?'<p><strong>Accountants listed at or under that:</strong></p><ul>'+ok.map(function(x){return '<li>'+x.n+', '+gbp(x.y)+' a year</li>'}).join('')+'</ul>':'<p><strong>No accountant we list costs that little.</strong> Free software and your own time look like the better deal.</p>')};
 wf.addEventListener('input',ws);ws()}
var qf=$('quote');
if(qf){var FREE={start:'<strong>Working out your start date:</strong> our <a href="../">start-date check</a> does it, using the GOV.UK rules.',signup:'<strong>Signing up with HMRC:</strong> it is free on GOV.UK. An accountant can do it for you, but it should be a small part of the price.',soft:'<strong>Software:</strong> several products are free. Ask why you need the paid one.'},
 PAY={upd:'<strong>Quarterly updates:</strong> ask who does the bookkeeping first. Sending totals is quick. Sorting receipts is the real work.',books:'<strong>Bookkeeping:</strong> usually where the value is. Ask how many transactions are covered.',ret:'<strong>The yearly return:</strong> check it is in the price. Some firms charge for it separately.',advice:'<strong>Tax advice:</strong> worth paying for if your affairs are not simple. Ask who you will speak to.'};
 var qs=function(){var o=$('quote-out'),t=$('q-t').value,p=num('q-p');
 if(p===null){o.innerHTML='<h3>Your result</h3><p>Enter the price and it will appear here.</p>';return}
 if(!(p>=0)){o.innerHTML='<h3>Check the price</h3><p>Use £0 or more.</p>';return}
 var y=p*($('q-per').value==='m'?12:1)*($('q-vat').value==='plus'?1.2:1),l=PD.filter(function(x){return x.t===t}).sort(function(a,b){return a.y-b.y}),lo=l[0].y,hi=l[l.length-1].y,n=l.filter(function(x){return x.y<=y}).length;
 var H='<h3>'+gbp(Math.round(y*100)/100)+' a year</h3><p>'+(y>hi?'That is above the advertised prices we list. Your quote may include work that those prices leave out.':y<lo?'That is below the advertised prices we list. Check what it leaves out.':n+' of the '+l.length+' options we list cost this or less.')+' Listed prices run from '+(lo?gbp(lo):'free')+' to '+gbp(hi)+' a year.</p>';
 var inc=[].map.call(qf.querySelectorAll('[name=inc]:checked'),function(x){return x.value}),f=inc.filter(function(x){return FREE[x]}),g=inc.filter(function(x){return PAY[x]});
 if(f.length)H+='<p><strong>Parts you could get free</strong></p><ul>'+f.map(function(x){return '<li>'+FREE[x]+'</li>'}).join('')+'</ul>';
 if(g.length)H+='<p><strong>Parts to look at closely</strong></p><ul>'+g.map(function(x){return '<li>'+PAY[x]+'</li>'}).join('')+'</ul>';
 var q=[];if($('q-vat').value==='?')q.push('Is VAT on top? It adds 20%, and you cannot claim it back unless you are VAT registered.');if(inc.indexOf('ret')<0)q.push('Is the yearly tax return included?');if(t==='accountant'&&inc.indexOf('soft')<0)q.push('Do I pay for software as well?');q.push('What will it cost after any opening offer ends?','How do I leave, and do I keep my records?');if(t==='accountant')q.push('Which professional body supervises you?');
 o.innerHTML=H+'<p><strong>Ask before you agree</strong></p><ul>'+q.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul>'};
 qf.addEventListener('input',qs);qf.addEventListener('change',qs);qs()}
var at=$('aitabs');if(at){var cs=document.querySelectorAll('[data-ai]'),show=function(k){cs.forEach(function(c){c.hidden=c.dataset.ai!==k});at.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.k===k)})};
 at.hidden=false;show('se');at.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(b.dataset.k)});
 document.querySelectorAll('[data-copy]').forEach(function(b){b.hidden=false;b.addEventListener('click',function(){var p=$(b.dataset.copy),s=document.querySelector('[data-said="'+b.dataset.copy+'"]'),
  ok=function(){s.textContent='Copied. Now paste it into your AI.'},no=function(){var r=document.createRange();r.selectNodeContents(p);var g=getSelection();g.removeAllRanges();g.addRange(r);var d=false;try{d=document.execCommand('copy')}catch(e){}d?ok():s.textContent='The text is selected. Copy it from your menu.'};
  navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(p.textContent).then(ok,no):no()})})}
})();
