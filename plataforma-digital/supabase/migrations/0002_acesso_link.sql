-- Guarda o link de acesso (convite/recuperação) gerado para cada cliente, para que
-- a admin possa copiar e enviar manualmente quando o e-mail automático do Supabase
-- falhar (o mailer gratuito do projeto só permite 2 e-mails/hora no total).
alter table public.profiles
  add column if not exists acesso_link text,
  add column if not exists acesso_link_gerado_em timestamptz;
