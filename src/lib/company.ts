/**
 * «Оргструктура» OMEMO как креативного AI-агентства — витрина поверх ядра.
 *
 * Соответствие архитектуре ядра (не меняем backend):
 *   Human → Room Director → AI Worker Agents   ==   DirectorCore → Executor → Agent
 *
 *   Company     → OMEMO Office (кабинет CEO)
 *   CEO         → GlobalDirector (владеет MissionRun)
 *   Room        → Department (SMM / Video / Creator) со своим Room Director
 *   AI Worker   → Agent-исполнитель внутри комнаты
 *   Artifact    → ExecutorResult.artifacts
 *
 * Маппинг на ЗАМОРОЖЕННЫЙ mock MissionRun (mock /api/mission НЕ меняется):
 *   content_factory   → smm     (реальный writer@v1 = Copy Agent), result content_result
 *   marketplace_factory → video (result market_result)
 *   ads_factory       → creator (result ads_result)
 */

/** Рабочие состояния (значения не меняем — как в Employee.status). */
export type EmployeeStatus = "available" | "working" | "waiting_review";

export interface WorkHistoryItem {
  title: string;
  when: string;
  result: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  departmentId: string;
  managerName: string;
  status: EmployeeStatus;
  daysInCompany: number;
  successRate: number;
  currentTask: string | null;
  systemPrompt: string;
  personality: string;
  skills: string[];
  tools: string[];
  completedTasks: string[];
  workHistory: WorkHistoryItem[];
  realAgentRef?: string;
}

export interface Department {
  id: string; // маршрут /office/[id]
  name: string;
  emoji: string;
  directorName: string;
  factoryExecutor: string;
  isReal: boolean;
  mission: string;
  employees: Employee[];
}

export const CEO = {
  name: "Global Director",
  role: "CEO",
  backend: "GlobalDirector · owns MissionRun",
  personality: "Спокойный стратег. Не делает работу сам — ставит цели комнатам и собирает отчёт.",
};

export const INTERACTION_RULE = {
  questions: "Questions → Employee",
  tasks: "Tasks → Room Director",
  note: "Человек не ставит задачу AI-исполнителю напрямую. Задача идёт через директора комнаты.",
};

/** mock-фабрика из MissionRun.history → комната UI. */
export const FACTORY_TO_DEPARTMENT: Record<string, string> = {
  content_factory: "video", // Video Content Factory переехала в Video Office
  ozonolog_factory: "smm",
  ads_factory: "creator",
  // узлы производственной QA-петли (research → script → qa → produce) — все в Video Office
  research: "video",
  script: "video",
  qa: "video",
  produce: "video",
};

/** Кто «лицо» фабрики в комнате (realAgentRef представителя-агента). */
export const FACTORY_LEAD_REF: Record<string, string> = {
  ozonolog_factory: "ozonolog_factory",
  content_factory: "content_researcher@v1",
  // «лицо» каждого узла петли — соответствующий агент Video Office
  research: "content_researcher@v1", // Rin
  script: "script_writer@v1", // Leo
  qa: "quality_checker@v1", // Zed
  produce: "video_producer@v1", // Mia
};

/** комната → ключ результата в MissionRun.state. */
export const DEPARTMENT_RESULT_KEY: Record<string, string> = {
  smm: "content_result",
  video: "market_result",
  creator: "ads_result",
};

function ai(
  id: string,
  name: string,
  role: string,
  departmentId: string,
  directorName: string,
  status: EmployeeStatus,
  extra: Partial<Employee>
): Employee {
  return {
    id,
    name,
    role,
    departmentId,
    managerName: directorName,
    status,
    daysInCompany: 60,
    successRate: 93,
    currentTask: null,
    systemPrompt: `Ты AI-исполнитель роли «${role}» в комнате. Получаешь подзадачу ОТ директора комнаты (не от человека напрямую) и выполняешь её, возвращая обоснованный результат.`,
    personality: "Сфокусирован на своей зоне ответственности.",
    skills: [],
    tools: ["LLM (mock)"],
    completedTasks: [],
    workHistory: [],
    ...extra,
  };
}

