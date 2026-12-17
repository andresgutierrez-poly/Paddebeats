
(function(){
'use strict';
var STYLES={reg:{bpm:95,label:'95 BPM · La menor'},trap:{bpm:140,label:'140 BPM · La menor'},per:{bpm:105,label:'105 BPM · La menor'}};
var STEPS=64;
var nbufs=new WeakMap();
function nbuf(c){var b=nbufs.get(c);if(!b){b=c.createBuffer(1,c.sampleRate*2,c.sampleRate);var d=b.getChannelData(0);var s=12345;for(var i=0;i<d.length;i++){s=(s*1664525+1013904223)>>>0;d[i]=(s/4294967296)*2-1;}nbufs.set(c,b);}return b;}
var SAMP={};
function samp(c,o,t,k,g){var b=SAMP[k];if(!b)return false;var sr=c.createBufferSource();sr.buffer=b;var gn=c.createGain();gn.gain.value=g;sr.connect(gn);gn.connect(o);sr.start(t);return true;}
function env(g,t,a,d,pk){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);}
function tone(c,out,t,type,f,a,d,pk,f2,det){var o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);if(det)o.detune.value=det;env(g,t,a,d,pk);o.connect(g);g.connect(out);o.start(t);o.stop(t+a+d+.05);}
function noise(c,out,t,dur,ft,fq,pk,q){var s=c.createBufferSource();s.buffer=nbuf(c);var f=c.createBiquadFilter();f.type=ft;f.frequency.value=fq;if(q)f.Q.value=q;var g=c.createGain();env(g,t,.003,dur,pk);s.connect(f);f.connect(g);g.connect(out);s.start(t,Math.random()*1.5);s.stop(t+dur+.05);}
function lp(c,out,fq,q){var f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=fq;if(q)f.Q.value=q;f.connect(out);return f;}
function has(l,x){return l.indexOf(x)>=0;}
var SHAPE=(function(){var n=1024,a=new Float32Array(n);for(var i=0;i<n;i++){var x=i/(n-1)*2-1;a[i]=Math.tanh(3*x);}return a;})();
var ROOTS=[110,87.31,130.81,98];                 /* Am F C G, octava 2 */
var CH=[[220,261.63,329.63],[174.61,220,261.63],[261.63,329.63,392],[196,246.94,293.66]];
/* ---------- batería ---------- */
function kick(c,o,s,t,I){var b=s>>4,p=s&15,on;
 if(I.style==='reg'){on=p%4===0;}else if(I.style==='per'){on=has(b%2?[0,4,8,10,12]:[0,4,8,12],p);}else{on=has([[0,10],[0,7,10],[0,10,13],[0,6,10]][b],p);}
 if(on){if(!samp(c,o,t,'kick',.95)){tone(c,o,t,'sine',I.style==='reg'?125:110,.003,I.style==='reg'?.28:.22,.95,I.style==='reg'?48:42);noise(c,o,t,.012,'highpass',2500,.12);}}}
function snare(c,o,s,t,I){var b=s>>4,p=s&15;
 if(I.style==='reg'){if(has([3,6,11,14],p)){var g=(p===3||p===11)?1:.7;if(!samp(c,o,t,'snare',.9*g)){noise(c,o,t,.16,'highpass',1900,.45*g);tone(c,o,t,'triangle',210,.002,.1,.3*g,130);}}}
 else if(I.style==='per'){if(has([3,7,11,14],p)||(b===3&&p===15)){var g2=(p===3||p===11)?1:p===15?.45:.7;if(!samp(c,o,t,'snare',.9*g2)){noise(c,o,t,.16,'highpass',1900,.45*g2);tone(c,o,t,'triangle',210,.002,.1,.3*g2,130);}}}
 else{if(p===8||(b===3&&p===15)){var gg=p===15?.45:1;for(var i=0;i<3;i++){noise(c,o,t+i*.011,i<2?.02:.2,'bandpass',1300,.95*gg,1.1);}}}}
function hat(c,o,s,t,I){var b=s>>4,p=s&15,st=I.st;
 if(I.style==='reg'){if(p%2===0){noise(c,o,t,.04,'highpass',7500,p%4===0?.4:.26);}if(p===14&&b%2===1){noise(c,o,t,.28,'highpass',6500,.3);}}
 else if(I.style==='per'){if(p%2===0){noise(c,o,t,.035,'highpass',7800,p%4===2?.38:.24);}if(p===14){noise(c,o,t,.26,'highpass',6500,.3);}}
 else{noise(c,o,t,.03,'highpass',8000,p%2?.22:.36);
  if(b===1&&p>=14){noise(c,o,t+st/3,.025,'highpass',8000,.22);noise(c,o,t+2*st/3,.025,'highpass',8000,.22);}
  if(b===3&&p>=12){noise(c,o,t+st/2,.025,'highpass',8000,.24);}
  if(p===6&&b%2===0){noise(c,o,t,.25,'highpass',6500,.25);}}}
/* ---------- bajo ---------- */
function b808(c,o,s,t,I){var b=s>>4,p=s&15,r=ROOTS[b],beat=I.st*4;
 var ev=I.style==='trap'?{0:[1,2],7:[1,.5],10:[1.5,1]}:{0:[1,1.2],6:[1,.5],10:[1,.7]};
 if(ev[p]){var f=r*ev[p][0],os=c.createOscillator(),sh=c.createWaveShaper(),g=c.createGain();os.type='sine';os.frequency.setValueAtTime(f*1.35,t);os.frequency.exponentialRampToValueAtTime(f,t+.05);sh.curve=SHAPE;env(g,t,.004,ev[p][1]*beat,.75);os.connect(sh);sh.connect(g);g.connect(o);os.start(t);os.stop(t+ev[p][1]*beat+.1);}}
function bPerreo(c,o,s,t,I){var b=s>>4,p=s&15,r=ROOTS[b];var ev={0:r,3:r,8:r,11:r*2};
 if(ev[p]){var f=lp(c,o,520);tone(c,f,t,'triangle',ev[p],.006,.22,.55);tone(c,f,t,'sine',ev[p],.006,.22,.4);}}
function bReese(c,o,s,t,I){var b=s>>4,p=s&15,r=ROOTS[b];
 if(p===0||p===8){var f=lp(c,o,480,3),n=p===0?r:r*1.5,d=I.st*7;tone(c,f,t,'sawtooth',n,.03,d,.2,0,-9);tone(c,f,t,'sawtooth',n,.03,d,.2,0,9);tone(c,f,t,'sine',n,.03,d,.3);}}
function bPluck(c,o,s,t,I){var b=s>>4,p=s&15,r=ROOTS[b];var ev={0:r,3:r,6:r*1.5,8:r,11:r*2,14:r*1.5};
 if(ev[p]){var f=lp(c,o,900,4);tone(c,f,t,'square',ev[p]*2,.004,.13,.18);tone(c,f,t,'sine',ev[p],.004,.18,.4);}}
