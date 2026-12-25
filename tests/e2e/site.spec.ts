import AxeBuilder from '@axe-core/playwright';
import { expect, test as base } from '@playwright/test';

/** Todo teste falha se a página soltar erro, violar a política de segurança ou pedir algo que não existe. */
const test = base.extend<{ quiet: void; expected404: boolean }>({
  expected404: [false, { option: true }],
  quiet: [
    async ({ page, expected404 }, use) => {
      const problems: string[] = [];
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error' && !(expected404 && m.text().includes('404'))) problems.push(m.text());
      });
      page.on('response', (r) => {
        if (r.status() >= 400 && !expected404) problems.push(`${r.status()} ${r.url()}`);
      });
      page.on('request', (r) => {
        if (!/^(http:\/\/localhost|data:|blob:)/.test(r.url())) problems.push(`pedido externo: ${r.url()}`);
      });
      await use();
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

const PROJECTS = [
  ['belaways', 'Belaways Intelligence'],
  ['pontofacial', 'Ponto Facial'],
  ['greensmanage', 'GreensManage'],
  ['puxa', 'PUXA'],
] as const;
const PAGES = ['/', '/privacidade', ...PROJECTS.map(([id]) => `/projetos/${id}`)];

for (const path of PAGES) {
  test(`${path} abre certo, sem rolagem lateral e acessível nos dois temas`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://silvadev.xyz${path === '/' ? '' : path}`);
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /^https:\/\/silvadev\.xyz\//);
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);

    await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important } [data-in] { opacity: 1 !important; transform: none !important }' });
    for (const theme of ['claro', 'escuro']) {
      await page.evaluate((t) => (document.documentElement.dataset.tema = t), theme);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' ')}`)).toEqual([]);
    }
  });
}

test('cartão abre a janela, muda o endereço e volta com o botão do navegador', async ({ page }) => {
  await page.goto('/');
  const card = page.getByRole('link', { name: 'Ponto Facial' });
  await card.click();
  const y = await page.evaluate(() => scrollY);
  const dialog = page.getByRole('dialog', { name: 'Ponto Facial' });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL('/projetos/pontofacial');

  await page.goBack();
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL('/');
  expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThan(2);

  await page.goForward();
  await expect(dialog).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Ponto Facial' })).toBeVisible();
});

test('janela fecha no Esc e no X, e passa por todos os projetos', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Belaways Intelligence' }).click();
  for (const [id, name] of [...PROJECTS.slice(1), PROJECTS[0]]) {
    await page.getByRole('button', { name: 'Próximo projeto' }).click();
    await expect(page.getByRole('dialog', { name })).toBeVisible();
    await expect(page).toHaveURL(`/projetos/${id}`);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL('/');

  await page.getByRole('link', { name: 'Belaways Intelligence' }).click();
  await page.getByRole('button', { name: 'Fechar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL('/');
});

test('janela abre e fecha sem o recurso de transição do navegador', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(Document.prototype, 'startViewTransition');
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'PUXA' }).click();
  await expect(page.getByRole('dialog', { name: 'PUXA' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('projetos privados não têm link para o código nem para o sistema', async ({ page }) => {
  for (const id of ['belaways', 'pontofacial']) {
    await page.goto(`/projetos/${id}`);
    await expect(page.getByText('Projeto privado')).toBeVisible();
    await expect(page.locator('main a[target=_blank]')).toHaveCount(0);
    expect(await page.content()).not.toContain('vercel.app');
  }
});

test('tema escolhido continua depois de recarregar', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /tema claro e escuro/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'escuro');
  await expect(page.locator('meta[name=theme-color]')).toHaveAttribute('content', '#111214');
});

test('menu leva até as seções, também a partir de outra página', async ({ page }) => {
  await page.goto('/privacidade');
  await page.getByRole('navigation').getByRole('link', { name: 'Sobre' }).click();
  await expect(page).toHaveURL('/#sobre');
  await expect(page.locator('#sobre')).toBeInViewport();
  await page.getByRole('navigation').getByRole('link', { name: 'Contato' }).click();
  await expect(page.locator('#contato')).toBeInViewport();
});

test('logo e rodapé voltam ao início com transição', async ({ page }) => {
  await page.goto('/#contato');
  await expect(page.locator('#contato')).toBeInViewport();
  await page.getByRole('link', { name: 'SilvaDev, voltar ao início' }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page).toHaveURL('/');
  await expect(page.locator('html')).not.toHaveClass(/vt-/);

  await page.getByRole('link', { name: 'Voltar ao topo' }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.locator('html')).not.toHaveClass(/vt-/);

  await page.goto('/projetos/puxa');
  await page.getByRole('link', { name: 'SilvaDev, voltar ao início' }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1, name: /cansaram da planilha/ })).toBeVisible();
  await expect(page.locator('html')).not.toHaveClass(/vt-/);
});

test('copiar e-mail avisa que copiou', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await page.getByRole('button', { name: 'Copiar e-mail' }).click();
  await expect(page.getByRole('status')).toHaveText('E-mail copiado');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('prs341450@gmail.com');
});

test.describe('sem JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('o conteúdo aparece e os cartões levam às páginas', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Outros trabalhos' })).toBeVisible();
    await page.getByRole('link', { name: 'GreensManage' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'GreensManage' })).toBeVisible();
  });
});

test.describe('endereço errado', () => {
  test.use({ expected404: true });
  test('mostra a página 404 com saída', async ({ page }) => {
    const res = await page.goto('/nao-existe');
    expect(res?.status()).toBe(404);
    await page.getByRole('link', { name: 'Voltar ao início', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: /cansaram da planilha/ })).toBeVisible();
  });
});

test('arquivos de apoio existem', async ({ request }) => {
  for (const file of ['/robots.txt', '/sitemap.xml', '/manifest.webmanifest', '/.well-known/security.txt', '/icone-512.png', '/CNAME', '/opengraph-image.jpg']) {
    expect((await request.get(file)).status(), file).toBe(200);
  }
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of PAGES) expect(sitemap).toContain(`<loc>https://silvadev.xyz${path}</loc>`);
});
