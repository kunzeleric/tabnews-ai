'use client';

import { useState, useEffect, useRef } from 'react';

export default function Home() {
  const [countdown, setCountdown] = useState({
    days: '--',
    hours: '--',
    minutes: '--',
    seconds: '--',
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [refuseStyle, setRefuseStyle] = useState({});
  const [refuseText, setRefuseText] = useState('Não vou poder ir...');
  const [dodgeCount, setDodgeCount] = useState(0);

  const canvasRef = useRef(null);

  // Countdown timer
  useEffect(() => {
    const targetDate = new Date('2027-01-01T12:00:00-03:00').getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        setCountdown({ days: '00', hours: '00', minutes: '00', seconds: '00' });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setCountdown({
        days: String(days).padStart(2, '0'),
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0'),
      });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  // Web Audio celebration fanfare
  const playCelebrationJingle = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();

      const notes = [
        { freq: 261.63, dur: 0.15, time: 0 },
        { freq: 329.63, dur: 0.15, time: 0.16 },
        { freq: 392.00, dur: 0.18, time: 0.32 },
        { freq: 523.25, dur: 0.35, time: 0.52 },
        { freq: 392.00, dur: 0.15, time: 0.90 },
        { freq: 523.25, dur: 0.60, time: 1.08 }
      ];

      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.freq, ctx.currentTime + n.time);

        gain.gain.setValueAtTime(0, ctx.currentTime + n.time);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + n.time + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + n.time + n.dur);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + n.time);
        osc.stop(ctx.currentTime + n.time + n.dur + 0.05);
      });
    } catch (e) {
      console.log('Audio disabled', e);
    }
  };

  // Canvas confetti animation
  const triggerConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = [];
    const colors = ['#d5101a', '#f8c300', '#ffffff', '#109648', '#ffda44'];

    for (let i = 0; i < 160; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        r: Math.random() * 7 + 4,
        d: Math.random() * 100,
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.floor(Math.random() * 10) - 10,
        tiltAngleIncremental: Math.random() * 0.07 + 0.05,
        tiltAngle: 0,
        vx: (Math.random() - 0.5) * 22,
        vy: (Math.random() - 0.7) * 22,
        gravity: 0.38,
        isStar: Math.random() > 0.4,
      });
    }

    let frameCount = 0;
    let animId;

    const drawStar = (cx, cy, spikes, outerRadius, innerRadius, color) => {
      let rot = (Math.PI / 2) * 3;
      let x = cx;
      let y = cy;
      const step = Math.PI / spikes;

      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        x = cx + Math.cos(rot) * outerRadius;
        y = cy + Math.sin(rot) * outerRadius;
        ctx.lineTo(x, y);
        rot += step;

        x = cx + Math.cos(rot) * innerRadius;
        y = cy + Math.sin(rot) * innerRadius;
        ctx.lineTo(x, y);
        rot += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    };

    const update = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frameCount++;

      particles.forEach((p) => {
        p.tiltAngle += p.tiltAngleIncremental;
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;

        if (p.isStar) {
          drawStar(p.x, p.y, 5, p.r * 1.5, p.r * 0.7, p.color);
        } else {
          ctx.beginPath();
          ctx.lineWidth = p.r / 2;
          ctx.strokeStyle = p.color;
          ctx.moveTo(p.x + p.tilt + p.r / 4, p.y);
          ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 4);
          ctx.stroke();
        }
      });

      if (frameCount < 220) {
        animId = requestAnimationFrame(update);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        cancelAnimationFrame(animId);
      }
    };

    update();
  };

  const handleConfirmation = () => {
    setModalOpen(true);
    triggerConfetti();
    playCelebrationJingle();
  };

  const dodgeRefusal = () => {
    const nextCount = dodgeCount + 1;
    setDodgeCount(nextCount);

    if (nextCount <= 5) {
      const randomX = (Math.random() - 0.5) * 260;
      const randomY = (Math.random() - 0.5) * 120;
      setRefuseStyle({
        transform: `translate(${randomX}px, ${randomY}px)`,
      });

      const humorousTexts = [
        'Erro 13: Recusa inválida!',
        'Opção vetada pelo Comitê!',
        'Você vai sim, meu amor!',
        'Cláusula pétrea do casamento!',
        'Faz o L e vem comigo!',
      ];
      setRefuseText(humorousTexts[(nextCount - 1) % humorousTexts.length]);
    }
  };

  const refuseAttempt = () => {
    alert('⚠️ Decisão revogada por ampla maioria popular! Sua presença com o maridão no Cataia é 100% obrigatória e cheia de amor!');
    setRefuseStyle({ transform: 'none' });
    setRefuseText('⭐ Tá bom, eu vou! (Faz o L)');
  };

  return (
    <>
      <div className="bg-stars"></div>
      <div className="star-pattern"></div>
      <canvas id="confetti-canvas" ref={canvasRef}></canvas>

      <div className="main-wrapper">
        {/* Header Banner */}
        <header className="header-banner">
          <div className="tag-title">★ COMITÊ CENTRAL DO AMOR & DA ESPERANÇA ★</div>
          <div className="sub-tag">CONVOCAÇÃO EXTRAORDINÁRIA DEMOCRÁTICA</div>
        </header>

        {/* Main Invitation Card */}
        <main className="invitation-card">
          <div className="emblem-wrapper">
            <div className="pt-star-badge" title="Estrela do PT">
              <svg className="pt-star-svg" viewBox="0 0 24 24">
                <path d="M12 1.5l3.09 6.26 6.91 1-5 4.87 1.18 6.87L12 17.25l-6.18 3.25 1.18-6.87-5-4.87 6.91-1L12 1.5z" />
              </svg>
            </div>
            <div className="stamp-text">
              ESTRELA DA ESPERANÇA
              <span>EDIÇÃO ESPECIAL • 2027</span>
            </div>
          </div>

          <div className="recipient-salutation">
            <div className="callout-pill">⭐ Convocação Oficial do Meu Coração ⭐</div>
            <h1 className="recipient-name">Companheira Gabriele</h1>
            <p className="hero-manifesto">
              Por determinação unânime do nosso companheirismo e pelo direito irrevogável de comemorar a democracia com muito amor, você está solenemente convidada para assistir à <strong>Posse do Presidente Lula em 2027</strong>!
            </p>
          </div>

          {/* Event Title Highlight */}
          <section className="event-title-box">
            <h2>A GRANDE FESTA DA POSSE 2027</h2>
            <p>Transmissão Histórica • Celebração Popular • O Brasil do Amor</p>
          </section>

          {/* Details Grid */}
          <div className="details-grid">
            <div className="detail-item">
              <div className="detail-icon">📍</div>
              <div className="detail-content">
                <h4>Local Oficial</h4>
                <p>Bar Cataia</p>
                <span>Curitiba - Paraná</span>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon">🗓️</div>
              <div className="detail-content">
                <h4>Data Histórica</h4>
                <p>1º de Janeiro de 2027</p>
                <span>O primeiro dia de um novo tempo</span>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon">⏰</div>
              <div className="detail-content">
                <h4>Horário de Início</h4>
                <p>A partir das 12h00</p>
                <span>Até a última estrela brilhar</span>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon">👗</div>
              <div className="detail-content">
                <h4>Traje Recomendado</h4>
                <p>Vermelho Esperança</p>
                <span>Toalha do Lula ou broche de estrela</span>
              </div>
            </div>
          </div>

          {/* Cataia Curitiba Highlight */}
          <div className="cataia-special-box">
            <div className="cataia-badge-icon">🌿</div>
            <div className="cataia-special-text">
              <h4>Por que no Bar Cataia?</h4>
              <p>
                Em plena capital paranaense, onde a resistência sempre floresceu com dignidade, vamos brindar com a tradicional <strong>Cachaça de Cataia</strong> (o legítimo uísque caiçara), cerveja trincando de gelada, porções deliciosas e aquele clima acolhedor de pura celebração!
              </p>
            </div>
          </div>

          {/* Countdown */}
          <div className="countdown-section">
            <div className="countdown-title">⏳ Contagem Regressiva para a Posse 2027 ⏳</div>
            <div className="timer-units">
              <div className="timer-box">
                <div className="timer-val">{countdown.days}</div>
                <div className="timer-label">Dias</div>
              </div>
              <div className="timer-box">
                <div className="timer-val">{countdown.hours}</div>
                <div className="timer-label">Horas</div>
              </div>
              <div className="timer-box">
                <div className="timer-val">{countdown.minutes}</div>
                <div className="timer-label">Minutos</div>
              </div>
              <div className="timer-box">
                <div className="timer-val">{countdown.seconds}</div>
                <div className="timer-label">Segundos</div>
              </div>
            </div>
          </div>

          {/* Actions RSVP */}
          <div className="actions-container">
            <button className="btn-affirm" onClick={handleConfirmation}>
              <span>⭐</span> FAZER O L E CONFIRMAR PRESENÇA! <span>⭐</span>
            </button>

            <button
              className="btn-refuse"
              style={refuseStyle}
              onMouseEnter={dodgeRefusal}
              onClick={refuseText.includes('Tá bom') ? handleConfirmation : refuseAttempt}
            >
              {refuseText}
            </button>
          </div>
        </main>

        {/* Credential / Passe Oficial */}
        <section className="credential-section">
          <div className="credential-header">
            <div className="cred-title">★ CREDENCIAL VIP DE POSSE • CATAIA 2027 ★</div>
            <div className="cred-id">LULA-2027-CWB</div>
          </div>
          <div className="credential-body">
            <div className="cred-avatar">❤️</div>
            <div className="cred-info">
              <h3>Companheira Gabriele</h3>
              <p>Cargo: <strong>Primeira-Dama do Meu Coração & Dona do Nosso Destino</strong></p>
              <div className="cred-badges">
                <span className="badge-pill badge-pt">⭐ Membro de Honra</span>
                <span className="badge-pill badge-vip">Mesa VIP Bar Cataia</span>
                <span className="badge-pill badge-cwb">Curitiba - PR</span>
              </div>
            </div>
          </div>
        </section>

        {/* Sound & Print Bar */}
        <div className="audio-control-bar">
          <button className="jingle-btn" onClick={playCelebrationJingle}>
            🎵 Tocar Fanfarra da Esperança
          </button>
          <button className="jingle-btn" onClick={() => window.print()} style={{ marginLeft: '10px' }}>
            🖨️ Guardar / Imprimir Convite
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <div className={`modal-overlay ${modalOpen ? 'active' : ''}`}>
        <div className="modal-content">
          <div className="modal-icon">🚩❤️⭐</div>
          <h3 className="modal-title">PRESENÇA CONFIRMADA!</h3>
          <p className="modal-text">
            <strong>Companheira Gabriele</strong>, seu nome foi inscrito com honras no Livro Oficial dos Companheiros Apaixonados!
            <br /><br />
            Prepara o coração e o copo de cataia: a festa da posse de 2027 em Curitiba será inesquecível ao seu lado!
          </p>
          <button className="modal-btn-close" onClick={() => setModalOpen(false)}>
            FAZ O L COM ORGULHO! ✌️
          </button>
        </div>
      </div>
    </>
  );
}
