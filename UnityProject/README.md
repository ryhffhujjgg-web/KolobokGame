# Kolobok Unity

Подготовка новой мобильной 3D-игры на Unity 6 + Universal Render Pipeline.

## Состав
- Unity Editor: 6000.0.38f1
- URP: 17.0.3
- Input System: 1.11.2
- TextMeshPro: 3.2.0
- Стартовая сцена: Assets/Scenes/Main.unity
- Начальный процедурный набросок: Assets/Scripts/KolobokBootstrap.cs

## Облачная сборка без ПК
Основной путь — Unity Build Automation. Инструкция с настройкой через браузер телефона находится в BUILD_SETUP_RU.md.

Запасной workflow GameCI: ../.github/workflows/unity-android.yml. Для него нужны GitHub Actions secrets UNITY_LICENSE (.ulf), UNITY_EMAIL и UNITY_PASSWORD. Не публикуйте лицензионный файл или пароль в репозитории.

## Проверка
Проект пока не прошёл импорт/компиляцию в Unity Editor. Первый APK ещё не собран и не проверен на Android.
