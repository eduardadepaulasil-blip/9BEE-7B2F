// Gera ESCOLA_ESTRUTURADA_AULA_03_EQUIPE_E_FAMILIAS.pptx (16:9, 12 slides)
const path = require('path');
const pptxgen = require(process.env.PPTXGEN || 'pptxgenjs');
const { applyTheme } = require(process.env.APPLY_THEME);

const OUT = path.join(__dirname, 'ESCOLA_ESTRUTURADA_AULA_03_EQUIPE_E_FAMILIAS.pptx');
const THEME = {
  name: 'Escola Estruturada',
  headFontFace: 'Montserrat ExtraBold',
  bodyFontFace: 'Montserrat',
  colors: { dk1: '111111', lt1: 'FFFFFF', dk2: '242424', lt2: 'F4F4F5', accent1: 'C4C6CA', accent2: '777A80', accent3: '242424', accent4: '111111', accent5: 'C4C6CA', accent6: '777A80', hlink: '777A80', folHlink: '777A80' },
};
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.title = 'Aula 03 · Equipe alinhada, famílias bem orientadas';
pres.author = 'Eduarda de Paula';
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const W = 13.333, H = 7.5, M = 0.75;
const BLACK = 'Montserrat Black', XB = 'Montserrat ExtraBold', SB = 'Montserrat SemiBold', MED = 'Montserrat Medium', REG = 'Montserrat';
const PRATA = 'C4C6CA', CINZA = '777A80';

const rodape = (cor) => [{ text: { text: 'ESCOLA ESTRUTURADA™ · JURÍDICO + GESTÃO ESCOLAR', options: { x: M, y: H - 0.55, w: 7, h: 0.3, fontFace: SB, fontSize: 8, charSpacing: 3, color: cor, margin: 0 } } }];
const num = (cor) => ({ x: W - M - 1, y: H - 0.55, w: 1, h: 0.3, fontFace: SB, fontSize: 9, color: cor, align: 'right', margin: 0 });
pres.defineSlideMaster({ title: 'ESCURO', background: { color: C.text1 }, objects: rodape(C.accent2), slideNumber: num(C.accent2) });
pres.defineSlideMaster({ title: 'GRAFITE', background: { color: C.text2 }, objects: rodape(C.accent2), slideNumber: num(C.accent2) });
pres.defineSlideMaster({ title: 'CLARO', background: { color: C.background2 }, objects: rodape(C.accent2), slideNumber: num(C.accent2) });
pres.defineSlideMaster({ title: 'CAPA', background: { color: C.text1 } });

let n = 0;
const T = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, valign: 'top', fit: 'none', objectName: 'texto-' + (++n) }, o));
const eb = (s, text, color, y = 0.6) => T(s, text, { x: M, y, w: 9, h: 0.3, fontFace: SB, fontSize: 11, charSpacing: 4, color });
const title = (s, text, o) => T(s, text, Object.assign({ fontFace: XB, charSpacing: -1.5, lineSpacingMultiple: 0.88 }, o));
const rule = (s, x, y, w, color, pt = 1) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color, width: pt }, objectName: 'linha-' + (++n) });
const box = (s, x, y, w, h, color) => s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color }, line: { type: 'none' }, objectName: 'bloco-' + (++n) });

pres.addSection({ title: 'Aula 03' });
const sec = 'Aula 03';

// 01 CAPA
{
  const s = pres.addSlide({ masterName: 'CAPA', sectionTitle: sec });
  T(s, '03', { x: W - 5.6, y: 2.75, w: 5.2, h: 4.4, fontFace: BLACK, fontSize: 290, charSpacing: -20, color: C.text2, align: 'right' });
  eb(s, 'AULA 03  |  ESCOLA ESTRUTURADA™', C.accent1, 0.7);
  title(s, [
    { text: 'equipe alinhada,', options: { color: C.background1, breakLine: true } },
    { text: 'famílias bem orientadas', options: { color: C.accent1 } },
  ], { x: M, y: 1.75, w: 11.5, h: 2.4, fontSize: 64, fontFace: BLACK, charSpacing: -2.5, lineSpacingMultiple: 0.86 });
  T(s, 'Responsabilidades, comunicação, ocorrências e autorizações.', { x: M, y: 4.3, w: 9, h: 0.5, fontFace: MED, fontSize: 20, color: C.background1 });
  rule(s, M, 5.75, 5.2, '4A4C50', 0.75);
  T(s, 'gestão escolar com Eduarda de Paula', { x: M, y: 5.95, w: 7, h: 0.4, fontFace: XB, fontSize: 18, color: C.background1 });
  T(s, '@nasaladadiretora', { x: M, y: 6.38, w: 7, h: 0.35, fontFace: MED, fontSize: 14, color: C.accent1 });
  T(s, 'escola estruturada™', { x: W - M - 4, y: 6.4, w: 4, h: 0.35, fontFace: XB, fontSize: 14, color: C.accent2, align: 'right' });
}

