'use strict';

/* 通讯立绘。两人各自使用 170 × 206 的胸像画幅，曲线和色阶在离屏画布上一次成稿。 */
const CommPortraits = (() => {
  const { illustration, V, H, paint, line, oval, bloom } = AssetLab;
  const portraits = new Map();
  const width = 170;
  const height = 206;
  const navy = '#131927';
  const gilt = '#704029';

  function eye(g, x, y, scaleX, scaleY, angle, irisX, blue, tense) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(scaleX, scaleY);
    const lid = blue ? 'M-14-2 C-7-4.9 5-5.6 13 1' : 'M-14-1 C-7-6.8 6-7.9 13 0';
    const lash = blue ? 'C6-6.3-4-6.5-12-4.6L-16-4.8L-14-2Z' :
      'C6-8.5-5-8.9-13-3L-16-3.3L-14-1Z';
    const ink = blue ? '#37202a' : '#221a25';
    const bottom = blue ? 'C5 4.9-4 5-10 1.8Z' : 'C7 6.1-3 6.8-10 2.7Z';
    g.save();
    if (tense) g.transform(1, .06, 0, .8, 0, .6);
    paint(g, lid + 'Q8-9-1-8.9 Q-10-7.4-14-1Z', '#bd71664a');
    const mask = paint(g, lid + bottom, V(g, -5, 9, '#99879b', '#f3e9ee', '#fffefa'));
    g.save();
    g.clip(mask);
    const colors = blue ? ['#122938', '#105478', '#21abc3', '#9cf6e5'] :
      ['#14131f', '#272434', '#564753', '#ba9380'];
    const radius = blue ? 5.9 : 6.15;
    oval(g, irisX, -.4, radius, 6.55, colors[0]);
    oval(g, irisX, -.55, radius - .86, 5.85, V(g, -5, 10, ...colors));
    for (let i = 0; i < 16; i++) {
      const a = .05 + Math.PI * i / 15;
      const u = Math.cos(a), v = Math.sin(a);
      const r = 3.4 + .35 * (i % 3);
      line(g, `M${irisX + u * r} ${v * r - 1} L${irisX + u * 4.85} ${v * 5 - .7}`,
        i % 2 ? colors[3] + 'aa' : colors[0] + '90', .25);
    }
    oval(g, irisX, -.96, 3.3, 3.98, blue ? '#0c2030' : '#151220');
    paint(g, 'M-17-9H15V1Q2-4-15 .2Z', '#3c2b4954');
    // 镜像眼角时保持两眼的光源在同一侧。
    const side = Math.sign(scaleX);
    oval(g, irisX - side * 2.6, -2.25, 1.57, 1.13, '#fffcf4', null, 0, -.39 * side);
    oval(g, irisX + side * 2.94, 2.02, .78, .54, blue ? '#d5ffff' : '#ffecd9', null, 0, -.48 * side);
    oval(g, irisX - side * 3.55, .14, .42, .4, '#fffef4df');
    g.restore();
    paint(g, lid + lash, ink);
    paint(g, blue ? 'M-9-3L-13-5.4L-11-3.2L-16-4.7L-13-.9Z' :
      'M-8-4.6L-12.4-4.8L-10-3.9L-14.5-4L-12.4-2.3Z', ink);
    line(g, blue ? 'M-10 1.9Q-6 4.5 1 3.9 M8 3Q11 2 12 1' :
      'M-10 2.7Q-5 5.85 .9 4.8 M6 4.1L9 3.1', '#8f5558b3', .46);
    line(g, blue ? 'M-10-6Q-1-8 8-4' : 'M-10-6.5Q-2-10.2 7-6.4', '#a86260a8', .46);
    g.restore();
    g.restore();
  }

  function pilotSuit(g) {
    const steel = V(g, 152, 59, '#556979', '#314454', '#1e2c3a');
    const collar = V(g, 143, 69, '#4d6171', '#2e4455', '#192d3d');
    const alloy = H(g, 1, 54, '#77909d', '#46576a', '#324557');
    paint(g, 'M-6 218V189Q1 173 26 166L53 156L67 146L103 147L122 159Q153 165 168 179L177 194V218Z', steel, navy, 1.3);
    paint(g, 'M5 210L38 176L53 157L115 153L142 171L169 182L174 214Z', '#162132');
    paint(g, 'M53 158L64 147L97 145L110 151L120 156L127 180L114 190L107 216H57L66 188L59 186Z', collar, navy, 1.35);
    paint(g, 'M108 153L117 157L121 174L111 185L101 176Z M64 154L86 164L77 184L68 184L60 161Z',
      V(g, 153, 32, '#94a6b2', '#546b7b'), '#1f2e3d', .8);
    line(g, 'M64 155L60 161L68 183L76 183 M111 156L117 159L120 173L111 183', '#bdd0d8aa', .88);
    paint(g, 'M60 215L69 192L73 187L98 178L110 190L105 214Z', '#111a29', '#334756', 1);
    paint(g, 'M64 214L74 191L97 182L106 190L101 214Z', '#263749', '#0d1727', .94);
    paint(g, 'M73 199L95 189L100 194L95 200L71 210Z', steel, navy, .9);
    line(g, 'M75 199L94 190 M124 193L115 202L120 209 M38 204L50 196', '#8497a3', .84);
    line(g, 'M77 202L87 197 M89 196L91 195', '#99eae7', 1.15);
    paint(g, 'M-5 204L2 178Q11 168 41 161Q48 160 53 165L58 176L52 187L32 193L20 207L-1 210Z', alloy, navy, 1.2);
    paint(g, 'M-2 189L4 177Q18 168 41 164L50 166L53 171L46 179L31 184L16 199L1 199Z', '#455b6d', '#1b2838', .88);
    line(g, 'M1 187L5 177Q20 168 42 165L49 167L52 171 M45 180L31 185L16 200', '#adc2ce', .83);
    line(g, 'M8 186L18 180 M8 190L24 181', '#8edce1', 1.23);
    paint(g, 'M122 159Q149 164 170 178L176 197L166 202L137 193L126 182Z', '#253546', navy, 1.2);
    paint(g, 'M127 166L136 165L158 174L170 186L167 192L144 184L132 177Z', '#1d2b3a', '#172233', .83);
    line(g, 'M126 163L137 163L159 172 M134 178L147 184 M113 191L124 183', '#839cac', .68);
    for (const [x, y] of [[42, 170], [45, 181], [3, 196], [157, 185], [125, 176], [103, 193]]) {
      oval(g, x, y, 1.53, 1.45, '#172533', '#627685', .45);
      line(g, `M${x - .67} ${y - .15}l1.25-.55`, '#a6bac7', .56);
    }
  }

  function pilotFace(g, tense) {
    const skin = V(g, 63, 90, '#e9b0a2', '#ffdec9', '#f6d3be');
    paint(g, 'M62 128L107 134L107 153L110 160L100 175Q78 170 65 155Z',
      H(g, 63, 45, '#bc7b72', '#f4cdb5', '#e7b9aa'), '#57353e', .95);
    paint(g, 'M61 131L103 141L106 149L99 156L93 159Q78 154 67 144L71 154L64 149Z', '#995960a8');
    paint(g, 'M69 148Q78 164 84 166Q78 164 75 161Z M103 150Q102 161 96 173L99 173Z', '#bb7e76');
    const face = paint(g, 'M48 101L47 78L75 50L120 48Q133 57 132 84L127 107Q127 116 123 123C117 132 110 138 104 146Q100 151 95 150Q77 145 60 133L52 123Q45 125 39 119Q33 109 36 101Q40 95 48 101Z', skin, '#603c45', .94);
    g.save();
    g.clip(face);
    paint(g, 'M40 92L70 47L131 50L132 97L127 112Q131 84 120 65Q117 76 104 81L108 75Q100 81 86 86L91 80Q78 87 69 87L73 83L55 91Q45 103 52 115L42 107Z', '#c27b76a3');
    paint(g, 'M51 118Q60 134 81 143L99 150L108 142L98 157L59 144Z', '#bb6f676b');
    bloom(g, 89, 108, 39, 29, '#fff8e5a2');
    bloom(g, 69, 104, 18, 9, '#f38e843f');
    bloom(g, 120, 104, 12, 8, '#f2897c36');
    g.restore();
    paint(g, 'M39 104Q43 99 47 106L46 111L49 117Q42 116 40 113L44 114Z', '#bd7770');
    line(g, 'M40 108Q42 104 45 107L44 111Q46 115 48 116 M41 116L46 119', '#995456', .8);
    eye(g, 73, 95.2, 1.05, 1.01, -.052, 1.45, false, tense);
    eye(g, 115.7, 93.6, -.76, 1, -.13, .55, false, tense);
    paint(g, tense ? 'M54 86Q61 80 73 83L93 91L89 92Q72 85 54 86Z M105 89Q118 79 127 82Q117 82 105 92Z' :
      'M54 86Q65 79 88 86L91 88.9Q75 85 64 85Z M105 87Q116 78 127 82Q117 81 106 89Z', '#30212b');
    if (tense) line(g, 'M94 91L96 92 M103 91L102 93', '#b66d65', .53);
    paint(g, 'M101 99Q102 106 107 112Q108 115 102 119L105 113Z', '#d68e80a1');
    line(g, 'M101.3 99.5Q101 104 105.8 111.4Q106.9 113.4 103 117.7 M98 116.4L99.3 116.1', '#9a5557', .77);
    line(g, 'M100.4 102Q100.8 105.8 103 109.4', '#fff6e3', 1);
    paint(g, 'M91 134Q98 135 102 133Q98 137 94 135Z', '#cb817a91');
    paint(g, tense ? 'M84 130Q90 127 98 127.3L108 128L107 128.6L96 128.4Z' :
      'M84.5 128.9Q90 129 96 128L108 126.8Q105 128.6 98 128.8Q91 130.1 84.5 129.6Z', '#84454b');
    line(g, 'M94 131.1L100 131', '#ffe9d5', .88);
  }

  function pilotHair(g) {
    const hair = V(g, 16, 94, '#394052', '#2d3346', '#171d2d');
    const contour = paint(g, 'M22 88Q19 80 19 67L16 74Q17 58 24 51L17 57Q25 39 40 31L28 34Q42 22 61 21L54 17Q74 13 92 19L87 13Q102 15 116 25L114 22Q128 30 132 43L134 36Q145 53 142 73L140 68Q139 86 131 98L127 108Q128 96 129 88Q130 72 121 62Q119 72 110 79L112 71Q104 79 91 82L97 74Q85 82 69 85L76 78Q64 84 54 87L60 80C50 86 48 97 49 110L44 104L39 113L30 102Z', hair, '#111727', 1.04);
    g.save();
    g.clip(contour);
    paint(g, 'M17 75Q21 35 63 23Q48 24 36 28Q53 20 75 24L68 19Q87 20 102 29L93 18Q114 25 124 43L122 30Q131 45 131 55Q125 45 119 42L124 53Q116 40 101 36L105 44Q96 35 82 31L88 38Q68 31 43 40L53 39Q29 47 17 75Z', '#485065');
    paint(g, 'M21 78C24 57 43 40 74 39L61 44Q72 42 85 41Q63 48 55 59Q72 51 87 49L75 59Q91 53 104 45L100 56Q107 49 108 41L114 50L113 39Q126 42 134 63Q137 46 128 39Q121 30 98 24L105 36Q92 30 78 28L85 37Q50 27 23 58Z', '#566075');
    paint(g, 'M24 81Q29 55 62 44Q37 61 34 76Q41 65 63 57Q45 73 42 90Q47 74 66 65L82 56Q65 73 60 80Q81 71 100 54Q93 68 79 77L88 74L79 81L53 91L51 109L41 108Z M127 55Q135 64 132 80L142 58L137 95L124 110Z', '#171e3080');
    paint(g, 'M19 68Q28 40 50 36L40 41Q56 35 70 36Q46 41 39 49L48 45Q29 54 19 68Z M64 52L75 45L71 49L85 43L77 49Z M80 61Q91 51 103 47L96 53Z M110 38Q116 40 119 46Z M126 52Q133 57 134 67Z', '#717d917d');
    line(g, 'M22 77C27 50 51 41 68 38 M36 68Q47 50 70 44 M29 39Q39 30 56 27 M61 19Q72 17 82 21 M90 20Q97 22 105 29 M121 35Q128 42 131 52', '#838ba286', .56);
    line(g, 'M25 80Q29 55 56 45 M42 82Q54 65 78 54 M61 79C72 69 90 64 102 50 M73 82Q88 74 97 66 M99 82Q110 70 114 58 M115 72Q121 62 120 55 M131 94Q137 77 133 68 M99 18Q117 25 123 40', '#0c15268f', .79);
    line(g, 'M37 58Q46 49 54 47 M57 45L64 43 M67 49L73 46 M84 56L94 50 M97 49L99 47 M112 41L116 45 M128 54L131 58', '#a3aabeaa', .68);
    g.restore();
    paint(g, 'M52 92Q56 84 66 79Q57 85 52 92Z M86 85Q98 78 103 69Q98 80 86 85Z M108 79Q117 70 118 66Q115 75 108 79Z', '#1a1b2a');
  }

  function headset(g) {
    const shell = V(g, 75, 43, '#abc4d1', '#496577', '#1b3042');
    paint(g, 'M21 82L26 76L32 76Q43 79 43 98Q44 111 35 117L26 116Z', '#152536', navy, 1.2);
    oval(g, 29.3, 96.7, 12.2, 21.3, shell, '#101d30', 1.1, -.13);
    oval(g, 27.5, 96.4, 10.1, 18.3, '#476072', '#92b2c1', .73, -.12);
    oval(g, 27.5, 97, 8.5, 15.5, '#223b4b', '#0f283c', .85, -.12);
    line(g, 'M18.7 91Q20.2 75 29 80 M31 84Q37.4 94 34.9 103.4', '#c1e1eb', .81);
    bloom(g, 27.2, 97, 8, 15, '#6de9e68f');
    paint(g, 'M24 91L28 89.6L30.1 92L30.6 102.4L27 105L24.9 103Z', '#8ef5ed', '#53b9b9', .52);
    line(g, 'M25 92L25.5 98', '#d7fff8', .89);
    line(g, 'M33 114C42 122 48 128 64 128', '#152739', 3.55);
    line(g, 'M33 113.2C43 121 49 126.4 64 127.1', '#62869a', 1.05);
    paint(g, 'M63 125.8L72 126.1Q76 128.3 72 130.2L63 130.2L61 128Z', V(g, 126, 4, '#8197a4', '#233749'), navy, .95);
    line(g, 'M64 126.9L69 127', '#a1c2c9', .67);
  }

  function drawPilot(g, tense) {
    g.translate(0, -4);
    paint(g, 'M30 79L103 56L135 73L128 110L116 117L84 136L64 145L64 140L57 139L59 136Q51 134 45 122L38 119Z', '#1f2331', navy, .93);
    pilotSuit(g);
    pilotFace(g, tense);
    pilotHair(g);
    headset(g);
  }

  function commanderHair(g) {
    const hair = H(g, 25, 145, '#ffd68a', '#ca8b56', '#674039', '#b77544', '#ffe0a0');
    const mass = paint(g, 'M37 56Q47 31 99 39Q141 43 145 74C147 97 147 118 162 134L181 151L175 194L39 189L16 173C32 161 40 149 43 131Q47 118 39 104L31 82Z', hair, '#4d2b2f', 1.04);
    g.save();
    g.clip(mass);
    paint(g, 'M40 92C63 140 37 159 32 168Q68 152 69 124Z M122 79Q136 128 158 147L147 147L171 170L171 184L107 142Z', '#7744349e');
    paint(g, 'M37 92Q54 132 39 150L50 142Q45 154 25 166L13 173Q51 135 37 92Z M129 91Q145 138 160 144Q151 142 147 138L167 154L183 151Q143 117 143 82L140 94L138 86Q136 102 146 124Q134 107 129 91Z', '#ffdd92');
    paint(g, 'M41 103Q55 141 31 155Q47 138 41 103Z M136 100Q143 129 157 136Q141 121 136 100Z M128 99Q134 130 143 134Q132 122 128 99Z', '#fff4cb');
    line(g, 'M127 96Q128 121 141 135 M137 88Q142 119 157 134 M145 100Q148 122 165 137 M136 107Q144 140 166 149 M51 111Q58 142 42 156 M55 123Q60 137 52 150 M46 114Q53 138 37 154', '#75402dc7', .56);
    line(g, 'M136 104Q139 121 150 133 M142 97Q148 125 159 132 M144 123Q154 141 172 147 M131 118Q134 132 146 139 M32 158Q42 150 45 139 M46 137Q51 119 46 109 M39 157L46 149', '#fff1c3', .88);
    g.restore();
    line(g, 'M26 173C15 159 51 155 42 112 M30 166C17 165 39 151 40 144 M144 78Q145 111 160 125Q169 134 175 135', '#d69c60', .89);
  }

  function gold(g, y, h) {
    return V(g, y, h, [0, '#b47839'], [.23, '#ffdb86'], [.46, '#fff0aa'], [.64, '#cf8f42'], [1, '#91542f']);
  }

  function star(g, x, y, size) {
    g.save();
    g.translate(x, y);
    g.scale(size, size);
    paint(g, 'M0-5L1.8-1.8L5 0L1.8 1.8L0 5L-1.8 1.8L-5 0L-1.8-1.8Z', '#f9d67d', '#673b22', .51);
    paint(g, 'M0-5L1.8-1.8L0 0L-1.8 1.8L-5 0H0V5L1.8 1.8L5 0H0Z', '#b17032');
    paint(g, 'M0-4.6L-1.7-1.7L0 0Z M0 0L1.7-1.7L4.7 0Z', '#fffae1');
    oval(g, 0, 0, .93, .93, '#fff9cd', '#976133', .44);
    g.restore();
  }

  function epaulette(g, x, y, angle, length) {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    const plate = `M-6 0Q-6-6 0-6L${length}-4.4V4.6L0 6Q-6 6-6 0Z`;
    paint(g, plate, gold(g, -6, 12), navy, 1.3);
    line(g, `M-2 4L${length} 3 M0-4L${length}-3`, '#673b21', .86);
    line(g, `M1 3L${length} 2 M1-3.4L${length}-2.5`, '#fff4b1', .73);
    for (let d = 6; d < length; d += 2.7) {
      const edge = 3.1 - d / length;
      paint(g, `M${d} ${-edge}l1.2 .2 1.5 ${edge} -1.5 ${edge} -1.2 .2 1.4 ${-edge}Z`, '#a36531');
      line(g, `M${d + .4} ${-edge}l1.5 ${edge} -1.5 ${edge}`, '#fff3b8', .42);
    }
    oval(g, 0, 0, 3.4, 3.4, gold(g, -3, 6), gilt, .66);
    star(g, 0, 0, .53);
    g.restore();
  }

  function commanderCoat(g) {
    const wool = H(g, 0, 170, '#3a4155', '#182034', '#292e40', '#131c2e');
    const braid = gold(g, 151, 56);
    paint(g, 'M-6 211L0 178Q8 170 36 164L64 151L78 141L120 129L141 150L177 162V216Z', wool, '#17131f', 1.25);
    paint(g, 'M-5 187L8 177L39 167L31 186L6 200L0 213Z M62 211L68 161L97 159L115 169L89 212Z', '#39415975');
    epaulette(g, 50, 160, 2.75, 57);
    epaulette(g, 155, 162, .29, 27);
    paint(g, 'M23 209L22 201L49 190L60 179L65 183L62 213 M82 213L110 175L131 136L147 154L147 184L126 193L112 179L97 206Z', '#151b2a', '#0a101c', .94);
    paint(g, 'M30 185L60 153L77 143L61 178L46 191Z M113 176L131 135L148 153L147 185L126 193Z',
      V(g, 140, 52, '#111a2b', '#2b3145'), '#0b1220', 1.15);
    line(g, 'M22 206L22 201Q39 196 47 191L60 179 M35 179L30 185L43 190 M113 176L125 191L146 184L147 154', braid, 1.9);
    line(g, 'M23 201Q37 195 46 191 M114 176L125 190L145 183L146 157 M32 185L42 189', '#ffde84', .61);
    star(g, 133, 179, 1.37);
    g.save();
    g.translate(45, 178);
    g.transform(.74, -.4, -.06, .85, 0, 0);
    star(g, 0, 0, 1.26);
    g.restore();
    paint(g, 'M59 216L61 167Q62 152 74 144L125 128L132 137L125 157L113 168L94 183L82 171L82 186L69 215Z', '#111726', '#0e111e', 1.1);
    paint(g, 'M73 145L90 159L124 130L131 136L121 159L112 168L94 180L82 168L81 186L70 214L61 216L64 164Z', wool, '#101322', .91);
    line(g, 'M91 159L97 164L92 172L80 164L81 185L69 211 M94 178L113 166', '#6d452a', 2.72);
    line(g, 'M91 159L96 164L92 171L80 163L80 185L69 211 M94 178L113 166', braid, 1.72);
    line(g, 'M91 158L97 163L93 171 M81 165L81 179 M80 186L75 198', '#ffe796', .56);
    for (const [x, y] of [[76, 187], [69, 204], [31, 202]]) {
      oval(g, x, y, 2.66, 3, gold(g, y - 3, 6), '#4f3021', .7, .3);
      line(g, `M${x - 1.6} ${y}q.5-2.4 2.6-1.85`, '#ffedab', .72);
    }
    g.save();
    g.translate(116, 197);
    g.transform(1, -.081, -.035, 1, 0, 0);
    paint(g, 'M0 0H47V9H0Z', '#151323', '#94623e', .82);
    const ribbons = ['#c09262', '#97464c', '#41506b', '#edc477', '#b89150', '#a3503e'];
    ribbons.forEach((color, i) => {
      const x = 1 + i * 7.6;
      g.fillStyle = V(g, 0, 8, '#fde5bc', color, color, '#a0764b');
      g.fillRect(x, .6, 6.7, 7.5);
      line(g, `M${x + 2} 1V7.2 M${x + 4.5} 1V7.2`, '#ffdf9e', .82);
    });
    g.restore();
  }

  function commanderFace(g, tense) {
    paint(g, 'M73 136L121 100L126 136Q113 146 90 157L89 162L78 156Z', H(g, 84, 42, '#cc877b', '#ffe2c7', '#e5b5a0'), '#492838', .98);
    paint(g, 'M74 143L120 105L121 121Q108 142 86 156L78 153Z', '#a86662');
    paint(g, 'M105 147Q110 145 113 135Q112 142 105 147Z', '#bf7d75');
    const face = paint(g, 'M43 71Q44 54 77 47L121 50L127 72L127 79C134 70 141 78 137 89Q134 99 126 106L121 107Q117 118 114 122C102 132 89 144 84 146Q78 148 73 146Q68 136 62 128Q50 111 47 98Q44 91 43 71Z',
      V(g, 57, 89, '#e2a88f', '#ffecd7', '#ffe5cf', '#f6d5c3'), '#542c37', .98);
    g.save();
    g.clip(face);
    paint(g, 'M38 50H141L124 93Q123 80 106 67Q97 74 74 82L68 89L59 86L49 89L48 101L42 96Z', '#a65b5e73');
    paint(g, 'M42 80L48 77Q46 94 54 110L75 145L84 145L111 125Q92 144 84 150L65 150L43 117Z', '#c7877e80');
    paint(g, 'M113 120L121 101L124 107L118 113L115 122L92 144L84 146Z', '#df9d8e86');
    bloom(g, 85, 103, 32, 25, '#fff9e984');
    bloom(g, 102, 95, 20, 10, '#ea827b3d');
    bloom(g, 57, 98, 11, 9, '#e596922d');
    g.restore();
    paint(g, 'M126 84Q129 77 133 78Q139 80 132 93L123 101Q123 96 126 94L125 89L130 88Z', '#c58077');
    paint(g, 'M130 88L133 91L130 95L125 98L128 94L127 91Z', '#97504b');
    line(g, 'M123 91Q130 72 135 80 M125 86L130 86L132 91 M125 99L130 95', '#9b5557', .72);
    line(g, 'M136 83Q138 92 127 102 M125 88L129 90', '#fff3d6', 1.1);
    eye(g, 93.5, 85, -.99, .99, -.065, .72, true, tense);
    eye(g, 55.6, 89.2, .7, .92, -.04, .32, true, tense);
    paint(g, tense ? 'M74 84Q92 73 109 75Q102 70 85 76L75 80Z M47 81Q56 80 64 85L62 82Q56 79 48 78Z' :
      'M73 82Q92 72 107 75L110 76Q97 75 78 82L73 84Z M46 81Q58 80 64 84L61 81Q51 78 46 79Z', '#875132');
    line(g, tense ? 'M78 80.5Q94 73 104 74 M49 79.7L57 81' :
      'M77 81Q95 73 105 75 M48 80L57 81', '#d7964e', .72);
    paint(g, 'M66 92Q68 96 71 104L76 111L72 116L64 111Z', '#e9af9d80');
    line(g, 'M66.5 93Q66 103 63.4 110.2L69.5 115.5 M73.1 112.3L74.5 112', '#8d494a', .76);
    line(g, 'M66.9 97Q66 106 65 109L68 112', '#fff9e8', .94);
    paint(g, 'M71 128Q76 128 82 127.6Q77 131.6 72 129Z', '#d9998d');
    paint(g, tense ? 'M68 125Q74 123 80 123L90 123.8L91 124.5Q79 124 68 125.7Z' :
      'M68 124.7L79 124L87 122.6Q90 122.3 91 123L87 123.55L79 124.75L68 125.6Z', '#803f44');
    line(g, 'M75 126.6L81 126.3', '#fff6dc', .76);
  }

  function templeHair(g) {
    const sun = H(g, 26, 24, '#f5bf63', '#fff5bb', '#b37841');
    paint(g, 'M38 67L51 67Q40 84 49 104L45 100Q45 112 53 129Q37 117 31 98L32 105Q28 97 32 82L27 97Q26 86 38 67Z', sun, '#60342d', .84);
    paint(g, 'M36 76Q31 86 35 99Q36 87 40 80Q34 104 46 119Q33 109 34 96Z', '#fff6c6');
    paint(g, 'M39 78Q37 90 43 105L42 98L46 110Q41 89 47 73Z', '#b1763d');
    line(g, 'M33 79Q25 91 26 103Q26 111 31 114 M39 79Q36 86 37 90 M37 100Q39 110 45 116', '#ffe49e', .8);
    line(g, 'M40 77Q36 92 40 105 M32 82Q28 96 33 103 M42 107L46 117', '#b3723c', .5);
    paint(g, 'M95 51L135 50Q148 63 147 83L142 74L139 79Q130 67 122 87L117 97Q121 78 115 72L106 62Z',
      V(g, 54, 41, '#9c6537', '#f3bb64', '#ffe7a4'), '#6c392b', .8);
    paint(g, 'M107 61Q129 60 141 69Q132 65 120 66Q132 71 138 75Q123 71 111 65L119 71Z', '#fff0ae');
    line(g, 'M111 61Q138 62 147 76 M111 63Q131 68 136 73 M115 69Q122 74 129 75 M119 72L123 77 M119 78L121 82', '#915129', .66);
    line(g, 'M123 63Q145 66 148 85 M116 69L126 73 M119 74L122 77 M118 91L120 84', '#ffe4a4', .85);
  }

  function insignia(g) {
    g.save();
    g.translate(59, 32);
    g.rotate(-.13);
    paint(g, 'M-16 4Q-14-10-2-16Q1-18 5-15Q15-9 17 3L15 13Q6 18-10 15Q-17 13-16 4Z',
      '#161b28', '#0d101f', .93);
    for (const side of [-1, 1]) {
      g.save();
      g.scale(side, 1);
      line(g, 'M1 13Q13 10 13-3', '#d4993e', .88);
      for (let i = 0; i < 5; i++) {
        g.save();
        const a = i * .31;
        g.translate(1.4 + 11.3 * Math.sin(a), 13 - 12.4 * (1 - Math.cos(a)));
        g.rotate(.24 - a);
        paint(g, 'M0 0Q1-2 6.8-2.7Q4 .5 0 0Z M.4-.2Q-.9-3.2 1-5.2Q3.2-3 .4-.2Z',
          gold(g, -4.2, 4.8), '#be863b', .34);
        line(g, 'M1-.65L4.5-2 M.7-1L1.2-4', '#fff2aa', .4);
        g.restore();
      }
      g.restore();
    }
    const metal = gold(g, -9, 21);
    paint(g, 'M-1-6L1-6L1 5L5 2L4 .5L8 .3L7 5L6 4Q5 8 0 10Q-5 8-6 4L-7 5L-8 .3L-4 .5L-5 2L-1 5Z', metal, gilt, .58);
    paint(g, 'M-6-2H6L4 4L0 8L-4 4Z', '#b37332', '#ffdb81', .76);
    star(g, 0, 1.4, .83);
    star(g, 0, -9.1, 1.04);
    oval(g, 0, 12.6, 1.55, 1.55, '#f8d485', gilt, .52);
    g.restore();
  }

  function commanderCap(g) {
    const white = V(g, 3, 51, '#fefbf2', '#fffef8', '#d5cfda', '#a29caf');
    const crown = paint(g, 'M34 54Q15 42 21 29C26 16 43 1 57 1C91-1 140 17 157 35Q166 44 144 57Q100 35 34 54Z', white, '#3f2c39', 1.05);
    g.save();
    g.clip(crown);
    paint(g, 'M14 36L25 23Q35 27 36 33L46 23L50 30L28 55L16 46Z M65 18Q82 25 94 23L90 26L109 24L105 27L130 26L119 20L161 35L158 57L91 38Z', '#c3bacc8c');
    paint(g, 'M39 14Q49 2 61 3C92 4 137 23 155 36Q132 22 118 22L127 25L105 20Q79 14 60 12Z', '#ffffff');
    line(g, 'M21 33C25 20 48 2 57 1 M79 3Q130 13 158 37', '#ffffff', 1.65);
    line(g, 'M26 23Q43 2 60 2Q118 6 158 38 M106 19L130 28', '#af97a66e', .75);
    g.restore();
    const band = H(g, 30, 117, '#495165', '#151725', '#292938', '#10111c');
    paint(g, 'M34 63L35 45C41 22 103 20 145 51L145 65Q122 52 103 55L47 64Z', band, '#110f1a', 1.18);
    line(g, 'M35 46C45 23 96 21 144 51', '#7c5534', 1.63);
    line(g, 'M36 44C45 25 97 21 136 46', '#ffe7a3', .89);
    paint(g, 'M38 49L43 41L42 55L37 59Z M101 34L115 39L125 49L109 45Z', '#ffffff0c');
    paint(g, 'M38 58Q69 43 117 53C104 67 88 71 56 74L28 79Q22 79 27 74Z',
      H(g, 25, 87, '#353749', '#10131e', '#292833', '#14131c'), '#090a13', 1.1);
    paint(g, 'M40 58L46 57L33 75L27 77Z M63 52L74 51L56 71L51 71Z M88 52L96 52L78 68L72 69Z', '#62647857');
    line(g, 'M40 60L29 76L37 75 M81 66L90 57', '#c6c7dcab', 1.23);
    line(g, 'M32 77C62 72 89 74 115 55', '#67626b', .59);
    const cord = 'M34 61C43 49 76 45 123 51';
    line(g, cord, '#110f19', 7.5);
    line(g, cord, '#a26a30', 5.25);
    line(g, 'M34 60C43 48 76 44 123 50', '#ffe095', 2.66);
    line(g, 'M36 59C49 48 80 46 119 50', '#fff5be', .88);
    for (let i = 0; i < 30; i++) {
      const t = i / 30, u = 1 - t;
      const x = 34 * u ** 3 + 129 * u * u * t + 228 * u * t * t + 123 * t ** 3;
      const y = 61 * u ** 3 + 147 * u * u * t + 135 * u * t * t + 51 * t ** 3;
      line(g, `M${x - .74} ${y - 1.98}l1.72 3.68`, '#63301595', .49);
    }
    paint(g, 'M100 45.7L105 46L104.6 53L99.9 53Z', gold(g, 46, 7), '#613817', .68);
    line(g, 'M102 46L101.8 52', '#85501b', .66);
    oval(g, 123, 51.5, 3.3, 4.36, gold(g, 47, 9), '#53321f', .87);
    star(g, 123, 51, .5);
    insignia(g);
  }

  function drawCommander(g, tense) {
    commanderHair(g);
    commanderCoat(g);
    commanderFace(g, tense);
    templeHair(g);
    commanderCap(g);
  }

  // 保留高清原稿。小窗另做一次高质量缩样，避免逐帧将细线按最近采样点缩没。
  function draw(g, person, tense, x, y, w, h) {
    const key = `${person}:${Boolean(tense)}`;
    if (!portraits.has(key)) {
      const render = person === 'commander' ? drawCommander : drawPilot;
      portraits.set(key, illustration(width, height, page => render(page, tense), 119, 143));
    }
    g.drawImage(portraits.get(key)(w, h), x, y, w, h);
  }

  function drawOnboard(stage, x, y, color, active, visualTime) {
    const { ctx, glow, circle, line } = stage;
    ctx.save();
    ctx.translate(x, y);
    glow(0, 0, 49, '#60ceff55');
    circle(0, 0, 36, '#071628', '#5294bd');
    circle(0, 0, 29, null, '#356683');
    for (let index = 0; index < 24; index++) {
      const angle = index * Math.PI / 12;
      const outer = index % 6 === 0 ? 44 : 41;
      line(38 * Math.cos(angle), 38 * Math.sin(angle), outer * Math.cos(angle),
        outer * Math.sin(angle), index % 6 === 0 ? color : '#539cbd');
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 33, visualTime * 1.4, visualTime * 1.4 + 1.55);
    ctx.stroke();
    ctx.beginPath();
    for (let index = 0; index < 6; index++) {
      const angle = index * Math.PI / 3;
      ctx.lineTo(Math.cos(angle) * 23, Math.sin(angle) * 23);
    }
    ctx.closePath();
    ctx.fillStyle = '#133654';
    ctx.fill();
    ctx.stroke();
    for (let index = -3; index <= 3; index++) {
      const height = 3 + (1 - Math.abs(index) / 4) *
        (active ? 7 + 4 * Math.sin(visualTime * 12 + index) : 3);
      line(index * 5, -height, index * 5, height, '#c0f2ff', 1.8);
    }
    ctx.restore();
  }

  return { draw, drawOnboard };
})();