export const DEPARTMENTS: Department[] = [
  {
    id: "smm",
    name: "SMM Office",
    emoji: "📱",
    directorName: "SMM Director",
    factoryExecutor: "content_factory",
    isReal: true,
    mission: "Контент-план и посты: тренды → идеи/тексты → проверка данных.",
    employees: [
      ai("smm-trend", "Aria", "Trend Agent", "smm", "SMM Director", "working", {
        currentTask: "Ищу тренды недели",
        daysInCompany: 84,
        successRate: 95,
        systemPrompt: "Ты Trend Agent SMM-комнаты. По цели директора находишь актуальные тренды и форматы. Только проверяемые сигналы.",
        personality: "Любопытная, чует хайп раньше других.",
        skills: ["Поиск трендов", "Форматы", "Хэштеги"],
        completedTasks: ["Тренды недели", "Форматы Reels"],
        workHistory: [{ title: "Trend scan", when: "сегодня", result: "5 трендов, 2 растущих" }],
      }),
      ai("smm-copy", "Nika", "Copywriter Agent", "smm", "SMM Director", "available", {
        daysInCompany: 152,
        successRate: 98,
        realAgentRef: "writer@v1",
        systemPrompt: "Ты Copy Agent SMM-комнаты (реальный writer@v1). По плану директора пишешь идеи и тексты постов по схеме article-draft.",
        personality: "Живой слог, держит tone of voice.",
        skills: ["Копирайтинг", "Structured output", "Tone of voice"],
        completedTasks: ["Тексты постов", "Черновик поста-анонса"],
        workHistory: [{ title: "Draft: post", when: "сегодня", result: "VALID → Artifact article-draft" }],
      }),
      ai("smm-analytics", "Ken", "Analytics Agent", "smm", "SMM Director", "waiting_review", {
        currentTask: "Проверяю данные (на ревью)",
        daysInCompany: 61,
        successRate: 91,
        systemPrompt: "Ты Analytics Agent SMM-комнаты. Проверяешь цифры и гипотезы, отсекаешь недостоверное.",
        personality: "Педантичен к данным.",
        skills: ["Проверка данных", "Метрики", "A/B"],
        completedTasks: ["Проверка охватов"],
        workHistory: [{ title: "Data check", when: "вчера", result: "2 гипотезы отклонены" }],
      }),
      ai("ozonolog", "Ozzy", "Ozon Analyst", "smm", "SMM Director", "available", {
        daysInCompany: 12,
        successRate: 90,
        realAgentRef: "ozonolog_factory",
        systemPrompt:
          "Ты Ozon-аналитик OMEMO (реальный ozonolog_factory). По товару выдаёшь анализ ниши на Ozon: спрос, ценовой коридор, конкурентов и рекомендацию. Данные пока mock, интерфейс — настоящий Executor.",
        personality: "Смотрит на нишу цифрами: спрос, цена, конкуренты.",
        skills: ["Анализ ниши Ozon", "Ценовой коридор", "Оценка конкуренции"],
        completedTasks: [],
        workHistory: [],
      }),
    ],
  },
  {
    id: "video",
    name: "Video Office",
    emoji: "🎬",
    directorName: "Video Director",
    factoryExecutor: "content_factory",
    isReal: true,
    mission: "Video Content Factory: ресёрч → сценарий → продакшн-план → QA → пакет.",
    employees: [
      ai("video-researcher", "Rin", "Content Researcher", "video", "Video Director", "available", {
        daysInCompany: 40,
        successRate: 92,
        realAgentRef: "content_researcher@v1",
        systemPrompt:
          "Ты Content Researcher Video-фабрики (реальный content_researcher@v1). По брифу выдаёшь ресёрч: ЦА, боли, угол подачи, паттерны конкурентов (schema content-research-report).",
        personality: "Копает аудиторию и боли до сути.",
        skills: ["Ресёрч ЦА", "Боли аудитории", "Угол подачи"],
        completedTasks: [],
        workHistory: [],
      }),
      ai("video-script", "Leo", "Script Writer", "video", "Video Director", "available", {
        daysInCompany: 70,
        successRate: 94,
        realAgentRef: "script_writer@v1",
        systemPrompt:
          "Ты Script Writer Video-фабрики (реальный script_writer@v1). По ресёрчу пишешь сценарий: hook + сцены + CTA (schema script-draft).",
        personality: "Держит внимание с первой секунды.",
        skills: ["Сценарии", "Хуки", "CTA"],
        completedTasks: [],
        workHistory: [],
      }),
      ai("video-producer", "Mia", "Video Producer", "video", "Video Director", "available", {
        daysInCompany: 90,
        successRate: 95,
        realAgentRef: "video_producer@v1",
        systemPrompt:
          "Ты Video Producer Video-фабрики (реальный video_producer@v1). По сценарию делаешь production-план: сцены, хронометраж, shotlist (schema video-plan). Монтаж — позже.",
        personality: "Мыслит планом съёмки и хронометражом.",
        skills: ["Production-план", "Shotlist", "Хронометраж"],
        completedTasks: [],
        workHistory: [],
      }),
      ai("video-qa", "Zed", "QA Agent", "video", "Video Director", "available", {
        daysInCompany: 33,
        successRate: 96,
        realAgentRef: "quality_checker@v1",
        systemPrompt:
          "Ты QA Agent Video-фабрики (реальный quality_checker@v1). Проверяешь полноту пакета и выдаёшь вердикт (schema quality-report).",
        personality: "Не пропускает неполный пакет.",
        skills: ["Проверка пакета", "Вердикт", "Оценка"],
        completedTasks: [],
        workHistory: [],
      }),
    ],
  },
  {
    id: "creator",
    name: "Creator Office",
    emoji: "🎨",
    directorName: "Creator Director",
    factoryExecutor: "ads_factory",
    isReal: false,
    mission: "Креативы кампаний: идея → дизайн → публикация.",
    employees: [
      ai("creator-idea", "Sol", "Ideation Agent", "creator", "Creator Director", "available", {
        daysInCompany: 66,
        systemPrompt: "Ты Ideation Agent Creator-комнаты. Генеришь креативные концепты кампании.",
        skills: ["Идеация", "Концепты", "Референсы"],
        completedTasks: ["5 концептов"],
        workHistory: [{ title: "Ideas", when: "вчера", result: "5 концептов" }],
      }),
      ai("creator-design", "Vera", "Design Agent", "creator", "Creator Director", "working", {
        currentTask: "Рисую концепт",
        daysInCompany: 88,
        successRate: 95,
        systemPrompt: "Ты Design Agent Creator-комнаты. Делаешь макеты креативов по концепту.",
        skills: ["Дизайн", "Раскладка", "Инфографика"],
        completedTasks: ["Макет баннера"],
        workHistory: [{ title: "Design", when: "сегодня", result: "3 макета" }],
      }),
      ai("creator-publish", "Dana", "Publishing Agent", "creator", "Creator Director", "available", {
        daysInCompany: 52,
        systemPrompt: "Ты Publishing Agent Creator-комнаты. Готовишь креатив к публикации в каналах.",
        skills: ["Публикация", "Форматы каналов", "Чек-лист"],
        completedTasks: ["Публикация кампании"],
        workHistory: [{ title: "Publish", when: "вчера", result: "готово к запуску" }],
      }),
    ],
  },
];

export function allEmployees(): Employee[] {
  return DEPARTMENTS.flatMap((d) => d.employees);
}
export function getEmployee(id: string): Employee | undefined {
  return allEmployees().find((e) => e.id === id);
}
export function getDepartment(id: string): Department | undefined {
  return DEPARTMENTS.find((d) => d.id === id);
}
