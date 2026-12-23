# Как включить бесплатную облачную сборку Unity с телефона

Основной вариант для этого проекта — **Unity Build Automation**. Он работает в Unity Dashboard и не требует установки Unity Editor на телефон или компьютер.

## Что сделать один раз

1. Откройте https://cloud.unity.com/ в браузере телефона и войдите в Unity ID. Если аккаунта нет, создайте его.
2. Откройте раздел **DevOps → Build Automation**.
3. Нажмите **Get started** и подключите GitHub. Разрешите доступ к репозиторию `ryhffhujjgg-web/KolobokGame`.
4. Создайте Android build configuration со следующими параметрами:
   - Repository: `ryhffhujjgg/KolobokGame`
   - Branch: `unity/bootstrap`
   - Project subfolder: `UnityProject`
   - Unity version: Auto-detect (из ProjectVersion.txt)
   - Platform: Android
   - Output: APK, не AAB, для прямой установки на телефон
   - Machine: бесплатный Micro, сначала Linux; если Android toolchain не поддержится на выбранном образе — Micro Windows.
5. Сохраните конфигурацию и запустите первую сборку вручную.

## Бесплатный лимит

В актуальной таблице Unity Personal указаны 200 минут Windows Micro, 100 минут Linux Micro и 100 минут Mac Standard в месяц. Сборка расходует минуты; лимит общий для Unity DevOps. Перед запуском проверьте остаток в Unity Dashboard → Manage organization → Usage allowance. Не включайте платные Premium-машины.

## Важно

- Unity Build Automation — облачная сборка, а не удалённый рабочий стол. Сценами и кодом в этом процессе управляем через GitHub.
- GameCI workflow в `.github/workflows/unity-android.yml` оставлен как запасной вариант. Он требует Unity Personal `.ulf` и GitHub secrets; без компьютера с Unity Hub получить этот файл может быть неудобно.
- APK пока не собран. Текущий Unity-проект — начальный каркас; его нужно импортировать и проверить первой облачной сборкой.