/* ---------- acordes ---------- */
function cPad(c,o,s,t,I){var b=s>>4,p=s&15;if(p===0){var f=lp(c,o,1000);CH[b].forEach(function(fr){tone(c,f,t,'sawtooth',fr,.14,I.st*15,.1,0,-7);tone(c,f,t,'sawtooth',fr,.14,I.st*15,.1,0,7);});}}
function cPiano(c,o,s,t,I){var b=s>>4,p=s&15,L=I.style==='trap'?[0,6,10]:[0,3,6,10];if(has(L,p)){var f=lp(c,o,2400);CH[b].forEach(function(fr){tone(c,f,t,'triangle',fr,.004,.26,.17);tone(c,f,t,'sine',fr*2,.004,.18,.08);});}}
function cBell(c,o,s,t,I){var b=s>>4,p=s&15;if(p%2===0){var n=CH[b][(p>>1)%3]*2;tone(c,o,t,'sine',n,.002,.55,.2);tone(c,o,t,'sine',n*2.76,.002,.2,.06);}}
function cArp(c,o,s,t,I){var b=s>>4,p=s&15,i=[0,1,2,1][p&3],fr=CH[b][i]*(((p>>2)&1)?2:1);var f=lp(c,o,2200,2);tone(c,f,t,'sawtooth',fr,.003,.15,.2);}
/* ---------- synth (La menor) · moderno: unísono, filtro con envolvente, reverb y eco ---------- */
var buses=new WeakMap();
function bus(c,o,I,t){var B=buses.get(o);if(!B){var rev=c.createConvolver(),len=Math.floor(c.sampleRate*1.8),ib=c.createBuffer(2,len,c.sampleRate);for(var ch=0;ch<2;ch++){var d=ib.getChannelData(ch),sd=777+ch*31;for(var i=0;i<len;i++){sd=(sd*1664525+1013904223)>>>0;d[i]=((sd/4294967296)*2-1)*Math.pow(1-i/len,3);}}rev.buffer=ib;var rg=c.createGain();rg.gain.value=.5;rev.connect(rg);rg.connect(o);
 var dl=c.createDelay(1.5),fb=c.createGain(),df=c.createBiquadFilter();fb.gain.value=.38;df.type='lowpass';df.frequency.value=2800;dl.connect(df);df.connect(fb);fb.connect(dl);df.connect(o);B={rev:rev,dl:dl};buses.set(o,B);}
 B.dl.delayTime.setValueAtTime(I.st*3,t);return B;}
function route(c,o,I,t,src,rv,dv){var B=bus(c,o,I,t);src.connect(o);var a=c.createGain();a.gain.value=rv;src.connect(a);a.connect(B.rev);var d=c.createGain();d.gain.value=dv;src.connect(d);d.connect(B.dl);}
function uni(c,t,f,n,spread,type,a,hold,rel,pk,fs,fe,q){
 var flt=c.createBiquadFilter();flt.type='lowpass';flt.Q.value=q||1;flt.frequency.setValueAtTime(fs,t);flt.frequency.exponentialRampToValueAtTime(fe,t+a+hold+rel*.8);
 var g=c.createGain(),P=pk/(n*.55);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(P,t+a);g.gain.setValueAtTime(P,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+rel);flt.connect(g);
 for(var i=0;i<n;i++){var os=c.createOscillator(),k=n>1?(i/(n-1))*2-1:0,pn=c.createStereoPanner();os.type=type;os.frequency.value=f;os.detune.value=k*spread;pn.pan.value=k*.7;os.connect(pn);pn.connect(flt);os.start(t);os.stop(t+a+hold+rel+.05);}
 return g;}
function fmv(c,t,f,ratio,idx,a,d,pk){var car=c.createOscillator(),mod=c.createOscillator(),mg=c.createGain(),g=c.createGain();car.type='sine';mod.type='sine';car.frequency.value=f;mod.frequency.value=f*ratio;mg.gain.setValueAtTime(f*idx,t);mg.gain.exponentialRampToValueAtTime(f*.05,t+a+d);mod.connect(mg);mg.connect(car.frequency);env(g,t,a,d,pk);car.connect(g);car.start(t);mod.start(t);car.stop(t+a+d+.05);mod.stop(t+a+d+.05);return g;}
var MEL=[[[2,659.25],[6,523.25],[8,587.33],[12,440]],[[2,523.25],[6,440],[8,523.25],[14,587.33]],[[0,659.25],[4,784],[8,659.25],[12,523.25]],[[2,587.33],[6,493.88],[10,440],[12,392]]];
function sSaw(c,o,s,t,I){var b=s>>4,p=s&15;MEL[b].forEach(function(m){if(m[0]===p){var g=uni(c,t,m[1],7,26,'sawtooth',.012,.14,.38,.3,7000,1700,1);var sub=uni(c,t,m[1]/2,1,0,'triangle',.01,.14,.3,.12,2000,800,1);route(c,o,I,t,g,.38,.28);sub.connect(o);}});}
var FL=[[[0,659.25,8],[10,587.33,4]],[[0,523.25,6],[8,587.33,4],[12,523.25,4]],[[0,659.25,8],[8,783.99,6]],[[0,587.33,6],[8,493.88,4],[12,440,4]]];
var FLS=[];FL.forEach(function(bar,b){bar.forEach(function(m){FLS.push({b:b,p:m[0],f:m[1],d:m[2]});});});
function sFlute(c,o,s,t,I){var b=s>>4,p=s&15,k=-1;for(var q=0;q<FLS.length;q++){if(FLS[q].b===b&&FLS[q].p===p){k=q;break;}}
 if(k<0)return;var n=FLS[k],prev=FLS[(k+FLS.length-1)%FLS.length].f,d=n.d*I.st;
 var flt=c.createBiquadFilter();flt.type='lowpass';flt.Q.value=4;flt.frequency.setValueAtTime(700,t);flt.frequency.exponentialRampToValueAtTime(3600,t+.07);flt.frequency.exponentialRampToValueAtTime(1500,t+d);
 var pre=c.createGain();pre.gain.value=.3;var sh=c.createWaveShaper();sh.curve=SHAPE;var g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.2,t+.015);g.gain.setValueAtTime(.2,t+d*.8);g.gain.exponentialRampToValueAtTime(.0001,t+d+.12);
 var lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=5.2;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(n.f*.009,t+d*.6);lf.connect(lg);
 [['sawtooth',-11,1],['sawtooth',11,1],['square',0,.5],['triangle',0,.25]].forEach(function(v){var os=c.createOscillator(),vg=c.createGain(),f0=n.f*v[2];os.type=v[0];os.detune.value=v[1];os.frequency.setValueAtTime(prev*v[2],t);os.frequency.exponentialRampToValueAtTime(f0,t+.1);lg.connect(os.frequency);vg.gain.value=v[0]==='square'?.5:1;os.connect(vg);vg.connect(pre);os.start(t);os.stop(t+d+.2);});
 pre.connect(flt);flt.connect(sh);sh.connect(g);lf.start(t);lf.stop(t+d+.2);route(c,o,I,t,g,.4,.3);}
