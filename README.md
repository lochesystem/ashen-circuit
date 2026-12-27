# Ashen Circuit • 0.6.0

Uma batalha em pixel art contra Vesper, o Carrasco Divino. Twin Tails Studios.

## Menus

A abertura monocromática Twin Tails toca uma vez ao carregar a página. Use toque, Enter, Espaço, Esc ou A no controle para pular. O som da vinheta segue o volume de efeitos. Para abrir direto no menu, use `?skip=1`.

O eclipse, o vento e as brasas no menu respeitam a preferência de movimento reduzido do sistema e o modo de efeitos mínimos da pausa.

No GameSir, use o analógico esquerdo ou o direcional, A para confirmar e B para voltar. Na pausa, B ou Start retoma o duelo. Use esquerda e direita nas fileiras de botões e para ajustar o volume. No teclado, use as setas ou WASD, Enter e Esc.

## Duelo

O desafio inicial pode ser pulado por toque ou comando. Vesper muda de fase com 55% de vida. Na derrota, a cena em câmera lenta termina antes de habilitar a revanche. A revanche entra direto na luta.

## Lâmina do Juízo

Abra `?blade=1` e escolha Treinar lâmina para praticar o parry contra o projétil. A preparação na fase I dura 630 ms. A lâmina percorre 384 pixels por segundo e conserva o alcance de 680 pixels. O fogo atrás da lâmina é apenas visual.

## Super Nova

A runa de pedra da Eira acende em azul com a energia cheia e pulsa mais rápido quando o alvo entra no alcance. Com energia cheia e Vesper a até 185 pixels de distância, aperte **RB** no GameSir, **I** no teclado ou **Nova** na tela. A indicação muda de Nova carregada para Nova pronta ao entrar no alcance. Fora do raio ou durante o salto de Vesper, a energia é preservada.

O tempo fica suspenso durante os seis cortes cruzados (55 cada) e a ruptura final (210), totalizando 540 de dano. Eira reaparece do outro lado se houver espaço. Os projéteis voltam a se mover no fim da cena. A mudança de fase e a vitória aguardam o último quadro. Para testar, abra `?nova=1` e escolha Ver Super Nova.

## Configurações

Abra Configurações no menu ou Ajustes na pausa (tecla O ou Y na pausa no GameSir). Altere volume geral, música, efeitos e voz de Vesper por toque, mouse ou setas. No controle, use o direcional, X para ouvir a voz e B para voltar. Os percentuais são salvos no navegador. Padrão restaura a mixagem original.

## Música e vozes

A abertura toca Sanctum. O duelo começa com Verdict e muda para Heresy na explosão da transformação. As três faixas voltam ao início em loop. Se o navegador bloquear áudio automático, toque em Ativar som ou pressione uma seta no menu. M silencia o jogo.

Cada um dos 13 padrões de Vesper tem uma fala ou esforço vocal. Ele reage aos golpes, à quebra de postura e a cada estocada da execução. O arremesso tem uma fala própria. Use o treino para ouvir os ataques individualmente.

## Interface e voz de Vesper

Use as setas e Enter ou o direcional e A para escolher uma opção. Em Controles, toque em Rugido ou Grito para ouvir Vesper. No GameSir use LB e RB. No teclado use K e I. O grito acompanha a Guilhotina, com intervalo mínimo de 10 segundos entre repetições. O rugido acompanha a mudança para a segunda fase. A música de combate mantém o volume durante as falas. As reações de dor usam gravações mais graves e tocam na velocidade original do banco de áudio.

## Execução sincronizada

Quebre a postura de Vesper, aproxime Eira e pressione **B** no GameSir, **E** no teclado ou **EXEC.** no toque. Eira salta e crava a espada três vezes (65 + 85 + 145 de dano). Vesper a arremessa sem causar dano. A troca de fase e a vitória aguardam a aterrissagem.

Para ver a cena diretamente, abra `?execute=1` e escolha **Ver execução**. O treino continua depois da cena.

## Tela cheia e controle

O piso acompanha a largura do aparelho em paisagem. Eira, Vesper e os ataques de área usam as mesmas bordas. O centro e as distâncias de combate permanecem na escala original.

Toque ou clique em Iniciar Duelo para solicitar tela cheia. Se iniciar pelo controle, o navegador pode exigir um toque no ícone no alto da tela. G alterna a tela cheia. Start mostra o guia durante a pausa. LT, RT, cliques dos analógicos, direcional digital e analógico direito não têm ação no duelo.

## Esquiva perfeita

