import { useEffect, useRef } from 'react';

/**
 * AmbientBackground — a free-flowing, ultra-subtle ocean-inspired
 * motion system that lives behind all page content.
 *
 * Layers:
 *  1. Two large, soft SVG blob shapes that drift and morph slowly
 *  2. A canvas layer drawing faint caustic light ripples
 *  3. Floating micro-particles (low count, low opacity)
 *
 * All layers respond gently to scroll via a parallax multiplier.
 * Respects prefers-reduced-motion by disabling all animation.
 */
export default function AmbientBackground() {
  const PREFERS_REDUCED_MOTION = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  
  const canvasRef = useRef(null);
  const blob1Ref = useRef(null);
  const blob2Ref = useRef(null);
  const blob3Ref = useRef(null);
  
  const scrollY = useRef(0);
  const mouse = useRef({ x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0, y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0 });
  const mouseLag = useRef({ x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0, y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0 });
  
  const rafId = useRef(null);
  const prefersReduced = useRef(false);

  useEffect(() => {
    prefersReduced.current = PREFERS_REDUCED_MOTION;
    if (prefersReduced.current) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    /* ---- resize handler ---- */
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    /* ---- scroll & mouse tracking (passive) ---- */
    const onScroll = () => { scrollY.current = window.scrollY; };
    const onMouseMove = (e) => { 
      mouse.current.x = e.clientX; 
      mouse.current.y = e.clientY; 
    };
    
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    /* ---- caustic ripple nodes ---- */
    const NODE_COUNT = 5;
    const nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.1,
      radius: 200 + Math.random() * 250,
      phase: (i / NODE_COUNT) * Math.PI * 2,
    }));

    /* ---- particles - smooth ocean drift ---- */
    const PARTICLE_COUNT = 25;
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 2 + Math.random() * 3.5, // Larger size variation
      opacity: 0.15 + Math.random() * 0.1, // 0.15 to 0.25
      vx: 0.1 + Math.random() * 0.15, // Consistent drift to the right, fluid
      vy: -0.1 - Math.random() * 0.1, // Consistent drift upwards
    }));

    /* ---- render loop ---- */
    let t = 0;
    
    // Linear interpolation for smooth catching up
    const lerp = (start, end, amt) => (1 - amt) * start + amt * end;

    const draw = () => {
      const W = window.innerWidth;
      const H = window.innerHeight;

      // Update lagging mouse coords (smooth inertia)
      mouseLag.current.x = lerp(mouseLag.current.x, mouse.current.x, 0.05);
      mouseLag.current.y = lerp(mouseLag.current.y, mouse.current.y, 0.05);
      
      // Calculate normalized offsets (-1 to 1) relative to center
      const offsetX = (mouseLag.current.x - W / 2) / (W / 2);
      const offsetY = (mouseLag.current.y - H / 2) / (H / 2);

      // Apply CSS parallax to DOM blobs
      if (blob1Ref.current) blob1Ref.current.style.transform = `translate(${offsetX * -4}px, ${offsetY * -4}px)`;
      if (blob2Ref.current) blob2Ref.current.style.transform = `translate(${offsetX * 8}px, ${offsetY * 8}px)`;
      if (blob3Ref.current) blob3Ref.current.style.transform = `translate(${offsetX * -12}px, ${offsetY * -12}px)`;

      ctx.clearRect(0, 0, W, H);
      t += 0.0008; // very slow time progression

      const scrollOffset = scrollY.current * 0.03;

      /* -- caustic light patches -- */
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        // gentle boundary reflection
        if (n.x < -n.radius) n.x = W + n.radius;
        if (n.x > W + n.radius) n.x = -n.radius;
        if (n.y < -n.radius) n.y = H + n.radius;
        if (n.y > H + n.radius) n.y = -n.radius;

        const breathe = Math.sin(t * 2 + n.phase) * 30;
        // Parallax for nodes: moderate shift
        const pX = offsetX * 15;
        const pY = offsetY * 15;
        
        const drawX = n.x + pX;
        const drawY = n.y - scrollOffset + pY;

        const grad = ctx.createRadialGradient(
          drawX, drawY, 0,
          drawX, drawY, n.radius + breathe
        );
        grad.addColorStop(0, 'rgba(0, 82, 95, 0.055)');
        grad.addColorStop(0.5, 'rgba(0, 140, 158, 0.025)');
        grad.addColorStop(1, 'rgba(0, 82, 95, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, drawY, n.radius + breathe, 0, Math.PI * 2);
        ctx.fill();
      });

      /* -- floating particles -- */
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        if (p.x < -10) p.x = W + 10;
        if (p.x > W + 10) p.x = -10;

        // Particle parallax: moves slightly toward/away from cursor
        const pX = offsetX * -25;
        const pY = offsetY * -25;

        const drawX = p.x + pX;
        const drawY = p.y - scrollOffset * 0.5 + pY;

        ctx.fillStyle = `rgba(0, 100, 120, ${p.opacity})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      rafId.current = requestAnimationFrame(draw);
    };

    rafId.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', onMouseMove);
    };
  }, []);

  return (
    <div className="ambient-bg" aria-hidden="true">
      {/* SVG morphing blobs — upgraded for macromotion depth */}
      <div ref={blob1Ref} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
        <svg className="ambient-blob ambient-blob--1" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="ambient-blur-1">
              <feGaussianBlur in="SourceGraphic" stdDeviation="70" />
            </filter>
          </defs>
          <g filter="url(#ambient-blur-1)">
            <circle cx="400" cy="400" r="300" fill="rgba(8, 145, 178, 0.15)" />
            <ellipse cx="350" cy="420" rx="350" ry="250" fill="rgba(6, 182, 212, 0.1)" />
          </g>
        </svg>
      </div>

      <div ref={blob2Ref} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
        <svg className="ambient-blob ambient-blob--2" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="ambient-blur-2">
              <feGaussianBlur in="SourceGraphic" stdDeviation="90" />
            </filter>
          </defs>
          <g filter="url(#ambient-blur-2)">
            <circle cx="420" cy="380" r="320" fill="rgba(2, 132, 199, 0.14)" />
            <ellipse cx="380" cy="450" rx="400" ry="250" fill="rgba(3, 105, 161, 0.12)" />
          </g>
        </svg>
      </div>

      <div ref={blob3Ref} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
        <svg className="ambient-blob ambient-blob--3" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="ambient-blur-3">
              <feGaussianBlur in="SourceGraphic" stdDeviation="110" />
            </filter>
          </defs>
          <g filter="url(#ambient-blur-3)">
            <circle cx="400" cy="400" r="400" fill="rgba(13, 148, 136, 0.1)" />
          </g>
        </svg>
      </div>

      {/* Canvas layer for caustics + particles */}
      <canvas ref={canvasRef} className="ambient-canvas" />

      {/* Soft wave horizon SVG — drifts at bottom */}
      <svg className="ambient-wave" viewBox="0 0 1440 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path className="ambient-wave__path-1" d="M0,224L48,213.3C96,203,192,181,288,186.7C384,192,480,224,576,234.7C672,245,768,235,864,208C960,181,1056,139,1152,138.7C1248,139,1344,181,1392,202.7L1440,224L1440,320L0,320Z" fill="rgba(0, 82, 95, 0.04)" />
        <path className="ambient-wave__path-2" d="M0,288L48,272C96,256,192,224,288,213.3C384,203,480,213,576,229.3C672,245,768,267,864,261.3C960,256,1056,224,1152,213.3C1248,203,1344,213,1392,218.7L1440,224L1440,320L0,320Z" fill="rgba(0, 52, 65, 0.03)" />
      </svg>
    </div>
  );
}
