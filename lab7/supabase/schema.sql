-- 1. Таблиці інтернет-магазину. Виконати першим у SQL Editor.

-- Профіль покупця: один рядок на користувача auth.users
create table public.profiles (
  id uuid not null references auth.users on delete cascade,
  username text not null check (char_length(trim(username)) between 1 and 50),
  phone text,
  primary key (id)
);

-- Каталог товарів
create table public.products (
  id bigint generated always as identity primary key,
  title text not null,
  description text not null default '',
  price numeric(10, 2) not null check (price >= 0),
  category text not null
    check (category in ('smartphones', 'laptops', 'tablets', 'audio', 'watches', 'accessories')),
  image_url text not null,
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);

create index products_category_idx on public.products (category);
create index products_price_idx on public.products (price);
create index products_created_at_idx on public.products (created_at desc);

-- Замовлення: items — копія складу кошика на момент покупки
create table public.orders (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  items jsonb not null check (jsonb_typeof(items) = 'array' and items <> '[]'::jsonb),
  total numeric(12, 2) not null check (total >= 0),
  phone text not null check (trim(phone) <> ''),
  address text not null check (trim(address) <> ''),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'shipped', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

create index orders_user_id_created_at_idx on public.orders (user_id, created_at desc);

-- Профіль створюється сам під час реєстрації; ім'я приходить з options.data у signUp()
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (
    new.id,
    left(coalesce(nullif(trim(new.raw_user_meta_data ->> 'username'), ''), 'Покупець'), 50)
  );
  return new;
end;
$$;

-- Функція потрібна лише тригеру, через API її не викликають
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