var PL=[[659.25,659.25,587.33,523.25,587.33],[523.25,523.25,440,523.25,587.33],[659.25,783.99,659.25,523.25,659.25],[587.33,587.33,493.88,440,392]];
var PLP=[0,3,6,10,12];
function sPluck(c,o,s,t,I){var b=s>>4,p=s&15,i=PLP.indexOf(p);if(i>=0){var f=PL[b][i];var g=uni(c,t,f,5,20,'sawtooth',.003,.02,.2,.34,8000,520,2);var sq=uni(c,t,f/2,1,0,'square',.003,.02,.16,.1,3000,500,1);route(c,o,I,t,g,.3,.4);sq.connect(o);}}
function sBox(c,o,s,t,I){var b=s>>4,p=s&15,i=[0,2,1,2][p&3],fr=CH[b][i]*2*(((p>>2)&1)?2:1);var g=fmv(c,t,fr,2,2.6,.002,.24,.2);route(c,o,I,t,g,.25,.5);}
/* ---------- voces y efectos ---------- */
function formant(c,o,t,f0,fs,d,pk,glide){var os=c.createOscillator();os.type='sawtooth';os.frequency.setValueAtTime(f0,t);os.frequency.linearRampToValueAtTime(f0*glide,t+d);var mix=c.createGain();env(mix,t,.03,d,pk);fs.forEach(function(fq){var bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fq;bp.Q.value=9;os.connect(bp);bp.connect(mix);});mix.connect(o);os.start(t);os.stop(t+d+.1);}
var VOX=[[0,220,[800,1150]],[8,261.63,[400,2000]],[0,196,[800,1150]],[8,293.66,[400,2000]]];
function vCoro(c,o,s,t,I){var b=s>>4,p=s&15,v=VOX[b];if(v[0]===p){formant(c,o,t,v[1],v[2],.5,2.2,.97);}}
var AD={0:[14],1:[6,14],2:[14],3:[6,12]};
function vAdlib(c,o,s,t,I){var b=s>>4,p=s&15;if(has(AD[b],p)){formant(c,o,t,330,[450,1900],.16,2.4,1.25);}}
function fx(c,o,s,t,I){var b=s>>4,p=s&15,st=I.st;
 if(b===0&&p===0){tone(c,o,t,'sine',70,.005,1.1,.6,28);}
 if(b===3&&p===0){var src=c.createBufferSource();src.buffer=nbuf(c);var f=c.createBiquadFilter();f.type='bandpass';f.Q.value=4;f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(7000,t+st*16);var g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.4,t+st*15);g.gain.exponentialRampToValueAtTime(.0001,t+st*16+.05);src.connect(f);f.connect(g);g.connect(o);src.start(t,0);src.stop(t+st*16+.1);}
 if(b===1&&p===12){tone(c,o,t,'sawtooth',1800,.002,.25,.12,200);}}
var PADS=[
{n:'Bombo',k:'Batería',v:[{n:'Bombo',play:kick}]},
{n:'Caja',k:'Batería',v:[{n:'Caja',play:snare}]},
{n:'Hi-hat',k:'Batería',v:[{n:'Hi-hat',play:hat}]},
{n:'Bajo',k:'Línea',v:[{n:'Bajo Hook',play:bHook},{n:'808',play:b808},{n:'Perreo',play:bPerreo},{n:'Reese',play:bReese},{n:'Pluck',play:bPluck}]},
{n:'Acordes',k:'Armonía',v:[{n:'Pad',play:cPad},{n:'Piano',play:cPiano},{n:'Campanas',play:cBell},{n:'Arpegio',play:cArp}]},
{n:'Synth',k:'Lead',v:[{n:'Pluck Hook',play:sHook},{n:'Supersaw',play:sSaw},{n:'Lead',play:sFlute},{n:'Pluck FM',play:sPluck},{n:'Arp FM',play:sBox}]},
{n:'Voces',k:'Cortes',v:[{n:'Coro',play:vCoro},{n:'Ad-lib',play:vAdlib}]},
{n:'Efectos',k:'FX',v:[{n:'FX',play:fx}]}
];
window.__PADS=PADS;
var $=function(i){return document.getElementById(i)};
if(location.hash==='#selftest'){selftest();return;}
var ctx,master,analyser,recDest,running=false,nextT=0,cur=0,timer=0;
var style='reg',pending=null,I={st:60/95/4,style:'reg'};
var active={},armed={},sel=PADS.map(function(){return 0;});
var barEl=$('bar'),padsEl=$('pads'),stateEl=$('state'),msgEl=$('msg'),tempoEl=$('tempo');
var dots=[];for(var i=0;i<16;i++){var d=document.createElement('i');if(i%4===0)d.className='b';barEl.appendChild(d);dots.push(d);}
var els=PADS.map(function(p,i){var b=document.createElement('div');b.setAttribute('role','button');b.tabIndex=0;b.className='pad';
 b.innerHTML='<span class="n">'+p.n+'</span><span class="k"></span>'+(p.v.length>1?'<span class="cyc" title="Cambiar sonido">↻</span>':'');
 b.addEventListener('pointerdown',function(e){e.preventDefault();toggle(i);});
 var cy=b.querySelector('.cyc');if(cy){cy.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();cycle(i);});}
 padsEl.appendChild(b);return b;});
function paint(){els.forEach(function(b,i){b.className='pad'+(active[i]?' on':'')+(armed[i]?' armed':'');b.querySelector('.k').textContent=PADS[i].v.length>1?PADS[i].v[sel[i]].n:PADS[i].k;});
 var n=Object.keys(active).length;stateEl.textContent=running?(n+' de 8 pads sonando'):'Toca un pad para empezar';
 document.querySelectorAll('.sty').forEach(function(s){var k=s.getAttribute('data-s');s.className='sty'+(k===style?' on':'')+(k===pending?' pend':'');});tempoEl.textContent=STYLES[style].label;}
var SAMPSRC={"kick": "assets/audio/kick.wav", "snare": "assets/audio/snare.wav"};
Object.assign(SAMPSRC,{"hook0": "assets/audio/hook0.mp3", "hook1": "assets/audio/hook1.mp3", "hook2": "assets/audio/hook2.mp3", "hook3": "assets/audio/hook3.mp3", "bass0": "assets/audio/bass0.mp3", "bass1": "assets/audio/bass1.mp3", "bass2": "assets/audio/bass2.mp3", "bass3": "assets/audio/bass3.mp3"});
function sHook(c,o,s,t,I){if((s&15)===0&&!samp(c,o,t,'hook'+((s>>4)&3),.9))c.createBufferSource();}
function bHook(c,o,s,t,I){if((s&15)===0&&!samp(c,o,t,'bass'+((s>>4)&3),.95))c.createBufferSource();}
function loadSamples(){Object.keys(SAMPSRC).forEach(function(k){try{fetch(SAMPSRC[k]).then(function(r){return r.arrayBuffer();}).then(function(ab){return ctx.decodeAudioData(ab);}).then(function(b){SAMP[k]=b;}).catch(function(){});}catch(e){}});}
function init(){if(ctx)return;var AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();master=ctx.createGain();master.gain.value=.6;var comp=ctx.createDynamicsCompressor();analyser=ctx.createAnalyser();analyser.fftSize=128;recDest=ctx.createMediaStreamDestination();loadSamples();master.connect(comp);comp.connect(ctx.destination);comp.connect(analyser);comp.connect(recDest);draw();}
function toggle(i){init();if(ctx.state==='suspended')ctx.resume();if(active[i]||armed[i]){delete active[i];delete armed[i];paint();return;}
 if(!running){active[i]=true;start();}else{armed[i]=true;}paint();}
function cycle(i){init();if(ctx.state==='suspended')ctx.resume();sel[i]=(sel[i]+1)%PADS[i].v.length;if(!active[i]&&!armed[i]){toggle(i);}else paint();}
function setStyle(k){if(H.on)return;init();if(ctx.state==='suspended')ctx.resume();if(k===style&&!pending)return;if(!running){style=k;I.style=k;I.st=60/STYLES[k].bpm/4;}else{pending=(k===style)?null:k;}paint();}
document.querySelectorAll('.sty').forEach(function(s){s.addEventListener('pointerdown',function(e){e.preventDefault();setStyle(s.getAttribute('data-s'));});});
function start(){running=true;cur=0;nextT=ctx.currentTime+.06;timer=setInterval(tick,25);}
function stopAll(){active={};armed={};pending=null;running=false;clearInterval(timer);dots.forEach(function(d){d.classList.remove('on')});paint();}
function tick(){while(nextT<ctx.currentTime+.12){sched(cur,nextT);nextT+=I.st;cur=(cur+1)%STEPS;}}
function sched(s,t){if((s&15)===0){for(var k in armed){active[k]=true;}armed={};if(pending){style=pending;pending=null;I.style=style;I.st=60/STYLES[style].bpm/4;}setTimeout(paint,Math.max(0,(t-ctx.currentTime)*1000));}
 for(var k2 in active){var p=PADS[k2];p.v[sel[k2]].play(ctx,master,s,t,I);}
 if(s%4===0){var beat=(s>>2)&15;setTimeout(function(){dots.forEach(function(d,j){d.classList.toggle('on',j===beat);});},Math.max(0,(t-ctx.currentTime)*1000));}}
