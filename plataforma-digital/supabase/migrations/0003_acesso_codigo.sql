-- Guarda também o código de acesso (OTP) junto com o link, para a admin poder
-- mandar um código curto pelo WhatsApp em vez de um link longo (mais fácil de
-- copiar e digitar, e não depende de clique em link que pode quebrar no app
-- de mensagens). Mesmo token por trás dos dois: o cliente pode usar qualquer um.
alter table public.profiles
  add column if not exists acesso_codigo text;
