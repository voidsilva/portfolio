import type { Project } from '@/content/schema';
import { ExternalLink } from './external-link';

/** Corpo do projeto, igual na janela e na página própria dele. */
export function ProjectDetails({ project: p, heading: H }: { project: Project; heading: 'h2' | 'h3' }) {
  return (
    <div className="details">
      <div className="sheet__pic">
        {/* eslint-disable-next-line @next/next/no-img-element -- site estático: a imagem já sai no tamanho e formato certos */}
        <img src={p.image.src.src} alt={p.image.alt} width={p.image.src.width} height={p.image.src.height} />
      </div>
      <div className="facts">
        <div>
          <H>O problema</H>
          <p>{p.problem}</p>
        </div>
        <div>
          <H>O que eu fiz</H>
          <p>{p.solution}</p>
        </div>
        <div>
          <H>Tecnologias</H>
          <p>{p.stack.join(', ')}</p>
        </div>
      </div>
      {p.private ? (
        <p className="private">Projeto privado: o código e o acesso não são públicos.</p>
      ) : (
        <p className="actions">
          {p.demo && <ExternalLink className="btn" href={p.demo.url}>{p.demo.label}</ExternalLink>}
          {p.repo && <ExternalLink className="btn btn--soft" href={p.repo}>Ver código</ExternalLink>}
        </p>
      )}
    </div>
  );
}
