-- Lista de acesso antecipado.
-- A tabela fica em um esquema que a API não expõe. O site só consegue chamar a função
-- public.entrar_na_lista, que grava uma linha e nunca devolve dados de ninguém.

create schema if not exists privado;
revoke all on schema privado from public, anon, authenticated;

create table if not exists privado.lista_espera (
  id bigint generated always as identity primary key,
  nome text not null check (char_length(nome) between 2 and 120),
  email text not null unique check (email = lower(email) and char_length(email) <= 254),
  tipo text not null check (tipo in ('imovel', 'veiculo', 'emprestimo', 'outro')),
  politica text not null,
  consentimento_em timestamptz not null default now()
);
alter table privado.lista_espera enable row level security;
revoke all on privado.lista_espera from public, anon, authenticated;
create index if not exists lista_espera_data on privado.lista_espera (consentimento_em);

create or replace function public.entrar_na_lista(
  nome text, email text, tipo text, consentimento boolean, politica text, site text default ''
) returns void
language plpgsql security definer set search_path = ''
as $$
#variable_conflict use_column
declare
  v_nome text := btrim(regexp_replace(entrar_na_lista.nome, '\s+', ' ', 'g'));
  v_email text := lower(btrim(entrar_na_lista.email));
begin
  -- Campo escondido na página: só robôs preenchem. Responde como se tivesse dado certo.
  if coalesce(entrar_na_lista.site, '') <> '' then return; end if;

  if entrar_na_lista.consentimento is not true then
    raise exception 'consentimento obrigatorio' using errcode = '22023';
  end if;
  if v_nome is null or char_length(v_nome) not between 2 and 120
     or v_email is null or char_length(v_email) > 254 or v_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'
     or entrar_na_lista.tipo is null or entrar_na_lista.tipo not in ('imovel', 'veiculo', 'emprestimo', 'outro')
     or entrar_na_lista.politica is null or entrar_na_lista.politica !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'dados invalidos' using errcode = '22023';
  end if;

  -- Freio contra envio em massa: no máximo 300 cadastros por hora, somando todo mundo.
  if (select count(*) from privado.lista_espera l where l.consentimento_em > now() - interval '1 hour') >= 300 then
    raise exception 'muitos cadastros agora' using errcode = '54000';
  end if;

  -- E-mail repetido não altera o cadastro existente nem avisa que ele já estava na lista.
  insert into privado.lista_espera (nome, email, tipo, politica)
  values (v_nome, v_email, entrar_na_lista.tipo, entrar_na_lista.politica)
  on conflict do nothing;
end
$$;

revoke all on function public.entrar_na_lista(text, text, text, boolean, text, text) from public;
grant execute on function public.entrar_na_lista(text, text, text, boolean, text, text) to anon, authenticated;
