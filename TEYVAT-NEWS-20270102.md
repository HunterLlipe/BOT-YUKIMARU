# Yukimaru — formatos automáticos de Teyvat (02/01/2027)

## Escopo e recuperação

- Produção: Railway `nasty-air` / `production` / `yukimaru-bot`.
- Antes da mudança: commit `002ab6aaf1c9c780f799a29870c9cd334a70b14f`, deployment `b7b98e07-2797-4271-a08f-924d630b99c2`; backup Git `backup/teyvat-news-20270102`.
- Ambiente de teste: `Yukimaru teste`, serviço `yukimaru-code-test`, branch `feature/automatic-game-codes`; backup `backup/yukimaru-teste-20270102`.
- Referências Discord recuperadas via GET: drip `1568115647676940371`, missão `1585719998859575477`, artefatos `1588885609962020925`, manutenção `1567028407408140390`. A referência de artefatos está em Teste Comandos; as demais no canal oficial de anúncios. As referências são exclusivamente de estilo e imagem de fallback, nunca fontes de fatos novos.

## Alterações

- O feed oficial do HoYoLAB continua sendo a fonte das publicações; títulos oficiais preservados. Drip identifica o nome variável do campo elemental e usa somente emojis do aplicativo Yukimaru. Para preservar o título do HoYoLAB quando ele é uma frase de teaser, o nome do personagem e as linhas adicionais ficam na descrição. Nenhuma menção de usuário ou cargo é enviada pelas notícias de Teyvat.
- Mantidos os vídeos em inglês e japonês, o banner Notícias Gerais, o formato de missão (personagem/mundo), imagem e rodapé. Notas oficiais de missão passam a aparecer em Observações quando disponíveis.
- Mantido o OCR anteriormente validado de armas/artefatos; artefatos de uma publicação no mesmo embed, separadores, rótulos sombreados de 2/4 peças, números em negrito, imagem oficial, rodapé, sem link no título. Banner em mensagem separada.
- Manutenção: detecção por título oficial; descrição e seções oficiais completas (informações, compensação, elegibilidade, pré-download), sem estimativas fabricadas. Timestamps F e R somente se houver data, hora e fuso explícitos de início; UTC com deslocamento de horas/minutos. Imagem do aviso quando compatível com a proporção aprovada; caso contrário, obtém dinamicamente a imagem da referência Discord. Banner Manutenção separado.
- Validação de limites de embeds, conteúdo e anexos. Prevenção de duplicidade usa histórico recente paginado, título oficial/legado e links de vídeo; conserva recibo do banner e nonce. Mantida janela anterior de elegibilidade e agendamento (01h, 02h, 04h e 07h de Brasília).
- Não foram modificados canais de destino, configuração Railway, fontes/regras de códigos de resgate, módulos HSR/ZZZ, dependências ou credenciais. Mantido o número de versão do pacote (4.1.1).

## Verificação

Em `Yukimaru teste`, deploy `911f98ba-38b3-40d7-9aea-abfe3df2e818`, commit de teste `0997519d21bd447a65fa2cfa06892096792e99b1`:
- 58 arquivos JavaScript passaram em sintaxe; dependências/lock, Canvas, Sharp, módulos, 15 schemas de comandos e inicialização isolada passaram.
- Testes locais de classificação das categorias, rótulos variáveis do drip, timestamps UTC com offset positivo/negativo/fracionário e datas inválidas, ausência de estimativas, emojis, deduplicação e limites de embeds passaram.
- Validação somente leitura de nove artigos HoYoLAB: drip 47351623; vídeos 48002343 e 47989075; missão mundo 47788141; artefatos 46159967 e 47725768 (quatro conjuntos); manutenção 46208157, 47283828 e 47787792. Banners e imagens HTTP verificados. Nos três avisos de manutenção, a imagem de referência foi utilizada por não haver imagem oficial com padrão de proporções correspondente. A data da versão 7.0 teve timestamp exato verificado. Missão de personagem coberta pelo classificador e pelo mesmo renderizador em teste isolado.
- Logs: `TEYVAT_OFFLINE_OK`, `TEYVAT_INTEGRATION_OK no Discord writes`. Não foi enviada nenhuma mensagem manual de teste. A entrega efetiva de notícias novas será observada na próxima publicação automática elegível; OCR de layouts inéditos permanece sujeito à legibilidade e aos limites (falhas são registradas e não publicadas).

Reprodução: `node scripts/validate-deploy.js`; `node scripts/validate-teyvat.js` (offline), ou `node scripts/validate-teyvat.js --official` (consulta somente leitura com acesso autorizado às referências).
