import { initializeArcade } from "./arcade.js?v=20261204-pixel-01";

const translations = {
  en: {
    "document.title": "Khan Maksim — Game & Instrument Lab",
    "meta.description": "The personal lab of Khan Maksim: beginner game developer, IT student, and music instrument tinkerer.",
    "a11y.skip": "Skip to content",
    "a11y.navigation": "Main navigation",
    "a11y.language": "Language",
    "a11y.accent": "Accent color",
    "a11y.effects": "Toggle visual effects",
    "a11y.accentLime": "Lime accent",
    "a11y.accentViolet": "Violet accent",
    "a11y.accentCyan": "Cyan accent",
    "a11y.console": "Personal console",
    "a11y.gameFilters": "Filter favorite games",
    "a11y.guitarSim": "Guitar simulator",
    "a11y.guitarStrings": "Six guitar strings",
    "a11y.guitarChords": "Twenty-four chords",
    "a11y.guitarPowerChords": "Twenty-four power chords",
    "a11y.guitarPreset": "Guitar preset",
    "a11y.instrumentTabs": "Choose an instrument",
    "a11y.pianoSim": "Piano simulator",
    "a11y.pianoOctave": "Piano octave",
    "a11y.pianoDown": "Lower octave",
    "a11y.pianoUp": "Higher octave",
    "a11y.pianoKeysUpper": "Upper piano keys",
    "a11y.pianoKeysLower": "Lower piano keys",
    "a11y.drumsSim": "Drum kit simulator",
    "a11y.drumPads": "Drum pads",
    "a11y.drumPreset": "Drum kit preset",
    "a11y.arcadePicker": "Choose a playable game",
    "a11y.arcadeTouch": "Touch controls",
    "a11y.up": "Up",
    "a11y.left": "Left",
    "a11y.down": "Down",
    "a11y.right": "Right",
    "a11y.closeDialog": "Close game details",
    "nav.about": "About",
    "nav.instruments": "Instruments",
    "nav.games": "Games",
    "nav.github": "GitHub",
    "nav.music": "Music",
    "status.online": "Online",
    "about.eyebrow": "Player one / profile",
    "about.role": "Beginner game developer · IT student",
    "about.bio": "I am learning to build small browser games and interactive experiments, one project at a time.",
    "hero.explore": "Jump into the arcade",
    "hero.github": "GitHub",
    "hero.focus": "Focus",
    "hero.focusValue": "IT & game development",
    "hero.year": "Year",
    "hero.instruments": "Instruments",
    "hero.games": "Games",
    "hero.localTime": "Local time",
    "hero.mode": "Mode",
    "hero.modeValue": "Game dev",
    "instruments.eyebrow": "Playable",
    "instruments.title": "Music instrument simulators",
    "instruments.intro": "Guitar, piano, and drums, sampled and mixed in your browser. Choose an instrument and play with keys or touch.",
    "instruments.guitar": "Guitar",
    "instruments.guitarTag": "Six strings",
    "instruments.piano": "Piano",
    "instruments.pianoTag": "Two rows",
    "instruments.drums": "Drums",
    "instruments.drumsTag": "Twelve pads",
    "guitar.ready": "Ready to play",
    "guitar.presetAcoustic": "Acoustic",
    "guitar.presetElectric": "Electric",
    "guitar.mutedString": "Muted in this chord",
    "guitar.strumAll": "Strum all",
    "guitar.stringsLabel": "Strings",
    "guitar.stringsHint": "Tap a string, or hold the left mouse button and sweep across strings.",
    "guitar.chordsLabel": "Chords",
    "guitar.chordsHint": "Tap a chord or press its key to change the chord.",
    "guitar.keysHintAcoustic": "Strings (6→1): / . l p [ ] · Chords: q w e r t y u i a s d f g h j k z x c v b n m , · ;: all strings",
    "guitar.keysHintElectric": "Strings (6→1): / . l p [ ] · Chords: q w e r t y u i a s d f g h j k z x c v b n m , · ;: all strings",
    "guitar.playString": "Play string",
    "guitar.selectChord": "Select chord",
    "guitar.audioError": "Audio could not start",
    "piano.ready": "Ready to play",
    "piano.hint": "Tap keys or use the keyboard. Hold a key to sustain the note.",
    "piano.fallback": "The piano keyboard appears here when JavaScript is enabled.",
    "piano.keysHint": "Keyboard: upper Q W E R T Y U I O P · 2 3 5 6 7 9 0 · lower Z X C V B N M , . / · S D G H J L ;",
    "piano.swipeHint": "Swipe either key row sideways to reach the full range.",
    "piano.playNote": "Play note",
    "piano.audioError": "Audio could not start",
    "drums.ready": "Ready to play",
    "drums.presetStudio": "Studio",
    "drums.presetPunch": "Punch",
    "drums.presetLofi": "Lo-fi",
    "drums.kitLabel": "Twelve-pad kit",
    "drums.hint": "Tap a pad or press its key. Every hit plays a sampled drum voice.",
    "drums.keysHint": "Keyboard: Z C X O J K A S D P [ I",
    "drums.kick": "Kick",
    "drums.kick2": "Kick 2",
    "drums.snare": "Snare",
    "drums.closedHat": "Closed hat",
    "drums.openHat": "Open hat",
    "drums.lowTom": "Low tom",
    "drums.mediumTom": "Medium tom",
    "drums.highTom": "High tom",
    "drums.crash1": "Crash 1",
    "drums.crash2": "Crash 2",
    "drums.ride": "Ride",
    "drums.sticks": "Sticks",
    "drums.hit": "Hit",
    "drums.audioError": "Audio could not start",
    "arcade.dino.title": "Dino Run",
    "arcade.dino.tag": "Endless runner",
    "arcade.dino.help": "Jump the obstacles and keep running.",
    "arcade.dino.keys": "Space / ↑ / W to jump",
    "arcade.snake.title": "Snake",
    "arcade.snake.tag": "Grid classic",
    "arcade.snake.help": "Guide the snake to food and avoid walls and your tail.",
    "arcade.snake.keys": "Arrow keys / WASD to steer",
    "arcade.racer.title": "Racer",
    "arcade.racer.tag": "Lane dodger",
    "arcade.racer.help": "Steer between lanes and avoid oncoming traffic.",
    "arcade.racer.keys": "← / → or A / D to steer",
    "arcade.score": "Score",
    "arcade.best": "Best",
    "arcade.start": "Start",
    "arcade.pause": "Pause",
    "arcade.resume": "Resume",
    "arcade.restart": "Restart",
    "arcade.jump": "Jump",
    "arcade.playAgain": "Play again",
    "arcade.paused": "Paused.",
    "arcade.ready": "Press Start to play.",
    "arcade.running": "Playing.",
    "arcade.gameOver": "Game over. Score: {score}.",
    "arcade.newBest": "New best score: {score}!",
    "arcade.canvas": "{game} game canvas",
    "arcade.pausedTitle": "Paused",
    "arcade.gameOverTitle": "Game over",
    "arcade.readyTitle": "Ready",
    "games.eyebrow": "Playable & favorites",
    "games.sectionTitle": "Games",
    "games.sectionIntro": "Play three original browser mini-games, then browse the titles I enjoy.",
    "games.favoritesEyebrow": "Favorites",
    "games.title": "Games I play",
    "games.intro": "A few titles I enjoy, across different kinds of worlds.",
    "games.searchLabel": "Search favorite games",
    "games.searchPlaceholder": "Find a favorite",
    "games.empty": "No favorites match that search.",
    "games.count": "{count} favorites",
    "games.countOne": "1 favorite",
    "games.hint": "Select a card for details.",
    "games.open": "Open",
    "games.dialogEyebrow": "Favorite game",
    "games.dialogNote": "One of the titles in my personal favorites list.",
    "games.prev": "Previous",
    "games.next": "Next",
    "games.random": "Surprise me",
    "filters.all": "All favorites",
    "filters.actionRpg": "Action RPG",
    "filters.shooter": "Shooter",
    "filters.sandbox": "Sandbox",
    "genres.actionRpg": "Action RPG",
    "genres.shooter": "Tactical shooter",
    "genres.sandbox": "Sandbox",
    "github.eyebrow": "Source control",
    "github.title": "On GitHub",
    "github.intro": "Public code and experiments live on GitHub.",
    "github.copy": "Copy link",
    "github.copied": "Copied",
    "github.copyError": "Copy failed",
    "github.note": "Browse public repositories below, or open the profile directly.",
    "github.load": "Load public repositories",
    "github.loading": "Loading public repositories…",
    "github.open": "Open profile",
    "github.error": "Could not load repositories. Open the profile instead.",
    "github.empty": "No public repositories are available right now.",
    "github.loaded": "Showing {count} public repositories.",
    "github.loadedOne": "Showing 1 public repository.",
    "github.noDescription": "No description provided.",
    "music.eyebrow": "On repeat",
    "music.title": "Favorite music",
    "footer.note": "A small corner of the internet, made for me.",
    "footer.top": "Back to top ↑",
    "footer.localTime": "Local time",
    "data.error": "Could not load the content file. Showing the built-in list.",
  },
  ru: {
    "document.title": "Хан Максим — игровая и музыкальная лаборатория",
    "meta.description": "Личная лаборатория Хана Максима: начинающий гейм-разработчик, студент IT и любитель музыкальных инструментов.",
    "a11y.skip": "Перейти к содержимому",
    "a11y.navigation": "Основная навигация",
    "a11y.language": "Язык",
    "a11y.accent": "Акцентный цвет",
    "a11y.effects": "Переключить визуальные эффекты",
    "a11y.accentLime": "Лаймовый акцент",
    "a11y.accentViolet": "Фиолетовый акцент",
    "a11y.accentCyan": "Бирюзовый акцент",
    "a11y.console": "Личная консоль",
    "a11y.gameFilters": "Фильтры любимых игр",
    "a11y.guitarSim": "Симулятор гитары",
    "a11y.guitarStrings": "Шесть гитарных струн",
    "a11y.guitarChords": "Двадцать четыре аккорда",
    "a11y.guitarPowerChords": "Двадцать четыре пауэр-аккорда",
    "a11y.guitarPreset": "Пресет гитары",
    "a11y.instrumentTabs": "Выбор инструмента",
    "a11y.pianoSim": "Симулятор фортепиано",
    "a11y.pianoOctave": "Октава фортепиано",
    "a11y.pianoDown": "Нижняя октава",
    "a11y.pianoUp": "Верхняя октава",
    "a11y.pianoKeysUpper": "Верхние клавиши фортепиано",
    "a11y.pianoKeysLower": "Нижние клавиши фортепиано",
    "a11y.drumsSim": "Симулятор ударной установки",
    "a11y.drumPads": "Барабанные пэды",
    "a11y.drumPreset": "Пресет установки",
    "a11y.arcadePicker": "Выбор игры",
    "a11y.arcadeTouch": "Сенсорное управление",
    "a11y.up": "Вверх",
    "a11y.left": "Влево",
    "a11y.down": "Вниз",
    "a11y.right": "Вправо",
    "a11y.closeDialog": "Закрыть описание игры",
    "nav.about": "Обо мне",
    "nav.instruments": "Инструменты",
    "nav.games": "Игры",
    "nav.github": "GitHub",
    "nav.music": "Музыка",
    "status.online": "Онлайн",
    "about.eyebrow": "Игрок один / профиль",
    "about.role": "Начинающий гейм-разработчик · студент IT",
    "about.bio": "Учусь создавать небольшие браузерные игры и интерактивные эксперименты — проект за проектом.",
    "hero.explore": "Перейти в аркаду",
    "hero.github": "GitHub",
    "hero.focus": "Фокус",
    "hero.focusValue": "IT и гейм-разработка",
    "hero.year": "Курс",
    "hero.instruments": "Инструменты",
    "hero.games": "Игры",
    "hero.localTime": "Местное время",
    "hero.mode": "Режим",
    "hero.modeValue": "Гейм-дев",
    "instruments.eyebrow": "Можно играть",
    "instruments.title": "Симуляторы музыкальных инструментов",
    "instruments.intro": "Гитара, фортепиано и барабаны — сэмплы, сведённые в браузере. Выберите инструмент и играйте с клавиатуры или касанием.",
    "instruments.guitar": "Гитара",
    "instruments.guitarTag": "Шесть струн",
    "instruments.piano": "Фортепиано",
    "instruments.pianoTag": "Два ряда",
    "instruments.drums": "Барабаны",
    "instruments.drumsTag": "Двенадцать пэдов",
    "guitar.ready": "Готово к игре",
    "guitar.presetAcoustic": "Акустика",
    "guitar.presetElectric": "Электрогитара",
    "guitar.mutedString": "Не играет в этом аккорде",
    "guitar.strumAll": "Все струны",
    "guitar.stringsLabel": "Струны",
    "guitar.stringsHint": "Нажмите на струну или удерживайте левую кнопку мыши и проведите по струнам.",
    "guitar.chordsLabel": "Аккорды",
    "guitar.chordsHint": "Нажмите на аккорд или его клавишу, чтобы сменить аккорд.",
    "guitar.keysHintAcoustic": "Струны (6→1): / . l p [ ] · Аккорды: q w e r t y u i a s d f g h j k z x c v b n m , · ;: все струны",
    "guitar.keysHintElectric": "Струны (6→1): / . l p [ ] · Аккорды: q w e r t y u i a s d f g h j k z x c v b n m , · ;: все струны",
    "guitar.playString": "Сыграть струну",
    "guitar.selectChord": "Выбрать аккорд",
    "guitar.audioError": "Не удалось запустить звук",
    "piano.ready": "Готово к игре",
    "piano.hint": "Нажимайте клавиши или используйте клавиатуру. Удерживайте клавишу, чтобы продлить ноту.",
    "piano.fallback": "Клавиатура фортепиано появится здесь при включённом JavaScript.",
    "piano.keysHint": "Клавиатура: верх Q W E R T Y U I O P · 2 3 5 6 7 9 0 · низ Z X C V B N M , . / · S D G H J L ;",
    "piano.swipeHint": "Проведите по любому ряду клавиш в сторону, чтобы увидеть весь диапазон.",
    "piano.playNote": "Сыграть ноту",
    "piano.audioError": "Не удалось запустить звук",
    "drums.ready": "Готово к игре",
    "drums.presetStudio": "Студия",
    "drums.presetPunch": "Панч",
    "drums.presetLofi": "Лоу-фай",
    "drums.kitLabel": "Набор из двенадцати пэдов",
    "drums.hint": "Нажимайте пэды или их клавиши. Каждый удар воспроизводит сэмпл барабана.",
    "drums.keysHint": "Клавиатура: Z C X O J K A S D P [ I",
    "drums.kick": "Бочка",
    "drums.kick2": "Бочка 2",
    "drums.snare": "Малый барабан",
    "drums.closedHat": "Закрытый хэт",
    "drums.openHat": "Открытый хэт",
    "drums.lowTom": "Низкий том",
    "drums.mediumTom": "Средний том",
    "drums.highTom": "Высокий том",
    "drums.crash1": "Краш 1",
    "drums.crash2": "Краш 2",
    "drums.ride": "Райд",
    "drums.sticks": "Палочки",
    "drums.hit": "Удар",
    "drums.audioError": "Не удалось запустить звук",
    "arcade.dino.title": "Dino Run",
    "arcade.dino.tag": "Бесконечный бег",
    "arcade.dino.help": "Перепрыгивайте препятствия и продолжайте бег.",
    "arcade.dino.keys": "Space / ↑ / W — прыжок",
    "arcade.snake.title": "Змейка",
    "arcade.snake.tag": "Классика на сетке",
    "arcade.snake.help": "Ведите змейку к еде и избегайте стен и хвоста.",
    "arcade.snake.keys": "Стрелки / WASD — управление",
    "arcade.racer.title": "Гонка",
    "arcade.racer.tag": "Объезд полос",
    "arcade.racer.help": "Перестраивайтесь между полосами и избегайте встречного транспорта.",
    "arcade.racer.keys": "← / → или A / D — управление",
    "arcade.score": "Счёт",
    "arcade.best": "Рекорд",
    "arcade.start": "Старт",
    "arcade.pause": "Пауза",
    "arcade.resume": "Продолжить",
    "arcade.restart": "Заново",
    "arcade.jump": "Прыжок",
    "arcade.playAgain": "Играть снова",
    "arcade.paused": "Пауза.",
    "arcade.ready": "Нажмите «Старт», чтобы играть.",
    "arcade.running": "Игра идёт.",
    "arcade.gameOver": "Игра окончена. Счёт: {score}.",
    "arcade.newBest": "Новый рекорд: {score}!",
    "arcade.canvas": "{game}: игровое поле",
    "arcade.pausedTitle": "Пауза",
    "arcade.gameOverTitle": "Игра окончена",
    "arcade.readyTitle": "Готово",
    "games.eyebrow": "Играть и любимые",
    "games.sectionTitle": "Игры",
    "games.sectionIntro": "Сыграйте в три оригинальные браузерные мини-игры, затем посмотрите игры, которые мне нравятся.",
    "games.favoritesEyebrow": "Любимые",
    "games.title": "Игры, в которые играю",
    "games.intro": "Несколько игр, которые мне нравятся, из разных жанров.",
    "games.searchLabel": "Поиск любимых игр",
    "games.searchPlaceholder": "Найти игру",
    "games.empty": "По этому запросу любимые игры не найдены.",
    "games.count": "Любимых: {count}",
    "games.countOne": "Любимая: 1",
    "games.hint": "Выберите карточку, чтобы открыть детали.",
    "games.open": "Открыть",
    "games.dialogEyebrow": "Любимая игра",
    "games.dialogNote": "Одна из игр в моём списке любимых.",
    "games.prev": "Назад",
    "games.next": "Далее",
    "games.random": "Удиви меня",
    "filters.all": "Все любимые",
    "filters.actionRpg": "Экшен-RPG",
    "filters.shooter": "Шутер",
    "filters.sandbox": "Песочница",
    "genres.actionRpg": "Экшен-RPG",
    "genres.shooter": "Тактический шутер",
    "genres.sandbox": "Песочница",
    "github.eyebrow": "Контроль версий",
    "github.title": "На GitHub",
    "github.intro": "Публичный код и эксперименты живут на GitHub.",
    "github.copy": "Копировать ссылку",
    "github.copied": "Скопировано",
    "github.copyError": "Не удалось скопировать",
    "github.note": "Просмотрите публичные репозитории ниже или откройте профиль.",
    "github.load": "Загрузить публичные репозитории",
    "github.loading": "Загрузка публичных репозиториев…",
    "github.open": "Открыть профиль",
    "github.error": "Не удалось загрузить репозитории. Откройте профиль.",
    "github.empty": "Сейчас нет доступных публичных репозиториев.",
    "github.loaded": "Показано публичных репозиториев: {count}.",
    "github.loadedOne": "Показан 1 публичный репозиторий.",
    "github.noDescription": "Описание не указано.",
    "music.eyebrow": "Сейчас слушаю",
    "music.title": "Любимая музыка",
    "footer.note": "Мой небольшой уголок в интернете.",
    "footer.top": "Наверх ↑",
    "footer.localTime": "Местное время",
    "data.error": "Не удалось загрузить файл с данными. Показан встроенный список игр.",
  },
  kz: {
    "document.title": "Хан Максим — ойын және музыка зертханасы",
    "meta.description": "Хан Максимнің жеке зертханасы: бастауыш гейм-әзірлеуші, IT студенті және музыкалық аспаптар әуесқойы.",
    "a11y.skip": "Негізгі мазмұнға өту",
    "a11y.navigation": "Негізгі навигация",
    "a11y.language": "Тіл",
    "a11y.accent": "Акцент түсі",
    "a11y.effects": "Визуалды әсерлерді ауыстыру",
    "a11y.accentLime": "Лайм акценті",
    "a11y.accentViolet": "Күлгін акцент",
    "a11y.accentCyan": "Көгілдір акцент",
    "a11y.console": "Жеке консоль",
    "a11y.gameFilters": "Сүйікті ойындар сүзгілері",
    "a11y.guitarSim": "Гитара симуляторы",
    "a11y.guitarStrings": "Алты гитара ішегі",
    "a11y.guitarChords": "Жиырма төрт аккорд",
    "a11y.guitarPowerChords": "Жиырма төрт пауэр-аккорд",
    "a11y.guitarPreset": "Гитара пресеті",
    "a11y.instrumentTabs": "Аспапты таңдау",
    "a11y.pianoSim": "Фортепиано симуляторы",
    "a11y.pianoOctave": "Фортепиано октавасы",
    "a11y.pianoDown": "Төмен октава",
    "a11y.pianoUp": "Жоғары октава",
    "a11y.pianoKeysUpper": "Фортепианоның жоғарғы пернелері",
    "a11y.pianoKeysLower": "Фортепианоның төменгі пернелері",
    "a11y.drumsSim": "Барабан жиынтығының симуляторы",
    "a11y.drumPads": "Барабан пэдтері",
    "a11y.drumPreset": "Жиынтық пресеті",
    "a11y.arcadePicker": "Ойынды таңдау",
    "a11y.arcadeTouch": "Сенсорлық басқару",
    "a11y.up": "Жоғары",
    "a11y.left": "Солға",
    "a11y.down": "Төмен",
    "a11y.right": "Оңға",
    "a11y.closeDialog": "Ойын сипаттамасын жабу",
    "nav.about": "Өзім туралы",
    "nav.instruments": "Аспаптар",
    "nav.games": "Ойындар",
    "nav.github": "GitHub",
    "nav.music": "Музыка",
    "status.online": "Желіде",
    "about.eyebrow": "Бірінші ойыншы / профиль",
    "about.role": "Бастауыш гейм-әзірлеуші · IT студенті",
    "about.bio": "Шағын браузерлік ойындар мен интерактивті эксперименттер жасауды үйреніп келемін — жоба сайын.",
    "hero.explore": "Аркадаға өту",
    "hero.github": "GitHub",
    "hero.focus": "Бағыт",
    "hero.focusValue": "IT және гейм-әзірлеу",
    "hero.year": "Курс",
    "hero.instruments": "Аспаптар",
    "hero.games": "Ойындар",
    "hero.localTime": "Жергілікті уақыт",
    "hero.mode": "Режим",
    "hero.modeValue": "Гейм-дев",
    "instruments.eyebrow": "Ойнауға болады",
    "instruments.title": "Музыкалық аспап симуляторлары",
    "instruments.intro": "Гитара, фортепиано және барабан — браузерде жиналған сэмплдер. Аспапты таңдап, пернетақтамен немесе түрту арқылы ойнаңыз.",
    "instruments.guitar": "Гитара",
    "instruments.guitarTag": "Алты ішек",
    "instruments.piano": "Фортепиано",
    "instruments.pianoTag": "Екі қатар",
    "instruments.drums": "Барабандар",
    "instruments.drumsTag": "Он екі пэд",
    "guitar.ready": "Ойнауға дайын",
    "guitar.presetAcoustic": "Акустика",
    "guitar.presetElectric": "Электрогитара",
    "guitar.mutedString": "Бұл аккордта ойналмайды",
    "guitar.strumAll": "Барлық ішек",
    "guitar.stringsLabel": "Ішектер",
    "guitar.stringsHint": "Ішекті басыңыз немесе тінтуірдің сол жақ батырмасын ұстап, ішектердің бойымен жылжытыңыз.",
    "guitar.chordsLabel": "Аккордтар",
    "guitar.chordsHint": "Аккордты өзгерту үшін аккордты немесе оның пернесін басыңыз.",
    "guitar.keysHintAcoustic": "Ішектер (6→1): / . l p [ ] · Аккордтар: q w e r t y u i a s d f g h j k z x c v b n m , · ;: барлық ішек",
    "guitar.keysHintElectric": "Ішектер (6→1): / . l p [ ] · Аккордтар: q w e r t y u i a s d f g h j k z x c v b n m , · ;: барлық ішек",
    "guitar.playString": "Ішекті ойнау",
    "guitar.selectChord": "Аккордты таңдау",
    "guitar.audioError": "Дыбысты іске қосу мүмкін болмады",
    "piano.ready": "Ойнауға дайын",
    "piano.hint": "Пернелерді басыңыз немесе пернетақтаны қолданыңыз. Нотаны ұстап тұру үшін пернені басып тұрыңыз.",
    "piano.fallback": "Фортепиано пернетақтасы JavaScript қосылғанда осында пайда болады.",
    "piano.keysHint": "Пернетақта: жоғарғы Q W E R T Y U I O P · 2 3 5 6 7 9 0 · төмен Z X C V B N M , . / · S D G H J L ;",
    "piano.swipeHint": "Барлық диапазонды көру үшін кез келген перне қатарын шетке қарай сырғытыңыз.",
    "piano.playNote": "Нотаны ойнау",
    "piano.audioError": "Дыбысты іске қосу мүмкін болмады",
    "drums.ready": "Ойнауға дайын",
    "drums.presetStudio": "Студия",
    "drums.presetPunch": "Панч",
    "drums.presetLofi": "Лоу-фай",
    "drums.kitLabel": "Он екі пэдтен тұратын жиынтық",
    "drums.hint": "Пэдтерді немесе олардың пернелерін басыңыз. Әр соққы барабан сэмплін ойнатады.",
    "drums.keysHint": "Пернетақта: Z C X O J K A S D P [ I",
    "drums.kick": "Бас барабан",
    "drums.kick2": "Бас барабан 2",
    "drums.snare": "Кіші барабан",
    "drums.closedHat": "Жабық хэт",
    "drums.openHat": "Ашық хэт",
    "drums.lowTom": "Төмен том",
    "drums.mediumTom": "Ортаңғы том",
    "drums.highTom": "Жоғары том",
    "drums.crash1": "Краш 1",
    "drums.crash2": "Краш 2",
    "drums.ride": "Райд",
    "drums.sticks": "Таяқшалар",
    "drums.hit": "Соққы",
    "drums.audioError": "Дыбысты іске қосу мүмкін болмады",
    "arcade.dino.title": "Dino Run",
    "arcade.dino.tag": "Шексіз жүгіріс",
    "arcade.dino.help": "Кедергілерден секіріп өтіп, жүгіруді жалғастырыңыз.",
    "arcade.dino.keys": "Space / ↑ / W — секіру",
    "arcade.snake.title": "Жылан",
    "arcade.snake.tag": "Тордағы классика",
    "arcade.snake.help": "Жыланды тағамға апарыңыз, қабырғалар мен құйрықтан аулақ болыңыз.",
    "arcade.snake.keys": "Бағыт пернелері / WASD — басқару",
    "arcade.racer.title": "Жарыс",
    "arcade.racer.tag": "Жолақтардан қашу",
    "arcade.racer.help": "Жолақтар арасында ауысып, қарсы көліктерден аулақ болыңыз.",
    "arcade.racer.keys": "← / → немесе A / D — басқару",
    "arcade.score": "Ұпай",
    "arcade.best": "Рекорд",
    "arcade.start": "Бастау",
    "arcade.pause": "Кідірту",
    "arcade.resume": "Жалғастыру",
    "arcade.restart": "Қайта",
    "arcade.jump": "Секіру",
    "arcade.playAgain": "Қайта ойнау",
    "arcade.paused": "Кідіртілді.",
    "arcade.ready": "Ойнау үшін «Бастау» түймесін басыңыз.",
    "arcade.running": "Ойын жүріп жатыр.",
    "arcade.gameOver": "Ойын аяқталды. Ұпай: {score}.",
    "arcade.newBest": "Жаңа рекорд: {score}!",
    "arcade.canvas": "{game}: ойын алаңы",
    "arcade.pausedTitle": "Кідіртілді",
    "arcade.gameOverTitle": "Ойын аяқталды",
    "arcade.readyTitle": "Дайын",
    "games.eyebrow": "Ойнау және сүйіктілер",
    "games.sectionTitle": "Ойындар",
    "games.sectionIntro": "Үш түпнұсқа браузерлік мини-ойынды ойнап, содан кейін өзіме ұнайтын ойындарды қараңыз.",
    "games.favoritesEyebrow": "Сүйіктілер",
    "games.title": "Мен ойнайтын ойындар",
    "games.intro": "Әртүрлі әлемдерден маған ұнайтын бірнеше ойын.",
    "games.searchLabel": "Сүйікті ойындардан іздеу",
    "games.searchPlaceholder": "Ойын табу",
    "games.empty": "Бұл сұрау бойынша сүйікті ойындар табылмады.",
    "games.count": "Сүйіктілер: {count}",
    "games.countOne": "Сүйікті: 1",
    "games.hint": "Мәліметтер үшін картаны таңдаңыз.",
    "games.open": "Ашу",
    "games.dialogEyebrow": "Сүйікті ойын",
    "games.dialogNote": "Менің сүйікті ойындарым тізіміндегі бір ойын.",
    "games.prev": "Артқа",
    "games.next": "Келесі",
    "games.random": "Таңқалдыр",
    "filters.all": "Барлық сүйіктілер",
    "filters.actionRpg": "Экшн-RPG",
    "filters.shooter": "Шутер",
    "filters.sandbox": "Құмсалғыш",
    "genres.actionRpg": "Экшн-RPG",
    "genres.shooter": "Тактикалық шутер",
    "genres.sandbox": "Құмсалғыш",
    "github.eyebrow": "Нұсқаны бақылау",
    "github.title": "GitHub-та",
    "github.intro": "Жария код пен эксперименттер GitHub-та.",
    "github.copy": "Сілтемені көшіру",
    "github.copied": "Көшірілді",
    "github.copyError": "Көшіру мүмкін болмады",
    "github.note": "Төмендегі жария репозиторийлерді қараңыз немесе профильді ашыңыз.",
    "github.load": "Жария репозиторийлерді жүктеу",
    "github.loading": "Жария репозиторийлер жүктелуде…",
    "github.open": "Профильді ашу",
    "github.error": "Репозиторийлерді жүктеу мүмкін болмады. Профильді ашыңыз.",
    "github.empty": "Қазір қолжетімді жария репозиторий жоқ.",
    "github.loaded": "Көрсетілген жария репозиторий саны: {count}.",
    "github.loadedOne": "1 жария репозиторий көрсетілді.",
    "github.noDescription": "Сипаттама көрсетілмеген.",
    "music.eyebrow": "Қайталап тыңдаймын",
    "music.title": "Сүйікті музыка",
    "footer.note": "Интернеттегі менің шағын бұрышым.",
    "footer.top": "Жоғарыға ↑",
    "footer.localTime": "Жергілікті уақыт",
    "data.error": "Мазмұн файлын жүктеу мүмкін болмады. Кірістірілген ойын тізімі көрсетілді.",
  },
};

