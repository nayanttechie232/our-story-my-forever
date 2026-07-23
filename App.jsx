import React, { useCallback, useEffect, useRef, useState } from 'react';

const CONFIG = {
  yourName: 'S',
  theirName: 'A',
  birthday: '2026-07-24T00:00:00+05:30',
  city: 'Your City, India',
  surpriseVideo: '', // Paste a video URL here when your surprise video is ready.
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const photos = [
  'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1100&q=85',
  'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1529634806980-85c3dd6d34ac?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1494774157365-9e04c6720e47?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=85',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=85',
];

const memories = [
  { title: 'First Chat', icon: '❤️', date: 'The beginning', text: 'One little hello, and suddenly my ordinary days began to feel a little more like magic.', image: photos[0] },
  { title: 'First Call', icon: '☎️', date: 'The butterflies', text: 'I still remember wanting the call to last five more minutes. Then five more after that.', image: photos[1] },
  { title: 'First Photo', icon: '📸', date: 'A forever frame', text: 'A picture from a day I wish I could keep replaying — mostly because you were in it.', image: photos[2] },
  { title: 'First Date', icon: '🌸', date: 'Our little world', text: 'The place became special because of you. Every place since has been measured against that smile.', image: photos[3] },
  { title: 'Today', icon: '💖', date: 'My favourite chapter', text: 'You are still my favourite notification, conversation, adventure, and person.', image: photos[4] },
];

const reasons = [
  'Your eyes', 'Your smile', 'The way you care', 'The way you say my name', 'Your laugh', 'Your kind heart', 'Your late-night stories', 'Your little quirks', 'Your courage', 'Your warmth',
  'How you listen', 'Your honesty', 'Your hugs', 'Your playlists', 'Your ambition', 'Your sleepy voice', 'The way you light up rooms', 'Your patience', 'Your silly jokes', 'Your soft side',
  'How you make home feel close', 'Your beautiful mind', 'Your confidence', 'Your tenderness', 'The way you remember little things', 'Your strength', 'Your big dreams', 'Your calm', 'Your excitement', 'Your loyalty',
  'The way you dance', 'Your adorable anger', 'Your curiosity', 'Your generosity', 'Your style', 'The way you believe in me', 'Your imagination', 'Your voice notes', 'Your reassuring words', 'Your hugs from afar',
  'Your thoughtful surprises', 'The way you love', 'Your resilience', 'Your bright energy', 'The way you make me laugh', 'Your independence', 'Your honesty with feelings', 'Every version of you', 'The life we are creating', 'Simply being you',
];

const starMessages = [
  'Thank you for entering my life.',
  'I still remember our first call.',
  "You're my safe place.",
  'Every wish I make has you in it.',
  'You are my favourite kind of magic.',
  'I would choose you in every lifetime.',
  'The stars look prettier with you here.',
];

const compliments = [
  'You look adorable today ❤️', "I'm lucky you are mine.", 'I hope you are smiling.', 'I love hearing your laugh.', 'You make every day brighter.', 'You are my favourite hello.', 'You are more lovely than you know.', 'The world is softer with you in it.', 'Your heart is my favourite place.', 'You make ordinary things feel extraordinary.',
];

function pad(number) { return String(Math.max(0, number)).padStart(2, '0'); }

function getTimeLeft() {
  const distance = new Date(CONFIG.birthday).getTime() - Date.now();
  if (distance <= 0) return null;
  return {
    days: Math.floor(distance / 86400000),
    hours: Math.floor((distance / 3600000) % 24),
    minutes: Math.floor((distance / 60000) % 60),
  };
}

function useAmbientMusic() {
  const sound = useRef({ ctx: null, nodes: [], timer: null });
  const [playing, setPlaying] = useState(false);
  const toggle = useCallback(() => {
    if (playing) {
      sound.current.nodes.forEach((node) => { try { node.stop(); } catch { /* already stopped */ } });
      clearInterval(sound.current.timer);
      sound.current.nodes = [];
      setPlaying(false);
      return;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const ctx = new Audio();
    const master = ctx.createGain();
    master.gain.value = 0.035;
    master.connect(ctx.destination);
    const notes = [220, 277.18, 329.63];
    const nodes = notes.map((frequency, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = index === 0 ? 'sine' : 'triangle';
      osc.frequency.value = frequency;
      gain.gain.value = index === 0 ? 0.7 : 0.25;
      osc.connect(gain); gain.connect(master); osc.start();
      return osc;
    });
    sound.current = { ctx, nodes, timer: setInterval(() => {
      nodes.forEach((node, index) => node.frequency.setTargetAtTime(notes[index] * (Math.random() > .5 ? 1 : 0.5), ctx.currentTime, 2));
    }, 5200) };
    setPlaying(true);
  }, [playing]);
  useEffect(() => () => {
    sound.current.nodes.forEach((node) => { try { node.stop(); } catch { /* no-op */ } });
    clearInterval(sound.current.timer);
  }, []);
  return [playing, toggle];
}

function SectionTitle({ eyebrow, title, copy }) {
  return <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{copy && <p className="section-copy">{copy}</p>}</div>;
}

function App() {
  const [loading, setLoading] = useState(true);
  const [scene, setScene] = useState('night');
  const [typed, setTyped] = useState('');
  const [timeLeft, setTimeLeft] = useState(getTimeLeft());
  const [letterOpen, setLetterOpen] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [reason, setReason] = useState(null);
  const [starMessage, setStarMessage] = useState(null);
  const [giftOpen, setGiftOpen] = useState(false);
  const [wishOpen, setWishOpen] = useState(false);
  const [wish, setWish] = useState('');
  const [wishStatus, setWishStatus] = useState('');
  const [finale, setFinale] = useState(false);
  const [teddyText, setTeddyText] = useState('');
  const [effects, setEffects] = useState([]);
  const [trails, setTrails] = useState([]);
  const [musicOn, toggleMusic] = useAmbientMusic();
  const target = 'Every moment with you has been my favorite chapter.';

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (typed.length >= target.length) return undefined;
    const timer = setTimeout(() => setTyped(target.slice(0, typed.length + 1)), 42);
    return () => clearTimeout(timer);
  }, [typed]);
  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let last = 0;
    const move = (event) => {
      const now = Date.now();
      if (now - last < 38) return;
      const amount = now - last > 160 ? 4 : 1;
      last = now;
      const fresh = Array.from({ length: amount }, (_, index) => ({
        id: `${now}-${index}`, x: event.clientX + (Math.random() * 16 - 8), y: event.clientY + (Math.random() * 16 - 8), color: ['#ff4d8d', '#b784f7', '#ffd166', '#ff7a9e'][Math.floor(Math.random() * 4)],
      }));
      setTrails((current) => [...current.slice(-45), ...fresh]);
      fresh.forEach((heart) => setTimeout(() => setTrails((current) => current.filter((item) => item.id !== heart.id)), 1150));
    };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, []);

  const burst = useCallback((kind, count = 70) => {
    const icon = { rose: '🌹', heart: '❤', letter: '💌', star: '✦' }[kind];
    const fresh = Array.from({ length: count }, (_, index) => ({ id: `${kind}-${Date.now()}-${index}`, icon, left: Math.random() * 100, delay: Math.random() * .75, drift: Math.random() * 200 - 100 }));
    setEffects(fresh);
    setTimeout(() => setEffects([]), 5000);
  }, []);
  useEffect(() => {
    const keys = (event) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      const key = event.key.toLowerCase();
      if (key === ' ') { event.preventDefault(); burst('rose', 120); }
      if (key === 'r') burst('heart');
      if (key === 'l') burst('letter', 45);
      if (key === 's') burst('star', 90);
    };
    window.addEventListener('keydown', keys);
    return () => window.removeEventListener('keydown', keys);
  }, [burst]);
  const cycleScene = () => setScene((value) => value === 'night' ? 'morning' : value === 'morning' ? 'sunset' : 'night');
  const openLetter = () => { setLetterOpen(true); if (!musicOn) toggleMusic(); };
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  const saveWish = async (event) => {
    event.preventDefault();
    const clean = wish.trim();
    if (!clean) return;
    try {
      const response = await fetch(`${API_URL}/api/wishes`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ wish: clean }) });
      if (!response.ok) throw new Error('No database');
      setWishStatus('Your wish is now floating safely in our sky. ✨');
    } catch {
      const old = JSON.parse(localStorage.getItem('birthday-wishes') || '[]');
      localStorage.setItem('birthday-wishes', JSON.stringify([...old, { wish: clean, createdAt: new Date().toISOString() }]));
      setWishStatus('Your wish has been tucked into this browser’s little sky. ✨');
    }
    setWish('');
  };

  return <main className={`app scene-${scene}`}>
    {loading && <div className="loader"><div className="loader-monogram">{CONFIG.yourName}<span>♥</span>{CONFIG.theirName}</div><p>making something magical…</p></div>}
    <div className="cursor-trail" aria-hidden="true">{trails.map((heart) => <i key={heart.id} style={{ left: heart.x, top: heart.y, color: heart.color }}>♥</i>)}</div>
    <div className="effect-layer" aria-hidden="true">{effects.map((effect) => <span key={effect.id} className="falling-effect" style={{ left: `${effect.left}%`, animationDelay: `${effect.delay}s`, '--drift': `${effect.drift}px` }}>{effect.icon}</span>)}</div>
    <nav className="top-nav"><a href="#home" className="brand">our story<span>♥</span></a><button onClick={() => scrollTo('forever')}>skip to forever ↓</button></nav>

    <section id="home" className="hero section-shell">
      <div className="celestial" aria-label="Change the time of day"><button onClick={cycleScene} className="moon" title="Click the moon">{scene === 'morning' ? '☀' : scene === 'sunset' ? '◒' : '☾'}</button><span className="scene-hint">tap the sky</span></div>
      <div className="hero-petals" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ left: `${(i * 13) % 100}%`, animationDelay: `${i * -.43}s`, animationDuration: `${7 + (i % 5)}s` }}>✦</i>)}</div>
      <div className="hero-copy">
        <p className="eyebrow">A birthday experience for my favourite person</p>
        <h1>Our Story,<br /><em>My Forever.</em></h1>
        <p className="typewriter">{typed}<span>|</span></p>
        <button className="heart-cta" onClick={() => scrollTo('letter')}><span>♥</span> Open my heart</button>
      </div>
      <div className="hero-photo-wrap"><div className="hero-photo"><img src={photos[0]} alt="A placeholder for your favourite photo together" /></div><span className="photo-note">us, always</span></div>
      <div className="countdown glass-card">
        {timeLeft ? <><p><span>🎂</span> Birthday countdown</p><div className="time-grid"><b>{pad(timeLeft.days)}<small>days</small></b><b>{pad(timeLeft.hours)}<small>hours</small></b><b>{pad(timeLeft.minutes)}<small>minutes</small></b></div></> : <div className="birthday-live">🎉<strong>Happy Birthday<br />My Love</strong>🎉</div>}
      </div>
      <button className="teddy" onClick={() => setTeddyText(compliments[Math.floor(Math.random() * compliments.length)])} title="A tiny friend is hiding here">🧸</button>
      {teddyText && <div className="teddy-speech">{teddyText}<button onClick={() => setTeddyText('')}>×</button></div>}
      <button className="scroll-cue" onClick={() => scrollTo('letter')}>scroll to unwrap <span>↓</span></button>
    </section>

    <section id="letter" className="letter-section section-shell">
      <SectionTitle eyebrow="a note sealed with love" title="For your eyes only" copy="Click the envelope. I put a little piece of my heart inside." />
      <button className={`envelope ${letterOpen ? 'is-open' : ''}`} onClick={openLetter} aria-label="Open love letter"><span className="envelope-flap"></span><span className="wax-seal">♥</span><article className="love-letter"><span>My dearest,</span><p>Every day with you is a page I never want to stop reading. Thank you for making the small moments golden, the hard days softer, and my heart so wonderfully full.</p><p>I hope this year brings you every gentle thing you dream about — and I hope I get to cheer for every single one.</p><strong>Forever yours, {CONFIG.yourName} ♥</strong></article></button>
      <p className="keyboard-note">Psst… press <kbd>Space</kbd> for roses, <kbd>R</kbd> for hearts, <kbd>L</kbd> for letters, and <kbd>S</kbd> for stars.</p>
    </section>

    <Timeline onSelect={setSelectedMemory} />
    <PolaroidGallery onBurst={() => burst('heart', 18)} />
    <Reasons onSelect={setReason} onBurst={() => burst('heart', 15)} />
    <StarSky onStar={setStarMessage} onWish={() => setWishOpen(true)} />
    <GiftBox open={giftOpen} setOpen={setGiftOpen} />
    <MiniGames />
    <Globe />
    <section id="forever" className="final-section section-shell"><p className="eyebrow">the end is only the beginning</p><h2>One more chapter,<br /><em>then forever.</em></h2><button className="final-cta" onClick={() => { setFinale(true); if (!musicOn) toggleMusic(); }}>One Last Surprise <span>✦</span></button></section>

    <footer><span>made with every bit of my heart</span><button onClick={toggleMusic} className="music-player">{musicOn ? '❚❚' : '▶'} <small>{musicOn ? 'playing our little song' : 'play our little song'}</small><i className={musicOn ? 'equalizer on' : 'equalizer'}></i></button></footer>

    {selectedMemory && <Modal onClose={() => setSelectedMemory(null)} className="memory-modal"><img src={selectedMemory.image} alt="Memory placeholder" /><div><p className="eyebrow">{selectedMemory.date}</p><h3>{selectedMemory.icon} {selectedMemory.title}</h3><p>{selectedMemory.text}</p></div></Modal>}
    {reason && <Modal onClose={() => setReason(null)} className="reason-modal"><span>♥</span><p className="eyebrow">one of a million reasons</p><h3>I love…</h3><strong>{reason}</strong></Modal>}
    {starMessage && <Modal onClose={() => setStarMessage(null)} className="star-modal"><span>✦</span><p>{starMessage}</p></Modal>}
    {wishOpen && <Modal onClose={() => setWishOpen(false)} className="wish-modal"><span className="wish-star">☄</span><p className="eyebrow">a little secret for the sky</p><h3>Make a wish.</h3><form onSubmit={saveWish}><input value={wish} maxLength="300" onChange={(e) => setWish(e.target.value)} placeholder="Close your eyes and type it here…" autoFocus /><button type="submit">Send it to the stars</button></form>{wishStatus && <p className="wish-status">{wishStatus}</p>}</Modal>}
    {finale && <Finale onClose={() => setFinale(false)} />}
  </main>;
}

