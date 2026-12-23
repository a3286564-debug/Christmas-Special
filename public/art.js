const red='#d84435',yellow='#ffbf43',cream='#fff6da',ink='#342c23'
const group=(x,y,s,body,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`
const path=(d,f='none',stroke='none',w=2)=>`<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${w}"/>`
const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
const face=dot(-10,0,2.7,ink)+dot(10,0,2.7,ink)+path('M-4 4q4 6 8 0','none',ink)+dot(-16,5,3.5,'#ff947e')+dot(16,5,3.5,'#ff947e')
const spark=path('M0 -16Q2 -2 12 0Q2 2 0 16Q-2 2 -12 0Q-2 -2 0 -16',yellow)
const flake=Array.from({length:6},(_,i)=>group(0,0,1,path('M0 0V-15M-4 -11L0 -7L4 -11','none','currentColor',2.2),i*60)).join('')
const heart=path('M0 13C-32 -7 -8 -20 0 -7C10 -22 28 -4 0 13',red)
function bow(c){
return path('M-4 0Q-9 18 -22 26L-12 25L-9 33Q0 22 0 4Q4 21 10 30L13 23L24 25Q10 14 4 0',c)+path('M0 0Q-35 -30 -30 -3Q-31 19 0 3Q35 19 30 -6Q28 -26 0 0',c)+path('M-20 -5L-4 1L-17 4M20 -6L4 1L17 4','none','#742c233f',3)+dot(0,1,7,c)
}
const wraps=[[red,cream],['#efaa31','#ba352a'],['#86b9a1','#fff0bd'],['#f4afa0','#b6332d']]
function box(i){
const [c,b]=wraps[i]
let pattern=''
for(let y=23;y<62;y+=15)for(let x=-30;x<=30;x+=15)pattern+=i%2?group(x,y,.28,spark.replace(yellow,b)):dot(x,y,2.3,b)
return path('M-39 5H39V65H-39Z',c)+pattern+path('M-39 10H39V18H-39Z','#67221b33')+path('M-43 -2H43V13H-43Z',c)+path('M-7 -2H7V65H-7Z',b)+group(0,-6,.89,bow(b))
}
const cane=path('M0 36V-19C0 -40 30 -40 30 -19','none',cream,12)+path('M0 28v-5M0 10v-5M0 -8v-5M4 -29l4 -3M23 -31l4 4','none',red,12)
function ball(i){
const c=[red,yellow,cream,'#ee9681'][i]
return path('M0 -28V-15','none','#433f27',2)+path('M-6 -12V-20H6V-12',yellow)+dot(0,2,18,c)+(i===0?'<g color="#fff0ce">'+group(0,2,.75,flake)+'</g>':i===2?path('M-16 -5Q0 6 16 -5M-15 9Q0 17 15 9','none',red,4):'')
}
let seed=47
const rand=()=> (seed=seed*16807%2147483647)/2147483647
function branch(x,y,w,h,c){
let d='M0 0Q-25 48 -50 59Q-52 66 -37 65Q-64 92 -76 98Q-81 107 -61 105Q-79 128 -100 140Q-109 160 -68 150Q-69 163 -35 154Q-31 170 0 158Q26 170 35 154Q67 165 65 151Q109 161 100 140Q76 121 63 103Q87 110 74 96Q53 78 39 65Q61 69 47 56Q21 29 6 0Q3 -6 0 0'
let needles=''
for(let i=0;i<115;i++){
let v=rand()*125+15,u=(rand()-.5)*1.28*v
needles+=path(`M${u} ${v}l${u*.12} ${4+rand()*7}`,'none',rand()>.48?'#abd47839':'#073e323d',1+rand()*2)
}
return `<g transform="translate(${x} ${y}) scale(${w/100} ${h/160})">${path(d,c)}${needles}</g>`
}
function lights(x,y,w,h,r){
let bulbs=path(`M0 0Q${w/2} ${2*h} ${w} 0`,'none','#ffdb83',2.5)
for(let j=0;j<=w/30;j++){let t=j/Math.floor(w/30);bulbs+=dot(t*w,4*t*(1-t)*h,5.6,j%2?cream:yellow)}
return group(x,y,1,bulbs,r)
}
const bunny=path('M-31 12Q-56 62 -25 66H24Q50 63 30 10Z','#fffdf1','#49382c',3)+path('M-29 -10C-60 -89 -17 -93 -10 -20L5 -21C3 -99 50 -84 25 -12C68 28 -57 43 -29 -10Z','#fffdf1','#49382c',3)+path('M-23 -28Q-34 -68 -27 -58L-19 -28M15 -28Q23 -70 23 -54L19 -28','none','#f4b5a4',6)+group(0,4,1.25,face)+path('M16 30Q28 53 52 44L51 59Q24 63 9 33',red)+path('M-31 24Q0 34 30 21','none',red,14)+path('M-26 25l-2 8M-11 29l-1 8M6 29l1 8M21 25l3 8M41 47l2 11','none',cream,3)+group(-2,49,.7,heart)
function draw(gifts){
let art='<ellipse cx="306" cy="578" rx="265" ry="23" fill="#dfdfc9"/>'+path('M268 456H329V562H268Z','#79462a')
for(const [x,y,s] of [[98,217,1],[472,141,.8],[541,315,1.3],[54,433,.72],[197,89,.68],[390,58,.55],[525,208,.53],[132,329,.52]])art+=group(x,y,s,spark)
for(const [x,y,s] of [[156,155,.97],[421,99,.62],[515,252,1],[65,351,1.18],[475,354,.62]])art+=group(x,y,s,flake,17)
for(let i=0;i<58;i++)art+=dot(32+rand()*534,65+rand()*460,1+rand()*2.6,i%3?'#eace95':'#9fbca4')
art+=branch(298,225,203,277,'#135641')+branch(298,163,166,244,'#1f7051')+branch(298,102,129,206,'#297e59')+branch(298,56,88,161,'#398b60')
art+=lights(226,163,146,25,-10)+lights(187,225,219,34,8)+lights(156,340,286,40,-9)+lights(128,416,337,38,5)
for(const [x,y,i,s] of [[284,154,0,.77],[241,214,1,.76],[327,224,2,1],[202,286,0,1],[286,304,3,.76],[384,300,1,1],[251,361,2,1.1],[351,379,0,1.16],[169,404,1,.88],[432,401,2,.87],[314,446,1,.87],[208,475,0,.98],[409,480,3,.89]])art+=group(x,y,s,ball(i))
art+=group(350,185,.69,bow(red),14)+group(262,249,.8,bow(red),-16)+group(407,342,.85,bow(red),14)+group(248,418,1,bow(red),-10)+group(312,334,.71,cane,25)+group(168,357,.64,cane,-22)+group(389,424,.86,cane,22)
art+=group(300,65,1.18,path('M-5 -37Q0 -48 6 -36L16 -17L39 -14Q50 -12 40 -2L23 13L27 36Q28 46 16 40L0 31L-23 41Q-31 43 -28 29L-24 11L-41 -5Q-49 -15 -35 -16L-14 -19Z',yellow)+group(0,4,1.1,face),-8)
const spots=[[202,507,1.17,0,-5],[344,491,1.34,1,4],[279,535,.94,2,1],[112,536,.78,3,-6],[403,543,.73,0,6]]
if(gifts?.length===0)art+='<ellipse cx="301" cy="560" rx="58" ry="10" fill="#bcbda0"/>'
spots.slice(0,gifts?.length??5).forEach(([x,y,s,i,r],j)=>art+=group(x,y,s,box(gifts?gifts[j].wrap:i),r))
art+='<g id="rabbit" tabindex="0" role="button" aria-label="Pet the bunny">'+group(494,511,1.17,bunny,4)+'</g>'
document.querySelector('#scene').innerHTML=art
}

