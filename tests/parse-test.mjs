// 재료 finder tests: every recipe-writing pattern seen so far, in sample texts written for these tests.
// Run after any change to parseIngredients in index.html:
//   node tests/parse-test.mjs
// Each case notes the real link that first showed the pattern.
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const start = html.indexOf('  const AMOUNT_WORDS');
const end = html.indexOf('  window.parseIngredients = parseIngredients;');
if (start < 0 || end < 0) throw new Error('parseIngredients block not found in index.html');
const parseIngredients = new Function(`${html.slice(start, end)}\nreturn parseIngredients;`)();

const show = (list) => list.map((x) => (x.amount ? `${x.name}[${x.amount}]` : x.name)).join(', ');

const cases = [
  {
    name: 'heading with emoji and serving size, [양념] comma line, stops at 만드는 법 and hashtags',
    text: `오늘은 김치찌개를 끓여볼게요.\n\n📌재료 (2인분)\n신김치 1/4포기\n돼지고기 앞다리살 200g\n두부 1/2모\n\n[양념]\n고춧가루 1큰술, 다진마늘 1큰술, 국간장 약간\n\n만드는 법\n1. 냄비에 돼지고기를 볶아주세요.\n\n#김치찌개`,
    want: '신김치[1/4포기], 돼지고기 앞다리살[200g], 두부[1/2모], 고춧가루[1큰술], 다진마늘[1큰술], 국간장[약간]',
  },
  {
    name: 'reel caption: "재료:" with everything on one line',
    text: '자취 요리 🍳 계란볶음밥!\n재료: 밥 1공기, 계란 2개, 대파 1/2대, 굴소스 1큰술, 참기름 약간\n✔️ 대파를 기름에 볶아 파기름을 내주세요\n#볶음밥',
    want: '밥[1공기], 계란[2개], 대파[1/2대], 굴소스[1큰술], 참기름[약간]',
  },
  {
    name: 'Notion bullets; 물 left out; stops at 조리 순서',
    text: '된장찌개\n재료\n- 된장 2큰술\n- 애호박 1/3개\n- 감자 1개\n- 두부 1모\n- 물 500ml\n조리 순서\n- 육수를 끓인다',
    want: '된장[2큰술], 애호박[1/3개], 감자[1개], 두부[1모]',
  },
  {
    name: 'no 재료 heading: lines that read like "이름 양"',
    text: '감자 2개\n당근 1/2개\n양파 1개\n카레가루 100g\n고기를 볶다가 채소를 넣고 끓인다.',
    want: '감자[2개], 당근[1/2개], 양파[1개], 카레가루[100g]',
  },
  {
    name: 'YouTube "재료 : a , b" without amounts; bare 레시피 heading; English copy skipped (youtu.be/iZyofxQlJ2k)',
    text: '고기 김치찌개\n\n재료 : 돼지고기 , 물 500ml , 김치 , 간장 , Msg 1/5 , 대파\n\n레시피\n\n1. 돼지고기와 물을 넣고 끓여주세요\n\nIngredients: pork, water 500ml, kimchi, soy sauce',
    want: '돼지고기, 김치, 간장, Msg[1/5], 대파',
  },
  {
    name: 'recipe site: "재료:" bullets with T, 티스푼 and 간맞추기 (10000recipe.com)',
    text: '재료:\n- 양파 1/2개\n- 된장 2T\n- 설탕 0.5티스푼\n- 물 1.5종이컵\n- 소금 간맞추기',
    want: '양파[1/2개], 된장[2T], 설탕[0.5티스푼], 소금[간맞추기]',
  },
  {
    name: 'long notes in brackets, (약 …) after an amount, 준비물 and 주의사항 end the list (app.notion.com page)',
    text: '쿠키 케이크\n재료\n- 쿠키 30개 (20개는 크림을 분리하고, 나머지는 장식에 사용)\n- 휘핑크림 500ml\n- 설탕 30g (약 3큰술)\n- 크림치즈 200g (실온에 두기)\n- 준비물: 사각 용기, 유산지\n주의사항\n- 크림은 천천히 섞는다.',
    want: '쿠키[30개], 휘핑크림[500ml], 설탕[30g], 크림치즈[200g]',
  },
  {
    name: 'amount first ("125g 버터"); nested and open brackets in the heading (youtu.be/cqsDfPlwFMs)',
    text: '👩🏻‍🍳 재료 (정사각 팬 (가로세로 16cm 1개분량) - 원래 레시피 반만 했어요.\n125g 무염버터\n38g 코코아파우더 (13g+25g)\n225g 백설탕\n150g 계란\n토핑용 소금 약간\n\n🥄 만드는 법\n1) 초콜릿과 설탕을 섞는다.',
    want: '무염버터[125g], 코코아파우더[38g], 백설탕[225g], 계란[150g], 토핑용 소금[약간]',
  },
  {
    name: 'amounts in brackets on a long comma line; "※ 요리이름 양념" heading (youtu.be/pNtwZuhYQeg)',
    text: '[닭볶음탕]\n※ 재료\n닭(1마리-1.5kg), 감자(2개), 양파(1/2개), 대파(1대), 다진 마늘(넉넉히 1큰술), 식용유\n\n※ 닭볶음탕 양념\n간장(6큰술), 설탕(4큰술), 고추장(3큰술), 후추(취향에 따라 조절)\n\n1. 닭은 흐르는 물에 잘 씻어 핏물을 빼준다.',
    want: '닭[1마리-1.5kg], 감자[2개], 양파[1/2개], 대파[1대], 다진 마늘[넉넉히 1큰술], 식용유, 간장[6큰술], 설탕[4큰술], 고추장[3큰술], 후추[취향에 따라 조절]',
  },
  {
    name: 'stray marks from a photo ("Oo", "|") are not 재료, but short English names (MSG) are',
    text: '재료: 밥 1공기, Oo, 계란 1개, |, MSG 약간',
    want: '밥[1공기], 계란[1개], MSG[약간]',
  },
  {
    name: 'no 재료 list at all: nothing found',
    text: '오늘은 엄마표 김치찌개 레시피를 알려드릴게요. 맛있게 드세요!',
    want: '',
  },
];