function Timeline({ onSelect }) {
  return <section id="timeline" className="timeline-section section-shell"><SectionTitle eyebrow="the moments that made us" title="Memory timeline" copy="Each little moment led me closer to home." /><div className="timeline"><div className="timeline-line"></div>{memories.map((memory, index) => <button onClick={() => onSelect(memory)} className="memory-card glass-card" key={memory.title}><span className="memory-number">0{index + 1}</span><span className="memory-icon">{memory.icon}</span><h3>{memory.title}</h3><p>{memory.date}</p><i>open memory ↗</i></button>)}</div></section>;
}

function PolaroidGallery({ onBurst }) {
  const [items, setItems] = useState(photos.slice(0, 5).map((src, index) => ({ src, left: 7 + index * 17, top: [12, 39, 10, 41, 18][index], rotate: [-8, 5, -3, 8, -5][index], z: index + 1, caption: ['my happy place', 'a little adventure', 'one of my favourites', 'you, glowing', 'keep this forever'][index] })));
  const [drag, setDrag] = useState(null);
  useEffect(() => {
    const move = (event) => { if (!drag) return; setItems((all) => all.map((item, index) => index === drag.index ? { ...item, left: Math.max(0, Math.min(78, event.clientX / window.innerWidth * 100 - drag.offsetX)), top: Math.max(2, Math.min(64, event.clientY / 550 * 100 - drag.offsetY)) } : item)); };
    const up = () => setDrag(null);
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  }, [drag]);
  return <section id="gallery" className="gallery-section section-shell"><SectionTitle eyebrow="the album in my heart" title="A few favourite frames" copy="Move the polaroids around. Every one is a place I would visit again with you." /><div className="polaroid-table">{items.map((item, index) => <button key={item.caption} className="polaroid" style={{ left: `${item.left}%`, top: `${item.top}%`, transform: `rotate(${item.rotate}deg)`, zIndex: item.z }} onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); setDrag({ index, offsetX: 7, offsetY: 7 }); setItems((all) => all.map((x, i) => i === index ? { ...x, z: 10 } : x)); }} onClick={onBurst}><img src={item.src} alt="Memory placeholder" /><span>{item.caption}</span></button>)}</div></section>;
}