// 02 PROVOCAÇÃO
{
  const s = pres.addSlide({ masterName: 'ESCURO', sectionTitle: sec });
  eb(s, 'PARA COMEÇAR', C.accent2);
  title(s, [
    { text: 'sua equipe sabe o que fazer sem perguntar ', options: { color: C.background1 } },
    { text: 'tudo', options: { color: C.accent1 } },
    { text: ' para você?', options: { color: C.background1 } },
  ], { x: M, y: 1.55, w: 11.6, h: 3.4, fontSize: 60, fontFace: BLACK, charSpacing: -2 });
  rule(s, M, 5.25, 11.8, '3A3B3F', 0.75);
  T(s, 'Ou a diretora ainda é responsável por resolver todas as situações?', { x: M, y: 5.45, w: 11.6, h: 0.5, fontFace: MED, fontSize: 22, color: C.accent1 });
}

// 03 RESPONSABILIDADES
{
  const s = pres.addSlide({ masterName: 'CLARO', sectionTitle: sec });
  eb(s, 'RESPONSABILIDADES', C.accent2);
  title(s, 'responsabilidade não é apenas tarefa.', { x: M, y: 1.15, w: 5.4, h: 2.6, fontSize: 38, color: C.text1 });
  T(s, 'Uma escola precisa definir:', { x: M, y: 4.25, w: 4.6, h: 0.4, fontFace: MED, fontSize: 18, color: C.accent2 });
  const itens = [['Quem ', 'executa', '.'], ['Quem ', 'responde', ' pelo processo.'], ['Quem ', 'acompanha', ' o resultado.'], ['Quem ', 'pode decidir', '.'], ['Quando ', 'envolver a direção', '.']];
  const x0 = 6.55, y0 = 1.15, rh = 0.98;
  itens.forEach(([a, b, c], i) => {
    const y = y0 + i * rh;
    rule(s, x0, y, W - M - x0, '111111', 1.5);
    T(s, String(i + 1).padStart(2, '0'), { x: x0, y: y + 0.27, w: 0.6, h: 0.35, fontFace: XB, fontSize: 14, color: C.accent2 });
    T(s, [
      { text: a, options: { fontFace: MED, color: C.accent2 } },
      { text: b, options: { fontFace: BLACK, color: C.text1 } },
      { text: c, options: { fontFace: MED, color: C.accent2 } },
    ], { x: x0 + 0.75, y: y + 0.2, w: W - M - x0 - 0.75, h: 0.55, fontSize: 24, charSpacing: -0.5 });
  });
  rule(s, x0, y0 + 5 * rh, W - M - x0, '111111', 1.5);
}

// 04 PROCESSOS DE EQUIPE
{
  const s = pres.addSlide({ masterName: 'GRAFITE', sectionTitle: sec });
  eb(s, 'PROCESSOS DE EQUIPE', C.accent1);
  title(s, 'sua escola precisa ter responsabilidades claras.', { x: M, y: 1.1, w: 11.5, h: 1.4, fontSize: 40, color: C.background1 });
  T(s, 'PROCESSOS ESSENCIAIS', { x: M, y: 2.75, w: 6, h: 0.3, fontFace: XB, fontSize: 12, charSpacing: 4, color: C.accent1 });
  const p = ['Definição de funções e atribuições', 'Encaminhamento de demandas internas', 'Limites de decisão por função', 'Substituição e continuidade das rotinas', 'Supervisão e acompanhamento', 'Registro de orientações e pendências'];
  const cw = (W - 2 * M - 0.6) / 2;
  p.forEach((t, i) => {
    const col = Math.floor(i / 3), row = i % 3;
    const x = M + col * (cw + 0.6), y = 3.15 + row * 0.78;
    rule(s, x, y, cw, '45474C', 0.75);
    T(s, String(i + 1).padStart(2, '0'), { x, y: y + 0.2, w: 0.6, h: 0.4, fontFace: BLACK, fontSize: 18, color: C.accent1 });
    T(s, t, { x: x + 0.75, y: y + 0.2, w: cw - 0.75, h: 0.45, fontFace: SB, fontSize: 16, color: C.background1 });
  });
  rule(s, M, 5.49, W - 2 * M, '45474C', 0.75);
  T(s, [
    { text: 'delegar não é abandonar. ', options: { color: C.background1 } },
    { text: 'é orientar e acompanhar.', options: { color: C.accent1 } },
  ], { x: M, y: 5.78, w: 11.8, h: 0.6, fontFace: BLACK, fontSize: 28, charSpacing: -1 });
}

