// Conteúdo do site. Projetos e stack vêm dos repositórios públicos de github.com/voidsilva;
// a trajetória foi contada pelo próprio Paulo.

export const profile = {
  name: 'Paulo Silva',
  first: 'Paulo',
  last: 'Silva',
  brand: 'SilvaDev',
  role: 'Desenvolvedor full stack',
  handle: 'voidsilva',
  github: 'https://github.com/voidsilva',
  email: 'prs341450@gmail.com',
  photo: '/paulo.webp',
  motto: 'Se não está em produção, não está pronto.',
};

/** Palavras que giram no topo: "Eu construo ___". */
export const builds = ['ERPs', 'SaaS', 'APIs REST', 'automações', 'painéis'];

/** Sobre mim: o parágrafo grande que acende palavra por palavra. */
export const intro =
  'Sou o Paulo, desenvolvedor full stack. Pego processos que vivem em planilha, papel e grupo de WhatsApp e transformo em sistemas que a equipe abre todo dia. Cuido de tudo, do banco de dados ao deploy.';

/** Trajetória (linha do tempo). */
export const journey: { when: string; title: string; text: string; tag?: string }[] = [
  {
    when: 'Aos 11 anos',
    title: 'O primeiro computador',
    text: 'Foi quando um notebook caiu na minha mão pela primeira vez. Eu queria entender o que tinha dentro: passava as tardes vendo vídeos de hardware, peça por peça, antes de escrever qualquer linha de código.',
  },
  {
    when: 'Antes do ensino médio',
    title: 'Dois anos de back-end',
    text: 'Comecei um curso de desenvolvimento back-end por conta própria e fiquei nele por dois anos. Ali entendi que o que me prende é o que ninguém vê: banco de dados, regras de negócio e APIs.',
    tag: 'Curso concluído · certificado em emissão',
  },
  {
    when: '1º ano do ensino médio',
    title: 'Desenvolvimento de software na escola',
    text: 'Entrei num ensino médio voltado para desenvolvimento de software. O hobby virou rotina e os primeiros projetos saíram do papel. O primeiro deles está no meu GitHub até hoje, e nunca vai ser apagado.',
  },
  {
    when: '2º ano do ensino médio',
    title: 'Campeão da feira de tecnologia',
    text: 'Venci a feira de tecnologia com o Ponto Facial, feito para a Curitiba Empreiteira: o operário olha para a câmera e o ponto bate sozinho. O que mais chamou atenção foi reconhecer até cinco rostos numa única leitura, a equipe inteira de uma vez, sem papel e sem GPS.',
    tag: '1º lugar',
  },
  {
    when: 'Agora',
    title: 'Rumo ao terceirão',
    text: 'Sigo construindo sistemas para empresas de verdade enquanto termino o ensino médio. O próximo passo é a graduação na área. O objetivo não muda: software que resolve problema real.',
  },
];

export interface Project {
  id: string;
  name: string;
  kicker: string;
  year: string;
  summary: string;
  problem: string;
  solution: string;
  highlights: string[];
  stack: string[];
  repo?: string;
  demo?: { url: string; label: string };
  image: { src: string; alt: string };
  accent: string;
}

