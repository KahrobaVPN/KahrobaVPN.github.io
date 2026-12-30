function createGlobe(canvas) {
  const ctx = canvas.getContext('2d')
  const {sin, cos, PI} = Math
  const rad = PI / 180, radius = 182
  const terrain = []
  function vector(a,b) {
    return [cos(a*rad)*sin(b*rad),sin(a*rad),cos(a*rad)*cos(b*rad)]
  }
  for (const [a,b] of landDots) {
    if (Math.round((a+56)/0.81)%2 || Math.round(((b+180)*cos(a*rad))/0.81)%2) continue
    terrain.push(vector(a,b))
  }
  const stage = canvas.parentElement
  let ink, earth, star, dark
  let time=0, turn=0, tilt=0, drift=0, pointer=null
  let lonOffset=0,latOffset=0,px=0,py=0
  function palette(){
    const css=getComputedStyle(canvas)
    ink=css.getPropertyValue('--ink').trim()
    earth=css.getPropertyValue('--earth').trim()
    star=css.getPropertyValue('--star').trim()
    dark=document.documentElement.dataset.tone==='dark'
  }
  function orbit(front){
    ctx.save()
    ctx.rotate(-21*rad)
    ctx.lineWidth=front?1.8:1.4
    ctx.strokeStyle=ink
    ctx.globalAlpha=front ? .9 : .7
    ctx.beginPath()
    ctx.ellipse(0,0,278,75,0,front?0:PI,front?PI:2*PI)
    ctx.stroke()
    ctx.setLineDash([3,5])
    ctx.lineDashOffset=-time*9
    ctx.lineWidth=1.2
    ctx.globalAlpha=.52
    ctx.beginPath()
    ctx.ellipse(0,0,271,85,0,front?0:PI,front?PI:2*PI)
    ctx.stroke()
    ctx.setLineDash([])
    for(let i=0;i<5;i++){
      const a=i*PI*2/5+time*.33+.94
      if ((sin(a)>0)!==front) continue
      const r=i%2?4:6
      if (i%2===0) {
        ctx.fillStyle=star
        for (let j=1;j<=5;j++) {
          const tail=a-j*.042, size=5-j*.65
          ctx.globalAlpha=.96-j*.15
          ctx.fillRect(278*cos(tail)-size/2,75*sin(tail)-size/2,size,size)
        }
      }
      ctx.globalAlpha=1
      ctx.fillStyle=ink
      ctx.fillRect(278*cos(a)-r,75*sin(a)-r,2*r,2*r)
      ctx.fillStyle=i%2?earth:'#ffbd20'
      ctx.fillRect(278*cos(a)-r+1.6,75*sin(a)-r+1.6,2*r-3.2,2*r-3.2)
    }
    ctx.restore()
  }
  function paint() {
    const lon=(32+turn+lonOffset)*rad
    const lat=(16+4*sin(time*.21)+tilt+latOffset)*rad
    const sl=sin(lon),cl=cos(lon),sp=sin(lat),cp=cos(lat)
    function project([x,y,z]){
      const f=x*sl+z*cl
      return [(x*cl-z*sl)*radius,(f*sp-y*cp)*radius,y*sp+f*cp]
    }
    ctx.setTransform(2,0,0,2,560,464)
    ctx.clearRect(-280,-232,560,484)
    orbit(false)
    ctx.save()
    ctx.beginPath()
    ctx.arc(0,0,radius,0,2*PI)
    ctx.fillStyle=earth
    ctx.fill()
    ctx.clip()
    const shade=ctx.createRadialGradient(-63,-88,0,-37,-41,239)
    shade.addColorStop(0,dark?'#665429':'#fff9e8')
    shade.addColorStop(.52,earth)
    shade.addColorStop(.83,dark?'#121210':'#dac8a0')
    shade.addColorStop(.98,dark?'#241f11':'#aa9671')
    shade.addColorStop(1,dark?'#443619':'#e6d9bb')
    ctx.fillStyle=shade
    ctx.fillRect(-radius,-radius,2*radius,2*radius)
    ctx.strokeStyle=ink
    ctx.globalAlpha=.29
    ctx.lineWidth=.85
    ctx.setLineDash([2,4])
    ctx.beginPath()
    function gridLine(start,end,point){
      let visible=false
      for(let i=start;i<=end;i+=3){
        const [x,y,z]=project(point(i))
        if(z>0){
          if(visible)ctx.lineTo(x,y)
          else ctx.moveTo(x,y)
        }
        visible=z>0
      }
    }
    for(let i=-75;i<=75;i+=15)gridLine(-180,180,b=>vector(i,b))
    for(let i=-180;i<180;i+=15)gridLine(-90,90,a=>vector(a,i))
    ctx.stroke()
    ctx.fillStyle=ink
    for(const [x,y,z] of terrain){
      const f=x*sl+z*cl,depth=y*sp+f*cp
      if(depth<=0)continue
      const u=x*cl-z*sl,v=f*sp-y*cp
      const light=Math.max(0,.66*depth-.42*u-.58*v)
      const size=1.75+1.5*light+.95*depth
      ctx.globalAlpha=Math.min(1,.53+.62*light)*Math.min(1,depth*8)
      ctx.fillRect(u*radius-size/2,v*radius-size/2,size,size)
    }
    ctx.restore()
    ctx.strokeStyle=ink
    ctx.lineWidth=1.6
    ctx.beginPath()
    ctx.arc(0,0,radius,0,PI*2)
    ctx.stroke()
    // The amber pulse follows Tehran as the globe moves.
    const [x,y,z]=project(vector(35.69,51.39))
    if(z>0){
      ctx.save()
      ctx.translate(x,y)
      ctx.strokeStyle=star
      ctx.lineWidth=2
      ctx.globalAlpha=1-(time*.65)%1
      ctx.beginPath()
      ctx.arc(0,0,10+19*((time*.65)%1),0,2*PI)
      ctx.stroke()
      ctx.globalAlpha=1
      ctx.fillStyle=ink
      ctx.fillRect(-7,-7,14,14)
      ctx.fillStyle='#ffb612'
      ctx.fillRect(-5,-5,10,10)
      ctx.restore()
    }
    orbit(true)
  }
  let frame=0,last=0,visible=true
  function tick(now){
    if(now-last>32){
      const dt=last?Math.min(.07,(now-last)/1000):0
      last=now
      time+=dt
      if (!pointer) turn=(turn+(3.2+drift)*dt)%360
      drift*=Math.exp(-4.5*dt)
      const ease=1-Math.exp(-5*dt)
      lonOffset+=(px*8-lonOffset)*ease
      latOffset+=(py*6-latOffset)*ease
      stage.style.setProperty('--x',lonOffset*1.35+'px')
      stage.style.setProperty('--y',latOffset*1.6+'px')
      paint()
    }
    frame=requestAnimationFrame(tick)
  }
  function resume(){
    cancelAnimationFrame(frame)
    last=0
    palette()
    paint()
    if(visible&&!document.hidden)frame=requestAnimationFrame(tick)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    pointer=e
    drift=0
  })
  canvas.addEventListener('pointermove',e=>{
    if(!e.isPrimary)return
    const box=canvas.getBoundingClientRect()
    if(pointer){
      const dx=(pointer.clientX-e.clientX)/box.width*180
      turn+=dx
      tilt=Math.max(-74,Math.min(62,tilt+(e.clientY-pointer.clientY)/box.height*120))
      drift=dx*1000/Math.max(14,e.timeStamp-pointer.timeStamp)
      pointer=e
    }else if(e.pointerType==='mouse'){
      px=(e.clientX-box.left)/box.width*2-1
      py=(e.clientY-box.top)/box.height*2-1
    }
  })
  canvas.addEventListener('lostpointercapture',()=>{pointer=null})
  canvas.addEventListener('pointerleave',()=>{px=py=0})
  document.addEventListener('visibilitychange',resume)
  new MutationObserver(resume).observe(document.documentElement,{attributeFilter:['data-tone']})
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(canvas)
  resume()
}
