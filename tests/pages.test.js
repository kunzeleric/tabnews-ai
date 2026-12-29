import { expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

test('a home retorna 200 e mostra "Em Construção"', async () => {
  const response = await fetch(`${baseUrl}/`);
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch(/<title>[^<]*Em Construção[^<]*<\/title>/);

  // Só o conteúdo visível: ignora o <head> e os scripts do Next.js.
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0];
  expect(main).toMatch(/em construção/i);
});

test("um endereço que não existe retorna 404", async () => {
  const response = await fetch(`${baseUrl}/endereco-que-nao-existe`);

  expect(response.status).toBe(404);
});
