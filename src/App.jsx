import { useState, useEffect, useRef, useCallback } from 'react'

const GOALS = [
  { id: 'apna',        label: 'Apna College',    detail: 'Watch & code along',       icon: '📚', tag: 'Learn',    color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  { id: 'project',     label: 'Project Work',    detail: 'Build something real',     icon: '💻', tag: 'Build',    color: '#2563eb', bg: '#eff6ff', border: '#bfdbfe' },
  { id: 'jlpt',        label: 'JLPT N5',         detail: '10 vocab + grammar drills',icon: '🗾', tag: 'Language', color: '#9333ea', bg: '#faf5ff', border: '#e9d5ff' },
  { id: 'workout',     label: 'Workout',          detail: 'Lift heavy, stay strong',  icon: '🏋️', tag: 'Afternoon',color: '#059669', bg: '#ecfdf5', border: '#a7f3d0', time: 'afternoon' },
  { id: 'basketball',  label: 'Basketball',       detail: 'Court time — no excuses',  icon: '🏀', tag: 'Morning',  color: '#ea580c', bg: '#fff7ed', border: '#fed7aa', time: 'morning' },
]

const LEVELS = [
  { min: 0,    label: 'Rookie',      emoji: '🌱', color: '#64748b' },
  { min: 50,   label: 'Grinder',     emoji: '⚡', color: '#2563eb' },
  { min: 150,  label: 'Focused',     emoji: '🎯', color: '#059669' },
  { min: 300,  label: 'Disciplined', emoji: '🦾', color: '#d97706' },
  { min: 600,  label: 'Elite',       emoji: '👑', color: '#9333ea' },
  { min: 1000, label: 'Unstoppable', emoji: '🔥', color: '#ea580c' },
]

function pad(n) { return String(n).padStart(2, '0') }
function todayKey() { return new Date().toISOString().split('T')[0] }
function dayOffset(d) {
  const t = new Date(); t.setDate(t.getDate() - d);
  return t.toISOString().split('T')[0]
}
function getLevel(xp) {
  let lv = LEVELS[0]
  for (const l of LEVELS) if (xp >= l.min) lv = l
  return lv
}
function isActive(time, h) {
  if (!time) return false
  if (time === 'morning' && h >= 5 && h < 12) return true
  if (time === 'afternoon' && h >= 12 && h < 18) return true
  return false
}
function getGreeting(h) {
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}

function Confetti({ active }) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const colors = ['#d97706','#2563eb','#9333ea','#059669','#ea580c','#ec4899','#0891b2']
    let particles = Array.from({ length: 100 }, () => ({
      x: Math.random() * canvas.width, y: -10 - Math.random() * 80,
      r: 4 + Math.random() * 5, d: 1.5 + Math.random() * 2.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      tiltAngle: 0, tiltSpeed: 0.06 + Math.random() * 0.1, opacity: 1,
    }))
    let frame = 0
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      frame++
      particles.forEach(p => {
        p.tiltAngle += p.tiltSpeed
        p.y += p.d
        if (frame > 100) p.opacity -= 0.01
        ctx.save()
        ctx.globalAlpha = Math.max(0, p.opacity)
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.ellipse(p.x + Math.sin(p.tiltAngle) * 10, p.y, p.r, p.r * 0.45, p.tiltAngle, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })
      particles = particles.filter(p => p.opacity > 0 && p.y < canvas.height + 20)
      if (particles.length > 0) rafRef.current = requestAnimationFrame(draw)
    }
    rafRef.current = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(rafRef.current)
  }, [active])

  if (!active) return null
  return <canvas ref={canvasRef} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 999 }} />
}

