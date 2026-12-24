export function JsonLd({ data }: { data: object }) {
  // `<` escapado para nenhum texto conseguir fechar a tag
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}
