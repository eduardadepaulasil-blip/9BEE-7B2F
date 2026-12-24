# Plataforma digital — Na Sala da Diretora

Site com login, área da cliente e painel administrativo para o Planner da
Diretora. Next.js (hospedado na Vercel) + Supabase (login, banco de dados e
arquivos). Este README é o guia de configuração e deploy — a arquitetura,
os custos estimados e as limitações técnicas já foram discutidos e
aprovados antes de este código ser escrito (ver o documento "Plataforma
digital — Planner da Diretora").

## O que já está pronto

- Login por e-mail/senha, recuperação de senha, logout, proteção de rotas.
- Área da cliente: acessar o planner online, baixar o PDF para iPad, tutorial,
  manual, suporte, minha conta (exportar/excluir meus dados).
- O planner (227 páginas, intocado) com salvamento automático na nuvem —
  substitui o antigo salvamento só no navegador, sem alterar nenhuma página,
  conteúdo ou identidade visual (ver "Como o salvamento em nuvem funciona"
  abaixo).
- Painel administrativo: cadastrar (convidar) clientes, bloquear/ativar/
  cancelar acesso, liberar edições do planner, ver quantas clientes existem.
  O admin nunca vê o conteúdo pessoal/financeiro que a cliente preencheu —
  isso é garantido no próprio banco de dados (Row Level Security), não só
  escondido na tela.
- Webhook da Hubla: estrutura pronta para liberar o acesso automaticamente
  quando uma venda é aprovada (ver limitação importante abaixo).

## O que ainda depende de você

1. Criar o projeto no [Supabase](https://supabase.com) e no
   [Vercel](https://vercel.com) (contas no seu nome/CNPJ).
2. Rodar a migração SQL (abaixo).
3. Configurar as variáveis de ambiente (abaixo).
4. Criar sua própria conta de admin (abaixo — é um passo manual, de
   propósito, por segurança).
5. Configurar o webhook de verdade no painel da Hubla e testar com uma venda
   real ou de teste — **isto não pôde ser testado aqui**, como já avisado na
   proposta original.

## 1. Configurar o Supabase

1. Crie um projeto em supabase.com.
2. Em **SQL Editor**, cole e rode o conteúdo de
   `supabase/migrations/0001_init.sql`.
3. Em **Authentication → Email Templates**, revise os textos dos e-mails de
   convite e de recuperação de senha (ficam em inglês por padrão).
4. Em **Authentication → URL Configuration**, defina a "Site URL" como o seu
   domínio (ex.: `https://nasaladadiretora.com`) — é para onde os links dos
   e-mails apontam.
5. Em **Project Settings → API**, copie a "Project URL", a chave `anon` e a
   chave `service_role` (esta última é secreta, nunca a compartilhe).

## 2. Variáveis de ambiente

Copie `.env.example` para `.env.local` (desenvolvimento) e preencha. Em
produção, configure as mesmas variáveis em **Vercel → Settings →
Environment Variables**:

- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — do passo 1.5.
- `SUPABASE_SERVICE_ROLE_KEY` — do passo 1.5 (nunca com prefixo `NEXT_PUBLIC_`).
- `HUBLA_WEBHOOK_TOKEN` — invente uma senha longa e aleatória; é o mesmo
  valor que você vai colar no painel da Hubla ao criar o webhook (veja seção
  5).

## 3. Rodar localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## 4. Criar sua própria conta de admin

De propósito, não existe uma tela para "virar admin sozinha" — isso evita
que qualquer cliente se autopromova. Para criar a primeira conta de admin
(a sua):

1. No painel do Supabase, **Authentication → Users → Add user** (ou peça
   para o próprio formulário de convite do painel administrativo te
   convidar, depois de ter pelo menos uma conta admin — ou seja, para a
   primeira conta, use o painel do Supabase mesmo).
2. No **SQL Editor**, rode:
   ```sql
   update public.profiles set papel = 'admin' where email = 'seu@email.com';
   ```
3. Pronto — ao fazer login com essa conta, `/admin` fica acessível.

## 5. Configurar o webhook da Hubla

1. No painel da Hubla, crie um webhook apontando para
   `https://seu-dominio.com/api/webhooks/hubla`.
2. Configure o header de autenticação da Hubla com o mesmo valor de
   `HUBLA_WEBHOOK_TOKEN` que você colocou na Vercel.
3. Dispare um evento de teste (se a Hubla oferecer esse recurso) ou aguarde
   a primeira venda real.
4. **Importante, já avisado na proposta**: o código em
   `app/api/webhooks/hubla/route.ts` foi escrito com base na documentação
   pública da Hubla, mas não há como garantir que os nomes exatos dos
   campos do payload (tipo de evento, e-mail da compradora) batem 100% sem
   um evento real. Cada evento recebido fica salvo (bruto, completo) na
   tabela `hubla_eventos` — depois do primeiro evento de teste/real, é só
   olhar essa tabela e ajustar os nomes de campo no código se precisar.

## 6. Publicar na Vercel

1. Suba este projeto para um repositório Git (ou use a CLI da Vercel direto).
2. Importe o projeto em vercel.com, escolha o plano **Pro** (o Hobby não
   permite uso comercial).
3. Configure as variáveis de ambiente (seção 2).
4. Aponte seu domínio (Vercel → Settings → Domains) e ajuste o DNS conforme
   a própria Vercel instrui.
5. Configure também o SPF/DKIM do domínio no seu provedor de e-mail
   transacional, para os e-mails de convite/recuperação de senha não caírem
   em spam.

## Como o salvamento em nuvem funciona (sem alterar o planner)

O planner em si (`public/planner/`) é uma cópia exata, sem nenhuma
alteração de conteúdo, diagramação ou identidade visual, da versão já
entregue e aprovada. A única mudança é em **como ele salva o que a cliente
digita**:

- `public/planner/cloud-sync.js` (novo) é carregado antes do `app.js`
  original (que continua 100% intocado). Ele busca os dados salvos na
  nuvem e os coloca no armazenamento local do navegador *antes* do `app.js`
  iniciar — então o `app.js` encontra os dados normalmente, sem saber que
  vieram da nuvem.
- Esse mesmo arquivo também intercepta cada vez que o `app.js` grava algo
  localmente e manda uma cópia para `/api/planner-data`, que grava no
  Supabase (isolado por cliente).
- Resultado: a cliente pode preencher o planner num tablet e continuar no
  computador depois — e, se ela limpar os dados do navegador, nada se
  perde.

## Limitações já conhecidas (ver a proposta original para a lista completa)

- O webhook da Hubla precisa de um evento real para validação final (acima).
- O conteúdo de "Tutorial" e "Manual de instruções" está com texto reservado
  — falta você me passar o conteúdo real.
- "Suporte" está com e-mail/contato de exemplo — falta você definir o canal.
- Não há hoje uma tela para promover outra pessoa a admin (de propósito, por
  segurança) — isso se faz direto no Supabase (seção 4), e só a pessoa que
  já tem acesso ao painel do Supabase consegue fazer.
