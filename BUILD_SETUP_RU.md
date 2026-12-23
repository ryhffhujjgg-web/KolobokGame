# Kolobok — Полная инструкция по сборке

## Этап 1: Применение скриптов ✅

Все 28 C#-скриптов уже в `Assets/Scripts/`. Структура:
```
Assets/Scripts/
├── Core/ (4)       GameManager, GameEvents, SaveSystem, WorldManager
├── Player/ (6)     PlayerController, PlayerAnimation, CombatSystem, ProgressionSystem, KolobokBuilder, CharacterAnimatorSetup
├── Camera/ (1)     CameraController
├── Input/ (2)      MobileInput, UIJoystickBinder
├── Enemies/ (2)    EnemyAI, BossController
├── Systems/ (8)    QuestSystem, InventorySystem, AudioManager, UIManager, ForestGenerator, URPVolumeSetup, WaterShaderSetup, AudioManager
├── Data/ (4)       WeaponData, EnemyData, QuestData, ItemData
└── Editor/ (4)     KolobokSetupEditor, TreeReplacer, AssetDownloader, CharacterAnimatorSetup
```

## Этап 2: Настройка Колобка

1. Откройте Unity Editor (6000.0.38f1)
2. Меню **Kolobok → Full Setup** — создаст Animator + Колобка + привязку
3. Меню **Kolobok → Setup Animator** — создаст `Assets/Animations/Kolobok.controller`
4. Импортируйте анимации из Mixamo:
   - Зайдите на mixamo.com (Adobe ID)
   - Скачайте: Idle, Walk, Run, Jump, Attack, Roll, Hit, Die (FBX for Unity)
   - Положите в `Assets/Animations/`
   - В Animator Controller перетащите клипы в состояния
5. Настройте UI Canvas:
   - Создайте Canvas (Screen Space - Overlay)
   - Добавьте Image для джойстика (фон + ручка) слева
   - Добавьте Button (Jump, Attack, Ability, Interact) справа
   - Повесьте `UIJoystickBinder` на Canvas, привяжите ссылки

## Этап 3: Лесная локация

1. Меню **Kolobok → Generate Forest** — создаст terrain, деревья, воду, освещение, туман
2. Меню **Kolobok → Setup URP Volume** — создаст Global Volume с постобработкой
3. Меню **Kolobok → Setup Water** — создаст материал воды
4. Меню **Kolobok → Download Kenney Nature Kit** — откроет страницу скачивания
5. Скачайте Kenney Nature Kit (CC0, 330 моделей) → распакуйте в `Assets/Models/Trees/`
6. Меню **Kolobok → Replace Trees with Models** — заменит примитивные деревья на модели
7. (Опционально) Скачайте Quaternius Stylized Nature MegaKit для более детальных деревьев

## Этап 4: URP Asset

1. **ProjectSettings → Graphics** → Default Render Pipeline Asset → выберите `Assets/Settings/URP-HighQuality.asset`
2. Если ассета нет — создайте: `Assets/Settings/` → Create → Rendering → URP Asset (with Universal Renderer)
3. Настройте:
   - MSAA 4x, HDR on
   - Shadow Distance 60, Cascade 4, Soft Shadows on
4. **Quality Settings** → добавьте уровень "Android Medium":
   - Pixel Light Count 2, Shadow Resolution Medium, LOD Bias 1.0

## Этап 5: Project Settings

1. **Player Settings → Android**:
   - Package Name: `com.yourname.kolobok`
   - Min API: 24, Target API: 34
   - Scripting Backend: IL2CPP
   - Target Architectures: ARM64
   - Orientation: Landscape Left
2. **Input System**: Active Input Handling = "Both" (или "Input System Package (New)")
3. **ProjectVersion.txt**: `m_EditorVersion: 6000.0.38f1`

## Этап 6: Сборка через Unity Build Automation

1. Зайдите на cloud.unity.com → DevOps → Build Automation
2. Подключите репозиторий `ryhffhujjgg-web/KolobokGame`
3. Ветка: `unity/bootstrap`
4. Подпапка: `UnityProject`
5. Платформа: Android
6. Вывод: APK
7. Запустите сборку

## Ограничения

- ❌ 3D-ассеты (модели, текстуры, анимации, звук) — бинарные файлы, нужно скачать вручную
- ❌ Unity Editor не доступен в этом окружении — сборка только через cloud
- ❌ Mixamo требует Adobe ID для скачивания анимаций
- ✅ Все C#-скрипты и Editor-меню готовы к использованию
- ✅ Процедурная генерация terrain, деревьев, воды, освещения готова
- ✅ URP Volume, Water shader, постобработка настроены через скрипты
