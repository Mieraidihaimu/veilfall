const battleThemes = ['eclipse', 'winter', 'eclipse', 'winter', 'winter', 'eclipse', 'winter', 'eclipse', 'winter']
const musicFiles = {
  eclipse: ['music/eclipse.mp3', 'music/eclipse-wrath.mp3'],
  winter: ['music/winter.mp3', 'music/winter-wrath.mp3']
}

// The base score and second-phase orchestration share the same loop length.
class BattleMusic {
  #tracks = new Map()
  #fight = null

  start(bossId) {
    this.stop()
    this.#fight = { theme: battleThemes[bossId], phase: 0 }
  }

  #load(context, theme) {
    if (!this.#tracks.has(theme)) {
      const tracks = Promise.all(musicFiles[theme].map(async file => {
        const response = await fetch(file)
        if (!response.ok) throw new Error('Could not load ' + file)
        return context.decodeAudioData(await response.arrayBuffer())
      }))
      this.#tracks.set(theme, tracks)
      tracks.catch(() => this.#tracks.delete(theme))
    }
    return this.#tracks.get(theme)
  }

  update(context, game, audible) {
    const fight = this.#fight
    if (!fight || !context || context.state !== 'running' || !game) return
    if (!audible) {
      this.silence()
      return
    }
    fight.time = game.time
    const phase = game.boss.phase
    const duck = voiceTrack.paused ? 1 : .23
    if (fight.sources) {
      if (phase !== fight.phase || duck !== fight.duck) {
        fight.duck = duck
        const now = context.currentTime
        fight.base.gain.setTargetAtTime(duck * (phase === 2 ? .48 : .56), now, .23)
        fight.wrath.gain.setTargetAtTime(phase === 2 ? duck * .43 : 0, now, .23)
        fight.phase = phase
      }
      return
    }
    if (fight.loading || fight.failed) return
    const request = {}
    fight.loading = request
    this.#load(context, fight.theme).then(buffers => {
      if (this.#fight !== fight || fight.loading !== request) return
      fight.loading = null
      const now = context.currentTime + .03
      const length = Math.min(...buffers.map(buffer => buffer.duration))
      const offset = fight.time % length
      fight.sources = buffers.map(buffer => {
        const source = context.createBufferSource()
        source.buffer = buffer
        source.loop = true
        source.loopEnd = length
        const gain = context.createGain()
        gain.gain.value = 0
        source.connect(gain).connect(context.destination)
        source.start(now, offset)
        source.onended = () => {
          source.disconnect()
          gain.disconnect()
        }
        return { source, gain }
      })
      fight.base = fight.sources[0].gain
      fight.wrath = fight.sources[1].gain
      fight.phase = 0
    }).catch(error => {
      if (fight.loading !== request) return
      fight.loading = null
      fight.failed = true
      console.warn('Veilfall score could not play.', error)
    })
  }

  silence() {
    const fight = this.#fight
    if (!fight) return
    fight.loading = null
    if (!fight.sources) return
    for (const { source, gain } of fight.sources) {
      const now = source.context.currentTime
      gain.gain.cancelScheduledValues(now)
      gain.gain.setTargetAtTime(0, now, .06)
      source.stop(now + .3)
    }
    fight.sources = null
  }

  stop() {
    this.silence()
    this.#fight = null
  }
}