function Reasons({ onSelect, onBurst }) {
  return <section id="reasons" className="reasons-section section-shell"><SectionTitle eyebrow="fifty is nowhere near enough" title="Reasons I love you" copy="One tiny reminder for every day we are apart." /><div className="reason-grid">{reasons.map((item, index) => <button className="reason-card glass-card" key={item} onClick={() => { onSelect(item); onBurst(); }}><span>♥</span><b>{pad(index + 1)}</b><p>{item}</p></button>)}</div></section>;
}

function StarSky({ onStar, onWish }) {
  return <section id="stars" className="stars-section section-shell"><SectionTitle eyebrow="the universe knows" title="A sky full of secrets" copy="Find a star, make a wish, and let the night say the things I’m always thinking." /><button className="shooting-star" onClick={onWish}>☄ <span>make a wish</span></button><div className="star-field">{Array.from({ length: 42 }, (_, index) => <button key={index} onClick={() => onStar(starMessages[index % starMessages.length])} className={`star star-${index % 4}`} style={{ left: `${(index * 37) % 96 + 2}%`, top: `${(index * 61) % 78 + 10}%`, animationDelay: `${index * -.19}s` }}>✦</button>)}</div></section>;
}

function GiftBox({ open, setOpen }) {
  return <section id="gift" className="gift-section section-shell"><SectionTitle eyebrow="there is still something waiting" title="A little box of love" copy="Go on. Pull the ribbon." /><button className={`gift-box ${open ? 'opened' : ''}`} onClick={() => setOpen(true)} aria-label="Open your birthday gift"><span className="gift-lid"></span><i></i><b></b><strong>♥</strong></button>{open && <div className="gift-reveal"><p>I have one more surprise…</p>{CONFIG.surpriseVideo ? <video controls autoPlay src={CONFIG.surpriseVideo}>Your browser can’t play this video.</video> : <div className="video-placeholder"><span>▶</span><b>Your surprise video belongs here</b><small>Add its URL in the site’s CONFIG first.</small></div>}</div>}</section>;
}