const supportedLanguages = Object.keys(translations);
const accentOptions = ["lime", "violet", "cyan"];
const localeMap = { en: "en-GB", ru: "ru-RU", kz: "kk-KZ" };

const state = {
  language: "en",
  accent: "lime",
  filter: "all",
  search: "",
  games: [],
  music: [],
  profile: null,
  socials: [],
  contentLoaded: false,
  currentGameIndex: -1,
  lastFocusedGame: null,
  githubRepos: [],
  githubLoaded: false,
  githubError: false,
};

let navigationObserver;
let audioContext;
let instrumentCompressor;
let activeChordButton = null;
let guitarPreset = "acoustic";
let guitarBindings = new Map();
let guitarDragActive = false;
const pluckBufferCache = new Map();
let guitarBus = null;
let noiseBufferCache = null;
let activeInstrument = "guitar";
let pianoBaseOctave = 4;
let pianoStatusMidi = null;
let pianoStatusKey = "";
let drumStatusPad = null;
let drumPreset = "studio";
let drumBus = null;
let drumImpulseCache = null;
const saturationCurveCache = new Map();
const guitarSampleNotes = [40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84];
const pianoSampleNotes = [36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88];
const drumSampleMap = {
  kick: { file: "kick", gain: 0.95 },
  "kick-2": { file: "kick-2", gain: 0.88 },
  snare: { files: ["snare", "snare-alt"], gain: 0.72 },
  "closed-hat": { file: "closed-hat", gain: 0.34, pan: 0.16 },
  "open-hat": { file: "open-hat", gain: 0.36, pan: 0.16 },
  "low-tom": { file: "low-tom", gain: 0.68, pan: -0.22 },
  "medium-tom": { file: "medium-tom", gain: 0.66, pan: 0.05 },
  "high-tom": { file: "high-tom", gain: 0.64, pan: 0.24 },
  "crash-1": { file: "crash-1", gain: 0.55, pan: -0.18 },
  "crash-2": { file: "crash-1", gain: 0.55, pan: 0.18, rate: 0.94 },
  ride: { file: "ride", gain: 0.42, pan: 0.26 },
  sticks: { file: "sticks", gain: 0.6, pan: -0.08 },
};
const sampleRootUrl = new URL("../audio/", import.meta.url);
const sampleDataCache = new Map();
const sampleBufferCache = new Map();
const sampleFetchPromises = new Map();
const sampleDecodePromises = new Map();
const sampleFailures = new Set();
let samplePreloadStarted = false;
let arcadeController = null;
const pianoVoices = new Map();
const pianoKeyboardHeld = new Set();
const pianoPointerHeld = new Map();
const pianoWhiteSemitones = [0, 2, 4, 5, 7, 9, 11];
const pianoKeybeds = [
  {
    selector: "#piano-keys-upper",
    keys: [
      ["q", 0], ["2", 1], ["w", 2], ["3", 3], ["e", 4], ["r", 5], ["5", 6],
      ["t", 7], ["6", 8], ["y", 9], ["7", 10], ["u", 11], ["i", 12],
      ["9", 13], ["o", 14], ["0", 15], ["p", 16],
    ],
  },
  {
    selector: "#piano-keys-lower",
    keys: [
      ["z", -12], ["s", -11], ["x", -10], ["d", -9], ["c", -8], ["v", -7],
      ["g", -6], ["b", -5], ["h", -4], ["n", -3], ["j", -2], ["m", -1],
      [",", 0], ["l", 1], [".", 2], [";", 3], ["/", 4],
    ],
  },
];
const pianoKeyBindings = new Map(pianoKeybeds.flatMap((bed) => bed.keys));
const pianoLowestSemitone = Math.min(...pianoKeyBindings.values());
const pianoHighestSemitone = Math.max(...pianoKeyBindings.values());
const guitarTuningMidi = [40, 45, 50, 55, 59, 64];
const guitarNoteNames = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

