'use client'

import { useEffect, useRef } from 'react'

/** Fundo de partículas (convertido do background.js do portfólio HTML). */
export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvasEl = canvasRef.current
    const ctxEl = canvasEl?.getContext('2d')
    if (!canvasEl || !ctxEl) return
    const canvas: HTMLCanvasElement = canvasEl
    const ctx: CanvasRenderingContext2D = ctxEl

    class Particle {
      x = 0
      y = 0
      depth = 0
      size = 0
      speedY = 0
      speedX = 0
      opacity = 0

      constructor() {
        this.reset()
      }

      reset() {
        this.x = Math.random() * canvas.width
        this.y = Math.random() * canvas.height
        this.depth = Math.random()
        this.size = this.depth * 3 + 0.5
        this.speedY = this.depth * 2 + 0.2
        this.speedX = (Math.random() - 0.5) * this.depth * 0.5
        this.opacity = this.depth
      }

      update() {
        this.y -= this.speedY
        this.x += this.speedX
        if (this.y < 0) {
          this.y = canvas.height
          this.x = Math.random() * canvas.width
        }
        if (this.x < 0 || this.x > canvas.width) {
          this.x = Math.random() * canvas.width
        }
      }

      draw() {
        // rastro vertical
        ctx.beginPath()
        ctx.strokeStyle = `rgba(100,180,255,${this.opacity * 0.4})`
        ctx.lineWidth = this.size * 0.3
        ctx.moveTo(this.x, this.y)
        ctx.lineTo(this.x, this.y + this.size * 4)
        ctx.stroke()

        // glow azul
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 6)
        gradient.addColorStop(0, `rgba(180,220,255,${this.opacity})`)
        gradient.addColorStop(0.3, `rgba(100,180,255,${this.opacity * 0.6})`)
        gradient.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fill()

        // núcleo amarelo
        ctx.fillStyle = `rgba(255,255,150,${this.opacity * 0.8})`
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size * 0.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    let particles: Particle[] = []
    let raf = 0

    const init = () => {
      // menos partículas em telas pequenas (poupa bateria)
      const count = window.innerWidth < 1024 ? 70 : 180
      particles = Array.from({ length: count }, () => new Particle())
    }

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      init()
    }

    const animate = () => {
      const bg = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        0,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width,
      )
      bg.addColorStop(0, 'rgba(20,60,120,0.15)')
      bg.addColorStop(1, 'rgba(0,0,0,0.4)')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      ctx.fillStyle = 'rgba(2,6,17,0.3)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      particles.sort((a, b) => a.depth - b.depth)
      for (const p of particles) {
        p.update()
        p.draw()
      }
      raf = requestAnimationFrame(animate)
    }

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        raf = 0
      } else if (!raf) {
        raf = requestAnimationFrame(animate)
      }
    }

    resize()
    raf = requestAnimationFrame(animate)
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', top: 0, left: 0, display: 'block', zIndex: -1 }}
    />
  )
}