function MiniGames() {
  const [hearts, setHearts] = useState([]); const [score, setScore] = useState(0); const [running, setRunning] = useState(false); const [puzzle, setPuzzle] = useState([3, 0, 8, 1, 6, 4, 7, 2, 5]); const [picked, setPicked] = useState(null); const [pixel, setPixel] = useState(false); const [player, setPlayer] = useState({ x: 0, y: 2 }); const [target, setTarget] = useState({ x: 4, y: 0 }); const [pixelScore, setPixelScore] = useState(0);
  useEffect(() => { if (!running) return undefined; const timer = setInterval(() => setHearts((all) => [...all.slice(-14), { id: Date.now(), left: 8 + Math.random() * 80, duration: 2.8 + Math.random() * 2 }]), 500); return () => clearInterval(timer); }, [running]);
  useEffect(() => { if (!pixel) return undefined; const key = (event) => { const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]; if (!delta) return; event.preventDefault(); setPlayer((p) => ({ x: Math.max(0, Math.min(4, p.x + delta[0])), y: Math.max(0, Math.min(4, p.y + delta[1])) })); }; window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key); }, [pixel]);
  useEffect(() => { if (pixel && player.x === target.x && player.y === target.y) { setPixelScore((s) => s + 1); setTarget({ x: Math.floor(Math.random() * 5), y: Math.floor(Math.random() * 5) }); } }, [player, pixel, target]);
  const clickPuzzle = (index) => { if (picked === null) return setPicked(index); const copy = [...puzzle]; [copy[picked], copy[index]] = [copy[index], copy[picked]]; setPuzzle(copy); setPicked(null); };
  const solved = puzzle.every((piece, index) => piece === index);
  return <section id="games" className="games-section section-shell"><SectionTitle eyebrow="a little play, a lot of love" title="Mini games for us" copy="Because every story deserves some silly moments too." /><div className="game-grid"><article className="game-panel glass-card"><div><p className="eyebrow">game 01</p><h3>Catch my heart</h3><p>Catch 10 hearts to unlock a note.</p><button onClick={() => { setRunning(true); setScore(0); setHearts([]); }}>{running ? 'catch them!' : 'start game'}</button></div><div className="catch-zone">{hearts.map((heart) => <button key={heart.id} onClick={() => { setHearts((all) => all.filter((item) => item.id !== heart.id)); setScore((s) => s + 1); }} className="falling-heart" style={{ left: `${heart.left}%`, animationDuration: `${heart.duration}s` }}>♥</button>)}<b>{score} / 10</b>{score >= 10 && <strong>Unlocked: I choose you, again and again. ♥</strong>}</div></article><article className="game-panel glass-card puzzle-panel"><div><p className="eyebrow">game 02</p><h3>Put us together</h3><p>Tap two pieces to swap them.</p>{solved ? <strong className="solved">I love you ❤️</strong> : <small>{picked === null ? 'Choose a piece' : 'Choose where to move it'}</small>}</div><div className="puzzle-board">{puzzle.map((piece, index) => <button key={`${piece}-${index}`} className={picked === index ? 'picked' : ''} onClick={() => clickPuzzle(index)} style={{ backgroundImage: `url(${photos[0]})`, backgroundPosition: `${(piece % 3) * 50}% ${Math.floor(piece / 3) * 50}%` }}></button>)}</div></article></div><button className="pixel-trigger" onClick={() => setPixel((value) => !value)}>▣ hidden pixel game {pixel ? '— close' : '— play'}</button>{pixel && <div className="pixel-game"><p>Use arrow keys. Collect {pixelScore < 8 ? 8 - pixelScore : 0} more hearts.</p><div className="pixel-board">{Array.from({ length: 25 }, (_, index) => { const x = index % 5; const y = Math.floor(index / 5); return <span key={index}>{player.x === x && player.y === y ? '🧸' : target.x === x && target.y === y ? '♥' : (x + y) % 7 === 0 ? '💔' : ''}</span>; })}</div>{pixelScore >= 8 && <strong>You collected every piece of my heart. ❤️</strong>}</div>}</section>;
}