function text(key) {
  return translations[state.language]?.[key] ?? translations.en[key] ?? key;
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

function effectsEnabled() {
  return document.documentElement.dataset.fx !== "off" && !prefersReducedMotion();
}

function applyFx(enabled, persist = true) {
  const on = Boolean(enabled);
  if (on) delete document.documentElement.dataset.fx;
  else document.documentElement.dataset.fx = "off";
  document.querySelectorAll("[data-fx-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(on));
  });
  if (persist) {
    try {
      localStorage.setItem("personal-site-fx", on ? "on" : "off");
    } catch {
      // The choice still applies for the current visit.
    }
  }
}

function initializeFx() {
  let savedFx = "on";
  try {
    savedFx = localStorage.getItem("personal-site-fx") ?? "on";
  } catch {
    savedFx = "on";
  }
  applyFx(savedFx !== "off", false);
}

function translateStaticContent() {
  document.documentElement.lang = state.language === "kz" ? "kk" : state.language;
  document.title = text("document.title");
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = text("meta.description");

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = text(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = text(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", text(element.dataset.i18nAriaLabel));
  });
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.language === state.language));
  });
  translateGuitarLabels();
  translateInstrumentLabels();
}

function translateGuitarLabels() {
  updateStringRows();
  updateGuitarKeysHint();
  document.querySelectorAll(".chord-button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === activeChordButton));
    if (button.dataset.chord && button.dataset.key) {
      button.setAttribute("aria-label", `${text("guitar.selectChord")} ${button.dataset.chord} · ${button.dataset.key}`);
    }
  });
  if (activeChordButton) {
    setGuitarStatus(`${activeChordButton.dataset.chord} · ${activeChordButton.dataset.key}`);
  }
}

function setLanguage(language) {
  state.language = supportedLanguages.includes(language) ? language : "en";
  try {
    localStorage.setItem("personal-site-language", state.language);
  } catch {
    // Continue with the selected language when storage is disabled.
  }
  translateStaticContent();
  renderProfile();
  renderGames();
  renderMusic();
  renderGithubRepos();
  updateLocalTime();
  arcadeController?.refresh();
}

function initializeLanguage() {
  let savedLanguage = "en";
  try {
    savedLanguage = localStorage.getItem("personal-site-language") ?? "en";
  } catch {
    savedLanguage = "en";
  }
  setLanguage(savedLanguage);
}

function applyAccent(accent, persist = true) {
  const next = accentOptions.includes(accent) ? accent : "lime";
  state.accent = next;
  document.documentElement.dataset.accent = next;
  document.querySelectorAll(".accent-switcher button[data-accent]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.accent === next));
  });
  if (persist) {
    try {
      localStorage.setItem("personal-site-accent", next);
    } catch {
      // The accent still applies for the current visit.
    }
  }
}

function initializeAccent() {
  let savedAccent = "lime";
  try {
    savedAccent = localStorage.getItem("personal-site-accent") ?? "lime";
  } catch {
    savedAccent = "lime";
  }
  applyAccent(savedAccent, false);
}

function renderProfile() {
  const profile = state.profile;
  if (!profile) return;
  const role = document.querySelector("#profile-role");
  const bio = document.querySelector("#profile-bio");
  if (role) role.textContent = profile.role[state.language] ?? profile.role.en;
  if (bio) bio.textContent = profile.bio[state.language] ?? profile.bio.en;
}

function setArtTitle(element, value) {
  element.replaceChildren();
  String(value).split(/\s+/).filter(Boolean).forEach((word, index) => {
    if (index > 0) element.append(document.createElement("br"));
    element.append(document.createTextNode(word));
  });
}

