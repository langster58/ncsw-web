"""Builds the prototype: index.html (vehicle page: only what helps choose a system), system.html
(one system in full) and infinite-baffle.html (an article, opened from tooltips in a new tab).
Every definition is written once, in TERMS. It is printed in each page's HTML and the
tooltip reads it from there, so it works with scripts off and for readers that run none."""
import re,math,html,pathlib
HERE=pathlib.Path(__file__).parent
TERMS={ # key: category, name, definition, page with the full explanation
'head':('Source','Factory head unit','The screen or stereo in the dash that came with the car. It plays the music and sends it on toward the speakers.'),
'vdeq':('Source','Volume-dependent EQ','This head unit changes the balance of bass and treble as you turn the volume up or down. The Helix keeps it at one steady volume, so the balance stays put, and you set the volume after it.'),
'fullrange':('Source','Full-range signal','A signal that still has all of the music in it, from the lowest bass to the highest treble, with nothing held back.'),
'signal':('Source','Signal','The music as electricity, before an amplifier makes it strong enough to move a speaker.'),
'dsp':('Signal','DSP','A digital signal processor: a small computer for sound. It sets which notes go to each speaker, how loud, and exactly when.'),
'conductor':('Signal','Helix Conductor','A small controller with a display. It sets the volume and switches between saved sound setups.'),
'woofer':('Front stage','Woofer','The larger speaker in a door. It plays the upper bass and the middle of the music, where most of a voice sits.'),
'tweeter':('Front stage','Silk-dome tweeter','A small speaker for the highest sounds, such as cymbals. The part that moves is a dome made of silk.'),
'wideband':('Front stage','Wideband speaker','One small speaker that plays most of a voice by itself, so the voice comes from a single place up high.'),
'sub':('Subwoofers','Subwoofer','A speaker built only for bass, including notes too low for a door speaker to play well.'),
'frontsub':('Subwoofers','Front sub','A subwoofer mounted at the front of the cabin, so some of the bass comes from where the singer seems to be.'),
'ib':('Enclosure','Infinite baffle','Mounting a subwoofer on a wall between the trunk and the cabin. The wall keeps the sound off the back of the speaker from canceling the sound off the front, which is the job a box usually does.','infinite-baffle.html'),
'sealed':('Enclosure','Sealed box','A closed box behind the subwoofer. The air trapped inside pushes back on the cone like a spring.'),
'ported':('Enclosure','Ported box','A box with a tube or slot open to the car. Around one low note, the air in the opening adds to the bass.'),
'amp':('Amplification','Amplifier','Takes the small signal from the processor and makes it strong enough to move the speakers.'),
'rated':('Amplification','Rated power','The steady power the maker says a speaker can take.'),
'dyno':('Amplification','Dyno','A test bench that measures how much power an amplifier really puts out, so we don’t rely only on the maker’s number.'),
'tuned':('Signal','Tuned','We measure the system in the car, then set the level, timing and tone of each speaker so they play together.'),
'fs':('Subwoofers','Resonance','The note a speaker moves at most easily. Below it, the bass gets quieter the lower you go.'),
'q':('Subwoofers','Q','A number for how tightly the cone is controlled at its resonance. About 0.7 is even. Higher numbers put a bump in the bass before it falls away.'),
}
CSS="""
@font-face{font-family:'Creato Display';font-weight:700;font-display:swap;src:url('fonts/CreatoDisplay-Bold.woff2') format('woff2')}
@font-face{font-family:Inter;font-weight:100 900;font-display:swap;src:url('fonts/Inter-Variable.woff2') format('woff2')}
:root{color-scheme:light;--ink:#09080e;--body:#333;--gray:#656565;--accent:#0576cc;--soft:#e6f1fb;--sky:#3ba8e2;--line:#d9dce2}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:20px}
body{margin:0;background:#fff;color:var(--body);font:17px/1.62 Inter,system-ui,sans-serif;overflow-x:clip}
.in{max-width:1080px;margin:auto;padding-inline:max(5vw,20px)}
header{background:var(--ink);color:#fff}header .in{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:60px}
header a{color:#fff;text-decoration:none;padding:10px 0}header b{font:700 18px/1.2 'Creato Display',Inter,sans-serif}header span{font-size:14px;color:#c9ccd4}
nav{font-size:14px;color:var(--gray);padding-top:22px}a{color:var(--accent);text-underline-offset:3px}nav a{display:inline-block;padding:6px 0}
h1,h2,h3{font-family:'Creato Display',Inter,sans-serif;color:var(--ink);text-wrap:balance}
h1{font-size:clamp(34px,5.6vw,56px);line-height:1.04;letter-spacing:-.02em;margin:14px 0 14px;max-width:15em}
h2{font-size:clamp(26px,3.4vw,36px);line-height:1.1;letter-spacing:-.01em;margin:0 0 14px}h3{font-size:21px;line-height:1.25;margin:0 0 6px}
p{margin:0 0 16px;max-width:42em}.lead{font-size:19px;line-height:1.55}
section{padding-block:clamp(34px,5vw,60px);border-top:1px solid var(--line)}section.first{border:0;padding-top:0}
.term{color:var(--accent);cursor:help;text-decoration:underline dotted;text-decoration-thickness:1.5px;text-underline-offset:5px;border-radius:3px;padding:3px 0;-webkit-tap-highlight-color:transparent}
.term:hover,.term[aria-expanded=true]{background:var(--soft);text-decoration-style:solid}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
#tip{position:absolute;z-index:5;width:min(330px,calc(100vw - 32px));background:var(--ink);color:#d9dbe1;border-radius:12px;padding:13px 17px 16px;box-shadow:0 10px 32px rgba(9,8,14,.28);font-size:15px;line-height:1.5;visibility:hidden;outline:1px solid rgba(255,255,255,.28)}
#tip.on{visibility:visible}#tip .cat{display:block;color:var(--sky);font-size:13px;font-weight:600;padding-bottom:9px;margin-bottom:10px;border-bottom:1px solid rgba(255,255,255,.18)}
#tip .item{display:block;color:#fff;font-size:17px;font-weight:600;line-height:1.3;margin-bottom:4px}
#tip a{display:inline-block;color:#fff;font-weight:600;padding:10px 0 4px}#tip a[hidden]{display:none}
#tip i{position:absolute;left:var(--x);width:12px;height:12px;background:var(--ink);transform:translateX(-50%) rotate(45deg);top:-5px}#tip.up i{top:auto;bottom:-5px}
dl.terms{columns:2;column-gap:48px;margin:0;font-size:15px;line-height:1.5}dl.terms div{break-inside:avoid;padding:0 0 16px}dl.terms dt{font-weight:600;color:var(--ink)}dl.terms dt small{font-weight:400;font-size:13px;color:var(--gray);margin-left:6px}dl.terms dd{margin:0}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:12px 14px 12px 0;border-bottom:1px solid var(--line);vertical-align:top}th{color:var(--ink);font-weight:600;font-size:15px}
footer{background:var(--ink);color:#c9ccd4;font-size:15px;padding-block:30px}footer p{margin:0}
.after{margin-top:18px}figure{margin:26px 0}figure svg{display:block;width:100%;height:auto}figcaption{font-size:15px;color:var(--gray);margin-top:10px;max-width:44em}
svg text{font-family:Inter,system-ui,sans-serif}
@media(max-width:700px){dl.terms{columns:1}header span{display:none}}
summary{font-weight:600;color:var(--ink);cursor:pointer;padding:10px 0}details dl{padding-top:14px}#tip a span{font-weight:400;color:#c9ccd4}
@media print{#tip{display:none}}
"""
JS="""
{const tip=document.getElementById('tip'),[,cat,item,def,more]=tip.children;let cur=null,pin=false,timer;
const place=()=>{if(!cur)return;const rs=[...cur.getClientRects()],w=tip.offsetWidth,h=tip.offsetHeight,last=rs[rs.length-1],first=rs[0],
 up=last.bottom+h+18>innerHeight&&first.top-h-18>0,r=up?first:last,mid=r.left+r.width/2,left=Math.max(16,Math.min(mid-w/2,document.documentElement.clientWidth-w-16));
 tip.classList.toggle('up',up);tip.style.left=left+scrollX+'px';tip.style.top=(up?r.top-h-11:r.bottom+11)+scrollY+'px';tip.style.setProperty('--x',Math.max(18,Math.min(mid-left,w-18))+'px')};
const hide=()=>{clearTimeout(timer);if(cur){cur.setAttribute('aria-expanded','false');cur.removeAttribute('aria-describedby')}cur=null;pin=false;tip.classList.remove('on')};
const show=b=>{clearTimeout(timer);if(cur!==b){hide();cur=b;const e=document.querySelector(b.getAttribute('href'));
 cat.textContent=e.dataset.cat;item.textContent=e.dataset.name;def.textContent=e.querySelector('.d').textContent;const l=e.querySelector('a');more.hidden=!l;if(l)more.href=l.getAttribute('href');
 b.setAttribute('aria-expanded','true');b.setAttribute('aria-describedby','tip');tip.classList.add('on')}place()};
const later=()=>{if(!pin){clearTimeout(timer);timer=setTimeout(hide,160)}};
for(const b of document.querySelectorAll('a.term')){b.setAttribute('role','button');b.setAttribute('aria-expanded','false');
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!pin)show(b)});b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')later()});
 b.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();b.click()}});
 b.addEventListener('click',e=>{e.preventDefault();if(cur===b&&pin)hide();else{show(b);pin=true;if(e.detail===0&&!more.hidden)more.focus()}})}
tip.addEventListener('pointerenter',()=>clearTimeout(timer));tip.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')later()});
document.addEventListener('click',e=>{if(!e.target.closest('.term,#tip'))hide()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur){const b=cur;hide();b.focus()}});addEventListener('resize',place)}
"""
def page(title,desc,search,body,css='',js='',self_=None):
    used=[]
    def t(m):
        k=m[2]
        if k not in used: used.append(k)
        return f'<a class="term" href="#term-{k}">{m[1]}</a>'
    body=re.sub(r'\{([^|{}]+)\|(\w+)\}',t,body)
    def row(k):
        c,n,d,*l=TERMS[k]
        more=f' <a href="{l[0]}" target="_blank" rel="noopener">Read the article (new tab)</a>' if l and l[0]!=self_ else ''
        return f'<div id="term-{k}" data-cat="{c}" data-name="{n}"><dt>{n}<small>{c}</small></dt><dd><span class="d">{d}</span>{more}</dd></div>'
    terms='<section><div class="in"><details><summary>Terms on this page</summary><dl class="terms">'+''.join(map(row,sorted(used,key=lambda k:TERMS[k][1].lower())))+'</dl></details></div></section>'
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<title>{title}</title>
<meta name="claude:search" content="{search}">
<meta name="description" content="{desc}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>{CSS}{css}</style></head><body>
<header><div class="in"><a href="index.html"><b>North Coast Soundworks</b></a><span>Car audio systems, designed for your car</span></div></header>
<main>{body}{terms}</main>
<footer><div class="in"><p>North Coast Soundworks, Cleveland, Ohio. Systems designed for your car, installed and tuned at one price.</p></div></footer>
<div id="tip" role="tooltip"><i></i><span class="cat"></span><span class="item"></span><span class="def"></span><a href="#" target="_blank" rel="noopener" hidden>Read the article <span>(new tab)</span></a></div>
<script>{JS}{js}</script></body></html>'''

# ---------------------------------------------------------------- 2014 Camaro
# Lowest installed price of each system by how the music gets in, worked out with the live
# site's own pricing code on 2026-12-13 for every 2014 Camaro trim. On the base factory
# audio, music through the factory head unit needs a Helix. (phone, head unit coupe, head unit convertible)
CARPLAY=162.99
SYS=[('trunk',[('Two-way system',1199.89,2593.92,2305.93,'A {woofer|woofer} in each door and a {tweeter|tweeter} on each side up front.'),
('Wideband system',1382.04,2053.04,2053.04,'A {wideband speaker|wideband} on each side up high plays most of the voice. Woofers in the doors play the notes below it.')]),
('front',[('Two-way with a front sub',2234.85,2882.47,2882.47,'One 10 inch sub through the floor, under a front seat.'),
('Wideband with a front sub',2304.67,3105.29,3105.29,'One 10 inch sub through the floor, under a front seat.'),
('Two-way with two sealed front subs',2331.22,3002.22,3002.22,'Two 8 inch subs in {sealed boxes|sealed} under the seats. The floor is not cut.'),
('Two-way with two front subs',2343.24,3014.24,3014.24,'Two subs through the floor, one under each front seat.'),
('Wideband with two sealed front subs',2401.04,3369.38,3369.38,'Two 8 inch subs in sealed boxes under the seats. The floor is not cut.'),
('Wideband with two front subs',2413.06,3369.38,3369.38,'Two subs through the floor, one under each front seat.')])]
def li(n,p,c,v,d):
    name=f'<a href="system.html">{n}</a>' if n=='Two-way with two front subs' else n
    return f'<li data-p="{p}" data-c="{c}" data-v="{v}"><div><h4>{name}</h4><p>{d}</p></div><div class="pr"><span>from</span><strong>${p:,.2f}</strong><span>installed</span></div></li>'
lists={k:''.join(li(*x) for x in v) for k,v in SYS}
opt=lambda name,vals:''.join(f'<label><input type="radio" name="{name}" value="{v}"{" checked" if i==d else ""}><span>{v}</span></label>' for (vs,d) in [vals] for i,v in enumerate(vs))
def way(v,title,text,checked=''):
    return f'<label class="way"><input type="radio" name="music" value="{v}"{checked}><span><b>{title}</b>{text}<em data-from="{v}"></em></span></label>'
car=f'''
<div class="in"><nav aria-label="Breadcrumb"><a href="#top">Home</a> / 2014 Chevrolet Camaro</nav>
<section class="first" id="top"><h1>Sound systems designed for the 2014 Chevrolet Camaro</h1>
<p class="lead">There are eight, starting at $1,199.89 installed and {{tuned|tuned}} in Cleveland.</p>
<form id="car"><div class="pick" hidden><fieldset><legend>Trim</legend>{opt('trim',(['LS','LT','SS','ZL1','Z/28'],1))}</fieldset>
<fieldset><legend>Body style</legend>{opt('body',(['Coupe','Convertible'],0))}</fieldset>
<fieldset><legend>Factory audio</legend>{opt('audio',(['Base','Boston Acoustics'],0))}</fieldset></div>
<fieldset class="ways"><legend><h2>How do you want to play music?</h2></legend><div>
{way('phone','From your phone','<i>It connects straight to the new system. The factory head unit stays in the dash, but its volume knob won’t control your music.</i>',' checked')}
{way('factory','From the factory head unit','<i data-a="Base">You keep the screen and controls you have, and set the volume with a {separate remote|conductor}. This takes a Helix processor, because the head unit has {volume-dependent EQ|vdeq}.</i><i data-a="Boston Acoustics">Everything works the way it does now, including the volume knob.</i>')}
{way('radio','From a new head unit with CarPlay','<i>A 9 inch Android screen made for the 2010 to 2015 Camaro replaces the factory one.</i>')}
</div></fieldset></form></section></div>