$('clear').addEventListener('click',stopAll);
var cv=$('viz'),g2=cv.getContext('2d');
function draw(){requestAnimationFrame(draw);var w=cv.width,h=cv.height;g2.clearRect(0,0,w,h);if(!analyser)return;var a=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(a);var n=a.length,bw=w/n;g2.fillStyle='#F50000';for(var i=0;i<n;i++){var v=a[i]/255*h;g2.fillRect(i*bw+1,h-v,bw-2,v);}}
var recBtn=$('rec'),prog=$('prog'),out=$('out'),player=$('player'),recording=false;
recBtn.addEventListener('click',function(){
 if(recording)return;
 if(!ctx||!running){msgEl.textContent='Activa al menos un pad antes de grabar.';return;}
 if(typeof MediaRecorder==='undefined'){msgEl.textContent='Este navegador no puede grabar audio. Prueba con Chrome o Safari actualizado.';return;}
 var chunks=[],mr;try{mr=new MediaRecorder(recDest.stream);}catch(e){msgEl.textContent='No se pudo iniciar la grabación.';return;}
 mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
 mr.onstop=function(){var type=mr.mimeType||'audio/webm';var blob=new Blob(chunks,{type:type});player.src=URL.createObjectURL(blob);out.style.display='flex';msgEl.textContent='Listo. Escucha tu remix. En la estación real se entrega por QR.';recording=false;recBtn.classList.remove('live');recBtn.textContent='Grabar 30 s';prog.style.width='0';};
 mr.start();recording=true;recBtn.classList.add('live');out.style.display='none';var t0=performance.now(),DUR=30000;
 (function loop(){if(!recording)return;var e=performance.now()-t0;prog.style.width=Math.min(100,e/DUR*100)+'%';recBtn.textContent='Grabando · '+Math.max(0,Math.ceil((DUR-e)/1000))+' s';if(e>=DUR){mr.stop();}else requestAnimationFrame(loop);})();
 msgEl.textContent='Sigue tocando pads mientras graba.';
});

/* ================= MODO HERO (estilo guitar hero) ================= */
var LANES=[{c:'#F50000',s:'Bombo',per:2},{c:'#ff8a00',s:'Caja',per:3},{c:'#ffd200',s:'Hi-hat',per:3},{c:'#3dff8a',s:'Bajo',per:4},{c:'#19d3f3',s:'Acordes',per:4},{c:'#8a5bff',s:'Synth',per:4},{c:'#ff2bd6',s:'Voces',per:4},{c:'#ffffff',s:'FX',per:4}];
var NL=6;LANES.length=NL;var ROUNDS=[[3,4],[5,2],[0,1]],NR=3,FALL=2.7,PERF=.09,GOOD=.21,CIN=16,RS=64;
var mode='hero';
var H={acc:0,pts:0,on:false,ending:false,notes:[],t0:0,st:.15,nextGs:-CIN,locked:{},rate:{},score:0,combo:0,best:0,perf:0,good:0,miss:0,judge:'',jt:0,jc:'#fff',fx:[],down:{},round:-1,timer:0,mr:null,chunks:[]};
var hv=$('hero'),freeEl=$('free'),hc=$('hc'),hx=hc.getContext('2d'),hOv=$('hOv'),hPads=$('hPads');
function hexA(h,a){return 'rgba('+parseInt(h.slice(1,3),16)+','+parseInt(h.slice(3,5),16)+','+parseInt(h.slice(5,7),16)+','+a+')';}
function vnow(){return ctx.currentTime-(ctx.outputLatency||ctx.baseLatency||0);}
/* detecta en qué pasos suena cada pad (para saber dónde caen las notas) */
var pcx=null,pHit=false,pOut=null,pcache={};
function probeSteps(i){var key=style+'|'+i+'|'+sel[i];if(pcache[key])return pcache[key];
 if(!pcx){pcx=new OfflineAudioContext(1,128,22050);var co=pcx.createOscillator.bind(pcx),cb=pcx.createBufferSource.bind(pcx);pcx.createOscillator=function(){pHit=true;return co();};pcx.createBufferSource=function(){pHit=true;return cb();};pOut=pcx.createGain();}
 var II={style:style,st:60/STYLES[style].bpm/4},out=[];
 for(var s=0;s<RS;s++){pHit=false;try{PADS[i].v[sel[i]].play(pcx,pOut,s,0,II);}catch(e){}if(pHit)out.push(s);}
 pcache[key]=out;return out;}
function groupsFor(i){var st=probeSteps(i),per=LANES[i].per,g={},out=[];
 st.forEach(function(s){var k=s>>per;(g[k]=g[k]||[]).push(s);});
 Object.keys(g).map(Number).sort(function(a,b){return a-b;}).forEach(function(k){out.push({key:g[k][0],steps:g[k]});});return out;}
function click(t,strong){tone(ctx,master,t,'square',strong?1700:1150,.001,.03,strong?.09:.035);}
function heroPaint(){var cur=H.round<0?0:Math.min(H.round,NR-1);
 for(var i=0;i<NL;i++){var b=hPadEls[i],inCur=ROUNDS[cur].indexOf(i)>=0,fut=false;for(var r=cur+1;r<NR;r++){if(ROUNDS[r].indexOf(i)>=0)fut=true;}
  b.className='hp'+(H.locked[i]?' lk':'')+(inCur?' new':'')+((fut||(!inCur&&!H.locked[i]&&H.on))?' dim':'');
  b.querySelector('small').textContent=PADS[i].v.length>1?PADS[i].v[sel[i]].n:PADS[i].k;}
 $('hRound').textContent=H.on?('Ronda '+(cur+1)+' / '+NR):'Listo';
 $('hNew').textContent=H.on?('Nuevo: '+ROUNDS[cur].map(function(l){return LANES[l].s;}).join(' + ')):'Arma el beat capa por capa';}
var hPadEls=LANES.map(function(L,i){var b=document.createElement('button');b.className='hp';b.style.setProperty('--c',L.c);b.innerHTML='<span>'+L.s+'</span><small></small>';
 b.addEventListener('pointerdown',function(e){e.preventDefault();heroHit(i);});hPads.appendChild(b);return b;});
function flash(l){H.down[l]=performance.now();hPadEls[l].classList.add('down');setTimeout(function(){hPadEls[l].classList.remove('down');},110);}
function heroHit(l){if(!H.on||!ctx)return;flash(l);var vt=vnow(),best=null,bd=9;
 for(var i=0;i<H.notes.length;i++){var n=H.notes[i];if(n.l!==l||n.state!==0)continue;var d=Math.abs(n.t-vt);if(d<=GOOD&&d<bd){best=n;bd=d;}}
 if(!best)return;
 best.state=1;var q=bd<=PERF;var tb=Math.max(ctx.currentTime+.004,best.t);
 best.steps.forEach(function(s){try{PADS[l].v[sel[l]].play(ctx,master,s,tb+(s-best.key)*H.st,I);}catch(e){}});
 H.combo++;if(H.combo>H.best)H.best=H.combo;var mult=1+Math.min(3,Math.floor(H.combo/10)),acc=1-bd/GOOD,pts=Math.round(20+80*acc*acc+(q?20:0));H.score+=pts*mult;H.acc+=acc;if(q)H.perf++;else H.good++;H.pts=pts*mult;
 H.judge=(q?'¡PERFECTO! +':'BIEN +')+H.pts;H.jc=q?'#ffd200':'#19d3f3';H.jt=performance.now();H.fx.push({l:l,t:performance.now(),q:q});}