function renderGames() {
  const grid = document.querySelector("#games-grid");
  const count = document.querySelector("#games-count");
  const empty = document.querySelector("#games-empty");
  if (!grid || !count || !empty || !state.contentLoaded) return;

  const query = state.search.trim().toLocaleLowerCase(state.language);
  const filteredGames = state.games.filter((game) => {
    const inGenre = state.filter === "all" || game.genre === state.filter;
    const haystack = `${game.title} ${text(game.genreLabel)}`.toLocaleLowerCase(state.language);
    return inGenre && haystack.includes(query);
  });

  grid.replaceChildren();
  count.textContent = filteredGames.length === 1
    ? text("games.countOne")
    : text("games.count").replace("{count}", String(filteredGames.length));
  empty.hidden = filteredGames.length > 0;

  filteredGames.forEach((game, index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "game-card";
    card.dataset.gameId = game.id;
    card.dataset.genre = game.genre;
    card.setAttribute("aria-label", `${game.title} — ${text(game.genreLabel)}`);

    const art = document.createElement("span");
    art.className = `game-art art-${game.id}`;
    art.setAttribute("aria-hidden", "true");
    const artTitle = document.createElement("span");
    artTitle.className = "art-title";
    setArtTitle(artTitle, game.artTitle);
    const artTexture = document.createElement("i");
    art.append(artTitle, artTexture);

    const info = document.createElement("span");
    info.className = "game-card-info";
    const metadata = document.createElement("span");
    metadata.className = "game-meta";
    const number = document.createElement("span");
    number.className = "game-number";
    number.textContent = String(index + 1).padStart(2, "0");
    const genre = document.createElement("span");
    genre.className = "game-genre";
    genre.textContent = text(game.genreLabel);
    metadata.append(number, genre);
    const title = document.createElement("span");
    title.className = "game-title";
    title.textContent = game.title;
    const open = document.createElement("span");
    open.className = "game-open";
    open.setAttribute("aria-hidden", "true");
    open.textContent = `${text("games.open")} ↗`;
    info.append(metadata, title, open);
    card.append(art, info);
    grid.append(card);
  });
}

function renderMusic() {
  const section = document.querySelector("#music");
  const grid = document.querySelector("#music-grid");
  if (!section || !grid || !state.contentLoaded) return;
  section.hidden = state.music.length === 0;
  document.querySelectorAll("[data-music-nav]").forEach((link) => {
    link.hidden = state.music.length === 0;
  });
  grid.replaceChildren();

  state.music.forEach((track) => {
    const card = document.createElement("article");
    card.className = "music-card";
    const title = document.createElement("h3");
    title.textContent = track.title;
    const artist = document.createElement("p");
    artist.textContent = track.artist;
    card.append(title, artist);
    grid.append(card);
  });
  watchNavigation();
}

function updateLocalTime() {
  const formatter = new Intl.DateTimeFormat(localeMap[state.language] ?? "en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const value = formatter.format(new Date());
  const headerTime = document.querySelector("#local-time");
  const footerTime = document.querySelector("#local-time-footer");
  if (headerTime) headerTime.textContent = value;
  if (footerTime) footerTime.textContent = value;
}

function initializeClock() {
  updateLocalTime();
  window.setInterval(updateLocalTime, 1000);
}

function initializeScrollProgress() {
  const fill = document.querySelector("#scroll-progress-fill");
  if (!fill) return;
  let queued = false;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    fill.style.setProperty("--progress", progress.toFixed(4));
    queued = false;
  };

  const queueUpdate = () => {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener("scroll", queueUpdate, { passive: true });
  window.addEventListener("resize", queueUpdate);
  update();
}

function spawnPixelBurst(event) {
  if (!effectsEnabled() || event.button !== 0) return;
  const target = event.target.closest(
    ".btn, .game-card, .arcade-card, .chord-button, .guitar-string, .drum-pad, " +
    ".instrument-tab, .filter-chip, .piano-key, .arcade-touch-button, .repo-card, " +
    ".copy-button, .brand-mark, .fx-toggle, .octave-button, .preset-button, .strum-all",
  );
  if (!target) return;

  const rect = target.getBoundingClientRect();
  const x = Number.isFinite(event.clientX) ? event.clientX : rect.left + rect.width / 2;
  const y = Number.isFinite(event.clientY) ? event.clientY : rect.top + rect.height / 2;
  const burst = document.createElement("span");
  burst.className = "pixel-burst";
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;
  burst.setAttribute("aria-hidden", "true");

  const colors = ["var(--accent)", "var(--accent-2)", "var(--accent-3)"];
  for (let index = 0; index < 12; index += 1) {
    const shard = document.createElement("i");
    const angle = (Math.PI * 2 * index) / 12 + (Math.random() - 0.5) * 0.35;
    const distance = 16 + Math.random() * 30;
    shard.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    shard.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    shard.style.setProperty("--delay", `${index * 14}ms`);
    shard.style.setProperty("--shard-color", colors[index % colors.length]);
    burst.appendChild(shard);
  }

  document.body.appendChild(burst);
  window.setTimeout(() => burst.remove(), 760);
}

function initializePixelBursts() {
  document.addEventListener("pointerdown", spawnPixelBurst);
}

function initializeReveal() {
  const targets = [
    ...document.querySelectorAll(
      ".section-heading, .instrument-lab, .arcade-shell, .favorites-block, .github-panel, .music-grid",
    ),
  ];
  if (!targets.length) return;

  if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
    targets.forEach((element) => element.classList.add("is-revealed"));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.08 });

  targets.forEach((element, index) => {
    element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    if (element.getBoundingClientRect().top < window.innerHeight * 0.94) {
      element.classList.add("is-revealed");
      return;
    }
    element.classList.add("reveal");
    observer.observe(element);
  });

  window.setTimeout(() => {
    document.querySelectorAll(".reveal:not(.is-revealed)").forEach((element) => {
      element.classList.add("is-revealed");
    });
  }, 4000);
}

function initializeConsoleTilt() {
  const consoleElement = document.querySelector(".hero-console");
  if (!consoleElement) return;

  consoleElement.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || prefersReducedMotion()) return;
    const rect = consoleElement.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    consoleElement.style.setProperty("--ry", `${x * 8}deg`);
    consoleElement.style.setProperty("--rx", `${-y * 8}deg`);
  });

  const reset = () => {
    consoleElement.style.removeProperty("--ry");
    consoleElement.style.removeProperty("--rx");
  };
  consoleElement.addEventListener("pointerleave", reset);
  consoleElement.addEventListener("pointercancel", reset);
}

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) {
    try {
      audioContext = new AudioContextClass();
    } catch {
      return null;
    }
  }
  return audioContext;
}

function getInstrumentOutput(context) {
  if (!instrumentCompressor || instrumentCompressor.context !== context) {
    instrumentCompressor = context.createDynamicsCompressor();
    instrumentCompressor.threshold.value = -18;
    instrumentCompressor.knee.value = 18;
    instrumentCompressor.ratio.value = 6;
    instrumentCompressor.attack.value = 0.004;
    instrumentCompressor.release.value = 0.25;
    instrumentCompressor.connect(context.destination);
  }
  return instrumentCompressor;
}

function instrumentSampleUrl(folder, name) {
  return new URL(`${folder}/${name}`, sampleRootUrl).href;
}

function nearestSampleNote(notes, midi) {
  return notes.reduce((best, note) => (Math.abs(note - midi) < Math.abs(best - midi) ? note : best), notes[0]);
}

function fetchSampleData(url) {
  const cached = sampleDataCache.get(url);
  if (cached) return Promise.resolve(cached);
  if (sampleFailures.has(url)) return Promise.resolve(null);
  const pending = sampleFetchPromises.get(url);
  if (pending) return pending;
  const promise = fetch(url, { cache: "force-cache" })
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.arrayBuffer();
    })
    .then((data) => {
      sampleDataCache.set(url, data);
      return data;
    })
    .catch(() => {
      sampleFailures.add(url);
      return null;
    })
    .finally(() => sampleFetchPromises.delete(url));
  sampleFetchPromises.set(url, promise);
  return promise;
}

function normalizeSample(buffer, peak) {
  let maximum = 0;
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let index = 0; index < data.length; index += 1) maximum = Math.max(maximum, Math.abs(data[index]));
  }
  if (maximum < 0.00001) return;
  const scale = peak / maximum;
  if (Math.abs(scale - 1) < 0.02) return;
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let index = 0; index < data.length; index += 1) data[index] *= scale;
  }
}

async function getSampleBuffer(context, url) {
  if (sampleFailures.has(url)) return null;
  const key = `${context.sampleRate}:${url}`;
  const cached = sampleBufferCache.get(key);
  if (cached) return cached;
  const pending = sampleDecodePromises.get(key);
  if (pending) return pending;
  const promise = (async () => {
    const data = sampleDataCache.get(url) ?? (await fetchSampleData(url));
    if (!data) return null;
    let buffer;
    try {
      buffer = await context.decodeAudioData(data.slice(0));
    } catch {
      sampleFailures.add(url);
      return null;
    }
    if (!url.includes("/drums/")) normalizeSample(buffer, 0.85);
    sampleBufferCache.set(key, buffer);
    return buffer;
  })().finally(() => sampleDecodePromises.delete(key));
  sampleDecodePromises.set(key, promise);
  return promise;
}

function preloadSampleData() {
  if (samplePreloadStarted) return;
  samplePreloadStarted = true;
  const urls = [];
  guitarSampleNotes.forEach((note) => {
    urls.push(instrumentSampleUrl("guitar/acoustic", `${note}.mp3`));
    urls.push(instrumentSampleUrl("guitar/electric", `${note}.mp3`));
  });
  pianoSampleNotes.forEach((note) => urls.push(instrumentSampleUrl("piano", `${note}.mp3`)));
  Object.values(drumSampleMap).forEach((config) => {
    (config.files ?? [config.file]).forEach((file) => urls.push(instrumentSampleUrl("drums", `${file}.wav`)));
  });
  urls.forEach((url) => {
    fetchSampleData(url);
  });
}

function scheduleSamplePreload() {
  const start = () => preloadSampleData();
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(start, { timeout: 2000 });
  else window.setTimeout(start, 900);
}

function getPluckBuffer(context, frequency) {
  const cacheKey = `${context.sampleRate}:${frequency.toFixed(3)}`;
  const cached = pluckBufferCache.get(cacheKey);
  if (cached) return cached;

  const duration = Math.min(3.6, Math.max(2.2, (440 / frequency) * 1.35));
  const length = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  const period = Math.max(2, Math.round(context.sampleRate / frequency));
  const delayLine = new Float32Array(period);
  const damping = 0.9986 - Math.min(0.005, frequency / 110000);

  let pick = 0;
  for (let index = 0; index < period; index += 1) {
    const noise = Math.random() * 2 - 1;
    pick = pick * 0.24 + noise * 0.76;
    delayLine[index] = pick;
  }

  const clickLength = Math.min(period, Math.max(6, Math.round(context.sampleRate * 0.0012)));
  for (let index = 0; index < clickLength; index += 1) {
    delayLine[index] += (Math.random() * 2 - 1) * 0.55 * (1 - index / clickLength);
  }

  let reader = 0;
  let peak = 0;
  for (let index = 0; index < length; index += 1) {
    const next = (reader + 1) % period;
    const sample = delayLine[reader];
    data[index] = sample;
    peak = Math.max(peak, Math.abs(sample));
    delayLine[reader] = (sample * 0.62 + delayLine[next] * 0.38) * damping;
    reader = next;
  }

  const scale = peak > 0.0001 ? 0.82 / peak : 1;
  for (let index = 0; index < length; index += 1) data[index] *= scale;

  const fadeLength = Math.min(length, Math.round(context.sampleRate * 0.05));
  for (let index = 0; index < fadeLength; index += 1) {
    data[length - 1 - index] *= index / fadeLength;
  }

  pluckBufferCache.set(cacheKey, buffer);
  return buffer;
}

function getGuitarBus(context) {
  if (guitarBus && guitarBus.context === context) return guitarBus;
  const input = context.createGain();
  const highpass = context.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.value = 55;
  highpass.Q.value = 0.6;
  const compressor = context.createDynamicsCompressor();
  compressor.threshold.value = -20;
  compressor.knee.value = 22;
  compressor.ratio.value = 4;
  compressor.attack.value = 0.004;
  compressor.release.value = 0.22;
  const master = context.createGain();
  master.gain.value = 0.9;
  input.connect(highpass).connect(compressor).connect(master).connect(getInstrumentOutput(context));
  guitarBus = { context, input, highpass, compressor, master };
  return guitarBus;
}

function playAcousticNote(context, bus, frequency, start, volume) {
  const source = context.createBufferSource();
  source.buffer = getPluckBuffer(context, frequency);
  const duration = Math.min(source.buffer.duration, 1.35);
  const body = context.createBiquadFilter();
  body.type = "peaking";
  body.frequency.value = 116;
  body.Q.value = 1.05;
  body.gain.value = 1.6;
  const warmth = context.createBiquadFilter();
  warmth.type = "peaking";
  warmth.frequency.value = 235;
  warmth.Q.value = 1.3;
  warmth.gain.value = 1;
  const presence = context.createBiquadFilter();
  presence.type = "peaking";
  presence.frequency.value = 2900;
  presence.Q.value = 1.1;
  presence.gain.value = 2;
  const air = context.createBiquadFilter();
  air.type = "lowpass";
  air.frequency.value = 11000;
  air.Q.value = 0.5;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(volume * 0.5, start + duration * 0.42);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(body).connect(warmth).connect(presence).connect(air).connect(gain).connect(bus.input);
  source.start(start);
  source.stop(start + duration + 0.02);
}