<section><div class="in"><h2>Choose a system</h2>
<p id="basis" aria-live="polite">Each price is for playing music from your phone. It includes the parts, the installation and the tuning.</p>
<h3>Subwoofers in the trunk</h3>
<ul class="sys">{lists['trunk']}</ul>
<h3>Subwoofers in the trunk and up front</h3>
<p>A {{front sub|frontsub}} puts some of the bass up front, where the singer seems to be. These start with one of the two systems above.</p>
<ul class="sys">{lists['front']}</ul></div></section>'''

# ------------------------------------------------------------ one system in full
PARTS=[('Doors','A 6.5 inch Silver Flute {woofer|woofer} in each door'),
('Up front','A 1 inch Eminence {silk-dome tweeter|tweeter} on each side, in the factory spot on the windshield pillar'),
('Under the front seats','An 8 inch Dayton Ultimax II {front sub|frontsub} through the floor on each side'),
('Trunk','A 15 inch Sky High FXB {subwoofer|sub} on an {infinite baffle|ib} wall'),
('Amplifier for the front','Recoil RED1800.5, for the doors, the tweeters and the two 8s'),
('Amplifier for the trunk','Vevor BP-1500.1D, for the 15'),
('Processor','Helix DSP.3S {DSP|dsp}, with the {Helix Conductor|conductor}')]
sysp='''
<div class="in"><nav aria-label="Breadcrumb"><a href="index.html">2014 Chevrolet Camaro</a> / Two-way with two front subs</nav>
<section class="first"><h1>Two-way with two front subs</h1>
<p class="lead">For the 2014 Chevrolet Camaro coupe with the base factory audio.</p>
<p class="big">$3,492.52 <span>installed and {tuned|tuned}</span></p><p class="after">This version has better parts than the starting one. With the factory head unit playing the music, this system starts at $3,014.24.</p></section></div>
<section><div class="in"><h2>What it does</h2>
<p>The doors and tweeters play the music, with most of the voice coming from the doors. A subwoofer under each front seat puts some of the bass up front with it. A 15 in the trunk plays the lowest notes.</p>
<p>The factory head unit stays in the dash and plays your music. Its {volume-dependent EQ|vdeq} is why this system has a Helix processor. You set the volume with the Helix Conductor.</p></div></section>
<section><div class="in"><h2>What’s in it</h2><dl class="fit">'''+''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in PARTS)+'''</dl></div></section>
<section><div class="in"><h2>How the power matches</h2>
<p>We match each amplifier to the {rated power|rated} of the subwoofers it runs, going by what it measured on a {dyno|dyno} and not only the maker’s number.</p>
<table><thead><tr><th>Subwoofers</th><th>Rated for</th><th>Amplifier measured</th></tr></thead><tbody>
<tr><th scope="row">Two 8s, as a pair</th><td>800 watts</td><td>933 watts</td></tr>
<tr><th scope="row">The 15</th><td>1,500 watts</td><td>1,917 watts</td></tr></tbody></table></div></section>
<section><div class="in"><h2>What the installation changes</h2>
<p>An opening is cut in the floor under each front seat. A wall goes between the trunk and the cabin, so the rear seat no longer opens to the trunk.</p>
<p>The trunk stays open for cargo because there is no box in it. If you would rather have a {sealed|sealed} or {ported box|ported}, or have the floor left whole, those are separate choices.</p></div></section>'''
carcss="""
form{border-top:1px solid var(--ink);padding-top:20px;margin-top:28px}fieldset{border:0;margin:0;padding:0}legend{font-size:14px;font-weight:600;color:var(--ink);padding:0 0 7px}
.pick{display:flex;flex-wrap:wrap;gap:18px 36px}.pick[hidden]{display:none}label{display:inline-block;position:relative;margin:0 6px 6px 0}label input{position:absolute;opacity:0;inset:0}label span{display:flex;align-items:center;min-height:44px;padding:0 15px;border:1px solid #9aa0ab;border-radius:8px;font-size:16px;cursor:pointer}
label input:checked+span{background:var(--ink);border-color:var(--ink);color:#fff}label input:focus-visible+span{outline:2px solid var(--accent);outline-offset:2px}label input:disabled+span{color:#767b85;border-color:var(--line);text-decoration:line-through;cursor:not-allowed}
.ways{margin-top:34px}.ways legend h2{margin:0 0 8px}.ways>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.ways .way{display:block;margin:0}.ways .way>span{display:flex;flex-direction:column;align-items:flex-start;height:100%;padding:16px 17px 17px;border-radius:12px;font-size:16px;line-height:1.5;color:var(--body)}.way b{font-size:18px;color:var(--ink);margin-bottom:5px}.way i{font-style:normal}.way i[hidden]{display:none}.way em{font-style:normal;font-weight:600;color:var(--ink);margin-top:auto;padding-top:12px}.way em:empty{display:none}
.ways .way input:checked+span{background:#fff;border-color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent);color:var(--body)}.way .term{position:relative;z-index:1}
h3{margin-top:34px}h4{font:700 20px/1.25 'Creato Display',Inter,sans-serif;color:var(--ink);margin:0 0 5px}
.sys{list-style:none;margin:12px 0 0;padding:0}.sys li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 32px;border-top:1px solid var(--line);padding:20px 0}.sys p{margin:0}
.pr{text-align:right}.pr strong{display:block;font:700 25px/1.2 'Creato Display',Inter,sans-serif;color:var(--ink)}.pr span{font-size:14px;color:var(--gray)}
.big{font:700 40px/1.1 'Creato Display',Inter,sans-serif;color:var(--ink);margin:22px 0 0}.big span{font:400 17px Inter,sans-serif;color:var(--body)}
.fit{margin:0}.fit div{display:grid;grid-template-columns:220px minmax(0,1fr);gap:4px 24px;border-top:1px solid var(--line);padding:14px 0}.fit dt{font-weight:600;color:var(--ink)}.fit dd{margin:0}
@media(max-width:800px){.ways>div{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.sys li,.fit div{grid-template-columns:minmax(0,1fr)}.pr{text-align:left}table{font-size:15px}}
"""
carjs="""
{const f=document.getElementById('car'),P={phone:0,factory:0,radio:162.99},usd=n=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),A={LS:['Base'],'Z/28':['Base'],ZL1:['Boston Acoustics'],LT:['Base','Boston Acoustics'],SS:['Base','Boston Acoustics']},B={LS:['Coupe'],'Z/28':['Coupe']};
const limit=(n,ok)=>{const r=[...f.elements[n]];for(const i of r)i.disabled=ok&&!ok.includes(i.value);if(f.elements[n].value===''||r.find(i=>i.checked)?.disabled)r.find(i=>!i.disabled).checked=true};
const draw=()=>{const t=f.elements.trim.value;limit('body',B[t]);limit('audio',A[t]);const b=f.elements.body.value,a=f.elements.audio.value;
 for(const e of document.querySelectorAll('[data-a]'))e.hidden=e.dataset.a!==a;
 const price=(e,w)=>+(w==='factory'&&a==='Base'?(b==='Coupe'?e.dataset.c:e.dataset.v):e.dataset.p)+P[w],all=[...document.querySelectorAll('.sys li')],m=f.elements.music.value;
 for(const e of document.querySelectorAll('[data-from]'))e.textContent='Systems from '+usd(Math.min(...all.map(x=>price(x,e.dataset.from))));
 for(const l of document.querySelectorAll('.sys'))[...l.children].sort((x,y)=>price(x,m)-price(y,m)).forEach(x=>{x.querySelector('strong').textContent=usd(price(x,m));l.append(x)});
 document.getElementById('basis').textContent='Each price is for playing music from '+{phone:'your phone',factory:'the factory head unit',radio:'a new head unit, which is included'}[m]+'. It includes the parts, the installation and the tuning.'};
f.querySelector('.pick').hidden=false;f.addEventListener('change',draw);f.addEventListener('submit',e=>e.preventDefault());draw()}
"""

# ------------------------------------------------------------ infinite baffle
FS,QTS,VAS=29.5,.70,69.2/28.3168      # Sky High FXB 15, maker figures (cu ft)
def inbox(v): k=math.sqrt(1+VAS/v); return FS*k,QTS*k
def db(f,fc,q): r=f/fc; return 20*math.log10(r*r/math.sqrt((1-r*r)**2+(r/q)**2))
TRUNK,BOX=inbox(11),inbox(2)
W,H,L,T,R,Bt=760,400,56,20,742,346
X=lambda f:L+(R-L)*math.log(f/15)/math.log(100/15); Y=lambda d:T+(Bt-T)*(6-d)/24
def curve(p): return 'M'+' L'.join(f'{X(f):.1f},{Y(db(f,*p)):.1f}' for f in [15*(100/15)**(i/90) for i in range(91)])
grid=''.join(f'<line x1="{L}" x2="{R}" y1="{Y(d):.1f}" y2="{Y(d):.1f}" stroke="{"#9aa0ab" if d==0 else "#e3e5ea"}"/><text x="{L-8}" y="{Y(d)+5:.1f}" text-anchor="end" font-size="14" fill="#656565">{"+" if d>0 else ""}{d}</text>' for d in (6,0,-6,-12,-18))
grid+=''.join(f'<line x1="{X(f):.1f}" x2="{X(f):.1f}" y1="{T}" y2="{Bt}" stroke="#eef0f3"/><text x="{X(f):.1f}" y="{Bt+20}" text-anchor="middle" font-size="14" fill="#656565">{f}</text>' for f in (15,20,30,40,60,80,100))
d25=db(25,*TRUNK)-db(25,*BOX)
chart=f'''<svg viewBox="0 0 {W} {H}" role="img" aria-label="Bass level by note for the same 15 inch subwoofer. At 25 hertz the trunk wall is {d25:.1f} decibels louder than a 2 cubic foot sealed box."><g>{grid}</g>
<text x="{(L+R)/2}" y="{H-8}" text-anchor="middle" font-size="14" fill="#656565">Note, in hertz (lower notes on the left)</text>
<path d="{curve(BOX)}" fill="none" stroke="#656565" stroke-width="3" stroke-dasharray="7 5"/><path d="{curve(TRUNK)}" fill="none" stroke="#0576cc" stroke-width="3.5"/>
<text x="{X(15.4):.0f}" y="{Y(-2.4):.0f}" font-size="16" font-weight="600" fill="#0576cc">On the trunk wall</text>
<text x="{X(27)+14:.0f}" y="{Y(db(27,*BOX))+20:.0f}" font-size="16" font-weight="600" fill="#4b4f57">In a 2 cubic foot sealed box</text></svg>'''
draw='''<svg viewBox="0 0 760 330" role="img" aria-label="Side view of a coupe. The subwoofer is mounted on a wall between the trunk and the cabin. Sound off the front of the cone goes into the cabin and sound off the back stays in the trunk.">
<defs><marker id="ab" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0576cc"/></marker></defs>
<path d="M22 232 C26 190 60 178 150 168 L212 158 C262 104 318 72 400 70 C486 70 548 102 604 152 L708 160 C730 164 740 186 738 232 Z" fill="#e6f1fb" stroke="#09080e" stroke-width="3" stroke-linejoin="round"/>
<path d="M538 108 C562 118 584 134 604 152 L708 160 C730 164 740 186 738 232 L538 232 Z" fill="#d3d6dd"/>
<path d="M22 232 C26 190 60 178 150 168 L212 158 C262 104 318 72 400 70 C486 70 548 102 604 152 L708 160 C730 164 740 186 738 232 Z" fill="none" stroke="#09080e" stroke-width="3" stroke-linejoin="round"/>
<path d="M212 158 V232" stroke="#09080e" stroke-width="2" opacity=".35"/>
<rect x="533" y="106" width="11" height="126" fill="#09080e"/>
<path d="M533 142 L556 156 V188 L533 202 Z" fill="#0576cc"/><rect x="556" y="158" width="18" height="28" rx="3" fill="#09080e"/>
<g fill="none" stroke="#0576cc" stroke-width="4" stroke-linecap="round"><path d="M514 150 Q500 172 514 194"/><path d="M494 140 Q474 172 494 204"/><path d="M474 130 Q448 172 474 214"/></g><path d="M440 172 H340" stroke="#0576cc" stroke-width="4" marker-end="url(#ab)"/>
<g fill="none" stroke="#656565" stroke-width="4" stroke-linecap="round"><path d="M594 152 Q608 172 594 192"/><path d="M614 144 Q632 172 614 200"/></g>
<circle cx="140" cy="236" r="40" fill="#09080e"/><circle cx="140" cy="236" r="19" fill="#fff"/><circle cx="632" cy="236" r="40" fill="#09080e"/><circle cx="632" cy="236" r="19" fill="#fff"/>
<text x="352" y="122" text-anchor="middle" font-size="18" font-weight="600" fill="#09080e">Cabin</text><text x="690" y="200" text-anchor="middle" font-size="18" font-weight="600" fill="#09080e">Trunk</text>
<path d="M538 100 V44" stroke="#09080e" stroke-width="1.5"/><text x="538" y="34" text-anchor="middle" font-size="18" font-weight="600" fill="#09080e">Wall</text>
<text x="390" y="306" text-anchor="middle" font-size="17" fill="#0576cc" font-weight="600">Sound off the front plays into the cabin</text></svg>'''
ib=f'''
<div class="in"><nav aria-label="Breadcrumb">Articles / Infinite baffle</nav>
<section class="first"><h1>What is an infinite baffle subwoofer?</h1>
<p class="lead">It is a {{subwoofer|sub}} mounted on a wall between the trunk and the cabin, with no box. The wall keeps the two sides of the speaker apart, and the trunk does the work of the box.</p>
<figure>{draw}<figcaption>The sound off the back of the cone, in gray, stays in the trunk. It can’t reach the cabin and cancel the sound off the front.</figcaption></figure></section></div>

