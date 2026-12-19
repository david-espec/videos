# Formatos Virais de Referência — playbook do David

Use esta skill ao criar qualquer vídeo curto para o TikTok do David (@shyne.plamb) ou ao analisar referências virais que ele enviar. Ela destila a análise técnica (quadro a quadro e de áudio, 19/12/2026) de 5 vídeos virais do Instagram que o David separou porque gostou. Inspiração de formato, nunca cópia de conteúdo, personagem, marca ou texto dos originais.

Combine com: [Vídeo Cinematográfico](../video-cinematografico/SKILL.md) (método de direção do David: história completa, continuidade, duração pela história, faixa 45–90s) e [Produção TikTok dentro da cota](../producao_tiktok_cota/SKILL.md) (orçamento de clipes). Plano e log do canal: `~/workspace/tiktok-estrategia/PLANO.md` e `LOG.md`.

## Regra de tempo universal (todos os 5 seguem)
- **0–2s gancho:** quebra de padrão visual + verbal simultâneos. Nada de intro, logo ou "fala galera".
- **Até 6s promessa ou prova:** número concreto, resultado ou pergunta que só fecha no fim (loop aberto).
- **Blocos de 4–8s:** cada bloco entrega um micro-payoff (item revelado, etapa concluída, tensão subindo). Nunca um bloco só de transição.
- **60–85% da duração:** virada ou payoff principal.
- **Últimos 10%:** CTA (pergunta que força comentário ou palavra-chave) depois do payoff, nunca antes.
- **Fim conversa com o início:** última imagem/frase remete à primeira (loop e replay).
- História completa sempre: começo, meio que prende, encerramento natural e satisfatório. Não encerrar no clímax, não acelerar o final.

## Áudio e sincronia (medido nas referências)
- Mixagem alvo: **-14 LUFS** integrados, true peak ≤ -1 dB.
- **Zero silêncio** > 0,25s em vídeo narrado: narração direta e contínua, sem pausas artificiais (regra do David), música por baixo sem competir.
- Micro-estímulo sonoro a cada **0,4–0,6s**: ataque de palavra, pop, whoosh curto, clique de selo.
- **Corte no som, não depois dele:** troca de cena/estação alinhada ao início da palavra-chave da narração (tolerância < 120ms), com efeito curto no mesmo frame.
- Palavra-chave da legenda muda de cor exatamente quando é falada.
- ASMR é a exceção: silêncios reais entre sons amplificados, ~-18 LUFS.