function playElectricNote(context, bus, frequency, start, volume) {
  const duration = 1;
  const highpass = context.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.value = 95;
  highpass.Q.value = 0.7;
  const preGain = context.createGain();
  preGain.gain.value = 0.55;
  const shaper = context.createWaveShaper();
  shaper.curve = getSaturationCurve(context, 1.7);
  shaper.oversample = "4x";
  const presence = context.createBiquadFilter();
  presence.type = "peaking";
  presence.frequency.value = 1800;
  presence.Q.value = 0.8;
  presence.gain.value = 1.8;
  const cab = context.createBiquadFilter();
  cab.type = "lowpass";
  cab.frequency.value = 5200;
  cab.Q.value = 0.7;
  const trim = context.createGain();
  trim.gain.value = 0.6;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.005);
  gain.gain.exponentialRampToValueAtTime(volume * 0.45, start + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  [-6, 6].forEach((detune) => {
    const oscillator = context.createOscillator();
    oscillator.type = "sawtooth";
    oscillator.frequency.value = frequency;
    oscillator.detune.value = detune;
    const level = context.createGain();
    level.gain.value = 0.5;
    oscillator.connect(level).connect(highpass);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.05);
  });
  highpass.connect(preGain).connect(shaper).connect(presence).connect(cab).connect(trim).connect(gain).connect(bus.input);
}

function playGuitarSample(context, bus, buffer, rate, start, volume, preset) {
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;

  const sustainLimit = preset === "electric" ? 0.85 : 1.35;
  const audible = Math.min(buffer.duration / rate, sustainLimit);
  const end = start + audible;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(volume * (preset === "electric" ? 0.3 : 0.55), start + audible * 0.42);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  if (preset === "electric") {
    const highpass = context.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = 100;
    highpass.Q.value = 0.7;
    const preGain = context.createGain();
    preGain.gain.value = 0.55;
    const shaper = context.createWaveShaper();
    shaper.curve = getSaturationCurve(context, 1.7);
    shaper.oversample = "4x";
    const presence = context.createBiquadFilter();
    presence.type = "peaking";
    presence.frequency.value = 1800;
    presence.Q.value = 0.8;
    presence.gain.value = 1.6;
    const cab = context.createBiquadFilter();
    cab.type = "lowpass";
    cab.frequency.value = 5400;
    cab.Q.value = 0.7;
    const trim = context.createGain();
    trim.gain.value = 0.6;
    source.connect(highpass).connect(preGain).connect(shaper).connect(presence).connect(cab).connect(trim).connect(gain);
  } else {
    const body = context.createBiquadFilter();
    body.type = "peaking";
    body.frequency.value = 110;
    body.Q.value = 1.05;
    body.gain.value = 1.2;
    const warmth = context.createBiquadFilter();
    warmth.type = "peaking";
    warmth.frequency.value = 220;
    warmth.Q.value = 1.3;
    warmth.gain.value = 0.6;
    const presence = context.createBiquadFilter();
    presence.type = "peaking";
    presence.frequency.value = 3200;
    presence.Q.value = 1.1;
    presence.gain.value = 1.4;
    const air = context.createBiquadFilter();
    air.type = "lowpass";
    air.frequency.value = 11500;
    air.Q.value = 0.5;
    source.connect(body).connect(warmth).connect(presence).connect(air).connect(gain);
  }

  gain.connect(bus.input);
  source.start(start);
  source.stop(end + 0.02);
}

async function playPluck(frequency, delay = 0, volume = 0.42, startTime = null) {
  const context = getAudioContext();
  if (!context || !Number.isFinite(frequency)) {
    setGuitarStatus(text("guitar.audioError"));
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      setGuitarStatus(text("guitar.audioError"));
      return;
    }
  }
  if (context.state !== "running") {
    setGuitarStatus(text("guitar.audioError"));
    return;
  }

  const midi = Math.round(69 + 12 * Math.log2(frequency / 440));
  const folder = guitarPreset === "electric" ? "guitar/electric" : "guitar/acoustic";
  const sampleNote = nearestSampleNote(guitarSampleNotes, midi);
  const buffer = await getSampleBuffer(context, instrumentSampleUrl(folder, `${sampleNote}.mp3`));

  const start = Number.isFinite(startTime)
    ? Math.max(startTime, context.currentTime + 0.004)
    : context.currentTime + Math.max(0, delay);
  const bus = getGuitarBus(context);
  if (buffer) {
    playGuitarSample(context, bus, buffer, 2 ** ((midi - sampleNote) / 12), start, volume, guitarPreset);
  } else if (guitarPreset === "electric") {
    playElectricNote(context, bus, frequency, start, volume);
  } else {
    playAcousticNote(context, bus, frequency, start, volume);
  }
}

function flashString(button, delay = 0) {
  if (!button) return;
  const pulse = () => {
    button.classList.remove("is-plucked");
    void button.offsetWidth;
    button.classList.add("is-plucked");
    window.setTimeout(() => button.classList.remove("is-plucked"), 380);
  };
  if (delay > 0) window.setTimeout(pulse, delay);
  else pulse();
}

function setGuitarStatus(value) {
  const status = document.querySelector("#guitar-status");
  if (status) status.textContent = value;
}


function setPianoStatus(midi = pianoStatusMidi, keyLabel = pianoStatusKey) {
  const status = document.querySelector("#piano-status");
  if (!status) return;
  if (midi === null || midi === undefined) {
    status.textContent = text("piano.ready");
    return;
  }
  const key = keyLabel?.toUpperCase() ?? "";
  status.textContent = `${midiToNoteName(midi)}${key ? ` · ${key}` : ""}`;
}

function setDrumsStatus(pad = drumStatusPad) {
  const status = document.querySelector("#drums-status");
  if (!status) return;
  if (!pad) {
    status.textContent = text("drums.ready");
    return;
  }
  const label = pad.querySelector("strong")?.textContent ?? "";
  status.textContent = `${text("drums.hit")} ${label} · ${pad.dataset.key}`;
}

function getPianoMidi(semitone) {
  return (pianoBaseOctave + 1) * 12 + semitone;
}

function updatePianoRange() {
  const range = document.querySelector("#piano-range");
  const down = document.querySelector('[data-piano-octave="-1"]');
  const up = document.querySelector('[data-piano-octave="1"]');
  if (range) {
    const low = midiToNoteName(getPianoMidi(pianoLowestSemitone));
    const high = midiToNoteName(getPianoMidi(pianoHighestSemitone));
    range.textContent = `${low} – ${high}`;
  }
  if (down) down.disabled = pianoBaseOctave <= 3;
  if (up) up.disabled = pianoBaseOctave >= 5;
}

function isWhitePianoSemitone(semitone) {
  return pianoWhiteSemitones.includes(((semitone % 12) + 12) % 12);
}

function createPianoKey(midi, keyLabel, className) {
  const key = document.createElement("button");
  key.type = "button";
  key.className = `piano-key ${className}`;
  key.dataset.midi = String(midi);
  key.dataset.key = keyLabel;
  key.setAttribute("aria-label", `${text("piano.playNote")} ${midiToNoteName(midi)} · ${keyLabel.toUpperCase()}`);
  const note = document.createElement("span");
  note.className = "piano-key-note";
  note.textContent = midiToNoteName(midi);
  key.append(note);
  const keycap = document.createElement("kbd");
  keycap.textContent = keyLabel.toUpperCase();
  key.append(keycap);
  return key;
}

function renderPianoKeybed(keybed) {
  const container = document.querySelector(keybed.selector);
  if (!container) return;
  container.replaceChildren();
  const whites = keybed.keys.filter(([, semitone]) => isWhitePianoSemitone(semitone));
  const blacks = keybed.keys.filter(([, semitone]) => !isWhitePianoSemitone(semitone));
  const whiteIndexBySemitone = new Map(whites.map(([, semitone], index) => [semitone, index]));
  const fragment = document.createDocumentFragment();

  whites.forEach(([keyLabel, semitone]) => {
    fragment.append(createPianoKey(getPianoMidi(semitone), keyLabel, "piano-white"));
  });

  blacks.forEach(([keyLabel, semitone]) => {
    const whiteIndex = whiteIndexBySemitone.get(semitone - 1);
    if (whiteIndex === undefined) return;
    const key = createPianoKey(getPianoMidi(semitone), keyLabel, "piano-black");
    key.style.left = `${((whiteIndex + 1) / whites.length) * 100}%`;
    fragment.append(key);
  });

  container.append(fragment);
}

function renderPianoKeys() {
  pianoKeybeds.forEach(renderPianoKeybed);
  const fallback = document.querySelector("[data-instrument-fallback]");
  if (fallback) fallback.hidden = true;
  updatePianoRange();
  setPianoStatus();
}

function isPianoMidiHeld(midi) {
  for (const key of pianoKeyboardHeld) {
    const semitone = pianoKeyBindings.get(key);
    if (semitone !== undefined && getPianoMidi(semitone) === midi) return true;
  }
  for (const value of pianoPointerHeld.values()) {
    if (value.midi === midi) return true;
  }
  return false;
}

function setPianoKeyPressed(keyLabel, pressed) {
  if (!keyLabel) return;
  document.querySelectorAll(".piano-key").forEach((key) => {
    if (key.dataset.key === keyLabel) key.classList.toggle("is-pressed", pressed);
  });
}

async function startPianoVoice(context, midi) {
  const sampleNote = nearestSampleNote(pianoSampleNotes, midi);
  const buffer = await getSampleBuffer(context, instrumentSampleUrl("piano", `${sampleNote}.mp3`));
  if (!buffer) return startPianoSynthVoice(context, midi);
  return startPianoSampleVoice(context, buffer, 2 ** ((midi - sampleNote) / 12));
}

function startPianoSampleVoice(context, buffer, rate) {
  const now = context.currentTime + 0.004;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const tone = context.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.value = 15000;
  tone.Q.value = 0.4;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.3, now + 0.005);
  source.connect(tone).connect(gain).connect(getInstrumentOutput(context));
  const audible = buffer.duration / rate;
  source.start(now);
  source.stop(now + audible + 0.02);
  let released = false;

  return {
    release(delay = 0) {
      if (released) return;
      released = true;
      const releaseAt = context.currentTime + Math.max(0, delay);
      if (typeof gain.gain.cancelAndHoldAtTime === "function") gain.gain.cancelAndHoldAtTime(releaseAt);
      else gain.gain.cancelScheduledValues(releaseAt);
      gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), releaseAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt + 0.18);
      try {
        source.stop(releaseAt + 0.2);
      } catch {
        // The sample may already have finished.
      }
      window.setTimeout(() => {
        tone.disconnect();
        gain.disconnect();
      }, 420);
    },
  };
}

function startPianoSynthVoice(context, midi) {
  const now = context.currentTime;
  const frequency = midiToFrequency(midi);
  const filter = context.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = Math.min(6500, Math.max(1200, frequency * 6));
  filter.Q.value = 0.45;

  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.24, now + 0.007);
  gain.gain.exponentialRampToValueAtTime(0.075, now + 0.24);

  const partials = [
    { ratio: 1, type: "triangle", level: 0.6, detune: 0 },
    { ratio: 2, type: "sine", level: 0.2, detune: 4 },
    { ratio: 3, type: "sine", level: 0.08, detune: -5 },
  ];
  const oscillators = partials.map((partial) => {
    const oscillator = context.createOscillator();
    const partialGain = context.createGain();
    oscillator.type = partial.type;
    oscillator.frequency.value = frequency * partial.ratio;
    oscillator.detune.value = partial.detune;
    partialGain.gain.value = partial.level;
    oscillator.connect(partialGain).connect(filter);
    oscillator.start(now);
    return oscillator;
  });

  filter.connect(gain).connect(getInstrumentOutput(context));
  let released = false;

  return {
    release(delay = 0) {
      if (released) return;
      released = true;
      const releaseAt = context.currentTime + Math.max(0, delay);
      if (typeof gain.gain.cancelAndHoldAtTime === "function") gain.gain.cancelAndHoldAtTime(releaseAt);
      else gain.gain.cancelScheduledValues(releaseAt);
      gain.gain.setValueAtTime(0.06, releaseAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, releaseAt + 0.22);
      oscillators.forEach((oscillator) => {
        try {
          oscillator.stop(releaseAt + 0.24);
        } catch {
          // The oscillator may already have been stopped.
        }
      });
      window.setTimeout(() => {
        filter.disconnect();
        gain.disconnect();
      }, 500);
    },
  };
}

async function pressPianoMidi(midi, keyLabel, button) {
  pianoStatusMidi = midi;
  pianoStatusKey = keyLabel;
  setPianoStatus(midi, keyLabel);
  setPianoKeyPressed(keyLabel, true);
  const context = getAudioContext();
  if (!context) {
    setPianoStatus(null);
    const status = document.querySelector("#piano-status");
    if (status) status.textContent = text("piano.audioError");
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      const status = document.querySelector("#piano-status");
      if (status) status.textContent = text("piano.audioError");
      return;
    }
  }
  if (context.state !== "running" || activeInstrument !== "piano" || !isPianoMidiHeld(midi)) return;

  pianoVoices.get(midi)?.release(0.01);
  const voice = await startPianoVoice(context, midi);
  if (context.state !== "running" || activeInstrument !== "piano" || !isPianoMidiHeld(midi)) {
    voice.release(0);
    return;
  }
  pianoVoices.get(midi)?.release(0.01);
  pianoVoices.set(midi, voice);
  if (button) button.classList.add("is-pressed");
}