function Globe() {
  const [rotation, setRotation] = useState(0); const [drag, setDrag] = useState(null); const [home, setHome] = useState(false);
  useEffect(() => { const move = (event) => { if (drag === null) return; setRotation(drag.value + (event.clientX - drag.start) / 3); }; const up = () => setDrag(null); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); }; }, [drag]);
  return <section id="globe" className="globe-section section-shell"><SectionTitle eyebrow="one heart, one world" title="Home is wherever you are" copy="Spin the world, then find the little heart waiting in India." /><div className="globe-layout"><div className="globe-wrap" onPointerDown={(event) => setDrag({ start: event.clientX, value: rotation })}><div className="earth" style={{ '--rotate': `${rotation}deg` }}><span className="land land-one"></span><span className="land land-two"></span><span className="land land-three"></span><button className="india-pin" onClick={(event) => { event.stopPropagation(); setHome(true); }}>♥<small>India</small></button></div></div><div className="globe-copy glass-card">{home ? <><span>♥</span><h3>{CONFIG.city}</h3><p>Home is wherever you are.</p></> : <><span>◌</span><h3>Find our little corner</h3><p>Drag the earth, then tap India.</p></>}</div></div></section>;
}

function Modal({ children, onClose, className = '' }) { return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}><div className={`modal ${className}`} role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}><button className="modal-close" onClick={onClose}>×</button>{children}</div></div>; }

function Finale({ onClose }) { return <div className="finale" onClick={onClose}><div className="firework one">✦</div><div className="firework two">✦</div><div className="firework three">✦</div><div className="firework four">✦</div><div className="finale-copy"><p>for you, today and always</p><h2>Happy Birthday,<br /><em>My Love.</em></h2><span>♥</span><small>tap anywhere to keep this moment close</small></div></div>; }

export default App;
