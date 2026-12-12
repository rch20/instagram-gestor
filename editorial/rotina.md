# Rotina automática — @diaebeleza

Executada por uma tarefa agendada 3 vezes ao dia (horário de São Paulo). Cada execução começa do zero:
ler `CLAUDE.md`, `dados/config.json`, `marca/identidade.md`, `editorial/estrategia.md`, `dados/publicacoes.json`
e `registro/pendencias.md` antes de agir.

## Travas (valem para toda execução)

1. Se `dados/config.json` tiver `"pausado": true`, **não criar nem agendar nada**: só conferir publicações e registrar.
2. Enquanto nenhuma publicação estiver com estado `publicado`, não aprovar conteúdo criado pela automação
   (o modo automático só liga depois da primeira publicação confirmada).
3. Limites: no máximo 3 posts de feed por semana (segunda a domingo).
4. Nunca agendar o mesmo `id` duas vezes (o `ferramentas/agendar.py` já recusa).
5. Não responder comentários nem mensagens, não excluir posts, não mudar o perfil, não gastar dinheiro.
6. Nunca inventar número, resultado, depoimento ou recurso. Só afirmar o que está em `marca/identidade.md`.
7. Sem fotos de pessoas. Telas do sistema só reais e sem dados pessoais.
8. Se a mesma etapa falhar 2 vezes seguidas, parar a parte automática, registrar em `registro/erros.md` e avisar o dono.
9. **Canal (desde 29/10/2026): publicação direta pela API** — todo item novo nasce com `"canal": "api"` e
   `agendado_para` com fuso. O `publicar-ig.yml` roda sozinho a cada 15 min e publica na hora; não usar `agendar.yml`
   (a Publora fica desligada; ela recusa itens "api"). Item com mais de 3 h de atraso não sai: dar nova data.
10. Itens com `"canal": "collab_manual"` ou `"canal": "manual"` nunca vão para a Publora nem são aprovados pela automação (são publicados pelo dono no app).

## Formato (desde 27/10/2026 — alcance)

- Perfil novo cresce por Reels: **pelo menos 1 de cada 2 posts novos deve ser Reel** (`"formato": "reel"`,
  lâminas verticais montadas em vídeo por `gerar-artes.yml`). Carrossel fica para conteúdo de salvar.
- Métricas reais do @diaebeleza: `metricas.yml` roda sozinho todo dia (~8h17) e salva `dados/metricas/AAAA-MM-DD-api.*`.
- Concorrentes: `coletar-perfis.yml` toda segunda.

## Equipe de vídeo (desde 12/12/2026, aprovada pelo dono)

- Meta: **7 Reels por semana** (limite em `dados/config.json`), nos 5 moldes aprovados de `editorial/video/moldes.md`
  (2 dor e solução, 2 dica, 1 função em passos, 1 antes e depois, 1 data ou humor). Da semana 2 em diante a automação
  produz e publica sem pedir aprovação, **dentro desses moldes**; formato novo, tema sensível ou promessa comercial nova
  pedem OK do dono.
- Fluxo de um Reel: `videos/<id>/video.json` (uma cena por parágrafo) + `narracao.txt` → narração da voz Dani pelo
  workflow `narracao.yml` do repositório do Dia e Beleza (a chave da ElevenLabs está lá; pasta
  `deploy/tutoriais/reel-<id>`, voz `PznTnBc8X6pvixs9UkQm`, modelo `eleven_v4`; o áudio sai no branch `screenshots`,
  `shots/audio/reel-<id>/`) → copiar `narracao.mp3` e `alinhamento.json` para `videos/<id>/` → `video.yml` (render,
  verificação, `artes/<id>/reel.mp4`, `videos/<id>/folha.jpg`).
- Antes de aprovar: `verificacao.txt` sem FALHOU, folha de contato olhada, revisão adversária de texto (recurso existe
  e funciona como a fala diz; rótulo de tela existe **e** no mesmo papel; pré-requisitos do sistema não omitidos).
- Registrar em cada item: molde, data e métricas em 48 h e 7 dias (`metricas.yml` já traz o tempo médio assistido).

## Manhã (~7h30)

1. Conferir em `dados/publicacoes.json` o que saiu (estado `publicado` com link) e o que deu `erro`.
2. Item `aprovado` com aviso de atraso: dar nova data numa vaga livre e registrar.
2a. Se houver item `aprovado`, `"canal": "api"`, para hoje: disparar `gh api -X POST repos/rch20/instagram-gestor/actions/workflows/publicar-ig.yml/dispatches -f ref=main -f 'inputs[id]=devidos'`.
   A execução espera a hora (pega até 5 h antes) e publica. Motivo: o agendamento de 15 em 15 min do GitHub chega a
   ficar 6 a 8 h sem rodar (visto em 01/11), o que pode estourar o limite de 3 h de atraso.
3. Registrar no `registro/diario.md`: o que saiu, o que está na fila, erros.

## Tarde (~13h30)

1. Garantir conteúdo pronto para os próximos 10 dias, respeitando os limites e os `horarios_padrao`.
2. Para cada vaga: escolher tema pelos pilares de `editorial/estrategia.md`, sem repetir assunto das últimas 4 semanas,
   ler a skill adequada em `ferramentas/instagram-skills/skills/`, escrever arte (`arte.json`) e legenda.
3. Checklist antes de aprovar (todos obrigatórios; registrar no histórico do item):
   - gancho nos primeiros 125 caracteres; um único chamado para ação; 3 a 5 hashtags; 0 a 3 emojis;
   - nada de vocabulário de IA (ver `CLAUDE.md`), nenhum número ou promessa sem fonte;
   - artes geradas por `gerar-artes.yml` e conferidas visualmente (texto legível, nada cortado).
4. Com o checklist completo: marcar `"estado": "aprovado"`, `"aprovado_por": "automacao"`, com data.
5. Conferir que tem `"canal": "api"` e `agendado_para` (a publicação sai sozinha).

## Noite (~21h30)

1. Conferir os estados (como na manhã).
2. Toda segunda-feira: `coletar-perfis.yml` com `diaebeleza` e os concorrentes de `dados/concorrentes.md`; registrar números com data e fonte.
3. Toda segunda-feira: comparar o `*-api.md` mais recente com o de 7 dias antes e com as metas de
   `editorial/estrategia.md`; escrever 3 linhas em `registro/diario.md` (o que subiu, o que caiu, o que muda na semana)
   e avisar o dono com os números.
4. Toda segunda-feira: conferir se https://github.com/sergebulaev/instagram-skills tem versão nova; se tiver, só registrar em pendências (não atualizar sem o dono).
5. Escrever o resumo do dia em `registro/diario.md` e avisar o dono só se algo foi publicado, agendado, falhou ou precisa dele.
