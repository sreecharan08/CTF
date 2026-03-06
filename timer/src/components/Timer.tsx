import { useState, useEffect, useRef } from "react";
import ctfLogo from "../assets/siege-of-troy.png"; // 👈 change filename if needed

const TARGET = new Date("2026-03-07T10:30:00");

function getTimeLeft() {
  const diff = TARGET.getTime() - Date.now();
  if (diff <= 0) return { hours: 0, minutes: 0, seconds: 0, done: true };
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { hours, minutes, seconds, done: false };
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Press+Start+2P&family=Share+Tech+Mono&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  body {
    background: #050d10;
    min-height: 100vh;
    overflow-x: hidden;
  }

  .ctf-root {
    min-height: 100vh;
    background: radial-gradient(ellipse 80% 60% at 50% 30%, #071a1a 0%, #050d10 60%, #020809 100%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
    font-family: 'Share Tech Mono', monospace;
  }

  .ctf-root::before {
    content: '';
    position: fixed;
    inset: 0;
    background: repeating-linear-gradient(
      0deg,
      transparent,
      transparent 3px,
      rgba(0, 255, 100, 0.012) 3px,
      rgba(0, 255, 100, 0.012) 4px
    );
    pointer-events: none;
    z-index: 10;
  }

  .ctf-root::after {
    content: '';
    position: fixed;
    inset: 0;
    background: radial-gradient(ellipse 100% 100% at 50% 50%, transparent 50%, rgba(0,0,0,0.7) 100%);
    pointer-events: none;
    z-index: 9;
  }

  .status-dot {
    position: fixed;
    top: 22px;
    left: 22px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: #00ff64;
    box-shadow: 0 0 8px #00ff64, 0 0 20px #00ff6488;
    animation: dot-pulse 2s ease-in-out infinite;
    z-index: 20;
  }

  .status-dot.paused {
    background: #ffaa00;
    box-shadow: 0 0 8px #ffaa00, 0 0 20px #ffaa0088;
    animation: none;
  }

  @keyframes dot-pulse {
    0%, 100% { opacity: 1; box-shadow: 0 0 8px #00ff64, 0 0 20px #00ff6488; }
    50% { opacity: 0.5; box-shadow: 0 0 4px #00ff64, 0 0 8px #00ff6444; }
  }

  .theme-label {
    font-family: 'Press Start 2P', monospace;
    font-size: clamp(13px, 2vw, 20px);
    letter-spacing: 8px;
    color: #00ff64;
    text-shadow: 0 0 8px #00ff6499, 0 0 20px #00ff6433;
    margin-bottom: 20px;
    animation: fadeUp 0.8s ease both;
    text-transform: uppercase;
  }

  .logo-wrap {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 48px;
    animation: fadeUp 0.9s ease 0.1s both;
    position: relative;
  }

  .logo-wrap::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 420px;
    height: 120px;
    background: radial-gradient(ellipse, rgba(0,180,60,0.13) 0%, transparent 70%);
    pointer-events: none;
    z-index: -1;
  }

  .siege-logo {
    max-width: clamp(280px, 55vw, 680px);
    width: 100%;
    height: auto;
    filter: drop-shadow(0 0 12px rgba(0,255,100,0.25)) drop-shadow(0 0 40px rgba(0,255,100,0.1));
  }

  .ctf-subtitle {
    font-family: 'Press Start 2P', monospace;
    font-size: clamp(8px, 1.3vw, 13px);
    color: #00dd55;
    opacity: 0.85;
    letter-spacing: 4px;
    margin-top: 10px;
    text-align: center;
    font-style: italic;
  }

  .clock-wrap {
    display: flex;
    align-items: flex-start;
    gap: 0;
    animation: fadeUp 1s ease 0.3s both;
    margin-bottom: 24px;
  }

  .digit-block {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .digit-value {
    font-family: 'Orbitron', monospace;
    font-size: clamp(72px, 13vw, 148px);
    font-weight: 400;
    color: transparent;
    -webkit-text-stroke: 2.5px #00ff64;
    text-shadow: 0 0 18px #00ff6450, 0 0 40px #00ff6420;
    line-height: 1;
    letter-spacing: -2px;
    min-width: clamp(100px, 17vw, 200px);
    text-align: center;
    transition: text-shadow 0.1s;
  }

  .digit-value.tick {
    text-shadow: 0 0 28px #00ff6499, 0 0 55px #00ff6455, 0 0 80px #00ff6422;
  }

  .digit-label {
    font-family: 'Share Tech Mono', monospace;
    font-size: clamp(9px, 1.2vw, 13px);
    letter-spacing: 5px;
    color: rgba(0, 255, 100, 0.45);
    margin-top: 6px;
    text-transform: uppercase;
  }

  .colon {
    font-family: 'Orbitron', monospace;
    font-size: clamp(52px, 10vw, 118px);
    font-weight: 400;
    color: transparent;
    -webkit-text-stroke: 2.5px #00ff64;
    text-shadow: 0 0 14px #00ff6440;
    line-height: 1;
    padding: 0 2px;
    margin-bottom: 30px;
    flex-shrink: 0;
    transition: opacity 0.15s;
  }

  .colon.blink { opacity: 0.12; }

  .pause-btn {
    display: flex;
    align-items: center;
    gap: 10px;
    background: transparent;
    border: 1px solid #00ff6466;
    color: #00ff64;
    font-family: 'Share Tech Mono', monospace;
    font-size: 13px;
    letter-spacing: 4px;
    padding: 10px 28px;
    cursor: pointer;
    border-radius: 2px;
    margin-top: 4px;
    margin-bottom: 16px;
    transition: all 0.2s;
    animation: fadeUp 1s ease 0.4s both;
    text-transform: uppercase;
  }

  .pause-btn:hover {
    background: rgba(0,255,100,0.08);
    border-color: #00ff64;
    box-shadow: 0 0 16px #00ff6433;
  }

  .pause-btn.paused {
    border-color: #ffaa0066;
    color: #ffaa00;
  }

  .pause-btn.paused:hover {
    background: rgba(255,170,0,0.08);
    border-color: #ffaa00;
    box-shadow: 0 0 16px #ffaa0033;
  }

  .target-line {
    font-family: 'Share Tech Mono', monospace;
    font-size: 12px;
    letter-spacing: 4px;
    color: rgba(0, 255, 100, 0.35);
    margin-top: 6px;
    animation: fadeUp 1.1s ease 0.5s both;
  }

  .done-msg {
    font-family: 'Press Start 2P', monospace;
    font-size: clamp(20px, 4vw, 48px);
    color: #00ff64;
    text-shadow: 0 0 20px #00ff64, 0 0 60px #00ff6466;
    letter-spacing: 4px;
    text-align: center;
    animation: glitch-loop 0.5s steps(1) infinite;
  }

  @keyframes glitch-loop {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-3px); }
    75% { transform: translateX(3px); }
  }

  .divider {
    width: 100%;
    max-width: 900px;
    height: 1px;
    background: linear-gradient(90deg, transparent, #00ff6433, #00ff6466, #00ff6433, transparent);
    margin: 40px 0 0;
    animation: fadeUp 1.2s ease 0.6s both;
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(16px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .corner { position: fixed; width: 50px; height: 50px; opacity: 0.4; }
  .corner.tl { top: 14px; left: 44px; border-top: 1px solid #00ff64; border-left: 1px solid #00ff64; }
  .corner.tr { top: 14px; right: 14px; border-top: 1px solid #00ff64; border-right: 1px solid #00ff64; }
  .corner.bl { bottom: 14px; left: 14px; border-bottom: 1px solid #00ff64; border-left: 1px solid #00ff64; }
  .corner.br { bottom: 14px; right: 14px; border-bottom: 1px solid #00ff64; border-right: 1px solid #00ff64; }
`;

export default function CTFCountdown() {
  const [time, setTime] = useState(getTimeLeft);
  const [paused, setPaused] = useState(false);
  const [colonVisible, setColonVisible] = useState(true);
  const [ticking, setTicking] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (paused || time.done) return;
    intervalRef.current = setInterval(() => {
      setTime(getTimeLeft());
      setTicking(true);
      setTimeout(() => setTicking(false), 120);
    }, 1000);
    return () => clearInterval(intervalRef.current!);
  }, [paused, time.done]);

  useEffect(() => {
    if (paused || time.done) { setColonVisible(true); return; }
    const id = setInterval(() => setColonVisible(v => !v), 500);
    return () => clearInterval(id);
  }, [paused, time.done]);

  return (
    <>
      <style>{css}</style>
      <div className="ctf-root">
        <div className={`status-dot${paused ? " paused" : ""}`} />
        <div className="corner tl" />
        <div className="corner tr" />
        <div className="corner bl" />
        <div className="corner br" />

        <div className="theme-label">BREACH POINT</div>

        <div className="logo-wrap">
          <img src={ctfLogo} alt="CTF Logo" className="siege-logo" />
          <p className="ctf-subtitle">Trust Was The Vulnerability</p>
        </div>

        {time.done ? (
          <div className="done-msg">CTF IS LIVE!</div>
        ) : (
          <>
            <div className="clock-wrap">
              <div className="digit-block">
                <div className={`digit-value${ticking ? " tick" : ""}`}>{pad(time.hours)}</div>
                <div className="digit-label">Hrs</div>
              </div>

              <div className={`colon${colonVisible ? "" : " blink"}`}>:</div>

              <div className="digit-block">
                <div className={`digit-value${ticking ? " tick" : ""}`}>{pad(time.minutes)}</div>
                <div className="digit-label">Min</div>
              </div>

              <div className={`colon${colonVisible ? "" : " blink"}`}>:</div>

              <div className="digit-block">
                <div className={`digit-value${ticking ? " tick" : ""}`}>{pad(time.seconds)}</div>
                <div className="digit-label">Sec</div>
              </div>
            </div>

            <button
              className={`pause-btn${paused ? " paused" : ""}`}
              onClick={() => setPaused(p => !p)}
            >
              <span style={{ display: "flex", alignItems: "center" }}>
                {paused ? (
                  <svg viewBox="0 0 12 14" fill="currentColor" width="13" height="14">
                    <polygon points="0,0 12,7 0,14" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 14" fill="currentColor" width="13" height="14">
                    <rect x="0" y="0" width="4" height="14" />
                    <rect x="8" y="0" width="4" height="14" />
                  </svg>
                )}
              </span>
              {paused ? "RESUME" : "PAUSE"}
            </button>
          </>
        )}


        <div className="divider" />
      </div>
    </>
  );
}