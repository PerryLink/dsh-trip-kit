# dsh-trip-kit

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Orquestrador multimodal de viagens e validador de viabilidade física para DeepSeek Harness: identifica folgas insuficientes em voos domésticos (90 min), internacionais (150 min) e trens de alta velocidade (30–45 min), sobreposições e fechamento de museus às segundas, com cache offline e exportação RFC 5545 `.ics`.**

> Compatibilidade: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero dependências nativas

## Início rápido

```bash
dsh plugin --profile <name> add dsh-trip-kit
```

Confirme que `perrylink-trip-kit` está montado no perfil e valide seus roteiros pelo chat.

## Recursos principais

- **Validação de margens de conexão**: Verifica 90 min em voos domésticos, 150 min em internacionais e 30/45 min em baldeações de trem de alta velocidade.
- **Fechamento às segundas e sobreposições**: Alerta sobre museus às segundas sem `openOnMonday: true` e conflitos de horário (excluindo estadias de hotel).
- **Cache offline e exportação `.ics`**: Salva roteiros JSON localmente e exporta arquivos RFC 5545 padrão.

## Comandos e ferramentas

| Ferramenta | Risco / Acesso | Finalidade |
| --- | --- | --- |
| `trip_plan_multimodal` | R0 (somente leitura) | Organizar voos, trens, hotéis e atrações por data e validar viabilidade |
| `trip_verify_transfers` | R0 (somente leitura) | Verificar margens de conexão, sobreposições e fechamento às segundas |
| `trip_cache_itinerary` | R1 (leitura/escrita local) | Salvar ou carregar cache JSON offline do roteiro |
| `trip_export_ics` | R1 (escrita local) | Exportar o roteiro validado como arquivo RFC 5545 `.ics` |

## Configuração

Nenhuma chave adicional é necessária; `cordis.patch.yml` monta o plugin automaticamente (Cordis ID: `perrylink-trip-kit`).

## Limites de segurança e restrições

- Todas as validações rodam localmente offline, sem reservas nem pagamentos.
- No dia da viagem, confira os horários em tempo real das companhias aéreas e ferroviárias.

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
