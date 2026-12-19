-- Pegar en Supabase > SQL Editor > New query > Run

-- Lo que hay en la despensa (si la fila existe, lo tienen)
create table if not exists despensa (
  hogar        text not null,
  ingrediente  text not null,
  creado       timestamptz default now(),
  primary key (hogar, ingrediente)
);

-- Calendario: qué almuerzo va cada día
create table if not exists plan (
  hogar   text not null,
  fecha   date not null,
  receta  text not null,
  creado  timestamptz default now(),
  primary key (hogar, fecha)
);

-- Recetas propias, editadas, importadas o sugeridas por la IA
create table if not exists recetas (
  hogar   text not null,
  id      text not null,
  datos   jsonb not null,
  creado  timestamptz default now(),
  primary key (hogar, id)
);

-- Acceso con la clave pública (anon). Es una app personal sin login:
-- cualquiera que tenga la URL de la app y el código de hogar podría editar.
alter table despensa enable row level security;
alter table plan     enable row level security;
alter table recetas  enable row level security;

create policy "app despensa" on despensa for all to anon using (true) with check (true);
create policy "app plan"     on plan     for all to anon using (true) with check (true);
create policy "app recetas"  on recetas  for all to anon using (true) with check (true);
