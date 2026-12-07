/**
 * Демонстрационные данные (раздел 5 ТЗ).
 * Все имена, телефоны и адреса вымышлены. Даты генерируются относительно
 * текущего дня, чтобы график за 7 дней всегда выглядел наполненным.
 */
import type { AppData, Client, HistoryEntry, Reminder, RequestStatus, ServiceRequest } from '@/types';

/** Сдвиг от текущего момента в днях (может быть дробным) */
function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(days));
  d.setHours(10 + (Math.floor(days * 3) % 8), (Math.floor(days * 47) % 60), 0, 0);
  return d.toISOString();
}

function inDays(days: number, hour = 12): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

interface SeedClient {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  createdDaysAgo: number;
}

interface SeedRequest {
  id: string;
  clientId: string;
  category: string;
  description: string;
  status: RequestStatus;
  assignee: string;
  createdDaysAgo: number;
  nextContactInDays: number | null;
  history: Array<{ kind: HistoryEntry['kind']; text: string; author: string; daysAgo: number }>;
}

interface SeedReminder {
  id: string;
  clientId: string | null;
  requestId: string | null;
  text: string;
  /** Часы от текущего момента; может быть отрицательным (просрочка) */
  dueInHours: number;
  done: boolean;
}

const seedClients: SeedClient[] = [
  { id: 'cl_demo_01', name: 'Анна Соколова', phone: '79001234567', email: 'a.sokolova@example.com', address: 'ул. Ленина, 42, кв. 15', notes: 'Предпочитает связь по телефону после 18:00.', createdDaysAgo: 40 },
  { id: 'cl_demo_02', name: 'Дмитрий Волков', phone: '79162345678', email: 'd.volkov@example.com', address: 'пр-т Мира, 8, кв. 112', notes: 'Имеется питомец — собака, работы согласовывать по времени выгула.', createdDaysAgo: 35 },
  { id: 'cl_demo_03', name: 'Елена Морозова', phone: '79053456789', email: '', address: 'ул. Гагарина, 3, кв. 7', notes: '', createdDaysAgo: 28 },
  { id: 'cl_demo_04', name: 'Сергей Лебедев', phone: '79214567890', email: 's.lebedev@example.com', address: 'ул. Строителей, 19, кв. 53', notes: 'Дом старого фонда, деревянные перекрытия.', createdDaysAgo: 24 },
  { id: 'cl_demo_05', name: 'Ольга Новикова', phone: '79315678901', email: 'o.novikova@example.com', address: 'ул. Полевая, 77, кв. 4', notes: 'Работы только в будни до 17:00.', createdDaysAgo: 21 },
  { id: 'cl_demo_06', name: 'Павел Козлов', phone: '79416789012', email: '', address: 'бул. Победы, 24, кв. 88', notes: 'Заезжает в новостройку, ключи у застройщика.', createdDaysAgo: 18 },
  { id: 'cl_demo_07', name: 'Мария Виноградова', phone: '79517890123', email: 'm.vinogradova@example.com', address: 'ул. Садовая, 12, кв. 21', notes: '', createdDaysAgo: 12 },
  { id: 'cl_demo_075', name: 'Игорь Петров', phone: '79628901234', email: 'i.petrov@example.com', address: 'ул. Мичурина, 5, кв. 33', notes: '', createdDaysAgo: 9 },
  { id: 'cl_demo_08', name: 'Татьяна Смирнова', phone: '79710123456', email: 't.smirnova@example.com', address: 'ул. Заречная, 31, кв. 2', notes: 'Требуется согласование перепланировки с УК.', createdDaysAgo: 7 },
  { id: 'cl_demo_09', name: 'Александр Фролов', phone: '79821234501', email: '', address: 'ул. Лесная, 14, кв. 60', notes: '', createdDaysAgo: 5 },
  { id: 'cl_demo_10', name: 'Наталья Орлова', phone: '79932345612', email: 'n.orlova@example.com', address: 'ул. Целинная, 9, кв. 17', notes: 'Парковка для машины мастера во дворе платная.', createdDaysAgo: 3 },
  { id: 'cl_demo_11', name: 'Виктор Сергеев', phone: '79043456723', email: '', address: 'ул. Ясная, 27, кв. 45', notes: '', createdDaysAgo: 1 },
];

