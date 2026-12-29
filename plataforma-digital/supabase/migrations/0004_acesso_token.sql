-- Token de acesso próprio (não depende do link/código de recuperação do
-- Supabase, que se invalida sozinho quando mais de um evento gera um novo
-- quase ao mesmo tempo — problema real visto com clientes reais). Esse token
-- é só nosso: nós decidimos quando ele expira e quando ele é consumido.
alter table profiles add column if not exists acesso_token text unique;
