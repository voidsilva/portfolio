export const projectPath = (id: string) => `/projetos/${id}`;

/** Id do projeto em `/projetos/<id>`, ou null em qualquer outro endereço. */
export const projectIdFrom = (pathname: string) => /^\/projetos\/([a-z0-9-]+)\/?$/.exec(pathname)?.[1] ?? null;
