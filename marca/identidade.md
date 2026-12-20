# Identidade da marca — Dia e Beleza

> **Estado: confirmado pelo dono em 25/10/2026** (público, tom de voz e objetivo principal).

## Empresa

- **Nome:** Dia e Beleza
- **Site:** https://diaebeleza.com.br
- **Instagram:** https://www.instagram.com/diaebeleza (conta profissional)
- **O que é:** sistema de agendamento online para salões e profissionais que atendem com hora marcada.
  Cada salão ganha uma página própria (`seusalao.diaebeleza.com.br`) onde a cliente escolhe serviço,
  profissional e horário.
- **WhatsApp de vendas (com IA):** (11) 93335-8205, número próprio do Dia e Beleza desde 14/11/2026; é para onde vão
  os posts, o site e o botão do perfil. Responde na hora, com preços certos, e passa para a equipe quando precisa.
- **WhatsApp de suporte (quem já é cliente):** (11) 93421-1240 (Grupo Alloy, app do celular). Não usar em posts de venda.

## Público-alvo

- **Beleza:** donas de salão e profissionais autônomas: unhas, cabelo, sobrancelha, cílios, maquiagem, barbearia.
- **Clínicas (definido pelo dono em 31/10/2026):** clínicas de estética (facial, corporal, depilação, micropigmentação,
  massoterapia) e, em segundo plano, consultórios que atendem com hora marcada (psicologia, fisioterapia, nutrição).
- Hoje marcam horário pelo WhatsApp e perdem tempo respondendo mensagem. Quem decide e paga é o dono ou a dona.

## O que o produto faz de verdade (conferido no sistema)

- Página de agendamento própria com a cor e o logo do salão.
- Agenda, clientes, serviços, profissionais e bloqueios no mesmo painel, no celular ou no computador.
- Sinal por Pix antes do atendimento (opcional, por profissional).
- Aprovação manual de agendamentos (opcional).
- **Financeiro, resultado do mês** (conferido no código em 20/12/2026, ResumoMensal.jsx, routes/financeiro.py): faturamento bruto,
  menos taxas da maquininha e do Pix (a dona preenche; começam em 0%), despesas e comissões pagas. Sem trava de plano.
- Pacotes, **clube mensal** (a cliente paga uma mensalidade ao salão e usa os serviços do clube; renova com um toque,
  sem cobrança automática; nome "Clube" decidido pelo dono em 15/11/2026), indicações, aniversariantes, financeiro e relatórios.
  **Clube desligado no sistema desde 24/11/2026 ("em breve", decisão do dono; backend/utils/clube.py ATIVO=False): não citar
  clube em post até voltar.**
- **Aniversariantes e cupom de presente** (conferido no código em 25/11/2026, BirthdaysTab.jsx, routes/birthday_coupons.py,
  BookingTab.jsx): lista de quem faz aniversário hoje, na semana e no mês (pela data de nascimento no cadastro), com botão que
  abre o WhatsApp com parabéns pronto (todos os planos). Cupom de presente (Premium, também no teste): código único, desconto em %
  ou R$, validade de 1 a 365 dias, texto pronto para o WhatsApp; a cliente usa ao agendar logada (sem login não há cupom).
- **Pacotes de sessões** (conferido no código em 23/11/2026, PackagesTab.jsx, customer/PackagesSection.jsx, MyPackagesTab.jsx,
  utils/planos.py): a dona escolhe os serviços, quantas sessões, a validade em dias, os dias da semana em que vale e um desconto
  opcional em %; a cliente compra pela página de agendamento e paga por Pix; cada agendamento consome 1 sessão; a cliente vê
  as sessões restantes em "Meus pacotes"; o painel mostra compras ativas e expiradas. Recurso Premium (também no teste grátis).
- Ficha de atendimento digital (anamnese) com modelos para unhas, cílios e sobrancelha, estética e cabelo:
  **corrigido em 02/12/2026, conferido no código (AppointmentCareForm.jsx, routes/care_forms.py):** a profissional preenche a ficha no painel, durante o atendimento; a cliente assina com o dedo na tela do aparelho da profissional ("Pedir assinatura da cliente"); depois de assinada, a ficha não muda, pode ser impressa ou salva em PDF e a cópia vai para a cliente por link no WhatsApp (só leitura). **A cliente NÃO preenche nem assina pelo link dela antes de chegar.** Não há modelo para consultórios de saúde.