function heroUpdate(){if(!H.on)return;var vt=vnow();
 for(var i=0;i<H.notes.length;i++){var n=H.notes[i];if(n.t>vt+FALL)break;if(n.state===0&&n.t<vt-GOOD){n.state=2;H.miss++;H.combo=0;H.judge='FALLÓ';H.jc='#ff5a5a';H.jt=performance.now();}}
 var g=(vt-H.t0)/H.st-CIN;if(g>=0){var r=Math.min(NR-1,Math.floor(g/RS));if(r!==H.round){H.round=r;heroPaint();}}}
function lockRound(r){var vt=vnow();ROUNDS[r].forEach(function(l){var tot=0,ok=0;H.notes.forEach(function(n){if(n.r===r&&n.l===l){tot++;if(n.state===1||(n.state===0&&n.t>=vt-GOOD))ok++;}});var rate=tot?ok/tot:0;H.rate[l]=rate;if(rate>=.6)H.locked[l]=true;});heroPaint();}
function heroStep(gs,t){
 if(gs<0){if((((gs%4)+4)%4)===0)click(t,true);return;}
 if(gs%4===0)click(t,false);
 if(gs%RS===0&&gs>0&&gs/RS<=NR)lockRound(gs/RS-1);
 if(gs<NR*RS){var s=gs&63;for(var k in H.locked){try{PADS[k].v[sel[k]].play(ctx,master,s,t,I);}catch(e){}}}}
function heroTick(){var lim=ctx.currentTime+.12;
 while(!H.ending&&H.t0+(CIN+H.nextGs)*H.st<lim){var gs=H.nextGs,t=H.t0+(CIN+gs)*H.st;heroStep(gs,t);H.nextGs++;
  if(H.nextGs>NR*RS){H.ending=true;var tend=H.t0+(CIN+NR*RS)*H.st;setTimeout(heroFinish,Math.max(0,(tend-ctx.currentTime)*1000)+1800);}}
 heroUpdate();}
function enterPlay(){document.body.classList.add('playing');requestAnimationFrame(function(){hresize();});setTimeout(hresize,120);}
function leavePlay(){document.body.classList.remove('playing');try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();}catch(e){}requestAnimationFrame(function(){hresize();});setTimeout(hresize,120);}
function goFull(){try{var el=document.documentElement,f=el.requestFullscreen||el.webkitRequestFullscreen;if(f&&!document.fullscreenElement){var pr=f.call(el);if(pr&&pr.catch)pr.catch(function(){});}if(screen.orientation&&screen.orientation.lock){screen.orientation.lock('portrait').catch(function(){});}}catch(e){}}
function heroStart(){init();if(ctx.state==='suspended')ctx.resume();if(running)stopAll();
 I.style=style;I.st=60/STYLES[style].bpm/4;H.st=I.st;H.t0=ctx.currentTime+.4;
 H.notes=[];ROUNDS.forEach(function(ls,r){ls.forEach(function(l){groupsFor(l).forEach(function(gp){var gs=r*RS+gp.key;H.notes.push({l:l,r:r,gs:gs,key:gp.key,steps:gp.steps,t:H.t0+(CIN+gs)*H.st,state:0});});});});
 H.notes.sort(function(a,b){return a.t-b.t;});
 H.acc=0;H.locked={};H.rate={};H.score=0;H.combo=0;H.best=0;H.perf=0;H.good=0;H.miss=0;H.judge='';H.fx=[];H.round=-1;H.nextGs=-CIN;H.ending=false;H.on=true;
 H.chunks=[];H.mr=null;try{if(typeof MediaRecorder!=='undefined'){var mr=new MediaRecorder(recDest.stream);mr.ondataavailable=function(e){if(e.data&&e.data.size)H.chunks.push(e.data);};mr.start();H.mr=mr;}}catch(e){H.mr=null;}
 enterPlay();hOv.style.display='none';heroPaint();clearInterval(H.timer);H.timer=setInterval(heroTick,25);}
function heroAbort(){clearInterval(H.timer);if(H.mr){H.mr.onstop=null;try{H.mr.stop();}catch(e){}H.mr=null;}H.on=false;H.ending=false;H.locked={};H.round=-1;leavePlay();heroPaint();showStart();}
function heroFinish(){if(!H.on)return;clearInterval(H.timer);lockRound(NR-1);H.on=false;H.ending=false;
 var done=function(url){showResult(url);};
 if(H.mr){var mr=H.mr;H.mr=null;mr.onstop=function(){var blob=new Blob(H.chunks,{type:mr.mimeType||'audio/webm'});done(URL.createObjectURL(blob));};try{mr.stop();}catch(e){done(null);}}else done(null);}
var BEATS={reg:{name:'Dembow',sub:'95 BPM',v:{3:'Bajo Hook',4:'Pad',5:'Pluck Hook'}},trap:{name:'Trap',sub:'140 BPM',v:{3:'808',4:'Campanas',5:'Arp FM'}},per:{name:'Perreo',sub:'105 BPM',v:{3:'Perreo',4:'Piano',5:'Supersaw'}}};
function vIdx(l,n){var v=PADS[l].v;for(var i=0;i<v.length;i++){if(v[i].n===n)return i;}return 0;}
function applyBeat(k){if(running)stopAll();style=k;pending=null;I.style=k;I.st=60/STYLES[k].bpm/4;var v=BEATS[k].v;for(var l in v){sel[l]=vIdx(+l,v[l]);}}
function cycleSound(l){var v=PADS[l].v,n=v.length,i=sel[l];for(var t=0;t<n;t++){i=(i+1)%n;if(v[i].n.indexOf('Hook')<0||style==='reg')break;}sel[l]=i;}
function showStart(){hOv.style.display='flex';
 hOv.innerHTML='<h2>Arma el beat</h2><p>Elige tu beat y toca cada columna cuando la nota llegue al círculo.</p><div class="bcards">'+['reg','trap','per'].map(function(k){return '<button class="bc'+(k===style?' on':'')+'" data-k="'+k+'"><b>'+BEATS[k].name+'</b><small>'+BEATS[k].sub+'</small></button>';}).join('')+'</div><div class="snd">'+[3,4,5].map(function(l){return '<button class="sn" data-l="'+l+'"><small>'+PADS[l].n+'</small>'+PADS[l].v[sel[l]].n+' ↻</button>';}).join('')+'</div><button class="act main" id="hGo">Jugar</button><button class="lnk" id="hFree">Modo libre</button>';
 hOv.querySelectorAll('.bc').forEach(function(b){b.addEventListener('click',function(){applyBeat(b.getAttribute('data-k'));showStart();});});
 hOv.querySelectorAll('.sn').forEach(function(b){b.addEventListener('click',function(){cycleSound(+b.getAttribute('data-l'));showStart();});});
 $('hGo').addEventListener('click',function(){goFull();heroStart();});$('hFree').addEventListener('click',function(){setMode('free');});}
