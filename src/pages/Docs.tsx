import { Fragment, memo, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BRAND } from '../brand';
import Icon from '../components/Icon';
import NAV from '../data/docsNav.json';
import { RM } from '../lib/fx';
import DocsArticle from '../sections/docs/DocsArticle';
import { FIG } from '../sections/docs/figures';

type NavGroup = [string, [string, string, boolean][]];
const GROUPS = NAV as NavGroup[];

/** The article never re-renders: figure engines own parts of its DOM. */
const Article = memo(DocsArticle);

type TocItem = { id: string; text: string };

export default function Docs() {
  const { slug } = useParams();
  const nav = useNavigate();
  const main = useRef<HTMLElement>(null);
  const [q, setQ] = useState('');
  const [hits, setHits] = useState<Set<string> | null>(null);
  const [active, setActive] = useState('intro');
  const [toc, setToc] = useState<{ title: string; sec: string; items: TocItem[] }>({ title: '', sec: '', items: [] });
  const [tocOn, setTocOn] = useState('');
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.body.classList.remove('in-app');
    document.body.classList.add('in-docs');
    document.title = BRAND.name + ' · Docs';
    return () => document.body.classList.remove('in-docs', 'dnav-open');
  }, []);

  // Scroll to the section named in the URL.
  useEffect(() => {
    const t = slug && document.getElementById('d-' + slug);
    const id = setTimeout(() => { if (t) t.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); else scrollTo(0, 0); }, 20);
    return () => clearTimeout(id);
  }, [slug]);

  // Figures start when they scroll into view.
  useEffect(() => {
    const doc = main.current; if (!doc) return;
    const stops: (() => void)[] = [];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const el = e.target as HTMLElement & { _started?: boolean };
      const f = el.dataset.fig;
      if (e.isIntersecting && f && FIG[f] && !el._started) { el._started = true; stops.push(FIG[f](el, doc)); }
    }), { threshold: 0.2 });
    doc.querySelectorAll('[data-fig]').forEach((f) => io.observe(f));
    if (RM) (doc.querySelector('#archSvg') as SVGSVGElement | null)?.pauseAnimations?.();
    return () => { io.disconnect(); stops.forEach((s) => s()); };
  }, []);

  // Scroll spy: active section in the sidebar + its headings in the TOC.
  useEffect(() => {
    const doc = main.current; if (!doc) return;
    const secs = [...doc.querySelectorAll<HTMLElement>('.dsec')];
    let cur: HTMLElement | null = null;
    const build = (s: HTMLElement) => {
      const hs = [...s.querySelectorAll<HTMLElement>('h3[id], h4[id]')].map((h) => ({ id: h.id, text: h.textContent || '' }));
      setToc({ title: s.querySelector('h1, h2')?.textContent || '', sec: s.id, items: hs });
    };
    const on = () => {
      let c = secs[0];
      for (const s of secs) if (s.getBoundingClientRect().top < 140) c = s;
      if (c !== cur) { cur = c; setActive(c.id.slice(2)); build(c); }
      const ids = [c.id, ...[...c.querySelectorAll<HTMLElement>('h3[id], h4[id]')].map((h) => h.id)];
      let o = ids[0];
      ids.forEach((id) => { const t = document.getElementById(id); if (t && t.getBoundingClientRect().top < 160) o = id; });
      setTocOn(o);
    };
    addEventListener('scroll', on, { passive: true }); on();
    return () => removeEventListener('scroll', on);
  }, []);

  // Sidebar search over link titles and section text.
  useEffect(() => {
    const t = q.trim().toLowerCase();
    if (!t) { setHits(null); return; }
    const h = new Set<string>();
    GROUPS.forEach(([, links]) => links.forEach(([d, title]) => {
      const sec = document.getElementById('d-' + d);
      if (title.toLowerCase().includes(t) || (sec?.textContent || '').toLowerCase().includes(t)) h.add(d);
    }));
    setHits(h);
  }, [q]);

  // "/" focuses search.
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === '/' && document.activeElement !== search.current) { e.preventDefault(); search.current?.focus(); } };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);

  // Internal links inside the generated article go through the router.
  const onArticleClick = (e: React.MouseEvent) => {
    const a = (e.target as Element).closest('a');
    const href = a?.getAttribute('href');
    if (!a || !href || a.target === '_blank') return;
    if (href.startsWith('/')) { e.preventDefault(); nav(href); }
  };
  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });

  return (
    <div id="docs">
      <header className="dtop">
        <div className="dtop-in">
          <button className="btn btn-ghost btn-sm dmenu" aria-label="Menu" onClick={() => document.body.classList.toggle('dnav-open')}><Icon id="i-menu" /></button>
          <Link to="/" className="brand"><span className="mark"><Icon id="i-mark" /></span>{BRAND.name}</Link>
          <span className="dlabel">Docs</span>
          <label className="dsearch"><Icon id="i-search" /><input ref={search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the docs" /><span className="kbd mono" style={{ fontSize: '10.5px', color: 'var(--fg-4)' }}>/</span></label>
          <div className="dtop-r">
            <Link to="/" className="btn btn-ghost btn-sm">Home</Link>
            <Link to="/app" className="btn btn-primary btn-sm">Open app</Link>
          </div>
        </div>
      </header>

      <div className="dlayout">
        <nav className="dside" id="dSide" onClick={(e) => { if ((e.target as Element).closest('a')) document.body.classList.remove('dnav-open'); }}>
          {GROUPS.map(([title, links]) => {
            const vis = links.filter(([d]) => !hits || hits.has(d));
            return (
              <Fragment key={title}>
                <h5 style={vis.length ? undefined : { display: 'none' }}>{title}</h5>
                {links.map(([d, t, isNew]) => (
                  <Link key={d} to={'/docs/' + d} data-d={d} className={(active === d ? 'on' : '') + (hits && !hits.has(d) ? ' hide' : '')}>
                    {t}{isNew && <> <span className="new">New</span></>}
                  </Link>
                ))}
              </Fragment>
            );
          })}
        </nav>

        <article className="dmain doc" id="dMain" ref={main} onClick={onArticleClick}>
          <Article />
        </article>

        <aside className="dtoc" id="dToc">
          <h6><svg width="14" height="14"><use href="#i-list" /></svg>On this page</h6>
          <a href="#" className={tocOn === toc.sec ? 'on' : ''} onClick={(e) => { e.preventDefault(); goTo(toc.sec); }}>{toc.title}</a>
          {toc.items.map((h) => <a key={h.id} href="#" className={tocOn === h.id ? 'on' : ''} onClick={(e) => { e.preventDefault(); goTo(h.id); }}>{h.text}</a>)}
          <div className="meta">Draft spec v0.1<br />Last updated Dec 21, 2026</div>
        </aside>
      </div>
    </div>
  );
}
