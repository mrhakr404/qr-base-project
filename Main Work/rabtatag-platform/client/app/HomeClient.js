'use client';
import { useEffect } from 'react';
import Link from 'next/link';

export default function HomeClient() {
  useEffect(() => {
    document.title = 'RabtaQR — Give out a number. Not your number.';

    const controller = new AbortController();
    const { signal } = controller;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Scroll reveal
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in-view');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.stub, .feat, .reveal, .trust-stat').forEach((el) => io.observe(el));

    // Nav gets a subtle elevated state once the page scrolls
    const navEl = document.querySelector('.nav');
    const onScroll = () => navEl && navEl.classList.toggle('scrolled', window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true, signal });

    // Count-up numbers in the trust bar
    function formatCount(value, el) {
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      let out = decimals > 0 ? value.toFixed(decimals) : Math.round(value).toString();
      if (el.dataset.format === 'comma') {
        out = Math.round(value).toLocaleString('en-US');
      }
      return out + (el.dataset.suffix || '');
    }
    function animateCount(el) {
      const target = parseFloat(el.dataset.countTo);
      if (reduceMotion) { el.textContent = formatCount(target, el); return; }
      const duration = 1400;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = formatCount(target * eased, el);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    const countIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.querySelectorAll('.trust-num').forEach(animateCount);
          countIo.unobserve(e.target);
        }
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('.trust-stat').forEach((el) => countIo.observe(el));

    // FAQ accordion
    document.querySelectorAll('.faq-q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const wasOpen = item.classList.contains('open');
        document.querySelectorAll('.faq-item.open').forEach((i) => i.classList.remove('open'));
        if (!wasOpen) item.classList.add('open');
      }, { signal });
    });

    // Redaction / masked-call demo
    const digits = '+92 300 1234567'.split('');
    const numLine = document.getElementById('numLine');
    const demoResult = document.getElementById('demoResult');
    const demoState = document.getElementById('demoState');
    const demoVideoEl = document.getElementById('demoVideoEl');
    let intervalId;

    if (numLine) {
      numLine.innerHTML = digits.map((d) => `<span>${d === ' ' ? '&nbsp;' : d}</span>`).join('');
      const spans = numLine.querySelectorAll('span');

      function runDemo() {
        demoResult.classList.remove('show');
        spans.forEach((s) => { s.classList.remove('masked'); });
        demoState.textContent = 'scanning…';

        if (demoVideoEl) {
          if (reduceMotion) {
            demoVideoEl.pause();
          } else {
            demoVideoEl.currentTime = 0;
            demoVideoEl.play().catch(() => {});
          }
        }

        if (reduceMotion) {
          spans.forEach((s, i) => {
            if (digits[i] !== ' ' && digits[i] !== '+' && digits[i] !== '9' && digits[i] !== '2') {
              s.textContent = '•';
              s.classList.add('masked');
            }
          });
          demoState.textContent = 'masked';
          demoResult.classList.add('show');
          return;
        }

        let i = 0;
        const maskable = [];
        digits.forEach((d, idx) => { if (d !== ' ' && !(idx < 3)) maskable.push(idx); });

        function step() {
          if (i < maskable.length) {
            const idx = maskable[i];
            spans[idx].textContent = '•';
            spans[idx].classList.add('masked');
            i++;
            setTimeout(step, 55);
          } else {
            demoState.textContent = 'masked';
            setTimeout(() => demoResult.classList.add('show'), 200);
          }
        }
        setTimeout(step, 900);
      }

      runDemo();
      const replayBtn = document.getElementById('replayBtn');
      if (replayBtn) replayBtn.addEventListener('click', runDemo, { signal });
      intervalId = setInterval(runDemo, 8000);
    }

    // mobile nav (simple: toggle links as a dropdown)
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (toggle && links) {
      toggle.addEventListener('click', () => {
        const isOpen = links.style.display === 'flex';
        links.style.cssText = isOpen
          ? ''
          : 'display:flex;position:absolute;top:74px;left:0;right:0;background:#FAF7FF;flex-direction:column;padding:20px 28px;gap:18px;border-bottom:1px solid var(--line);box-shadow:0 16px 30px -20px rgba(24,11,51,0.35);';
      }, { signal });
    }

    return () => {
      controller.abort();
      io.disconnect();
      countIo.disconnect();
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
      <link rel="preconnect" href="https://api.fontshare.com" />
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      <link href="https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap" rel="stylesheet" />
      <link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600,700&display=swap" rel="stylesheet" />

      <style jsx global>{`
        :root{
          --ink:#180B33;
          --ink-soft:#241246;
          --paper:#FAF7FF;
          --paper-dim:#F1E7FF;
          --kraft:#E7DBFF;
          --kraft-dark:#3B2E8C;
          --brass:#8F3CFC;
          --brass-light:#B27CFF;
          --brass-deep:#44159B;
          --teal:#5B3FD6;
          --teal-light:#B23FD6;
          --teal-deep:#4B1A9E;
          --text:#1E1533;
          --muted:#655D7A;
          --muted-on-ink:#BBA9E0;
          --line:rgba(30,21,51,0.12);
          --line-on-ink:rgba(255,255,255,0.14);
          --radius-lg:28px;
          --radius-md:16px;
          --font-display:'Clash Display','General Sans',-apple-system,sans-serif;
          --font-body:'General Sans',-apple-system,sans-serif;
          --font-mono:'IBM Plex Mono',monospace;
        }
        .rabtaqr-home *{box-sizing:border-box;}
        .rabtaqr-home{
          background:var(--paper);
          color:var(--text);
          font-family:var(--font-body);
          line-height:1.5;
          -webkit-font-smoothing:antialiased;
        }
        .rabtaqr-home img,.rabtaqr-home svg{display:block;max-width:100%;}
        .rabtaqr-home a{color:inherit;text-decoration:none;}
        .rabtaqr-home button{font-family:inherit;cursor:pointer;}
        .rabtaqr-home .wrap{max-width:1160px;margin:0 auto;padding:0 28px;}
        .rabtaqr-home h1,.rabtaqr-home h2,.rabtaqr-home h3{font-family:var(--font-display);margin:0;letter-spacing:-0.01em;}
        .rabtaqr-home .eyebrow{
          font-family:var(--font-mono);
          font-size:12.5px;
          letter-spacing:0.14em;
          text-transform:uppercase;
          color:var(--brass);
          display:inline-flex;
          align-items:center;
          gap:8px;
        }
        .rabtaqr-home .eyebrow::before{
          content:"";
          width:7px;height:7px;border-radius:50%;
          background:var(--brass);
          box-shadow:0 0 0 3px rgba(139,63,232,0.18);
        }
        .rabtaqr-home .btn{
          display:inline-flex;align-items:center;justify-content:center;gap:10px;
          padding:14px 26px;
          border-radius:999px;
          font-weight:600;
          font-size:15px;
          border:1px solid transparent;
          transition:transform .22s cubic-bezier(.2,.8,.2,1), box-shadow .22s ease, background .22s ease, border-color .22s ease;
          white-space:nowrap;
          position:relative;
          overflow:hidden;
          isolation:isolate;
        }
        .rabtaqr-home .btn::before{
          content:"";position:absolute;inset:0;
          background:linear-gradient(115deg,transparent 20%,rgba(255,255,255,0.35) 40%,transparent 60%);
          transform:translateX(-120%);
          transition:transform .7s cubic-bezier(.2,.8,.2,1);
          z-index:1;
          pointer-events:none;
        }
        .rabtaqr-home .btn:hover::before{transform:translateX(120%);}
        .rabtaqr-home .btn > *{position:relative;z-index:2;}
        .rabtaqr-home .btn:hover{transform:translateY(-2px);}
        .rabtaqr-home .btn:active{transform:scale(0.97) translateY(0);}
        .rabtaqr-home .btn-brass{background:var(--brass);color:#fff;box-shadow:0 10px 24px -10px rgba(139,63,232,0.65);}
        .rabtaqr-home .btn-brass:hover{background:var(--brass-light);box-shadow:0 16px 32px -12px rgba(139,63,232,0.75);}
        .rabtaqr-home .btn-outline{border-color:var(--line);color:var(--text);background:transparent;}
        .rabtaqr-home .btn-outline:hover{border-color:var(--text);}
        .rabtaqr-home .btn-outline-light{border-color:var(--line-on-ink);color:#fff;background:transparent;}
        .rabtaqr-home .btn-outline-light:hover{border-color:#fff;}
        .rabtaqr-home .btn-sm{padding:10px 18px;font-size:13.5px;}

        /* ---------- NAV ---------- */
        .rabtaqr-home .nav{
          position:sticky;top:0;z-index:50;
          background:linear-gradient(180deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0.46) 100%);
          backdrop-filter:blur(18px) saturate(180%);
          -webkit-backdrop-filter:blur(18px) saturate(180%);
          border-bottom:1px solid rgba(255,255,255,0.55);
          box-shadow:0 1px 0 rgba(255,255,255,0.75) inset, 0 8px 30px -26px rgba(24,11,51,0.3);
          transition:box-shadow .35s ease, border-color .35s ease, background .35s ease;
        }
        .rabtaqr-home .nav.scrolled{
          background:linear-gradient(180deg, rgba(255,255,255,0.86) 0%, rgba(255,255,255,0.7) 100%);
          border-bottom-color:rgba(30,21,51,0.1);
          box-shadow:0 1px 0 rgba(255,255,255,0.75) inset, 0 16px 36px -22px rgba(24,11,51,0.45);
        }
        .rabtaqr-home .nav .wrap{
          height:74px;display:flex;align-items:center;justify-content:space-between;
        }
        .rabtaqr-home .brand{display:flex;align-items:center;gap:11px;font-family:var(--font-display);font-weight:600;font-size:21px;}
        .rabtaqr-home .brand-icon{
          height:34px;width:auto;flex:none;display:block;
          filter:drop-shadow(0 4px 10px rgba(139,63,232,0.32));
          transition:transform .5s cubic-bezier(.2,.8,.2,1), filter .5s ease;
        }
        .rabtaqr-home .brand:hover .brand-icon{transform:rotate(8deg) scale(1.06);filter:drop-shadow(0 8px 18px rgba(139,63,232,0.5));}
        .rabtaqr-home .brand-word{letter-spacing:-0.01em;color:var(--ink);}
        .rabtaqr-home .brand-accent{
          background:linear-gradient(120deg,#8F3CFC 0%,#6924CC 55%,#44159B 100%);
          -webkit-background-clip:text;background-clip:text;color:transparent;
          font-weight:700;
        }
        .rabtaqr-home .nav-links{display:flex;align-items:center;gap:30px;font-size:14.5px;font-weight:500;color:var(--muted);}
        .rabtaqr-home .nav-links a{position:relative;padding:4px 0;transition:color .2s ease;}
        .rabtaqr-home .nav-links a::after{
          content:"";position:absolute;left:0;bottom:-2px;width:0;height:1.5px;
          background:var(--brass);transition:width .3s cubic-bezier(.2,.8,.2,1);
        }
        .rabtaqr-home .nav-links a:hover{color:var(--text);}
        .rabtaqr-home .nav-links a:hover::after{width:100%;}
        .rabtaqr-home .nav-cta{display:flex;align-items:center;gap:14px;}
        .rabtaqr-home .nav-toggle{display:none;background:none;border:none;padding:8px;}
        @media (max-width:860px){
          .rabtaqr-home .nav-links{display:none;}
          .rabtaqr-home .nav-toggle{display:flex;}
        }

        /* ---------- HERO ---------- */
        .rabtaqr-home .hero{
          background:radial-gradient(130% 150% at 12% 0%, #4B1A9E 0%, #180B33 55%);
          color:#fff;
          position:relative;
          overflow:hidden;
          border-radius:0 0 40px 40px;
        }
        .rabtaqr-home .hero::before{
          content:"";
          position:absolute;inset:0;
          background-image:radial-gradient(rgba(255,255,255,0.055) 1px, transparent 1px);
          background-size:14px 14px;
          mask-image:radial-gradient(ellipse 70% 60% at 30% 20%, black, transparent 75%);
          pointer-events:none;
        }
        .rabtaqr-home .hero .wrap{
          position:relative;
          padding:76px 28px 96px;
          display:grid;
          grid-template-columns:1.05fr 0.95fr;
          gap:56px;
          align-items:center;
        }
        @media (max-width:940px){
          .rabtaqr-home .hero .wrap{grid-template-columns:1fr;padding-top:52px;padding-bottom:56px;}
        }
        .rabtaqr-home .hero-copy h1{
          font-family:var(--font-display);
          font-weight:600;
          font-size:clamp(34px,5vw,58px);
          line-height:1.04;
          margin:18px 0 20px;
        }
        .rabtaqr-home .hero-copy h1 em{
          font-style:normal;
          color:var(--brass-light);
        }
        .rabtaqr-home .hero-copy p{
          font-size:17px;
          color:var(--muted-on-ink);
          max-width:480px;
          margin:0 0 30px;
        }
        .rabtaqr-home .hero-ctas{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:26px;}
        .rabtaqr-home .hero-proof{
          font-family:var(--font-mono);
          font-size:12.5px;
          color:var(--muted-on-ink);
          letter-spacing:0.02em;
          display:flex;flex-wrap:wrap;gap:8px 18px;
        }
        .rabtaqr-home .hero-proof span{position:relative;padding-left:14px;}
        .rabtaqr-home .hero-proof span::before{content:"•";position:absolute;left:0;color:var(--brass);}

        @keyframes riseIn{
          from{opacity:0;transform:translateY(18px);}
          to{opacity:1;transform:translateY(0);}
        }
        .rabtaqr-home .hero-copy .eyebrow,
        .rabtaqr-home .hero-copy h1,
        .rabtaqr-home .hero-copy p,
        .rabtaqr-home .hero-copy .hero-ctas,
        .rabtaqr-home .hero-copy .hero-proof{
          opacity:0;
          animation:riseIn .8s cubic-bezier(.2,.8,.2,1) forwards;
        }
        .rabtaqr-home .hero-copy .eyebrow{animation-delay:.05s;}
        .rabtaqr-home .hero-copy h1{animation-delay:.16s;}
        .rabtaqr-home .hero-copy p{animation-delay:.30s;}
        .rabtaqr-home .hero-copy .hero-ctas{animation-delay:.42s;}
        .rabtaqr-home .hero-copy .hero-proof{animation-delay:.54s;}
        .rabtaqr-home .demo{
          animation:riseIn 1s cubic-bezier(.2,.8,.2,1) .38s forwards;
          opacity:0;
        }
        @media (prefers-reduced-motion: reduce){
          .rabtaqr-home .hero-copy .eyebrow,.rabtaqr-home .hero-copy h1,.rabtaqr-home .hero-copy p,.rabtaqr-home .hero-copy .hero-ctas,.rabtaqr-home .hero-copy .hero-proof,.rabtaqr-home .demo{
            opacity:1;animation:none;
          }
        }

        .rabtaqr-home .demo{
          background:var(--ink-soft);
          border:1px solid var(--line-on-ink);
          border-radius:var(--radius-lg);
          padding:28px;
        }
        .rabtaqr-home .demo-top{
          display:flex;align-items:center;justify-content:space-between;
          margin-bottom:22px;
        }
        .rabtaqr-home .demo-label{font-family:var(--font-mono);font-size:12px;letter-spacing:0.1em;color:var(--muted-on-ink);text-transform:uppercase;}
        .rabtaqr-home .demo-stage{
          background:var(--ink);
          border-radius:18px;
          padding:26px 22px;
          border:1px solid var(--line-on-ink);
        }
        .rabtaqr-home .demo-row{display:block;}
        .rabtaqr-home .demo-video{
          position:relative;
          width:100%;
          aspect-ratio:16/9;
          border-radius:14px;
          overflow:hidden;
          margin-bottom:20px;
          background:#000;
          border:1px solid var(--line-on-ink);
          isolation:isolate;
        }
        .rabtaqr-home .demo-video video{
          width:100%;height:100%;
          object-fit:cover;
          display:block;
        }
        .rabtaqr-home .demo-video::after{
          content:"";position:absolute;inset:0;pointer-events:none;
          background:linear-gradient(180deg, rgba(24,11,51,0) 55%, rgba(24,11,51,0.55) 100%);
        }
        .rabtaqr-home .demo-video-badge{
          position:absolute;left:10px;bottom:10px;z-index:1;
          display:flex;align-items:center;gap:6px;
          font-family:var(--font-mono);font-size:10.5px;letter-spacing:0.08em;
          color:#fff;text-transform:uppercase;
          background:rgba(24,11,51,0.55);
          border:1px solid rgba(255,255,255,0.18);
          padding:4px 8px;border-radius:20px;
          backdrop-filter:blur(4px);
        }
        .rabtaqr-home .demo-video-badge .dot{width:6px;height:6px;border-radius:50%;background:var(--brass-light);box-shadow:0 0 6px 1px rgba(178,124,255,0.9);}
        .rabtaqr-home .num-line{
          font-family:var(--font-mono);
          font-size:19px;
          letter-spacing:0.04em;
          color:#fff;
          display:flex;gap:2px;
        }
        .rabtaqr-home .num-line span{transition:color .35s ease, filter .35s ease;}
        .rabtaqr-home .num-line span.masked{color:var(--brass-light);filter:blur(0.2px);}
        .rabtaqr-home .demo-sub{font-size:12.5px;color:var(--muted-on-ink);margin-top:6px;font-family:var(--font-mono);}
        .rabtaqr-home .demo-result{
          margin-top:18px;
          display:flex;align-items:center;gap:10px;
          padding:12px 14px;
          background:rgba(178,63,214,0.16);
          border:1px solid rgba(178,63,214,0.4);
          border-radius:12px;
          font-size:13.5px;
          color:#E6D9FF;
          opacity:0;
          transform:translateY(6px);
          transition:opacity .4s ease, transform .4s ease;
        }
        .rabtaqr-home .demo-result.show{opacity:1;transform:translateY(0);}
        .rabtaqr-home .demo-result .dot{width:8px;height:8px;border-radius:50%;background:var(--teal-light);flex:none;
          box-shadow:0 0 0 4px rgba(178,63,214,0.25);}
        .rabtaqr-home .demo-replay{
          margin-top:20px;width:100%;
          background:transparent;border:1px dashed var(--line-on-ink);
          color:var(--muted-on-ink);border-radius:10px;padding:10px;font-size:13px;
          transition:border-color .2s ease, color .2s ease;
        }
        .rabtaqr-home .demo-replay:hover{border-color:var(--brass-light);color:#fff;}

        /* ---------- TRUST BAR ---------- */
        .rabtaqr-home .trust{padding:52px 0;border-bottom:1px solid var(--line);}
        .rabtaqr-home .trust .wrap{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;text-align:center;}
        @media (max-width:700px){.rabtaqr-home .trust .wrap{grid-template-columns:1fr;gap:28px;}}
        .rabtaqr-home .trust-stat{opacity:0;transform:translateY(14px);transition:opacity .6s ease, transform .6s ease;}
        .rabtaqr-home .trust-stat.in-view{opacity:1;transform:translateY(0);}
        .rabtaqr-home .trust-num{font-family:var(--font-display);font-size:36px;font-weight:600;color:var(--teal);font-variant-numeric:tabular-nums;}
        .rabtaqr-home .trust .wrap>div:nth-child(2) .trust-num{color:var(--brass-deep);}
        .rabtaqr-home .trust .wrap>div:nth-child(3) .trust-num{color:#8A1F7F;}
        .rabtaqr-home .trust-label{font-size:13.5px;color:var(--muted);margin-top:4px;}

        /* ---------- SECTION HEADERS ---------- */
        .rabtaqr-home section{padding:96px 0;}
        .rabtaqr-home .sec-head{max-width:600px;margin-bottom:56px;}
        .rabtaqr-home .sec-head h2{font-size:clamp(26px,3.4vw,38px);margin:14px 0 14px;font-weight:600;}
        .rabtaqr-home .sec-head p{color:var(--muted);font-size:16px;margin:0;}

        .rabtaqr-home .reveal{opacity:0;transform:translateY(18px);transition:opacity .7s cubic-bezier(.2,.8,.2,1), transform .7s cubic-bezier(.2,.8,.2,1);}
        .rabtaqr-home .reveal.in-view{opacity:1;transform:translateY(0);}
        .rabtaqr-home .reveal-delay-1.in-view{transition-delay:.1s;}
        .rabtaqr-home .reveal-delay-2.in-view{transition-delay:.2s;}

        /* ---------- HOW IT WORKS: ticket stubs ---------- */
        .rabtaqr-home .stub-row{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;}
        @media (max-width:860px){.rabtaqr-home .stub-row{grid-template-columns:1fr;}}
        .rabtaqr-home .stub{
          position:relative;
          background:var(--kraft);
          border-radius:14px;
          padding:0;
          display:flex;
          box-shadow:0 14px 30px -18px rgba(16,19,26,0.35);
          opacity:0; transform:translateY(16px);
          transition:opacity .6s ease, transform .6s ease;
        }
        .rabtaqr-home .stub.in-view{opacity:1;transform:translateY(0);}
        .rabtaqr-home .stub-tab{
          width:64px;flex:none;
          display:flex;align-items:center;justify-content:center;
          font-family:var(--font-mono);font-weight:600;font-size:15px;
          color:#3B2E8C;
          position:relative;
        }
        .rabtaqr-home .stub-tab span{writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:0.08em;}
        .rabtaqr-home .stub-tab::after{
          content:"";position:absolute;right:0;top:0;bottom:0;width:0;
          border-right:2px dashed rgba(59,46,140,0.35);
        }
        .rabtaqr-home .stub-notch-top, .rabtaqr-home .stub-notch-bottom{
          content:"";position:absolute;left:64px;width:16px;height:16px;
          background:var(--paper);border-radius:50%;
          transform:translateX(-50%);
        }
        .rabtaqr-home .stub-notch-top{top:-8px;}
        .rabtaqr-home .stub-notch-bottom{bottom:-8px;}
        .rabtaqr-home .stub-body{padding:26px 22px 24px;}
        .rabtaqr-home .stub-body h3{font-size:18px;margin-bottom:8px;}
        .rabtaqr-home .stub-body p{margin:0;font-size:14.5px;color:#33266E;}
        .rabtaqr-home .stub-icon{width:30px;height:30px;margin-bottom:14px;color:#3B2E8C;}

        .rabtaqr-home .stub:nth-child(2){background:#F0E0FF;}
        .rabtaqr-home .stub:nth-child(2) .stub-tab{color:#5B1F91;}
        .rabtaqr-home .stub:nth-child(2) .stub-tab::after{border-right-color:rgba(91,31,145,0.35);}
        .rabtaqr-home .stub:nth-child(2) .stub-body p{color:#4E1A7D;}
        .rabtaqr-home .stub:nth-child(2) .stub-icon{color:#5B1F91;}

        .rabtaqr-home .stub:nth-child(3){background:#FBE0FA;}
        .rabtaqr-home .stub:nth-child(3) .stub-tab{color:#7A1F72;}
        .rabtaqr-home .stub:nth-child(3) .stub-tab::after{border-right-color:rgba(122,31,114,0.35);}
        .rabtaqr-home .stub:nth-child(3) .stub-body p{color:#6B1A62;}
        .rabtaqr-home .stub:nth-child(3) .stub-icon{color:#7A1F72;}

        /* ---------- FEATURES ---------- */
        .rabtaqr-home .feat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;}
        @media (max-width:940px){.rabtaqr-home .feat-grid{grid-template-columns:repeat(2,1fr);}}
        @media (max-width:560px){.rabtaqr-home .feat-grid{grid-template-columns:1fr;}}
        .rabtaqr-home .feat{
          background:#fff;
          border:1px solid var(--line);
          border-radius:var(--radius-md);
          padding:26px 22px;
          opacity:0; transform:translateY(16px);
          transition:opacity .6s ease, transform .6s ease;
        }
        .rabtaqr-home .feat.in-view{opacity:1;transform:translateY(0);}
        .rabtaqr-home .feat-icon{
          width:42px;height:42px;border-radius:12px;
          background:rgba(91,63,214,0.12);color:var(--teal);
          display:flex;align-items:center;justify-content:center;
          margin-bottom:16px;
        }
        .rabtaqr-home .feat-icon svg{width:22px;height:22px;}
        .rabtaqr-home .feat:nth-child(2) .feat-icon{background:rgba(139,63,232,0.12);color:var(--brass-deep);}
        .rabtaqr-home .feat:nth-child(3) .feat-icon{background:rgba(178,63,214,0.12);color:#8A1F7F;}
        .rabtaqr-home .feat:nth-child(4) .feat-icon{background:rgba(75,26,158,0.14);color:var(--teal-deep);}
        .rabtaqr-home .feat h3{font-size:16.5px;margin-bottom:8px;}
        .rabtaqr-home .feat p{margin:0;font-size:14px;color:var(--muted);}

        /* ---------- PRODUCT / PRICING ---------- */
        .rabtaqr-home .product{background:var(--paper-dim);border-radius:40px;}
        .rabtaqr-home .price-row{display:grid;grid-template-columns:1fr 1fr;gap:24px;}
        @media (max-width:860px){.rabtaqr-home .price-row{grid-template-columns:1fr;}}
        .rabtaqr-home .price-card{
          background:#fff;border:1px solid var(--line);border-radius:var(--radius-lg);
          padding:34px 30px;position:relative;
          display:flex;flex-direction:column;
          transition:transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease, border-color .35s ease;
        }
        .rabtaqr-home .price-card:hover{transform:translateY(-6px);box-shadow:0 24px 44px -28px rgba(24,11,51,0.35);}
        .rabtaqr-home .price-card.featured{
          border:2px solid transparent;
          background:
            linear-gradient(#fff,#fff) padding-box,
            linear-gradient(120deg,var(--brass) 0%,var(--teal-light) 50%,var(--brass-deep) 100%) border-box;
          box-shadow:0 20px 40px -24px rgba(139,63,232,0.5);
          background-size:100% 100%, 220% 220%;
          animation:borderFlow 7s ease infinite;
        }
        .rabtaqr-home .price-card.featured:hover{transform:translateY(-6px);box-shadow:0 28px 52px -26px rgba(139,63,232,0.55);}
        @keyframes borderFlow{
          0%,100%{background-position:0% 0%, 0% 50%;}
          50%{background-position:0% 0%, 100% 50%;}
        }
        @media (prefers-reduced-motion: reduce){.rabtaqr-home .price-card.featured{animation:none;}}
        .rabtaqr-home .price-tag{
          position:absolute;top:-13px;right:26px;
          background:var(--brass);color:#fff;font-family:var(--font-mono);
          font-size:11.5px;letter-spacing:0.08em;text-transform:uppercase;
          padding:6px 12px;border-radius:999px;
        }
        .rabtaqr-home .price-card h3{font-size:19px;margin-bottom:6px;}
        .rabtaqr-home .price-card .price{font-family:var(--font-display);font-size:34px;font-weight:700;margin:10px 0 4px;}
        .rabtaqr-home .price-card .price small{font-family:var(--font-body);font-size:14px;font-weight:500;color:var(--muted);}
        .rabtaqr-home .price-card .desc{color:var(--muted);font-size:14px;margin-bottom:22px;}
        .rabtaqr-home .price-list{list-style:none;margin:0 0 26px;padding:0;display:flex;flex-direction:column;gap:11px;}
        .rabtaqr-home .price-list li{display:flex;gap:10px;align-items:flex-start;font-size:14.5px;}
        .rabtaqr-home .price-list svg{width:17px;height:17px;flex:none;margin-top:2px;color:var(--teal);}
        .rabtaqr-home .price-card .btn{margin-top:auto;}

        .rabtaqr-home .tag-object{
          margin-top:56px;
          display:grid;grid-template-columns:0.9fr 1.1fr;gap:48px;align-items:center;
        }
        @media (max-width:860px){.rabtaqr-home .tag-object{grid-template-columns:1fr;}}
        .rabtaqr-home .tag-visual{
          background:var(--ink);border-radius:26px;padding:40px;
          display:flex;align-items:center;justify-content:center;
        }
        .rabtaqr-home .plate{
          width:100%;max-width:260px;aspect-ratio:1/1.35;
          background:linear-gradient(160deg,#f4f1e9,#e7e1d0);
          border-radius:20px;position:relative;
          display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
          box-shadow:inset 0 0 0 1px rgba(0,0,0,0.06), 0 24px 40px -20px rgba(0,0,0,0.5);
        }
        .rabtaqr-home .plate .bolt{position:absolute;width:9px;height:9px;border-radius:50%;background:#b9b2a0;box-shadow:inset 0 1px 2px rgba(0,0,0,0.3);}
        .rabtaqr-home .plate .bolt.tl{top:14px;left:14px;} .rabtaqr-home .plate .bolt.tr{top:14px;right:14px;}
        .rabtaqr-home .plate .bolt.bl{bottom:14px;left:14px;} .rabtaqr-home .plate .bolt.br{bottom:14px;right:14px;}
        .rabtaqr-home .plate .plate-qr{width:88px;height:88px;background:var(--ink);border-radius:10px;
          display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(6,1fr);padding:8px;gap:2px;}
        .rabtaqr-home .plate .plate-qr i{background:#f4f1e9;border-radius:1px;}
        .rabtaqr-home .plate .plate-qr i:nth-child(5n+2){background:transparent;}
        .rabtaqr-home .plate .plate-qr i:nth-child(3n+1){background:transparent;}
        .rabtaqr-home .plate .plate-word{font-family:var(--font-mono);font-weight:600;letter-spacing:0.12em;color:#3a3324;font-size:12.5px;text-transform:uppercase;}

        .rabtaqr-home .tag-copy h3{font-size:22px;margin-bottom:14px;}
        .rabtaqr-home .tag-copy p{color:var(--muted);font-size:15px;margin-bottom:20px;max-width:440px;}
        .rabtaqr-home .spec-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 24px;font-size:13.5px;}
        .rabtaqr-home .spec-grid div{border-top:1px solid var(--line);padding-top:10px;}
        .rabtaqr-home .spec-grid b{display:block;font-family:var(--font-mono);color:var(--muted);font-size:11.5px;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:4px;}

        /* ---------- CTA BANNER ---------- */
        .rabtaqr-home .cta-banner{
          background:linear-gradient(135deg,#8F3CFC 0%,#6924CC 50%,#44159B 100%);
          background-size:180% 180%;
          animation:ctaFlow 10s ease infinite;
          color:#fff;border-radius:40px;
          text-align:center;
        }
        @keyframes ctaFlow{
          0%,100%{background-position:0% 50%;}
          50%{background-position:100% 50%;}
        }
        @media (prefers-reduced-motion: reduce){.rabtaqr-home .cta-banner{animation:none;}}
        .rabtaqr-home .cta-banner h2{font-size:clamp(26px,3.6vw,40px);max-width:640px;margin:0 auto 18px;}
        .rabtaqr-home .cta-banner p{color:#E6D9FF;margin:0 0 30px;}
        .rabtaqr-home .cta-banner .btn-brass{box-shadow:0 10px 24px -10px rgba(0,0,0,0.4);}

        /* ---------- FAQ ---------- */
        .rabtaqr-home .faq-list{max-width:760px;}
        .rabtaqr-home .faq-item{border-bottom:1px solid var(--line);}
        .rabtaqr-home .faq-q{
          width:100%;text-align:left;background:none;border:none;
          padding:22px 0;display:flex;align-items:center;justify-content:space-between;
          font-family:var(--font-display);font-size:16.5px;font-weight:600;color:var(--text);
        }
        .rabtaqr-home .faq-q svg{width:18px;height:18px;flex:none;transition:transform .25s ease;color:var(--muted);}
        .rabtaqr-home .faq-item.open .faq-q svg{transform:rotate(45deg);}
        .rabtaqr-home .faq-a{max-height:0;overflow:hidden;transition:max-height .3s ease;}
        .rabtaqr-home .faq-a p{margin:0 0 22px;color:var(--muted);font-size:14.5px;max-width:640px;}
        .rabtaqr-home .faq-item.open .faq-a{max-height:220px;}

        /* ---------- FOOTER ---------- */
        .rabtaqr-home footer{background:var(--ink);color:var(--muted-on-ink);padding:64px 0 32px;margin-top:20px;}
        .rabtaqr-home .foot-top{display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:40px;padding-bottom:48px;border-bottom:1px solid var(--line-on-ink);}
        @media (max-width:800px){.rabtaqr-home .foot-top{grid-template-columns:1fr 1fr;}}
        .rabtaqr-home .foot-brand .brand{color:#fff;margin-bottom:12px;}
        .rabtaqr-home .foot-brand .brand-word{color:#fff;}
        .rabtaqr-home .foot-brand p{max-width:280px;font-size:13.5px;}
        .rabtaqr-home .foot-col h4{font-family:var(--font-mono);font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#fff;margin:0 0 16px;}
        .rabtaqr-home .foot-col a{display:block;font-size:14px;margin-bottom:11px;color:var(--muted-on-ink);}
        .rabtaqr-home .foot-col a:hover{color:#fff;}
        .rabtaqr-home .foot-bottom{display:flex;justify-content:space-between;align-items:center;padding-top:26px;font-size:12.5px;flex-wrap:wrap;gap:12px;}
        .rabtaqr-home .foot-social{display:flex;gap:14px;}
        .rabtaqr-home .foot-social svg{width:16px;height:16px;color:var(--muted-on-ink);}
        .rabtaqr-home .foot-social svg:hover{color:#fff;}
      `}</style>

      <div className="rabtaqr-home">
        <header className="nav">
          <div className="wrap">
            <Link href="/" className="brand">
              <img className="brand-icon" src="/assets/rabtaqr-icon.png" alt="RabtaQR" />
              <span className="brand-word">Rabta<span className="brand-accent">QR</span></span>
            </Link>
            <nav className="nav-links">
              <a href="#how">How it works</a>
              <a href="#features">Features</a>
              <a href="#tag">The tag</a>
              <a href="#faq">FAQ</a>
            </nav>
            <div className="nav-cta">
              <Link href="/login" className="btn btn-outline btn-sm">Log in</Link>
              <Link href="/register" className="btn btn-brass btn-sm">Get your tag</Link>
            </div>
            <button className="nav-toggle" aria-label="Menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </header>

        <section className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <span className="eyebrow">Privacy-first vehicle contact</span>
              <h1>Give out a number.<br /><em>Not your number.</em></h1>
              <p>Stick a RabtaQR tag on your car, bike, or gate. Anyone who needs to reach you scans it and calls, texts, or messages in seconds — through a masked line that never shows your real number.</p>
              <div className="hero-ctas">
                <Link href="/register" className="btn btn-brass">Get your tag</Link>
                <a href="#how" className="btn btn-outline-light">See how scanning works</a>
              </div>
              <div className="hero-proof">
                <span>Made for Pakistan</span>
                <span>~12 sec to first message</span>
                <span>Cancel or reassign anytime</span>
              </div>
            </div>

            <div className="demo">
              <div className="demo-top">
                <span className="demo-label">Live preview</span>
                <span className="demo-label" id="demoState">scanning…</span>
              </div>
              <div className="demo-stage">
                <div className="demo-video">
                  <video id="demoVideoEl" autoPlay muted loop playsInline preload="auto" poster="/assets/rabtaqr-scan-poster.jpg">
                    <source src="/assets/rabtaqr-scan-demo.mp4" type="video/mp4" />
                  </video>
                  <span className="demo-video-badge"><span className="dot"></span>Tag on windshield</span>
                </div>
                <div className="demo-row">
                  <div>
                    <div className="num-line" id="numLine"></div>
                    <div className="demo-sub">real number · never shown to the caller</div>
                  </div>
                </div>
                <div className="demo-result" id="demoResult">
                  <span className="dot"></span>
                  Masked call connected — your number stayed off the line.
                </div>
              </div>
              <button className="demo-replay" id="replayBtn">↺ Replay the scan</button>
            </div>
          </div>
        </section>

        <section className="trust">
          <div className="wrap">
            <div className="trust-stat">
              <div className="trust-num" data-count-to="82000" data-suffix="+" data-format="comma">0</div>
              <div className="trust-label">Tags on the road today</div>
            </div>
            <div className="trust-stat">
              <div className="trust-num" data-count-to="11" data-suffix=" sec">0</div>
              <div className="trust-label">Average time to first message</div>
            </div>
            <div className="trust-stat">
              <div className="trust-num" data-count-to="4.8" data-suffix=" / 5" data-decimals="1">0</div>
              <div className="trust-label">Rated by vehicle owners</div>
            </div>
          </div>
        </section>

        <section id="how">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">How it works</span>
              <h2>Three stubs. One scan. Zero exposure.</h2>
              <p>Every tag works like a claim ticket — the part someone else holds never tells them anything about you.</p>
            </div>
            <div className="stub-row">
              <div className="stub">
                <div className="stub-tab"><span>No. 01</span></div>
                <div className="stub-notch-top"></div><div className="stub-notch-bottom"></div>
                <div className="stub-body">
                  <svg className="stub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 14h3v3h-3zM20 14v7M14 20h7" /></svg>
                  <h3>Someone scans</h3>
                  <p>Any phone camera opens the tag page — no app, no account, no login for the person reaching you.</p>
                </div>
              </div>
              <div className="stub">
                <div className="stub-tab"><span>No. 02</span></div>
                <div className="stub-notch-top"></div><div className="stub-notch-bottom"></div>
                <div className="stub-body">
                  <svg className="stub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M21 11.5a8.5 8.5 0 0 1-12.36 7.58L3 20l1.08-5.5A8.5 8.5 0 1 1 21 11.5z" /></svg>
                  <h3>They reach out</h3>
                  <p>A WhatsApp or SMS message opens right from the tag page — nothing to install on their end.</p>
                </div>
              </div>
              <div className="stub">
                <div className="stub-tab"><span>No. 03</span></div>
                <div className="stub-notch-top"></div><div className="stub-notch-bottom"></div>
                <div className="stub-body">
                  <svg className="stub-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 3l8 4v5c0 5-3.4 8.4-8 9-4.6-.6-8-4-8-9V7z" /><path d="M9.5 12l1.8 1.8L15 10" /></svg>
                  <h3>You stay private</h3>
                  <p>The message reaches you over a masked line. Your real number never appears anywhere in the chain.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Beyond the scan</span>
              <h2>The tag does more once it&apos;s on your window.</h2>
              <p>Four small tools that ride along with every RabtaQR tag, aimed at the moments people actually need them.</p>
            </div>
            <div className="feat-grid">
              <div className="feat">
                <div className="feat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M6 4h9l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" /><path d="M9 12h6M9 16h6M9 8h3" /></svg></div>
                <h3>Glovebox</h3>
                <p>Registration, insurance, and token tax receipts live behind an OTP wall — pull them up on your phone when someone official asks.</p>
              </div>
              <div className="feat">
                <div className="feat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M12 2l1.8 4.4L18 8l-4.2 1.6L12 14l-1.8-4.4L6 8l4.2-1.6z" /><path d="M5 17l.9 2.1L8 20l-2.1.9L5 23l-.9-2.1L2 20l2.1-.9z" /></svg></div>
                <h3>SOS relay</h3>
                <p>Add one emergency contact who&apos;s pinged automatically if a scan carries an urgent tag, like &quot;accident&quot; or &quot;blocked&quot;.</p>
              </div>
              <div className="feat">
                <div className="feat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2" /></svg></div>
                <h3>Gate log</h3>
                <p>Every scan is timestamped and roughly located, so you always know who tried to reach you, and when.</p>
              </div>
              <div className="feat">
                <div className="feat-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg></div>
                <h3>Renewal nudges</h3>
                <p>A quiet reminder before your token tax or insurance is about to lapse — nothing to configure.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="product" id="tag">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Pricing</span>
              <h2>One tag. Two ways to run it.</h2>
              <p>The tag itself is a one-time purchase. Pro just turns on more of what the tag can already see.</p>
            </div>
            <div className="price-row">
              <div className="price-card featured reveal reveal-delay-1">
                <span className="price-tag">Most reassigned</span>
                <h3>Tag + Pro</h3>
                <div className="desc">For anyone who wants the full log, not just the messages.</div>
                <div className="price">Rs. — <small>+ Rs. —/mo</small></div>
                <ul className="price-list">
                  <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>Everything in the base tag</li>
                  <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>Unlimited Glovebox documents</li>
                  <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>SOS relay + Gate log analytics</li>
                  <li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5" /></svg>Priority WhatsApp/SMS routing</li>
                </ul>
                <Link href="/register" className="btn btn-brass">Get Tag + Pro</Link>
              </div>
            </div>

            <div className="tag-object reveal">
              <div className="tag-visual">
                <div className="plate">
                  <span className="bolt tl"></span><span className="bolt tr"></span><span className="bolt bl"></span><span className="bolt br"></span>
                  <div className="plate-qr">
                    <i></i><i></i><i></i><i></i><i></i><i></i>
                    <i></i><i></i><i></i><i></i><i></i><i></i>
                    <i></i><i></i><i></i><i></i><i></i><i></i>
                    <i></i><i></i><i></i><i></i><i></i><i></i>
                    <i></i><i></i><i></i><i></i><i></i><i></i>
                    <i></i><i></i><i></i><i></i><i></i><i></i>
                  </div>
                  <div className="plate-word">Scan to reach owner</div>
                </div>
              </div>
              <div className="tag-copy">
                <h3>Built to live outside, for years</h3>
                <p>The tag is a single sealed sticker — no battery, no pairing, nothing to charge. It survives sun, rain, and the occasional car wash without fading or lifting.</p>
                <div className="spec-grid">
                  <div><b>Material</b>Weatherproof vinyl</div>
                  <div><b>Chip</b>Printed QR code</div>
                  <div><b>Power</b>None needed — fully passive</div>
                  <div><b>Fit</b>Glass, metal, or painted plastic</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="cta-banner">
          <div className="wrap reveal">
            <h2>Stop handing your number to strangers in a parking lot.</h2>
            <p>Digital QR ready instantly · Physical tag ships in 2–4 days</p>
            <Link href="/register" className="btn btn-brass">Get your tag</Link>
          </div>
        </section>

        <section id="faq">
          <div className="wrap">
            <div className="sec-head">
              <span className="eyebrow">Questions</span>
              <h2>Before you scan one</h2>
            </div>
            <div className="faq-list">
              <div className="faq-item">
                <button className="faq-q">Do people need an app to reach me?
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                </button>
                <div className="faq-a"><p>No. Any phone camera opens the tag page directly in the browser — they can message you straight from there.</p></div>
              </div>
              <div className="faq-item">
                <button className="faq-q">Can the person scanning see my real number?
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                </button>
                <div className="faq-a"><p>Never. Every message is relayed through a masked WhatsApp/SMS line tied only to your tag, not your SIM.</p></div>
              </div>
              <div className="faq-item">
                <button className="faq-q">What happens if I sell the vehicle?
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                </button>
                <div className="faq-a"><p>Reassign the tag to a new vehicle in one tap. The old vehicle&apos;s tag stops forwarding to you immediately.</p></div>
              </div>
              <div className="faq-item">
                <button className="faq-q">Does scanning work without internet?
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>
                </button>
                <div className="faq-a"><p>Yes — the tag itself is just a printed QR code, so scanning works offline. The message then reaches you over the normal mobile network.</p></div>
              </div>
            </div>
          </div>
        </section>

        <footer>
          <div className="wrap">
            <div className="foot-top">
              <div className="foot-brand">
                <div className="brand">
                  <img className="brand-icon" src="/assets/rabtaqr-icon.png" alt="RabtaQR" />
                  <span className="brand-word">Rabta<span className="brand-accent">QR</span></span>
                </div>
                <p>A scannable tag that lets people reach you without ever seeing your number. Designed for cars, bikes, and gates.</p>
              </div>
              <div className="foot-col">
                <h4>Product</h4>
                <a href="#tag">The tag</a>
                <a href="#features">Features</a>
                <a href="#how">How it works</a>
                <a href="#faq">FAQ</a>
              </div>
              <div className="foot-col">
                <h4>Company</h4>
                <a href="#">About</a>
                <a href="#">Careers</a>
                <a href="#">Resellers</a>
                <a href="#">Blog</a>
              </div>
              <div className="foot-col">
                <h4>Legal</h4>
                <a href="#">Privacy policy</a>
                <a href="#">Terms</a>
                <a href="#">Refunds</a>
                <a href="#">Shipping</a>
              </div>
            </div>
            <div className="foot-bottom">
              <span>© 2026 RabtaQR. All rights reserved.</span>
              <div className="foot-social">
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z" /></svg>
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M23 3a10.9 10.9 0 0 1-3.1.9 5.4 5.4 0 0 0 2.4-3 10.8 10.8 0 0 1-3.4 1.3 5.3 5.3 0 0 0-9.1 4.9A15.1 15.1 0 0 1 1.7 2.2a5.3 5.3 0 0 0 1.7 7.1 5.3 5.3 0 0 1-2.4-.7v.1a5.3 5.3 0 0 0 4.3 5.2 5.3 5.3 0 0 1-2.4.1 5.3 5.3 0 0 0 5 3.7A10.7 10.7 0 0 1 0 19.5a15.1 15.1 0 0 0 8.2 2.4c9.8 0 15.2-8.2 15.2-15.2v-.7A10.9 10.9 0 0 0 23 3z" /></svg>
                <svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2 3.76-2 4 0 4.75 2.6 4.75 6v6.3H17V15.6c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3v6.5H9z" /></svg>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}