// 05 COMUNICAÇÃO
{
  const s = pres.addSlide({ masterName: 'ESCURO', sectionTitle: sec });
  eb(s, 'COMUNICAÇÃO', C.accent2);
  title(s, 'sua escola fala a mesma língua?', { x: M, y: 1.1, w: 12.0, h: 1.0, fontSize: 46, fontFace: BLACK, charSpacing: -2, color: C.background1 });
  const linhas = [
    ['A secretaria ', 'informa', ' uma coisa.'],
    ['A professora ', 'orienta', ' outra.'],
    ['A coordenação faz uma ', 'exceção', '.'],
    ['E a direção precisa ', 'resolver o conflito', '.'],
  ];
  linhas.forEach(([a, b, c], i) => {
    T(s, [
      { text: a, options: { fontFace: MED, color: C.accent2 } },
      { text: b, options: { fontFace: XB, color: i === 3 ? C.background1 : C.accent1 } },
      { text: c, options: { fontFace: MED, color: C.accent2 } },
    ], { x: M, y: 2.5 + i * 0.68, w: 11.5, h: 0.55, fontSize: 28 });
  });
  rule(s, M, 5.42, 11.8, '3A3B3F', 0.75);
  T(s, [
    { text: 'Para a família, ', options: { color: C.accent1 } },
    { text: 'todas essas pessoas representam a escola.', options: { color: C.background1 } },
  ], { x: M, y: 5.62, w: 11.8, h: 0.5, fontFace: XB, fontSize: 24, charSpacing: -0.5 });
}

// 06 PROCESSOS DE COMUNICAÇÃO
{
  const s = pres.addSlide({ masterName: 'CLARO', sectionTitle: sec });
  eb(s, 'PROCESSOS DE COMUNICAÇÃO', C.accent2);
  title(s, [{ text: '6', options: { color: C.accent1 } }, { text: ' processos de comunicação indispensáveis.', options: { color: C.text1 } }], { x: M, y: 1.1, w: 11.8, h: 1.4, fontSize: 40 });
  const p = ['Comunicação institucional', 'Comunicação pedagógica', 'Atendimento administrativo', 'Reclamações e insatisfações', 'Comunicação de situações delicadas', 'Compartilhamento interno de informações'];
  const cw = (W - 2 * M - 2 * 0.45) / 3;
  p.forEach((t, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = M + col * (cw + 0.45), y = 2.75 + row * 1.42;
    rule(s, x, y, cw, '111111', 1.5);
    T(s, String(i + 1).padStart(2, '0'), { x, y: y + 0.16, w: 1, h: 0.55, fontFace: BLACK, fontSize: 30, charSpacing: -1, color: C.accent1 });
    T(s, t, { x, y: y + 0.72, w: cw - 0.1, h: 0.6, fontFace: XB, fontSize: 17, color: C.text1, lineSpacingMultiple: 1.0 });
  });
  box(s, 0, 5.75, W, H - 5.75, C.text1);
  T(s, [{ text: 'Canal de comunicação ', options: { color: C.background1 } }, { text: 'não substitui processo.', options: { color: C.accent1 } }], { x: M, y: 6.12, w: 11.8, h: 0.5, fontFace: XB, fontSize: 24, charSpacing: -0.5 });
}

// 07 OCORRÊNCIAS
{
  const s = pres.addSlide({ masterName: 'ESCURO', sectionTitle: sec });
  eb(s, 'OCORRÊNCIAS', C.accent2);
  title(s, [{ text: 'uma ocorrência não termina ', options: { color: C.background1 } }, { text: 'quando o turno acaba.', options: { color: C.accent1 } }], { x: M, y: 1.1, w: 11.8, h: 2.0, fontSize: 52, fontFace: BLACK, charSpacing: -2 });
  const q = ['O que aconteceu?', 'Quem foi informado?', 'O que foi registrado?', 'Quem acompanha depois?'];
  const cw = (W - 2 * M - 3 * 0.35) / 4;
  q.forEach((t, i) => {
    const x = M + i * (cw + 0.35);
    rule(s, x, 3.6, cw, 'FFFFFF', 1.5);
    T(s, String(i + 1).padStart(2, '0'), { x, y: 3.78, w: 1, h: 0.3, fontFace: XB, fontSize: 12, color: C.accent2 });
    T(s, t, { x, y: 4.15, w: cw - 0.1, h: 0.85, fontFace: XB, fontSize: 22, charSpacing: -0.5, color: C.background1, lineSpacingMultiple: 1.0 });
  });
  T(s, 'A escola não pode depender da memória dos colaboradores.', { x: M, y: 5.8, w: 11.8, h: 0.5, fontFace: XB, fontSize: 22, charSpacing: -0.5, color: C.accent1 });
}

