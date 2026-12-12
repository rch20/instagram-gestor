# Diagnóstico de vídeo — 12/12/2026

Fontes (dados reais):
- Conta: Instagram Graph API v21, `dados/metricas/2026-12-12-api.json` (coletado 12/12 09h10). A conta existe
  desde 25/10/2026, então "90 dias" = todos os 22 posts.
- Nicho: Apify `apify/instagram-reel-scraper`, execução ciVKsGVlmTedF5JUQ (12/12), 24 Reels públicos desde 13/09
  de @trinksoficial, @booksybrasil, @appbarber, @simplesagenda e Collabs deles. Plays, curtidas e duração são públicos;
  alcance e retenção dos concorrentes não são públicos.

## A conta (@diaebeleza)

25 seguidores. 28 dias: alcance 72, 8 visitas ao perfil, 2 cliques no link da bio. Nenhum post teve salvamento;
2 compartilhamentos no total.

| Formato | Posts | Alcance por post | Observação |
|---|---|---|---|
| Reel publicado pela API (lâminas animadas, 18 a 38 s) | 10 | 3 a 6 (média 4,2) | Tempo médio assistido 2,9 a 11,5 s |
| Reel postado pelo dono no app (mascote "23h47", voz e som, 25 s) | 1 | **53** | 77 visualizações, 9,9 s de média (cerca de 40%), 1 compartilhamento |
| Carrossel ou foto | 11 | 3 a 41 | O melhor foi o Collab com a @ollgaoliveiranails (41, 4 visitas, 1 seguidor) |

Indisponível: horários dos seguidores (`online_followers` volta vazio; a Meta só entrega com mais seguidores),
cliques por post (a Meta não dá para o link da bio por post) e visitas/seguidores por Reel.

## O nicho

| Perfil | Reels próprios (plays) | Destaques |
|---|---|---|
| Trinks (98 mil seg.) | 700 a 1.150 | **36.315 plays**: "Dezembro é agenda cheia e WhatsApp que não para" (36 s, dor + época + "Comente IA", 1º de uma série) |
| Booksy (63 mil) | 1.600 a 2.600 | 6.702: piada de 19 s "A mensagem que o barbeiro mais recebe no fim do mês" (Collab com criador) |
| AppBarber (36 mil) | 700 a 2.150 | Collabs com barbeiros: 3.100 a 8.000 (rosto de profissional real + cupom) |
| Simples Agenda (19 mil) | 590 a 920 | Lista de funções com emoji: ~5 curtidas cada |

## Leitura

O que funciona na conta: personagem com voz, situação da rotina e som (o único Reel com alcance fora dos seguidores);
Collab com profissional real. O que funciona no nicho: uma dor específica da época contada como cena (não como lista),
humor curto, e rosto de profissional real. Reels de marca listando funções rendem pouco até para quem tem 20 a 100 mil seguidores.

Parar de fazer: Reel de lâminas de texto sem voz; lista de funções; mais de uma ideia por vídeo; publicar e não comparar.

Atenção: o salto de 3–6 para 53 tem duas causas misturadas (vídeo diferente E postado pelo app). Ainda não dá para
saber qual pesou. Por isso a hipótese 2.

## 3 hipóteses para a semana 1

1. **Cena com narração bate lâmina de texto.** Medida: alcance e tempo médio dos 7 Reels contra a média 4,2 dos 10 Reels de lâminas.
2. **Canal de publicação.** Publicar 2 Reels parecidos, um pela API e um pelo app (com áudio do app), e comparar alcance em 48 h.
3. **Curto e engraçado (8 a 15 s) retém mais que tutorial (30 s+).** Medida: tempo médio ÷ duração.
