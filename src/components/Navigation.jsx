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
  navigationGroups,
  englishNavigationGroups,
  englishPrimaryLinks,
} from '../data/site';
export default function Navigation({ currentPath = '/' }) {
  const english = currentPath === '/en' || currentPath.startsWith('/en/');
  const groups = english ? englishNavigationGroups : navigationGroups;
  const links = english ? englishPrimaryLinks : primaryLinks;
  const localHref = (path) => (english ? `/en${path}` : path);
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
  return (
    <>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
        <div className="container header-inner">
          <a
            className="brand"
            href={english ? '/en/' : '/'}
            aria-label={`${site.name}, ${english ? 'home' : 'início'}`}
          >
            <img src={site.logo} alt="" width="128" height="128" />
            <span>
              {brand.primary}
              <span className="brand-light"> {brand.secondary}</span>
            </span>
          </a>
          <nav
            className="desktop-nav"
            aria-label={english ? 'Main navigation' : 'Principal'}
          >
            <button
              onClick={openMenu}
              aria-expanded={open}
              aria-controls="navigation-dialog"
            >
              {english ? 'Products' : 'Produtos'} <ChevronDown size={13} />
            </button>
            {links.map(({ label, href }) => (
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
          <a className="header-contact" href={localHref('/contato/')}>
            {english ? "Let's talk" : 'Vamos conversar'}{' '}
            <ArrowUpRight size={16} />
          </a>
          <LanguageChoice currentPath={currentPath} />
          <AccountLinks english={english} className="header-account-links" />
          <button
            ref={trigger}
            className="menu-toggle"
            onClick={openMenu}
            aria-label={english ? 'Open menu' : 'Abrir menu'}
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
            aria-label={english ? 'Navigation' : 'Navegação'}
          >
            <div className="mega-top">
              <button className="back-button" onClick={close}>
                <ChevronLeft size={16} /> {english ? 'Back' : 'Voltar'}
              </button>
              <a className="mega-wordmark" href={english ? '/en/' : '/'}>
                {site.name}
              </a>
              <button
                className="close-menu"
                onClick={close}
                aria-label={english ? 'Close menu' : 'Fechar menu'}
              >
                <X size={22} />
              </button>
            </div>
            <div className="mega-groups">
              <AccountLinks english={english} className="menu-account-links" />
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
              <p>
                {english
                  ? 'A good conversation is a great place to start.'
                  : 'Uma boa conversa é um ótimo começo.'}
              </p>
              <a
                className="button primary"
                href={localHref('/criar-meu-resumo/')}
              >
                {english ? 'Describe your project' : 'Conte sua ideia'}{' '}
                <ArrowRight size={16} />
              </a>
              <a className="button secondary" href={localHref('/contato/')}>
                {english ? 'Talk to the team' : 'Fale com a equipe'}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
