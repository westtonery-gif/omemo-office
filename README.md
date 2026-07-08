# OMEMO Office — Web UI MVP

Витрина, показывающая мультиагентную оркестрацию OMEMO как **AI-компанию**:
Company → CEO (GlobalDirector) → Departments (Factories) → Employees (Agents) → Artifacts.

UI **только читает** замороженные модели ядра (`omemo-main-core`) — `MissionRun`,
`DirectorReport`, `ExecutorResult`. Никаких изменений бэкенда; данные пока идут
через mock API той же формы, что и реальный `MissionRun`.

## Стек
Next.js 14 (App Router) · TypeScript · Tailwind CSS · shadcn/ui-style компоненты.

## Экраны
- **Dashboard** (`/`) — 🏢 OMEMO Office: CEO (Global Director) и три отдела
  (Marketplace, Content, Ads), у каждого — директор и сотрудники-карточки.
- **Employee Profile** (`/employee/[id]`) — имя, роль, отдел, руководитель,
  system prompt, personality, skills, tools (mock), completed tasks, work history.
  Правило: **вопросы — сотруднику**, **задачи — директору** (нельзя ставить задачу
  сотруднику напрямую).
- **Mission** (`/mission`) — сценарий «Launch Ozon Product», кнопка **Start Mission**
  запускает цепочку GlobalDirector → Marketplace → Content → Ads с live-таймлайном.

## Запуск
```bash
npm install
npm run dev
# http://localhost:3000
```

Прод-сборка: `npm run build && npm start`.

## Соответствие ядру
| UI | Backend (omemo-main-core) |
|----|---------------------------|
| Company / Office | GlobalDirector + фабрики |
| CEO | `GlobalDirector` (владеет `MissionRun`) |
| Department | `FactoryExecutor` (marketplace/content/ads) |
| Employee | Agent (Content: реальный `writer@v1`) |
| Artifact | `ExecutorResult.artifacts` |
| Start Mission | сценарий `ozon_product_launch` |

Content Department — реальный завод (`ContentFactoryExecutor` → Content Factory);
Marketplace/Ads — mock. Замена mock API на реальный вызов ядра не меняет форму данных.