function releasePianoMidi(midi, keyLabel) {
  setPianoKeyPressed(keyLabel, false);
  if (isPianoMidiHeld(midi)) return;
  const voice = pianoVoices.get(midi);
  if (voice) {
    voice.release();
    pianoVoices.delete(midi);
  }
}

function stopAllPianoNotes() {
  pianoKeyboardHeld.clear();
  pianoPointerHeld.clear();
  pianoVoices.forEach((voice) => voice.release());
  pianoVoices.clear();
  document.querySelectorAll(".piano-key.is-pressed").forEach((key) => key.classList.remove("is-pressed"));
  pianoStatusMidi = null;
  pianoStatusKey = "";
  setPianoStatus();
}

function getNoiseBuffer(context) {
  if (noiseBufferCache && noiseBufferCache.sampleRate === context.sampleRate) return noiseBufferCache;
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) {
    data[index] = Math.random() * 2 - 1;
  }
  noiseBufferCache = buffer;
  return buffer;
}

const drumPresets = {
  studio: {
    room: 0.14,
    roomTone: 7200,
    lowpass: 12500,
    highpass: 28,
    drive: 1.5,
    master: 0.9,
    decay: 1,
    pitch: 1,
    compressor: { threshold: -18, knee: 14, ratio: 3.4, attack: 0.004, release: 0.18 },
  },
  punch: {
    room: 0.05,
    roomTone: 5200,
    lowpass: 15000,
    highpass: 42,
    drive: 2.4,
    master: 0.96,
    decay: 0.72,
    pitch: 1.05,
    compressor: { threshold: -24, knee: 8, ratio: 6, attack: 0.002, release: 0.12 },
  },
  lofi: {
    room: 0.34,
    roomTone: 3800,
    lowpass: 5200,
    highpass: 70,
    drive: 2.8,
    master: 0.82,
    decay: 1.14,
    pitch: 0.94,
    compressor: { threshold: -16, knee: 18, ratio: 2.5, attack: 0.01, release: 0.28 },
  },
};

function createDrumImpulse(context) {
  if (drumImpulseCache && drumImpulseCache.sampleRate === context.sampleRate) {
    return drumImpulseCache.buffer;
  }
  const duration = 1.6;
  const length = Math.floor(context.sampleRate * duration);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  const reflections = [
    [0.011, 0.5],
    [0.023, -0.34],
    [0.037, 0.27],
    [0.058, -0.19],
  ];
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    for (let index = 0; index < length; index += 1) {
      const progress = index / length;
      data[index] = (Math.random() * 2 - 1) * Math.pow(1 - progress, 2.6) * 0.55;
    }
    reflections.forEach(([time, gain]) => {
      const position = Math.floor((time + channel * 0.004) * context.sampleRate);
      if (position < length) data[position] += gain;
    });
  }
  drumImpulseCache = { sampleRate: context.sampleRate, buffer };
  return buffer;
}

function getSaturationCurve(context, drive) {
  const cacheKey = `${context.sampleRate}:${drive}`;
  const cached = saturationCurveCache.get(cacheKey);
  if (cached) return cached;
  const samples = 1024;
  const curve = new Float32Array(samples);
  const normalizer = Math.tanh(drive);
  for (let index = 0; index < samples; index += 1) {
    const x = (index * 2) / (samples - 1) - 1;
    curve[index] = Math.tanh(x * drive) / normalizer;
  }
  saturationCurveCache.set(cacheKey, curve);
  return curve;
}

function applyDrumBusPreset() {
  if (!drumBus) return;
  const kit = drumPresets[drumPreset] ?? drumPresets.studio;
  const compressor = drumBus.compressor;
  drumBus.highpass.frequency.value = kit.highpass;
  drumBus.lowpass.frequency.value = kit.lowpass;
  drumBus.sendFilter.frequency.value = kit.roomTone;
  drumBus.wet.gain.value = kit.room;
  drumBus.master.gain.value = kit.master;
  drumBus.shaper.curve = getSaturationCurve(drumBus.context, kit.drive);
  compressor.threshold.value = kit.compressor.threshold;
  compressor.knee.value = kit.compressor.knee;
  compressor.ratio.value = kit.compressor.ratio;
  compressor.attack.value = kit.compressor.attack;
  compressor.release.value = kit.compressor.release;
}

function getDrumBus(context) {
  if (drumBus && drumBus.context === context) return drumBus;
  const input = context.createGain();
  const highpass = context.createBiquadFilter();
  highpass.type = "highpass";
  highpass.Q.value = 0.6;
  const lowpass = context.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.Q.value = 0.6;
  const shaper = context.createWaveShaper();
  shaper.oversample = "2x";
  const compressor = context.createDynamicsCompressor();
  const master = context.createGain();
  const send = context.createGain();
  const sendFilter = context.createBiquadFilter();
  sendFilter.type = "lowpass";
  sendFilter.Q.value = 0.7;
  const convolver = context.createConvolver();
  convolver.buffer = createDrumImpulse(context);
  const wet = context.createGain();
  input.connect(highpass).connect(lowpass).connect(shaper).connect(compressor).connect(master).connect(getInstrumentOutput(context));
  input.connect(send).connect(sendFilter).connect(convolver).connect(wet).connect(master);
  drumBus = { context, input, highpass, lowpass, shaper, compressor, master, sendFilter, wet };
  applyDrumBusPreset();
  return drumBus;
}

function connectDrumOutput(context, node, pan = 0) {
  const { input } = getDrumBus(context);
  if (pan && typeof context.createStereoPanner === "function") {
    const panner = context.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    node.connect(panner).connect(input);
    return;
  }
  node.connect(input);
}

function playNoiseBurst(context, { duration, volume, type, frequency, q = 0.8, delay = 0, pan = 0 }) {
  const start = context.currentTime + delay;
  const source = context.createBufferSource();
  source.buffer = getNoiseBuffer(context);
  const filter = context.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.0025);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(gain);
  connectDrumOutput(context, gain, pan);
  source.start(start);
  source.stop(start + duration + 0.02);
}

function playToneSweep(context, { from, to, duration, volume, type = "sine", delay = 0, attack = 0.005, pan = 0 }) {
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  connectDrumOutput(context, gain, pan);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playMetallic(context, { base, duration, volume, highpass = 6000, delay = 0, pan = 0 }) {
  const start = context.currentTime + delay;
  const filter = context.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = highpass;
  filter.Q.value = 0.7;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  const mix = context.createGain();
  mix.gain.value = 0.12;
  const ratios = [1, 1.3423, 1.2312, 1.6532, 1.9523, 2.1523];
  ratios.forEach((ratio, index) => {
    const oscillator = context.createOscillator();
    oscillator.type = index % 2 === 0 ? "square" : "sawtooth";
    oscillator.frequency.value = base * ratio;
    oscillator.connect(mix);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  });
  mix.connect(filter).connect(gain);
  connectDrumOutput(context, gain, pan);
}

function playDrumSample(context, buffer, drum) {
  const config = drumSampleMap[drum] ?? {};
  const kit = drumPresets[drumPreset] ?? drumPresets.studio;
  const rate = (config.rate ?? 1) * kit.pitch;
  const duration = buffer.duration / rate;
  const audible = Math.max(0.04, duration * Math.min(1, kit.decay));
  const start = context.currentTime + 0.004;
  const velocity = 0.94 + Math.random() * 0.06;
  const level = (config.gain ?? 0.7) * velocity;

  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const gain = context.createGain();
  gain.gain.setValueAtTime(level, start);
  if (kit.decay < 1) {
    gain.gain.setValueAtTime(level, start + Math.max(0.02, audible - 0.03));
    gain.gain.linearRampToValueAtTime(0.0001, start + audible);
  }
  source.connect(gain);
  connectDrumOutput(context, gain, config.pan ?? 0);
  source.start(start);
  source.stop(start + audible + 0.02);
}

async function triggerDrumVoice(context, drum) {
  const config = drumSampleMap[drum];
  if (config) {
    const file = config.files ? config.files[Math.floor(Math.random() * config.files.length)] : config.file;
    const buffer = await getSampleBuffer(context, instrumentSampleUrl("drums", `${file}.wav`));
    if (buffer) {
      playDrumSample(context, buffer, drum);
      return;
    }
  }

  const kit = drumPresets[drumPreset] ?? drumPresets.studio;
  const d = kit.decay;
  const p = kit.pitch;
  const velocity = 0.94 + Math.random() * 0.06;
  const level = (value) => value * velocity;

  switch (drum) {
    case "kick":
      playToneSweep(context, { from: 148 * p, to: 42 * p, duration: 0.36 * d, volume: level(0.8), attack: 0.002 });
      playToneSweep(context, { from: 74 * p, to: 32 * p, duration: 0.28 * d, volume: level(0.25), type: "triangle" });
      playNoiseBurst(context, { duration: 0.016, volume: level(0.16), type: "highpass", frequency: 1900 });
      break;
    case "kick-2":
      playToneSweep(context, { from: 172 * p, to: 50 * p, duration: 0.28 * d, volume: level(0.72), attack: 0.002 });
      playNoiseBurst(context, { duration: 0.012, volume: level(0.2), type: "bandpass", frequency: 2300, q: 1.2 });
      break;
    case "snare":
      playNoiseBurst(context, { duration: 0.22 * d, volume: level(0.32), type: "bandpass", frequency: 1700, q: 0.7 });
      playNoiseBurst(context, { duration: 0.09 * d, volume: level(0.12), type: "highpass", frequency: 6200 });
      playToneSweep(context, { from: 186 * p, to: 148 * p, duration: 0.14 * d, volume: level(0.2), type: "triangle", attack: 0.001 });
      playToneSweep(context, { from: 300 * p, to: 250 * p, duration: 0.1 * d, volume: level(0.1), type: "triangle", attack: 0.001 });
      break;
    case "closed-hat":
      playMetallic(context, { base: 340 * p, duration: 0.055 * d, volume: level(0.18), highpass: 7600, pan: 0.16 });
      playNoiseBurst(context, { duration: 0.045 * d, volume: level(0.07), type: "highpass", frequency: 8200, pan: 0.16 });
      break;
    case "open-hat":
      playMetallic(context, { base: 330 * p, duration: 0.36 * d, volume: level(0.14), highpass: 6800, pan: 0.16 });
      playNoiseBurst(context, { duration: 0.28 * d, volume: level(0.05), type: "highpass", frequency: 7600, pan: 0.16 });
      break;
    case "low-tom":
      playToneSweep(context, { from: 126 * p, to: 62 * p, duration: 0.36 * d, volume: level(0.52), pan: -0.22 });
      playToneSweep(context, { from: 252 * p, to: 124 * p, duration: 0.22 * d, volume: level(0.1), type: "triangle", pan: -0.22 });
      playNoiseBurst(context, { duration: 0.04, volume: level(0.06), type: "lowpass", frequency: 600, pan: -0.22 });
      break;
    case "medium-tom":
      playToneSweep(context, { from: 172 * p, to: 86 * p, duration: 0.3 * d, volume: level(0.48), pan: 0.05 });
      playToneSweep(context, { from: 344 * p, to: 172 * p, duration: 0.18 * d, volume: level(0.09), type: "triangle", pan: 0.05 });
      playNoiseBurst(context, { duration: 0.035, volume: level(0.055), type: "lowpass", frequency: 700, pan: 0.05 });
      break;
    case "high-tom":
      playToneSweep(context, { from: 224 * p, to: 114 * p, duration: 0.26 * d, volume: level(0.44), pan: 0.24 });
      playToneSweep(context, { from: 448 * p, to: 228 * p, duration: 0.16 * d, volume: level(0.08), type: "triangle", pan: 0.24 });
      playNoiseBurst(context, { duration: 0.03, volume: level(0.05), type: "lowpass", frequency: 800, pan: 0.24 });
      break;
    case "crash-1":
      playMetallic(context, { base: 300 * p, duration: 0.95 * d, volume: level(0.15), highpass: 4200, pan: -0.18 });
      playNoiseBurst(context, { duration: 0.7 * d, volume: level(0.1), type: "highpass", frequency: 3800, pan: -0.18 });
      playNoiseBurst(context, { duration: 0.45 * d, volume: level(0.05), type: "bandpass", frequency: 8600, q: 1.2, pan: -0.18 });
      break;
    case "crash-2":
      playMetallic(context, { base: 260 * p, duration: 1.2 * d, volume: level(0.14), highpass: 4600, pan: 0.18 });
      playNoiseBurst(context, { duration: 0.9 * d, volume: level(0.09), type: "highpass", frequency: 4300, pan: 0.18 });
      playNoiseBurst(context, { duration: 0.6 * d, volume: level(0.045), type: "bandpass", frequency: 9400, q: 1.1, pan: 0.18 });
      break;
    case "ride":
      playMetallic(context, { base: 470 * p, duration: 0.75 * d, volume: level(0.12), highpass: 6200, pan: 0.26 });
      playNoiseBurst(context, { duration: 0.55 * d, volume: level(0.05), type: "bandpass", frequency: 7800, q: 1.3, pan: 0.26 });
      playToneSweep(context, { from: 1080 * p, to: 990 * p, duration: 0.36 * d, volume: level(0.035), pan: 0.26 });
      break;
    case "sticks":
      playNoiseBurst(context, { duration: 0.025, volume: level(0.22), type: "bandpass", frequency: 2500, q: 1.6, pan: -0.08 });
      playNoiseBurst(context, { duration: 0.022, volume: level(0.17), type: "bandpass", frequency: 3300, q: 1.8, delay: 0.052, pan: 0.08 });
      playToneSweep(context, { from: 1720 * p, to: 1480 * p, duration: 0.045, volume: level(0.05), type: "triangle", pan: -0.08 });
      break;
    default:
      break;
  }
}

function flashDrumPad(pad) {
  if (!pad) return;
  pad.classList.remove("is-hit");
  void pad.offsetWidth;
  pad.classList.add("is-hit");
  window.setTimeout(() => pad.classList.remove("is-hit"), 240);
}

async function triggerDrum(pad) {
  if (!pad || document.body.classList.contains("arcade-playing")) return;
  drumStatusPad = pad;
  setDrumsStatus(pad);
  flashDrumPad(pad);
  const context = getAudioContext();
  if (!context) {
    const status = document.querySelector("#drums-status");
    if (status) status.textContent = text("drums.audioError");
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      const status = document.querySelector("#drums-status");
      if (status) status.textContent = text("drums.audioError");
      return;
    }
  }
  if (context.state !== "running" || activeInstrument !== "drums") return;
  await triggerDrumVoice(context, pad.dataset.drum);
}

