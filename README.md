# Ashen Circuit • 0.1.0

Uma batalha em pixel art contra Vesper, o Carrasco Divino. Twin Tails Studios.

## Jogar

Abra index.html em um navegador moderno. Para servir por HTTP, execute `python -m http.server 8000` na raiz e visite http://localhost:8000. Não há dependências de produção nem etapa de build.

| Ação | Teclado | Controle padrão |
|---|---|---|
| Movimento | WASD | Analógico esquerdo |
| Ataque e contra-ataque | J | X |
| Aparar | K | LB |
| Dash | Espaço | A |
| Golpe carregado | Segurar L | Y |
| Super Nova | I | RB |
| Execução | E | B |
| Pausa | Esc | Start |
| Próximo padrão no treino | N | Select |
| Áudio e efeitos reduzidos | M e F | Botões na tela |

Na tela inicial, H abre a ajuda e T inicia o treino. No celular, jogue em paisagem, mova com o lado esquerdo e use os botões à direita. Toque em II para reduzir efeitos ou voltar ao menu.

A barra sob o nome do ataque avança até o impacto ou lançamento. Apare o contato nos primeiros 85 ms da defesa para ganhar energia e uma janela de 400 ms de contra-ataque com J. Até 180 ms, a defesa comum ainda bloqueia o golpe. O × indica um ataque que exige esquiva. Quebre a postura dourada, aproxime-se e execute em até 3 s. A segunda fase começa em 55% da vida. No Eclipse, saia das faixas vermelhas.

## Desenvolvimento

- combat.js contém regras, movimento, colisões e relógio fixo a 120 Hz. Os valores principais de defesa e vida ficam em cfg.
- game.js controla entradas, interface, áudio, animações e desenho em 640 × 360. A taxa de apresentação segue o navegador.
- display.js aplica uma passada opcional em WebGL 2 para luz e vinheta. Arquivos locais e dispositivos incompatíveis usam Canvas 2D.
- art contém as poses, arena, ilustração e trilha original. Os efeitos de combate são sintetizados pelo Web Audio.
- Rode `node tests/duel.cjs` para verificar a lógica sem abrir o navegador.

Combine parâmetros como `?skip=1&phase=2&god=1`. Outros parâmetros incluem training=1, debug=1, hitbox=1, slow=1 e canvas=1. O treino repete um padrão por vez e impede morte. O modo hitbox exibe o alcance do jogador e raios de referência. As áreas de ameaça do chefe aparecem também em jogo normal.

## Limites deste protótipo

As animações usam poses compartilhadas e espelhamento. Corrida e ataque têm conjuntos direcionais reduzidos. A mão da espada pode inverter ao mudar de lado. A trilha usa uma composição contínua e reposicionamento na transformação. O desempenho e o mapeamento de controles precisam de validação em aparelhos físicos.

Próxima versão sugerida — ampliar as poses intermediárias e as diagonais, ajustar o tempo de defesa com relatos de jogadores e validar o desempenho em Android.
