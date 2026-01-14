# 🚀 Guia de Configuração - Sistema de Barbearia

Este documento contém instruções detalhadas para configurar e executar o projeto localmente, bem como para publicá-lo em produção.

---

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior) - [Download](https://nodejs.org/)
- **npm** ou **bun** (gerenciador de pacotes)
- **Git** - [Download](https://git-scm.com/)

### Verificar instalações

```bash
node --version    # Deve retornar v18.x.x ou superior
npm --version     # Deve retornar 9.x.x ou superior
git --version     # Deve retornar git version 2.x.x
```

---

## 🖥️ Configuração Local (Desenvolvimento)

### Passo 1: Clonar o Repositório

```bash
# Clone o repositório
git clone <URL_DO_REPOSITORIO>

# Entre na pasta do projeto
cd <NOME_DO_PROJETO>
```

### Passo 2: Instalar Dependências

```bash
# Usando npm
npm install

# OU usando bun (mais rápido)
bun install
```

### Passo 3: Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
VITE_SUPABASE_URL=https://pybnetouvghdgkwmcsmm.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB5Ym5ldG91dmdoZGdrd21jc21tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgwNjI0NTQsImV4cCI6MjA4MzYzODQ1NH0.GJOyhj35IZ0cQP3X8lAFmM-r_mF-43Fv_PZOliZQZF8
VITE_SUPABASE_PROJECT_ID=pybnetouvghdgkwmcsmm
```

> ⚠️ **Nota**: Estas são as chaves públicas (anon key) do Supabase. São seguras para uso no frontend.

### Passo 4: Iniciar o Servidor de Desenvolvimento

```bash
# Usando npm
npm run dev

# OU usando bun
bun run dev
```

### Passo 5: Acessar a Aplicação

Abra seu navegador e acesse:

```
http://localhost:8080
```

A aplicação estará rodando com hot-reload (atualização automática ao salvar arquivos).

---

## 🌐 Publicação em Produção

### Opção 1: Lovable (Recomendado - Mais Fácil)

A forma mais simples de publicar é através do próprio Lovable:

1. Acesse seu projeto no [Lovable](https://lovable.dev)
2. Clique em **Share** → **Publish**
3. Seu app estará disponível em uma URL pública automaticamente

#### Domínio Personalizado (Opcional)
1. Vá em **Project** → **Settings** → **Domains**
2. Clique em **Connect Domain**
3. Siga as instruções para configurar seu DNS

---

### Opção 2: Vercel (Gratuito para Projetos Pessoais)

#### Passo 1: Preparar para Build

```bash
# Testar build localmente
npm run build

# O resultado estará na pasta 'dist'
```

#### Passo 2: Criar Conta na Vercel

1. Acesse [vercel.com](https://vercel.com)
2. Crie uma conta (pode usar GitHub)

#### Passo 3: Conectar Repositório

1. No dashboard da Vercel, clique em **Add New** → **Project**
2. Importe seu repositório do GitHub
3. Configure as variáveis de ambiente:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_PROJECT_ID`

#### Passo 4: Deploy

1. Clique em **Deploy**
2. Aguarde o build completar
3. Sua aplicação estará disponível em `seu-projeto.vercel.app`

---

### Opção 3: Netlify

#### Passo 1: Criar Conta na Netlify

1. Acesse [netlify.com](https://netlify.com)
2. Crie uma conta (pode usar GitHub)

#### Passo 2: Deploy via GitHub

1. Clique em **Add new site** → **Import an existing project**
2. Conecte seu repositório GitHub
3. Configure:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Adicione as variáveis de ambiente nas configurações do site

#### Passo 3: Deploy

Clique em **Deploy site** e aguarde a conclusão.

---

### Opção 4: VPS/Servidor Próprio (Docker)

Para ambientes corporativos ou maior controle:

#### Passo 1: Criar Dockerfile

Crie um arquivo `Dockerfile` na raiz:

```dockerfile
# Build stage
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Passo 2: Criar nginx.conf

```nginx
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        location / {
            try_files $uri $uri/ /index.html;
        }

        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
```

#### Passo 3: Build e Run

```bash
# Build da imagem
docker build -t barbearia-app .

# Rodar container
docker run -d -p 80:80 --name barbearia barbearia-app
```

---

## 🔧 Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento |
| `npm run build` | Cria build de produção |
| `npm run preview` | Visualiza build de produção localmente |
| `npm run lint` | Verifica erros de código |

---

## 🔍 SEO e Performance

### Estrutura de SEO Implementada

O projeto inclui otimizações completas para SEO local:

#### Componentes de SEO
- **SEOHead**: Meta tags dinâmicas, Open Graph e Twitter Cards
- **LocalBusinessSchema**: JSON-LD para Google Local Business
- **WebsiteSchema**: Schema.org para o website
- **BreadcrumbSchema**: Navegação estruturada

#### Sitemap Dinâmico
Edge Function disponível em:
```
/functions/v1/generate-sitemap?baseUrl=https://seudominio.com
```

#### Para Prerender (Indexação SPA)

Opção 1 - **Prerender.io** (Recomendado para produção):
1. Crie conta em [prerender.io](https://prerender.io)
2. Configure middleware no servidor (Vercel/Netlify tem suporte nativo)

Opção 2 - **Adicionar vite-plugin-ssr**:
```bash
npm install vite-plugin-ssr
```

#### Verificação de SEO
Use estas ferramentas para validar:
- [Google Rich Results Test](https://search.google.com/test/rich-results)
- [Google PageSpeed Insights](https://pagespeed.web.dev/)
- [Schema.org Validator](https://validator.schema.org/)

---

## 📁 Estrutura do Projeto

```
├── src/
│   ├── components/     # Componentes React reutilizáveis
│   │   ├── landing/    # Componentes da página inicial
│   │   ├── admin/      # Componentes do painel admin
│   │   ├── seo/        # Componentes de SEO
│   │   └── ui/         # Componentes de UI (shadcn)
│   ├── pages/          # Páginas da aplicação
│   ├── hooks/          # Hooks customizados
│   ├── integrations/   # Integrações (Supabase)
│   └── lib/            # Utilitários
├── supabase/
│   ├── functions/      # Edge Functions
│   └── migrations/     # Migrações do banco de dados
├── public/
│   ├── robots.txt      # Configuração de crawlers
│   └── sitemap.xml     # Mapa do site
└── index.html          # HTML principal

---

## 🔐 Painel Administrativo

Para acessar o painel administrativo:

1. Navegue para `/admin`
2. Faça login com uma conta de administrador
3. Gerencie serviços, colaboradores, agendamentos, etc.

> **Nota**: Você precisa ter um perfil de administrador cadastrado na tabela `admin_profiles` do banco de dados.

---

## ❓ Solução de Problemas

### Erro: "Module not found"
```bash
# Limpe o cache e reinstale
rm -rf node_modules
npm install
```

### Erro de conexão com Supabase
- Verifique se as variáveis de ambiente estão corretas
- Confirme que o projeto Supabase está ativo

### Build falha
```bash
# Verifique erros de TypeScript
npm run build 2>&1 | head -50
```

---

## 📞 Suporte

- **Documentação Lovable**: [docs.lovable.dev](https://docs.lovable.dev)
- **Documentação Supabase**: [supabase.com/docs](https://supabase.com/docs)
- **Comunidade Discord**: [discord.gg/lovable](https://discord.gg/lovable)

---

*Última atualização: Janeiro 2026*
