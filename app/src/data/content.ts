// Conteúdo do site. Projetos vêm dos repositórios públicos de github.com/voidsilva;
// a história foi contada pelo próprio Paulo.

export const profile = {
  name: 'Paulo Silva',
  brand: 'SilvaDev',
  github: 'https://github.com/voidsilva',
  email: 'prs341450@gmail.com',
};

export const hero = 'Desenvolvedor full stack. Faço sistemas para empresas que ainda dependem de planilha.';

export const about =
  'Gosto de tecnologia desde criança. Hoje, ainda no ensino médio, desenvolvo sistemas para empresas e cuido de cada um do banco de dados até a publicação.';

export const journey: { when: string; title: string; text: string }[] = [
  {
    when: 'Aos 11 anos',
    title: 'O primeiro computador',
    text: 'Tive um notebook na mão pela primeira vez e quis entender o que tinha dentro. Passava as tardes vendo vídeos de hardware, peça por peça.',
  },
  {
    when: 'Antes do ensino médio',
    title: 'Curso de back-end',
    text: 'Foram dois anos estudando banco de dados, regras de negócio e APIs. Terminei há pouco tempo e o certificado está em emissão.',
  },
  {
    when: '1º ano',
    title: 'Desenvolvimento de software na escola',
    text: 'Entrei num ensino médio voltado para a área e publiquei meu primeiro projeto, que continua no GitHub.',
  },
  {
    when: '2º ano',
    title: 'Primeiro lugar na feira de tecnologia',
    text: 'Venci com o Ponto Facial, o controle de presença que fiz para a Curitiba Empreiteira.',
  },
  {
    when: 'Agora',
    title: 'Rumo ao terceirão',
    text: 'Vou terminar a escola e seguir para a graduação na área, sem parar de fazer sistemas.',
  },
];

/** Ponto Facial, explicado de forma simples. */
export const fair = {
  title: 'O projeto que venceu a feira',
  lead: 'O Ponto Facial registra a presença nas obras da Curitiba Empreiteira. Ninguém assina folha: a pessoa olha para a câmera e o ponto está batido.',
  steps: [
    ['A câmera encontra o rosto', 'Ela lê até cinco pessoas de uma vez, então a equipe não precisa fazer fila.'],
    ['O sistema reconhece quem é', 'O rosto é comparado com o cadastro dos funcionários.'],
    ['O ponto fica registrado', 'A pessoa recebe a confirmação por e-mail e o RH acompanha tudo em relatórios.'],
  ],
};

export interface Project {
  id: string;
  name: string;
  kicker: string;
  year: string;
  summary: string;
  problem: string;
  solution: string;
  stack: string[];
  repo?: string;
  demo?: { url: string; label: string };
  image: { src: string; alt: string };
}

