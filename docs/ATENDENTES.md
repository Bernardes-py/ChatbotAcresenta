## Manual de Configuração de Atendentes

### Mapeamento de Setores

- Financeiro → X
- Comercial → Y
- Administrativo → Z

Edite src/config.ts para ajustar os IDs dos agentes conforme o seu sistema.

### Exemplo

```
sectors: [
  { id: 'FINANCEIRO', title: 'Financeiro', agentId: 'X' },
  { id: 'COMERCIAL', title: 'Comercial', agentId: 'Y' },
  { id: 'ADMINISTRATIVO', title: 'Administrativo', agentId: 'Z' }
]
```
