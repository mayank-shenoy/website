'use client';
import Lanyard from './component/Lanyard-updated';
import { refractive } from "@hashintel/refractive";
import {FaGithub, FaLinkedin, FaOrcid, FaEnvelope, FaArrowRightLong } from 'react-icons/fa6';
import { useEffect, useRef, useState } from 'react';
import './App.css';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger, SplitText, ScrambleTextPlugin } from 'gsap/all';
gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';


function App() {
  const [releaseLanyard, setReleaseLanyard] = useState(false);
  const heroRef = useRef(null);
  const lanyardRef = useRef(null);
  const sidebarRef = useRef(null);
  const titleRef = useRef(null);
  const headerRef = useRef(null);
  const tocRef = useRef(null);
  const footerRef = useRef(null);
  const mainRef = useRef(null);
  
  const cursor = useRef();
  const mouse = useRef({
    x: 0,
    y: 0
  });
  const delayedMouse = useRef({
    x: 0,
    y: 0
  });


  const manageMouseMove = (e) => {
    const { clientX, clientY } = e;
    mouse.current = {x: clientX, y: clientY};
  };

  const lerp = (x, y, t) => x * (1 - t) + y * t;

  // const moveCursor = (x,y) => {
  //   gsap.set(cursor.current, {x, y, xPercent: -50, yPercent: -50});
  // };

  // const animate = () => {
  //   const { x, y } = delayedMouse.current;
  //   delayedMouse.current.x = lerp(x, mouse.current.x, 0.1);
  //   delayedMouse.current.y = lerp(y, mouse.current.y, 0.1);
  //   moveCursor(delayedMouse.current.x, delayedMouse.current.y);
  //   window.requestAnimationFrame(animate);
  // };

  // useEffect(() => {
  //   animate();
  //   window.addEventListener("mousemove", manageMouseMove);
  //   return () => window.removeEventListener("mousemove", manageMouseMove);
  // }, []);


  useGSAP(() => {
    // SMOOTH SCROLL
    const lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    const ticker = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);


    // INTRO HERO ANIMATION
    const lanyard = lanyardRef.current;
    const first = document.getElementById('first');
    const shiftx = first.getBoundingClientRect().width;
    const shifty = first.getBoundingClientRect().height;

    const tl_hero = gsap.timeline();

    tl_hero.fromTo(titleRef.current, {
      x: -0.5 * shiftx,
      y:  shifty,
      opacity: 0,
    }, {
      x: -0.5 * shiftx,
      y: 0,
      opacity: 1,
      duration: 0.75,
      ease: 'back.out',
    })

    tl_hero.to(titleRef.current, {
      x: 0,
      duration: 0.75,
      ease: 'power2.out',
    }, 1);

    const secondSplit = SplitText.create('#second', {
      type: 'words,chars',                      // changed: no spaces in the string
      autoSplit: true,
      onSplit(self) {
        const n = self.chars.length;
        const gap = 0.4 / (n - 2);

        return gsap.from(self.chars, {
          yPercent: 25,
          opacity: 0,
          duration: 3*gap,
          ease: 'power2.out',
          stagger: gap,
          delay: 1.75,
        });
      },
    });

    tl_hero.add(() => {
      setReleaseLanyard(true);
    }, 2.15);

    tl_hero.add(() => {
      lanyard.classList.remove('invisible');
    }, 2.25);


    // HERO TO SIDEBAR ANIMATION
    const link1 = document.getElementById('introduction-link');
    const posY = link1.getBoundingClientRect().top + link1.getBoundingClientRect().height;
    let posPercent = posY / window.innerHeight * 100;

    const headerSplit = new SplitText(headerRef.current, {type: 'chars'});
    gsap.set(headerSplit.chars, { yPercent: 25, opacity: 0});
    gsap.set('.toc > a', { opacity: 0, visibility: 'hidden' });

    const crosshair = tocRef.current.querySelector('.cross-hair');
    gsap.set(crosshair, { opacity: 0 });

    const tl = gsap.timeline({
      scrollTrigger: {
        start: 0,
        end: () => window.innerHeight,
        scrub: true,
        invalidateOnRefresh: true,
        pin: "#introduction", 
        snap: {
          snapTo: 1,
          directional: false,
          inertia: true,
          delay: 0.05,

          ease: "power2.inOut",
        },
      },   
    });

    tl.to(heroRef.current, {
      width: '25%',
      '--pos': '100%',
      '--ht': '2rem',
      '--t': `${posPercent}%`,
      duration: 1,
      ease: 'power2.inOut',
    });

    tl.to(lanyardRef.current, {
      top: '-100%',
      duration: 0.5,
      ease: 'expo.in',
    }, 0.25);

    const tl2 = gsap.timeline({ paused: true });
    tl2.to(headerSplit.chars, {
      yPercent: 0,
      opacity: 1,
      duration: 3*0.25/13,
      ease: 'power2.out',
      stagger: 0.25/13,
      visibility: 'visible',
    }, 0);

    gsap.utils.toArray(".toc > a.scramble").forEach((link, i) => {
      const originalText = link.textContent.trim();

      tl2.to(link, {
        scrambleText: {
          text: originalText,
          revealDelay: 0.1,
          chars: "upperAndLowerCase",
        },
        opacity: 1,
        visibility: 'visible',
        duration: 0.25,
        ease: 'none',
      }, 0.35 + i*0.15);
    });

    tl2.to(crosshair, { 
      opacity: 1, 
      duration: 0.25, 
      ease: 'power2.out' 
    }, 
    0.35);

    tl2.from(footerRef.current, {
      yPercent: 25,
      opacity: 0,
      visibility: 'hidden',
      duration: 0.25,
      ease: 'power2.out',
    },0);

    ScrollTrigger.create({
      start: () => window.innerHeight*0.75,
      end: 'max',
      invalidateOnRefresh: true,
      onEnter: () => tl2.timeScale(1).play(),
      onLeaveBack: () => tl2.timeScale(8).reverse(),
    });


    // RESEARCH CAROUSEL ANIMATION
    const carousel1 = document.querySelector('#carousel-1');
    const carouselPos = (frac) => {
      const rect = carousel1.getBoundingClientRect();
      return `${(rect.left + rect.width * frac) / window.innerWidth * 100}%`;
    };

    // CAROUSEL 1
    const track1 = gsap.to('#track-1', {
      xPercent: -50,
      ease: 'none',
      scrollTrigger: {
        trigger: '#carousel-1',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });

    const cards1 = gsap.utils.toArray('#track-1 .card');
    cards1.forEach((card) => {
      gsap.set(card, { scale: 0.85 });

      gsap.to(card, {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: card,
          containerAnimation: track1,
          horizontal: true,
          start: () => `12.5% ${carouselPos(0.875)}`,
          end: () => `44% ${carouselPos(0.5)}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      gsap.fromTo(card, {
        scale: 1,
      }, {
        scale: 0.85,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: card,
          containerAnimation: track1,
          horizontal: true,
          start: () => `67% ${carouselPos(0.5)}`,
          end: () => `56% ${carouselPos(0.125)}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    });

    // CAROUSEL 2
    const track2 = gsap.from('#track-2', {
      xPercent: -50,
      ease: 'none',
      scrollTrigger: {
        trigger: '#carousel-2',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        invalidateOnRefresh: true,
      },
    });

    const cards2 = gsap.utils.toArray('#track-2 .card');
    cards2.forEach((card) => {
      gsap.set(card, { scale: 0.85 });

      gsap.to(card, {
        scale: 1,

        ease: 'none',
        scrollTrigger: {
          trigger: card,
          containerAnimation: track2,
          horizontal: true,
          start: () => `87.5% ${carouselPos(0.125)}`,
          end: () => `56% ${carouselPos(0.5)}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });

      gsap.fromTo(card, {
        scale: 1,
      }, {
        scale: 0.85,
        ease: 'none',
        immediateRender: false,
        scrollTrigger: {
          trigger: card,
          containerAnimation: track2,
          horizontal: true,
          start: () => `33% ${carouselPos(0.5)}`,
          end: () => `44% ${carouselPos(0.875)}`,
          scrub: true,
          invalidateOnRefresh: true,
        },
      });
    });


    // STROKE PATH ANIMATION
    const strokePath = document.getElementById('stroke-path');
    const pathLength = strokePath.getTotalLength();
    strokePath.style.strokeDasharray = pathLength;
    strokePath.style.strokeDashoffset = pathLength;

    gsap.to(strokePath, {
      strokeDashoffset: 0,
      ease: 'power1.in',
      scrollTrigger: {
        trigger: '#academic-journey',
        start: 'top 85%',
        end: 'top 15%',
        scrub: true,
      },
    });


    // HOVER SCRAMBLE ANIMATION
    gsap.utils.toArray(".scramble").forEach((element) => {
      const originalText = element.textContent.trim();
      element.setAttribute("data-text", originalText);

      element.addEventListener("mouseenter", () => {
        gsap.to(element, {
          scrambleText: {
            text: originalText,
            revealDelay: 0.2,
            chars: "upperAndLowerCase",
          },
          duration: 0.4,
          ease: "none",
          onUpdate: () => {
            element.setAttribute("data-text", element.textContent);
          },
          onComplete: () => {
            element.textContent = originalText;
            element.setAttribute("data-text", originalText);
          },
        });
      });
    });
    

    // NAVBAR ANIMATION - IMPROVED VERSION
    const heroST = tl.scrollTrigger;

    const sections = gsap.utils.toArray('.section');
    const clamp01 = gsap.utils.clamp(0, 1);
    let navigating = false;

    const setVars = (link, progress, reverse) => {
      link.style.setProperty('--progress', `${progress}%`);
      link.style.setProperty('--reverse', `${reverse}%`);
    };
    const readProgress = (link) => {
      const v = parseFloat(link.style.getPropertyValue('--progress'));
      return Number.isNaN(v) ? 100 : v;
    };

    const introEl = document.getElementById('introduction');

    const makeIntroTrigger = (handlers) => {
      const calc = () => {
        const r = introEl.getBoundingClientRect();
        return clamp01((window.innerHeight / 2 - r.top) / r.height);
      };
      const st = { progress: calc(), isActive: false, start: 0, end: 1 };
      let prev = st.progress;

      const tick = () => {
        const p = calc();
        st.progress = p;
        st.isActive = p > 0 && p < 1;
        if (prev < 1 && p >= 1) handlers.onLeave();
        else if (prev >= 1 && p < 1) handlers.onEnterBack();
        if (prev > 0 && p <= 0) handlers.onLeaveBack();
        handlers.onUpdate(st);
        prev = p;
      };

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        invalidateOnRefresh: true,
        onUpdate: tick,
        onRefresh: () => {
          st.progress = calc();
          prev = st.progress;
          handlers.onRefresh(st);
        },
      });
      return st;
    };

    const introPtAtRelease = () => {
      const r = introEl.getBoundingClientRect();
      const topAtRelease = r.top + Math.max(0, window.scrollY - heroST.end);
      return clamp01((window.innerHeight / 2 - topAtRelease) / r.height);
    };

    const items = sections.map((section) => {
      const isIntro = section.id === 'introduction';
      const link = document.querySelector(`#${section.id}-link`);
      const set = (n, v) => link.style.setProperty(n, v);
      let tween = null, enterTween = null, sawMid = false;

      const handlers = {
        onRefresh: (self) => {
          if (navigating) return;
          set('--progress', `${100 - self.progress * 100}%`);
          set('--reverse', self.progress === 1 ? '100%' : '0%');
        },
        onUpdate: (self) => {
          if (navigating || tween?.isActive() || enterTween?.isActive()) return;
          if (self.progress > 0.01 && self.progress < 0.99) sawMid = true;
          set('--progress', `${100 - self.progress * 100}%`);
        },
        onLeave: () => {
          if (navigating) return;
          sawMid = false;
          tween?.kill(); 
          enterTween?.kill();
          tween = gsap.to(link, { '--reverse': '100%', duration: 0.2, ease: 'power2.inOut', overwrite: 'auto' });
        },
        onEnterBack: () => {
          if (navigating) return;
          tween?.kill(); 
          enterTween?.kill();
          sawMid = false;
          set('--progress', '0%');
          enterTween = gsap.fromTo(link, { '--reverse': '100%' },
            { '--reverse': '0%', duration: 0.1, ease: 'power2.inOut', overwrite: 'auto' });
        },
        onLeaveBack: () => {
          if (navigating || sawMid) return;
          tween?.kill();
          const wait = enterTween && enterTween.progress() < 1
            ? enterTween.duration() * (1 - enterTween.progress()) : 0;
          tween = gsap.fromTo(link, { '--progress': '0%' },
            { '--progress': '100%', duration: 0.2, delay: wait, ease: 'power2.inOut' });
        },
      };

      const st = isIntro
        ? makeIntroTrigger(handlers)
        : ScrollTrigger.create({
            trigger: section,
            start: 'top center',
            end: 'bottom center',
            invalidateOnRefresh: true,
            ...handlers,
          });

      return { section, link, st };
    });

    const syncAll = () => items.forEach(({ link, st }) => {
      setVars(link, 100 - st.progress * 100, st.progress === 1 ? 100 : 0);
    });


    let currentLink = link1;
    let hoverLink = null;
    let shownLink = null;
    let landing = false;
    let leaveCall = null;

    const boxOf = (link, pad = 6) => ({
      x: link.offsetLeft - pad,
      y: link.offsetTop - pad,
      width: link.offsetWidth + pad * 2,
      height: link.offsetHeight + pad * 2,
    });

    const reconcile = (instant = false) => {
      const target = hoverLink ?? currentLink;
      if (!instant && target === shownLink) return;       // nothing changed
      shownLink = target;
      if (instant) gsap.set(crosshair, boxOf(target));
      else gsap.to(crosshair, { ...boxOf(target), duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
    };

    // scroll input: the current section is the last one whose progress has started
    const syncCurrent = () => {
      if (navigating || landing) return;                  // a click owns the crosshair until it lands
      const c = items.map((i) => i.st.progress > 0).lastIndexOf(true);
      console.log({
        progress: items.map((i) => i.st.progress),
        activeIndex: c,
        currentLink,
        hoverLink
      });
      const next = items[Math.max(c, 0)].link;
      if (next !== currentLink) { currentLink = next; reconcile(); }
    };
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: syncCurrent, onRefresh: syncCurrent });

    // hover input
    const navLinks = gsap.utils.toArray('.toc > a');
    const onEnter = (e) => { leaveCall?.kill(); hoverLink = e.currentTarget; reconcile(); };
    const onLeave = () => {
      leaveCall?.kill();
      leaveCall = gsap.delayedCall(0.15, () => { hoverLink = null; 
        console.log('Before reconcile:', {
          currentLink,
          progress: items.map((i) => i.st.progress)
        });
        reconcile(); });
    };
    navLinks.forEach((a) => { a.addEventListener('mouseenter', onEnter); a.addEventListener('mouseleave', onLeave); });

    // geometry changes
    const onResize = () => reconcile(true);
    window.addEventListener('resize', onResize);
    document.fonts.ready.then(() => { syncCurrent(); reconcile(true); });


    const goTo = (targetEl) => {
      if (navigating) return;

      const isIntro = targetEl.id === 'introduction';
      const t = sections.indexOf(targetEl);
      const y = isIntro ? heroST.end : targetEl.getBoundingClientRect().top + window.scrollY;
      const scrollTarget = isIntro ? y : targetEl;
      const c = items.map((i) => i.st.progress > 0).lastIndexOf(true);   // last section reached
      const cActive = c >= 0 && items[c].st.isActive;

      if (t === c) { lenis.scrollTo(scrollTarget); return; }

      const pt = isIntro
        ? introPtAtRelease()
        : clamp01((y - items[t].st.start) / (items[t].st.end - items[t].st.start));

      navigating = true;
      landing = true;
      currentLink = items[t].link;
      reconcile();
      const tlNav = gsap.timeline({
        onComplete: () => { navigating = false; ScrollTrigger.update(); syncAll(); },
      });

      if (t > c) {
        // DOWN: fill (from a given level) to full, then wipe out
        const fillThenWipe = (link, from) => {
          tlNav.set(link, { '--progress': `${from}%`, '--reverse': '0%' })
            .to(link, { '--progress': '0%', duration: 0.1 * (from / 100), ease: 'none' })
            .to(link, { '--reverse': '100%', duration: 0.1, ease: 'power2.inOut' });
        };
        if (cActive) fillThenWipe(items[c].link, readProgress(items[c].link));
        for (let k = c + 1; k < t; k++) fillThenWipe(items[k].link, 100);

        tlNav.set(items[t].link, { '--progress': '100%', '--reverse': '0%' })
          .to(items[t].link, { '--progress': `${100 - pt * 100}%`, duration: 0.1 * pt, ease: 'none' });
      } else {
        // UP: wipe in to full, then drain
        if (cActive) tlNav.set(items[c].link, { '--progress': '100%', '--reverse': '0%' });   // instant reset
        const top = cActive ? c - 1 : c;
        for (let k = top; k > t; k--) {
          tlNav.set(items[k].link, { '--progress': '0%', '--reverse': '100%' })
            .to(items[k].link, { '--reverse': '0%', duration: 0.1, ease: 'power2.out' })
            .to(items[k].link, { '--progress': '100%', duration: 0.1, ease: 'power2.inOut' });
        }
        if (t >= 0) {
          tlNav.set(items[t].link, { '--progress': '0%', '--reverse': '100%' })
            .to(items[t].link, { '--reverse': '0%', duration: 0.1, ease: 'power2.out' })
            .to(items[t].link, { '--progress': `${100 - pt * 100}%`, duration: 0.1 * (1 - pt), ease: 'power2.inOut' });
        }
      }

      lenis.scrollTo(scrollTarget, { duration: Math.max(tlNav.duration(), 0.6), lock: true, force: true });
    };

    const tocLinks = gsap.utils.toArray('.toc a');
    const onClick = (e) => {
      e.preventDefault();
      const el = document.querySelector(e.currentTarget.getAttribute('href'));
      if (el) goTo(el);
    };
    tocLinks.forEach((a) => a.addEventListener('click', onClick));

    return () => {
      window.removeEventListener('resize', onResize);  
      tocLinks.forEach((a) => a.removeEventListener('click', onClick));
      gsap.ticker.remove(ticker);
      lenis.destroy();
      secondSplit.revert();
      headerSplit.revert();
    };

  }, []);


  return (
    <>
    {/* CURSOR */}
      {/* <refractive.div className="cursor"  ref={cursor} refraction={{
        radius: 32,
        blur: 0,
        bezelWidth: 32,
      }} /> */}
    {/* LANYARD */}
      <div className="lanyard-container invisible" ref={lanyardRef}>
        <Lanyard id="lanyard" ref={lanyardRef}
          frontImage={"../public/photo.jpg"}
          backImage= {"../public/photo.jpg"}
          imageFit="contain"
          cardColor="#f3f1eb"
          orientation="portrait"
          finish="glossy"
          cornerRadius={0.25}
          size={0.65}
          strapLength={0.2}
          strapColor="#000000"
          strapWidth={0.75}
          metal="silver"
          gravity={1}
          damping={0.6}
          elasticity={0.4}
          breeze={1}
          interactive
          intro
          paused={!releaseLanyard}
        />
      </div>

    {/* NOISE TEXTURE */}
    <div className="noise" aria-hidden="true" />

    {/* HERO */}
      <div className="hero" id="hero" ref={heroRef}>
        <h1 ref={titleRef}>
          <span id="first">Hello! </span>
          <span id="second">
            I am <br /><em>Mayank Shenoy</em>
          </span>
        </h1>
      </div>

    {/* SIDEBAR */}
      <div className="sidebar" id="sidebar" ref={sidebarRef}>
        <div className="header hidden" ref={headerRef}>
          <h2><a href="#top">Mayank<br />Shenoy</a></h2>
        </div>
        <nav className="toc" ref={tocRef}>
          <div className="cross-hair" />
          <a href="#introduction" className="scramble" id="introduction-link">Who am I?</a>
          <a href="#research" className="scramble" id="research-link">Research </a>
          <a href="#talks-papers" className="scramble" id="talks-papers-link">Talks & Papers </a>
          <a href="#projects" className="scramble" id="projects-link">Projects </a>
          <a href="#academic-journey" className="scramble" id="academic-journey-link">Academic Journey </a>
          <a href="#certifications" className="scramble" id="certifications-link">Certifications </a>
        </nav>
        <div className="footer" ref={footerRef}>
          <div className="icon-links">
            <a href="https://github.com/mayank-shenoy" target="_blank" rel="noopener noreferrer">
              <FaGithub className="social-icon" />
            </a>
            <a href="https://orcid.org/0000-0002-1234-5678" target="_blank" rel="noopener noreferrer">
              <FaOrcid className="social-icon"/>
            </a>
            <a href="https://linkedin.com/in/mayankshenoy" target="_blank" rel="noopener noreferrer">
              <FaLinkedin className="social-icon" />
            </a>
            <a href="mailto:mayankshenoy@example.com" target="_blank" rel="noopener noreferrer">
              <FaEnvelope className="social-icon"/>
            </a>
          </div>
          &copy; Mayank Shenoy <br />
          Last updated November 2026.
        </div>
      </div>

    {/* MAIN CONTENT */}
      <main ref={mainRef} id="main">

        {/* INTRODUCTION */}
          <div className="section" id="introduction">
            <h2>Who am I?</h2>
            <p>
              I am a computational astrophysicist and graduate student at Imperial College London <img className="static-img" src="../public/imperial.svg" alt="Imperial College London" />, where I'm finishing my 
							MSc in Physics. I earned my Honours BSc in Astronomy and Physics from the University of Toronto in 2024. I am interested
							in exploring the physics of some of the most extreme environments in the universe by using large-scale simulations of 
							observational targets like Sagittarius A* or localised box simulations based on what we observe from them, here on Earth.
            </p>
            <p>
              In my free time, you will find me listening to metal or reggaeton, supporting Barcelona, and just occasionally glazing 
							Messi.
            </p>
            <a className="button">Read my CV<span><FaArrowRightLong /></span></a>
          </div>

        {/* RESEARCH */}
          <div className="section" id="research">
            <h2>Research</h2>
            <div className="project">
              <div className="project-info">
                <h3 className="project-title">
                  <a href="">Radiatively Cooled Magnetic Reconnection in Semi-Relativistic Electron-Ion Plasmas <span aria-hidden="true"> <FaArrowRightLong /></span> </a>
                </h3>
                  {/* <p className="project-desc">
                    Investigating the role of radiative cooling on the energy distribution and resulting spectra from magnetic 
                    reconnection in semi-relativistic electron-ion plasmas with magnetisation relevant to the coronae of 
                    supermassive black holes found at the ecentre of Active Galacitic Nuclei (AGN).
                  </p> */}
                <div className="pill">
                  <span className='scramble'>PIC</span> 
                  <span className='scramble'>Tristan-MPv2</span> 
                  <span className='scramble'>MPI</span>
                  <span className='scramble'>Fortran</span> 
                  <span className='scramble'>Python</span> 
                  <span className='scramble'>HPC</span> 
                </div>
              </div>
              <div className="carousel" id="carousel-1">
                <div className="track" id="track-1">
                  <div className="card">1</div>
                  <div className="card">2</div>
                  <div className="card">3</div>
                  <div className="card">1</div>
                  <div className="card">2</div>
                  <div className="card">3</div>
                </div>
              </div>
						</div>

            <div className="project">
              <div className="project-info">
                <h3 className="project-title">
                  <a href="">Reconnection-driven Flux Eruptions in Wind-fed Accretion Flows on Sagittarius A* <span aria-hidden="true"> <FaArrowRightLong /></span> </a>
                </h3>
                {/* <p className="project-desc">
                  Investigating the role of radiative cooling on the energy distribution and resulting spectra from magnetic 
                  reconnection in semi-relativistic electron-ion plasmas with magnetisation relevant to the coronae of 
                  supermassive black holes found at the ecentre of Active Galacitic Nuclei (AGN).
                </p> */}
                <div className="pill">
                  <span className='scramble'>GRMHD</span> 
                  <span className='scramble'>Athena++</span> 
                  <span className='scramble'>C++</span> 
                  <span className='scramble'>Python</span> 
                  <span className='scramble'>PBS</span> 
                  <span className='scramble'>HPC</span> 
                </div>
              </div>
              <div className="carousel" id="carousel-2">
                <div className="track" id="track-2">
                  <div className="card">1</div>
                  <div className="card">2</div>
                  <div className="card">3</div>
                  <div className="card">4</div>
                  <div className="card">1</div>
                  <div className="card">2</div>
                  <div className="card">3</div>
                  <div className="card">4</div>
                </div>
              </div>
						</div>
          </div>

        {/* TALKS & PAPERS */}
          <div className="section alt" id="talks-papers">
            <h2>Talks & Papers</h2>
          </div>

        {/* PROJECTS */}
          <div className="section" id="projects">
            <h2>Projects</h2>
            <div className="project">
              <div className="project-info">
                <h3 className="project-title">
                  <a href=""> Signal Classification with Convolutional Neural Networks <span className="external-link" aria-hidden="true"> <FaGithub/></span> </a>
                </h3>
                <div className="pill">
                  <span className='scramble'>PyTorch</span> 
                  <span className='scramble'>scikit-learn</span> 
                  <span className='scramble'>NumPy</span> 
                  <span className='scramble'>SciPy</span> 
                  <span className='scramble'>Python</span>
                </div>
              </div>
              <p className="project-desc">
                I built a 1D convolutional neural network using PyTorch to distinguish between electron and neutron scintillation signals, 
                experimenting with its architecture to better capture waveform differences and achieve a test accuracy of 99.3% and 0.997 ROC AUC.
              </p>
						</div>

            <div className="project">
              <div className="project-info">
                <h3 className="project-title">
                  <a href=""> Boson Decay Classification with Gradient Boosted Decision Trees  <span className="external-link" aria-hidden="true"> <FaGithub/></span> </a>
                </h3>
                <div className="pill">
                  <span className='scramble'>XGBoost</span> 
                  <span className='scramble'>scikit-learn</span> 
                  <span className='scramble'>Pandas</span> 
                  <span className='scramble'>NumPy</span> 
                  <span className='scramble'>Python</span>
                </div>
              </div>
              <p className="project-desc">
                I used XGBoost to classify Higgs boson decay events in simulated LHC data with a statistical precision of 5%, further classifying 
                their individual production channels, gluon-gluon and vector boson fusion, with a precision of 9% and 19% respectively.
              </p>
						</div>
          </div>       

          {/* ACADEMIC JOURNEY */}
          <div className="section alt" id="academic-journey">
            <h2>Academic Journey</h2>
            <div className="school">
              <div className="school-left">
                <p className="tag2">2025-2026</p>
                <h3>Imperial College London</h3>
                <p>MSc in Physics</p>
              </div>
              <div className="school-right">
                <ul>
                  <li>Graduating with Merit</li>
                  <li>MSc Physics Programme Student Representative </li>
                </ul>
              </div>
            </div>
            <div className="school">
              <div className="school-left">
                <p className="tag2">2020-2024</p>
                <h3>University of Toronto</h3>
                <p>HBSc in Astronomy and Physics</p>
              </div>
              <div className="school-right">
                <ul>
                  <li>Graduated with High Distinction</li>
                  <li>Dean's List Scholar (2022-24)</li>
                  <li>Karl S Bernhadt Scholarship (2022)</li>
                  <li>Regents In-Course Scholarship (2022)</li>
                  <li>Donald Macrae Scholarship in Astronomy and Astrophysics (2021)</li>
                </ul>
              </div>
            </div>
            <div className="svg-path">
                <svg viewBox="0 0 105 405" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path id="stroke-path" d="M59.9099 2.5
                    C59.9099 2.5 59.3602 75.7807 54.5 100.054
                    C45 147.5 4.24952 155.423 2.5582 197.446
                    C0.866881 239.469 36.5389 254.488 44.2262 262.225
                    C56.925 275.006 53.2979 304.946 58.3719 304.946
                    C60.3915 304.946 61.5829 277.171 62.0722 243.732
                    C62.8122 193.16 61.9462 129.633 59.9099 129.633
                    C56.5273 129.633 61.5738 153.37 49.6077 157.699
                    C38.4857 161.723 16.3963 170.47 16.3963 199.5
                    C16.3963 226.948 42.1896 242.156 62.0722 243.732
                    C63.2182 243.823 64.3445 243.869 65.4452 243.869
                    C87.7683 240.954 102.5 220.066 102.5 199.5
                    C102.5 177.5 83.2809 167.863 76.8232 157.699
                    C70.3654 147.535 70.2116 115.221 67.4435 115.221
                    C64.357 115.221 69.7399 143.468 70.2116 202.149
                    C70.3023 213.428 69.9605 227.774 69.3491 243.59
                    C68.0645 243.774 66.7619 243.869 69.3491 243.59
                    C66.7795 310.058 59.4487 400 59.4487 400" strokeWidth="5" strokeLinecap="round" stroke="#F7F7F2"/>
                </svg>
            </div>
          </div>

          {/* CERTIFICATIONS */}
          <div className="section" id="certifications">
            <h2>Certifications</h2>
            <div className="cert-wrapper">
              <div className="cert">
                <img className="cert-icon" alt="PennyLane Codebook" />
                <h4 className="cert-title">
                  PennyLane Codebook
                </h4>
              </div>
              <div className="cert">
                < img className="cert-icon" alt="Google" />
                <h4 className="cert-title">
                  Google AI Essentials
                </h4>
              </div>
              <div className="cert">
                <img className="cert-icon" alt="IBM" />
                <h4 className="cert-title">
                  Databases and SQL for Data Science with Python
                </h4>
              </div>
            </div>
          </div>
      </main>
    </>
  );
}

export default App;