# Galáxia Dev GG — Portfólio do Lucas Gabriel

[English](README.md) · **Português**

Portfólio pessoal de **Lucas Gabriel** sob sua marca dev **Galáxia Dev GG**
(no logo, "Galaxia Dev" sem acento) — a casa do canal dev dele no YouTube, o GaláxiaDev (@galaxiadev). Desenvolvedor júnior de IA que constrói agentes de
IA e projetos web em público. Um site estático, sem
etapa de build, sem framework e sem imagens pesadas: HTML, CSS e um pouco
de JavaScript progressivo (a página funciona por completo com o JavaScript
desativado).

## O que tem dentro

- **Hero** — quem eu sou e no que estou trabalhando agora.
- **Projetos** — oito projetos selecionados (GalaxyCut, Atlas, Sala de
  Agentes, Caixa Agente, Docs Agente, LearnFlow, CodePreview, Tabuada
  Diária) com links para cada repositório e demo ao vivo, filtráveis por
  categoria.
- **Sobre** — trajetória honesta, sem títulos inflados.
- **Stack** — as ferramentas que realmente aparecem nos meus repositórios.
- **GaláxiaDev** — meu canal dev no YouTube (@galaxiadev): agentes, ferramentas e projetos em público.
- **Contato** — GitHub e YouTube.

## Rodar localmente

Sem dependências. Na raiz do repositório:

```bash
python3 -m http.server 8000
```

Depois abra <http://localhost:8000> no navegador. Abrir o `index.html`
diretamente também funciona.

## Estrutura

```text
.
├── index.html          # a página inteira (HTML semântico)
├── css/
│   └── style.css       # cores sólidas, layout editorial, responsivo
├── js/
│   └── main.js         # melhoria progressiva: filtro, reveal, scrollspy
├── CLAUDE.md           # contexto e regras de design para assistentes de IA
├── README.md           # versão em inglês
├── README.pt-BR.md     # este arquivo (português)
└── LICENSE             # MIT
```

## Notas de design

Cores sólidas com contraste de verdade (texto WCAG AA), Fraunces nos
títulos, IBM Plex Sans/Mono no texto e nos rótulos, hero assimétrico com
texto à esquerda e grade de projetos propositalmente irregular. Nada de
gradiente roxo/azul, nada de glassmorphism, nada de emoji como ícone —
só SVG inline e formas CSS. O movimento é suave e contido: reveals ao rolar com stagger leve,
micro-interações em botões/cards e a marca orbital girando devagar — tudo
desligado em `prefers-reduced-motion`. Foco visível em toda a página.

## Próximo passo

Publicar na Vercel como site estático (sem comando de build, saída = raiz
do repositório) e apontar o link do perfil do GitHub para cá.

## Licença

[MIT](LICENSE) © 2026 Lucas Gabriel
