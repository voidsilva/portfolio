'use client';

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { projects } from '@/content/site';
import { projectIdFrom, projectPath } from '@/lib/paths';
import { canTransition, travel } from '@/lib/view-transition';
import { CloseIcon, NextIcon, OutIcon } from './icons';
import { ProjectDetails } from './project-details';
import { Reveal } from './reveal';

const indexFromUrl = () => projects.findIndex((p) => p.id === projectIdFrom(location.pathname));

const visible = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.bottom > 80 && r.top < innerHeight;
};

const isOutside = (el: Element, e: { clientX: number; clientY: number }) => {
  const r = el.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};

/**
 * Cartões dos projetos e a janela de detalhes.
 * Abrir um cartão muda o endereço para /projetos/<id>: dá para compartilhar o link,
 * recarregar (cai na página própria do projeto) e voltar com o botão do navegador.
 */
export function ProjectShowcase() {
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  const sheet = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const closedHere = useRef(false);
  const pics = useRef<(HTMLImageElement | null)[]>([]);

  const write = useCallback((i: number) => {
    shownRef.current = i;
    setShown(i);
  }, []);

  const show = useCallback(
    (i: number) => {
      const dialog = sheet.current;
      if (!dialog) return;
      travel(
        pics.current[i] ?? null,
        () => {
          write(i);
          if (!dialog.open) dialog.showModal();
          dialog.scrollTop = 0;
        },
        () => dialog.querySelector('.sheet__pic'),
      );
    },
    [write],
  );

  const hide = useCallback(() => {
    const dialog = sheet.current;
    if (!dialog?.open) return;
    const card = pics.current[shownRef.current] ?? null;
    // Se o cartão ou o print estiver fora da vista, a janela só some.
    const back = card !== null && visible(card) && dialog.scrollTop < 160;
    travel(
      back ? dialog.querySelector('.sheet__pic') : null,
      () => {
        if (!dialog.open) return;
        closedHere.current = true;
        dialog.close();
      },
      () => (back ? card : null),
    );
  }, []);

  // O endereço manda na janela: vale para clique, voltar e avançar.
  useEffect(() => {
    if (!canTransition()) document.documentElement.classList.add('no-vt');
    const sync = () => {
      const i = indexFromUrl();
      if (i >= 0) show(i);
      else hide();
    };
    if (indexFromUrl() >= 0) sync();
    addEventListener('popstate', sync);
    return () => removeEventListener('popstate', sync);
  }, [show, hide]);

  // A página não rola por trás da janela (sem sumir com a barra, o que faria o layout pular).
  useEffect(() => {
    const dialog = sheet.current;
    if (!dialog) return;
    const onWheel = (e: WheelEvent) => {
      if (isOutside(dialog, e) || dialog.scrollHeight <= dialog.clientHeight) e.preventDefault();
    };
    const onTouch = (e: TouchEvent) => {
      if (e.target === dialog) e.preventDefault();
    };
    dialog.addEventListener('wheel', onWheel, { passive: false });
    dialog.addEventListener('touchmove', onTouch, { passive: false });
    return () => {
      dialog.removeEventListener('wheel', onWheel);
      dialog.removeEventListener('touchmove', onTouch);
    };
  }, []);

  const open = (e: MouseEvent, i: number, id: string) => {
    // Ctrl, Shift ou botão do meio continuam abrindo a página em outra aba.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (sheet.current?.open) return;
    history.pushState(null, '', projectPath(id));
    show(i);
  };
  const leave = () => {
    if (indexFromUrl() >= 0) history.back();
    else hide();
  };

  const nextIndex = (shown + 1) % projects.length;
  const goNext = async () => {
    const el = body.current;
    const next = projects[nextIndex];
    if (!el || !next) return;
    history.replaceState(null, '', projectPath(next.id));
    const out = el.animate({ opacity: [1, 0], translate: ['0 0', '-14px 0'] }, { duration: 160, easing: 'ease-in', fill: 'forwards' });
    await out.finished.catch(() => undefined);
    write(nextIndex);
    if (sheet.current) sheet.current.scrollTop = 0;
    out.cancel();
    el.animate({ opacity: [0, 1], translate: ['22px 0', '0 0'] }, { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    closeButton.current?.focus({ preventScroll: true });
  };

  const project = projects[shown];

  return (
    <>
      <div className="grid">
        {projects.map((p, i) => {
          const main = i < 2;
          return (
            <Reveal key={p.id} as="article" className={main ? 'card card--main' : 'card'}>
              <a className="card__open" href={projectPath(p.id)} aria-labelledby={`p-${p.id}`} aria-haspopup="dialog" onClick={(e) => open(e, i, p.id)} />
              <div className="card__pic">
                <div className="card__rise">
                  {/* eslint-disable-next-line @next/next/no-img-element -- site estático: a imagem já sai no tamanho e formato certos */}
                  <img
                    ref={(el) => {
                      pics.current[i] = el;
                    }}
                    src={p.image.src.src}
                    alt={p.image.alt}
                    width={p.image.src.width}
                    height={p.image.src.height}
                    loading={i ? 'lazy' : 'eager'}
                    fetchPriority={i ? 'auto' : 'high'}
                    decoding="async"
                  />
                </div>
              </div>
              <div className="card__txt">
                <h3 id={`p-${p.id}`}>{p.name}</h3>
                <p>{main ? p.summary : p.kicker}</p>
                <span className="card__go" aria-hidden="true">
                  <span><b>Ver projeto</b></span>
                  <OutIcon />
                </span>
              </div>
            </Reveal>
          );
        })}
      </div>

      <dialog
        ref={sheet}
        className="sheet"
        aria-labelledby="sheet-t"
        onCancel={(e) => {
          e.preventDefault();
          leave();
        }}
        onClose={() => {
          // `close` chega atrasado: só mexe no histórico se foi o navegador que fechou a janela.
          const mine = closedHere.current;
          closedHere.current = false;
          if (!mine && indexFromUrl() >= 0) history.back();
        }}
        onClick={(e) => {
          // detail 0 é clique vindo do teclado
          if (e.target === e.currentTarget && e.detail && isOutside(e.currentTarget, e)) leave();
        }}
      >
        <button ref={closeButton} className="sheet__x" type="button" aria-label="Fechar" onClick={leave}>
          <CloseIcon />
        </button>
        {project && (
          <div ref={body} className="sheet__body">
            <h2 id="sheet-t">{project.name}</h2>
            <p className="sheet__k">{project.summary}</p>
            <ProjectDetails project={project} heading="h3" />
            <button className="next" type="button" onClick={goNext}>
              <span>Próximo projeto</span>
              <b>{projects[nextIndex]?.name}</b>
              <NextIcon />
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
