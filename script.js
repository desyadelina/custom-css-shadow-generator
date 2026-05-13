const state = { shadows: [] }

const selectors = {
  shadowList: document.getElementById('shadowList'),
  addShadowBtn: document.getElementById('addShadowBtn'),
  presetSelect: document.getElementById('presetSelect'),
  box: document.getElementById('box'),
  cssOutput: document.getElementById('cssOutput'),
  copyBtn: document.getElementById('copyBtn'),
  exportBtn: document.getElementById('exportBtn'),
  bgColor: document.getElementById('bgColor')
}

function makeDefaultShadow(){
  return { x: 0, y: 6, blur: 18, spread: -6, color: 'rgba(0,0,0,0.12)', inset: false }
}

function renderShadows(){
  selectors.shadowList.innerHTML = ''
  state.shadows.forEach((s, i)=>{
    const el = document.createElement('div'); el.className='shadow-item'
    el.innerHTML = `
      <div>
        <div class="row">
          <input data-i="${i}" class="col-x" type="number" value="${s.x}" title="x"> px
          <input data-i="${i}" class="col-y" type="number" value="${s.y}" title="y"> px
          <input data-i="${i}" class="col-b" type="number" value="${s.blur}" title="blur"> blur
        </div>
        <div class="row">
          <input data-i="${i}" class="col-sp" type="number" value="${s.spread}" title="spread"> spread
          <input data-i="${i}" class="col-c" type="color" value="${rgbaToHex(s.color)}" title="color">
          <label><input data-i="${i}" class="col-inset" type="checkbox" ${s.inset? 'checked':''}> inset</label>
        </div>
      </div>
      <div style="display:flex;gap:6px">
        <button class="btn" data-action="up" data-i="${i}">▲</button>
        <button class="btn" data-action="down" data-i="${i}">▼</button>
        <button class="btn" data-action="del" data-i="${i}">✕</button>
      </div>
    `
    selectors.shadowList.appendChild(el)
  })
  attachControls()
  updatePreview()
}

function attachControls(){
  selectors.shadowList.querySelectorAll('input').forEach(inp=>{
    inp.oninput = e=>{
      const i = +e.target.dataset.i; const s = state.shadows[i]
      if(e.target.classList.contains('col-x')) s.x = +e.target.value
      if(e.target.classList.contains('col-y')) s.y = +e.target.value
      if(e.target.classList.contains('col-b')) s.blur = +e.target.value
      if(e.target.classList.contains('col-sp')) s.spread = +e.target.value
      if(e.target.classList.contains('col-c')) s.color = hexToRgba(e.target.value, 1)
      if(e.target.classList.contains('col-inset')) s.inset = e.target.checked
      updatePreview()
    }
  })
  selectors.shadowList.querySelectorAll('button').forEach(btn=>{
    btn.onclick = e=>{
      const i = +e.target.dataset.i; const a = e.target.dataset.action
      if(a==='del'){ state.shadows.splice(i,1); renderShadows(); return }
      if(a==='up' && i>0){const t=state.shadows[i-1];state.shadows[i-1]=state.shadows[i];state.shadows[i]=t;renderShadows();return}
      if(a==='down' && i<state.shadows.length-1){const t=state.shadows[i+1];state.shadows[i+1]=state.shadows[i];state.shadows[i]=t;renderShadows();return}
    }
  })
}

function updatePreview(){
  const css = buildBoxShadowCSS()
  selectors.box.style.boxShadow = css.boxShadow
  selectors.box.style.background = 'linear-gradient(180deg,#fff,#f8f8fb)'
  selectors.cssOutput.value = `.box {\n  background: #fff;\n  box-shadow: ${css.boxShadow};\n}`
}

function buildBoxShadowCSS(){
  const parts = state.shadows.map(s=>{
    const color = s.color || 'rgba(0,0,0,0.15)'
    const inset = s.inset ? 'inset ' : ''
    return `${inset}${s.x}px ${s.y}px ${s.blur}px ${s.spread}px ${color}`
  })
  return { boxShadow: parts.join(', ') }
}

function rgbaToHex(rgba){
  if(!rgba) return '#000000'
  const m = rgba.match(/rgba?\(([^)]+)\)/)
  if(!m) return rgba
  const parts = m[1].split(',').map(p=>p.trim())
  const r = (+parts[0]).toString(16).padStart(2,'0')
  const g = (+parts[1]).toString(16).padStart(2,'0')
  const b = (+parts[2]).toString(16).padStart(2,'0')
  return `#${r}${g}${b}`
}

function hexToRgba(hex, alpha=1){
  if(!hex) return `rgba(0,0,0,${alpha})`
  const h = hex.replace('#','')
  const r = parseInt(h.substring(0,2),16)
  const g = parseInt(h.substring(2,4),16)
  const b = parseInt(h.substring(4,6),16)
  return `rgba(${r},${g},${b},${alpha})`
}

selectors.addShadowBtn.onclick = ()=>{ state.shadows.push(makeDefaultShadow()); renderShadows() }
selectors.presetSelect.onchange = e=>{
  const v = e.target.value
  if(v==='soft') state.shadows = [ {x:0,y:6,blur:18,spread:-8,color:'rgba(0,0,0,0.12)'}, {x:0,y:2,blur:6,spread:-2,color:'rgba(0,0,0,0.06)'} ]
  if(v==='neumorphism') state.shadows = [ {x:-8,y:-8,blur:24,spread:0,color:'rgba(255,255,255,0.9)',inset:false}, {x:8,y:8,blur:24,spread:0,color:'rgba(0,0,0,0.12)',inset:false} ]
  if(v==='glow') state.shadows = [ {x:0,y:0,blur:18,spread:8,color:'rgba(107,140,255,0.45)',inset:false}, {x:0,y:0,blur:48,spread:24,color:'rgba(107,140,255,0.18)',inset:false} ]
  if(v==='glass') state.shadows = [ {x:0,y:8,blur:24,spread:-6,color:'rgba(0,0,0,0.18)',inset:false}, {x:0,y:0,blur:0,spread:1,color:'rgba(255,255,255,0.6)',inset:true} ]
  renderShadows()
}

selectors.copyBtn.onclick = async ()=>{
  try{ await navigator.clipboard.writeText(selectors.cssOutput.value); selectors.copyBtn.textContent='Copied' ; setTimeout(()=>selectors.copyBtn.textContent='Copy CSS',1200)}catch(e){alert('Clipboard failed: '+e)}
}

selectors.exportBtn.onclick = ()=>{
  const css = selectors.cssOutput.value
  const blob = new Blob([css],{type:'text/css'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download='box-shadow.css'; a.click(); URL.revokeObjectURL(url)
}

selectors.bgColor.oninput = e=> document.body.style.background = e.target.value

state.shadows.push(makeDefaultShadow())
renderShadows()
