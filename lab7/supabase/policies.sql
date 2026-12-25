-- 2. Права ролей і політики RLS. Виконати після schema.sql.

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Прибрати все, що могло бути видано автоматично, і дати лише потрібне.
-- Роль anon (без входу) не має доступу до жодної таблиці.
revoke all on public.profiles, public.products, public.orders from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (username, phone) on public.profiles to authenticated;
grant select on public.products to authenticated;
grant select on public.orders to authenticated;
-- Без status і created_at: їх визначає база, а не клієнт
grant insert (user_id, items, total, phone, address) on public.orders to authenticated;

-- Свій профіль: читати й змінювати
create policy "Users can view their own profile"
on public.profiles for select
to authenticated
using ( (select auth.uid()) = id );

create policy "Users can update their own profile"
on public.profiles for update
to authenticated
using ( (select auth.uid()) = id )
with check ( (select auth.uid()) = id );

-- Каталог бачать усі, хто увійшов; змінює лише адміністратор у Dashboard
create policy "Products are visible to signed-in users"
on public.products for select
to authenticated
using ( true );

-- Замовлення: лише свої; статус змінює адміністратор
create policy "Users can view their own orders"
on public.orders for select
to authenticated
using ( (select auth.uid()) = user_id );

create policy "Users can create their own orders"
on public.orders for insert
to authenticated
with check ( (select auth.uid()) = user_id );