export const projects: Project[] = [
  {
    id: 'pontofacial',
    name: 'Ponto Facial',
    kicker: 'Reconhecimento facial · Projeto campeão da feira',
    year: '2026',
    summary:
      'Controle de presença das obras da Curitiba Empreiteira. O ponto é batido pelo rosto, com relatórios, auditoria e confirmação por e-mail.',
    problem: 'Saber quem chegou em cada obra, todos os dias, sem folha de papel e sem depender de geolocalização.',
    solution:
      'O reconhecimento roda com InsightFace/ArcFace num container separado e identifica até cinco rostos por leitura. São cinco perfis de acesso, do funcionário ao administrador, e os relatórios saem em PDF, XLSX e CSV.',
    highlights: ['Até 5 rostos por leitura', '5 perfis de acesso', 'Relatórios PDF · XLSX · CSV'],
    stack: ['React', 'TypeScript', 'Python', 'FastAPI', 'InsightFace', 'ONNX Runtime', 'Supabase', 'Docker'],
    repo: 'https://github.com/Projeto-Feira-Maluf-2026/projeto-novo-ponto-facial',
    demo: { url: 'https://curitiba-gestao.vercel.app', label: 'Sistema (requer login)' },
    image: { src: '/pontofacial.webp', alt: 'Visão geral do sistema de ponto facial da Curitiba Empreiteira' },
    accent: '#55D6FF',
  },
  {
    id: 'belaways',
    name: 'Belaways Intelligence',
    kicker: 'ERP interno · Full stack',
    year: '2026',
    summary:
      'A camada administrativa da Belaways Cosméticos: indicadores, estoque, pedidos, alertas, logística, auditoria e usuários num painel só.',
    problem: 'A operação dependia de informações espalhadas entre Tray, Tiny e Supabase.',
    solution:
      'Um painel que conversa com essas ferramentas sem substituí-las, com quatro papéis de acesso, validação com Zod, Supabase Realtime e logs que escondem tokens e segredos.',
    highlights: ['4 níveis de acesso', 'Tempo real', 'API isolada do Tiny'],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'TanStack Query', 'Express', 'Zod', 'Supabase', 'PostgreSQL'],
    repo: 'https://github.com/voidsilva/Belaways-ERP',
    demo: { url: 'https://belaways-erp.vercel.app', label: 'Ao vivo (requer login)' },
    image: { src: '/belaways.webp', alt: 'Painel central do Belaways Intelligence em modo escuro' },
    accent: '#8B5CF6',
  },
  {
    id: 'greensmanage',
    name: 'GreensManage',
    kicker: 'SaaS · Next.js 16',
    year: '2026',
    summary:
      'SaaS de gestão de banca: cada cliente cria a conta, registra as entradas e acompanha banca, ROI, taxa de acerto e meta mensal.',
    problem: 'Quem gerencia banca costuma controlar tudo em planilha, sem visão de ROI nem de meta.',
    solution:
      'Next.js 16 com Server Actions, Supabase Auth e Row Level Security para cada usuário ver só os próprios dados. Tem modo demo sem backend, tema claro e escuro e testes com Vitest.',
    highlights: ['Row Level Security', 'Modo demo', 'Testado com Vitest'],
    stack: ['Next.js', 'React 19', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Zod', 'Vitest'],
    repo: 'https://github.com/voidsilva/greensmanage',
    demo: { url: 'https://greensmanage.vercel.app', label: 'Ao vivo' },
    image: { src: '/greensmanage.webp', alt: 'Painel do GreensManage com banca, ROI e evolução em 30 dias' },
    accent: '#2EE59D',
  },
  {
    id: 'puxa',
    name: 'PUXA',
    kicker: 'Web app · Mídia no navegador',
    year: '2026',
    summary:
      'Baixa vídeo e áudio do YouTube, TikTok, Instagram e de mais 20 plataformas, corta o trecho e edita tudo no navegador, sem instalar nada.',
    problem: 'Baixar, cortar e converter um vídeo costuma exigir três programas diferentes.',
    solution:
      'O download passa por um servidor cobalt; o resto roda no aparelho de quem usa: editor de áudio com forma de onda, editor de vídeo com 9:16, GIF e gerador de comandos do yt-dlp.',
    highlights: ['20+ plataformas', 'Editor de áudio e vídeo', 'Zero instalação'],
    stack: ['JavaScript', 'Web Audio API', 'cobalt', 'Vercel', 'Render'],
    repo: 'https://github.com/voidsilva/Puxe',
    demo: { url: 'https://voidsilva.github.io/Puxe/', label: 'Ao vivo' },
    image: { src: '/puxa.webp', alt: 'Tela inicial do PUXA: cola o link, leva o arquivo' },
    accent: '#FF5A1F',
  },
];

