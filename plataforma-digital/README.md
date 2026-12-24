# Plataforma digital — Na Sala da Diretora

Site com login, área da cliente e painel administrativo para o Planner da
Diretora. Next.js, hospedado na **Netlify** (plano gratuito — permite uso
comercial, diferente do plano gratuito da Vercel) + **Supabase** (login,
banco de dados e arquivos). Este README é o guia de referência — a
arquitetura, os custos estimados e as limitações técnicas foram discutidos
e aprovados antes deste código ser escrito (ver o documento "Plataforma
digital — Planner da Diretora").

## Já está no ar

- **Site publicado:** https://plataforma-na-sala-da-diretora.netlify.app
- **Supabase:** projeto criado, banco de dados migrado, conta de admin da
  Eduarda já criada (papel `admin` em `profiles`).
- **Login, recuperação de senha, logout, proteção de rotas** — testado e
  funcionando em produção.
- **Área da cliente:** acessar o planner online, baixar o PDF para iPad,
  tutorial, manual, suporte, minha conta (exportar/excluir dados).
- **O planner (227 páginas, intocado)** com salvamento automático na nuvem
  — substitui o antigo salvamento só no navegador, sem alterar nenhuma
  página, conteúdo ou identidade visual (ver "Como o salvamento em nuvem
  funciona" abaixo).
- **Painel administrativo:** cadastrar (convidar) clientes, bloquear/
  ativar/cancelar acesso, liberar edições do planner, ver quantas clientes
  existem. O admin nunca vê o conteúdo pessoal/financeiro que a cliente
  preencheu — isso é garantido no próprio banco de dados (Row Level
  Security), não só escondido na tela.
- **Webhook da Hubla:** endpoint pronto e publicado, com token já
  configurado (ver seção 3) — falta só cadastrar no painel da Hubla e
  testar com uma venda real (ver limitação abaixo).

## O que ainda depende de você

1. **Checar o e-mail e definir sua senha de admin** (veja o link que te
   passei no chat, ou gere um novo em Supabase → Authentication → Users →
   essa conta → "Send password recovery").
2. **Apontar seu domínio** (`saladadiretora.com`, no Wix) para um
   subdomínio desta plataforma, se você quiser usar um em vez do
   `.netlify.app` — me diga o subdomínio escolhido que eu configuro.
3. **Configurar o webhook de verdade no painel da Hubla** (seção 3) e
   testar com uma venda real ou de teste.
4. **Me passar o conteúdo real** de Tutorial, Manual de instruções e
   Suporte (ainda estão com texto reservado).

## 1. Rodar localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`. As variáveis de ambiente de produção (Supabase,
token da Hubla) já estão configuradas na Netlify; para rodar localmente,
copie `.env.example` para `.env.local` e preencha com os mesmos valores
(Supabase → Project Settings → API).

## 2. Banco de dados (Supabase)

O schema já foi aplicado (`supabase/migrations/0001_init.sql`): tabelas
`profiles`, `planner_dados`, `hubla_eventos`, com Row Level Security. Se
precisar reaplicar ou entender a estrutura, esse arquivo é a fonte da
verdade — nunca edite o banco direto sem registrar a mudança nele também.

Em **Authentication → Email Templates**, vale revisar os textos dos
e-mails de convite e de recuperação de senha (ficam em inglês por padrão).

## 3. Webhook da Hubla

1. No painel da Hubla, crie um webhook apontando para:
   `https://plataforma-na-sala-da-diretora.netlify.app/api/webhooks/hubla`
2. Configure o header de autenticação da Hubla com o token já salvo na
   Netlify (variável `HUBLA_WEBHOOK_TOKEN` — veja o valor em Netlify →
   Site settings → Environment variables, se precisar consultá-lo).
3. Dispare um evento de teste (se a Hubla oferecer esse recurso) ou
   aguarde a primeira venda real.
4. **Importante, já avisado na proposta**: o código em
   `app/api/webhooks/hubla/route.ts` foi escrito com base na documentação
   pública da Hubla, mas não há como garantir que os nomes exatos dos
   campos do payload (tipo de evento, e-mail da compradora) batem 100% sem
   um evento real. Cada evento recebido fica salvo (bruto, completo) na
   tabela `hubla_eventos` — depois do primeiro evento de teste/real, é só
   olhar essa tabela e ajustar os nomes de campo no código se precisar.

## 4. Criar mais contas de admin (se precisar)

De propósito, não existe uma tela para "virar admin sozinha" — isso evita
que qualquer cliente se autopromova. Para dar papel de admin a outra
conta:

```sql
update public.profiles set papel = 'admin' where email = 'outro@email.com';
```
(rodar no SQL Editor do Supabase, projeto `ytbmzkqmbefrwryfvode`).

## 5. Publicar uma atualização

```bash
npm run build          # confere que não há erro antes de publicar
netlify deploy --prod  # publica a versão atual na Netlify
```

(A Netlify CLI já está linkada a este projeto — `.netlify/state.json`.)

## 6. Apontar seu domínio (quando decidir o subdomínio)

Como `saladadiretora.com` já existe no Wix, dá para usar um subdomínio (ex.:
`app.saladadiretora.com`) sem mexer no site principal:

1. Na Netlify, em **Domain management**, adicione o subdomínio escolhido.
2. A Netlify mostra um registro CNAME para adicionar no DNS do domínio.
3. No painel do Wix, em **Configurações do domínio → DNS**, adicione esse
   registro CNAME.
4. Depois de propagar (pode levar algumas horas), atualize o `site_url` e
   o `uri_allow_list` do Supabase (Authentication → URL Configuration) para
   o novo domínio.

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

- O webhook da Hubla precisa de um evento real para validação final (seção 3).
- O conteúdo de "Tutorial", "Manual de instruções" e "Suporte" está com
  texto reservado — falta o conteúdo real.
- Não há hoje uma tela para promover outra pessoa a admin (de propósito,
  por segurança) — isso se faz direto no Supabase (seção 4).
- O Supabase free tier tem um limite baixo de e-mails de autenticação por
  hora — em volume maior de cadastros, vale configurar um provedor de
  e-mail transacional próprio (Authentication → Settings → SMTP Settings).