const seedRequests: SeedRequest[] = [
  {
    id: 'rq_demo_01',
    clientId: 'cl_demo_01',
    category: 'Ремонт ванной',
    description: 'Нужен полный ремонт ванной комнаты: демонтаж старой плитки, выравнивание стен, укладка новой плитки, замена сантехники. Площадь около 5 м².',
    status: 'in_progress',
    assignee: 'Мастер Алексей',
    createdDaysAgo: 6.2,
    nextContactInDays: 1,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 6.2 },
      { kind: 'status', text: 'Статус изменён: Новая → В работе', author: 'Диспетчер', daysAgo: 5.8 },
      { kind: 'comment', text: 'Мастер выехал на замер, площадь подтвердил: 5 м². Черновые материалы заказаны.', author: 'Мастер Алексей', daysAgo: 2.1 },
    ],
  },
  {
    id: 'rq_demo_02',
    clientId: 'cl_demo_02',
    category: 'Электрика',
    description: 'Периодически выбивает автомат в щитке при включении посудомоечной машины. Нужна диагностика и ремонт проводки.',
    status: 'waiting',
    assignee: 'Мастер Игорь',
    createdDaysAgo: 3.4,
    nextContactInDays: 0,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 3.4 },
      { kind: 'status', text: 'Статус изменён: Новая → Не обработана', author: 'Диспетчер', daysAgo: 3.2 },
      { kind: 'status', text: 'Статус изменён: Не обработана → В работе', author: 'Диспетчер', daysAgo: 2.9 },
      { kind: 'comment', text: 'Диагностика проведена: найдено ослабление нулевого контакта. Ожидаем согласование сметы с клиентом.', author: 'Мастер Игорь', daysAgo: 1.2 },
      { kind: 'status', text: 'Статус изменён: В работе → Ожидает ответа', author: 'Диспетчер', daysAgo: 1.1 },
    ],
  },
  {
    id: 'rq_demo_03',
    clientId: 'cl_demo_03',
    category: 'Сантехника',
    description: 'Течёт смеситель на кухне и подтекает слив под мойкой. Просьба приехать как можно скорее.',
    status: 'new',
    assignee: '',
    createdDaysAgo: 0.3,
    nextContactInDays: null,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 0.3 },
    ],
  },
  {
    id: 'rq_demo_04',
    clientId: 'cl_demo_04',
    category: 'Отделка квартиры',
    description: 'Требуется отделка квартиры-студии 34 м² после застройщика: штукатурка, шпаклёвка, поклейка обоев, монтаж плинтусов.',
    status: 'done',
    assignee: 'Мастер Никита',
    createdDaysAgo: 24,
    nextContactInDays: null,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 24 },
      { kind: 'status', text: 'Статус изменён: Новая → В работе', author: 'Диспетчер', daysAgo: 23.5 },
      { kind: 'comment', text: 'Работы завершены, подписан акт. Клиент доволен.', author: 'Мастер Никита', daysAgo: 4 },
      { kind: 'status', text: 'Статус изменён: В работе → Завершена', author: 'Диспетчер', daysAgo: 4 },
    ],
  },
  {
    id: 'rq_demo_05',
    clientId: 'cl_demo_05',
    category: 'Установка дверей',
    description: 'Установить 3 межкомнатные двери, двери уже куплены. Нужна также фурнитура и наличники.',
    status: 'unprocessed',
    assignee: '',
    createdDaysAgo: 2.6,
    nextContactInDays: 0,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 2.6 },
      { kind: 'status', text: 'Статус изменён: Новая → Не обработана', author: 'Диспетчер', daysAgo: 2.5 },
    ],
  },
  {
    id: 'rq_demo_06',
    clientId: 'cl_demo_06',
    category: 'Ремонт кухни',
    description: 'Частичный ремонт кухни: замена фартука из плитки, покраска стен, установка нового кухонного гарнитура (собственный, нужна сборка и навес шкафов).',
    status: 'in_progress',
    assignee: 'Мастер Алексей',
    createdDaysAgo: 9.4,
    nextContactInDays: 2,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 9.4 },
      { kind: 'status', text: 'Статус изменён: Новая → В работе', author: 'Диспетчер', daysAgo: 8.8 },
      { kind: 'comment', text: 'Фартук демонтирован, стены подготовлены. Ждём поставку гарнитура.', author: 'Мастер Алексей', daysAgo: 3.3 },
    ],
  },
  {
    id: 'rq_demo_07',
    clientId: 'cl_demo_07',
    category: 'Покраска стен',
    description: 'Покрасить стены в детской комнате 14 м², краска и валики куплены, нужно подготовить стены (зашпаклевать неровности).',
    status: 'waiting',
    assignee: 'Мастер Никита',
    createdDaysAgo: 4.2,
    nextContactInDays: 1,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 4.2 },
      { kind: 'status', text: 'Статус изменён: Новая → В работе', author: 'Диспетчер', daysAgo: 3.9 },
      { kind: 'comment', text: 'Стены подготовлены, ждем решения клиента по оттенку.', author: 'Мастер Никита', daysAgo: 0.8 },
      { kind: 'status', text: 'Статус изменён: В работе → Ожидает ответа', author: 'Диспетчер', daysAgo: 0.7 },
    ],
  },
  {
    id: 'rq_demo_08',
    clientId: 'cl_demo_08',
    category: 'Укладка плитки',
    description: 'Уложить плитку на пол в прихожей 6 м² и на лестничной площадке. Плитка керамогранит 60×60 уже приобретена.',
    status: 'in_progress',
    assignee: 'Мастер Марат',
    createdDaysAgo: 5.1,
    nextContactInDays: 3,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 5.1 },
      { kind: 'status', text: 'Статус изменён: Новая → В работе', author: 'Диспетчер', daysAgo: 4.7 },
    ],
  },
  {
    id: 'rq_demo_09',
    clientId: 'cl_demo_09',
    category: 'Сантехника',
    description: 'Замена унитаза и установка инсталляции. Сантехника куплена, требуется демонтаж старого унитаза.',
    status: 'done',
    assignee: 'Мастер Марат',
    createdDaysAgo: 20,
    nextContactInDays: null,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 20 },
      { kind: 'status', text: 'Статус изменён: Новая → В работе', author: 'Диспетчер', daysAgo: 19.6 },
      { kind: 'comment', text: 'Установлено, проверено, течей нет.', author: 'Мастер Марат', daysAgo: 12 },
      { kind: 'status', text: 'Статус изменён: В работе → Завершена', author: 'Диспетчер', daysAgo: 12 },
    ],
  },
  {
    id: 'rq_demo_10',
    clientId: 'cl_demo_10',
    category: 'Электрика',
    description: 'Установить 8 точечных светильников на потолок и заменить 4 розетки. Есть доступ к натяжному потолку через съёмные панели.',
    status: 'canceled',
    assignee: 'Мастер Игорь',
    createdDaysAgo: 14,
    nextContactInDays: null,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 14 },
      { kind: 'status', text: 'Статус изменён: Новая → В работе', author: 'Диспетчер', daysAgo: 13.7 },
      { kind: 'comment', text: 'Клиент отменил: решил делать ремонт целиком позже.', author: 'Диспетчер', daysAgo: 10 },
      { kind: 'status', text: 'Статус изменён: В работе → Отменена', author: 'Диспетчер', daysAgo: 10 },
    ],
  },
  {
    id: 'rq_demo_11',
    clientId: 'cl_demo_01',
    category: 'Покраска стен',
    description: 'Покрасить стены в коридоре после ремонта ванной. Ориентировочно 18 м², нужна шпаклёвка мелких дефектов.',
    status: 'new',
    assignee: '',
    createdDaysAgo: 1.1,
    nextContactInDays: null,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 1.1 },
    ],
  },
  {
    id: 'rq_demo_12',
    clientId: 'cl_demo_11',
    category: 'Ремонт ванной',
    description: 'Требуется замена полотенцесушителя и затирка швов плитки в ванной. Объект сдавался 3 года назад, швы потемнели.',
    status: 'new',
    assignee: '',
    createdDaysAgo: 0.1,
    nextContactInDays: null,
    history: [
      { kind: 'created', text: 'Заявка создана', author: 'Система', daysAgo: 0.1 },
    ],
  },
];