<section><div class="in"><h2>Why a subwoofer needs a wall at all</h2>
<p>A speaker cone makes sound on both sides. When the front pushes air forward, the back pulls air away. Low notes spread all around the speaker, so without something in between, the two meet and mostly cancel. You see the cone move and hear very little bass.</p>
<p>A box fixes that by trapping the sound off the back. A wall across the car does it too, as long as it is stiff and has no gaps.</p></div></section>

<section><div class="in"><h2>What the trunk does better than a small box</h2>
<p>The air in a closed box acts like a spring. A small box makes a stiff spring, which raises the speaker’s {{resonance|fs}} and its {{Q|q}}. A trunk holds much more air, so the spring is soft and the speaker behaves almost as it would with no box.</p>
<p>Here is that for one speaker we use, the 15 inch Sky High FXB, worked out from the maker’s figures.</p>
<figure>{chart}<figcaption>Level in decibels at the same amplifier setting. This is the speaker by itself. The cabin adds more low bass to both.</figcaption></figure>
<table><thead><tr><th>Sky High FXB 15</th><th>Resonance</th><th>Q</th></tr></thead><tbody>
<tr><th scope="row">No box, open air</th><td>{FS} Hz</td><td>{QTS:.2f}</td></tr>
<tr><th scope="row">On the wall, 11 cubic foot Camaro trunk</th><td>{TRUNK[0]:.1f} Hz</td><td>{TRUNK[1]:.2f}</td></tr>
<tr><th scope="row">In a 2 cubic foot sealed box</th><td>{BOX[0]:.1f} Hz</td><td>{BOX[1]:.2f}</td></tr></tbody></table>
<p class="after">At 25 hertz, a very low note, the wall is {d25:.1f} decibels louder. The box is a little louder above about {round(next(f for f in range(25,99) if db(f,*BOX)>db(f,*TRUNK)),-0)} hertz, which is the bump its higher Q makes.</p></div></section>

