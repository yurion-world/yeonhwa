-- 연화 이달의 책: 감상과 추천 저장 (Supabase SQL Editor에 통째로 붙여넣고 Run)
create table if not exists public.book_comments (
  id bigint generated always as identity primary key,
  book text not null check (char_length(book) between 1 and 40),
  body text not null check (char_length(body) between 1 and 80),
  name text not null check (char_length(name) between 1 and 20),
  created_at timestamptz not null default now()
);
alter table public.book_comments enable row level security;
drop policy if exists "read book comments" on public.book_comments;
create policy "read book comments" on public.book_comments for select using (true);
drop policy if exists "add book comments" on public.book_comments;
create policy "add book comments" on public.book_comments for insert with check (true);
grant select, insert on public.book_comments to anon, authenticated;

-- 추천은 직접 읽거나 지울 수 없고, 아래 두 함수로만 세고 바꿔요
create table if not exists public.book_likes (
  book text not null check (char_length(book) between 1 and 40),
  vid text not null check (char_length(vid) between 8 and 64),
  created_at timestamptz not null default now(),
  primary key (book, vid)
);
alter table public.book_likes enable row level security;

create or replace function public.book_like_count(p_book text) returns integer
language sql security definer set search_path = '' as
$$ select count(*)::int from public.book_likes where book = p_book $$;

create or replace function public.book_like_set(p_book text, p_vid text, p_on boolean) returns integer
language plpgsql security definer set search_path = '' as
$$
begin
  if p_on then
    insert into public.book_likes (book, vid) values (p_book, p_vid) on conflict do nothing;
  else
    delete from public.book_likes where book = p_book and vid = p_vid;
  end if;
  return (select count(*)::int from public.book_likes where book = p_book);
end
$$;
grant execute on function public.book_like_count(text) to anon, authenticated;
grant execute on function public.book_like_set(text, text, boolean) to anon, authenticated;