function showResult(url){var tot=H.notes.length,hit=H.perf+H.good,pct=tot?Math.round(H.acc/tot*100):0,gr=pct>=95?'S':pct>=85?'A':pct>=70?'B':pct>=50?'C':'D';
 var lay=Object.keys(H.locked).length,msg=lay===NL?'¡Beat completo! Armaste las '+NL+' capas.':lay>=4?'Buen beat. Te faltaron algunas capas.':'Tu beat quedó a medias: repite para completar las capas.';
 hOv.style.display='flex';hOv.innerHTML='<div class="gr">'+gr+'</div><div class="big">'+H.score+'</div><p>'+pct+'% de aciertos · combo máximo '+H.best+' · capas armadas '+lay+'/'+NL+'</p><p>'+msg+'</p>'+(url?'<p style="font-size:13px;margin:0">Tu beat, como lo tocaste:</p><audio controls src="'+url+'"></audio>':'')+'<button class="act" id="hFull">▶ Escuchar beat completo</button><button class="act main" id="hGo">Jugar de nuevo</button>';$('hGo').addEventListener('click',heroStart);
 $('hFull').addEventListener('click',function(){var bt=$('hFull');if(running){stopAll();bt.textContent='▶ Escuchar beat completo';return;}init();if(ctx.state==='suspended')ctx.resume();I.style=style;I.st=60/STYLES[style].bpm/4;for(var i=0;i<NL;i++)active[i]=true;start();paint();bt.textContent='■ Parar beat completo';});}
/* dibujo de la pista */
var W8=800,H8=480,LW=100,HY=400,KK=1,SHORT=['BOMBO','CAJA','HAT','BAJO','ACORD.','SYNTH','VOCES','FX'];
function hresize(){var r=hc.getBoundingClientRect();if(!r.width||!r.height)return;var d=Math.min(2,window.devicePixelRatio||1);hc.width=Math.round(r.width*d);hc.height=Math.round(r.height*d);hx.setTransform(d,0,0,d,0,0);W8=r.width;H8=r.height;LW=W8/NL;HY=H8-Math.max(66,H8*.11);KK=Math.max(.7,Math.min(1.5,W8/390));}
window.addEventListener('resize',function(){setTimeout(hresize,60);});window.addEventListener('orientationchange',function(){setTimeout(hresize,250);});
hc.addEventListener('contextmenu',function(e){e.preventDefault();});
function rrect(x,y,w,h,r){hx.beginPath();hx.moveTo(x+r,y);hx.arcTo(x+w,y,x+w,y+h,r);hx.arcTo(x+w,y+h,x,y+h,r);hx.arcTo(x,y+h,x,y,r);hx.arcTo(x,y,x+w,y,r);hx.closePath();}
/* bailarinas: siluetas con cuerpo, pelo y falda que cambian de pose al ritmo (coreografía) */
var NEUT={lean:0,cr:0,aL:[-.35,.1],aR:[.35,-.1],lL:[-.1,0],lR:[.1,0]};
var POSES=[
 {lean:0,cr:0,aL:[-2.5,-.3],aR:[2.5,.3],lL:[-.18,.1],lR:[.18,-.1]},
 {lean:.16,cr:.02,aL:[-1.2,.9],aR:[2.9,-.6],lL:[-.3,.2],lR:[.05,-.4]},
 {lean:0,cr:.06,aL:[-1.7,-.2],aR:[1.7,.2],lL:[-.4,.5],lR:[.4,-.5]},
 {lean:-.16,cr:0,aL:[-2.9,.1],aR:[.6,.8],lL:[-.1,.3],lR:[.35,-.2]},
 {lean:.26,cr:.03,aL:[-2.2,.5],aR:[2.0,-.5],lL:[-.25,.1],lR:[.25,-.1]},
 {lean:-.1,cr:.04,aL:[-1.0,.6],aR:[1.4,-.2],lL:[-.5,.1],lR:[.1,-.2]}];
function lerp(a,b,t){return a+(b-a)*t;}
function mixPose(A,B,t){return{lean:lerp(A.lean,B.lean,t),cr:lerp(A.cr,B.cr,t),aL:[lerp(A.aL[0],B.aL[0],t),lerp(A.aL[1],B.aL[1],t)],aR:[lerp(A.aR[0],B.aR[0],t),lerp(A.aR[1],B.aR[1],t)],lL:[lerp(A.lL[0],B.lL[0],t),lerp(A.lL[1],B.lL[1],t)],lR:[lerp(A.lR[0],B.lR[0],t),lerp(A.lR[1],B.lR[1],t)]};}
function limb(x,y,a,len){return[x+Math.sin(a)*len,y+Math.cos(a)*len];}
function danceAt(bt,off,en){var k=Math.floor(bt)+off,f=bt-Math.floor(bt),e=f*f*(3-2*f),n=POSES.length,A=mixPose(NEUT,POSES[((k%n)+n)%n],Math.min(1,en)),B=mixPose(NEUT,POSES[(((k+1)%n)+n)%n],Math.min(1,en));return mixPose(A,B,e);}
function dancer(cx,by,h,col,off,en,bt,dir){
 var P=danceAt(bt,off,en),parts=[],pulse=Math.abs(Math.sin(bt*Math.PI)),ln=P.lean*dir;
 var hipY=by-h*.44+P.cr*h+pulse*h*.012,hipX=cx+Math.sin(bt*Math.PI/2+off)*h*.03*en;
 var chX=hipX+Math.sin(ln)*h*.27,chY=hipY-Math.cos(ln)*h*.27;
 function seg(x1,y1,x2,y2,w1,w2){var a=Math.atan2(y2-y1,x2-x1)+Math.PI/2,c=Math.cos(a),sn=Math.sin(a);parts.push({q:[[x1+c*w1,y1+sn*w1],[x2+c*w2,y2+sn*w2],[x2-c*w2,y2-sn*w2],[x1-c*w1,y1-sn*w1]]});parts.push({c:[x1,y1,w1]});parts.push({c:[x2,y2,w2]});}
 var d=dir;
 // falda
 var fl=h*.13+pulse*h*.04*en,sk=Math.sin(bt*Math.PI+off)*h*.03*en;parts.push({q:[[hipX-h*.05,hipY-h*.02],[hipX+h*.05,hipY-h*.02],[hipX+fl+sk,hipY+h*.18],[hipX-fl+sk,hipY+h*.18]]});
 // piernas (la pose usa lado izquierdo/derecho de pantalla; dir espeja)
 [[-1,P.lL],[1,P.lR]].forEach(function(L){var sd=L[0]*d,a1=L[1][0]*d,kn=limb(hipX+sd*h*.03,hipY+h*.02,a1,h*.22),ft=limb(kn[0],kn[1],a1+L[1][1]*d,h*.22);seg(hipX+sd*h*.03,hipY+h*.02,kn[0],kn[1],h*.034,h*.024);seg(kn[0],kn[1],ft[0],ft[1],h*.024,h*.016);parts.push({c:[ft[0]+d*h*.012,ft[1]+h*.008,h*.02]});});
 // torso
 parts.push({q:[[hipX-h*.042,hipY],[hipX+h*.042,hipY],[chX+h*.07*Math.cos(ln),chY+h*.07*Math.sin(ln)],[chX-h*.07*Math.cos(ln),chY-h*.07*Math.sin(ln)]]});
 // brazos
 [[-1,P.aL],[1,P.aR]].forEach(function(A){var sd=A[0]*d,sx=chX+A[0]*h*.065*Math.cos(ln),sy=chY+A[0]*h*.065*Math.sin(ln),a1=A[1][0]*d,el=limb(sx,sy,a1,h*.15),hd=limb(el[0],el[1],a1+A[1][1]*d,h*.14);seg(sx,sy,el[0],el[1],h*.026,h*.019);seg(el[0],el[1],hd[0],hd[1],h*.019,h*.015);});
 // cuello, cabeza y cola de caballo
 var nx=chX+Math.sin(ln)*h*.05,ny=chY-Math.cos(ln)*h*.05,hxp=nx+Math.sin(ln)*h*.05,hyp=ny-h*.05;
 seg(chX,chY,nx,ny,h*.02,h*.017);parts.push({c:[hxp,hyp,h*.05]});
 var sw=Math.sin(bt*Math.PI*2+off)*h*.05*en,tx=hxp-d*h*.1-Math.sin(ln)*h*.03+sw,ty=hyp+h*.09+pulse*h*.02;seg(hxp-d*h*.03,hyp-h*.02,tx,ty,h*.022,h*.008);
 // pase 1: contorno neón; pase 2: relleno oscuro
 function path(pt){hx.beginPath();if(pt.q){hx.moveTo(pt.q[0][0],pt.q[0][1]);for(var m=1;m<4;m++)hx.lineTo(pt.q[m][0],pt.q[m][1]);hx.closePath();}else{hx.arc(pt.c[0],pt.c[1],pt.c[2],0,7);}}
 hx.save();hx.lineJoin='round';hx.shadowColor=col;hx.shadowBlur=20*KK;hx.strokeStyle=col;hx.fillStyle=col;hx.lineWidth=Math.max(3,h*.018);
 parts.forEach(function(pt){path(pt);hx.stroke();hx.fill();});hx.shadowBlur=0;
 hx.fillStyle='#160a22';parts.forEach(function(pt){path(pt);hx.fill();});
 // brillo de luz en el torso
 hx.fillStyle=hexA(col,.35);hx.beginPath();hx.arc(hipX,hipY-h*.12,h*.06,0,7);hx.fill();hx.restore();}
