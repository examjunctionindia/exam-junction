-- Telegram PDF integration (metadata only; PDF bytes remain in Telegram)
create table if not exists public.telegram_pdf_files (
  id uuid primary key default gen_random_uuid(),
  original_filename text not null,
  display_name text not null,
  mime_type text not null default 'application/pdf',
  file_size_bytes bigint not null check (file_size_bytes > 0 and file_size_bytes <= 20971520),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.telegram_pdf_sources (
  file_id uuid primary key references public.telegram_pdf_files(id) on delete cascade,
  telegram_file_id text not null,
  telegram_file_unique_id text not null unique,
  telegram_chat_id bigint not null,
  telegram_message_id bigint not null,
  created_at timestamptz not null default now()
);

create table if not exists public.telegram_pdf_batches (
  file_id uuid not null references public.telegram_pdf_files(id) on delete cascade,
  batch_id uuid not null references public.batches(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (file_id, batch_id)
);

create index if not exists telegram_pdf_batches_batch_idx on public.telegram_pdf_batches(batch_id);
create index if not exists telegram_pdf_files_published_idx on public.telegram_pdf_files(is_published);

alter table public.telegram_pdf_files enable row level security;
alter table public.telegram_pdf_sources enable row level security;
alter table public.telegram_pdf_batches enable row level security;

-- Admins may manage metadata and batch mappings. Telegram source IDs remain service-role only.
create policy "Admins manage Telegram PDF metadata"
on public.telegram_pdf_files for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Students read published Telegram PDFs in accessible batches"
on public.telegram_pdf_files for select to anon, authenticated
using (
  is_published = true and exists (
    select 1 from public.telegram_pdf_batches tb
    join public.batches b on b.id = tb.batch_id
    where tb.file_id = telegram_pdf_files.id
      and b.is_published = true
      and (
        b.access_type = 'free'
        or (auth.uid() is not null and exists (
          select 1 from public.batch_access ba
          where ba.batch_id = b.id and ba.student_id = auth.uid()
        ))
        or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
      )
  )
);

create policy "Admins manage Telegram PDF batch mappings"
on public.telegram_pdf_batches for all to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Students read mappings for published accessible PDFs"
on public.telegram_pdf_batches for select to anon, authenticated
using (
  exists (
    select 1 from public.telegram_pdf_files f
    join public.batches b on b.id = telegram_pdf_batches.batch_id
    where f.id = telegram_pdf_batches.file_id
      and f.is_published = true and b.is_published = true
      and (
        b.access_type = 'free'
        or (auth.uid() is not null and exists (
          select 1 from public.batch_access ba
          where ba.batch_id = b.id and ba.student_id = auth.uid()
        ))
        or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
      )
  )
);

-- Source identifiers must never be available to browser clients.
revoke all on public.telegram_pdf_sources from anon, authenticated;
grant all on public.telegram_pdf_sources to service_role;