const seedReminders: SeedReminder[] = [
  { id: 'rm_demo_01', clientId: 'cl_demo_02', requestId: 'rq_demo_02', text: 'Позвонить Дмитрию — согласовать смету по электрике', dueInHours: -3, done: false },
  { id: 'rm_demo_02', clientId: 'cl_demo_03', requestId: 'rq_demo_03', text: 'Связаться по срочной заявке: течёт смеситель', dueInHours: 2, done: false },
  { id: 'rm_demo_03', clientId: 'cl_demo_05', requestId: 'rq_demo_05', text: 'Уточнить размеры дверей и время монтажа', dueInHours: 5, done: false },
  { id: 'rm_demo_04', clientId: 'cl_demo_01', requestId: 'rq_demo_01', text: 'Напомнить клиентке о доставке плитки', dueInHours: 26, done: false },
  { id: 'rm_demo_05', clientId: 'cl_demo_07', requestId: 'rq_demo_07', text: 'Узнать решение по оттенку краски для детской', dueInHours: 28, done: false },
  { id: 'rm_demo_06', clientId: 'cl_demo_04', requestId: 'rq_demo_04', text: 'Отправить акт выполненных работ на почту', dueInHours: -30, done: true },
];

/** Формирование полного набора демоданных */
export function buildDemoData(): AppData {
  const clients: Client[] = seedClients.map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email,
    address: c.address,
    notes: c.notes,
    createdAt: daysAgo(c.createdDaysAgo),
  }));

  const requests: ServiceRequest[] = seedRequests.map((r) => ({
    id: r.id,
    clientId: r.clientId,
    category: r.category,
    description: r.description,
    status: r.status,
    assignee: r.assignee,
    createdAt: daysAgo(r.createdDaysAgo),
    nextContactAt: r.nextContactInDays === null ? null : inDays(r.nextContactInDays),
    history: r.history.map((h, i): HistoryEntry => ({
      id: `${r.id}_h${i}`,
      at: daysAgo(h.daysAgo),
      kind: h.kind,
      text: h.text,
      author: h.author,
    })),
  }));

  const reminders: Reminder[] = seedReminders.map((r) => {
    const due = new Date(Date.now() + r.dueInHours * 3600_000);
    return {
      id: r.id,
      clientId: r.clientId,
      requestId: r.requestId,
      text: r.text,
      dueAt: due.toISOString(),
      done: r.done,
      createdAt: new Date(Date.now() - 3600_000).toISOString(),
      completedAt: r.done ? new Date().toISOString() : null,
    };
  });

  return { version: 1, requests, clients, reminders };
}
