# Kolobok Unity

Новая ветка подготовки проекта на Unity 6 + URP для Android.

## Состав
- Unity Editor: 6000.0.38f1
- Render pipeline: URP 17.0.3
- Input System: 1.11.2
- TextMeshPro: 3.2.0
- Стартовая сцена: Assets/Scenes/Main.unity
- Первый процедурный прототип: Assets/Scripts/KolobokBootstrap.cs

## Сборка
GitHub Actions workflow расположен в `.github/workflows/unity-android.yml`.
Для GameCI нужны GitHub Actions secrets:
- UNITY_LICENSE — содержимое Unity Personal .ulf
- UNITY_EMAIL — почта Unity ID
- UNITY_PASSWORD — пароль Unity ID

Не добавляйте лицензионные файлы или пароли в репозиторий.
