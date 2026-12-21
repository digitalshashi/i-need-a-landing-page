export function Art({i}:{i:number}){
const [a,b,c,d]=[['#673e8b','#ff8273','#ffdb8b','#321c46'],['#982f40','#ff8d25','#ffe780','#591937'],['#121243','#5853d8','#ff8095','#151036']][i]
return <svg viewBox="0 0 400 400" className="w-full" aria-hidden>
<defs><linearGradient id={'sky'+i} x2="0" y2="1"><stop stopColor={a}/><stop offset=".48" stopColor={b}/><stop offset=".72" stopColor={c}/><stop offset="1" stopColor={a}/></linearGradient></defs>
<path fill={'url(#sky'+i+')'} d="M0 0H400V400H0z"/>
{Array.from({length:80},(_,j)=><circle key={j} cx={j*173%400} cy={j*j*7%190} r={j%4*.45} fill="#fff7cf"/>)}
<circle cx="204" cy="203" r="104" fill="#fff1bb"/>
{[115,127,141].map(r=><circle key={r} cx="204" cy="203" r={r} fill="none" stroke="#fff7cc" opacity=".38"/>)}
{[0,1,2].map(j=><path key={j} transform={'translate(0 '+j*20+')'} fill={a} opacity={.28+j*.18} d={'M0 '+(170+j*13)+' L55 205 85 '+(188+j*14)+' 142 230 210 249 277 215 305 '+(220-j*12)+' 360 174 400 151V264H0Z'}/>)}
<path fill={'url(#sky'+i+')'} opacity=".48" d="M0 272H400V400H0z"/>
{Array.from({length:55},(_,j)=><rect key={j} x={j*57%400} y={274+j*13%103} height="1.5" width={j%7*7} fill={c} opacity=".75"/>)}
<g fill={d}><path d="M0 325Q90 351 159 338T400 323V400H0Z"/>
{i===0?<><path d="M109 353Q127 328 131 280Q132 253 158 248L159 236Q146 217 153 198Q154 181 178 182Q202 184 200 206L196 231L191 246Q209 254 218 279L248 355Z"/>
<path d="M195 351Q191 310 206 277Q218 259 214 244Q207 214 229 209Q252 201 262 236Q263 256 278 276Q292 302 275 324L300 361Z"/>
<path d="M212 167C187 151 204 138 212 149C224 137 236 152 212 167" fill="#ef5054"/>
</>:i===1?<><path d="M145 349L170 251 158 201 183 183Q161 154 186 143Q178 123 194 122Q208 125 201 142Q217 148 209 177L201 185L264 192V203L215 208 212 250 242 350Z"/><path d="M235 108Q309 200 235 292L235 108M163 197H310" stroke={d} strokeWidth="5" fill="none"/><path d="M301 190L318 197 301 205Z"/></>:<><circle cx="242" cy="118" r="21"/><path stroke={d} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeWidth="19" d="M126 194L176 156 221 162 258 194 294 145M178 228L107 291 36 262M178 228L256 244 223 328 243 331"/><path stroke={d} strokeWidth="42" d="M222 149L170 236"/></>}
</g>
{[8,31,55,78,335,369,392].map((x,j)=><path key={x} fill={d} transform={'translate('+x+' 355) scale('+(1-j%4*.18)+')'} d="M-32 0L-10 -40H-24L-8 -72H-17L0 -132L17 -72H8L24 -40H10L32 0Z"/>)}
</svg>}