function Ring({ pct, size = 100, stroke = 7, color = '#ea580c', bg = '#f1f5f9', children }) {
  const r = (size - stroke) / 2
  const circ = 2 * Math.PI * r
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={bg} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${circ * (pct / 100)} ${circ}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.6s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 4px ${color}60)` }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </div>
    </div>
  )
}

function WeekRow() {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end' }}>
      {Array.from({ length: 7 }, (_, i) => 6 - i).reverse().map(offset => {
        const key = dayOffset(offset)
        const data = localStorage.getItem(`goals-${key}`)
        let pct = 0
        if (data) { const p = JSON.parse(data); pct = Object.values(p).filter(Boolean).length / GOALS.length }
        const isToday = offset === 0
        const label = new Date(`${key}T12:00:00`).toLocaleDateString('en-US', { weekday: 'narrow' })
        const barH = 4 + pct * 28
        return (
          <div key={key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
            <div style={{
              width: isToday ? 10 : 8,
              height: barH,
              borderRadius: 99,
              background: pct === 1 ? '#059669' : pct > 0.5 ? '#d97706' : pct > 0 ? '#2563eb' : '#e2e8f0',
              boxShadow: pct === 1 ? '0 2px 8px #05966940' : 'none',
              transition: 'all 0.4s ease',
              outline: isToday ? '2px solid #94a3b8' : 'none',
              outlineOffset: 2,
            }} />
            <span style={{ fontSize: 9, color: isToday ? '#475569' : '#94a3b8', fontFamily: 'monospace', fontWeight: isToday ? 'bold' : 'normal' }}>{label}</span>
          </div>
        )
      })}
    </div>
  )
}

function playCheck() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.connect(g)
    g.connect(ctx.destination)
    o.type = 'sine'
    o.frequency.setValueAtTime(520, ctx.currentTime)
    o.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.08)
    g.gain.setValueAtTime(0.12, ctx.currentTime)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22)
    o.start()
    o.stop(ctx.currentTime + 0.22)
  } catch (_) {}
}

function playWin() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ;[523, 659, 784, 1047].forEach((freq, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.connect(g)
      g.connect(ctx.destination)
      o.type = 'sine'
      o.frequency.value = freq
      g.gain.setValueAtTime(0, ctx.currentTime + i * 0.1)
      g.gain.linearRampToValueAtTime(0.1, ctx.currentTime + i * 0.1 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.35)
      o.start(ctx.currentTime + i * 0.1)
      o.stop(ctx.currentTime + i * 0.1 + 0.4)
    })
  } catch (_) {}
}

export default function App() {
  const [now, setNow] = useState(new Date())
  const [checked, setChecked] = useState({})
  const [streaks, setStreaks] = useState({})
  const [totalXP, setTotalXP] = useState(0)
  const [flash, setFlash] = useState(null)
  const [confetti, setConfetti] = useState(false)
  const [mounted, setMounted] = useState(false)
  const prevAllDone = useRef(false)
  const dateKey = todayKey()

  useEffect(() => {
    setMounted(true)
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const saved = localStorage.getItem(`goals-${dateKey}`)
    setChecked(saved ? JSON.parse(saved) : {})
    const s = localStorage.getItem('streaks'); if (s) setStreaks(JSON.parse(s))
    const xp = localStorage.getItem('totalXP'); if (xp) setTotalXP(parseInt(xp, 10))
  }, [dateKey])

  const toggle = useCallback((id) => {
    setChecked(prev => {
      const next = { ...prev, [id]: !prev[id] }
      localStorage.setItem(`goals-${dateKey}`, JSON.stringify(next))
      const doneCnt = Object.values(next).filter(Boolean).length

      if (!prev[id]) {
        playCheck()
        setStreaks(s => { const ns = { ...s, [id]: (s[id] || 0) + 1 }; localStorage.setItem('streaks', JSON.stringify(ns)); return ns })
        setTotalXP(xp => { const nx = xp + 10; localStorage.setItem('totalXP', nx); return nx })
        setFlash(id)
        setTimeout(() => setFlash(null), 500)
        if (doneCnt === GOALS.length && !prevAllDone.current) {
          setTimeout(() => { playWin(); setConfetti(true); setTimeout(() => setConfetti(false), 3500) }, 200)
          prevAllDone.current = true
        }
      } else {
        prevAllDone.current = false
      }

      return next
    })
  }, [dateKey])

  const done = Object.values(checked).filter(Boolean).length
  const pct = Math.round((done / GOALS.length) * 100)
  const allDone = done === GOALS.length
  const level = getLevel(totalXP)

  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds()
  const h12 = h % 12 || 12
  const ampm = h >= 12 ? 'PM' : 'AM'
  const secDeg = s * 6
  const minDeg = m * 6 + s * 0.1
  const hrDeg = (h % 12) * 30 + m * 0.5
  const greeting = getGreeting(h)

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Georgia','Book Antiqua',serif", display: 'flex', flexDirection: 'column', alignItems: 'center', paddingBottom: 80 }}>
      <Confetti active={confetti} />

      <style>{`
        @keyframes slideUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        @keyframes shimmer { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes popIn { 0%{transform:scale(0.85)} 60%{transform:scale(1.06)} 100%{transform:scale(1)} }
        * { box-sizing: border-box; }
      `}</style>

      <div style={{ width: '100%', background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' }}>
        <div style={{ width: '100%', maxWidth: 480, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0 0' }}>
          <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace', letterSpacing: '0.06em' }}>
            {now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </span>
          <span style={{ fontSize: 11, color: '#94a3b8', fontFamily: 'monospace', letterSpacing: '0.06em' }}>
            {level.emoji} {level.label}
          </span>
        </div>

        <div style={{ width: '100%', maxWidth: 480, display: 'flex', alignItems: 'center', gap: 20, padding: '18px 0 20px' }}>
          <div style={{ position: 'relative', width: 88, height: 88, borderRadius: '50%', background: 'white', border: '2px solid #e2e8f0', boxShadow: '0 4px 20px rgba(0,0,0,0.08), inset 0 1px 3px rgba(0,0,0,0.05)', flexShrink: 0 }}>
            {[...Array(12)].map((_, i) => (
              <div key={i} style={{ position: 'absolute', width: i % 3 === 0 ? 2 : 1, height: i % 3 === 0 ? 7 : 4, background: i % 3 === 0 ? '#334155' : '#cbd5e1', top: 5, left: '50%', transformOrigin: '50% 39px', transform: `translateX(-50%) rotate(${i * 30}deg)`, borderRadius: 1 }} />
            ))}
            <div style={{ position: 'absolute', bottom: '50%', left: '50%', width: 3, height: 24, background: '#1e293b', borderRadius: 3, transformOrigin: '50% 100%', transform: `translateX(-50%) rotate(${hrDeg}deg)` }} />
            <div style={{ position: 'absolute', bottom: '50%', left: '50%', width: 2, height: 32, background: '#475569', borderRadius: 2, transformOrigin: '50% 100%', transform: `translateX(-50%) rotate(${minDeg}deg)` }} />
            <div style={{ position: 'absolute', bottom: '50%', left: '50%', width: 1.5, height: 37, background: '#ea580c', borderRadius: 1, transformOrigin: '50% 100%', transform: `translateX(-50%) rotate(${secDeg}deg)`, transition: s === 0 ? 'none' : 'transform 0.12s cubic-bezier(0.4,2.2,0.6,1)' }} />
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 6, height: 6, borderRadius: '50%', background: '#ea580c', boxShadow: '0 0 0 2px white' }} />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, marginBottom: 2 }}>
              <span style={{ fontSize: 40, fontWeight: 300, color: '#0f172a', letterSpacing: '-0.04em', lineHeight: 1 }}>
                {pad(h12)}:{pad(m)}<span style={{ fontSize: 28, color: '#94a3b8' }}>:{pad(s)}</span>
              </span>
              <span style={{ fontSize: 13, color: '#ea580c', fontFamily: 'monospace', fontWeight: 'bold', letterSpacing: '0.08em' }}>{ampm}</span>
            </div>
            <p style={{ margin: 0, fontSize: 14, color: '#475569', letterSpacing: '0.01em' }}>{greeting}, Sumedh 👋</p>
          </div>
        </div>

        <div style={{ width: '100%', maxWidth: 480, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: 14, paddingBottom: 16 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span style={{ fontSize: 10, fontFamily: 'monospace', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#94a3b8' }}>This Week</span>
            <WeekRow />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
            <span style={{ fontSize: 10, fontFamily: 'monospace', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#94a3b8' }}>XP Earned</span>
            <span style={{ fontSize: 18, color: level.color, fontFamily: 'monospace', fontWeight: 'bold' }}>⚡{totalXP}</span>
          </div>
        </div>
      </div>

      <div style={{ width: '100%', maxWidth: 480, padding: '20px 16px 0' }}>
        <div style={{ background: '#0f172a', borderRadius: 16, padding: '16px 18px', marginBottom: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.15)', display: 'flex', gap: 14, alignItems: 'flex-start', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: 80, height: 80, borderRadius: '0 16px 0 80px', background: 'rgba(234,88,12,0.15)' }} />
          <div style={{ position: 'absolute', bottom: -10, left: -10, width: 60, height: 60, borderRadius: '50%', background: 'rgba(234,88,12,0.08)' }} />
          <span style={{ fontSize: 28, flexShrink: 0, zIndex: 1 }}>🐍</span>
          <div style={{ zIndex: 1 }}>
            <p style={{ margin: '0 0 6px', fontSize: 15, color: '#f1f5f9', lineHeight: 1.6, fontStyle: 'italic', letterSpacing: '0.01em' }}>
              "Pressure is a privilege."
            </p>
            <p style={{ margin: 0, fontSize: 11, color: '#ea580c', fontFamily: 'monospace', letterSpacing: '0.1em', textTransform: 'uppercase', fontWeight: 'bold' }}>
              — Kobe Bryant · Mamba Mentality
            </p>
          </div>
        </div>

        <div style={{ background: 'white', borderRadius: 16, padding: '16px 18px', marginBottom: 16, border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Ring pct={pct} size={72} stroke={6} color={allDone ? '#059669' : '#ea580c'} bg="#f1f5f9">
            <span style={{ fontSize: 15, fontWeight: 600, color: allDone ? '#059669' : '#0f172a', fontFamily: 'monospace' }}>{pct}<span style={{ fontSize: 9, color: '#94a3b8' }}>%</span></span>
          </Ring>
          <div style={{ flex: 1 }}>
            <p style={{ margin: '0 0 4px', fontSize: 18, color: '#0f172a', letterSpacing: '-0.01em' }}>
              {allDone ? '🎉 All Done!' : 'Daily Goals'}
            </p>
            <p style={{ margin: '0 0 8px', fontSize: 12, color: '#64748b', fontFamily: 'monospace' }}>
              {done} of {GOALS.length} complete · +{done * 10} XP
            </p>
            <div style={{ height: 5, background: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{
                height: '100%',
                width: `${pct}%`,
                borderRadius: 99,
                background: allDone ? 'linear-gradient(90deg,#059669,#34d399)' : 'linear-gradient(90deg,#ea580c,#f59e0b)',
                transition: 'width 0.5s cubic-bezier(0.4,0,0.2,1)',
                boxShadow: allDone ? '0 0 8px #05966950' : '0 0 8px #ea580c50',
              }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {GOALS.map((g, idx) => {
            const isChecked = !!checked[g.id]
            const isFlashing = flash === g.id
            const active = isActive(g.time, h)
            const streak = streaks[g.id] || 0
            return (
              <div
                key={g.id}
                onClick={() => toggle(g.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '14px 16px',
                  borderRadius: 16,
                  background: isChecked ? g.bg : 'white',
                  border: `1.5px solid ${isChecked ? g.border : active ? `${g.border}99` : '#e2e8f0'}`,
                  cursor: 'pointer',
                  boxShadow: isChecked ? `0 4px 16px ${g.color}18` : active ? `0 2px 12px ${g.color}12` : '0 1px 4px rgba(0,0,0,0.04)',
                  transform: isFlashing ? 'scale(0.975)' : 'scale(1)',
                  transition: 'all 0.2s cubic-bezier(0.4,0,0.2,1)',
                  animation: mounted ? `slideUp 0.35s ease ${idx * 0.06}s both` : 'none',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                {active && !isChecked && (
                  <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${g.color},transparent)`, animation: 'shimmer 2s ease infinite', borderRadius: '16px 16px 0 0' }} />
                )}
                <div style={{
                  width: 50,
                  height: 50,
                  borderRadius: 14,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isChecked ? `${g.color}18` : g.bg,
                  border: `1px solid ${isChecked ? g.border : `${g.border}80`}`,
                  fontSize: 24,
                  boxShadow: isChecked ? `0 2px 12px ${g.color}25` : 'none',
                  transition: 'all 0.25s ease',
                  animation: isFlashing ? 'popIn 0.35s ease' : 'none',
                }}>
                  {g.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                    <span style={{ fontSize: 15, color: isChecked ? g.color : '#0f172a', textDecoration: isChecked ? 'line-through' : 'none', opacity: isChecked ? 0.7 : 1, transition: 'all 0.2s', fontWeight: 500, letterSpacing: '-0.01em' }}>{g.label}</span>
                    {active && !isChecked && (
                      <span style={{ fontSize: 9, fontFamily: 'monospace', color: g.color, background: `${g.color}15`, padding: '2px 7px', borderRadius: 99, letterSpacing: '0.08em', animation: 'pulse 1.5s ease infinite', fontWeight: 'bold' }}>● NOW</span>
                    )}
                  </div>
                  <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', fontStyle: 'italic', marginBottom: 5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{g.detail}</p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 10, fontFamily: 'monospace', letterSpacing: '0.08em', textTransform: 'uppercase', color: g.color, background: `${g.color}15`, padding: '2px 8px', borderRadius: 99, fontWeight: 'bold' }}>{g.tag}</span>
                    {streak > 0 && <span style={{ fontSize: 11, color: '#f59e0b', fontFamily: 'monospace', letterSpacing: '0.04em' }}>🔥 {streak}d</span>}
                  </div>
                </div>
                <div style={{
                  width: 26,
                  height: 26,
                  borderRadius: 8,
                  flexShrink: 0,
                  border: `2px solid ${isChecked ? g.color : '#cbd5e1'}`,
                  background: isChecked ? g.color : 'white',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.22s cubic-bezier(0.34,1.56,0.64,1)',
                  boxShadow: isChecked ? `0 0 0 3px ${g.color}20` : 'none',
                  animation: isFlashing ? 'popIn 0.3s ease' : 'none',
                }}>
                  {isChecked && (
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M2 6.5L5 9.5L11 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {allDone && (
          <div style={{ marginTop: 16, padding: '20px 24px', borderRadius: 18, background: 'linear-gradient(135deg,#ecfdf5,#d1fae5)', border: '1.5px solid #a7f3d0', textAlign: 'center', boxShadow: '0 4px 24px rgba(5,150,105,0.12)' }}>
            <div style={{ fontSize: 36, marginBottom: 6 }}>🏆</div>
            <p style={{ margin: '0 0 4px', fontSize: 18, color: '#065f46', letterSpacing: '0.01em' }}>Absolutely Unstoppable.</p>
            <p style={{ margin: 0, fontSize: 12, color: '#6ee7b7', fontFamily: 'monospace', letterSpacing: '0.06em' }}>Every goal crushed. You earned it, Sumedh!</p>
          </div>
        )}

        <div style={{ marginTop: 16, background: 'white', borderRadius: 16, padding: '14px 18px', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ margin: '0 0 2px', fontSize: 10, fontFamily: 'monospace', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#94a3b8' }}>Current Level</p>
            <p style={{ margin: 0, fontSize: 17, color: level.color, letterSpacing: '0.01em' }}>{level.emoji} {level.label}</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: '0 0 2px', fontSize: 10, fontFamily: 'monospace', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#94a3b8' }}>Total XP</p>
            <p style={{ margin: 0, fontSize: 17, fontFamily: 'monospace', color: '#0f172a' }}>⚡ {totalXP}</p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
          <button
            type="button"
            onClick={() => { setChecked({}); localStorage.removeItem(`goals-${dateKey}`); prevAllDone.current = false }}
            style={{ background: 'white', border: '1.5px solid #e2e8f0', color: '#94a3b8', padding: '9px 28px', borderRadius: 99, cursor: 'pointer', fontSize: 12, fontFamily: 'monospace', letterSpacing: '0.08em', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}
          >
            ↺ Reset Today
          </button>
        </div>
        <p style={{ textAlign: 'center', fontSize: 10, color: '#cbd5e1', fontFamily: 'monospace', letterSpacing: '0.07em', marginTop: 12 }}>tap card · +10 XP per goal · streaks build daily</p>
      </div>
    </div>
  )
}