var DSRC=["assets/img/dancer-1.png", "assets/img/dancer-2.png", "assets/img/dancer-3.png", "assets/img/dancer-4.png"];var DIMG=[],dReady=0;DSRC.forEach(function(u,i){var im=new Image();im.onload=function(){dReady++;};im.src=u;DIMG[i]=im;});
function spriteDancer(cx,by,h,col,off,bt,dir){var n=DIMG.length,k=Math.floor(bt)+off,f=bt-Math.floor(bt),a=DIMG[((k%n)+n)%n],b=DIMG[(((k+1)%n)+n)%n],pulse=Math.abs(Math.sin(bt*Math.PI)),sc=h/420,fade=Math.max(0,(f-.62)/.38);
 [[a,1-fade],[b,fade]].forEach(function(pp){var im=pp[0],al=pp[1];if(al<=.01)return;var w=im.naturalWidth*sc,hh=im.naturalHeight*sc*(1+.025*pulse);hx.save();hx.globalAlpha*=al;hx.translate(cx,by);hx.scale(dir,1);hx.shadowColor=col;hx.shadowBlur=26*KK;hx.drawImage(im,-w/2,-hh-pulse*h*.012,w,hh);hx.restore();});}
function heroDraw(){var vt=H.on?vnow():0,now=performance.now(),cur=H.round<0?0:H.round,nlock=Object.keys(H.locked).length;
 hx.clearRect(0,0,W8,H8);hx.fillStyle='#0b0808';hx.fillRect(0,0,W8,H8);
 var gb=hx.createLinearGradient(0,0,0,H8);gb.addColorStop(0,'#1a0b14');gb.addColorStop(.6,'#120a0c');gb.addColorStop(1,'#0b0808');hx.fillStyle=gb;hx.fillRect(0,0,W8,H8);
 // bailarinas al fondo, más energía con cada capa armada
 var beatsT=H.on?((vt-H.t0)/H.st-CIN)/4:(now/1000)/(60/95),en=.45+.1*nlock+(H.combo>=10?.15:0),dh=Math.min(H8*.5,W8*1.1);
 hx.save();
 var bt=beatsT;[['#ff2bd6',.2,0,1,.82,0],['#19d3f3',.8,2,-1,.82,1.4],['#ffd200',.5,4,1,1,.7]].forEach(function(D){var cxx=W8*D[1],hh=dh*D[4],gl=hx.createLinearGradient(cxx,0,cxx,HY);gl.addColorStop(0,hexA(D[0],0));gl.addColorStop(1,hexA(D[0],.12+Math.min(.1,H.combo*.003)));hx.fillStyle=gl;hx.beginPath();hx.moveTo(cxx-8,0);hx.lineTo(cxx+8,0);hx.lineTo(cxx+hh*.4,HY);hx.lineTo(cxx-hh*.4,HY);hx.closePath();hx.fill();
  hx.fillStyle=hexA(D[0],.25);hx.beginPath();hx.ellipse(cxx,HY+4,hh*.28,hh*.04,0,0,7);hx.fill();});
 hx.globalAlpha=.5+Math.min(.18,H.combo*.005);
 [['#ff2bd6',.17,0,1,.8,0],['#19d3f3',.83,2,-1,.8,1.4],['#ffd200',.5,1,1,1,.7]].forEach(function(D){if(dReady>=DIMG.length&&DIMG.length)spriteDancer(W8*D[1],HY+4,dh*D[4]*.82,D[0],D[2],bt,D[3]);else dancer(W8*D[1],HY+2,dh*D[4],D[0],D[2],en,bt,D[3]);});
 hx.restore();
 for(var l=0;l<NL;l++){hx.fillStyle=l%2?'rgba(255,255,255,.025)':'rgba(0,0,0,.18)';hx.fillRect(l*LW,0,LW,H8);hx.fillStyle='rgba(255,255,255,.08)';hx.fillRect(l*LW,0,1,H8);
  var dn=now-(H.down[l]||0)<130;var gg=hx.createLinearGradient(0,HY-H8*.35,0,HY);gg.addColorStop(0,hexA(LANES[l].c,0));gg.addColorStop(1,hexA(LANES[l].c,dn?.45:.14));hx.fillStyle=gg;hx.fillRect(l*LW,HY-H8*.35,LW,H8*.35);}
 var yOf=function(t){return HY-(t-vt)/FALL*HY;},R=Math.min(LW*.4,24*KK);
 hx.save();hx.beginPath();hx.rect(0,0,W8,HY+R);hx.clip();
 if(H.on){var gsF=(vt-H.t0)/H.st-CIN,k0=Math.floor(gsF/4)-1;for(var k=k0;k<k0+Math.ceil(FALL/(4*H.st))+3;k++){var tt=H.t0+(CIN+4*k)*H.st,y=yOf(tt);if(y<0||y>H8)continue;hx.fillStyle=(k%4===0)?'rgba(255,255,255,.22)':'rgba(255,255,255,.07)';hx.fillRect(0,y-1,W8,(k%4===0)?3:2);}
  for(var i=0;i<H.notes.length;i++){var n=H.notes[i];if(n.state===1)continue;if(n.t>vt+FALL+.1)break;var y2=yOf(n.t);if(y2<-60||y2>H8+60)continue;var nh=(LANES[n.l].per===4?44:LANES[n.l].per===3?34:26)*KK,x=n.l*LW+LW*.09;
   rrect(x,y2-nh/2,LW*.82,nh,8*KK);if(n.state===2){hx.fillStyle='rgba(120,100,100,.4)';hx.fill();}else{hx.fillStyle=LANES[n.l].c;hx.shadowColor=LANES[n.l].c;hx.shadowBlur=10;hx.fill();hx.shadowBlur=0;hx.fillStyle='rgba(255,255,255,.4)';hx.fillRect(x+4,y2-nh/2+3,LW*.82-8,Math.max(3,nh*.16));}}}
 hx.restore();
 hx.fillStyle='rgba(255,255,255,.6)';hx.fillRect(0,HY-2,W8,4);
 hx.fillStyle='#0b0808';hx.fillRect(0,HY+R+4,W8,H8-HY-R-4);
 hx.textAlign='center';hx.textBaseline='middle';
 for(var l2=0;l2<NL;l2++){var on=H.on&&(ROUNDS[cur].indexOf(l2)>=0||H.locked[l2]),dn2=now-(H.down[l2]||0)<130,c=LANES[l2].c,cx=l2*LW+LW/2;hx.globalAlpha=on||!H.on?1:.3;
  hx.beginPath();hx.arc(cx,HY,R,0,7);if(dn2){hx.fillStyle=c;hx.fill();}else{hx.fillStyle='rgba(0,0,0,.6)';hx.fill();}hx.lineWidth=3.5*KK;hx.strokeStyle=c;hx.stroke();
  var fs=Math.round(Math.max(8,Math.min(13,LW*.24)));hx.fillStyle=c;hx.font='700 '+fs+'px "Roboto Condensed",Arial,sans-serif';var ly=HY+R+(H8-HY-R)/2+2;hx.fillText(SHORT[l2],cx,ly-(H.on&&H.locked[l2]?7:0));
  if(H.on&&H.locked[l2]){hx.font='700 '+Math.max(7,fs-3)+'px Arial';hx.fillText('LOOP',cx,ly+8);}hx.globalAlpha=1;}
 H.fx=H.fx.filter(function(f){return now-f.t<320;});
 H.fx.forEach(function(f){var a=(now-f.t)/320;hx.strokeStyle=hexA(LANES[f.l].c,1-a);hx.lineWidth=4;hx.beginPath();hx.arc(f.l*LW+LW/2,HY,R+a*LW*(f.q?.9:.55),0,7);hx.stroke();});
 function plate(w,h,y){hx.fillStyle='rgba(8,5,5,.78)';rrect(W8/2-w/2,y-h/2,w,h,14);hx.fill();}
 if(H.judge&&now-H.jt<700){hx.globalAlpha=1-(now-H.jt)/700;var jy=HY-H8*.22-(now-H.jt)*.02;plate(Math.min(W8-20,300),50*KK,jy);hx.fillStyle=H.jc;hx.font='700 '+Math.round(28*KK)+'px "Roboto Condensed",Arial,sans-serif';hx.fillText(H.judge,W8/2,jy);hx.globalAlpha=1;}
 if(H.on){var gs=(vt-H.t0)/H.st-CIN;
  if(gs<0){var num=Math.ceil(-gs/4);plate(Math.min(W8-30,260),170*KK,H8*.3);hx.fillStyle='#fff';hx.font='700 '+Math.round(110*KK)+'px "Roboto Condensed",Arial,sans-serif';hx.fillText(num,W8/2,H8*.3-10*KK);hx.font='700 '+Math.round(20*KK)+'px "Roboto Condensed",Arial,sans-serif';hx.fillStyle='#cfc6c0';hx.fillText('PREPÁRATE',W8/2,H8*.3+62*KK);}
  else if(gs<NR*RS){var loc=(gs%RS)*H.st;if(loc<2.2){hx.globalAlpha=Math.min(1,(2.2-loc)/.8);plate(Math.min(W8-30,320),84*KK,H8*.22);hx.fillStyle='#fff';hx.font='700 '+Math.round(36*KK)+'px "Roboto Condensed",Arial,sans-serif';hx.fillText('RONDA '+(cur+1),W8/2,H8*.22-14*KK);hx.font='700 '+Math.round(19*KK)+'px "Roboto Condensed",Arial,sans-serif';hx.fillStyle='#ffd200';hx.fillText('+ '+ROUNDS[cur].map(function(l){return LANES[l].s;}).join(' + '),W8/2,H8*.22+16*KK);hx.globalAlpha=1;}}}
 hx.textBaseline='alphabetic';
 $('hScore').textContent=H.score;$('hCombo').textContent='x'+(1+Math.min(3,Math.floor(H.combo/10)))+(H.combo>1?' · '+H.combo:'');}