Use A, Espaço ou DASH nos últimos 80 ms antes do contato. Funciona inclusive contra ataques vermelhos. A esquiva perfeita recarrega o dash, concede até 15 de energia e reduz a velocidade da luta a 35% por 0,4 segundo. Use X, J ou REVIDE para contra-atacar de perto ou esquive de novo para se reposicionar. O dash comum mantém 130 ms de invulnerabilidade. Apenas o parry reflete projéteis.

## Golpe carregado

Segure Y, L ou FORTE. Aos 0,65 s a aura muda de turquesa para dourado e a katana brilha. Solte quando quiser para aplicar o golpe completo. Soltar antes do brilho dá um golpe de menor dano.

## Eclipse

No menu, toque em Treinar Eclipse ou pressione V. A transformação usa 16 poses. A espada toca o piso no mesmo passo da simulação que aplica o dano. Os pilares sobem atrás dos personagens e as brasas se apagam depois do impacto.

## Jogar

Para carregar as vozes pelo navegador, use HTTP. Para rodar localmente, execute `python -m http.server 8000` na raiz e visite http://localhost:8000. Não há dependências de produção nem etapa de build.

| Ação | Teclado | GameSir (modo Xbox) |
|---|---|---|
| Movimento | WASD | Analógico esquerdo |
| Ataque e contra-ataque | J | X |
| Aparar | K | LB |
| Dash | Espaço | A |
| Golpe carregado | Segurar L e soltar | Segurar Y e soltar |
| Super Nova | I | RB |
| Execução | E | B |
| Pausa | Esc | Start |
| Próximo padrão no treino | N | Select |
| Áudio e efeitos reduzidos | M e F | Botões na tela |

Na tela inicial, Y no GameSir ou H abre a ajuda e T inicia o treino. No celular, jogue em paisagem, mova com o lado esquerdo e use os botões à direita. Toque em II para reduzir efeitos ou voltar ao menu.

Observe a postura, a espada e o ritmo de Vesper. Apare o contato nos primeiros 85 ms da defesa para ganhar energia e uma janela de 400 ms de contra-ataque com J. Até 180 ms, a defesa comum ainda bloqueia o golpe. Quebre a postura dourada, aproxime-se e execute em até 3 s. A segunda fase começa em 55% da vida.

## Desenvolvimento

- combat.js contém regras, movimento, colisões e relógio fixo a 120 Hz. Os valores principais de defesa e vida ficam em cfg.
- game.js controla entradas, interface, áudio, animações e desenho em 640 × 360. A taxa de apresentação segue o navegador.
- vesper.js desenha os ataques de Vesper com três sequências de 12 quadros e efeitos de luz e chão. Use F para reduzir os efeitos. Rode `node tests/fx.cjs` para validar os eventos de ataque e as faixas do Eclipse.
- Os atlas parryFX e reflectFX têm 12 quadros cada. A defesa usa um brilho no fio da arma e a reflexão cresce a partir do contato.
- motion.js seleciona as poses pelo deslocamento e pelo tempo de cada golpe. Os atlas stride, cut e smite contêm 12 quadros cada. O atlas fence contém 16 quadros de Eira.
- Rode `node tests/motion.cjs` para verificar o contato durante o avanço e o salto. Para comparar versões, rode `node tests/movement.cjs` informando opcionalmente o caminho do combat.js anterior.
- display.js aplica uma passada opcional em WebGL 2 para luz e vinheta. Arquivos locais e dispositivos incompatíveis usam Canvas 2D.
- art contém as poses, arena, ilustração e as trilhas originais. Os efeitos de combate são sintetizados pelo Web Audio.
- Rode `node tests/duel.cjs` para verificar a lógica sem abrir o navegador.

Combine parâmetros como `?skip=1&phase=2&god=1`. Outros parâmetros incluem training=1, debug=1, hitbox=1, slow=1 e canvas=1. O treino repete um padrão por vez e impede morte. O modo hitbox exibe o alcance do jogador e raios de referência. O duelo e o treino usam a mesma preparação corporal, sem trajetórias ou contagem regressiva.

## Limites deste protótipo

As animações usam poses compartilhadas e espelhamento. Corrida e ataque têm conjuntos direcionais reduzidos. A mão da espada pode inverter ao mudar de lado. O desempenho e o mapeamento de controles precisam de validação em aparelhos físicos.

Próxima versão sugerida — ampliar as poses intermediárias e as diagonais, ajustar o tempo de defesa com relatos de jogadores e validar o desempenho em Android.