/** Outros trabalhos (lista com prévia que segue o mouse). */
export const more: { name: string; note: string; tags: string[]; url: string; live?: string; image?: string }[] = [
  {
    name: 'API REST de Tarefas',
    note: 'Zero dependências: TypeScript nativo no Node 22, JWT feito à mão, scrypt, paginação, Docker e CI.',
    tags: ['TypeScript', 'Node 22', 'Docker'],
    url: 'https://github.com/voidsilva/api-rest-tarefas',
  },
  {
    name: 'Paradoxo',
    note: 'Filosofia em pinturas: um triângulo de Penrose em 3D leva para dois sites sobre Dostoiévski e Montaigne.',
    tags: ['JavaScript', 'WebGL', 'Shaders'],
    url: 'https://github.com/voidsilva/paradox',
    live: 'https://paradoxxx.vercel.app',
    image: '/paradox.webp',
  },
  {
    name: 'BuyBrazil10 · Financeiro',
    note: 'Controle de gastos com dashboard, plano de contas, orçamento por categoria e relatórios em PDF.',
    tags: ['JavaScript', 'Chart.js', 'Supabase'],
    url: 'https://github.com/voidsilva/Projeto-Controle-de-Gastos-Robinson',
    live: 'https://projeto-controle-de-gastos-robinson.vercel.app',
    image: '/gastos.webp',
  },
  {
    name: 'Revisão Adversarial',
    note: 'Skill para Claude Code em PT-BR: uma IA revisa o trabalho de outra, roda os testes e dá o veredito.',
    tags: ['Claude Code', 'IA'],
    url: 'https://github.com/voidsilva/revisao-adversarial',
  },
  {
    name: 'API Paradox',
    note: 'API pública de frases no espírito de O Idiota que nunca entrega a mesma frase duas vezes.',
    tags: ['Node.js', 'API'],
    url: 'https://github.com/voidsilva/api-paradox',
    live: 'https://api-paradox-seven.vercel.app',
  },
  {
    name: 'JogoAlannis',
    note: 'Meu primeiro projeto. Simples, torto e fica no GitHub para sempre.',
    tags: ['HTML'],
    url: 'https://github.com/voidsilva/JogoAlannis.github.io',
  },
];

/** Como eu construo (do README do perfil). */
export const principles: { title: string; text: string }[] = [
  { title: 'Seguro por padrão', text: 'Zod em toda entrada, RLS no banco, rate limit e nenhuma chave sensível no front.' },
  { title: 'Testado', text: 'Vitest, node:test e CI rodando antes de cada merge.' },
  { title: 'Em produção', text: 'Vercel, Docker e GitHub Pages. Tudo que eu faço tem link para clicar.' },
  { title: 'Problema real', text: 'Sistemas usados por empresas de verdade, não só tutorial.' },
];

export const stack: { group: string; items: string[] }[] = [
  { group: 'Linguagens', items: ['TypeScript', 'JavaScript', 'Python', 'SQL'] },
  { group: 'Front-end', items: ['React', 'Next.js', 'Vite', 'Tailwind CSS'] },
  { group: 'Back-end', items: ['Node.js', 'Express', 'FastAPI', 'Zod'] },
  { group: 'Dados e infra', items: ['PostgreSQL', 'Supabase', 'Docker', 'Vercel', 'GitHub Actions'] },
];

/** O objeto do README do perfil, digitado na tela. */
export const codeCard = [
  ['const', ' paulo = {'],
  ['k:papel', '"Full Stack Developer"'],
  ['k:constroi', '["ERPs", "SaaS", "APIs REST", "automações"]'],
  ['k:stack', '{ front: "React", back: "Node", dados: "Postgres" }'],
  ['k:manias', '["Zod em tudo", "RLS em toda tabela", "teste antes do deploy"]'],
  ['k:agora', '"transformando planilha em sistema"'],
  ['k:lema', '"se não está em produção, não está pronto"'],
  ['end', '};'],
] as const;

export const MENU = [
  { id: 'sobre', label: 'Sobre' },
  { id: 'trajetoria', label: 'Trajetória' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'contato', label: 'Contato' },
];
