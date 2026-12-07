# Estantes das Darlings 2027

Versão 0.1.0 — prévia de desenvolvimento. Next.js, TypeScript e Supabase. Três abas mobile-first, demonstração fictícia separada dos dados reais. O backend já existente usa RLS, RPCs e armazenamento privado. Não há dados reais no código.

## Desenvolvimento
1. Node.js 22+. Execute `npm install`.
2. Copie `.env.example` para `.env.local`. Preencha `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a chave publicável do projeto Supabase (nunca a service role).
3. Execute `npm test` e `npm run dev`. Sem chave, a demonstração funciona separadamente.
4. Antes do deploy, execute `npm run build` e valide em dispositivos reais.

## Revisão necessária
- Confirmar versão das dependências, gerar e versionar o package-lock.json, auditar dependências.
- Validar cadastro, confirmação de e-mail e URL de redirecionamento, recuperação de senha, convites de representante, upload de imagens, RLS com usuários diferentes, fusão de duplicatas e PWA. Nenhuma credencial administrativa é incluída.
- E-mail e senha foram propostos para persistência e recuperação da conta; revisar este fluxo com Cris. Convites reais devem permanecer privados. O ícone/dragão vetorial e capas tipográficas são provisórios (capas reais serão fornecidas pelas integrantes).
- O manifesto é uma base para instalação na tela inicial; ainda não há service worker nem teste de instalação em iOS/Android.
- O deploy foi bloqueado pela Vercel com erro 403. Não publicar sobre o projeto Harry Potter. Criar um projeto separado `estantes-darlings-2027`, configurar as variáveis públicas do Supabase e testar em preview antes de divulgar.