function initializePiano() {
  renderPianoKeys();
  const keybeds = [...document.querySelectorAll(".piano-keybed")];
  if (!keybeds.length) return;

  const releasePointer = (event) => {
    const held = pianoPointerHeld.get(event.pointerId);
    if (!held) return;
    pianoPointerHeld.delete(event.pointerId);
    releasePianoMidi(held.midi, held.key);
  };

  keybeds.forEach((keybed) => {
    keybed.addEventListener("pointerdown", (event) => {
      const key = event.target instanceof Element ? event.target.closest(".piano-key") : null;
      if (!key || activeInstrument !== "piano" || document.body.classList.contains("arcade-playing")) return;
      event.preventDefault();
      const midi = Number(key.dataset.midi);
      if (!Number.isFinite(midi)) return;
      pianoPointerHeld.set(event.pointerId, { midi, key: key.dataset.key });
      key.setPointerCapture?.(event.pointerId);
      pressPianoMidi(midi, key.dataset.key, key);
    });
    keybed.addEventListener("pointerup", releasePointer);
    keybed.addEventListener("pointercancel", releasePointer);
  });

  document.querySelectorAll("[data-piano-octave]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = pianoBaseOctave + Number(button.dataset.pianoOctave);
      if (next < 3 || next > 5 || next === pianoBaseOctave) return;
      stopAllPianoNotes();
      pianoBaseOctave = next;
      renderPianoKeys();
      setPianoStatus();
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (activeInstrument !== "piano" || document.body.classList.contains("arcade-playing") || document.querySelector("#game-dialog")?.open || isTypingTarget(event.target)) return;
    const key = event.key.toLowerCase();
    const semitone = pianoKeyBindings.get(key);
    if (semitone === undefined) return;
    event.preventDefault();
    pianoKeyboardHeld.add(key);
    pressPianoMidi(getPianoMidi(semitone), key);
  });

  document.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    if (!pianoKeyboardHeld.has(key)) return;
    pianoKeyboardHeld.delete(key);
    const semitone = pianoKeyBindings.get(key);
    if (semitone === undefined) return;
    releasePianoMidi(getPianoMidi(semitone), key);
  });

  window.addEventListener("blur", stopAllPianoNotes);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAllPianoNotes();
  });
}

function applyDrumPreset(preset) {
  if (!drumPresets[preset] || preset === drumPreset) return;
  drumPreset = preset;
  document.querySelectorAll("[data-drum-preset]").forEach((button) => {
    const active = button.dataset.drumPreset === preset;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  applyDrumBusPreset();
  drumStatusPad = null;
  setDrumsStatus();
}

function initializeDrums() {
  document.querySelectorAll(".drum-pad").forEach((pad) => {
    pad.addEventListener("click", () => triggerDrum(pad));
  });
  document.querySelectorAll("[data-drum-preset]").forEach((button) => {
    button.addEventListener("click", () => applyDrumPreset(button.dataset.drumPreset));
  });

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (activeInstrument !== "drums" || document.body.classList.contains("arcade-playing") || document.querySelector("#game-dialog")?.open || isTypingTarget(event.target)) return;
    const key = event.key.toLowerCase();
    if (!/^[a-z\[]$/.test(key)) return;
    const pad = [...document.querySelectorAll(".drum-pad")].find((candidate) => candidate.dataset.key === key);
    if (!pad) return;
    event.preventDefault();
    triggerDrum(pad);
  });
}

function translateInstrumentLabels() {
  document.querySelectorAll(".piano-key").forEach((key) => {
    const midi = Number(key.dataset.midi);
    const keycap = key.dataset.key?.toUpperCase() ?? "";
    key.setAttribute("aria-label", `${text("piano.playNote")} ${midiToNoteName(midi)}${keycap ? ` · ${keycap}` : ""}`);
  });
  document.querySelectorAll(".drum-pad").forEach((pad) => {
    const label = pad.querySelector("strong")?.textContent ?? "";
    pad.setAttribute("aria-label", `${label} · ${pad.dataset.key}`);
  });
  updatePianoRange();
  setPianoStatus();
  setDrumsStatus();
}

function selectInstrument(instrument) {
  if (!["guitar", "piano", "drums"].includes(instrument)) return;
  if (activeInstrument === "piano" && instrument !== "piano") stopAllPianoNotes();
  if (instrument !== "guitar") guitarDragActive = false;
  activeInstrument = instrument;
  document.querySelectorAll(".instrument-tab").forEach((tab) => {
    const active = tab.dataset.instrument === instrument;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  document.querySelectorAll(".instrument-panel").forEach((panel) => {
    panel.hidden = panel.id !== `panel-${instrument}`;
  });
  if (instrument === "piano") {
    updatePianoRange();
    setPianoStatus();
  } else if (instrument === "drums") {
    setDrumsStatus();
  }
}

function initializeInstrumentTabs() {
  const tabs = [...document.querySelectorAll(".instrument-tab")];
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectInstrument(tab.dataset.instrument));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;
      else return;
      event.preventDefault();
      tabs[nextIndex].focus();
      selectInstrument(tabs[nextIndex].dataset.instrument);
    });
  });
}

function initializeInstruments() {
  initializeInstrumentTabs();
  initializePiano();
  initializeDrums();
}

function midiToNoteName(midi) {
  return `${guitarNoteNames[midi % 12]}${Math.floor(midi / 12) - 1}`;
}

function midiToFrequency(midi) {
  return 440 * 2 ** ((midi - 69) / 12);
}

function getStringButtons() {
  return [...document.querySelectorAll("#guitar-strings .guitar-string")];
}

function getActiveFrets() {
  if (!activeChordButton) return [0, 0, 0, 0, 0, 0];
  const frets = String(activeChordButton.dataset.frets ?? "").split(",");
  return frets.map((value) => (/^\d+$/.test(value) ? Number(value) : null));
}

function getStringState(index) {
  const fret = getActiveFrets()[index];
  if (fret === null) {
    return { note: "—", frequency: null, muted: true };
  }
  const midi = guitarTuningMidi[index] + fret;
  return {
    note: midiToNoteName(midi),
    frequency: midiToFrequency(midi),
    muted: false,
  };
}

function updateStringRows() {
  getStringButtons().forEach((button) => {
    const index = Number(button.dataset.stringIndex);
    const state = getStringState(index);
    button.dataset.currentNote = state.note;
    button.classList.toggle("is-muted", state.muted);
    button.disabled = state.muted;
    const note = button.querySelector(".guitar-string-note");
    if (note) note.textContent = state.note;
    button.setAttribute(
      "aria-label",
      state.muted
        ? `${text("guitar.mutedString")} · ${button.dataset.key}`
        : `${text("guitar.playString")} ${state.note} · ${button.dataset.key}`,
    );
  });
}

function selectChord(button, announce = true) {
  activeChordButton = button ?? null;
  document.querySelectorAll(".chord-button.is-active").forEach((item) => item.classList.remove("is-active"));
  if (activeChordButton) activeChordButton.classList.add("is-active");
  document.querySelectorAll(".chord-button").forEach((item) => {
    item.setAttribute("aria-pressed", String(item === activeChordButton));
  });
  updateStringRows();
  if (announce && activeChordButton) {
    setGuitarStatus(`${activeChordButton.dataset.chord} · ${activeChordButton.dataset.key}`);
  }
}

function playString(button) {
  const index = Number(button.dataset.stringIndex);
  if (!Number.isInteger(index)) return;
  const state = getStringState(index);
  if (state.muted) return;
  playPluck(state.frequency, 0, 0.42);
  flashString(button);
  setGuitarStatus(`${state.note} · ${button.dataset.key}`);
}

function strumCurrentChord() {
  if (document.body.classList.contains("arcade-playing")) return;
  const strings = getStringButtons().sort((a, b) => Number(a.dataset.stringIndex) - Number(b.dataset.stringIndex));
  let voice = 0;
  strings.forEach((button) => {
    const state = getStringState(Number(button.dataset.stringIndex));
    if (state.muted) return;
    const delay = voice * 0.06;
    playPluck(state.frequency, delay, 0.17);
    flashString(button, delay * 1000);
    voice += 1;
  });
  if (activeChordButton) {
    setGuitarStatus(`${activeChordButton.dataset.chord} · ${activeChordButton.dataset.key}`);
  }
}

async function playAllStrings() {
  if (document.body.classList.contains("arcade-playing")) return;
  const context = getAudioContext();
  if (!context) {
    setGuitarStatus(text("guitar.audioError"));
    return;
  }
  if (context.state === "suspended") {
    try {
      await context.resume();
    } catch {
      setGuitarStatus(text("guitar.audioError"));
      return;
    }
  }
  if (context.state !== "running") {
    setGuitarStatus(text("guitar.audioError"));
    return;
  }
  const startAt = context.currentTime + 0.02;
  getStringButtons().forEach((button) => {
    const state = getStringState(Number(button.dataset.stringIndex));
    if (state.muted) return;
    playPluck(state.frequency, 0, 0.17, startAt);
    flashString(button, 20);
  });
  if (activeChordButton) {
    setGuitarStatus(`${activeChordButton.dataset.chord} · ;`);
  }
}

function isTypingTarget(target) {
  return target instanceof HTMLElement && (
    target.isContentEditable ||
    Boolean(target.closest("input, textarea, select, [contenteditable='true']"))
  );
}

function getPresetChordButtons() {
  return [...document.querySelectorAll(`.guitar-chords[data-chord-bank="${guitarPreset}"] .chord-button`)];
}

function rebuildGuitarBindings() {
  guitarBindings = new Map();
  getStringButtons().forEach((button) => {
    const key = button.dataset.key?.toLowerCase();
    if (key) guitarBindings.set(key, { kind: "string", button });
  });
  getPresetChordButtons().forEach((button) => {
    const key = button.dataset.key?.toLowerCase();
    if (key) guitarBindings.set(key, { kind: "chord", button });
  });
}

function updateGuitarKeysHint() {
  const hint = document.querySelector("#guitar-keys-hint");
  if (!hint) return;
  hint.textContent = text(guitarPreset === "electric" ? "guitar.keysHintElectric" : "guitar.keysHintAcoustic");
}

