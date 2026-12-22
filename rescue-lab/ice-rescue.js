'use strict';
const cards={
 "guess": [
  "1",
  "Make a guess",
  "Pip needs liquid water. He has two ice cubes. Which one will melt more in the same time?",
  [
   [
    "Warm air",
    "testWarm"
   ],
   [
    "Cool air",
    "testCool"
   ],
   [
    "Same amount",
    "testSame"
   ]
  ]
 ],
 "testWarm": [
  "2",
  "Try both cubes",
  "You picked warm air. Same cups. Same size ice cubes. Only the air temperature changes.",
  [
   [
    "Start both",
    "run"
   ]
  ]
 ],
 "testCool": [
  "2",
  "Try both cubes",
  "You picked cool air. Same cups. Same size ice cubes. Only the air temperature changes.",
  [
   [
    "Start both",
    "run"
   ]
  ]
 ],
 "testSame": [
  "2",
  "Try both cubes",
  "You picked the same amount. Same cups. Same size ice cubes. Only the air temperature changes.",
  [
   [
    "Start both",
    "run"
   ]
  ]
 ],
 "run": [
  "2",
  "Watch the cups",
  "Both cups get the same time. Watch the ice shrink and the water collect.",
  []
 ],
 "observe": [
  "3",
  "Look at the cups",
  "Both cubes started the same size. Which cup has more liquid water now?",
  [
   [
    "Warm cup",
    "why"
   ],
   [
    "Cool cup",
    "hint"
   ],
   [
    "Same amount",
    "hint"
   ]
  ]
 ],
 "hint": [
  "3",
  "Find a clue",
  "Look at the puddles. A bigger puddle means more ice melted. Which puddle is bigger?",
  [
   [
    "Look again",
    "observe"
   ]
  ]
 ],
 "why": [
  "3",
  "Why did it melt?",
  "Heat moves from the air to the ice. Warm air warms the ice faster. Melting changes solid ice into liquid water.",
  [
   [
    "Help Pip again",
    "transfer"
   ]
  ]
 ],
 "transfer": [
  "4",
  "Save the last cube",
  "Pip wants to keep a new cube solid longer. Both places are above freezing. Should he pick the cool room or the warm room?",
  [
   [
    "Cool room",
    "win"
   ],
   [
    "Warm room",
    "transferHint"
   ]
  ]
 ],
 "transferHint": [
  "4",
  "Think back",
  "In the test, the cup with less water had more ice left. Which room was that?",
  [
   [
    "Try again",
    "transfer"
   ]
  ]
 ],
 "win": [
  "4",
  "Mission complete!",
  "The cool room slows melting. It does not stop it. The ice and the puddle are both water, just in different forms.",
  [
   [
    "Play again",
    "guess"
   ]
  ]
 ]
};
const el=id=>document.getElementById(id);
const reader=window.RescueReadAlong({button:el('read'),status:el('status')});
let stage='guess',frame=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function renderCups(p){
 const transfer=['transfer','transferHint'].includes(stage);
 el('cups').innerHTML=[true,false].map(warm=>{
  const melt=transfer?0:p*(warm?.74:.27);
  const size=47*Math.cbrt(1-melt), level=29*melt, x=(154-size)/2;
  const y=97-level-size;
  const label=p<1||transfer?'Same size at the start':warm?'More liquid water':'Less liquid water';
  return '<article class="cup"><h3>'+(warm?'Warm air':'Cool air')+'</h3><svg viewBox="0 0 154 115" aria-hidden="true"><path d="M39 36h76l-11 64H50z" fill="#153044"/><path class="water" d="M48 '+(97-level)+'h58l-2 3'+(level>1?'V100H50z':'H50z')+'"/><rect class="ice" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" rx="5"/><path d="M'+(x+5)+' '+(y+10)+'l10-5h'+Math.max(6,size-22)+'" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="M39 36h76l-11 64H50z" fill="none" stroke="#96c9e1" stroke-width="3"/><path d="M42 46h8m-6 11h8m-6 11h8" stroke="#96c9e1" opacity=".65"/></svg><p>'+label+'</p></article>';
 }).join('');
}
function makeButton(label,to){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>go(to);return b;
}
function go(next,focus=true){
 cancelAnimationFrame(frame); stage=next;
 const [step,title,line,options]=cards[next];
 el('step').textContent='Step '+step+' / 4';
 el('heading').textContent=title; el('words').textContent=line;
 reader.step('ice-'+next,[el('words')]);
 el('choices').replaceChildren(...options.map(([label,to])=>makeButton(label,to)));
 const results=['observe','hint','why','win'].includes(next);
 const transfer=['transfer','transferHint'].includes(next);
 el('progress').textContent=results?'Same time passed in both cups.':transfer?'A fresh cube for each room.':next==='run'?'Both cups started together.':'Both places are above freezing.';
 renderCups(results?1:0);
 if(focus)el('heading').focus({preventScroll:true});
 if(next==='run'){
  const start=performance.now();
  const tick=t=>{
   const p=reduced.matches?1:Math.min(1,(t-start)/2100);
   renderCups(p);
   if(p<1)frame=requestAnimationFrame(tick);
   else{
    el('progress').textContent='Same time passed in both cups.';
    el('choices').append(makeButton('Look at both cups','observe'));
   }
  };
  frame=requestAnimationFrame(tick);
 }
}
el('restart').onclick=()=>go('guess');go('guess',false);
