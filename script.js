// === Contraseña definida por ti ===
const SECRET_RAW = "ESPERO QUE DISFRUTES DE TU REGALO, TE QUIERO";

// Normalización: quita acentos, colapsa espacios y pasa a mayúsculas
const normalize = (str) => (str || "")
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // sin acentos
  .replace(/\s+/g, ' ')                              // espacios múltiples -> 1
  .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")       // comillas curvas
  .trim().toUpperCase();

const SECRET = normalize(SECRET_RAW);

// Elementos del DOM
const form   = document.getElementById('form');
const pwd    = document.getElementById('pwd');
const fb     = document.getElementById('fb');
const toggle = document.getElementById('toggle');
const modal  = document.getElementById('modal');
const closeBtn = document.getElementById('close');

// Mostrar / ocultar contraseña
toggle.addEventListener('click', () => {
  const show = pwd.type === 'password';
  pwd.type = show ? 'text' : 'password';
  toggle.textContent = show ? '🙈' : '👁️';
  pwd.focus();
});

// Enviar con Enter
pwd.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { e.preventDefault(); form.requestSubmit(); }
});

// Feedback helper
function setFeedback(msg, type=''){
  fb.className = 'feedback ' + (type || '');
  fb.textContent = msg || '';
}

// Confeti (canvas)
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
const confetti = [];
function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

function spawnConfetti(n=160){
  confetti.length = 0;
  for(let i=0; i<n; i++){
    confetti.push({
      x: Math.random()*canvas.width,
      y: -20 - Math.random()*canvas.height/2,
      r: 3 + Math.random()*4,
      c: `hsl(${Math.floor(Math.random()*360)}, 90%, 60%)`,
      vx: -2 + Math.random()*4,
      vy: 2 + Math.random()*3,
      a: Math.random()*Math.PI*2,
      va: -0.1 + Math.random()*0.2,
    });
  }
}
let animating = false;
function drawConfetti(){
  ctx.clearRect(0,0,canvas.width, canvas.height);
  confetti.forEach(p=>{
    p.x += p.vx; p.y += p.vy; p.a += p.va;
    if (p.y > canvas.height + 16) p.y = -16;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.a);
    ctx.fillStyle = p.c;
    ctx.fillRect(-p.r, -p.r, p.r*2, p.r*2);
    ctx.restore();
  });
  if (animating) requestAnimationFrame(drawConfetti);
}
function startConfetti(){
  spawnConfetti();
  animating = true;
  drawConfetti();
  setTimeout(()=>{ animating = false; }, 3500);
}

// Modal helpers
function openModal(){
  modal.classList.add('active');
  startConfetti();
  setTimeout(()=> closeBtn.focus(), 100);
}
function closeModal(){
  modal.classList.remove('active');
  setFeedback('');
  pwd.value = '';
  pwd.focus();
}
closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e)=>{ if(e.target === modal) closeModal(); });
addEventListener('keydown', (e)=>{ if(e.key === 'Escape' && modal.classList.contains('active')) closeModal(); });

// Validación
form.addEventListener('submit', (e)=>{
  e.preventDefault();
  const attempt = normalize(pwd.value);
  if (!attempt){
    setFeedback('Introduce la contraseña.', 'err');
    pwd.focus();
    return;
  }
  if (attempt === SECRET){
    setFeedback('✅ Contraseña correcta. Abriendo mensaje…', 'ok');
    openModal();
  } else {
    setFeedback('❌ Contraseña incorrecta. ¡Inténtalo de nuevo!', 'err');
    const row = form.querySelector('.input-row');
    row.style.transform = 'translateX(-4px)';
    setTimeout(()=> row.style.transform = '', 180);
  }
});

// Mensaje inicial limpio
setFeedback('');