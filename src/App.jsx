import { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import barba from '@barba/core';
import { ArrowUpRight, ArrowUp, Copy, Check } from 'lucide-react';

import ThreeScene from './components/ThreeScene';
import CustomCursor from './components/CustomCursor';
import Preloader from './components/Preloader';
import Header from './components/Header';
import Magnetic from './components/Magnetic';
import ProjectArtwork from './components/ProjectArtwork';
import ProjectDetail from './components/ProjectDetail';
import { PROJECTS, CAPABILITIES, ARCHIVE_ITEMS, STATS } from './data/portfolio';

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_WORDS = [
  { text: 'I' },
  { text: 'create' },
  { text: 'thoughtful', accent: true },
  { text: 'digital' },
  { text: 'experiences' },
  { text: 'where' },
  { text: 'design,', accent: true },
  { text: 'motion,' },
  { text: 'and' },
  { text: 'clean', accent: true },
  { text: 'engineering' },
  { text: 'come' },
  { text: 'together' },
  { text: 'to' },
  { text: 'build' },
  { text: 'work' },
  { text: 'that' },
  { text: 'lasts.', accent: true },
];

export default function App() {
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [heroHovered, setHeroHovered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeView, setActiveView] = useState('home'); // 'home' | 'project'
  const [selectedProject, setSelectedProject] = useState(null);
  const [hoveredArchive, setHoveredArchive] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const lenisRef = useRef(null);
  const spotlightRef = useRef(null);
  const scrollProgressRef = useRef(null);
  const curtainPanelRef = useRef(null);
  const curtainLabelRef = useRef(null);
  const homeRef = useRef(null);
  const horizontalSectionRef = useRef(null);
  const horizontalTrackRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const archivePreviewRef = useRef(null);
  const heroSectionRef = useRef(null);
  const isTransitioningRef = useRef(false);

  const emailAddress = 'hello@example.com';

  // Register Barba.js lifecycle hooks for seamless architectural compatibility
  useEffect(() => {
    try {
      if (barba && typeof barba.hooks?.before === 'function' && !window.__barbaInitialized) {
        window.__barbaInitialized = true;
        barba.hooks.before(() => {
          ScrollTrigger.refresh();
        });
      }
    } catch {
      // Barba stays passive when React owns the SPA container transitions
    }
  }, []);

  // Initialize Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.18,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.6,
    });

    lenisRef.current = lenis;

    const onLenisScroll = ({ progress, scroll }) => {
      ScrollTrigger.update();
      setIsScrolled(scroll > 50);
      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.transform = `scaleX(${progress})`;
      }
    };

    lenis.on('scroll', onLenisScroll);

    const tickerFn = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tickerFn);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis.off('scroll', onLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Barba.js-style GSAP Curtain Wipe View Transition
  const runCurtainTransition = useCallback((label, switchFn) => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    const panel = curtainPanelRef.current;
    const text = curtainLabelRef.current;

    if (!panel || !text) {
      switchFn();
      isTransitioningRef.current = false;
      return;
    }

    text.textContent = label;

    const tl = gsap.timeline({
      onComplete: () => {
        isTransitioningRef.current = false;
        ScrollTrigger.refresh();
      },
    });

    tl.set(panel, { transformOrigin: 'bottom' })
      .to(panel, {
        scaleY: 1,
        duration: 0.55,
        ease: 'expo.inOut',
      })
      .to(
        text,
        {
          opacity: 1,
          duration: 0.25,
          ease: 'power2.out',
        },
        '-=0.22'
      )
      .add(() => {
        switchFn();
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo(0, 0);
        }
      })
      .to(text, {
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
      })
      .set(panel, { transformOrigin: 'top' })
      .to(panel, {
        scaleY: 0,
        duration: 0.62,
        ease: 'expo.inOut',
      });
  }, []);

  const handleOpenProject = useCallback(
    (project) => {
      runCurtainTransition(project.title, () => {
        setSelectedProject(project);
        setActiveView('project');
      });
    },
    [runCurtainTransition]
  );

  const handleBackHome = useCallback(() => {
    runCurtainTransition('HOME', () => {
      setActiveView('home');
      setSelectedProject(null);
    });
  }, [runCurtainTransition]);

  const handleNavigate = useCallback(
    (view, targetHash) => {
      if (view === 'home' && activeView !== 'home') {
        runCurtainTransition('HOME', () => {
          setActiveView('home');
          setSelectedProject(null);
          requestAnimationFrame(() => {
            setTimeout(() => {
              if (targetHash && lenisRef.current) {
                lenisRef.current.scrollTo(targetHash, { offset: -24, duration: 1.1 });
              }
            }, 80);
          });
        });
        return;
      }

      if (targetHash && lenisRef.current) {
        lenisRef.current.scrollTo(targetHash, { offset: -20, duration: 1.15 });
      }
    },
    [activeView, runCurtainTransition]
  );

  const handleNextProject = useCallback(() => {
    if (!selectedProject) return;
    const idx = PROJECTS.findIndex((p) => p.id === selectedProject.id);
    const next = PROJECTS[(idx + 1) % PROJECTS.length];
    handleOpenProject(next);
  }, [selectedProject, handleOpenProject]);

  // Hero Entrance Animation (runs after Preloader finishes)
  useEffect(() => {
    if (!preloaderDone || activeView !== 'home') return;

    const ctx = gsap.context(() => {
      gsap.from('.hero-line', {
        yPercent: 112,
        duration: 1.05,
        stagger: 0.1,
        ease: 'expo.out',
        clearProps: 'transform',
      });

      gsap.from('.hero-fade', {
        y: 24,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        delay: 0.25,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, homeRef);

    return () => ctx.revert();
  }, [preloaderDone, activeView]);

  // Per-Section GSAP ScrollTrigger Animations
  useEffect(() => {
    if (activeView !== 'home') return;

    const ctx = gsap.context(() => {
      // Section 1: Hero subtle parallax fade as user scrolls down
      gsap.to('.hero-center', {
        yPercent: -22,
        opacity: 0.2,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-section',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Section 2: Manifesto word-by-word scroll scrub opacity reveal
      gsap.to('.manifesto-word', {
        opacity: 1,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: {
          trigger: '.manifesto-section',
          start: 'top 74%',
          end: 'center 38%',
          scrub: 0.6,
        },
      });

      // Stat counters animate when entering viewport
      document.querySelectorAll('.stat-number-val').forEach((el) => {
        const endVal = Number(el.getAttribute('data-target') || '0');
        const counter = { val: 0 };
        gsap.to(counter, {
          val: endVal,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.stats-grid',
            start: 'top 82%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = String(Math.round(counter.val));
          },
        });
      });

      // Section 3: Selected Works cards reveal + inner image parallax
      document.querySelectorAll('.work-card').forEach((card) => {
        gsap.from(card, {
          y: 64,
          opacity: 0,
          duration: 0.95,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true,
          },
        });

        const inner = card.querySelector('.work-visual-inner');
        if (inner) {
          gsap.fromTo(
            inner,
            { yPercent: -8 },
            {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }
      });

      // Section 4: Pinned Horizontal Scroll Track
      const track = horizontalTrackRef.current;
      const section = horizontalSectionRef.current;
      if (track && section) {
        const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 96);

        gsap.to(track, {
          x: getScrollAmount,
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(900, track.scrollWidth - window.innerWidth + 240)}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
      }

      // Section 5: Archive row stagger reveal
      gsap.from('.archive-row', {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.archive-list',
          start: 'top 82%',
          once: true,
        },
      });

      // Section 6: Kinetic background text horizontal scroll scrub
      gsap.fromTo(
        '.contact-kinetic-bg',
        { xPercent: 8 },
        {
          xPercent: -28,
          ease: 'none',
          scrollTrigger: {
            trigger: '.contact-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.from('.contact-reveal', {
        y: 44,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: '.contact-section',
          start: 'top 76%',
          once: true,
        },
      });
    }, homeRef);

    return () => ctx.revert();
  }, [activeView]);

  // Velocity-Reactive Infinite Marquee (Osmo-inspired)
  useEffect(() => {
    if (activeView !== 'home') return;
    const track = marqueeTrackRef.current;
    if (!track) return;

    let xPercent = 0;
    let direction = -1;
    let rafId;
    let lastScroll = window.scrollY;
    let velocityBoost = 0;

    const onScroll = () => {
      const current = window.scrollY;
      const delta = current - lastScroll;
      lastScroll = current;
      if (Math.abs(delta) > 0.5) {
        direction = delta > 0 ? -1 : 1;
        velocityBoost = Math.min(Math.abs(delta) * 0.035, 1.4);
      }
    };

    const tick = () => {
      velocityBoost *= 0.92;
      xPercent += (0.045 + velocityBoost * 0.06) * direction;
      if (xPercent <= -50) xPercent = 0;
      if (xPercent >= 0) xPercent = -50;
      track.style.transform = `translate3d(${xPercent}%, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [activeView]);

  // Hero Spotlight Pointer Follow
  const handleHeroMouseMove = (e) => {
    const section = heroSectionRef.current;
    const spot = spotlightRef.current;
    if (!section || !spot) return;
    const rect = section.getBoundingClientRect();
    spot.style.left = `${e.clientX - rect.left}px`;
    spot.style.top = `${e.clientY - rect.top}px`;
  };

  // 3D Card Tilt on Hover
  const handleCardMove = (e) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    gsap.to(card, {
      rotateY: x * 10,
      rotateX: -y * 8,
      transformPerspective: 900,
      duration: 0.4,
      ease: 'power2.out',
    });
  };

  const handleCardLeave = (e) => {
    gsap.to(e.currentTarget, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.7,
      ease: 'elastic.out(1, 0.5)',
    });
  };

  // Osmo Floating Archive Preview Follow
  const handleArchiveMove = (e) => {
    const el = archivePreviewRef.current;
    if (!el) return;
    gsap.to(el, {
      x: e.clientX,
      y: e.clientY,
      duration: 0.42,
      ease: 'power3.out',
    });
  };

  const handleArchiveEnter = (item) => {
    setHoveredArchive(item);
    if (archivePreviewRef.current) {
      gsap.to(archivePreviewRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.35,
        ease: 'expo.out',
      });
    }
  };

  const handleArchiveLeave = () => {
    if (archivePreviewRef.current) {
      gsap.to(archivePreviewRef.current, {
        opacity: 0,
        scale: 0.72,
        duration: 0.28,
        ease: 'power2.in',
      });
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(emailAddress);
    } catch {
      // Fallback ignored in restricted clipboard environments
    }
    setCopiedEmail(true);
    window.dispatchEvent(
      new CustomEvent('cursor:override', { detail: { mode: 'copied', label: 'COPIED!' } })
    );
    setTimeout(() => {
      setCopiedEmail(false);
    }, 1800);
  };

  return (
    <>
      {!preloaderDone && <Preloader onComplete={() => setPreloaderDone(true)} />}

      <div className="grain-overlay" aria-hidden="true" />
      <div ref={scrollProgressRef} className="scroll-progress-line" aria-hidden="true" />

      {/* Interactive Three.js 3D Scene */}
      <ThreeScene heroHovered={heroHovered && activeView === 'home'} />

      {/* Custom Dynamic Cursor */}
      <CustomCursor />

      {/* Barba.js Curtain Wipe Transition */}
      <div className="barba-curtain" aria-hidden="true">
        <div ref={curtainPanelRef} className="barba-curtain-panel">
          <span ref={curtainLabelRef} className="barba-curtain-label">
            LOADING
          </span>
        </div>
      </div>

      {/* Persistent Floating Header */}
      <Header onNavigate={handleNavigate} activeView={activeView} isScrolled={isScrolled} />

      <div className="page-shell">
        {activeView === 'home' ? (
          <main ref={homeRef} data-barba="container" data-barba-namespace="home">
            {/* ── SECTION 1: HERO (3D + Hover Interactive) ── */}
            <section
              id="hero"
              ref={heroSectionRef}
              className="hero-section"
              data-cursor="hero"
              data-cursor-label="EXPLORE 3D"
              onMouseEnter={() => setHeroHovered(true)}
              onMouseLeave={() => setHeroHovered(false)}
              onMouseMove={handleHeroMouseMove}
            >
              <div ref={spotlightRef} className="hero-spotlight" aria-hidden="true" />

              <div className="hero-top-meta hero-fade">
                <span>Your Role / Discipline / Studio</span>
                <div className="hero-tech-tags">
                  {['Design', 'Frontend', '3D Web', 'Motion', 'Strategy', 'Development'].map(
                    (tech) => (
                      <span key={tech} className="hero-tech-tag" data-cursor="pointer">
                        {tech}
                      </span>
                    )
                  )}
                </div>
              </div>

              <div className="hero-center">
                <h1 className="hero-headline">
                  <span className="hero-line-mask">
                    <span className="hero-line">
                      <span className="hero-hover-word">Modern</span>{' '}
                      <span className="serif-accent">work</span>
                    </span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line">
                      in <span className="hero-hover-word">interactive</span>
                    </span>
                  </span>
                  <span className="hero-line-mask">
                    <span className="hero-line">
                      <span className="hero-hover-word">motion.</span>
                    </span>
                  </span>
                </h1>

                <div className="hero-subrow hero-fade">
                  <p className="hero-desc">
                    A general-purpose interactive portfolio template for designers, developers,
                    studios, and creators. Swap in your own story, projects, and links in minutes.
                  </p>

                  <div className="hero-actions">
                    <Magnetic strength={0.22}>
                      <button
                        type="button"
                        className="osmo-btn osmo-btn--solid"
                        onClick={() => handleNavigate('home', '#works')}
                        data-cursor="view"
                        data-cursor-label="WORK"
                      >
                        <span className="osmo-btn-fill" />
                        <span>Selected Works</span>
                        <ArrowUpRight size={15} />
                      </button>
                    </Magnetic>

                    <Magnetic strength={0.22}>
                      <button
                        type="button"
                        className="osmo-btn"
                        onClick={() => handleNavigate('home', '#contact')}
                        data-cursor="pointer"
                      >
                        <span className="osmo-btn-fill" />
                        <span>Let&apos;s Talk</span>
                      </button>
                    </Magnetic>
                  </div>
                </div>
              </div>

              <div className="hero-bottom hero-fade">
                <span>Move pointer to warp 3D core</span>
                <button
                  type="button"
                  className="hero-scroll-cue"
                  onClick={() => handleNavigate('home', '#manifesto')}
                  data-cursor="pointer"
                >
                  <span className="scroll-line-anim" />
                  <span>Scroll to explore</span>
                </button>
              </div>
            </section>

            {/* ── SECTION 2: MANIFESTO / ABOUT (Scroll Scrub Word Reveal) ── */}
            <section id="manifesto" className="section-wrap manifesto-section">
              <div className="section-eyebrow">01 — Manifesto</div>
              <p className="manifesto-text" aria-label="Studio Manifesto">
                {MANIFESTO_WORDS.map((w, i) => (
                  <span
                    key={`${w.text}-${i}`}
                    className={`manifesto-word ${w.accent ? 'is-accent' : ''}`}
                  >
                    {w.text}
                  </span>
                ))}
              </p>

              <div className="stats-grid">
                {STATS.map((stat) => (
                  <div key={stat.label} className="stat-cell">
                    <div className="stat-number">
                      <span className="stat-number-val" data-target={stat.value}>
                        0
                      </span>
                      <span>{stat.suffix}</span>
                    </div>
                    <div className="stat-label">{stat.label}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* ── SECTION 3: SELECTED WORKS (3D Tilt + Parallax + Barba Transition) ── */}
            <section id="works" className="section-wrap works-section">
              <div className="works-header">
                <div>
                  <div className="section-eyebrow">02 — Selected Works</div>
                  <h2 className="section-heading">
                    Featured <em>case studies</em>
                  </h2>
                </div>
                <p className="hero-desc" style={{ maxWidth: '34ch' }}>
                  Hover to tilt in 3D space. Click any project to trigger a Barba.js curtain
                  transition into its case study.
                </p>
              </div>

              <div className="works-grid">
                {PROJECTS.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    className="work-card"
                    data-cursor="view"
                    data-cursor-label="VIEW"
                    onMouseMove={handleCardMove}
                    onMouseLeave={handleCardLeave}
                    onClick={() => handleOpenProject(project)}
                  >
                    <div className="work-visual">
                      <span className="work-tag-float">{project.category}</span>
                      <span className="work-index-float">{project.index}</span>
                      <div className="work-visual-inner">
                        <ProjectArtwork palette={project.palette} variant={project.variant} />
                      </div>
                    </div>

                    <div className="work-meta">
                      <h3 className="work-title">{project.title}</h3>
                      <span className="work-year">{project.year}</span>
                    </div>
                    <p className="work-desc">{project.summary}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* ── SECTION 4: HORIZONTAL PINNED CAPABILITIES ── */}
            <section
              id="capabilities"
              ref={horizontalSectionRef}
              className="horizontal-section"
              data-cursor="drag"
              data-cursor-label="SCROLL →"
            >
              <div className="horizontal-sticky">
                <div className="horizontal-header">
                  <div>
                    <div className="section-eyebrow">03 — Process &amp; Stack</div>
                    <h2 className="section-heading">
                      How it <em>moves</em>
                    </h2>
                  </div>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      letterSpacing: '0.14em',
                      color: 'var(--ink-muted)',
                      textTransform: 'uppercase',
                    }}
                  >
                    Vertical scroll drives horizontal track
                  </span>
                </div>

                <div ref={horizontalTrackRef} className="horizontal-track">
                  {CAPABILITIES.map((cap) => (
                    <article key={cap.num} className="cap-card">
                      <div className="cap-card-glow" aria-hidden="true" />
                      <div>
                        <div className="cap-num">STEP {cap.num}</div>
                        <h3 className="cap-title">{cap.title}</h3>
                        <p className="cap-body">{cap.body}</p>
                      </div>
                      <div className="cap-tools">
                        {cap.tools.map((tool) => (
                          <span key={tool} className="cap-tool">
                            {tool}
                          </span>
                        ))}
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            {/* ── SECTION 5: OSMO MARQUEE & INTERACTIVE ARCHIVE ── */}
            <section
              id="archive"
              className="section-wrap archive-section"
              onMouseMove={handleArchiveMove}
              onMouseLeave={handleArchiveLeave}
            >
              <div className="marquee-wrapper" data-cursor="drag" data-cursor-label="VELOCITY">
                <div ref={marqueeTrackRef} className="marquee-track">
                  {[0, 1].map((dup) => (
                    <div key={dup} style={{ display: 'flex' }}>
                      <span className="marquee-item">
                        Design <span className="marquee-star">✦</span>
                      </span>
                      <span className="marquee-item">
                        <em>Development</em> <span className="marquee-star">✦</span>
                      </span>
                      <span className="marquee-item">
                        Interactive 3D <span className="marquee-star">✦</span>
                      </span>
                      <span className="marquee-item">
                        <em>Motion</em> <span className="marquee-star">✦</span>
                      </span>
                      <span className="marquee-item">
                        Strategy <span className="marquee-star">✦</span>
                      </span>
                      <span className="marquee-item">
                        <em>Craft</em> <span className="marquee-star">✦</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="section-eyebrow">04 — Experiments &amp; Archive</div>
              <div className="archive-list">
                {ARCHIVE_ITEMS.map((item) => (
                  <div
                    key={item.num}
                    className="archive-row"
                    data-cursor="view"
                    data-cursor-label="PREVIEW"
                    onMouseEnter={() => handleArchiveEnter(item)}
                    onMouseLeave={handleArchiveLeave}
                  >
                    <span className="archive-num">{item.num}</span>
                    <span className="archive-name">{item.name}</span>
                    <span className="archive-role">{item.role}</span>
                    <span className="archive-year">{item.year}</span>
                  </div>
                ))}
              </div>

              {/* Floating Cursor Preview Card */}
              <div ref={archivePreviewRef} className="archive-preview-float" aria-hidden="true">
                {hoveredArchive && (
                  <ProjectArtwork
                    palette={hoveredArchive.palette}
                    variant={hoveredArchive.variant}
                  />
                )}
              </div>
            </section>

            {/* ── SECTION 6: CONTACT & FOOTER ── */}
            <section id="contact" className="section-wrap contact-section">
              <div className="contact-kinetic-bg" aria-hidden="true">
                LET&apos;S BUILD SOMETHING UNFORGETTABLE —
              </div>

              <div className="contact-main">
                <div className="section-eyebrow contact-reveal">05 — Start a Project</div>
                <h2 className="contact-heading contact-reveal">
                  Ready to make the web <em>move?</em>
                </h2>

                <Magnetic strength={0.16} className="contact-reveal">
                  <button
                    type="button"
                    className="contact-email-btn"
                    data-cursor={copiedEmail ? 'copied' : 'copy'}
                    data-cursor-label={copiedEmail ? 'COPIED!' : 'COPY'}
                    onClick={handleCopyEmail}
                  >
                    <span>{emailAddress}</span>
                    {copiedEmail ? <Check size={32} /> : <Copy size={28} />}
                  </button>
                </Magnetic>
              </div>

              <footer className="footer-bottom">
                <span>© 2026 Your Name / Brand — Interactive Portfolio Template</span>

                <div className="footer-socials">
                  <a href="#hero" className="footer-social-link" data-cursor="pointer">
                    GitHub
                  </a>
                  <a href="#hero" className="footer-social-link" data-cursor="pointer">
                    X / Twitter
                  </a>
                  <a href="#hero" className="footer-social-link" data-cursor="pointer">
                    LinkedIn
                  </a>
                  <a href="#hero" className="footer-social-link" data-cursor="pointer">
                    Portfolio
                  </a>
                </div>

                <Magnetic strength={0.25}>
                  <button
                    type="button"
                    className="osmo-btn"
                    style={{ padding: '10px 20px' }}
                    onClick={() => handleNavigate('home', '#hero')}
                    data-cursor="pointer"
                  >
                    <span className="osmo-btn-fill" />
                    <span>Top</span>
                    <ArrowUp size={13} />
                  </button>
                </Magnetic>
              </footer>
            </section>
          </main>
        ) : (
          selectedProject && (
            <ProjectDetail
              project={selectedProject}
              onBack={handleBackHome}
              onNext={handleNextProject}
            />
          )
        )}
      </div>
    </>
  );
}
