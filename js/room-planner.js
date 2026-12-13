const layouts = [
  {
    name: 'Corporate awards', scene: 'awards',
    positions: [
      {name:'Angled corner', booth:[98,95,-44], view:[[215,383],[598,78]], path:[[360,450],[360,394],[186,394],[163,195]],
       tip:'Guests can see the backdrop along the side aisle. Keep the line against the left wall so late arrivals can reach their seats.'},
      {name:'Rear corner', booth:[98,380,-135], view:[[190,95],[527,379]], path:[[360,450],[360,395],[243,395],[179,360]],
       tip:'The booth is easy to spot on arrival. Turn the line up the side wall to leave the entrance open for the next group.'},
      {name:'Near the stage', booth:[618,380,135], view:[[252,391],[537,296]], path:[[360,450],[360,398],[468,398],[539,371]],
       tip:'Award winners can step over for a photo after leaving the stage. Keep the stage steps clear and pause photos during speeches.'}
    ]
  },
  {
    name:'Wedding reception', scene:'wedding',
    positions:[
      {name:'Facing the dance floor', booth:[360,65,0], view:[[160,368],[560,368]], path:[[360,450],[360,397],[205,397],[205,144],[287,116]],
       tip:'Dancers can see the booth across the floor. Let the line form along the left edge so guests can join without crossing the first dance.'},
      {name:'Beside the dance floor', booth:[618,382,135], view:[[265,385],[506,181]], path:[[360,450],[360,397],[473,397],[544,362]],
       tip:'Guests can step off the dance floor for a photo. Aim the backdrop toward the center and keep the aisle behind the tables open.'}
    ]
  },
  {
    name:'Hotel networking reception', scene:'hotel',
    positions:[
      {name:'Between check-in and bar', booth:[360,66,0], view:[[230,325],[490,325]], path:[[360,450],[360,381],[360,272],[360,184]],
       tip:'The booth is visible as guests walk between the cocktail tables. Direct the queue toward the center so check-in and bar lines stay separate.'},
      {name:'Lounge corner', booth:[618,380,135], view:[[224,374],[539,176]], path:[[360,450],[360,398],[451,398],[537,368]],
       tip:'People leaving the lounge can spot the booth before they reach the exit. Leave a clear path from the bar to the seating area.'}
    ]
  },
  {
    name:'Trade show', scene:'expo',
    positions:[
      {name:'End of the aisle', booth:[100,384,-135], view:[[204,320],[595,365]], path:[[360,450],[360,398],[256,398],[175,360]],
       tip:'The backdrop faces people entering the exhibit hall. Keep the waiting line within your space so attendees can still browse nearby stands.'},
      {name:'Beside the demo', booth:[612,90,45], view:[[245,140],[548,178]], path:[[360,450],[280,400],[280,332],[280,171],[518,137]],
       tip:'Visitors finishing a demo can see the booth on their way out. Guide them toward the backdrop before the next demo group gathers.'}
    ]
  },
  {
    name:'Fundraising gala', scene:'gala',
    positions:[
      {name:'Sponsor corner', booth:[98,378,-135], view:[[168,277],[512,398]], path:[[360,450],[360,391],[254,391],[179,356]],
       tip:'A sponsor backdrop can catch guests’ attention as they arrive. Offer photos during mingling and breaks so the auction has everyone’s attention.'},
      {name:'Along the auction aisle', booth:[616,381,135], view:[[258,406],[527,279]], path:[[360,450],[360,395],[461,395],[539,364]],
       tip:'Guests passing the auction display can stop for a group photo. Leave space to step away from the display before joining the line.'}
    ]
  }
];
document.querySelector('.booking-guide .workspace').hidden = false;
// Keep the floating booking button clear of the map and its controls on phones.
const bookbar = document.getElementById('bookbar');
if (bookbar && 'IntersectionObserver' in window) {
  const plannerVisibility = new IntersectionObserver(([entry]) => {
    bookbar.toggleAttribute('hidden', entry.isIntersecting);
  });
  plannerVisibility.observe(document.getElementById('planner'));
}
const plan = document.querySelector('#plan');
const ctx = plan.getContext('2d');
ctx.scale(2,2);
const navy = '#193c54', teal = '#0d746e', edge = '#9cacae';
const menu = document.querySelector('#event');
const spots = document.querySelector('#spots');
const markers = document.querySelector('#markers');
const note = document.querySelector('#note');
let selected = 0;
function box(x,y,w,h,r,fill,stroke,width=1.5){
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  ctx.fillStyle=fill;
  ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
function dot(x,y,r,fill,stroke){
  ctx.beginPath();
  ctx.arc(x,y,r,0,Math.PI*2);
  ctx.fillStyle=fill;
  ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}
}
function line(points,color,width=2,dash=[]){
  ctx.beginPath();
  ctx.setLineDash(dash);
  for(const [x,y] of points) ctx.lineTo(x,y);
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.stroke();
  ctx.setLineDash([]);
}
function label(text,x,y,color=navy,size=21){
  ctx.fillStyle=color;
  ctx.font='600 '+(plan.clientWidth < 440 ? size+2 : size)+'px Inter, Arial, sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(text,x,y);
}
function room(){
  ctx.clearRect(0,0,720,500);
  box(22,22,676,429,4,'#fbfaf6');
  for(let x=42;x<690;x+=20) line([[x,25],[x,449]],'#eaeae3',0.7);
  for(let y=42;y<450;y+=20) line([[25,y],[695,y]],'#eaeae3',0.7);
  line([[308,450],[22,450],[22,22],[698,22],[698,450],[412,450]],navy,6);
  line([[308,450],[308,411]],edge);
  line([[412,450],[412,411]],edge);
  label('Entrance',360,479);
}
function chair(x,y,angle=0){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  box(-10,-10,20,20,5,'#e1e8e9','#758e99');
  box(-13,-10,5,20,2,'#829aa3');
  ctx.restore();
}
function table(x,y,r=34,seats=8){
  for(let i=0;i<seats;i++){
    const a=i*2*Math.PI/seats;
    chair(x+(r+13)*Math.cos(a),y+(r+13)*Math.sin(a),a+Math.PI);
  }
  dot(x,y+3,r,'#e0e4df');
  dot(x,y,r,'#fff',edge);
  dot(x,y,9,'#a0b3a0');
  dot(x-5,y-4,4,'#547f70');
  dot(x+4,y-2,4,'#e6c471');
}
function counter(x,y,w,title){
  box(x,y,w,60,6,'#e1e8e9',edge);
  box(x+5,y+4,w-10,6,2,'#afc1c6');
  label(title,x+w/2,y+34);
}
function furniture(scene){
  if(scene==='awards'){
    for(const y of [128,166,204,262,300,338]){
      for(const x of [274,323,372,421,470]) chair(x,y);
    }
    label('Audience seating',372,58);
    box(577,136,118,189,[35,0,0,35],navy);
    box(603,156,64,7,2,'#91adbc');
    box(603,299,64,7,2,'#91adbc');
    label('Stage',636,232,'white');
  }
  if(scene==='wedding'){
    for(const x of [116,604]) for(const y of [121,252]) table(x,y);
    box(244,192,232,150,3,'#eee4d39c','#bbad97');
    for(let i=1;i<8;i++)line([[244+i*29,193],[244+i*29,341]],'#d8cdbb',1);
    for(let i=1;i<5;i++)line([[245,192+i*30],[475,192+i*30]],'#d8cdbb',1);
    label('Dance floor',360,267);
  }
  if(scene==='hotel'){
    counter(57,58,155,'Check-in');
    counter(508,58,155,'Bar');
    for(const x of [209,511]) for(const y of [183,280]) table(x,y,22,3);
    box(61,205,51,130,10,'#d2deda',edge);
    for(const y of [210,270])box(70,y,38,56,6,'#edf0eb',edge);
    label('Lounge',87,186);
    label('High-tops',209,355);
  }
  if(scene==='expo'){
    counter(241,53,238,'Live demo');
    for(const x of [60,482]){
      for(const y of [183,254]){
        box(x,y,178,62,3,'#e6ebed',edge);
        box(x+8,y+9,8,44,2,'#8da5b0');
        label('Exhibitor',x+95,y+32);
      }
    }
    label('Main aisle',367,249);
  }
  if(scene==='gala'){
    box(174,25,278,72,8,navy);
    label('Auction stage',313,61,'white');
    for(const x of [132,360,588])table(x,198,37);
    label('Dining tables',360,286);
    counter(485,49,170,'Auction lots');
  }
}
function sightline({booth:[x,y],view:[left,right]}){
  const fade=ctx.createRadialGradient(x,y,8,x,y,460);
  fade.addColorStop(0,'#f1ba38a8');
  fade.addColorStop(1,'#f8dc861e');
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(...left);
  ctx.lineTo(...right);
  ctx.closePath();
  ctx.fillStyle=fade;
  ctx.fill();
  line([left,[x,y],right],'#d69f32',1.7);
}
function booth([x,y,angle]){
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle*Math.PI/180);
  box(-40,-5,80,10,4,'#ffc546','#976310',2);
  for(const end of [-39,39]) dot(end,0,6,navy);
  box(-12,42,24,16,4,navy,'white',2);
  dot(0,50,6,'white');
  dot(0,50,3,navy);
  box(-20,78,40,20,3,'#b9dbd0','#39776e',2);
  ctx.restore();
}
function route(points){
  line(points,teal,4,[10,7]);
  const [x,y]=points.at(-1);
  const [previousX,previousY]=points.at(-2);
  const angle=Math.atan2(y-previousY,x-previousX);
  for(const distance of [0,17,34]){
    dot(x-distance*Math.cos(angle),y-distance*Math.sin(angle),6,navy,'white');
  }
}
function render(index){
  const layout=layouts[menu.selectedIndex];
  const spot=layout.positions[index];
  room();
  sightline(spot);
  furniture(layout.scene);
  route(spot.path);
  booth(spot.booth);
  for(const group of [spots,markers]){
    Array.from(group.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  note.textContent=spot.tip;
  plan.setAttribute('aria-label',layout.name+'. '+spot.name+'. '+spot.tip);
}
function loadRoom(){
  selected=0;
  markers.replaceChildren();
  spots.replaceChildren();
  layouts[menu.selectedIndex].positions.forEach((position,index)=>{
    const letter=String.fromCharCode(65+index);
    for(const group of [markers,spots]){
      const button=document.createElement('button');
      const badge=document.createElement('span');
      badge.textContent=letter;
      button.append(badge);
      button.setAttribute('aria-label',letter+'. '+position.name);
      if(group===markers){
        button.className='marker';
        button.style.left=position.booth[0]/720*100+'%';
        button.style.top=position.booth[1]/500*100+'%';
      }else{
        button.className='choice';
        button.append(position.name);
      }
      button.addEventListener('click',()=>{selected=index;render(selected);});
      button.addEventListener('pointermove',event=>{if(event.pointerType==='mouse' && button.getAttribute('aria-pressed')==='false') render(index);});
      button.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse') render(selected);});
      group.append(button);
    }
  });
  render(selected);
}
for(const layout of layouts)menu.add(new Option(layout.name));
menu.addEventListener('change',loadRoom);
loadRoom();
document.fonts.ready.then(() => render(selected));
const copyButton=document.querySelector('#copy');
copyButton.hidden = false;
copyButton.addEventListener('click',async()=>{
  const questions=Array.from(document.querySelectorAll('#checklist li span'),row=>row.lastChild.textContent);
  try{
    await navigator.clipboard.writeText(questions.join('\n\n'));
    copyButton.textContent='Questions copied ✓';
  }catch{
    const range=document.createRange();
    range.selectNodeContents(document.querySelector('#checklist ul'));
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent='Selected • use Copy';
  }
  setTimeout(()=>{copyButton.textContent='Copy questions';},3500);
});