<section><div class="in"><h2>What you give up</h2>
<p><strong>The trunk’s air won’t stop the cone.</strong> With a soft spring behind it, the cone moves farther on low notes. The speaker needs enough travel for that, and the {{processor|dsp}} has to hold back the notes below what it can play.</p>
<p><strong>The choice of subwoofer matters more.</strong> The trunk barely raises the Q, so a speaker that starts near 0.7 suits a wall best. One that starts near 0.4 gets quieter sooner on the low notes, and the processor has to make up for it.</p>
<p><strong>Not every car works.</strong> The trunk has to be closed off from the cabin. An SUV or hatchback has no separate trunk to use.</p>
<p><strong>A {{ported box|ported}} can be louder.</strong> Around the note it is built for, a ported box gets more bass from the same power. It also takes up trunk space.</p></div></section>

<section><div class="in"><h2>See it in a system</h2>
<p>The <a href="system.html">two-way with two front subs for the 2014 Camaro coupe</a> has the FXB 15 on a wall like this one.</p></div></section>'''
ibcss='@media(max-width:600px){figure svg text{font-size:23px}}'
(HERE/'index.html').write_text(page('2014 Camaro car page','Eight car audio systems designed for the 2014 Chevrolet Camaro, installed and tuned in Cleveland, from $1,199.89. Choose how you play music and compare installed prices.','Prototype of a car audio shop page for one car. Visitors choose trim, body style and factory audio, compare eight systems with installed prices, and open dark tooltips on underlined blue terms. White page, black headings. Also known as a product landing page with glossary tooltips.',car,carcss,carjs))
(HERE/'infinite-baffle.html').write_text(page('What is an infinite baffle subwoofer?','An infinite baffle subwoofer mounts on a wall between the trunk and the cabin, with no box. How it works, what it gives up, and a worked example.','Explainer on mounting a car subwoofer on a wall with no box. A side-view car drawing, a bass response chart and a small table, with tooltips on blue terms. Also known as a free-air or trunk baffle subwoofer guide.',ib,ibcss,'',self_='infinite-baffle.html'))
(HERE/'system.html').write_text(page('Two-way with two front subs for the 2014 Camaro','A complete car audio system for the 2014 Chevrolet Camaro coupe: the speakers, subwoofers, amplifiers and processor, and the installed price.','Product page for one car audio system in one car, with its price, parts list, power table and what the installation changes. Blue terms open tooltips.',sysp,carcss))
print(TRUNK,BOX,d25)