// 08 PROCESSOS DE OCORRÊNCIAS
{
  const s = pres.addSlide({ masterName: 'CLARO', sectionTitle: sec });
  eb(s, 'REGISTROS DE OCORRÊNCIAS', C.accent2);
  title(s, 'o que sua escola precisa registrar e acompanhar?', { x: M, y: 1.1, w: 11.6, h: 1.4, fontSize: 40, color: C.text1 });
  const p = ['Ocorrências envolvendo alunos', 'Atendimento e providências adotadas', 'Comunicação com as famílias', 'Encaminhamentos internos', 'Acompanhamento posterior', 'Acesso adequado aos registros'];
  const cw = (W - 2 * M - 0.6) / 2;
  p.forEach((t, i) => {
    const col = Math.floor(i / 3), row = i % 3;
    const x = M + col * (cw + 0.6), y = 2.8 + row * 0.75;
    rule(s, x, y, cw, 'C4C6CA', 0.75);
    T(s, t, { x, y: y + 0.2, w: cw, h: 0.42, fontFace: SB, fontSize: 19, color: C.text1 });
  });
  rule(s, M, 2.8 + 3 * 0.75, cw, 'C4C6CA', 0.75); rule(s, M + cw + 0.6, 2.8 + 3 * 0.75, cw, 'C4C6CA', 0.75);
  rule(s, M, 5.5, W - 2 * M, '111111', 2);
  T(s, [{ text: 'Sem registro, ', options: { color: C.text1 } }, { text: 'a continuidade do atendimento fica comprometida.', options: { color: C.accent2 } }], { x: M, y: 5.7, w: 11.8, h: 0.5, fontFace: XB, fontSize: 24, charSpacing: -0.5 });
}

// 09 AUTORIZAÇÕES
{
  const s = pres.addSlide({ masterName: 'ESCURO', sectionTitle: sec });
  eb(s, 'AUTORIZAÇÕES', C.accent2);
  title(s, 'autorizações não são apenas papéis assinados.', { x: M, y: 1.1, w: 11.0, h: 2.0, fontSize: 52, fontFace: BLACK, charSpacing: -2, color: C.background1 });
  T(s, 'O documento existe.', { x: M, y: 3.45, w: 11, h: 0.5, fontFace: XB, fontSize: 28, color: C.background1 });
  T(s, 'Mas a equipe conhece a informação?', { x: M, y: 4.05, w: 11, h: 0.5, fontFace: XB, fontSize: 28, color: C.accent1 });
  T(s, 'A rotina respeita o que foi formalizado?', { x: M, y: 4.65, w: 11, h: 0.5, fontFace: XB, fontSize: 28, color: C.accent1 });
  rule(s, M, 5.5, 11.8, '3A3B3F', 0.75);
  T(s, 'Documento e prática precisam estar alinhados.', { x: M, y: 5.7, w: 11.8, h: 0.45, fontFace: MED, fontSize: 20, color: C.accent1 });
}

// 10 DADOS E AUTORIZAÇÕES
{
  const s = pres.addSlide({ masterName: 'CLARO', sectionTitle: sec });
  box(s, 9.0, 0, W - 9.0, H, C.text1);
  eb(s, 'DADOS E AUTORIZAÇÕES', C.accent2);
  title(s, 'quem tem acesso às informações dos alunos?', { x: M, y: 1.1, w: 8.2, h: 1.4, fontSize: 36, color: C.text1 });
  T(s, 'PROCESSOS QUE PRECISAM EXISTIR', { x: M, y: 2.65, w: 8, h: 0.3, fontFace: XB, fontSize: 12, charSpacing: 4, color: C.accent2 });
  const p = ['Autorizações de imagem e voz', 'Pessoas autorizadas para retirada', 'Informações de saúde', 'Atualização dos dados cadastrais', 'Uso e compartilhamento de imagens', 'Guarda e acesso aos documentos', 'Orientações para profissionais e terceiros'];
  const cw = 3.85;
  p.forEach((t, i) => {
    const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
    const x = M + col * (cw + 0.3), y = 3.1 + row * 0.82;
    rule(s, x, y, cw, 'C4C6CA', 0.75);
    T(s, String(i + 1).padStart(2, '0'), { x, y: y + 0.16, w: 0.5, h: 0.3, fontFace: BLACK, fontSize: 14, color: C.accent1 });
    T(s, t, { x: x + 0.55, y: y + 0.15, w: cw - 0.6, h: 0.6, fontFace: SB, fontSize: 16, color: C.text1, lineSpacingMultiple: 1.0 });
  });
  T(s, [{ text: 'informação de aluno ', options: { color: C.background1 } }, { text: 'exige responsabilidade.', options: { color: C.accent1 } }], { x: 9.45, y: 2.7, w: W - 9.45 - 0.4, h: 2.6, fontFace: BLACK, fontSize: 25, charSpacing: -1, lineSpacingMultiple: 0.95 });
}

