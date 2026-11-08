import { useEffect, useRef, useState } from 'react';
import LanguageChoice from './LanguageChoice';
import AccountLinks from './AccountLinks';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  Menu,
  X,
  ArrowRight,
} from 'lucide-react';
import {
  brand,
  site,
  primaryLinks,
  navigationGroups as groups,
} from '../data/site';
export default function Navigation({ currentPath = '/' }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const trigger = useRef(null);
  const opener = useRef(null);
  const dialog = useRef(null);
  const openMenu = (event) => {
    opener.current = event.currentTarget;
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.querySelector('button')?.focus({ preventScroll: true });
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
      if (event.key === 'Tab') {
        const nodes = [...dialog.current.querySelectorAll('a[href],button')];
        const first = nodes[0],
          last = nodes.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus({ preventScroll: true });
          dialog.current.scrollTop = dialog.current.scrollHeight;
        }
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus({ preventScroll: true });
          dialog.current.scrollTop = 0;
        }
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);
  if (currentPath === '/en' || currentPath.startsWith('/en/'))
    return (
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container header-inner international-header">
          <a className="brand" href="/en/" aria-label={`${site.name}, home`}>
            <img src={site.logo} alt="" width="128" height="128" />
            <span>
              {brand.primary}
              <span className="brand-light"> {brand.secondary}</span>
            </span>
          </a>
          <a className="international-brand-link" href="/en/brand/">
            Brand & logo
          </a>
          <LanguageChoice currentPath={currentPath} />
          <AccountLinks english className="header-account-links" />
        </div>
      </header>
    );
  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container header-inner">
          <a className="brand" href="/" aria-label={`${site.name}, início`}>
            <img src={site.logo} alt="" width="128" height="128" />
            <span>
              {brand.primary}
              <span className="brand-light"> {brand.secondary}</span>
            </span>
          </a>
          <nav className="desktop-nav" aria-label="Principal">
            <button
              onClick={openMenu}
              aria-expanded={open}
              aria-controls="navigation-dialog"
            >
              Produtos <ChevronDown size={13} />
            </button>
            {primaryLinks.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                aria-current={
                  currentPath.startsWith(href.replace(/\/$/, ''))
                    ? 'page'
                    : undefined
                }
              >
                {label}
              </a>
            ))}
          </nav>
          <a className="header-contact" href="/contato/">
            Vamos conversar <ArrowUpRight size={16} />
          </a>
          <LanguageChoice currentPath={currentPath} />
          <AccountLinks className="header-account-links" />
          <button
            ref={trigger}
            className="menu-toggle"
            onClick={openMenu}
            aria-label="Abrir menu"
            aria-expanded={open}
            aria-controls="navigation-dialog"
          >
            <Menu size={21} />
          </button>
        </div>
      </header>
      {open && (
        <div
          className="menu-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          <div
            ref={dialog}
            id="navigation-dialog"
            className="mega-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Navegação"
          >
            <div className="mega-top">
              <button className="back-button" onClick={close}>
                <ChevronLeft size={16} /> Voltar
              </button>
              <a className="mega-wordmark" href="/">
                {site.name}
              </a>
              <button
                className="close-menu"
                onClick={close}
                aria-label="Fechar menu"
              >
                <X size={22} />
              </button>
            </div>
            <div className="mega-groups">
              <AccountLinks className="menu-account-links" />
              {groups.map((group) => (
                <section className="mega-group" key={group.title}>
                  <h2>{group.title}</h2>
                  <ul>
                    {group.links.map(({ label, href, description }) => (
                      <li key={href}>
                        <a href={href}>
                          <span>
                            {label} <ArrowUpRight size={15} />
                          </span>
                          <small>{description}</small>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
            <div className="mega-bottom">
              <p>Uma boa conversa é um ótimo começo.</p>
              <a className="button primary" href="/criar-meu-resumo/">
                Conte sua ideia <ArrowRight size={16} />
              </a>
              <a className="button secondary" href="/contato/">
                Fale com a equipe
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
