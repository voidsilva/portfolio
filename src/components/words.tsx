import { Fragment, type CSSProperties } from 'react';

/** Cada palavra sobe de dentro de uma máscara. */
export function Words({ text }: { text: string }) {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="w">
        <span style={{ '--i': i } as CSSProperties}>{word}</span>
      </span>
    </Fragment>
  ));
}
