# Códigos automáticos — Taverna Hunter (fase de teste)

O evento `events/gameCodesReady.js` inicia o monitor em `core/gameCodes/monitor.js`. O comando `/repetir` e o restante do Yukimaru ficam intactos. Os arquivos experimentais anteriores não são carregados pelo novo evento.

## Ativação no serviço existente do Railway

1. Na ramificação `feature/automatic-game-codes`, execute os testes abaixo. Não abra outro serviço/réplica com o mesmo token.
2. No serviço existente do Yukimaru, selecione temporariamente essa ramificação e defina a variável `GAME_CODES_MODE=test`. O deploy reinicia o bot. Sem essa variável, o monitor fica desativado.
3. O canal de teste (982374337107595294) deve permitir visualizar canal, ler histórico, enviar mensagens e incorporar links. As três primeiras mensagens são identificadas como TESTE AUTOMÁTICO.
4. Verifique os embeds e os logs `[game-codes]`. O primeiro ciclo publica até três códigos disponíveis de cada jogo; os demais formam a linha de base. Depois, o monitor consulta a cada cinco minutos e envia somente códigos inéditos.
5. Para desativar, remova a variável ou use `GAME_CODES_MODE=off` e retorne à ramificação anterior. Não existe um modo que publique nos canais oficiais nesta fase.

## Fontes e formato

- HoYoLAB público (códigos de transmissões/campanhas), Ennead (códigos ativos, notícias do HoYoLAB e calendário). Nenhuma conta de jogador é usada.
- Somente gemas, moeda comum, EXP de personagem/arma. Emojis fornecidos pelo servidor; Dennies usam a Mora. Recompensas sem emoji correspondente usam texto.
- Imagem obrigatória do anúncio da versão, selecionada apenas a partir do feed localizado em português e hospedagem oficial. O idioma é inferido do feed/título, **não** há OCR que garanta a ausência de texto em inglês em futuras artes. Se não achar uma associação adequada, aguarda. A arte de versão futura exige associação explícita ao código; se o calendário falhar, é usada a notícia de atualização mais recente.
- O prazo exato só aparece se informado pela fonte. Códigos listados como ativos pela fonte não são testados em conta de jogador.
- O título distingue transmissão confirmada de código avulso. O campo de recompensas inclui emoji, quantidade e nome para diferenciar raridades. Assinatura Taverna Hunter e ícone do servidor, ou `GAME_CODES_FOOTER_ICON_URL` opcional.
- Banners personalizados no topo, se fornecidos: `GAME_CODES_GI_BANNER_URL`, `GAME_CODES_HSR_BANNER_URL`, `GAME_CODES_ZZZ_BANNER_URL`. A imagem da versão continua obrigatória.
- Estado local JSON, em `GAME_CODES_STATE_FILE` (opcional), ou `$RAILWAY_VOLUME_MOUNT_PATH/.yukimaru-game-codes/test-state.json` se houver volume, ou diretório de execução. Sem volume persistente, um novo deploy pode reconstruir a linha de base pelo histórico do canal e deixar de notificar códigos aparecidos durante a interrupção. Recomenda-se volume persistente já existente; não é provisionado automaticamente.
- Os canais finais estão configurados para referência, porém nenhuma publicação neles é permitida pelo código.

## Testes

```sh
node --test scripts/test-game-codes.js
node scripts/preview-game-codes.js
```

A prévia consulta dados reais e usa um canal simulado; não envia ao Discord. A validação de permissões, renderização no Discord e publicação real depende do deploy de teste.