## Gráficos e movimento (medido nas referências)
- Fundo escuro quente (quase preto, marrons #070608–#221712), **um único acento saturado** por vídeo — padrão do canal: laranja.
- Tipografia gigante bicolor (branco + acento); palavra-chave ocasional em itálico serifado para contraste.
- Elementos de interface como narrativa: selos de progresso ("02 ✓"), medidores, linhas de mapa, números enormes como prova.
- **Ritmo sem corte:** nos formatos motion/3D quase não há corte duro (1 em 43s na referência). O ritmo vem de movimento interno contínuo — câmera deslizando entre estações de uma jornada única, elementos entrando, tipografia se montando. Nunca parecer colagem de clipes.
- Exceção diálogo/história: cortes de 1–2s shot/reverse-shot, mesmo cenário e luz.
- Legenda: palavra por palavra ou frase curta com palavra-chave no acento; área segura do TikTok; nunca cobrir o payoff visual.

## Os 5 formatos (receitas)
### A) Revelação numerada (motion tipográfico)
Estrutura: ordem/quebra de padrão 0–1s → promessa numerada + mapa 1–6s → itens em blocos de 6–8s, cada um **demonstrado** visualmente, com selo de progresso → último item é o mais curioso ("o que quase ninguém percebe") → pergunta final com placar ("quantos você percebeu? _/5").
Serve para: psicologia da atenção, truques do cérebro, curiosidades listáveis. Produção: camada gráfica editada (tipografia/selos/mapa) sobre fundo escuro animado; não precisa de clipe gerado por item — economiza cota.

### B) Micro-história 3D com virada
Estrutura: setup + humilhação/tensão 0–25% → escalada → objeto da virada em close sem explicar (~45%) → revelação visual grande (60–75%) → reação exagerada → frase-assinatura repetida com sentido invertido → fechamento motivacional.
Serve para: disciplina, estudo, academia, superação — mistura história com o tempero emocional que o público do canal já provou curtir. Personagens 3D consistentes, mesmo cenário/hora, legenda pequena de diálogo.

### C) Máquina/laboratório de etapas
Estrutura: gancho com número/horário concreto 0–4s → processo abstrato virando máquina 3D física com módulos numerados 01–0X, ~4s por etapa, câmera deslizando lateralmente → resultado saindo da máquina (payoff) → expansão do benefício → CTA palavra-chave.
Serve para: experimento de psicologia (cada etapa do experimento = um módulo), como o cérebro funciona, processos invisíveis. Número concreto em tudo.

### D) Mascote recorrente
Estrutura: resultado + prazo 0–3s (prova antes do método) → método desmontado em camadas → benefício → dor do espectador espelhada (mascote perde a cor) → CTA duplo comenta + segue.
Serve para: identidade de canal a médio prazo (mascote próprio do PLAMB), séries recorrentes. Cenário fixo, objetos 3D flutuando conforme a fala, legenda palavra por palavra em caixa.

### E) Objeto impossível ASMR
Estrutura: 6–10s, um plano macro só, fundo preto, luz dramática lateral; 0–2s objeto impossível em silêncio → ação satisfatória única (cortar/abrir/derreter) com som amplificado → interior revelado → loop.
Serve para: post leve sem narração. Um clipe gerado basta.

## Como produzir com as ferramentas daqui
1. Roteiro fechado antes de gerar, já dividido nos blocos de 4–8s com o micro-payoff de cada um e a palavra-chave de sincronia.
2. Clipes gerados (~10s) só para a camada 3D/cinematográfica, cada um continuando movimento, ambiente, paleta e luz do anterior. Orçar clipes pela skill de cota; formatos A e E economizam cota.
3. Camada gráfica na edição (ffmpeg/PIL ou equivalente): tipografia, selos, medidores, legendas palavra por palavra com destaque sincronizado à narração.
4. Áudio em 3 camadas: narração contínua, música discreta, efeitos nos ataques (pop/whoosh/clique). Normalizar para -14 LUFS.
5. Revisão antes de postar: gancho ≤2s? promessa até 6s? micro-payoff em cada bloco? virada 60–85%? CTA só depois do payoff? fim conversa com início? nenhum silêncio morto? nenhum corte fora do ataque da palavra?

## Banco de ideias derivadas (originais, para o ciclo)
1. "5 truques que seu cérebro usa pra te prender no celular" (formato A)
2. Experimento de Asch como laboratório de módulos (C)
3. Micro-história do cara subestimado na academia/faculdade, virada de disciplina (B)
4. "O que acontece no seu cérebro às 3h da manhã" em etapas (C)
5. Objeto impossível ASMR semanal: planeta de vidro, coração de cristal (E)
6. Teste do marshmallow como "máquina de tentação" (C)
7. Desafio "não pisca" de percepção com pergunta final (A)
8. Efeito espectador em história 3D com virada (B)
9. Mascote PLAMB apresentando curiosidades (D)
10. Meta real: "minha IA posta enquanto eu tô na faculdade" (C/B) — ocasional, sem pivotar o canal

## Ao receber nova referência do David
Analisar de verdade antes de opinar: duração e linha do tempo (início/meio/fim com timestamps), detecção de cortes e duração mediana de plano, loudness e silêncios, densidade de picos de áudio, sincronia corte×som, paleta dominante, estrutura de gancho/promessa/payoff/CTA. Registrar o que é reutilizável como formato nesta skill e o que é só daquele vídeo. Ferramentas usadas na análise original: ffprobe/ffmpeg (scene detect, loudnorm, silencedetect), frames com timestamp, quantização de paleta com PIL.

## Referência 6 — "Direção, não prompt" (Alan Santos, Instagram, 77s; analisada 19/12/2026)
Métricas: 35,1 mil plays, 1.595 curtidas e 1.849 comentários (comentário > curtida: efeito do CTA palavra-chave "comenta DIRETOR"). Legenda sem hashtags: primeira linha é o CTA, segunda é a dor.
Estrutura: dor comparativa 0–6s ("a sua parece barata, as virais parecem estúdio; é o mesmo Claude") → reframe ("não é prompt maior, é direção") → causa (sem direção, a IA adivinha mil coisas e escolhe o caminho seguro) → 4 camadas dirigidas, cada uma com autoridade citada: movimento (princípios Disney 1981), luz (olho vai ao ponto mais claro), câmera, som (Lucas: som é metade do filme) → demonstração antes/depois num objeto só (água-viva brilhante) → a skill como solução → CTA palavra-chave + segue.
### O que absorver na produção do David
- **Decidir tudo antes do primeiro quadro:** ficha de direção por cena preenchida antes de gerar (movimento, luz, câmera, som) — já é o método dele; agora com nome e checklist.
- **Movimento com curvas, nunca linear:** especificar nos prompts de geração e na edição: acelera devagar e freia devagar (slow in/out), antecipação (recua um pouco antes da ação), follow-through (pontas continuam após o corpo parar). Movimento em velocidade constante = cérebro lê "falso" em meio segundo.
- **Luz com ponto focal:** um ponto mais claro por cena guiando o olho; nunca iluminar tudo igual. Reforça o acento laranja único.
- **Som dá peso:** efeito sonoro sincronizado ao movimento (não só música de fundo); movimento sem som não tem massa.
- **Formato antes/depois:** demonstrar a mesma cena sem e com direção é conteúdo em si (meta ocasional) e prova de qualidade.
- **CTA palavra-chave** gera comentário acima da curtida quando há entrega prometida; usar com parcimônia e só quando houver algo real a entregar (parte 2, lista, guia).
