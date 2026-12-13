# Biblioteca Pensadores 3D — Coleção Grandes Cientistas Sociais

Biblioteca digital tridimensional interativa, moderna, acolhedora e **100% estática** (pronta para publicação no **GitHub Pages**), reunindo os 11 volumes da **Coleção Grandes Cientistas Sociais** (Editora Ática, coordenação geral do Prof. Florestan Fernandes) com capas editoriais exclusivas em 3D, leitor de PDF integrado, busca na camada OCR e caderno de fichamento **Local-First**.

---

## Objetivo do Projeto

Transformar um acervo local de obras clássicas das Ciências Sociais em um espaço de leitura vivo e agradável:
- **Ambiente 3D acolhedor**: estante de madeira quente com iluminação âmbar, alternável entre **Modo Dia** e **Modo Noite**, presets de câmera por disciplina e inspeção 360° de cada exemplar.
- **Capas editoriais exclusivas + preservação histórica**: cada livro possui capa, lombada e contracapa geradas em alta definição (com espessura proporcional ao número de páginas) e preserva a prévia digitalizada da capa original.
- **Estudo reflexivo e Local-First**: leitor de PDF completo no navegador (sem plugins externos), filtros visuais (*Original*, *Sépia*, *Noturno*), busca na camada OCR, marcadores de página e caderno de fichamento salvo localmente via **DuckDB-Wasm (`1.32.0`)**, com exportação em **Markdown (`.md`)** e backup/restauração em **JSON**.

---

## Catálogo dos 11 Volumes

| # | Obra | Disciplina | Organizador(es) | Páginas | Arquivo Web |
|---:|---|---|---|---:|---|
| 1 | **Karl Marx — Sociologia** | Sociologia | Octavio Ianni | 219 | `public/books/marx-sociologia.pdf` |
| 2 | **György Lukács — Sociologia** | Sociologia | José Paulo Netto | 213 | `public/books/lukacs-sociologia.pdf` |
| 3 | **Jürgen Habermas — Sociologia** | Sociologia | Barbara Freitag e Sérgio Paulo Rouanet | 216 | `public/books/habermas-sociologia.pdf` |
| 4 | **Pierre Bourdieu — Sociologia** | Sociologia | Renato Ortiz | 97 *(folha dupla)* | `public/books/bourdieu-sociologia.pdf` |
| 5 | **Nicos Poulantzas — Sociologia** | Sociologia | Paulo Silveira | 179 | `public/books/poulantzas-sociologia.pdf` |
| 6 | **Marx & Engels — História** | História | Florestan Fernandes | 520 | `public/books/marx-engels-historia.pdf` |
| 7 | **Friedrich Engels — Política** | Política | José Paulo Netto | 239 | `public/books/engels-politica.pdf` |
| 8 | **V. I. Lenin — Política** | Política | Florestan Fernandes | 194 *(folha dupla)* | `public/books/lenin-politica.pdf` |
| 9 | **Leon Trotski — Política** | Política | Orlando Miranda | 235 | `public/books/trotski-politica.pdf` |
| 10 | **Che Guevara — Política** | Política | Eder Sader | 219 | `public/books/che-guevara-politica.pdf` |
| 11 | **Ho Chi Minh — Política** | Política | Marta Elena Alvarez | 209 | `public/books/ho-chi-minh-politica.pdf` |

---

## Tech Stack

- **Interface & Build**: React 18 + TypeScript 5 + Vite 6 + TailwindCSS v3 (`lucide-react`, `tailwindcss-animate`)
- **Cena 3D**: Three.js + `@react-three/fiber@8` + `@react-three/drei@9` + texturas procedurais HD em Canvas 2D
- **Leitor de PDF & OCR**: `pdfjs-dist@4` (worker local empacotado pelo Vite, sem CDNs externas)
- **Persistência Local-First**: `@duckdb/duckdb-wasm@1.32.0` (OPFS nativo com fallback automático transparente para ambiente estático)
- **Pipeline de Mídia Offline**: Node.js + Ghostscript + `pdftoppm` + `pdfinfo` + `pdftotext`

---

## Execução Local

```bash
cd biblioteca-pensadores-3d
npm install
npm run dev
```

Para gerar ou atualizar as cópias web otimizadas dos PDFs e as capas originais (preservando intactos os 11 arquivos originais na pasta pai):

```bash
npm run prepare-assets
```

Para validar tipagem e gerar o build de produção:

```bash
npm run typecheck
VITE_BASE_PATH=/biblioteca-pensadores-3d/ npm run build
npm run preview
```

---

## Deploy no GitHub Pages

O repositório já inclui o workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), que ajusta automaticamente o `VITE_BASE_PATH` para o subpath do repositório no GitHub Pages.

1. Inicialize o repositório dentro de `biblioteca-pensadores-3d/` e envie para o GitHub:
   ```bash
   cd biblioteca-pensadores-3d
   git init -b main
   git add .
   git commit -m "feat: Biblioteca Pensadores 3D v1.0.0"
   gh repo create biblioteca-pensadores-3d --public --source=. --push
   ```
   *(Ou conecte manualmente ao repositório remoto desejado com `git remote add origin ...` e `git push -u origin main`.)*
2. No GitHub, acesse **Settings → Pages** e em **Build and deployment → Source** selecione **GitHub Actions**.
3. O workflow publicará automaticamente a aplicação em `https://<seu-usuario>.github.io/<nome-do-repositorio>/`.

---

## Changelog

### v1.0.0 (2026-12-13)
- Lançamento inicial com estante 3D interativa em madeira quente, modos **Dia** e **Noite**, inspeção 360° e capas editoriais exclusivas dos 11 volumes.
- Catálogo 2D acessível com fallback automático para dispositivos sem WebGL.
- Leitor de PDF integrado via `pdfjs-dist` com detecção automática de digitalizações em folha dupla (*Lenin* e *Bourdieu*), filtros visuais (*Original*, *Sépia*, *Noturno*), miniaturas sob demanda e busca na camada OCR.
- Persistência Local-First com `@duckdb/duckdb-wasm@1.32.0`, marcadores, caderno de fichamento com exportação em Markdown (`.md`) e backup/restauração JSON.
- Pipeline automatizado de preparação web dos 11 PDFs e workflow de deploy no GitHub Pages.