// Photo reading: what Tesseract typically gets wrong, and what fixOcrText makes of it
// (first seen on a dark-mode Instagram caption screenshot).
const fStart = html.indexOf('  function fixOcrText');
const fEnd = html.indexOf('  async function readPhoto');
if (fStart < 0 || fEnd < 0) throw new Error('fixOcrText not found in index.html');
const fixOcrText = new Function(`${html.slice(fStart, fEnd)}\nreturn fixOcrText;`)();
const ocrCases = [
  { name: 'T read as 7 or ㅠ; arrow read as letters before 소스', text: 'ㄷㄷ 소스: 마요네즈 37, 다진 마늘 17, 진간장 1ㅠ', want: '소스: 마요네즈 3T, 다진 마늘 1T, 진간장 1T' },
  { name: 'g read as 6 or 9; ml read as m!; "=" before 재료', text: '= 재료: 닭다리살 5006, 밥 2006, 시오콘부 56, 스팸 1009, 물 30m!', want: '재료: 닭다리살 500g, 밥 200g, 시오콘부 5g, 스팸 100g, 물 30ml' },
  { name: 'spaced-out syllables', text: '< 만 들 기 >\n김 치 찌 개', want: '< 만들기 >\n김치찌개' },
  { name: 'numbers with units and times stay as they are', text: '21:09\n두부 1/2모, 계란 2개, 감자 100g, 80% 정도', want: '21:09\n두부 1/2모, 계란 2개, 감자 100g, 80% 정도' },
];

// 모아서 장보기: amounts of one 재료 from several menus, added up when the unit matches.
const sStart = html.indexOf('  function sumAmounts');
const sEnd = html.indexOf('  window.sumAmounts = sumAmounts;');
if (sStart < 0 || sEnd < 0) throw new Error('sumAmounts not found in index.html');
const sumAmounts = new Function(`${html.slice(sStart, sEnd)}\nreturn sumAmounts;`)();
const sumCases = [
  { name: 'same unit added up', amounts: ['1개', '2개'], want: '3개' },
  { name: 'fractions added up', amounts: ['1/4모', '1/4모'], want: '1/2모' },
  { name: 'fraction and whole', amounts: ['1/2개', '1개'], want: '1.5개' },
  { name: 'different units and words side by side, words once', amounts: ['1개', '200g', '약간', '약간', '1개'], want: '2개 + 200g + 약간' },
  { name: 'T (큰술) and t (작은술) kept apart; spaces ignored', amounts: ['1T', '1 T', '1t'], want: '2T + 1t' },
  { name: 'ranges and one amount left as written', amounts: ['1~2개', '1/5'], want: '1~2개 + 1/5' },
];

// A link's title as a menu name.
const tStart = html.indexOf('  function cleanTitle');
const tEnd = html.indexOf('  // Menus with this link on that day');
if (tStart < 0 || tEnd < 0) throw new Error('cleanTitle not found in index.html');
const cleanTitle = new Function(`${html.slice(tStart, tEnd)}\nreturn cleanTitle;`)();
const titleCases = [
  { name: 'hashtags and channel after | dropped', text: '초간단 김치찌개 황금레시피 | 백종원 #shorts', want: '초간단 김치찌개 황금레시피' },
  { name: '" - YouTube" dropped', text: '계란볶음밥 만들기 - YouTube', want: '계란볶음밥 만들기' },
  { name: 'empty stays empty', text: '', want: '' },
];

// 남은 재료: which 재료 count as the same thing.
const iStart = html.indexOf('  const PREP');
const iEnd = html.indexOf('  window.sameIngredient');
if (iStart < 0 || iEnd < 0) throw new Error('ingKey not found in index.html');
const sameIngredient = new Function(`const normName = (s) => String(s || '').replace(/\s+/g, '').toLowerCase();\n${html.slice(iStart, iEnd)}\nreturn (a, b) => sameIng(ingKey(a), ingKey(b));`)();
const sameCases = [
  ['돼지고기 앞다리살', '돼지고기', true], ['Skyr 치즈', '치즈', true], ['다진 마늘', '마늘', true], ['다진마늘', '마늘', true],
  ['익힌 닭고기', '닭고기', true], ['양송이 버섯', '양송이', true], ['계란', '계란', true], ['파 두대 다져서', '파', true], ['양파 반', '양파', true], ['양배추 익힌거', '양배추', true],
  ['양배추', '배추', false], ['감자칩', '감자', false], ['피자치즈', '치즈', false], ['파마산가루', '파', false], ['양파', '파', false],
];

// 레시피북에 저장: steps, tips and the opening line of a caption.
const pEnd = html.indexOf('  window.parseSteps = parseSteps;');
if (pEnd < 0) throw new Error('parseSteps not found in index.html');
const parseSteps = new Function(`const window = {};\n${html.slice(start, pEnd)}\nreturn parseSteps;`)();
const stepCases = [
  {
    name: 'reel caption: 만드는 법 heading, numbered steps with emoji, a tip, hashtags end it',
    text: '초간단 계란볶음밥 만들어봤어요\n재료: 밥 1공기, 계란 2개, 대파 1/2대\n\n만드는 법\n1. 대파를 기름에 볶아 파기름을 내요\n2) 계란을 넣고 스크램블해요\n③ 밥을 넣고 1.5분 볶아요\n💡팁: 굴소스를 조금 넣으면 더 맛있어요\n#볶음밥 #자취요리',
    want: { steps: ['대파를 기름에 볶아 파기름을 내요', '계란을 넣고 스크램블해요', '밥을 넣고 1.5분 볶아요'], tips: ['굴소스를 조금 넣으면 더 맛있어요'], summary: '초간단 계란볶음밥 만들어봤어요' },
  },
  {
    name: 'no heading: numbered lines are the steps',
    text: '재료\n두부 1모\n간장 2큰술\n1. 두부를 굽는다\n2. 양념을 붓고 졸인다',
    want: { steps: ['두부를 굽는다', '양념을 붓고 졸인다'], tips: [], summary: '' },
  },
];

let failed = 0;
for (const c of cases) {
  const got = show(parseIngredients(c.text));
  if (got === c.want) console.log(`ok    ${c.name}`);
  else { failed++; console.log(`FAIL  ${c.name}\n      want: ${c.want}\n      got:  ${got}`); }
}
for (const c of ocrCases) {
  const got = fixOcrText(c.text);
  if (got === c.want) console.log(`ok    photo: ${c.name}`);
  else { failed++; console.log(`FAIL  photo: ${c.name}\n      want: ${c.want}\n      got:  ${got}`); }
}
for (const c of sumCases) {
  const got = sumAmounts(c.amounts);
  if (got === c.want) console.log(`ok    amounts: ${c.name}`);
  else { failed++; console.log(`FAIL  amounts: ${c.name}\n      want: ${c.want}\n      got:  ${got}`); }
}
for (const c of titleCases) {
  const got = cleanTitle(c.text);
  if (got === c.want) console.log(`ok    title: ${c.name}`);
  else { failed++; console.log(`FAIL  title: ${c.name}\n      want: ${c.want}\n      got:  ${got}`); }
}
for (const [a, b, want] of sameCases) {
  const got = sameIngredient(a, b);
  if (got === want) console.log(`ok    same 재료: ${a} / ${b} → ${want}`);
  else { failed++; console.log(`FAIL  same 재료: ${a} / ${b}\n      want: ${want}\n      got:  ${got}`); }
}
for (const c of stepCases) {
  const got = JSON.stringify(parseSteps(c.text)), want = JSON.stringify(c.want);
  if (got === want) console.log(`ok    steps: ${c.name}`);
  else { failed++; console.log(`FAIL  steps: ${c.name}\n      want: ${want}\n      got:  ${got}`); }
}
// Older iPhones (Safari before iOS 16.4) can't parse regex lookbehind; one in the page stops the whole app.
const lookbehind = html.match(/.*\(\?<[=!].*/);
if (lookbehind) { failed++; console.log(`FAIL  no regex lookbehind in index.html (older iPhones can't load it)\n      ${lookbehind[0].trim()}`); }
else console.log('ok    no regex lookbehind (older iPhones load the app)');
const total = cases.length + ocrCases.length + sumCases.length + titleCases.length + sameCases.length + stepCases.length + 1;
console.log(failed ? `\n${failed} of ${total} failed` : `\nall ${total} passed`);
process.exit(failed ? 1 : 0);
