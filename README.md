# MetAI

Repositorio inicial do projeto MetAI.

## Como vamos trabalhar

1. Definir o objetivo do produto em uma Issue inicial.
2. Quebrar o trabalho em Issues pequenas, com escopo claro.
3. Criar uma branch por mudanca: `feat/nome-curto`, `fix/nome-curto` ou `docs/nome-curto`.
4. Abrir Pull Requests pequenos para revisao.
5. Manter o `main` sempre funcional.

## Primeiros alinhamentos

- Qual problema o MetAI resolve?
- Quem sao os usuarios principais?
- Qual sera a primeira versao pequena o bastante para validar a ideia?
- Qual stack vamos usar?
- Onde o projeto sera publicado?

## Produto

- [Mapeamento de jornadas de usuario](docs/jornadas-usuarios.md)

## Fluxo local

```bash
git pull origin main
git checkout -b feat/minha-mudanca
# trabalhar, testar, commitar
git push -u origin feat/minha-mudanca
```

Depois disso, abra um Pull Request no GitHub e peca revisao.
