# Erros de execução

(nenhum até agora)

- 2026-10-25: falha ao agendar 2026-10-31_caso-real-estudio-de-unhas: HTTP 403: {'error': 'Scheduled post limit reached', 'code': 'SCHEDULED_POST_LIMIT_REACHED', 'metric': 'posts.scheduled_active', 'message': 'Your Starter plan allows up to 3 active scheduled posts across the workspace.', 'limit': 3, 'used': 3, 'requested': 1, 'remaining': 0, 'periodStart': None, 'per
  - Tratado: item voltou para 'aprovado'; será agendado depois que o post de 25/10 18h sair.

- 2026-10-27: falha ao agendar 2026-11-05_mitos-do-sinal: HTTP 403: {'error': 'Schedule horizon reached', 'code': 'SCHEDULE_HORIZON_REACHED', 'metric': 'posts.schedule_horizon_days', 'message': 'Your Starter plan allows scheduling up to 7 days ahead.', 'limit': 7, 'used': None, 'requested': None, 'remaining': None, 'periodStart': None, 'periodEnd': None, '
  - Tratado: limite do plano Starter (agendar no máximo 7 dias à frente). Item voltou para 'aprovado'; regra adicionada em editorial/rotina.md.

- 2026-10-29: publicação 2026-10-29_como-a-cliente-marca falhou na Publora: PLATFORM_AUTH_EXPIRED Error validating access token: The session has been invalidated because the user changed their password or Facebook has changed the session for security reasons.
  - Tratado (Tarde 13h35): a conexão do Instagram na Publora foi derrubada pela Meta (senha trocada ou sessão invalidada por segurança). Só o dono resolve: reconectar o @diaebeleza na Publora. Agendamento de 05/11 suspenso até reconectar; o Reel de 03/11 também falha se não reconectar antes. Carrossel de 29/10 não saiu (não reagendar o mesmo id sem decisão do dono).

- 2026-11-19: falha ao publicar 2026-11-19_reel-vou-comparecer pela API do Instagram: Container 17904333141655226 com status ERROR.
  - Tratado (Tarde 13h40): reel.mp4 com as mesmas características do Reel de 17/11 que saiu normal; provável falha passageira da Meta. Item voltou para 'aprovado' e o publicar-ig.yml foi disparado de novo (1ª nova tentativa, ainda dentro do limite de 3 h).

- 2026-12-09 13h34: gerar-artes.yml falhou no passo Salvar (execução 48350441563): o `git add *.jpg` exige ao menos um JPG e a pasta do Reel só tinha `reel-animado.html`. Resolvido incluindo `capa.jpg` (quadro 0) na pasta; segunda execução ok (48350785406). Para os próximos Reels animados: incluir `arte.json` ou `capa.jpg` antes de disparar.

- 2026-12-14: a capa dos Reels (`capa.jpg`, gerada pelo video.yml) nunca era enviada pelo `publicar_ig.py`; o Instagram usava o 1º quadro do vídeo e os Reels de 12 a 14/12 aparecem no perfil só com um balão de conversa, sem título. Corrigido no mesmo dia (cover_url com recuo para o quadro padrão se a Meta recusar). Os Reels já publicados não mudam pela API; a capa deles só pode ser trocada pelo app.
