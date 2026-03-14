export type BGMType = 'town' | 'battle' | 'wild' | 'victory'

export class AudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private bgmInterval: ReturnType<typeof setInterval> | null = null
  private volume = 0.5
  private currentBGM: BGMType | null = null

  private getCtx(): AudioContext {
    if (!this.ctx) {
      this.ctx = new AudioContext()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.volume
      this.masterGain.connect(this.ctx.destination)
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume()
    }
    return this.ctx
  }

  private getMasterGain(): GainNode {
    this.getCtx()
    return this.masterGain!
  }

  private playBeep(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    startTime?: number,
    gainValue = 0.3
  ): void {
    const ctx = this.getCtx()
    const t = startTime ?? ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(this.getMasterGain())
    osc.frequency.value = freq
    osc.type = type
    gain.gain.setValueAtTime(gainValue, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
    osc.start(t)
    osc.stop(t + duration)
  }

  private playNoise(duration: number, startTime?: number, gainValue = 0.2): void {
    const ctx = this.getCtx()
    const t = startTime ?? ctx.currentTime
    const bufSize = ctx.sampleRate * duration
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufSize; i++) {
      data[i] = Math.random() * 2 - 1
    }
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const gain = ctx.createGain()
    source.connect(gain)
    gain.connect(this.getMasterGain())
    gain.gain.setValueAtTime(gainValue, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration)
    source.start(t)
  }

  // Short high-pitch square beep for menu navigation
  playMenuSelect(): void {
    this.playBeep(880, 0.08, 'square')
  }

  // Rising two-tone for menu confirm
  playMenuConfirm(): void {
    const ctx = this.getCtx()
    const now = ctx.currentTime
    this.playBeep(440, 0.1, 'square', now)
    this.playBeep(660, 0.15, 'square', now + 0.08)
  }

  // Noise burst for battle hit
  playBattleHit(): void {
    const ctx = this.getCtx()
    const now = ctx.currentTime
    this.playNoise(0.12, now, 0.35)
    this.playBeep(220, 0.1, 'sawtooth', now + 0.02, 0.2)
  }

  // Move sound — varies by category pattern
  playBattleMove(category: 'Physical' | 'Special' | 'Status' = 'Physical'): void {
    const ctx = this.getCtx()
    const now = ctx.currentTime
    if (category === 'Physical') {
      this.playBeep(330, 0.06, 'sawtooth', now)
      this.playBeep(220, 0.1, 'sawtooth', now + 0.05)
    } else if (category === 'Special') {
      this.playBeep(660, 0.08, 'sine', now)
      this.playBeep(880, 0.08, 'sine', now + 0.07)
      this.playBeep(1100, 0.12, 'sine', now + 0.14)
    } else {
      // Status — soft ascending tones
      this.playBeep(440, 0.12, 'triangle', now)
      this.playBeep(550, 0.12, 'triangle', now + 0.1)
      this.playBeep(660, 0.18, 'triangle', now + 0.2)
    }
  }

  // Rising scale for level up
  playLevelUp(): void {
    const ctx = this.getCtx()
    const now = ctx.currentTime
    const freqs = [262, 330, 392, 523, 659, 784, 1047]
    freqs.forEach((f, i) => {
      this.playBeep(f, 0.15, 'square', now + i * 0.08)
    })
  }

  // Three-beat catch jingle
  playCatch(): void {
    const ctx = this.getCtx()
    const now = ctx.currentTime
    this.playBeep(440, 0.12, 'square', now)
    this.playBeep(494, 0.12, 'square', now + 0.18)
    this.playBeep(523, 0.25, 'square', now + 0.36)
    this.playNoise(0.06, now + 0.08, 0.15)
    this.playNoise(0.06, now + 0.26, 0.15)
  }

  // Low short step sound for walking
  playWalk(): void {
    const ctx = this.getCtx()
    const now = ctx.currentTime
    this.playBeep(110, 0.05, 'square', now, 0.15)
  }

  // ---- Background Music (procedural) ----

  private stopBGMNodes(): void {
    if (this.bgmInterval !== null) {
      clearInterval(this.bgmInterval)
      this.bgmInterval = null
    }
    this.currentBGM = null
  }

  playBGM(type: BGMType): void {
    if (this.currentBGM === type) return
    this.stopBGMNodes()
    this.currentBGM = type

    const patterns: Record<BGMType, () => void> = {
      town: () => this.bgmTown(),
      battle: () => this.bgmBattle(),
      wild: () => this.bgmWild(),
      victory: () => this.bgmVictory(),
    }

    patterns[type]()
  }

  stopBGM(): void {
    this.stopBGMNodes()
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume))
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.getCtx().currentTime, 0.1)
    }
  }

  // Town BGM — peaceful repeating 8-bar pattern
  private bgmTown(): void {
    const melody = [
      [523, 0.25], [587, 0.25], [659, 0.25], [698, 0.25],
      [784, 0.5],  [784, 0.5],
      [698, 0.25], [659, 0.25], [587, 0.25], [523, 0.25],
      [494, 0.5],  [494, 0.5],
    ] as [number, number][]

    let step = 0
    const ctx = this.getCtx()
    let nextTime = ctx.currentTime

    const tick = () => {
      if (this.currentBGM !== 'town') return
      const [freq, dur] = melody[step % melody.length]
      this.playBeep(freq, dur * 0.85, 'triangle', nextTime, 0.15)
      // bass note every 2 steps
      if (step % 2 === 0) {
        this.playBeep(freq / 2, dur * 0.85, 'sine', nextTime, 0.12)
      }
      nextTime += dur
      step++
    }

    this.bgmInterval = setInterval(tick, 250)
  }

  // Battle BGM — fast aggressive loop
  private bgmBattle(): void {
    const melody = [
      [330, 0.125], [330, 0.125], [494, 0.125], [330, 0.125],
      [262, 0.125], [330, 0.125], [294, 0.125], [330, 0.125],
      [440, 0.125], [415, 0.125], [392, 0.125], [370, 0.125],
      [349, 0.25],  [294, 0.125], [330, 0.125],
    ] as [number, number][]

    let step = 0
    const ctx = this.getCtx()
    let nextTime = ctx.currentTime

    const tick = () => {
      if (this.currentBGM !== 'battle') return
      const [freq, dur] = melody[step % melody.length]
      this.playBeep(freq, dur * 0.8, 'sawtooth', nextTime, 0.1)
      if (step % 4 === 0) {
        this.playBeep(freq / 2, dur * 0.8, 'square', nextTime, 0.08)
      }
      nextTime += dur
      step++
    }

    this.bgmInterval = setInterval(tick, 125)
  }

  // Wild encounter BGM — tense and urgent
  private bgmWild(): void {
    const melody = [
      [392, 0.15], [440, 0.15], [494, 0.15], [523, 0.3],
      [494, 0.15], [440, 0.15], [392, 0.3],
      [349, 0.15], [330, 0.15], [294, 0.3],
    ] as [number, number][]

    let step = 0
    const ctx = this.getCtx()
    let nextTime = ctx.currentTime

    const tick = () => {
      if (this.currentBGM !== 'wild') return
      const [freq, dur] = melody[step % melody.length]
      this.playBeep(freq, dur * 0.9, 'square', nextTime, 0.12)
      nextTime += dur
      step++
    }

    this.bgmInterval = setInterval(tick, 150)
  }

  // Victory fanfare — plays once then stops
  private bgmVictory(): void {
    const ctx = this.getCtx()
    const now = ctx.currentTime
    const fanfare: [number, number][] = [
      [523, 0.1], [523, 0.1], [523, 0.1], [523, 0.4],
      [415, 0.4], [466, 0.4], [523, 0.4],
      [466, 0.2], [523, 0.8],
    ]
    let t = now
    fanfare.forEach(([freq, dur]) => {
      this.playBeep(freq, dur * 0.9, 'square', t, 0.2)
      t += dur
    })

    setTimeout(() => {
      if (this.currentBGM === 'victory') this.stopBGMNodes()
    }, t * 1000 - now * 1000 + 200)
  }
}

// Singleton instance
export const audioEngine = new AudioEngine()
