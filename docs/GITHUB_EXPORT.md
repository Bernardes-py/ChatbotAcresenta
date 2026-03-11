# Exportar para GitHub

## URL do repositório
https://github.com/Bernardes-py/ChatbotAcresenta

## Passo a passo (PowerShell)

1. Instale o Git (se ainda não tiver)
2. Na pasta do projeto, execute:

```
powershell -ExecutionPolicy Bypass -File scripts/init-github.ps1
```

Isso irá:
- Inicializar o repositório e criar o commit inicial
- Configurar nome/e-mail local do Git (se não houver)
- Setar o remoto para o repositório informado
- Tentar o push (você pode precisar autenticar)

## Alternativas

- GitHub Desktop: File > Add Local Repository > Publish
- GitHub CLI:
```
gh auth login
gh repo create Bernardes-py/ChatbotAcresenta --source . --remote origin --push --branch main
```