export const projects: Project[] = [
  {
    id: 'pontofacial',
    name: 'Ponto Facial',
    kicker: 'Reconhecimento facial para obras',
    year: '2026',
    summary:
      'Controle de presença das obras da Curitiba Empreiteira. O ponto é batido pelo rosto, com relatórios, auditoria e confirmação por e-mail.',
    problem: 'Saber quem chegou em cada obra, todos os dias, sem folha de papel e sem depender de geolocalização.',
    solution:
      'O reconhecimento roda com InsightFace/ArcFace num container separado e identifica até cinco rostos por leitura. São cinco perfis de acesso, do funcionário ao administrador, e os relatórios saem em PDF, XLSX e CSV.',
    stack: ['React', 'TypeScript', 'Python', 'FastAPI', 'InsightFace', 'ONNX Runtime', 'Supabase', 'Docker'],
    repo: 'https://github.com/Projeto-Feira-Maluf-2026/projeto-novo-ponto-facial',
    demo: { url: 'https://curitiba-gestao.vercel.app', label: 'Sistema (requer login)' },
    image: { src: '/pontofacial.webp', alt: 'Visão geral do sistema de ponto facial da Curitiba Empreiteira' },
  },
  {
    id: 'belaways',
    name: 'Belaways Intelligence',
    kicker: 'Sistema interno de uma empresa de cosméticos',
    year: '2026',
    summary:
      'Junta num painel só o estoque, os pedidos, a logística e os alertas da Belaways, que antes ficavam em ferramentas separadas.',
    problem: 'A operação dependia de informações espalhadas entre Tray, Tiny e Supabase.',
    solution:
      'Um painel que conversa com essas ferramentas sem substituí-las, com quatro papéis de acesso, validação com Zod, Supabase Realtime e logs que escondem tokens e segredos.',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'TanStack Query', 'Express', 'Zod', 'Supabase', 'PostgreSQL'],
    repo: 'https://github.com/voidsilva/Belaways-ERP',
    demo: { url: 'https://belaways-erp.vercel.app', label: 'Ao vivo (requer login)' },
    image: { src: '/belaways.webp', alt: 'Painel central do Belaways Intelligence em modo escuro' },
  },
  {
    id: 'greensmanage',
    name: 'GreensManage',
    kicker: 'Gestão de banca por assinatura',
    year: '2026',
    summary:
      'Cada pessoa cria a conta, registra as entradas e acompanha saldo, retorno e meta do mês.',
    problem: 'Quem gerencia banca costuma controlar tudo em planilha, sem visão de ROI nem de meta.',
    solution:
      'Next.js 16 com Server Actions, Supabase Auth e Row Level Security para cada usuário ver só os próprios dados. Tem modo demo sem backend, tema claro e escuro e testes com Vitest.',
    stack: ['Next.js', 'React 19', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Zod', 'Vitest'],
    repo: 'https://github.com/voidsilva/greensmanage',
    demo: { url: 'https://greensmanage.vercel.app', label: 'Ao vivo' },
    image: { src: '/greensmanage.webp', alt: 'Painel do GreensManage com banca, ROI e evolução em 30 dias' },
  },
  {
    id: 'puxa',
    name: 'PUXA',
    kicker: 'Baixar e editar mídia no navegador',
    year: '2026',
    summary:
      'Cole um link do YouTube, TikTok ou Instagram, corte o trecho que quer e baixe. Funciona sem instalar nada.',
    problem: 'Baixar, cortar e converter um vídeo costuma exigir três programas diferentes.',
    solution:
      'O download passa por um servidor cobalt; o resto roda no aparelho de quem usa: editor de áudio com forma de onda, editor de vídeo com 9:16, GIF e gerador de comandos do yt-dlp.',
    stack: ['JavaScript', 'Web Audio API', 'cobalt', 'Vercel', 'Render'],
    repo: 'https://github.com/voidsilva/Puxe',
    demo: { url: 'https://voidsilva.github.io/Puxe/', label: 'Ao vivo' },
    image: { src: '/puxa.webp', alt: 'Tela inicial do PUXA: cola o link, leva o arquivo' },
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
    note: 'Meu primeiro projeto. Vai ficar no GitHub para sempre.',
    tags: ['HTML'],
    url: 'https://github.com/voidsilva/JogoAlannis.github.io',
  },
];

/** Como eu trabalho. */
export const principles: { title: string; text: string }[] = [
  { title: 'Segurança', text: 'Valido toda entrada e limito no próprio banco o que cada usuário pode ver.' },
  { title: 'Testes', text: 'As partes críticas têm teste automático antes de ir para o ar.' },
  { title: 'Publicação', text: 'Entrego o sistema funcionando num endereço que a equipe consegue abrir.' },
];

export const tools =
  'TypeScript, React e Next.js nas telas. Node.js, Express e FastAPI no servidor. PostgreSQL e Supabase nos dados. Docker e Vercel para publicar.';

export const MENU = [
  { id: 'historia', label: 'História' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'contato', label: 'Contato' },
];
