'use client';

import { useEffect, useRef, useState } from 'react';

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => {
      setShowBackToTop(entry.isIntersecting);
    }, { rootMargin: '0px 0px 100px 0px' });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <footer ref={footerRef} className="footer">
        <a href="#home" aria-label="Abuja Corpers Fest home">
          <img src="/header-logo.png" alt="Abuja Corpers Fest 2026" onError={(event) => {
            const img = event.currentTarget;
            if (img.dataset.fallback !== 'true') {
              img.dataset.fallback = 'true';
              img.src = '/festival-logo.webp';
            }
          }}/>
        </a>
        <div className="footer-identity">
          <strong>#AbujaCorpersFest2026</strong>
          <p>One city. One tribe. One vibe.</p>
          <small>© 2026 Abuja Corpers Fest</small>
        </div>
        <a className="developer-credit" href="https://www.octalve.com" target="_blank" rel="noopener noreferrer">
          Developed by <strong>Octalve Holding</strong>
          <span>www.octalve.com</span>
        </a>
      </footer>
      {showBackToTop && (
        <button type="button" className="back-to-top" aria-label="Back to top" title="Back to top"
          onClick={() => {
            window.scrollTo({top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
          }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7"/>
          </svg>
        </button>
      )}
    </>
  );
}