- Lembrete por e-mail para a cliente antes do horário.
- **Bela** (conferido no código em 11/11/2026, backend/routes/assistente_salao.py e utils/planos.py): assistente virtual (IA) na
  página de agendamento do salão. Responde as clientes a qualquer hora só com os dados do salão (serviços, preços, profissionais,
  dias de funcionamento e o que a dona escrever); consulta a agenda na hora e mostra horários livres com botão para agendar.
  **Não marca, não reserva e não cancela sozinha**; não inventa preço nem promoção; sem a informação, indica o WhatsApp do salão.
  A dona liga e desliga. **Desde 14/12/2026 vem no plano Pro** (antes, Premium) e no teste grátis (teste = Pro completo); no vitalício só se liberada.
- **Decoração da data** (conferido no código em 13/11 e 14/11/2026, backend/utils/datas_comemorativas.py, DecoracoesCard.jsx,
  PrecoPromo.jsx): Black Friday e Fim de ano na página de agendamento. A dona liga no painel, em Aparência (não liga sozinha);
  faixa com a mensagem dela (até 80 caracteres); desconto opcional de 5 a 30% em todos os serviços ou só nos escolhidos, com
  preço de/por, válido pelo dia do atendimento; ela escolhe os dias (Black Friday entre 01/11 e 07/12; Fim de ano entre 15/11 e
  31/12); a faixa some sozinha no fim. Todos os planos. O desconto não vale em agendamento manual da dona, pacote ou clube.
- **14 dias grátis, sem cartão de crédito.**
- Planos (conferidos no código em 20/12/2026, backend/utils/planos.py; três planos desde 14/12, decisão do dono): **Básico R$ 29,90**
  (até 2 profissionais), **Premium R$ 69,90** (até 6) e **Pro R$ 129,90 por mês** (até 15). Preços sempre
  conferidos na página de planos antes de citar (o valor de R$ 39,90 anotado em 01/11 não é o que o sistema cobra).
- Exemplo real autorizado: o estúdio Unhas Capão (https://unhascapao.diaebeleza.com.br) — **sem citar
  nomes de pessoas nem endereço.**

## Não prometer

- Números de resultado que não foram medidos ("dobre seus clientes", "menos faltas").
- Recursos que o sistema não tem. Na dúvida, conferir antes.

## Identidade visual (da página de vendas)

| Uso | Cor |
|---|---|
| Fundo (papel) | `#FBF6F7` |
| Texto (tinta) | `#21161F` |
| Destaque (esmalte) | `#A3124A` |
| Apoio (blush) | `#F5D7E2` |
| Texto secundário | `#5E525A` |
| Linhas | `#EADDE3` |

- **Fonte:** Bricolage Grotesque (títulos e texto).
- **Estilo:** limpo, muito espaço em branco, poucas cores por arte, sem efeitos chamativos.

## Tom de voz

- Direto, próximo e prático, como uma colega de profissão que entende a rotina do salão.
- Frases curtas. Exemplos concretos da rotina ("cliente pedindo horário às 23h").
- Sem exagero, sem promessas, sem jargão de marketing.
- Slogan atual da página de vendas: "Agenda cheia, sem viver no WhatsApp." (é slogan, não promessa medida).
- **Chamado padrão das legendas (dono, 15/11/2026):** "Monte a sua agenda online completa em poucos minutos. Teste 14 dias
  grátis, sem cartão: toque no link da bio ou fale com a gente no WhatsApp pelo botão do perfil." Link e número escritos
  na legenda não são clicáveis no Instagram: o caminho é sempre o link da bio ou o botão do WhatsApp do perfil.
  "Em poucos minutos" é frase do dono, não número medido; não trocar por tempo exato.

## Objetivos de marketing

1. **Principal:** levar profissionais a criar a página grátis (`diaebeleza.com.br/criar-salao`).
2. Mostrar o produto funcionando (demonstrações curtas).
3. Gerar confiança com casos reais autorizados.