function applyGuitarPreset(preset) {
  if (!["acoustic", "electric"].includes(preset) || preset === guitarPreset) return;
  guitarPreset = preset;
  document.querySelectorAll("[data-guitar-preset]").forEach((button) => {
    const active = button.dataset.guitarPreset === preset;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  document.querySelectorAll(".guitar-chords").forEach((bank) => {
    bank.hidden = bank.dataset.chordBank !== preset;
  });
  rebuildGuitarBindings();
  updateGuitarKeysHint();
  const chords = getPresetChordButtons();
  const first = chords.find((button) => preset === "acoustic" && button.dataset.chord === "G") ?? chords[0];
  if (first) selectChord(first);
}

function renderChordShapes() {
  document.querySelectorAll(".chord-button").forEach((button) => {
    const shape = button.querySelector(".chord-shape");
    if (!shape) return;
    const frets = String(button.dataset.frets ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    if (!frets.length) return;
    shape.textContent = "";
    frets.forEach((fret) => {
      const cell = document.createElement("span");
      cell.className = "chord-fret";
      if (fret === "x") cell.classList.add("is-muted");
      else if (fret === "0") cell.classList.add("is-open");
      cell.textContent = fret;
      shape.appendChild(cell);
    });
  });
}

function initializeGuitar() {
  const strings = getStringButtons();
  renderChordShapes();

  strings.forEach((button) => {
    button.addEventListener("click", (event) => {
      if (event.detail === 0) playString(button);
    });
    button.addEventListener("pointerenter", (event) => {
      if (!guitarDragActive) return;
      if (event.pointerType === "mouse" && (event.buttons & 1) === 0) {
        guitarDragActive = false;
        return;
      }
      playString(button);
    });
  });
  document.querySelector("#guitar-strings")?.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    guitarDragActive = true;
    const target = event.target.closest(".guitar-string");
    if (target && !target.disabled) playString(target);
  });
  document.querySelectorAll(".chord-button").forEach((button) => {
    button.addEventListener("click", () => selectChord(button));
  });
  document.querySelectorAll("[data-guitar-preset]").forEach((button) => {
    button.addEventListener("click", () => applyGuitarPreset(button.dataset.guitarPreset));
  });

  document.querySelector("[data-strum-all]")?.addEventListener("click", strumCurrentChord);

  window.addEventListener("pointerup", () => {
    guitarDragActive = false;
  });
  window.addEventListener("pointercancel", () => {
    guitarDragActive = false;
  });
  window.addEventListener("blur", () => {
    guitarDragActive = false;
  });

  rebuildGuitarBindings();
  const initialChord = getPresetChordButtons().find((button) => button.dataset.chord === "G") ?? getPresetChordButtons()[0];
  if (initialChord) selectChord(initialChord);

  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
    if (activeInstrument !== "guitar" || document.body.classList.contains("arcade-playing")) return;
    if (document.querySelector("#game-dialog")?.open || isTypingTarget(event.target)) return;
    if (event.key === ";" || event.code === "Semicolon") {
      event.preventDefault();
      playAllStrings();
      return;
    }
    const binding = guitarBindings.get(event.key.toLowerCase());
    if (!binding) return;
    event.preventDefault();
    if (binding.kind === "string") playString(binding.button);
    else selectChord(binding.button);
  });

}

function showGameAt(index, trigger) {
  if (!state.games.length || index < 0) return;
  state.currentGameIndex = ((index % state.games.length) + state.games.length) % state.games.length;
  state.lastFocusedGame = trigger instanceof HTMLElement ? trigger : document.activeElement;
  renderGameDialog();
  const dialog = document.querySelector("#game-dialog");
  if (dialog && !dialog.open) dialog.showModal();
}

function renderGameDialog() {
  const game = state.games[state.currentGameIndex];
  if (!game) return;

  const dialog = document.querySelector("#game-dialog");
  const title = document.querySelector("#dialog-title");
  const genre = document.querySelector("#dialog-genre");
  const art = document.querySelector("#dialog-art");

  if (title) title.textContent = game.title;
  if (genre) genre.textContent = text(game.genreLabel);
  if (art) {
    art.className = `dialog-art art-${game.id}`;
    const artTitle = art.querySelector(".art-title");
    if (artTitle) setArtTitle(artTitle, game.artTitle);
  }
  if (dialog) dialog.dataset.gameId = game.id;

  const prev = document.querySelector("[data-dialog-prev]");
  const next = document.querySelector("[data-dialog-next]");
  if (prev) prev.disabled = state.games.length < 2;
  if (next) next.disabled = state.games.length < 2;
}

function stepGame(offset) {
  if (state.games.length < 2) return;
  state.currentGameIndex = (state.currentGameIndex + offset + state.games.length) % state.games.length;
  renderGameDialog();
}

function initializeGameDialog() {
  const dialog = document.querySelector("#game-dialog");
  if (!dialog) return;

  dialog.querySelector("[data-dialog-close]")?.addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-dialog-prev]")?.addEventListener("click", () => stepGame(-1));
  dialog.querySelector("[data-dialog-next]")?.addEventListener("click", () => stepGame(1));

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepGame(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepGame(1);
    }
  });

  dialog.addEventListener("close", () => {
    if (state.lastFocusedGame && state.lastFocusedGame !== document.body && state.lastFocusedGame.isConnected) {
      state.lastFocusedGame.focus();
    }
  });
}

function pickRandomGame(trigger) {
  if (!state.games.length) return;
  const index = Math.floor(Math.random() * state.games.length);
  const output = document.querySelector("#random-pick");
  if (output) output.textContent = state.games[index].title;
  showGameAt(index, trigger);
}

function initializeGameGrid() {
  const grid = document.querySelector("#games-grid");
  if (!grid) return;

  grid.addEventListener("click", (event) => {
    const card = event.target instanceof Element ? event.target.closest(".game-card") : null;
    if (!card || !grid.contains(card)) return;
    showGameAt(state.games.findIndex((game) => game.id === card.dataset.gameId), card);
  });

  let glowFrame = 0;
  grid.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch" || prefersReducedMotion() || glowFrame) return;
    const card = event.target instanceof Element ? event.target.closest(".game-card") : null;
    if (!card) return;
    const { clientX, clientY } = event;
    glowFrame = requestAnimationFrame(() => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--gx", `${((clientX - rect.left) / rect.width) * 100}%`);
      card.style.setProperty("--gy", `${((clientY - rect.top) / rect.height) * 100}%`);
      glowFrame = 0;
    });
  }, { passive: true });
}

function initializeFilters() {
  const search = document.querySelector("#game-search");

  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter ?? "all";
      document.querySelectorAll("[data-filter]").forEach((filterButton) => {
        const active = filterButton === button;
        filterButton.classList.toggle("is-active", active);
        filterButton.setAttribute("aria-pressed", String(active));
      });
      renderGames();
    });
  });

  search?.addEventListener("input", () => {
    state.search = search.value;
    renderGames();
  });

  document.querySelectorAll("[data-random-game]").forEach((button) => {
    button.addEventListener("click", () => pickRandomGame(button));
  });
}

function getGithubProfile() {
  return state.socials.find((social) => social.id === "github") ?? null;
}

function getGithubUsername() {
  const github = getGithubProfile();
  if (github?.username && /^[A-Za-z0-9-]+$/.test(github.username)) return github.username;
  const link = document.querySelector("[data-github-link]");
  try {
    const parts = new URL(link?.href ?? "").pathname.split("/").filter(Boolean);
    return parts[0] ?? "yurililyn";
  } catch {
    return "yurililyn";
  }
}

function updateGithubLinks() {
  const github = getGithubProfile();
  if (!github) return;
  document.querySelectorAll("[data-github-link]").forEach((link) => {
    link.href = github.url;
  });
}

function renderGithubRepos() {
  const grid = document.querySelector("#github-repos");
  const status = document.querySelector("#github-status");
  if (!grid || !status || !state.githubLoaded) return;

  grid.replaceChildren();

  if (state.githubError) {
    status.textContent = text("github.error");
    return;
  }
  if (state.githubRepos.length === 0) {
    status.textContent = text("github.empty");
    return;
  }

  status.textContent = state.githubRepos.length === 1
    ? text("github.loadedOne")
    : text("github.loaded").replace("{count}", String(state.githubRepos.length));

  state.githubRepos.forEach((repo) => {
    const card = document.createElement("a");
    card.className = "repo-card";
    card.href = repo.html_url;
    card.target = "_blank";
    card.rel = "noopener noreferrer";

    const title = document.createElement("h4");
    title.textContent = repo.name;
    const description = document.createElement("p");
    description.textContent = typeof repo.description === "string" && repo.description.trim()
      ? repo.description
      : text("github.noDescription");
    const meta = document.createElement("div");
    meta.className = "repo-meta";

    if (typeof repo.language === "string" && repo.language) {
      const language = document.createElement("span");
      language.textContent = repo.language;
      meta.append(language);
    }
    if (Number.isFinite(repo.stargazers_count) && repo.stargazers_count > 0) {
      const stars = document.createElement("span");
      stars.textContent = `★ ${repo.stargazers_count}`;
      meta.append(stars);
    }
    if (repo.fork === true) {
      const fork = document.createElement("span");
      fork.textContent = "fork";
      meta.append(fork);
    }

    card.append(title, description, meta);
    grid.append(card);
  });
}

async function loadGithubRepos() {
  const button = document.querySelector("[data-github-load]");
  const status = document.querySelector("#github-status");
  if (!status) return;

  const username = getGithubUsername();
  if (button) {
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
  }
  status.textContent = text("github.loading");

  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) throw new Error(`GitHub request returned ${response.status}`);
    const repos = await response.json();
    if (!Array.isArray(repos)) throw new TypeError("Unexpected GitHub response");

    state.githubRepos = repos.filter(
      (repo) => repo && typeof repo.name === "string" && typeof repo.html_url === "string",
    );
    state.githubError = false;
    state.githubLoaded = true;
    renderGithubRepos();
  } catch {
    state.githubRepos = [];
    state.githubError = true;
    state.githubLoaded = true;
    renderGithubRepos();
  } finally {
    if (button) {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  }
}

async function copyText(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Fall through to the legacy copy path.
    }
  }
  await new Promise((resolve, reject) => {
    const area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    const copied = typeof document.execCommand === "function" && document.execCommand("copy");
    area.remove();
    if (copied) resolve();
    else reject(new Error("Copy command failed"));
  });
}

function flashCopy(button, label, success) {
  const span = button.querySelector("[data-i18n]");
  if (!span) return;
  span.textContent = label;
  button.classList.toggle("is-copied", success);
  window.clearTimeout(button.copyTimer);
  button.copyTimer = window.setTimeout(() => {
    span.textContent = text("github.copy");
    button.classList.remove("is-copied");
  }, 1600);
}

function initializeGithub() {
  const copyButton = document.querySelector("[data-github-copy]");
  const loadButton = document.querySelector("[data-github-load]");

  copyButton?.addEventListener("click", async () => {
    const link = document.querySelector("[data-github-link]");
    if (!link?.href) return;
    try {
      await copyText(link.href);
      flashCopy(copyButton, text("github.copied"), true);
    } catch {
      flashCopy(copyButton, text("github.copyError"), false);
    }
  });

  loadButton?.addEventListener("click", loadGithubRepos);
}

function initializeSettings() {
  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.language));
  });
  document.querySelectorAll(".accent-switcher button[data-accent]").forEach((button) => {
    button.addEventListener("click", () => applyAccent(button.dataset.accent));
  });
  document.querySelectorAll("[data-fx-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      applyFx(document.documentElement.dataset.fx === "off");
    });
  });
}

function watchNavigation() {
  if (!("IntersectionObserver" in window)) return;
  navigationObserver?.disconnect();
  const links = [...document.querySelectorAll(".primary-nav a")].filter((link) => !link.hidden);
  const sections = links
    .map((link) => document.querySelector(link.hash))
    .filter(Boolean);

  navigationObserver = new IntersectionObserver((entries) => {
    const current = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!current) return;
    links.forEach((link) => {
      if (link.hash === `#${current.target.id}`) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }, { rootMargin: "-15% 0px -70%", threshold: [0.05, 0.25, 0.5] });

  sections.forEach((section) => navigationObserver.observe(section));
}

function validContent(content) {
  return content &&
    typeof content === "object" &&
    content.profile &&
    typeof content.profile.role?.en === "string" &&
    typeof content.profile.bio?.en === "string" &&
    Array.isArray(content.games) &&
    Array.isArray(content.music);
}

async function loadContent() {
  const status = document.querySelector("#content-status");
  try {
    const response = await fetch("./assets/data/content.json?v=20261204-pixel-01");
    if (!response.ok) throw new Error(`Content request returned ${response.status}`);
    const content = await response.json();
    if (!validContent(content)) throw new TypeError("Content data has an invalid structure");

    state.games = content.games.filter(
      (game) =>
        game &&
        typeof game.id === "string" &&
        /^[a-z0-9-]+$/.test(game.id) &&
        typeof game.title === "string" &&
        typeof game.genre === "string" &&
        typeof game.genreLabel === "string" &&
        typeof game.artTitle === "string",
    );
    state.music = content.music.filter(
      (track) => track && typeof track.title === "string" && typeof track.artist === "string",
    );
    state.socials = Array.isArray(content.socials)
      ? content.socials.filter(
        (social) =>
          social &&
          typeof social.id === "string" &&
          typeof social.url === "string" &&
          social.url.startsWith("https://github.com/"),
      )
      : [];
    state.profile = content.profile;
    state.contentLoaded = true;
    updateGithubLinks();
  } catch {
    if (status) {
      status.hidden = false;
      status.textContent = text("data.error");
    }
    state.games = [...document.querySelectorAll("#games-grid .game-card")].map((card) => ({
      id: card.dataset.gameId,
      genre: card.dataset.genre,
      genreLabel: card.querySelector(".game-genre")?.dataset.i18n ?? "",
      title: card.querySelector(".game-title")?.textContent ?? "",
      artTitle: card.querySelector(".game-title")?.textContent ?? "",
    }));
    state.contentLoaded = true;
    renderGames();
    watchNavigation();
    return;
  }

  renderProfile();
  renderGames();
  renderMusic();
  watchNavigation();
}

initializeFx();
initializeAccent();
initializeLanguage();
initializeInstruments();
initializeGuitar();
initializeClock();
initializeScrollProgress();
initializePixelBursts();
initializeReveal();
initializeConsoleTilt();
initializeGameDialog();
initializeGameGrid();
initializeFilters();
initializeGithub();
initializeSettings();
scheduleSamplePreload();
arcadeController = initializeArcade({ text });
loadContent();
