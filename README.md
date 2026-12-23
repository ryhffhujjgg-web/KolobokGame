# Kolobok 3D

В репозитории временно сохранены две независимые линии разработки:

- `main` — прежний прототип на Godot 4.
- `unity/bootstrap` — подготовка новой версии на Unity 6 + URP для Android.

Unity-проект находится в `UnityProject/`. Он развивается отдельно и не заменяет Godot-версию, пока не будет проверена сборка и запуск на телефоне.

## Unity
- Версия редактора: 6000.0.38f1.
- Рендеринг: Universal Render Pipeline (URP) 17.0.3.
- Стартовая сцена: `UnityProject/Assets/Scenes/Main.unity`.
- Первый процедурный набросок леса и персонажа: `UnityProject/Assets/Scripts/KolobokBootstrap.cs`.
- Сборка Android: `.github/workflows/unity-android.yml` через GameCI.

## Ограничения на текущем этапе
Проект подготовлен в GitHub, но пока не импортирован и не проверен настоящим Unity Editor. APK ещё не собран. Для GameCI потребуется активированная Unity Personal лицензия и GitHub Actions secrets. Не размещайте пароли или файлы лицензии в репозитории.