// 11 CHECKLIST
{
  const s = pres.addSlide({ masterName: 'CLARO', sectionTitle: sec });
  eb(s, 'DIAGNÓSTICO DA ESCOLA', C.accent2);
  title(s, 'sua escola está preparada para 2027?', { x: M, y: 1.05, w: 11.6, h: 0.8, fontSize: 38, color: C.text1 });
  T(s, 'CHECKLIST DE PROCESSOS ESSENCIAIS', { x: M, y: 1.95, w: 8, h: 0.3, fontFace: XB, fontSize: 12, charSpacing: 4, color: C.accent2 });
  const p = ['Funções e responsabilidades definidas', 'Fluxos de comunicação entre setores', 'Orientações de atendimento às famílias', 'Procedimentos para reclamações', 'Registros de ocorrências', 'Acompanhamento de pendências', 'Controle das autorizações', 'Procedimentos de entrada e saída', 'Proteção e acesso aos dados', 'Orientações para imagens e publicações', 'Alinhamento de novos colaboradores', 'Revisão periódica dos processos'];
  const cw = (W - 2 * M - 0.6) / 2;
  p.forEach((t, i) => {
    const col = Math.floor(i / 6), row = i % 6;
    const x = M + col * (cw + 0.6), y = 2.45 + row * 0.66;
    rule(s, x, y, cw, 'C4C6CA', 0.75);
    s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.18, w: 0.3, h: 0.3, fill: { color: 'FFFFFF' }, line: { color: '111111', width: 1.75 }, objectName: 'caixa-' + i });
    T(s, t, { x: x + 0.55, y: y + 0.18, w: cw - 0.55, h: 0.36, fontFace: SB, fontSize: 16.5, color: C.text1 });
  });
  rule(s, M, 2.45 + 6 * 0.66, cw, 'C4C6CA', 0.75); rule(s, M + cw + 0.6, 2.45 + 6 * 0.66, cw, 'C4C6CA', 0.75);
}

// 12 ENCERRAMENTO
{
  const s = pres.addSlide({ masterName: 'CAPA', sectionTitle: sec });
  title(s, [{ text: 'uma escola estruturada não depende de uma diretora ', options: { color: C.background1 } }, { text: 'resolvendo tudo.', options: { color: C.accent1 } }], { x: M, y: 0.75, w: 11.8, h: 2.2, fontSize: 46, fontFace: BLACK, charSpacing: -2 });
  T(s, 'Ela precisa de:', { x: M, y: 3.15, w: 6, h: 0.4, fontFace: MED, fontSize: 18, color: C.accent2 });
  const p = ['responsabilidades claras.', 'equipe alinhada.', 'processos definidos.', 'famílias bem orientadas.'];
  const cw = (W - 2 * M - 3 * 0.3) / 4;
  p.forEach((t, i) => {
    const x = M + i * (cw + 0.3);
    rule(s, x, 3.7, cw, 'FFFFFF', 1.5);
    T(s, t, { x, y: 3.88, w: cw, h: 0.85, fontFace: XB, fontSize: 21, charSpacing: -0.5, color: i % 2 ? C.accent1 : C.background1, lineSpacingMultiple: 1.0 });
  });
  T(s, 'Organização não elimina todos os problemas. Mas prepara a escola para lidar melhor com eles.', { x: M, y: 5.0, w: 10.5, h: 0.8, fontFace: MED, fontSize: 19, color: C.accent1, lineSpacingMultiple: 1.15 });
  rule(s, M, 6.15, 11.8, '3A3B3F', 0.75);
  T(s, 'escola estruturada™', { x: M, y: 6.35, w: 6, h: 0.45, fontFace: BLACK, fontSize: 22, charSpacing: -1, color: C.background1 });
  T(s, '@nasaladadiretora', { x: W - M - 5, y: 6.4, w: 5, h: 0.4, fontFace: SB, fontSize: 15, color: C.accent1, align: 'right' });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log('ok', OUT);
})();
