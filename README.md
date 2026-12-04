# Convite Digital — Aniversário do Yuri

Landing page responsiva (mobile-first) inspirada no **Athletico Paranaense**, com confirmação de presença (RSVP) integrada ao **Supabase** e painel administrativo protegido em `/admin`.

## Como editar informações, fotos e textos

Tudo pode ser editado facilmente no arquivo [`src/config/event.ts`](src/config/event.ts):
- **Data, horário e local**: preencha os campos `date`, `time` e `location` em `EVENT_CONFIG.event`.
- **Link do mapa**: configurado em `EVENT_CONFIG.event.mapUrl`.
- **Fotos do Yuri**:
  1. Adicione os arquivos de imagem na pasta `public/images/gallery/`.
  2. Liste cada foto no array `EVENT_CONFIG.gallery.photos` (ex.: `{ src: '/images/gallery/yuri-1.jpg', alt: 'Yuri comemorando' }`).

## Como configurar o Supabase

1. Crie um projeto gratuito no [Supabase](https://supabase.com).
2. Abra o **SQL Editor** do projeto e execute todo o conteúdo de [`supabase/schema.sql`](supabase/schema.sql).
   - Isso cria a tabela `rsvps`, ativa o **Row Level Security (RLS)** (bloqueando leitura pública da lista de convidados) e cria a função segura `submit_rsvp` (que evita duplicidades e permite atualização).
3. Crie um usuário administrador em **Authentication → Users → Add user** (e-mail e senha) para acessar `/admin`.
4. Copie `.env.example` para `.env` e preencha:
   ```env
   VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
   VITE_SUPABASE_ANON_KEY=sua-chave-anon-aqui
   ```

## Executar localmente

```bash
npm install
npm run dev
```

- Convite público: `http://localhost:5173/`
- Painel administrativo: `http://localhost:5173/admin`
