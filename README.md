# Kolobok 3D

В репозитории временно сохранены две независимые линии разработки:

- `main` — прототип на Godot 4.
- `unity/bootstrap` — новая версия на Unity 6 + URP для Android.

Unity-проект находится в `UnityProject/`. Он развивается отдельно и не заменяет Godot-версию, пока не будет проверена сборка и запуск на телефоне.

## Unity
- Версия редактора: 6000.0.38f1.
- Universal Render Pipeline: 17.0.3.
- Стартовая сцена: `UnityProject/Assets/Scenes/Main.unity`.
- Начальный процедурный набросок леса и персонажа: `UnityProject/Assets/Scripts/KolobokBootstrap.cs`.
- Основной вариант облачной сборки: Unity Build Automation; инструкция — `UnityProject/BUILD_SETUP_RU.md`.
- Запасной вариант: GameCI workflow, требующий Unity Personal license secrets.

## Текущий статус
Unity-проект подготовлен в GitHub, но ещё не импортирован и не проверен Unity Editor. APK пока не собран. Следующий шаг — подключить репозиторий к Unity Build Automation и выполнить первую облачную сборку.
