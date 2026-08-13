  // ---- Celebration: fireworks + rising balloons ----
  const celebration = document.getElementById('celebration');
  const PALETTE = ['#BE7C4F', '#95562F', '#AD8A4E', '#8B9270', '#C99B84', '#7C8460'];

  function launchFirework(x, y){
    const count = 14;
    for(let i = 0; i < count; i++){
      const spark = document.createElement('span');
      spark.className = 'spark';
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const radius = 55 + Math.random() * 70;
      spark.style.setProperty('--tx', `${Math.cos(angle) * radius}px`);
      spark.style.setProperty('--ty', `${Math.sin(angle) * radius}px`);
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.background = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      celebration.appendChild(spark);
      spark.addEventListener('animationend', () => spark.remove());
    }
  }

  function spawnBalloon(){
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
    balloon.style.left = `${8 + Math.random() * 84}%`;
    const duration = 6000 + Math.random() * 3000;
    balloon.style.animationDuration = `${duration}ms`;
    balloon.innerHTML = `
      <svg viewBox="0 0 34 46" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="17" cy="17" rx="16" ry="17" fill="${color}"/>
        <ellipse cx="12" cy="11" rx="4" ry="6" fill="#ffffff" opacity="0.28"/>
        <path d="M17,34 L14,38 L20,38 Z" fill="${color}"/>
        <line x1="17" y1="38" x2="17" y2="46" stroke="#8B7A5E" stroke-width="1"/>
      </svg>`;
    celebration.appendChild(balloon);
    balloon.addEventListener('animationend', () => balloon.remove());
  }

  function launchCelebration(){
    if(reducedMotion) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const burstDelays = [0, 280, 620, 1000, 1450];
    burstDelays.forEach(delay => {
      setTimeout(() => {
        launchFirework(w * (0.25 + Math.random() * 0.5), h * (0.18 + Math.random() * 0.28));
      }, delay);
    });

    for(let i = 0; i < 8; i++){
      setTimeout(spawnBalloon, i * 220);
    }
  }

  // ---- Envelope open interaction: the letter morphs into the invitation ----
  const scene = document.getElementById('scene');
  const sealBtn = document.getElementById('sealBtn');
  const envelope = document.getElementById('envelope');
  const envelopeBody = envelope.querySelector('.envelope-body');
  const prompt = document.getElementById('prompt');
  const invitation = document.getElementById('invitation');
  const panel = document.getElementById('panel');
  const panelContent = document.getElementById('panelContent');
  const replayBtn = document.getElementById('replayBtn');

  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const UNSEAL_MS = 650;   // time for seal/twine/flap to finish opening
  const MORPH_MS = 800;    // time for the envelope box to become the invitation panel

  sealBtn.addEventListener('click', function(){
    if(sealBtn.disabled) return;
    sealBtn.disabled = true;

    // Phase 1: unseal the envelope (seal cracks, twine falls away, flap opens)
    scene.classList.add('is-opening');

    setTimeout(() => {
      // Phase 2: the envelope box itself morphs into the invitation panel
      const startRect = envelopeBody.getBoundingClientRect();

      invitation.style.display = 'block';
      const endRect = panel.getBoundingClientRect();

      envelope.style.visibility = 'hidden';
      prompt.style.visibility = 'hidden';

      if(reducedMotion){
        panelContent.classList.add('is-visible');
        return;
      }
      const scaleX = startRect.width / endRect.width;
      const scaleY = startRect.height / endRect.height;
      const translateX = startRect.left - endRect.left;
      const translateY = startRect.top - endRect.top;

      panel.style.transformOrigin = '0 0';
      panel.style.transition = 'none';
      panel.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scaleX}, ${scaleY})`;

      // force a reflow so the starting transform actually paints before animating
      panel.offsetHeight;

      panel.style.transition = `transform ${MORPH_MS}ms cubic-bezier(.2,.7,.2,1)`;
      panel.style.transform = 'translate(0px, 0px) scale(1, 1)';

      setTimeout(() => {
        panelContent.classList.add('is-visible');
        launchCelebration();
      }, MORPH_MS * 0.65);

      setTimeout(() => {
        // hand control back to the CSS-defined hover-tilt transition
        panel.style.transition = '';
        panel.style.transform = '';
      }, MORPH_MS + 60);

    }, UNSEAL_MS);
  });

  replayBtn.addEventListener('click', function(){
    location.reload();
  });

  // ---- Subtle tilt on the marble panel (pointer devices only) ----

  if(finePointer && !reducedMotion){
    panel.addEventListener('mousemove', (e) => {
      const rect = panel.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      panel.style.transform = `rotateY(${px * 4}deg) rotateX(${py * -4}deg)`;
    });
    panel.addEventListener('mouseleave', () => {
      panel.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  // ---- Countdown ----
  const WEDDING_DATE = new Date("2026-08-28T20:00:00");

  function updateCountdown(){
    const now = new Date();
    let diff = WEDDING_DATE - now;

    const dd = document.getElementById('dd');
    const hh = document.getElementById('hh');
    const mm = document.getElementById('mm');
    const ss = document.getElementById('ss');

    if(diff <= 0){
      dd.textContent = hh.textContent = mm.textContent = ss.textContent = '00';
      return;
    }

    const day = Math.floor(diff / 86400000); diff -= day * 86400000;
    const hr  = Math.floor(diff / 3600000);  diff -= hr * 3600000;
    const min = Math.floor(diff / 60000);    diff -= min * 60000;
    const sec = Math.floor(diff / 1000);

    dd.textContent = String(day).padStart(2,'0');
    hh.textContent = String(hr).padStart(2,'0');
    mm.textContent = String(min).padStart(2,'0');
    ss.textContent = String(sec).padStart(2,'0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ---- Add to calendar (.ics) ----
  document.getElementById('calendarBtn').addEventListener('click', function(){
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      "SUMMARY:زفاف عبد الرحمن وشيماء | Abdelrahman & Shimaa's Wedding",
      "DTSTART:20260828T200000",
      "DTEND:20260828T230000",
      "LOCATION:Damanhor Plaza, Damanhur, Egypt",
      "DESCRIPTION:يتشرفان بدعوتكم لحضور حفل زفافهما.",
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "abdelrahman-shimaa-wedding.ics";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });
