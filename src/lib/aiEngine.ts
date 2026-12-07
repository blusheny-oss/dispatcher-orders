/**
 * Локальная имитация ИИ-анализа обращений (раздел 4.6 ТЗ).
 * ВАЖНО: это НЕ настоящая нейросеть, а анализ по ключевым словам и правилам.
 * Архитектура рассчитана на замену на реальную модель: функция analyzeRequest
 * имеет чистый интерфейс (текст → структурированный результат).
 */

export interface AiAnalysis {
  /** Краткое содержание обращения */
  summary: string;
  /** Категория услуги */
  category: string;
  /** Определённые потребности клиента */
  needs: string[];
  /** Важные детали */
  details: Array<{ label: string; value: string }>;
  /** Что ещё нужно уточнить */
  clarify: string[];
  /** Черновик ответа клиенту */
  reply: string;
}

interface CategoryRule {
  category: string;
  keywords: string[];
  need: string;
  /** Типовые уточнения для категории */
  clarify: string[];
  /** Фрагмент ответа */
  replyIntro: string;
}

/** Правила распознавания категорий (порядок = приоритет) */
const RULES: CategoryRule[] = [
  {
    category: 'Ремонт ванной',
    keywords: ['ванной', 'ванной комнаты', 'санузел', 'туалет', 'ванн'],
    need: 'Комплексный ремонт санузла',
    clarify: ['Адрес объекта', 'Наличие готового проекта', 'Желаемые сроки начала работ'],
    replyIntro: 'готовы обсудить ремонт ванной комнаты',
  },
  {
    category: 'Электрика',
    keywords: ['электрик', 'розетк', 'проводк', 'автомат', 'щиток', 'светильник', 'люстр', 'выключател', 'провод', 'короткое замыкание', 'ток'],
    need: 'Диагностика и ремонт электрики',
    clarify: ['Адрес объекта', 'Возраст проводки', 'Срочность работ'],
    replyIntro: 'готовы помочь с электромонтажными работами',
  },
  {
    category: 'Сантехника',
    keywords: ['сантехник', 'смесител', 'труба', 'унитаз', 'кран', 'течёт', 'течет', 'засор', 'мойк', 'раковин', 'ванну'],
    need: 'Срочные сантехнические работы',
    clarify: ['Адрес объекта', 'Есть ли доступ к стояку', 'Удобное время визита'],
    replyIntro: 'можем прислать сантехника',
  },
  {
    category: 'Укладка плитки',
    keywords: ['плитк', 'керамогранит', 'кафел', 'затирк'],
    need: 'Укладка плитки',
    clarify: ['Площадь и тип поверхности', 'Кто поставляет материал', 'Желаемые сроки'],
    replyIntro: 'готовы взяться за укладку плитки',
  },
  {
    category: 'Покраска стен',
    keywords: ['покрас', 'покрасить', 'краск', 'побелк', 'обо'],
    need: 'Малярные работы',
    clarify: ['Площадь поверхностей', 'Тип краски (кто закупает)', 'Требуется ли подготовка стен'],
    replyIntro: 'готовы выполнить малярные работы',
  },
  {
    category: 'Установка дверей',
    keywords: ['двер', 'наличник', 'коробк', 'фурнитур'],
    need: 'Установка дверей',
    clarify: ['Количество дверей', 'Материал и производитель', 'Состояние проёмов'],
    replyIntro: 'установим двери быстро и аккуратно',
  },
  {
    category: 'Ремонт кухни',
    keywords: ['кухн', 'гарнитур', 'фартук', 'столешниц'],
    need: 'Ремонт и сборка кухни',
    clarify: ['Объём работ', 'Материалы (кто закупает)', 'Сроки'],
    replyIntro: 'готовы обсудить ремонт кухни',
  },
  {
    category: 'Отделка квартиры',
    keywords: ['отделк', 'штукатур', 'шпакл', 'ремонт квартиры', 'студии', 'новостройк', 'под ключ'],
    need: 'Отделочные работы под ключ',
    clarify: ['Площадь и адрес объекта', 'Есть ли дизайн-проект', 'Сроки и бюджет'],
    replyIntro: 'готовы обсудить отделочные работы',
  },
];

/** Извлечение площади: «5 квадратных метров», «5 м2», «5 кв.м», «5 м²», «5 метров квадратных» */
function extractArea(text: string): string | null {
  const num = '([0-9]+(?:[.,][0-9]+)?)';
  const patterns = [
    new RegExp(`${num}\\s*(?:квадратн[а-яё]*\\s+)?метр[а-яё]*`, 'i'), // 5 метров / 5 квадратных метров
    new RegExp(`${num}\\s*(?:кв\\.?\\s*м|кв\\.?\\s*метр[а-яё]*|м²|м2)`, 'i'), // 5 кв.м / 5 м² / 5 м2
    new RegExp(`${num}\\s*метр[а-яё]*\\s+квадратн[а-яё]*`, 'i'), // 5 метров квадратных
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return `${m[1]!.replace(',', '.')} м²`;
  }
  return null;
}

/** Извлечение сроков: «на следующей неделе», «до конца месяца», «в пятницу» */
function extractTiming(text: string): string | null {
  const patterns: Array<[RegExp, string]> = [
    [/срочно|как можно скорее|сегодня же|немедленно/i, 'Срочно'],
    [/на\s+следующ\w+\s+недел/i, 'Следующая неделя'],
    [/до\s+конца\s+месяц/i, 'До конца месяца'],
    [/в\s+будущ\w+\s+месяц/i, 'Будущий месяц'],
    [/на\s+выходн/i, 'На выходных'],
    [/летом|осенью|зимой|весной/i, 'Сезонные работы'],
  ];
  for (const [re, label] of patterns) {
    if (re.test(text)) return label;
  }
  return null;
}

/** Признак интереса к цене */
function extractBudgetMention(text: string): string | null {
  if (/стоимост|цена|цену|сколько\s+стоит|бюджет|дорого|смет/i.test(text)) return 'Клиент интересуется стоимостью';
  return null;
}

function matchCategory(text: string): CategoryRule {
  let best: { rule: CategoryRule; score: number } | null = null;
  for (const rule of RULES) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (text.toLowerCase().includes(kw)) score += kw.length; // длиннее совпадение — весомее
    }
    if (score > 0 && (!best || score > best.score)) best = { rule, score };
  }
  return (
    best?.rule ?? {
      category: 'Другое',
      keywords: [],
      need: 'Уточнить потребность клиента',
      clarify: ['Опишите задачу подробнее', 'Адрес объекта', 'Желаемые сроки'],
      replyIntro: 'готовы обсудить вашу задачу',
    }
  );
}

/** Главная функция «анализа». В будущем заменяется вызовом реальной модели. */
export function analyzeRequest(text: string): AiAnalysis {
  const clean = text.trim().replace(/\s+/g, ' ');
  const rule = matchCategory(clean);

  // Краткое содержание: первое предложение до ~120 символов
  const firstSentence = clean.split(/[.!?]/)[0]!.trim();
  const summary = firstSentence.length > 120 ? `${firstSentence.slice(0, 117)}…` : firstSentence || '(пустое обращение)';

  // Потребности
  const needs: string[] = [rule.need];
  const budget = extractBudgetMention(clean);
  if (budget) needs.push(budget);
  const timing = extractTiming(clean);
  if (timing) needs.push(`Сроки: ${timing}`);

  // Важные детали
  const details: Array<{ label: string; value: string }> = [];
  const area = extractArea(clean);
  if (area) details.push({ label: 'Площадь', value: area });
  if (timing) details.push({ label: 'Сроки', value: timing });
  if (/сво\w+\s+материал|материал\w*\s+сво|уже\s+куплен|купил/i.test(clean)) {
    details.push({ label: 'Материалы', value: 'У клиента свои' });
  }
  if (/новостройк/i.test(clean)) details.push({ label: 'Объект', value: 'Новостройка' });

  // Уточнения: только те, что не покрыты найденными деталями
  const clarify = rule.clarify.filter((q) => {
    if (area && /площад/i.test(q)) return false;
    if (timing && /срок/i.test(q)) return false;
    return true;
  });

  // Черновик ответа
  const replyParts: string[] = [`Здравствуйте! ${capitalize(rule.replyIntro)}.`];
  if (area) replyParts.push(`По объекту ${area} сможем подготовить предварительную оценку.`);
  replyParts.push(
    `Чтобы точнее оценить стоимость, подскажите, пожалуйста: ${clarify
      .slice(0, 2)
      .map((q) => q.toLowerCase())
      .join(' и ')}?`,
  );
  replyParts.push('После этого назовём сроки и точную смету.');

  return {
    summary,
    category: rule.category,
    needs,
    details,
    clarify,
    reply: replyParts.join(' '),
  };
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Тестовые примеры для подстановки в форму */
export const AI_SAMPLES: string[] = [
  'Здравствуйте. Нужно сделать ремонт ванной комнаты. Площадь примерно 5 квадратных метров. Интересует стоимость и когда сможете приступить',
  'Добрый день! В квартире периодически выбивает автомат в щитке, когда включаю стиральную машину. Нужно найти причину и починить. Срочно',
  'Здравствуйте, надо покрасить стены в детской, примерно 14 кв.м, краску уже купили. Хотим начать на следующей неделе',
];
