import {useState,useRef,useEffect} from 'react'
import {AudioLines,ArrowRight,Clock3,Play,Pause,SkipBack,SkipForward,Phone,Mail,MessageCircle,X,Plus} from 'lucide-react'
import {Art} from './Art'
const songs=['Birthday Love','Jai Shri Ram','One More Mile'], types=['Emotional birthday','Devotional','Running & gym']
const wa='https://wa.me/919966886635'
export default function App(){
const [i,choose]=useState(0),[t,time]=useState(0),[playing,set]=useState(false),[price,offer]=useState(599)
const dialog=useRef<HTMLDialogElement>(null)
useEffect(()=>{
function back(){if(sessionStorage.getItem('checkout')){sessionStorage.removeItem('checkout');offer(399);dialog.current?.showModal()}}
back();window.addEventListener('pageshow',back);return ()=>window.removeEventListener('pageshow',back)
},[])
useEffect(()=>{
if(!playing)return
const ctx=new AudioContext(),start=ctx.currentTime-t
const scale=[[0,4,7,11,12,11,7,4,5,9,12,16,14,12,9,7],[0,2,4,7,9,7,4,2,0,7,4,2,4,2,0,-5],[0,0,7,0,3,10,7,5,0,12,10,7,5,3,2,-2]][i]
const beat=[.5,.6,.25][i]
function note(n:number,s:number,v:number){
const o=ctx.createOscillator(),g=ctx.createGain()
o.type=i===2?'triangle':'sine';o.frequency.value=261.63*2**(n/12)
g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.024);g.gain.exponentialRampToValueAtTime(.0001,s+beat*2)
o.connect(g).connect(ctx.destination);o.start(s);o.stop(s+beat*2)}
for(let j=Math.floor(t/beat);j*beat<24;j++){let s=Math.max(ctx.currentTime,start+j*beat);note(scale[j%16],s,.18);if(j%4===0){note(-12,s,.12);note(-5,s,.08)}}
let id=setInterval(()=>{let x=ctx.currentTime-start;if(x>=24){set(false);time(0)}else time(x)},100)
return ()=>{clearInterval(id);ctx.close()}
},[playing,i])
function track(n:number){if(i===n)set(!playing);else{choose(n);time(0);set(true)}}
function buy(){set(false);dialog.current?.showModal()}
const logo=<a href="#top" className="flex items-center gap-2 text-2xl font-bold tracking-tight"><AudioLines size={34} strokeWidth={3} color="#ff5939"/>SongMint</a>
const icon=playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>
return <div id="top">
<header className="wrap flex items-center justify-between py-5">{logo}<nav className="hidden md:flex gap-10 text-sm font-medium"><a href="#songs">Song samples</a><a href="#how">How it works</a><a href="#faq">FAQ</a></nav><a className="pill" href={wa}><MessageCircle size={17}/>WhatsApp</a></header>
<main>
<section className="wrap hero grid lg:grid-cols-2 items-center">
<div><span className="badge"><Clock3 size={16}/>Ready in 10 minutes</span>
<h1>Your story,<br/> <em>in a song.</em></h1>
<p className="max-w-md text-lg leading-relaxed">Turn names, memories and inside jokes into a personal song for a birthday, a moment of devotion or your next run.</p>
<button className="cta mt-8" onClick={buy}>Create my song · ₹{price}<ArrowRight size={21}/></button></div>
<div className="stage"><div className="disc"/><div className="sleeve"><Art i={i}/></div>
<div className="player"><div className="flex items-center justify-between gap-2"><div><strong>{songs[i]}</strong><small>Instrumental sample</small></div>
<div className="flex gap-3 items-center"><button aria-label="Previous" onClick={()=>track((i+2)%3)}><SkipBack fill="currentColor" size={18}/></button><button className="play" aria-label={playing?'Pause':'Play'} onClick={()=>set(!playing)}>{icon}</button><button aria-label="Next" onClick={()=>track((i+1)%3)}><SkipForward fill="currentColor" size={18}/></button></div></div>
<div className="flex items-center gap-3 mt-3 text-xs tabular-nums">0:{String(Math.floor(t)).padStart(2,'0')}<div className="flex items-center flex-1 gap-[2px] h-7">{Array.from({length:60},(_,j)=><b key={j} style={{height:4+Math.abs(Math.sin(j*.45)*Math.cos(j*5))*23,background:j/60<t/24?'#ff5839':'#bfb7b1'}}/>)}</div>0:24</div></div></div></section>
<section id="songs" className="wrap blocksec"><h2>Find your sound</h2><div className="grid md:grid-cols-3 gap-5">{songs.map((s,j)=><button className="card" key={s} onClick={()=>track(j)}><div className="w-20 rounded-xl overflow-hidden"><Art i={j}/></div><div className="flex-1 text-left"><strong>{s}</strong><small>{types[j]}</small></div>{i===j&&playing?<Pause/>:<Play/>}</button>)}</div></section>
<section id="how" className="wrap blocksec"><h2>How it works</h2><div className="grid md:grid-cols-3 gap-8">{['Pick a sound','Share your story','Press play'].map((x,j)=><div key={x}><strong className="text-xl">{j+1}. {x}</strong><p className="mt-2">{['Listen to the samples and choose your favourite style.','After payment, send your receipt, names and a memory on WhatsApp.','Get your custom track on WhatsApp in 10 minutes after sharing your details.'][j]}</p></div>)}</div><button className="cta mt-7" onClick={buy}>Create my song · ₹{price}<ArrowRight/></button></section>
<section id="faq" className="wrap blocksec"><h2>Questions</h2>{[['What should I send for a birthday song?','Include the birthday person’s name, how to pronounce it and one memory only you two share.'],['Can I request a Ram bhajan?','Yes. Choose Jai Shri Ram and tell us the occasion and your preferred language.'],['When do the 10 minutes start?','Once we have your payment confirmation and song details on WhatsApp.']].map(([q,a])=><details key={q}><summary className="flex justify-between py-5 font-semibold">{q}<Plus/></summary><p className="pb-5">{a}</p></details>)}</section>
</main><footer className="wrap flex flex-wrap gap-6 justify-between py-10">{logo}<a href={wa}><MessageCircle/>WhatsApp</a><a href="tel:+919966886635"><Phone/>9966886635</a><a href="mailto:sasivanga@gmail.com"><Mail/>sasivanga@gmail.com</a></footer>
<dialog ref={dialog}><button aria-label="Close" className="absolute right-5 top-5" onClick={()=>dialog.current?.close()}><X/></button><h2>{price===599?'Your custom song':'Welcome back!'}</h2>
{price!==599&&<p>Return offer · <s>₹599</s> ₹{price}</p>}
{songs.map((s,j)=><button key={s} className={'option '+(i===j?'active':'')} onClick={()=>{choose(j);time(0)}}>{types[j]}</button>)}
<p className="my-4">{price===599?'After payment, send your receipt and song details on WhatsApp.':'Confirm your special price on WhatsApp before paying.'}</p>
<a className="cta" href={price===599?'https://1core.in/pay':wa+'?text='+encodeURIComponent('Please confirm my ₹'+price+' offer for a '+types[i]+' song.')} onClick={()=>{if(price===599)sessionStorage.setItem('checkout','1')}}>{price===599?'Pay':'WhatsApp order'} · ₹{price}<ArrowRight/></a>
{price===599?<a className="block mt-5 underline" href={wa+'?text='+encodeURIComponent('I ordered a '+types[i]+' song. Here are my details: ')}>Send details on WhatsApp</a>:price===399&&<button className="mt-5 underline" onClick={()=>offer(299.5)}>Apply 50% off the original ₹599</button>}</dialog></div>}