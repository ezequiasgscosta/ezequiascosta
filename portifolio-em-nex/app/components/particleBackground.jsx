
"use client";

import { useEffect, useRef } from "react";

export default function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    let animationId;
    let particles = [];
    let width = 0;
    let height = 0;

    class Particle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.depth = Math.random();

        this.size = this.depth * 3 + 0.5;
        this.speedY = this.depth * 2 + 0.2;
        this.speedX =
          (Math.random() - 0.5) * this.depth * 0.5;

        this.opacity = this.depth;
        this.hue = Math.random() * 60;
      }

      update() {
        this.y -= this.speedY;
        this.x += this.speedX;

        if (this.y < 0) {
          this.y = height;
          this.x = Math.random() * width;
        }

        if (this.x < 0 || this.x > width) {
          this.x = Math.random() * width;
        }
      }

      draw() {
        // TRAIL
        ctx.beginPath();
        ctx.strokeStyle = `rgba(100,180,255,${this.opacity * 0.4})`;
        ctx.lineWidth = this.size * 0.3;
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x, this.y + this.size * 4);
        ctx.stroke();

        // GLOW
        const gradient = ctx.createRadialGradient(
          this.x,
          this.y,
          0,
          this.x,
          this.y,
          this.size * 6
        );

        gradient.addColorStop(
          0,
          `rgba(180,220,255,${this.opacity})`
        );

        gradient.addColorStop(
          0.3,
          `rgba(100,180,255,${this.opacity * 0.6})`
        );

        gradient.addColorStop(1, "rgba(0,0,0,0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        // NÚCLEO BRILHANTE
        ctx.fillStyle = `rgba(255,255,150,${this.opacity * 0.8})`;
        ctx.beginPath();
        ctx.arc(
          this.x,
          this.y,
          this.size * 0.5,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = [];

      for (let i = 0; i < 180; i++) {
        particles.push(new Particle());
      }
    }

    function animate() {
      // NÉVOA / FUNDO ORGÂNICO
      const gradientBg = ctx.createRadialGradient(
        width / 2,
        height / 2,
        0,
        width / 2,
        height / 2,
        width
      );

      gradientBg.addColorStop(
        0,
        "rgba(20,60,120,0.15)"
      );

      gradientBg.addColorStop(
        1,
        "rgba(0,0,0,0.4)"
      );

      ctx.fillStyle = gradientBg;
      ctx.fillRect(0, 0, width, height);

      // RASTRO SUAVE
      ctx.fillStyle = "rgba(2,6,17,0.3)";
      ctx.fillRect(0, 0, width, height);

      // PROFUNDIDADE
      particles.sort((a, b) => a.depth - b.depth);

      particles.forEach((particle) => {
        particle.update();
        particle.draw();
      });

      animationId = requestAnimationFrame(animate);
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
      } else {
        cancelAnimationFrame(animationId);
        animate();
      }
    }

    resizeCanvas();
    animate();

    window.addEventListener("resize", resizeCanvas);
    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    // LIMPEZA AO DESMONTAR O COMPONENTE
    return () => {
      cancelAnimationFrame(animationId);

      window.removeEventListener("resize", resizeCanvas);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="particle-background"
      aria-hidden="true"
    />
  );
}
