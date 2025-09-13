const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let butterflies = [];
let flyingObjects = [];
let animationStage = 0;
const maxButterflies = 200;
const heartIcons = ["❤️","🧡","💛","💚","💗","💖"];

function createButterflySVG(x,y){
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 64 64");
  svg.setAttribute("class","butterfly");
  svg.style.left = x+"px";
  svg.style.top = y+"px";
  svg.innerHTML = `<path d="M32 32 C10 10, 0 40, 20 50 Q30 55, 32 32Z" fill="deeppink"/>
                   <path d="M32 32 C54 10, 64 40, 44 50 Q34 55, 32 32Z" fill="deeppink"/>
                   <rect x="30" y="28" width="4" height="12" rx="2" fill="black"/>`;
  document.body.appendChild(svg);
  return svg;
}

class Butterfly{
  constructor(x,y){
    this.x=x; this.y=y;
    this.tx=x; this.ty=y;
    this.element=createButterflySVG(x,y);
  }
  update(){
    const dx = this.tx - this.x;
    const dy = this.ty - this.y;
    this.x += dx*0.05 + (Math.random()-0.5)*1.5;
    this.y += dy*0.05 + (Math.random()-0.5)*1.5;
    this.element.style.left=this.x+"px";
    this.element.style.top=this.y+"px";
  }
}

class FlyingObject{
  constructor(type){
    this.x=Math.random()*canvas.width;
    this.y=canvas.height + 50 + Math.random()*50;
    this.type=type;
    if(type==="butterfly"){
      this.element=createButterflySVG(this.x,this.y);
    } else {
      const span=document.createElement("span");
      span.className="heartIcon";
      span.innerText = heartIcons[Math.floor(Math.random()*heartIcons.length)];
      span.style.left = this.x+"px";
      span.style.top = this.y+"px";
      document.body.appendChild(span);
      this.element=span;
    }
    this.speedY=1 + Math.random()*2;
    this.swing=Math.random()*2*Math.PI;
  }
  update(){
    this.y -= this.speedY;
    this.x += Math.sin(this.swing)*0.5;
    this.swing += 0.05;
    this.element.style.left=this.x+"px";
    this.element.style.top=this.y+"px";
    if(this.y < -50){
      this.x=Math.random()*canvas.width;
      this.y=canvas.height + 50;
      if(this.type!=="butterfly"){
        this.element.innerText = heartIcons[Math.floor(Math.random()*heartIcons.length)];
      }
    }
  }
}

function createText(text){
  const tempCanvas=document.createElement('canvas');
  const tCtx=tempCanvas.getContext('2d');
  tempCanvas.width=canvas.width;
  tempCanvas.height=canvas.height;
  tCtx.font='bold 120px Arial';
  tCtx.fillText(text,canvas.width/2-400,canvas.height/2+40);
  const imageData=tCtx.getImageData(0,0,canvas.width,canvas.height);

  butterflies.forEach(b=>b.element.remove());
  butterflies=[];
  let count=0;
  for(let y=0;y<canvas.height;y+=12){
    for(let x=0;x<canvas.width;x+=12){
      const alpha=imageData.data[(y*canvas.width+x)*4+3];
      if(alpha>128 && count<maxButterflies){
        const b=new Butterfly(Math.random()*canvas.width,Math.random()*canvas.height);
        b.tx=x; b.ty=y;
        butterflies.push(b);
        count++;
      }
    }
  }
}

function createHeart(){
  const cx=canvas.width/2, cy=canvas.height/2;
  for(let i=0;i<butterflies.length;i++){
    const t=i/butterflies.length*Math.PI*2;
    const x=16*Math.pow(Math.sin(t),3);
    const y=-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
    butterflies[i].tx=cx+x*25 + (Math.random()-0.5)*10;
    butterflies[i].ty=cy+y*25 + (Math.random()-0.5)*10;
  }
  for(let i=0;i<50;i++){
    flyingObjects.push(new FlyingObject("butterfly"));
    flyingObjects.push(new FlyingObject("heart"));
  }
}

canvas.addEventListener('click',()=>{
  if(animationStage===0){
    createText('I LOVE YOU');
    animationStage=1;
    setTimeout(()=>{
      createHeart();
      animationStage=2;
    },3000);
  }
});

function animate(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  butterflies.forEach(b=>b.update());
  flyingObjects.forEach(f=>f.update());
  if(animationStage===2 && Math.random()<0.05){
    flyingObjects.push(new FlyingObject(Math.random()<0.5?"butterfly":"heart"));
  }
  requestAnimationFrame(animate);
}

animate();