/* toque directo: cada columna es un instrumento */
hc.addEventListener('pointerdown',function(e){e.preventDefault();var r=hc.getBoundingClientRect(),l=Math.floor((e.clientX-r.left)/r.width*NL);if(l>=0&&l<NL)heroHit(l);});
(function hloop(){requestAnimationFrame(hloop);if(mode==='hero')heroDraw();})();
$('hMix').addEventListener('click',function(){if(H.on)return;PADS.forEach(function(p,i){sel[i]=Math.floor(Math.random()*p.v.length);});heroPaint();});
$('hExit').addEventListener('click',function(){if(running)stopAll();if(H.on||H.ending)heroAbort();else{leavePlay();showStart();}});
$('hStop').addEventListener('click',function(){if(H.on||H.ending)heroAbort();});
var KM={'1':0,'2':1,'3':2,'4':3,'5':4,'6':5,'7':6,'8':7,a:0,s:1,d:2,f:3,j:4,k:5,l:6,'ñ':7,';':7};
document.addEventListener('keydown',function(e){if(mode!=='hero'||e.repeat)return;var l=KM[e.key.toLowerCase()];if(l!==undefined&&l<NL)heroHit(l);});
function setMode(m){if(m===mode)return;if(m==='free'&&(H.on||H.ending))heroAbort();mode=m;document.body.classList.toggle('isfree',m==='free');freeEl.style.display=m==='free'?'':'none';hv.style.display=m==='hero'?'':'none';
 document.querySelectorAll('.mod').forEach(function(b){b.className='mod'+(b.getAttribute('data-m')===m?' on':'');});
 $('sub').textContent=m==='hero'?'Las notas caen: tócalas justo en el círculo. Lo que aciertas queda sonando y así armas el beat.':'Toca los pads, cambia el sonido con ↻ y arma tu propio remix. Todo suena a tiempo.';
 if(m==='hero'){if(running)stopAll();heroPaint();}}
document.querySelectorAll('.mod').forEach(function(b){b.addEventListener('pointerdown',function(e){e.preventDefault();setMode(b.getAttribute('data-m'));});});
window.__SAMP=SAMP;window.__H=H;window.__heroHit=heroHit;window.__vnow=vnow;
showStart();heroPaint();hresize();
paint();
function selftest(){
 var res={},done=0,sr=22050,jobs=[];
 ['reg','trap','per'].forEach(function(sk){var II={style:sk,st:60/STYLES[sk].bpm/4};
  PADS.forEach(function(p){p.v.forEach(function(v,vi){jobs.push({key:sk+'/'+p.n+'/'+v.n,II:II,fn:[v.play]});});});
  jobs.push({key:sk+'/MIX',II:II,fn:PADS.map(function(p){return p.v[0].play;})});
 });
 jobs.forEach(function(j){
  var len=Math.ceil(sr*j.II.st*STEPS)+sr;var oc=new OfflineAudioContext(1,len,sr);var m=oc.createGain();m.gain.value=.6;m.connect(oc.destination);
  for(var s=0;s<STEPS;s++){j.fn.forEach(function(f){f(oc,m,s,s*j.II.st,j.II);});}
  oc.startRendering().then(function(buf){var d=buf.getChannelData(0),pk=0,sum=0,bad=false;for(var i=0;i<d.length;i++){var a=Math.abs(d[i]);if(a!==a)bad=true;if(a>pk)pk=a;sum+=d[i]*d[i];}res[j.key]=[+pk.toFixed(2),+Math.sqrt(sum/d.length).toFixed(3),bad?'NaN':''];if(++done===jobs.length)fin();}).catch(function(e){res[j.key]=String(e);if(++done===jobs.length)fin();});
 });
 function fin(){var pre=document.createElement('pre');pre.id='st';pre.textContent=JSON.stringify(res);document.body.appendChild(pre);}
}
})();
