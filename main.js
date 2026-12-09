const {
  Plugin,
  Component,
  Modal,
  Notice,
  MarkdownView,
  MarkdownRenderer,
  PluginSettingTab,
  Setting,
  setIcon,
  getIconIds,
  setTooltip,
  FuzzySuggestModal,
  Menu,
  getLanguage,
  renderMath,
  loadMathJax
} = require('obsidian');

const DEFAULT_TYPE = 'note';
const TYPE_DEFINITIONS = [
  { type: 'note', label: 'note', icon: 'sticky-note' },
  { type: 'abstract', label: 'abstract', icon: 'clipboard-list' },
  { type: 'info', label: 'info', icon: 'info' },
  { type: 'todo', label: 'todo', icon: 'list-todo' },
  { type: 'tip', label: 'tip', icon: 'lightbulb' },
  { type: 'success', label: 'success', icon: 'check' },
  { type: 'question', label: 'question', icon: 'circle-help' },
  { type: 'warning', label: 'warning', icon: 'alert-triangle' },
  { type: 'failure', label: 'failure', icon: 'x-circle' },
  { type: 'danger', label: 'danger', icon: 'shield-alert' },
  { type: 'bug', label: 'bug', icon: 'bug' },
  { type: 'example', label: 'example', icon: 'flask-conical' },
  { type: 'quote', label: 'quote', icon: 'quote' },
  { type: 'summary', label: 'summary', icon: 'list-checks' },
  { type: 'tldr', label: 'tldr', icon: 'align-left' },
  { type: 'hint', label: 'hint', icon: 'lightbulb' },
  { type: 'important', label: 'important', icon: 'flame' },
  { type: 'check', label: 'check', icon: 'check' },
  { type: 'done', label: 'done', icon: 'check-check' },
  { type: 'help', label: 'help', icon: 'circle-help' },
  { type: 'faq', label: 'faq', icon: 'circle-help' },
  { type: 'caution', label: 'caution', icon: 'alert-triangle' },
  { type: 'attention', label: 'attention', icon: 'alert-circle' },
  { type: 'fail', label: 'fail', icon: 'x-circle' },
  { type: 'missing', label: 'missing', icon: 'circle-minus' },
  { type: 'error', label: 'error', icon: 'alert-octagon' },
  { type: 'cite', label: 'cite', icon: 'quote' }
];

const TYPE_LOOKUP = new Map(TYPE_DEFINITIONS.map((item) => [item.type, item]));
const TYPE_STYLE_CACHE = new Map();
const TYPE_DISCOVERED_STYLES = new Map();

const EN_TRANSLATIONS = {
  " в конец": " at end",
  " в начало": " at start",
  "{{callouts}} Callout · {{blocks}} блоков контента": "{{callouts}} callouts · {{blocks}} content blocks",
  "← Назад": "← Back",
  "Callout Composer: заметка изменилась. Открой редактор заново.": "Callout Composer: the note has changed. Reopen the editor.",
  "Callout вставлен в заметку.": "Callout inserted into the note.",
  "Callout сохранён.": "Callout saved.",
  "Callout Composer: сохранение отменено. Подробности в строке состояния редактора.": "Callout Composer: save cancelled. See the editor status line for details.",
  "Исходный блок изменился или найден неоднозначно. Сохранение отменено, чтобы не затереть новые правки.": "The source block changed or is ambiguous. Save cancelled to avoid overwriting new edits.",
  "Выделенный фрагмент изменился или найден неоднозначно. Сохранение отменено.": "The selected fragment changed or is ambiguous. Save cancelled.",
  "Место вставки изменилось или найдено неоднозначно. Сохранение отменено.": "The insertion point changed or is ambiguous. Save cancelled.",
  "Заметка закрыта или редактор больше недоступен. Сохранение отменено.": "The note is closed or the editor is unavailable. Save cancelled.",
  "Добавить в избранное": "Add to favorites",
  "Удалить из избранного": "Remove from favorites",
  "Избранное": "Favorites",
  "Все типы": "All types",
  "Избранные типы Callout": "Favorite callout types",
  "Быстрый доступ к типам в окне редактирования.": "Quick access to types in the editor.",
  "Применить тип {{type}}": "Apply type {{type}}",
  "Найти в дереве…": "Find in tree…",
  "Поиск по дереву Callout": "Search callout tree",
  "Предыдущее совпадение": "Previous match",
  "Следующее совпадение": "Next match",
  "Очистить поиск": "Clear search",
  "{{current}} / {{total}}": "{{current}} / {{total}}",
  "LaTeX формула, например: \\frac{a}{b}": "LaTeX formula, for example: \\frac{a}{b}",
  "Obsidian · встроенный тип": "Obsidian · built-in type",
  "Абзац": "Paragraph",
  "Абзацы": "Paragraphs",
  "августа": "August",
  "Активная таблица стилей": "Active stylesheet",
  "апреля": "April",
  "Блок левее в этом Callout": "Move block left in this callout",
  "Блок правее в этом Callout": "Move block right in this callout",
  "Дублировать выбранные элементы контента": "Duplicate selected content items",
  "Удалить выбранные элементы контента": "Delete selected content items",
  "Блоков контента: {{count}}": "Content blocks: {{count}}",
  "В таблице должен остаться хотя бы один столбец.": "The table must keep at least one column.",
  "В таблице должна остаться хотя бы одна строка.": "The table must keep at least one row.",
  "В этой группе нет доступных команд.": "No available commands in this group.",
  "Введите название команды.": "Enter a command name.",
  "Введите формулу для предпросмотра.": "Enter a formula to preview.",
  "Кажется, лишняя закрывающая скобка.": "There seems to be an extra closing bracket.",
  "Кажется, не хватает закрывающей скобки.": "There seems to be a missing closing bracket.",
  "Открытая скобка \\left осталась без пары.": "A \\left bracket is missing its \\right pair.",
  "Окружение \\begin{...} не закрыто.": "A \\begin{...} environment is not closed.",
  "Символы $ здесь лишние: блок уже математический.": "The $ signs are unnecessary here: the block is already mathematical.",
  "Проверьте: степень или индекс должны быть после выражения.": "Check that a power or index follows an expression.",
  "После степени или индекса не хватает выражения.": "A power or index is missing its expression.",
  "Команда после слеша выглядит незавершённой.": "The command after the slash looks unfinished.",
  "У дроби должны быть две части в фигурных скобках.": "A fraction needs two parts in curly braces.",
  "В дроби не хватает числителя или знаменателя.": "The fraction is missing its numerator or denominator.",
  "Под корнем нет выражения.": "The root has no expression under it.",
  "Похоже, перед командой {{command}} пропущен обратный слеш.": "It looks like the backslash before {{command}} is missing.",
  "Формула не распознана. Проверьте команды и парность скобок.": "The formula was not recognized. Check the commands and brackets.",
  "Лишний \\right без \\left.": "An extra \\right has no matching \\left.",
  "Проверьте парность \\begin{...} и \\end{...}.": "Check that \\begin{...} and \\end{...} are paired.",
  "Проверьте парность \\left и \\right.": "Check that \\left and \\right are paired.",
  "Неизвестная команда {{command}}.": "Unknown command {{command}}.",
  "Неизвестное окружение {{environment}}.": "Unknown environment {{environment}}.",
  "Степень указана дважды: используйте фигурные скобки.": "A power is used twice: use curly braces to clarify.",
  "Индекс указан дважды: используйте фигурные скобки.": "A subscript is used twice: use curly braces to clarify.",
  "У команды {{command}} не хватает аргумента.": "The command {{command}} is missing an argument.",
  "У команды не хватает аргумента.": "A command is missing an argument.",
  "Символ & можно использовать только внутри матрицы или окружения выравнивания.": "The & symbol can only be used inside a matrix or an alignment environment.",
  "В макросе не хватает части после #.": "The macro is missing a part after #.",
  "Макрос раскрывается бесконечно. Проверьте определения.": "The macro expands endlessly. Check its definition.",
  "Проверьте вложенность окружений.": "Check the nesting of environments.",
  "Формула не распознана: {{message}}": "The formula was not recognized: {{message}}",
  "Вставить дробь с полями для числителя и знаменателя.": "Insert a fraction with numerator and denominator fields.",
  "Вставить корень с полем под радикалом.": "Insert a root with a field under the radical.",
  "Добавить верхний индекс к выделенному выражению.": "Add a superscript to the selected expression.",
  "Добавить нижний индекс к выделенному выражению.": "Add a subscript to the selected expression.",
  "Вставить знак суммы с нижним и верхним пределами.": "Insert a sum with lower and upper limits.",
  "Вставить интеграл с пределами.": "Insert an integral with limits.",
  "Обернуть выделенное парными скобками.": "Wrap the selection in matching brackets.",
  "Вставить матрицу из двух строк и двух столбцов.": "Insert a two-by-two matrix.",
  "Плюс": "Plus",
  "Минус": "Minus",
  "Умножить": "Multiply",
  "Разделить": "Divide",
  "Умножение точкой": "Dot multiplication",
  "Плюс-минус": "Plus-minus",
  "Равно": "Equals",
  "Не равно": "Not equal",
  "Примерно": "Approximately",
  "Меньше или равно": "Less than or equal",
  "Больше или равно": "Greater than or equal",
  "Бесконечность": "Infinity",
  "Пи": "Pi",
  "Градус": "Degree",
  "Процент": "Percent",
  "Вставить новую строку перед текущей.": "Insert a new row before the current one.",
  "Вставить новую строку после текущей.": "Insert a new row after the current one.",
  "Удалить строки, в которых есть выделенные ячейки.": "Delete rows that contain selected cells.",
  "Вставить новый столбец перед текущим.": "Insert a new column before the current one.",
  "Вставить новый столбец после текущего.": "Insert a new column after the current one.",
  "Удалить столбцы, в которых есть выделенные ячейки.": "Delete columns that contain selected cells.",
  "Очистить содержимое выделенных ячеек.": "Clear the contents of the selected cells.",
  "Переместить содержимое выделенных ячеек на строку выше.": "Move the selected cell contents one row up.",
  "Переместить содержимое выделенных ячеек на строку ниже.": "Move the selected cell contents one row down.",
  "Переместить содержимое выделенных ячеек на столбец левее.": "Move the selected cell contents one column left.",
  "Переместить содержимое выделенных ячеек на столбец правее.": "Move the selected cell contents one column right.",
  "Выровнять выделенные столбцы по левому краю.": "Align the selected columns to the left.",
  "Выровнять выделенные столбцы по центру.": "Align the selected columns to the center.",
  "Выровнять выделенные столбцы по правому краю.": "Align the selected columns to the right.",
  "По левому краю": "Align left",
  "По центру": "Align center",
  "По правому краю": "Align right",
  "Вложенный Callout: {{title}}": "Nested callout: {{title}}",
  "Вложенный Callout {{number}}: {{title}}": "Nested callout {{number}}: {{title}}",
  "Удалить выбранные элементы контента, включая {{count}} Callout вместе со всеми вложенными блоками?": "Delete the selected content items, including {{count}} callout(s) with all nested blocks?",
  "Callout {{number}}": "Callout {{number}}",
  "Бейдж Callout левее в этом Callout": "Move callout badge left in this callout",
  "Бейдж Callout правее в этом Callout": "Move callout badge right in this callout",
  "Вложить Callout в предыдущий": "Nest callout in previous",
  "Вложить выбранные Callout в предыдущий": "Nest selected callouts in previous",
  "Восстановить все настройки": "Restore all settings",
  "Восстановить": "Restore",
  "Восстановить черновик всё равно? Текущие изменения блока будут заменены.": "Restore the draft anyway? Current changes to the block will be replaced.",
  "Всё равно восстановить": "Restore anyway",
  "Есть черновик, но исходный блок изменился. Восстановление может затереть новые правки.": "A draft exists, but the source block has changed. Restoring may overwrite newer edits.",
  "Найден сохранённый черновик этого Callout.": "A saved draft of this callout was found.",
  "Не удалось записать черновик в drafts.json. Использовано локальное хранилище Obsidian.": "Could not write the draft to drafts.json. Obsidian local storage was used instead.",
  "Скрыть": "Hide",
  "Удалить черновик": "Delete draft",
  "Черновик восстановлен.": "Draft restored.",
  "Черновик повреждён и не может быть восстановлен.": "The draft is malformed and cannot be restored.",
  "Черновик удалён.": "Draft deleted.",
  "Время": "Time",
  "Включения восстановлены.": "Enabled items restored.",
  "Все настройки восстановлены.": "All settings restored.",
  "Вставится: {{value}}": "Will insert: {{value}}",
  "Вставить": "Insert",
  "Вставить изображение": "Insert image",
  "Вырезать": "Cut",
  "Копировать": "Copy",
  "Выделить всё": "Select all",
  "Вставка изображения": "Insert image",
  "Вставка текста": "Text insertion",
  "Вставляемый текст": "Text to insert",
  "Выберите время": "Choose time",
  "Выберите время.": "Choose a time.",
  "Выберите дату": "Choose date",
  "Выберите дату.": "Choose a date.",
  "Выберите заметку…": "Choose a note…",
  "Выберите тип Callout…": "Choose a callout type…",
  "Выберите хотя бы одну команду для группы.": "Select at least one command for the group.",
  "Выбор иконки": "Choose icon",
  "Выбрать {{title}}": "Select {{title}}",
  "Вынести Callout на уровень выше": "Outdent callout",
  "Вынести выбранные Callout на уровень выше": "Outdent selected callouts",
  "Выровнять по центру": "Align center",
  "Выровнять слева": "Align left",
  "Выровнять справа": "Align right",
  "Горизонтальная линия": "Horizontal rule",
  "Влево": "Left",
  "Вправо": "Right",
  "Группа команд": "Command group",
  "Дата": "Date",
  "Действия": "Actions",
  "Действия для выбранных ячеек таблицы. Ссылки на заметки, ссылки на сайты, изображения, дата и время работают только с одной выделенной ячейкой. Жирный, курсив, цвет подсветки и другие стили применяются ко всем выделенным ячейкам.": "Actions for selected table cells. Note links, web links, images, date, and time work with a single selected cell only. Bold, italic, highlight color, and other styles apply to all selected cells.",
  "Действия для текста абзаца.": "Actions for paragraph text.",
  "декабря": "December",
  "ДЕРЕВО CALLOUT": "CALLOUT TREE",
  "До выделенного текста": "Before selected text",
  "Добавить Callout на том же уровне": "Add callout at the same level",
  "Добавить вложенный Callout (следующий уровень вложенности)": "Add nested callout (next indentation level)",
  "Добавить команду": "Add command",
  "Добавить столбец слева": "Add column left",
  "Добавить столбец справа": "Add column right",
  "Добавить строку выше": "Add row above",
  "Добавить строку ниже": "Add row below",
  "Добавить тип…": "Add type…",
  "Добавление контента": "Content insertion",
  "Доступно с выделенным текстом в заметке или через контекстное меню блока.": "Available with selected text in the note or from the block context menu.",
  "Доступно с выделенным текстом в заметке или через контекстное меню с выбором действия.": "Available with selected text in the note or from the context menu with action selection.",
  "Дробь": "Fraction",
  "Дублировать Callout": "Duplicate callout",
  "Дублировать блок": "Duplicate block",
  "Дублировать выбранные Callout": "Duplicate selected callouts",
  "Дублировать выбранные блоки": "Duplicate selected blocks",
  "Жёлтый": "Yellow",
  "Жирный": "Bold",
  "Заглушка заголовка": "Title placeholder",
  "Заголовок": "Title",
  "Загрузка…": "Loading…",
  "Задача": "Task",
  "Заметка изменилась, пока редактор был открыт. Сохранение отменено, чтобы не затереть новые изменения.": "The note changed while the editor was open. Saving was cancelled to avoid overwriting newer changes.",
  "Зачёркнутый": "Strikethrough",
  "Зелёный": "Green",
  "Значение не выбрано": "No value selected",
  "Изменить": "Edit",
  "Изменить Markdown": "Edit Markdown",
  "изображение $1": "image $1",
  "изображение: $1": "image: $1",
  "Изображения не найдены.": "No images found.",
  "Иконка": "Icon",
  "Иконки": "Icons",
  "Иконки не найдены.": "No icons found.",
  "Имя ссылки": "Link name",
  "Индекс": "Subscript",
  "Интеграл": "Integral",
  "Исключённые типы Callout": "Excluded callout types",
  "Источник": "Source",
  "Исходный блок больше не совпадает с сохранённой версией. Сохранение отменено.": "The source block no longer matches the saved version. Saving was cancelled.",
  "июля": "July",
  "июня": "June",
  "Кастомное действие не может создавать Callout или разрывать абзац.": "A custom action cannot create callouts or split paragraphs.",
  "Кнопка в блоке": "Button in block",
  "Кнопка редактора отображается в блоке callout заметки.": "The editor button is shown in the note's callout block.",
  "Код": "Code",
  "Код {{number}}{{language}}": "Code {{number}}{{language}}",
  "Код в строке": "Inline code",
  "Команды внутри группы показываются той же сеткой. Вложенные группы не поддерживаются.": "Commands inside a group are shown in the same grid. Nested groups are not supported.",
  "Комментарий": "Comment",
  "Комментарий Obsidian": "Obsidian comment",
  "Контекстное меню заметки": "Note context menu",
  "Контекстные меню": "Context menus",
  "Корень": "Root",
  "Красный": "Red",
  "Курсив": "Italic",
  "Курсор не находится внутри распознанного Callout. Поставь курсор на строку нужного блока и повтори команду.": "The cursor is not inside a recognized callout. Place the cursor on the desired block's line and run the command again.",
  "марта": "March",
  "Математическая формула в строке": "Inline math",
  "Матрица": "Matrix",
  "мая": "May",
  "Моя команда": "My command",
  "Название": "Name",
  "Название в палитре команд (латиницей)": "Name in command palette (Latin characters)",
  "Найти тип Callout…": "Find callout type…",
  "Найти тип…": "Find type…",
  "Например, **": "For example, **",
  "Например, **жирный**": "For example, **bold**",
  "Не сворачивается": "Not collapsible",
  "Не удалось найти исходную заметку этого Callout. Используй команду редактирования по курсору.": "Could not find the source note for this callout. Use the cursor-based edit command.",
  "Не удалось однозначно сопоставить этот Callout с исходником (например, несколько одинаковых блоков в списках). Поставь курсор внутрь нужного блока и запусти команду редактирования по курсору.": "Could not uniquely match this callout to its source (for example, several identical blocks in lists). Place the cursor inside the desired block and run the cursor-based edit command.",
  "Не удалось распознать выбранный Callout в исходном Markdown.": "Could not recognize the selected callout in the source Markdown.",
  "Нет другого Callout, куда можно перенести выбранный блок.": "There is no other callout to move the selected block to.",
  "Новая команда": "New command",
  "ноября": "November",
  "Нумерованный список": "Numbered list",
  "Оболочка вокруг выделенного": "Wrap around selection",
  "Оболочка вокруг выделенного текста": "Wrap around selected text",
  "октября": "October",
  "Оранжевый": "Orange",
  "Основное": "General",
  "Отмена": "Cancel",
  "Отменить изменение древа Callout": "Undo callout tree change",
  "Отменить изменение контента": "Undo content change",
  "Отменить перенос (Esc)": "Cancel move (Esc)",
  "Очистить": "Clear",
  "Очистить содержимое ячеек": "Clear cell contents",
  "Очистить форматирование": "Clear formatting",
  "Панели инструментов": "Toolbars",
  "Параметр восстановлен.": "Setting restored.",
  "Параметры новых Callout и фильтр типов.": "Settings for new callouts and type filter.",
  "Переместить": "Move",
  "Переместить Callout выше": "Move callout up",
  "Переместить Callout ниже": "Move callout down",
  "Переместить блок в дочерний Callout": "Move block into child callout",
  "Переместить блок в предыдущий соседний Callout": "Move block to previous sibling callout",
  "Переместить блок в родительский Callout": "Move block into parent callout",
  "Переместить блок в следующий соседний Callout": "Move block to next sibling callout",
  "Переместить выбранные Callout выше": "Move selected callouts up",
  "Переместить выбранные Callout ниже": "Move selected callouts down",
  "Переместить выбранные блоки в дочерний Callout": "Move selected blocks into child callout",
  "Переместить выбранные блоки в предыдущий соседний Callout": "Move selected blocks to previous sibling callout",
  "Переместить выбранные блоки в родительский Callout": "Move selected blocks into parent callout",
  "Переместить выбранные блоки в следующий соседний Callout": "Move selected blocks to next sibling callout",
  "Переместить содержимое вверх": "Move contents up",
  "Переместить содержимое влево": "Move contents left",
  "Переместить содержимое вниз": "Move contents down",
  "Переместить содержимое вправо": "Move contents right",
  "ПЕРЕНЕСТИ {{count}} БЛОКА → ВЫБЕРИ CALLOUT В ДРЕВЕ": "MOVE {{count}} BLOCKS → CHOOSE A CALLOUT IN THE TREE",
  "ПЕРЕНЕСТИ БЛОК → ВЫБЕРИ CALLOUT В ДРЕВЕ": "MOVE BLOCK → CHOOSE A CALLOUT IN THE TREE",
  "Перенести блок в Callout (выбрать в древе)": "Move block to callout (choose in tree)",
  "Перенести выбранные блоки в Callout (выбрать в древе)": "Move selected blocks to callout (choose in tree)",
  "По умолчанию": "Default",
  "Поведение и контент": "Behavior and content",
  "Повторить изменение древа Callout": "Redo callout tree change",
  "Повторить изменение контента": "Redo content change",
  "Подсказка": "Tooltip",
  "Подтверждение удаления": "Deletion confirmation",
  "Поиск изображения": "Search images",
  "Поиск иконки": "Search icons",
  "Поиск по имени файла…": "Search by file name…",
  "Поиск по названию иконки…": "Search by icon name…",
  "Поиск типа Callout": "Search callout types",
  "Показывается, когда у Callout нет заголовка.": "Shown when a callout has no title.",
  "Порядок восстановлен.": "Order restored.",
  "Порядок и видимость типов контента: перетаскивайте строки, флажки включают кнопки добавления.": "Order and visibility of content types: drag rows; checkboxes enable the add buttons.",
  "Порядок кнопок": "Button order",
  "После выделенного текста": "After selected text",
  "Правка команды": "Edit command",
  "Предпросмотр": "Preview",
  "Предпросмотр Callout": "Callout preview",
  "Простая вставка текста": "Simple text insertion",
  "Псевдоним ссылки": "Link alias",
  "Пустая формула.": "Empty formula.",
  "Пусто": "Empty",
  "Пустой блок.": "Empty block.",
  "Редактирование таблицы": "Edit table",
  "Редактировать": "Edit",
  "Редактировать Callout": "Edit callout",
  "Редактировать таблицу": "Edit table",
  "Редактировать формулу": "Edit formula",
  "Редактор формулы": "Formula editor",
  "Режим: вместе с дочерними Callout. Нажмите для переключения": "Mode: include nested callouts. Click to toggle",
  "Режим: только выбранный Callout. Нажмите для переключения": "Mode: selected callout only. Click to toggle",
  "Сброс": "Reset",
  "Сбросить включения": "Reset enabled items",
  "Сбросить всё": "Reset all",
  "Сбросить параметр": "Reset setting",
  "Сбросить порядок": "Reset order",
  "Свернуть ветвь": "Collapse branch",
  "Свои команды": "Custom commands",
  "Своих команд пока нет.": "No custom commands yet.",
  "СВОЙСТВА ВЫБРАННОГО CALLOUT": "SELECTED CALLOUT PROPERTIES",
  "Сворачиваемый, изначально закрыт": "Collapsible, initially closed",
  "Сворачиваемый, изначально открыт": "Collapsible, initially open",
  "Сворачивание": "Collapsing",
  "Сдвинуть выбранные блоки левее в этом Callout": "Shift selected blocks left in this callout",
  "Сдвинуть выбранные блоки правее в этом Callout": "Shift selected blocks right in this callout",
  "Сдвинуть вверх": "Move up",
  "Сдвинуть вниз": "Move down",
  "Сдвинуть влево": "Move left",
  "Сдвинуть вправо": "Move right",
  "сентября": "September",
  "Сетка": "Grid",
  "Синий": "Blue",
  "Скобки": "Brackets",
  "Скрытые типы в списке выбора.": "Hidden types in the selection list.",
  "Слова": "Words",
  "Сначала кнопка плагина": "Plugin button first",
  "Сначала редактирование текста": "Text editing first",
  "Сниппет: {{path}}": "Snippet: {{path}}",
  "Сниппет: {{snippet}}": "Snippet: {{snippet}}",
  "Совпадений нет.": "No matches.",
  "Содержимое Callout": "Callout content",
  "Содержимое заметок не меняется.": "Note contents are not changed.",
  "Создать": "Create",
  "Создать Callout": "Create callout",
  "Сохранить": "Save",
  "Список": "List",
  "Ссылка на заметку": "Note link",
  "Ссылка на сайт": "Web link",
  "Ссылка с псевдонимом": "Link with alias",
  "Степень": "Superscript",
  "Столбец слева": "Column left",
  "Столбец справа": "Column right",
  "Строка выше": "Row above",
  "Строка ниже": "Row below",
  "Сумма": "Sum",
  "Таблица": "Table",
  "Таблица {{number}} · {{rows}}×{{cols}}": "Table {{number}} · {{rows}}×{{cols}}",
  "Таблицы": "Tables",
  "Текст": "Text",
  "Текст ссылки": "Link text",
  "Текст, если ничего не выделено": "Text when nothing is selected",
  "Только для одной ячейки": "Single cell only",
  "Тема: {{theme}}": "Theme: {{theme}}",
  "Тип Callout": "Callout type",
  "Тип Callout по умолчанию": "Default callout type",
  "Тип команды": "Command type",
  "Тип не найден.": "Type not found.",
  "Типы контента": "Content types",
  "Удалить": "Delete",
  "Удалить {{count}} Callout вместе со всеми вложенными блоками?": "Delete {{count}} callouts with all nested blocks?",
  "Удалить {{count}} блоков контента?": "Delete {{count}} content blocks?",
  "Удалить Callout": "Delete callout",
  "Удалить Callout «{{name}}» вместе со всеми вложенными блоками?": "Delete callout \"{{name}}\" with all nested blocks?",
  "Удалить абзац?": "Delete paragraph?",
  "Удалить блок": "Delete block",
  "Удалить блок кода?": "Delete code block?",
  "Удалить выбранные Callout": "Delete selected callouts",
  "Удалить выбранные блоки": "Delete selected blocks",
  "Удалить столбцы": "Delete columns",
  "Удалить столбцы, содержащие выделение": "Delete columns containing the selection",
  "Удалить строки": "Delete rows",
  "Удалить строки, содержащие выделение": "Delete rows containing the selection",
  "Удалить таблицу?": "Delete table?",
  "Удалить формулу?": "Delete formula?",
  "Удалить ячейки (при полном выделении удаляет строки/столбцы)": "Delete cells (with full selection, deletes rows/columns)",
  "февраля": "February",
  "Фиолетовый": "Purple",
  "Формат даты и времени": "Date and time format",
  "Форматирование абзацев": "Paragraph formatting",
  "Форматирование в таблице": "Table formatting",
  "Форматирование таблиц": "Table formatting",
  "Форматирование текста": "Text formatting",
  "Формула": "Formula",
  "Формула {{number}}": "Formula {{number}}",
  "Формулы": "Formulas",
  "Цвет подсветки": "Highlight color",
  "Центр": "Center",
  "Цитата": "Quote",
  "Этот Callout использует нестандартные отступы между маркерами цитаты, поэтому его редактирование отключено для защиты исходной структуры.": "This callout uses non-standard spacing between quote markers. Its editing is disabled to protect the original structure.",
  "Этот Callout использует нестандартные отступы между маркерами цитаты. Редактор не меняет такие блоки, чтобы не повредить их вложенность.": "This callout uses non-standard spacing between quote markers. The editor does not change such blocks to avoid damaging their nesting.",
  "Этот Callout нельзя использовать как цель. Выберите другой.": "This callout cannot be used as a target. Choose another one.",
  "Язык (js, python, ...)": "Language (js, python, ...)",
  "января": "January",
  "Выбран блок {{number}}": "Block {{number}} selected",
  "Выбрано блоков: {{count}}": "Blocks selected: {{count}}",
  "Выбран Callout {{number}}": "Callout {{number}} selected",
  "Выбрано Callout: {{count}}": "Callouts selected: {{count}}",
  "Объединить текстовые блоки": "Merge text blocks",
  "Объединить выбранные текстовые блоки": "Merge selected text blocks",
  "ОБЪЕДИНИТЬ ТЕКСТ: ВЫБЕРИТЕ 2+ БЛОКА": "MERGE TEXT: SELECT 2+ BLOCKS",
  "ОБЪЕДИНИТЬ ТЕКСТ: ВЫБРАНО {{count}} — ПОДТВЕРДИТЕ": "MERGE TEXT: {{count}} SELECTED — CONFIRM",
  "Отменить объединение (Esc)": "Cancel merge (Esc)",
  "Выберите минимум два текстовых блока.": "Select at least two text blocks.",
  "Выберите текстовый блок Callout для объединения.": "Select a callout text block to merge.",
  "Порядок объединения: {{number}}": "Merge order: {{number}}",
  "Текстовые блоки объединены": "Text blocks merged",
  "Отменить": "Undo",
  "Отменить: {{action}}": "Undo: {{action}}",
  "Повторить: {{action}}": "Redo: {{action}}",
  "объединение текстовых блоков": "merge of text blocks",
  "Форматирование": "Formatting",
  "Назад": "Back",
  "Вид группы в меню": "Group appearance in menu",
  "Обычный": "Plain",
  "С маркером ›": "With › marker",
  "Выделенный цветом": "Accent colour",
  "С рамкой": "Outlined",
  "Восстановить группу «Форматирование»": "Restore the “Formatting” group",
  "Группа восстановлена.": "Group restored.",
  "Удалить все свои команды": "Delete all custom commands",
  "Удалить все созданные вами команды форматирования абзаца? Встроенная группа сохранится.": "Delete all paragraph formatting commands you created? The built-in group is kept.",
  "Свои команды удалены.": "Custom commands deleted."
};

/** English is the default; Russian is used only for an explicit Russian UI. */
function isEnglishUi() {
  const isRussian = (value) => {
    const lang = String(value || '').toLowerCase().replace('_', '-');
    return lang === 'ru' || lang.startsWith('ru-');
  };
  try {
    if (typeof getLanguage === 'function') return !isRussian(getLanguage());
  } catch (error) { /* fall back to browser locale */ }
  try {
    const stored = window.localStorage?.getItem('language');
    if (stored) return !isRussian(stored);
  } catch (error) { /* storage may be unavailable */ }
  // Obsidian language is unknown: keep the requested default, English.
  return true;
}

function interpolateTranslation(text, vars) {
  if (!vars) return text;
  return String(text).replace(/\{\{(\w+)\}\}/g, (match, key) => (
    Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match
  ));
}

function tr(text, vars) {
  const source = String(text);
  const translated = isEnglishUi() ? (EN_TRANSLATIONS[source] ?? source) : source;
  return interpolateTranslation(translated, vars);
}

function createToolbarIconResolver() {
  let knownIcons = [];
  try { knownIcons = typeof getIconIds === 'function' ? getIconIds() : []; } catch (error) { knownIcons = []; }
  const byName = new Map();
  for (const id of knownIcons) {
    const raw = String(id);
    const bare = raw.replace(/^lucide-/, '');
    if (!byName.has(bare)) byName.set(bare, raw);
    if (!byName.has(raw)) byName.set(raw, raw);
  }
  return (names, fallback) => {
    const candidates = (Array.isArray(names) ? names : [names]).concat(fallback ? [fallback] : []).filter(Boolean);
    for (const candidate of candidates) {
      const key = String(candidate).replace(/^lucide-/, '');
      if (byName.has(key)) return byName.get(key);
      if (byName.size === 0) return key;
    }
    return fallback || 'pencil';
  };
}

function createToolbarButton(parent, opts = {}) {
  const useIconButtons = opts.useIconButtons === true;
  const classes = [
    'cl-small-button',
    'cl-small-secondary',
    'cl-toolbar-button',
    useIconButtons ? 'is-icons' : 'is-text'
  ];
  if (opts.danger) classes.push('is-danger');
  const btn = parent.createEl('button', {
    cls: classes.join(' '),
    attr: { type: 'button', 'aria-label': String(opts.label || ''), tabindex: '-1' }
  });
  const tooltip = opts.tooltip != null
    ? String(opts.tooltip)
    : useIconButtons
      ? String(opts.label || '')
      : String(opts.hint || '');
  if (tooltip) setTooltip(btn, tooltip, { placement: 'top' });
  if (opts.glyph) {
    btn.createSpan({ cls: 'cl-math-symbol-glyph', text: String(opts.glyph) });
  } else if (useIconButtons) {
    const resolveIcon = typeof opts.iconOr === 'function'
      ? opts.iconOr
      : (names, fallback) => (Array.isArray(names) ? names[0] : names) || fallback;
    if (opts.badge) {
      const pair = btn.createSpan({ cls: `cl-tool-pair is-${opts.badgePos || 'right'}` });
      setIcon(pair.createSpan({ cls: 'cl-tool-pair-main' }), resolveIcon(opts.icon, 'pencil'));
      setIcon(pair.createSpan({ cls: 'cl-tool-pair-badge' }), resolveIcon(opts.badge, 'x'));
    } else {
      setIcon(btn, resolveIcon(opts.icon, 'pencil'));
    }
  } else {
    btn.setText(String(opts.short || opts.label || ''));
  }
  btn.addEventListener('mousedown', (event) => event.preventDefault());
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    if (typeof opts.fn === 'function') opts.fn();
  });
  return btn;
}

function mergeFormulaRanges(ranges, length) {
  const sorted = (ranges || [])
    .filter((range) => range && Number.isFinite(range.start))
    .map((range) => {
      const start = Math.max(0, Math.min(length, Math.floor(range.start)));
      const end = Math.max(start, Math.min(length, Math.floor(range.end ?? start + 1)));
      return { start, end };
    })
    .filter((range) => range.end > range.start)
    .sort((a, b) => a.start - b.start);
  const merged = [];
  for (const range of sorted) {
    const last = merged[merged.length - 1];
    if (last && range.start <= last.end) last.end = Math.max(last.end, range.end);
    else merged.push({ ...range });
  }
  return merged;
}

async function writeTextToClipboard(text) {
  const value = String(text ?? '');
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value);
      return true;
    }
  } catch (error) { /* fall back to the legacy clipboard path */ }
  try {
    const helper = document.createElement('textarea');
    helper.value = value;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.opacity = '0';
    helper.style.pointerEvents = 'none';
    document.body.appendChild(helper);
    helper.select();
    const copied = typeof document.execCommand === 'function' && document.execCommand('copy');
    helper.remove();
    return Boolean(copied);
  } catch (error) {
    return false;
  }
}

async function readTextFromClipboard() {
  try {
    if (navigator.clipboard?.readText) return await navigator.clipboard.readText();
  } catch (error) { /* clipboard read may be blocked */ }
  return '';
}

function dispatchTextareaInput(textarea) {
  textarea.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Inserts a newline in a code textarea while carrying the current indentation.
 * Opening brackets add one level; a closing bracket on the next position
 * aligns with the current line's indentation. Enter between a matching pair
 * creates an empty indented line and keeps the closing bracket on its own line.
 */
function continueCodeIndent(textarea) {
  const value = String(textarea.value || '');
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? start;
  const lineStart = value.lastIndexOf('\n', start - 1) + 1;
  const lineEndIndex = value.indexOf('\n', start);
  const lineEnd = lineEndIndex === -1 ? value.length : lineEndIndex;
  const lineBeforeCaret = value.slice(lineStart, start);
  const lineIndent = (value.slice(lineStart, lineEnd).match(/^[\t ]*/) || [''])[0];
  const before = value.slice(0, start);
  const after = value.slice(end);
  const previousChar = before.slice(-1);
  const nextChar = after[0] || '';
  const matchingClose = { '{': '}', '[': ']', '(': ')' };
  const isPair = start === end && matchingClose[previousChar] === nextChar;

  // Keep the file's existing indentation style where possible.
  let indentUnit = lineIndent.includes('\t') ? '\t' : '    ';
  if (!lineIndent.includes('\t')) {
    let inferred = false;
    const lines = value.slice(0, lineStart).split('\n');
    for (let i = lines.length - 1; i >= 0; i--) {
      const previousIndent = (lines[i].match(/^[\t ]*/) || [''])[0];
      if (!lines[i].trim() || previousIndent.includes('\t')) continue;
      const difference = lineIndent.length - previousIndent.length;
      if (difference === 2 || difference === 4) {
        indentUnit = ' '.repeat(difference);
        inferred = true;
        break;
      }
    }
    if (!inferred && lineIndent.length === 2) indentUnit = '  ';
  }

  const opensBlock = /[([{]\s*$/.test(lineBeforeCaret);
  let nextIndent = lineIndent;
  if (opensBlock) nextIndent += indentUnit;
  else if (/^[})\]]/.test(nextChar) && lineIndent.length) {
    if (lineIndent.endsWith('\t')) nextIndent = lineIndent.slice(0, -1);
    else nextIndent = lineIndent.slice(0, Math.max(0, lineIndent.length - indentUnit.length));
  }

  let insertion;
  let replaceStart = start;
  let replaceEnd = end;
  let caret;
  if (isPair) {
    const innerIndent = lineIndent + indentUnit;
    insertion = `\n${innerIndent}\n${lineIndent}`;
    caret = start + 1 + innerIndent.length;
  } else {
    insertion = `\n${nextIndent}`;
    // When the caret is on an otherwise empty, already-indented line directly
    // before a closing bracket, move that indentation to the new line instead
    // of leaving a whitespace-only line behind.
    if (start === end && !lineBeforeCaret.trim() && /^[})\]]/.test(nextChar)) {
      replaceStart = lineStart;
    }
    caret = replaceStart + insertion.length;
  }

  textarea.setRangeText(insertion, replaceStart, replaceEnd, 'end');
  textarea.setSelectionRange(caret, caret);
  return true;
}

function indentTextareaValue(textarea, outdent) {
  const value = String(textarea.value || '');
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  const lineStart = value.lastIndexOf('\n', start - 1) + 1;
  const selEnd = (start !== end && end > lineStart && value[end - 1] === '\n') ? end - 1 : end;
  const endLineStart = value.lastIndexOf('\n', Math.max(start, selEnd) - 1) + 1;
  const multiline = start !== end && endLineStart !== lineStart;

  // Tab with no selection inserts a tab character (useful for code indentation).
  // Any selection, or Shift+Tab, indents/outdents the affected line(s).
  if (!outdent && start === end) {
    textarea.setRangeText('\t', start, end, 'end');
    return true;
  }

  const blockEndIndex = value.indexOf('\n', selEnd);
  const blockEnd = blockEndIndex === -1 ? value.length : blockEndIndex;
  const block = value.slice(lineStart, blockEnd);
  const lines = block.split('\n');
  let firstDelta = 0;
  let totalDelta = 0;
  const next = lines.map((line, index) => {
    if (outdent) {
      const match = line.match(/^(?:\t| {1,4})/);
      if (!match) return line;
      const removed = match[0].length;
      if (index === 0) firstDelta = -removed;
      totalDelta -= removed;
      return line.slice(removed);
    }
    if (index === 0) firstDelta = 1;
    totalDelta += 1;
    return `\t${line}`;
  }).join('\n');

  if (next === block) return false;
  textarea.setRangeText(next, lineStart, blockEnd, 'select');
  const nextStart = outdent ? Math.max(lineStart, start + firstDelta) : start + firstDelta;
  const nextEnd = Math.max(nextStart, end + totalDelta);
  textarea.setSelectionRange(nextStart, nextEnd);
  return true;
}

/**
 * Parses one line as a Markdown list item. Quote prefixes ("> " repeated) stay
 * separate from the list indent so a list inside a nested quote keeps its own
 * indentation after Enter.
 */
function parseMarkdownListLine(line) {
  const match = String(line ?? '').match(/^((?:[ \t]*>[ \t]?)*)([ \t]*)([-+*]|\d+[.)])([ \t]+)(.*)$/);
  if (!match) return null;
  const outerPrefix = match[1];
  const indentText = match[2];
  const markerText = match[3];
  const gap = match[4];
  const rest = match[5];
  const ordered = /^\d/.test(markerText);
  const taskMatch = rest.match(/^\[([ xX])\](?:([ \t]+)(.*)|$)/);
  const isTask = Boolean(taskMatch);
  const taskGap = isTask ? (taskMatch[2] ?? '') : '';
  const content = isTask ? (taskMatch[3] ?? '') : rest;
  const contentOffset = isTask ? 3 + taskGap.length : 0;
  const contentStart = outerPrefix.length + indentText.length + markerText.length + gap.length + contentOffset;
  return {
    outerPrefix,
    indentText,
    markerText,
    gap,
    ordered,
    number: ordered ? Number(markerText.slice(0, -1)) : 0,
    delimiter: ordered ? markerText.slice(-1) : '',
    isTask,
    taskState: isTask ? taskMatch[1] : '',
    taskGap,
    content,
    contentStart
  };
}

/** Returns the parsed list line under the collapsed caret, or null. */
function getMarkdownListLineAtCaret(textarea) {
  const start = textarea.selectionStart ?? 0;
  const end = textarea.selectionEnd ?? 0;
  if (start !== end) return null;
  const value = String(textarea.value || '');
  const lineStart = value.lastIndexOf('\n', start - 1) + 1;
  const lineEndIndex = value.indexOf('\n', start);
  const lineEnd = lineEndIndex === -1 ? value.length : lineEndIndex;
  const info = parseMarkdownListLine(value.slice(lineStart, lineEnd));
  if (!info) return null;
  return { value, start, lineStart, lineEnd, info };
}

/** Marker for the next list item: same bullet, incremented number, unchecked task. */
function nextMarkdownListMarker(info) {
  const marker = info.ordered
    ? `${info.number + 1}${info.delimiter}${info.gap}`
    : `${info.markerText}${info.gap}`;
  return info.isTask ? `${marker}[ ]${info.taskGap || ' '}` : marker;
}

/** Visual width of a list indent, treating one tab as four spaces. */
function listIndentWidth(indent) {
  let width = 0;
  for (const char of String(indent || '')) width += char === '\t' ? 4 : 1;
  return width;
}

/** Nearest previous list item one indentation level above the current line. */
function findParentListLine(value, lineStart, info) {
  let cursor = lineStart;
  while (cursor > 0) {
    const prevEnd = cursor - 1;
    const prevStart = value.lastIndexOf('\n', prevEnd - 1) + 1;
    const prev = parseMarkdownListLine(value.slice(prevStart, prevEnd));
    if (prev && prev.outerPrefix === info.outerPrefix
      && listIndentWidth(prev.indentText) < listIndentWidth(info.indentText)) {
      return prev;
    }
    cursor = prevStart;
  }
  return null;
}

/**
 * Enter inside a list item inserts the next item at the same indent. An empty
 * nested item first outdents one level; an empty top-level item exits the list.
 */
function continueMarkdownList(textarea) {
  const line = getMarkdownListLineAtCaret(textarea);
  if (!line) return false;
  const { value, start, lineStart, info } = line;
  if (start - lineStart < info.contentStart) return false;

  if (!info.content.trim()) {
    if (info.indentText.length > 0) {
      const parent = findParentListLine(value, lineStart, info);
      const nextIndent = parent ? parent.indentText : '';
      const indentStart = lineStart + info.outerPrefix.length;
      const indentEnd = indentStart + info.indentText.length;
      textarea.setRangeText(nextIndent, indentStart, indentEnd, 'end');
      const caret = Math.max(lineStart, start + nextIndent.length - info.indentText.length);
      textarea.setSelectionRange(caret, caret);
    } else {
      const removeEnd = lineStart + info.contentStart;
      textarea.setRangeText('', lineStart, removeEnd, 'end');
      const caret = Math.max(lineStart, start - info.contentStart);
      textarea.setSelectionRange(caret, caret);
    }
    return true;
  }

  const insert = `\n${info.outerPrefix}${info.indentText}${nextMarkdownListMarker(info)}`;
  textarea.setRangeText(insert, start, start, 'end');
  const caret = start + insert.length;
  textarea.setSelectionRange(caret, caret);
  return true;
}

/** Tab/Shift+Tab on a list line indents or outdents the whole item. */
function indentMarkdownListLine(textarea, line, outdent) {
  const { value, start, lineStart, info } = line;
  const indentStart = lineStart + info.outerPrefix.length;
  const indentEnd = indentStart + info.indentText.length;
  let nextIndent = info.indentText;
  if (outdent) {
    const match = nextIndent.match(/^(?:\t| {1,4})/);
    if (!match) return false;
    nextIndent = nextIndent.slice(match[0].length);
  } else {
    nextIndent += '\t';
  }
  if (nextIndent === info.indentText) return false;
  textarea.setRangeText(nextIndent, indentStart, indentEnd, 'end');
  const caret = Math.max(indentStart, start + nextIndent.length - info.indentText.length);
  textarea.setSelectionRange(caret, caret);
  return true;
}

function showTextInputClipboardMenu(event, textarea) {
  if (!textarea || !textarea.isConnected) return;
  event.preventDefault();
  event.stopPropagation();
  textarea.focus();
  const hasSelection = (textarea.selectionEnd ?? 0) > (textarea.selectionStart ?? 0);
  const menu = new Menu();
  menu.addItem((item) => item
    .setTitle(tr('Вырезать'))
    .setIcon('scissors')
    .setDisabled(!hasSelection)
    .onClick(async () => {
      const start = textarea.selectionStart ?? 0;
      const end = textarea.selectionEnd ?? 0;
      if (end <= start) return;
      await writeTextToClipboard(textarea.value.slice(start, end));
      if (!textarea.isConnected) return;
      textarea.focus();
      textarea.setRangeText('', start, end, 'end');
      dispatchTextareaInput(textarea);
    }));
  menu.addItem((item) => item
    .setTitle(tr('Копировать'))
    .setIcon('copy')
    .setDisabled(!hasSelection)
    .onClick(async () => {
      const start = textarea.selectionStart ?? 0;
      const end = textarea.selectionEnd ?? 0;
      if (end > start) await writeTextToClipboard(textarea.value.slice(start, end));
    }));
  menu.addItem((item) => item
    .setTitle(tr('Вставить'))
    .setIcon('clipboard-paste')
    .onClick(async () => {
      const text = await readTextFromClipboard();
      if (!text || !textarea.isConnected) return;
      const start = textarea.selectionStart ?? 0;
      const end = textarea.selectionEnd ?? 0;
      textarea.focus();
      textarea.setRangeText(text, start, end, 'end');
      dispatchTextareaInput(textarea);
    }));
  menu.addItem((item) => item
    .setTitle(tr('Выделить всё'))
    .setIcon('text-select')
    .onClick(() => {
      if (!textarea.isConnected) return;
      textarea.focus();
      textarea.select();
    }));
  menu.showAtMouseEvent(event);
}

function analyzeFormula(formula) {
  const raw = String(formula || '');
  const hints = [];
  const ranges = [];
  const categories = [];
  const add = (text, start, end, category = 'other') => {
    if (!hints.includes(text)) {
      hints.push(text);
      categories.push(category);
    }
    if (Number.isInteger(start)) ranges.push({ start, end: Number.isInteger(end) ? end : start + 1 });
  };

  const braceStack = [];
  const parenStack = [];
  for (let i = 0; i < raw.length; i += 1) {
    const char = raw[i];
    if (char === '\\') { i += 1; continue; }
    if (char === '{') braceStack.push(i);
    else if (char === '}') {
      if (braceStack.length) braceStack.pop();
      else add(tr('Кажется, лишняя закрывающая скобка.'), i, i + 1, 'brace');
    } else if (char === '(') parenStack.push(i);
    else if (char === ')') {
      if (parenStack.length) parenStack.pop();
      else add(tr('Кажется, лишняя закрывающая скобка.'), i, i + 1, 'brace');
    }
  }
  if (braceStack.length) {
    const at = braceStack[braceStack.length - 1];
    add(tr('Кажется, не хватает закрывающей скобки.'), at, at + 1, 'brace');
  }
  if (parenStack.length) {
    const at = parenStack[parenStack.length - 1];
    add(tr('Кажется, не хватает закрывающей скобки.'), at, at + 1, 'brace');
  }

  const leftMatches = Array.from(raw.matchAll(/\\left\b/g));
  const rightMatches = Array.from(raw.matchAll(/\\right\b/g));
  if (leftMatches.length > rightMatches.length) {
    const at = leftMatches[rightMatches.length]?.index ?? 0;
    add(tr('Открытая скобка \\left осталась без пары.'), at, at + 5, 'left-right');
  } else if (rightMatches.length > leftMatches.length) {
    const at = rightMatches[leftMatches.length]?.index ?? 0;
    add(tr('Лишний \\right без \\left.'), at, at + 6, 'left-right');
  }

  const beginMatches = Array.from(raw.matchAll(/\\begin\{([^}]+)\}/g));
  const endMatches = Array.from(raw.matchAll(/\\end\{([^}]+)\}/g));
  const endEnvironments = endMatches.map((match) => match[1]);
  const unclosedBegin = beginMatches.find((match) => !endEnvironments.includes(match[1]));
  if (unclosedBegin) {
    add(tr('Окружение \\begin{...} не закрыто.'), unclosedBegin.index, unclosedBegin.index + unclosedBegin[0].length, 'environment');
  } else if (beginMatches.length !== endMatches.length) {
    const extra = beginMatches.length > endMatches.length
      ? beginMatches[endMatches.length]
      : endMatches[beginMatches.length];
    if (extra) add(tr('Проверьте парность \\begin{...} и \\end{...}.'), extra.index, extra.index + extra[0].length, 'environment');
  }

  let dollarAt = -1;
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] === '\\') { i += 1; continue; }
    if (raw[i] === '$') { dollarAt = i; break; }
  }
  if (dollarAt !== -1) add(tr('Символы $ здесь лишние: блок уже математический.'), dollarAt, dollarAt + 1, 'dollar');

  for (const match of raw.matchAll(/(^|[{(,=+\-*/<>|])\s*(\^|_)/g)) {
    const at = match.index + match[0].length - 1;
    add(tr('Проверьте: степень или индекс должны быть после выражения.'), at, at + 1, 'script');
  }

  const missingScriptOperand = (index) => {
    let i = index + 1;
    while (i < raw.length && /\s/.test(raw[i])) i += 1;
    if (i >= raw.length) return true;
    const next = raw[i];
    if (next === '{') {
      let depth = 0;
      for (let j = i; j < raw.length; j += 1) {
        if (raw[j] === '\\') { j += 1; continue; }
        if (raw[j] === '{') depth += 1;
        else if (raw[j] === '}') {
          depth -= 1;
          if (depth === 0) return raw.slice(i + 1, j).trim() === '';
        }
      }
      return false;
    }
    return next === '}' || next === ')' || next === ']' || next === '^' || next === '_'
      || /[=+\-*/<>|,]/.test(next);
  };
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] === '\\') { i += 1; continue; }
    if ((raw[i] === '^' || raw[i] === '_') && missingScriptOperand(i)) {
      add(tr('После степени или индекса не хватает выражения.'), i, i + 1, 'script');
    }
  }

  const trimmed = raw.trimEnd();
  if (trimmed.endsWith('\\')) add(tr('Команда после слеша выглядит незавершённой.'), trimmed.length - 1, trimmed.length, 'backslash');

  for (const match of raw.matchAll(/\\frac\b(?!\s*\{)/g)) {
    add(tr('У дроби должны быть две части в фигурных скобках.'), match.index, match.index + 5, 'fraction');
  }

  // A fraction must have both parts. Catch the common incomplete forms:
  // \frac{a}, \frac{a}{}, \frac{}{b}.
  for (const match of raw.matchAll(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g)) {
    if (!match[1].trim() || !match[2].trim()) {
      add(tr('В дроби не хватает числителя или знаменателя.'), match.index, match.index + match[0].length, 'fraction');
    }
  }
  for (const match of raw.matchAll(/\\frac\s*\{[^{}]*\}\s*(?!\{)/g)) {
    add(tr('У дроби должны быть две части в фигурных скобках.'), match.index, match.index + match[0].length, 'fraction');
  }
  for (const match of raw.matchAll(/\\sqrt\s*\{\s*\}/g)) {
    add(tr('Под корнем нет выражения.'), match.index, match.index + match[0].length, 'root');
  }

  // LaTeX commands are easy to type without the leading backslash. In a math
  // block those words are rendered as plain letters, so the preview looks
  // suspiciously "valid" while the formula is not doing what was intended.
  // Ignore literal text commands so words inside \text{...} are not flagged.
  const protectedRanges = [];
  for (const match of raw.matchAll(/\\(?:text|textrm|textbf|textit|texttt|mathrm|operatorname)\s*\{/g)) {
    let depth = 0;
    for (let i = match.index + match[0].length - 1; i < raw.length; i += 1) {
      if (raw[i] === '\\') { i += 1; continue; }
      if (raw[i] === '{') depth += 1;
      else if (raw[i] === '}') {
        depth -= 1;
        if (depth === 0) {
          protectedRanges.push({ start: match.index, end: i + 1 });
          break;
        }
      }
    }
  }
  const inProtectedRange = (index) => protectedRanges.some((range) => index >= range.start && index < range.end);

  const nakedCommands = ['frac', 'sqrt', 'sum', 'int', 'prod', 'lim', 'begin', 'end'];
  const nakedCommandPattern = new RegExp(
    `(^|[^\\\\A-Za-z])(${nakedCommands.join('|')})\\s*(?=\\{|_)`,
    'g'
  );
  for (const match of raw.matchAll(nakedCommandPattern)) {
    const at = match.index + match[1].length;
    if (inProtectedRange(at)) continue;
    add(
      tr('Похоже, перед командой {{command}} пропущен обратный слеш.', { command: `\\${match[2]}` }),
      at,
      at + match[2].length,
      'naked-command'
    );
  }

  return { hints, categories, ranges: mergeFormulaRanges(ranges, raw.length) };
}

function renderInvalidFormula(preview, formula, ranges) {
  const raw = String(formula || '');
  preview.empty();
  const source = preview.createDiv({ cls: 'cl-math-invalid-source' });
  const parts = mergeFormulaRanges(ranges, raw.length);
  const highlighted = parts.length ? parts : [{ start: 0, end: raw.length }];
  let cursor = 0;
  for (const range of highlighted) {
    if (range.start > cursor) source.appendChild(document.createTextNode(raw.slice(cursor, range.start)));
    if (range.end > range.start) {
      source.createSpan({ cls: 'cl-math-invalid-part', text: raw.slice(range.start, range.end) });
    }
    cursor = Math.max(cursor, range.end);
  }
  if (cursor < raw.length) source.appendChild(document.createTextNode(raw.slice(cursor)));
}

const MATHJAX_COMMAND_CACHE = new Map();
const MATHJAX_ENVIRONMENT_CACHE = new Map();

function findFormulaCommands(formula) {
  const raw = String(formula || '');
  const commands = [];
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] !== '\\') continue;
    const next = raw[i + 1];
    if (next === '\\') { i += 1; continue; }
    if (!/[A-Za-z]/.test(next || '')) continue;
    let end = i + 2;
    while (end < raw.length && /[A-Za-z]/.test(raw[end])) end += 1;
    commands.push({ name: raw.slice(i + 1, end), start: i, end });
    i = end - 1;
  }
  return commands;
}

function findFormulaCommandRange(formula, command) {
  if (!command) return null;
  const raw = String(formula || '');
  const needle = `\\${command}`;
  let index = raw.indexOf(needle);
  while (index !== -1) {
    const after = raw[index + needle.length];
    if (!after || !/[A-Za-z]/.test(after)) {
      return { start: index, end: index + needle.length };
    }
    index = raw.indexOf(needle, index + 1);
  }
  return null;
}

function collectFormulaMacroNames(formula) {
  const raw = String(formula || '');
  const names = new Set();
  const patterns = [
    /\\(?:newcommand|renewcommand|providecommand)\s*\*?\s*\{?\s*\\([A-Za-z]+)/g,
    /\\(?:def|gdef|edef|xdef|let)\s*\\([A-Za-z]+)/g,
    /\\(?:DeclareMathOperator|DeclarePairedDelimiter|DeclarePairedDelimiterX)\s*\*?\s*\{?\s*\\([A-Za-z]+)/g
  ];
  for (const pattern of patterns) {
    for (const match of raw.matchAll(pattern)) names.add(match[1]);
  }
  return names;
}

function collectFormulaEnvironmentNames(formula) {
  const raw = String(formula || '');
  const names = new Set();
  for (const match of raw.matchAll(/\\(?:newenvironment|renewenvironment)\s*\{([^}]+)\}/g)) {
    const name = match[1].trim();
    if (name) names.add(name);
  }
  return names;
}

function formulaProbePreamble(formula) {
  const raw = String(formula || '');
  const parts = [];
  for (const match of raw.matchAll(/\\(?:require|usepackage)\s*\{([^}]+)\}/g)) {
    for (const name of String(match[1]).split(',')) {
      const clean = name.trim();
      if (clean) parts.push(`\\require{${clean}}`);
    }
  }
  return parts.join('');
}

function getMathJaxErrorElement(node) {
  if (!node || typeof node.querySelector !== 'function') return null;
  return node.querySelector('[data-mjx-error], [data-mjx-message], mjx-merror, merror');
}

function getMathJaxErrorMessage(node) {
  const element = getMathJaxErrorElement(node);
  if (!element) return '';
  return String(
    element.getAttribute?.('data-mjx-error')
    || element.getAttribute?.('data-mjx-message')
    || element.getAttribute?.('title')
    || element.textContent
    || ''
  ).replace(/\s+/g, ' ').trim();
}

function probeMathJaxFormula(source) {
  if (typeof renderMath !== 'function') return { node: null, error: '' };
  try {
    return { node: renderMath(String(source || ''), true), error: '' };
  } catch (error) {
    return { node: null, error: String(error?.message || error || '') };
  }
}

function nthIndexOf(text, char, n) {
  let index = -1;
  for (let i = 0; i < n; i += 1) {
    index = text.indexOf(char, index + 1);
    if (index === -1) return -1;
  }
  return index;
}

function describeMathJaxError(message, formula) {
  const raw = String(formula || '');
  const text = String(message || '').replace(/\s+/g, ' ').trim();
  const result = { hints: [], categories: [], ranges: [], fallback: false };
  const add = (hint, range, category = 'other') => {
    if (!hint) return;
    if (!result.hints.includes(hint)) {
      result.hints.push(hint);
      result.categories.push(category);
    }
    if (range) result.ranges.push(range);
  };
  const near = (index, length = 1) => (index >= 0 ? { start: index, end: index + length } : null);
  const command = (text.match(/\\[A-Za-z]+/) || [])[0]?.slice(1) || '';
  const commandRange = () => findFormulaCommandRange(raw, command);

  if (/undefined control sequence|undefinedcontrolsequence/i.test(text)) {
    if (command) add(tr('Неизвестная команда {{command}}.', { command: `\\${command}` }), commandRange(), 'unknown-command');
    else result.fallback = true;
    return result;
  }

  const environmentMatch = text.match(/unknown environment\s+['"]?([^'"\s]+)['"]?/i);
  if (environmentMatch) {
    const name = String(environmentMatch[1] || '').replace(/[.,;:]+$/, '');
    const at = raw.indexOf(`\\begin{${name}}`);
    const fallbackAt = raw.search(/\\(?:begin|end)\s*\{[^}]+\}/);
    const index = at >= 0 ? at : fallbackAt;
    const length = at >= 0 ? `\\begin{${name}}`.length : 1;
    add(tr('Неизвестное окружение {{environment}}.', { environment: name }), near(index, length), 'unknown-environment');
    return result;
  }

  if (/extra close brace|missing open brace|extra \}/i.test(text)) {
    add(tr('Кажется, лишняя закрывающая скобка.'), near(raw.lastIndexOf('}')), 'brace');
    return result;
  }
  if (/missing close brace|missing \} inserted|expected ['"]?\}['"]?|missing \{ inserted/i.test(text)) {
    add(tr('Кажется, не хватает закрывающей скобки.'), near(raw.lastIndexOf('{')), 'brace');
    return result;
  }
  if (/double exponent/i.test(text)) {
    add(tr('Степень указана дважды: используйте фигурные скобки.'), near(nthIndexOf(raw, '^', 2)), 'double-script');
    return result;
  }
  if (/double subscript/i.test(text)) {
    add(tr('Индекс указан дважды: используйте фигурные скобки.'), near(nthIndexOf(raw, '_', 2)), 'double-script');
    return result;
  }
  if (/missing argument/i.test(text)) {
    const category = command === 'frac' ? 'fraction' : command === 'sqrt' ? 'root' : 'argument';
    add(
      command
        ? tr('У команды {{command}} не хватает аргумента.', { command: `\\${command}` })
        : tr('У команды не хватает аргумента.'),
      commandRange(),
      category
    );
    return result;
  }
  if (/misplaced &|misplaced alignment|alignment tab/i.test(text)) {
    add(tr('Символ & можно использовать только внутри матрицы или окружения выравнивания.'), near(raw.indexOf('&')), 'alignment');
    return result;
  }
  if (/(?:extra|missing|misplaced) \\begin|(?:extra|missing|misplaced) \\end/i.test(text)) {
    const at = raw.search(/\\(?:begin|end)\s*\{[^}]+\}/);
    add(tr('Проверьте парность \\begin{...} и \\end{...}.'), near(at, at >= 0 ? 1 : 0), 'environment');
    return result;
  }
  if (/(?:extra|missing|misplaced) \\left|(?:extra|missing|misplaced) \\right/i.test(text)) {
    const at = raw.search(/\\(?:left|right)\b/);
    add(tr('Проверьте парность \\left и \\right.'), near(at, at >= 0 ? 6 : 0), 'left-right');
    return result;
  }
  if (/incomplete placeholder/i.test(text)) {
    add(tr('В макросе не хватает части после #.'), null, 'macro');
    return result;
  }
  if (/too many expansions|infinite loop/i.test(text)) {
    add(tr('Макрос раскрывается бесконечно. Проверьте определения.'), null, 'macro');
    return result;
  }
  if (/erroneous nesting/i.test(text)) {
    add(tr('Проверьте вложенность окружений.'), null, 'environment-nesting');
    return result;
  }

  // Keep an unknown MathJax message as a readable hint instead of dropping it.
  result.fallback = true;
  const cleaned = text.replace(/https?:\/\/\S+/g, '').trim().slice(0, 240);
  if (cleaned && cleaned !== raw.trim()) {
    add(tr('Формула не распознана: {{message}}', { message: cleaned }), commandRange(), 'other');
  } else {
    add(tr('Формула не распознана. Проверьте команды и парность скобок.'), [], 'other');
  }
  return result;
}

function nodeRendersMacroText(node, name) {
  if (!node) return false;
  const text = String(node.textContent || '');
  if (!text) return false;
  // MathJax in Obsidian enables the "noundefined" extension, which paints an
  // unknown macro in red as literal "\name" text instead of raising an error.
  const literal = `\\${name}`;
  if (!text.includes(literal)) return false;
  const after = text[text.indexOf(literal) + literal.length];
  return !after || !/[A-Za-z]/.test(after);
}

function isKnownFormulaCommand(name, preamble) {
  const key = `${preamble}\n${name}`;
  if (MATHJAX_COMMAND_CACHE.has(key)) return MATHJAX_COMMAND_CACHE.get(key);
  const { node, error } = probeMathJaxFormula(`${preamble}\\${name}`);
  const message = error || getMathJaxErrorMessage(node);
  // Only "undefined control sequence" means the command does not exist. Any
  // other complaint means it exists but needs arguments or a valid context.
  // With "noundefined" active there is no message at all: the macro survives
  // as literal text, so inspect the rendered node as well.
  const unknown = /undefined control sequence|undefinedcontrolsequence/i.test(message)
    || (!message && nodeRendersMacroText(node, name));
  MATHJAX_COMMAND_CACHE.set(key, !unknown);
  return !unknown;
}

function isKnownFormulaEnvironment(name, preamble) {
  const key = `${preamble}\n${name}`;
  if (MATHJAX_ENVIRONMENT_CACHE.has(key)) return MATHJAX_ENVIRONMENT_CACHE.get(key);
  const { node, error } = probeMathJaxFormula(`${preamble}\\begin{${name}}\\end{${name}}`);
  const message = error || getMathJaxErrorMessage(node);
  const unknown = /unknown environment/i.test(message);
  MATHJAX_ENVIRONMENT_CACHE.set(key, !unknown);
  return !unknown;
}

async function validateFormulaWithMathJax(formula) {
  const raw = String(formula || '');
  const hints = [];
  const categories = [];
  const ranges = [];
  const add = (hint, range, category = 'other') => {
    if (!hint) return;
    if (!hints.includes(hint)) {
      hints.push(hint);
      categories.push(category);
    }
    if (range) ranges.push(range);
  };
  if (typeof loadMathJax !== 'function' || typeof renderMath !== 'function') {
    return { hints, categories, ranges };
  }
  try {
    await loadMathJax();
  } catch (error) {
    return { hints, categories, ranges };
  }

  const preamble = formulaProbePreamble(raw);
  const localCommands = collectFormulaMacroNames(raw);
  const checkedCommands = new Set();
  for (const command of findFormulaCommands(raw)) {
    if (localCommands.has(command.name) || checkedCommands.has(command.name)) continue;
    checkedCommands.add(command.name);
    if (isKnownFormulaCommand(command.name, preamble)) continue;
    add(
      tr('Неизвестная команда {{command}}.', { command: `\\${command.name}` }),
      { start: command.start, end: command.end },
      'unknown-command'
    );
  }

  const localEnvironments = collectFormulaEnvironmentNames(raw);
  const checkedEnvironments = new Set();
  for (const match of raw.matchAll(/\\(?:begin|end)\s*\{([^}]+)\}/g)) {
    const name = match[1].trim();
    if (!name || localEnvironments.has(name) || checkedEnvironments.has(name)) continue;
    checkedEnvironments.add(name);
    if (isKnownFormulaEnvironment(name, preamble)) continue;
    const at = raw.indexOf(`\\begin{${name}}`);
    add(
      tr('Неизвестное окружение {{environment}}.', { environment: name }),
      at >= 0 ? { start: at, end: at + `\\begin{${name}}`.length } : null,
      'unknown-environment'
    );
  }

  const { node, error } = probeMathJaxFormula(raw);
  const message = error || getMathJaxErrorMessage(node);
  if (message) {
    const described = describeMathJaxError(message, raw);
    // A generic MathJax failure adds nothing when concrete problems are
    // already listed; avoid a second "not recognized" line.
    if (!described.fallback || hints.length === 0) {
      described.hints.forEach((hint, index) => {
        add(hint, null, described.categories[index] || 'other');
      });
      ranges.push(...described.ranges);
    }
  }

  return { hints, categories, ranges };
}

function renderFormulaPreview(host, { app, sourcePath, component, formula, emptyText }) {
  host.empty();
  const preview = host.createDiv({ cls: 'cl-markdown-preview markdown-rendered cl-math-preview' });
  const hintsEl = host.createDiv({ cls: 'cl-math-hints' });
  const value = String(formula || '').trim();
  if (!value) {
    preview.createDiv({ cls: 'cl-empty-body', text: tr(emptyText || 'Введите формулу для предпросмотра.') });
    return [];
  }

  const analysis = analyzeFormula(formula);
  const showHints = (hints) => {
    if (!hintsEl.isConnected) return;
    hintsEl.empty();
    for (const hint of hints) hintsEl.createDiv({ cls: 'cl-math-hint', text: hint });
  };
  const showInvalid = (hints, ranges) => {
    preview.addClass('is-invalid');
    renderInvalidFormula(preview, formula, ranges);
    showHints(hints);
  };

  // Static checks already explain braces, fractions, roots, scripts and
  // \left/\right/\begin pairs. MathJax runs the full parser and finds the
  // rest (unknown commands, environments, macro problems). Keep the first
  // explanation and add only the categories static checks do not own.
  const STATIC_OWNED = new Set(['brace', 'left-right', 'environment', 'script', 'fraction', 'root', 'dollar', 'backslash', 'naked-command']);
  const mergeFindings = (base, extras) => {
    const hints = [];
    const ranges = [];
    const baseCategories = new Set(base.categories || []);
    const push = (hint) => {
      if (hint && !hints.includes(hint)) hints.push(hint);
    };
    (base.hints || []).forEach((hint) => push(hint));
    ranges.push(...(base.ranges || []));
    for (const extra of extras) {
      if (!extra) continue;
      (extra.hints || []).forEach((hint, index) => {
        const category = extra.categories?.[index] || 'other';
        if (STATIC_OWNED.has(category) && baseCategories.has(category)) return;
        push(hint);
      });
      ranges.push(...(extra.ranges || []));
    }
    return { hints, ranges: mergeFormulaRanges(ranges, String(formula || '').length) };
  };

  // Static checks are instant, so show them immediately while MathJax loads
  // and confirms (or finds) the remaining problems.
  if (analysis.hints.length) showInvalid(analysis.hints, analysis.ranges);

  const finish = (renderFailed) => {
    if (!preview.isConnected || !hintsEl.isConnected) return;
    const domError = Boolean(preview.querySelector('.math-error, .mathjax-error, .mjx-error, [data-mjx-error], [data-mjx-message], mjx-merror, [class*="error" i]'));
    if (!domError && !renderFailed) return;
    const message = getMathJaxErrorMessage(preview);
    const described = message ? describeMathJaxError(message, formula) : null;
    // A generic "not recognized" line adds nothing when static checks already
    // explain the problem.
    const extra = described && !(described.fallback && analysis.hints.length) ? described : null;
    const merged = mergeFindings(analysis, [extra]);
    if (merged.hints.length) showInvalid(merged.hints, merged.ranges);
    else showInvalid([tr('Формула не распознана. Проверьте команды и парность скобок.')], []);
  };

  const showValid = () => {
    MarkdownRenderer
      .render(app, `$$\n${String(formula || '')}\n$$`, preview, sourcePath || '', component)
      .then(() => {
        setTimeout(() => finish(false), 0);
        // MathJax can add its error node a little later. Check once more so the
        // preview does not keep a half-rendered error next to our styled one.
        setTimeout(() => finish(false), 120);
      })
      .catch(() => finish(true));
  };

  validateFormulaWithMathJax(formula)
    .then((validation) => {
      if (!preview.isConnected || !hintsEl.isConnected) return;
      const merged = mergeFindings(analysis, [validation]);
      if (merged.hints.length) {
        showInvalid(merged.hints, merged.ranges);
        return;
      }
      preview.removeClass('is-invalid');
      preview.empty();
      showHints([]);
      showValid();
    })
    .catch(() => {
      if (!preview.isConnected || !hintsEl.isConnected) return;
      if (analysis.hints.length) return;
      showValid();
    });

  return analysis.hints;
}

function displayTitlePlaceholder(value) {
  // Use the stored text verbatim. Treating words like "Название" as legacy
  // aliases made a custom placeholder look like it had been reset.
  return String(value || tr('Заголовок'));
}

const DEFAULT_SETTINGS = {
  defaultType: 'note',
  titlePlaceholder: tr('Заголовок'),
  confirmDeletion: true,
  confirmDeleteCallout: true,
  confirmDeleteTextBlock: true,
  confirmDeleteTableBlock: true,
  confirmDeleteCodeBlock: true,
  confirmDeleteMathBlock: true,
  enableTableInsertion: true,
  enableCodeInsertion: true,
  enableMathInsertion: true,
  contentTypes: [
    { id: 'text', enabled: true },
    { id: 'table', enabled: true },
    { id: 'code', enabled: true },
    { id: 'math', enabled: true }
  ],
  mathEditorButtonMode: 'icons',
  tableEditorButtonMode: 'icons',
  inlineButtonOrder: 'native-first',
  inlineEditIcon: 'pencil-line',
  showEditContextAction: true,
  showCreateContextAction: true,
  showInlineEditButton: true,
  favoriteTypes: [],
  excludedTypes: [],
  formatActions: null,
  formatMenuLayout: 'list',
  tableFormatActions: null,
  tableFormatMenuLayout: 'list',
  tableNoteLinksMigrated: false,
  tableFormatOrderMigrated: false,
  customFormatActions: [],
  dateFormat: 'iso',
  timeFormat: 'hm',
  uiState: { settingsSections: {} }
};

const FORMAT_ACTIONS = [
  // Inline formatting first. These ids also form the default "basic formatting"
  // group, so their order here matches the group menu and keeps the disabled
  // group rows together in settings.
  { id: 'bold', name: tr('Жирный'), icon: 'bold', kind: 'wrap', before: '**', after: '**' },
  { id: 'italic', name: tr('Курсив'), icon: 'italic', kind: 'wrap', before: '*', after: '*' },
  { id: 'strikethrough', name: tr('Зачёркнутый'), icon: 'strikethrough', kind: 'wrap', before: '~~', after: '~~' },
  { id: 'highlightColor', name: tr('Цвет подсветки'), icon: 'palette', kind: 'highlightColor' },
  { id: 'inlineCode', name: tr('Код в строке'), icon: 'code', kind: 'wrap', before: '`', after: '`' },
  { id: 'mathInline', name: tr('Математическая формула в строке'), icon: 'sigma', kind: 'wrap', before: '$', after: '$' },
  { id: 'obsidianComment', name: tr('Комментарий Obsidian'), icon: 'message-square', kind: 'wrap', before: '%%', after: '%%' },
  { id: 'clearFormatting', name: tr('Очистить форматирование'), icon: 'remove-formatting', kind: 'clearFormatting' },
  // Block structure.
  { id: 'heading', name: tr('Заголовок'), icon: 'heading', kind: 'prefix', prefix: '## ' },
  { id: 'bulletList', name: tr('Список'), icon: 'list', kind: 'prefix', prefix: '- ' },
  { id: 'numberedList', name: tr('Нумерованный список'), icon: 'list-ordered', kind: 'prefix', prefix: '1. ' },
  { id: 'task', name: tr('Задача'), icon: 'list-todo', kind: 'prefix', prefix: '- [ ] ' },
  { id: 'quote', name: tr('Цитата'), icon: 'quote', kind: 'prefix', prefix: '> ' },
  { id: 'horizontalRule', name: tr('Горизонтальная линия'), icon: 'minus', kind: 'insert', value: '\n---\n' },
  // Insertions: links and media, then date/time.
  { id: 'link', name: tr('Ссылка на заметку'), icon: 'link', kind: 'link' },
  { id: 'linkAlias', name: tr('Ссылка с псевдонимом'), icon: 'link-2', kind: 'linkAlias' },
  { id: 'webLink', name: tr('Ссылка на сайт'), icon: 'globe', kind: 'webLink' },
  { id: 'image', name: tr('Вставить изображение'), icon: 'image', kind: 'image' },
  { id: 'date', name: tr('Дата'), icon: 'calendar', kind: 'date' },
  { id: 'time', name: tr('Время'), icon: 'clock', kind: 'time' }
];

const IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'avif']);
const CUSTOM_FORMAT_KINDS = new Set(['insert', 'wrap', 'group']);
const FORMAT_GROUP_STYLES = ['plain', 'marker', 'accent', 'outline'];
const DEFAULT_FORMAT_GROUP_ID = 'cl-default-basic-format';
const DEFAULT_FORMAT_GROUP_ITEMS = ['bold', 'italic', 'strikethrough', 'highlightColor', 'inlineCode', 'mathInline', 'obsidianComment', 'clearFormatting'];
const DATE_FORMATS = ['iso', 'dmy', 'long', 'en-short', 'en-long'];
const TIME_FORMATS = ['hm', 'hms', 'h12', 'h12s'];
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const HIGHLIGHT_COLORS = [
  { id: 'default', label: tr('По умолчанию'), emoji: '', swatch: '#f2d34c' },
  { id: 'red', label: tr('Красный'), emoji: '🔴', swatch: '#ef4444' },
  { id: 'orange', label: tr('Оранжевый'), emoji: '🟠', swatch: '#f97316' },
  { id: 'yellow', label: tr('Жёлтый'), emoji: '🟡', swatch: '#eab308' },
  { id: 'green', label: tr('Зелёный'), emoji: '🟢', swatch: '#22c55e' },
  { id: 'blue', label: tr('Синий'), emoji: '🔵', swatch: '#3b82f6' },
  { id: 'purple', label: tr('Фиолетовый'), emoji: '🟣', swatch: '#a855f7' }
];
const CONTENT_TYPE_DEFS = [
  { id: 'text', label: tr('Абзац'), icon: 'align-left' },
  { id: 'table', label: tr('Таблица'), icon: 'table-2' },
  { id: 'code', label: tr('Код'), icon: 'code-2' },
  { id: 'math', label: tr('Формула'), icon: 'sigma' }
];

function pad2(value) {
  return String(value).padStart(2, '0');
}

function formatDateValue(date, style) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  if (style === 'dmy') return `${pad2(day)}.${pad2(month)}.${year}`;
  if (style === 'long') {
    const months = [tr('января'), tr('февраля'), tr('марта'), tr('апреля'), tr('мая'), tr('июня'),
      tr('июля'), tr('августа'), tr('сентября'), tr('октября'), tr('ноября'), tr('декабря')];
    return `${day} ${months[date.getMonth()]} ${year}`;
  }
  if (style === 'en-short') return `${pad2(month)}/${pad2(day)}/${year}`;
  if (style === 'en-long') return `${EN_MONTHS[date.getMonth()]} ${day}, ${year}`;
  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function formatTimeValue(date, style) {
  const hours24 = date.getHours();
  const minutes = pad2(date.getMinutes());
  const seconds = pad2(date.getSeconds());
  if (style === 'h12' || style === 'h12s') {
    const hours = hours24 % 12 || 12;
    const suffix = hours24 >= 12 ? 'PM' : 'AM';
    return style === 'h12s'
      ? `${hours}:${minutes}:${seconds} ${suffix}`
      : `${hours}:${minutes} ${suffix}`;
  }
  const hours = pad2(hours24);
  return style === 'hms' ? `${hours}:${minutes}:${seconds}` : `${hours}:${minutes}`;
}

function dateInputValue(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function timeInputValue(date, withSeconds = false) {
  const base = `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  return withSeconds ? `${base}:${pad2(date.getSeconds())}` : base;
}

function timeStyleHasSeconds(style) {
  return style === 'hms' || style === 'h12s';
}

/** Keeps the 24h/12h choice from settings and switches only the seconds part. */
function timeStyleWithSeconds(style, withSeconds) {
  const twelveHour = style === 'h12' || style === 'h12s';
  if (twelveHour) return withSeconds ? 'h12s' : 'h12';
  return withSeconds ? 'hms' : 'hm';
}

function parseDateInputValue(value) {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function parseTimeInputValue(value) {
  const match = String(value || '').match(/^(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]), Number(match[3] || 0), 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

function dateFormatLabel(style) {
  return formatDateValue(new Date(), DATE_FORMATS.includes(style) ? style : 'iso');
}

function timeFormatLabel(style) {
  return formatTimeValue(new Date(), TIME_FORMATS.includes(style) ? style : 'hm');
}

function buildHighlightReplacement(text, emoji) {
  let value = String(text ?? '');
  const wrapped = value.match(/^==\s*([\s\S]*?)\s*==$/);
  if (wrapped) value = wrapped[1];
  for (const option of HIGHLIGHT_COLORS) {
    if (option.emoji && value.startsWith(option.emoji)) {
      value = value.slice(option.emoji.length);
      break;
    }
  }
  const body = value || '';
  const prefix = `==${emoji}`;
  return { value: `${prefix}${body}==`, body, bodyStart: prefix.length };
}

function contentTypeConfigFromSettings(settings) {
  const saved = Array.isArray(settings?.contentTypes) ? settings.contentTypes : [];
  const byId = new Map();
  for (const item of saved) {
    const id = String(item?.id || '').trim();
    if (id) byId.set(id, item.enabled !== false);
  }
  const legacyEnabled = {
    text: true,
    table: settings?.enableTableInsertion !== false,
    code: settings?.enableCodeInsertion !== false,
    math: settings?.enableMathInsertion !== false
  };
  const orderedIds = saved.map((item) => String(item?.id || '').trim())
    .filter((id) => CONTENT_TYPE_DEFS.some((def) => def.id === id));
  const result = [];
  const seen = new Set();
  const append = (def, enabled) => {
    if (seen.has(def.id)) return;
    seen.add(def.id);
    result.push({ ...def, enabled });
  };
  for (const id of orderedIds) {
    const def = CONTENT_TYPE_DEFS.find((item) => item.id === id);
    if (def) append(def, byId.get(id) !== false);
  }
  for (const def of CONTENT_TYPE_DEFS) {
    append(def, byId.has(def.id) ? byId.get(def.id) : legacyEnabled[def.id]);
  }
  return result;
}

function syncLegacyContentTypeFlags(settings, config) {
  const byId = new Map((Array.isArray(config) ? config : []).map((item) => [item.id, item.enabled !== false]));
  settings.enableTableInsertion = byId.get('table') !== false;
  settings.enableCodeInsertion = byId.get('code') !== false;
  settings.enableMathInsertion = byId.get('math') !== false;
}

function hasForbiddenCustomInsert(text) {
  const value = String(text || '');
  if (/^[ \t]*>\s*\[!/m.test(value)) return true;
  if (/^[ \t]*:::/m.test(value)) return true;
  if (/\n[ \t]*\n/.test(value)) return true;
  return false;
}

function normalizeCustomFormatAction(item) {
  const id = String(item?.id || '').trim();
  const name = String(item?.name || '').trim();
  if (!id || !name) return null;
  const kind = CUSTOM_FORMAT_KINDS.has(item.kind) ? item.kind : 'insert';
  return {
    id,
    name,
    icon: String(item.icon || 'pencil').trim() || 'pencil',
    commandName: String(item.commandName || '').trim(),
    kind,
    value: kind === 'insert' ? String(item.value ?? '') : '',
    before: kind === 'wrap' ? String(item.before ?? '') : '',
    after: kind === 'wrap' ? String(item.after ?? '') : '',
    placeholder: kind === 'wrap' ? String(item.placeholder ?? '') : '',
    items: kind === 'group'
      ? (Array.isArray(item.items) ? item.items.map((entry) => String(entry)).filter(Boolean) : [])
      : [],
    groupStyle: kind === 'group' && FORMAT_GROUP_STYLES.includes(item.groupStyle) ? item.groupStyle : 'marker',
    custom: true
  };
}

/** Built-in group with the everyday inline formatting actions (restorable from settings). */
function defaultFormatGroupAction() {
  return {
    id: DEFAULT_FORMAT_GROUP_ID,
    name: tr('Форматирование'),
    icon: 'type',
    commandName: '',
    kind: 'group',
    value: '',
    before: '',
    after: '',
    placeholder: '',
    items: [...DEFAULT_FORMAT_GROUP_ITEMS],
    groupStyle: 'marker',
    custom: true
  };
}

/** Create or restore the default group and put it first in the enabled list. */
function ensureDefaultFormatGroup(settings) {
  if (!Array.isArray(settings.customFormatActions)) settings.customFormatActions = [];
  settings.customFormatActions = settings.customFormatActions.filter((item) => item?.id !== DEFAULT_FORMAT_GROUP_ID);
  settings.customFormatActions.unshift(defaultFormatGroupAction());
  const grouped = new Set(DEFAULT_FORMAT_GROUP_ITEMS);
  // Group members are switched off in the main list on purpose: they live in the group,
  // and stay hidden if the group is ever deleted.
  const rest = (Array.isArray(settings.formatActions) ? settings.formatActions : [])
    .filter((item) => item?.id !== DEFAULT_FORMAT_GROUP_ID)
    .map((item) => (grouped.has(item?.id) ? { ...item, enabled: false } : item));
  settings.formatActions = [{ id: DEFAULT_FORMAT_GROUP_ID, enabled: true }, ...rest];
}

/** One look for a group entry, shared by the list menu and the icon grid. */
function applyGroupEntryStyle(el, action) {
  if (!el || action?.kind !== 'group') return;
  const style = FORMAT_GROUP_STYLES.includes(action.groupStyle) ? action.groupStyle : 'marker';
  el.addClass('cl-format-group-entry');
  el.addClass(`cl-gs-${style}`);
}

function getGroupedFormatIds(settings) {
  const result = new Set();
  const customs = Array.isArray(settings?.customFormatActions) ? settings.customFormatActions : [];
  for (const raw of customs) {
    const action = normalizeCustomFormatAction(raw);
    if (action?.kind !== 'group') continue;
    for (const id of action.items || []) result.add(id);
  }
  return result;
}

function getAllFormatActions(settings) {
  const builtins = FORMAT_ACTIONS.map((item) => ({ ...item }));
  const builtinIds = new Set(builtins.map((item) => item.id));
  const customs = (Array.isArray(settings?.customFormatActions) ? settings.customFormatActions : [])
    .map(normalizeCustomFormatAction)
    .filter((item) => item && !builtinIds.has(item.id));
  return [...builtins, ...customs];
}

const TABLE_FORMAT_ACTION_IDS = ['bold', 'italic', 'strikethrough', 'highlightColor', 'inlineCode', 'mathInline', 'clearFormatting', 'link', 'linkAlias', 'webLink', 'image', 'date', 'time', 'clear-cells'];
// These table actions only make sense for a single selected cell: inserting a
// note link, web link or image into several cells at once is ambiguous.
const TABLE_SINGLE_CELL_ACTION_IDS = new Set(['link', 'linkAlias', 'webLink', 'image', 'date', 'time']);

function defaultFormatActions() {
  const grouped = new Set(DEFAULT_FORMAT_GROUP_ITEMS);
  return [
    { id: DEFAULT_FORMAT_GROUP_ID, enabled: true },
    ...FORMAT_ACTIONS.map((item) => ({ id: item.id, enabled: !grouped.has(item.id) }))
  ];
}

function defaultTableFormatActions() {
  return [
    { id: 'bold', enabled: true },
    { id: 'italic', enabled: true },
    { id: 'strikethrough', enabled: true },
    { id: 'highlightColor', enabled: true },
    { id: 'inlineCode', enabled: true },
    { id: 'mathInline', enabled: true },
    { id: 'clearFormatting', enabled: true },
    { id: 'link', enabled: true },
    { id: 'linkAlias', enabled: true },
    { id: 'webLink', enabled: false },
    { id: 'image', enabled: false },
    { id: 'date', enabled: true },
    { id: 'time', enabled: true },
    { id: 'clear-cells', enabled: true }
  ];
}

/**
 * Build a fresh settings object with every current default. Keeping this in
 * one place means "restore all settings" also covers options added later and
 * includes the built-in formatting group, instead of leaving a stale
 * formatActions entry without its matching command.
 */
function createDefaultSettings() {
  const settings = {
    ...DEFAULT_SETTINGS,
    favoriteTypes: [],
    excludedTypes: [],
    contentTypes: DEFAULT_SETTINGS.contentTypes.map((item) => ({ ...item })),
    formatActions: defaultFormatActions(),
    tableFormatActions: defaultTableFormatActions(),
    customFormatActions: [],
    uiState: { settingsSections: {} }
  };
  ensureDefaultFormatGroup(settings);
  syncLegacyContentTypeFlags(settings, settings.contentTypes);
  return settings;
}

function normalizeTableFormatActions(saved) {
  const defaults = defaultTableFormatActions();
  const source = Array.isArray(saved) ? saved : [];
  const byId = new Map(
    source.map((item) => [String(item?.id || ''), item.enabled !== false])
  );
  // Keep the order the user arranged in settings, then append actions that are
  // missing (new actions or leftovers from an older version) in default order.
  const orderedIds = [];
  const seen = new Set();
  for (const item of source) {
    const id = String(item?.id || '');
    if (!TABLE_FORMAT_ACTION_IDS.includes(id) || seen.has(id)) continue;
    seen.add(id);
    orderedIds.push(id);
  }
  for (const item of defaults) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    orderedIds.push(item.id);
  }
  return orderedIds.map((id) => ({
    id,
    enabled: byId.has(id) ? byId.get(id) : defaults.find((item) => item.id === id)?.enabled !== false
  }));
}

function tableFormatDefinitions() {
  const byId = new Map(getAllFormatActions({ customFormatActions: [] }).map((a) => [a.id, a]));
  return TABLE_FORMAT_ACTION_IDS.map((id) => {
    if (id === 'clearFormatting') return { id: 'clearFormatting', name: tr('Очистить форматирование'), icon: 'remove-formatting', kind: 'clearFormatting' };
    if (id === 'clear-cells') return { id: 'clear-cells', name: tr('Очистить содержимое ячеек'), icon: 'eraser', kind: 'clear-cells' };
    return byId.get(id);
  }).filter(Boolean);
}

function formatConfigFromSettings(settings) {
  const definitions = getAllFormatActions(settings);
  const saved = Array.isArray(settings?.formatActions)
    ? settings.formatActions
    : definitions.map((item) => ({ id: item.id, enabled: true }));
  const byId = new Map(saved.map((item) => [item.id, item]));
  return definitions.map((action) => ({
    ...action,
    enabled: byId.get(action.id)?.enabled !== false
  })).sort((a, b) => {
    const ai = saved.findIndex((item) => item.id === a.id);
    const bi = saved.findIndex((item) => item.id === b.id);
    return (ai < 0 ? definitions.length : ai) - (bi < 0 ? definitions.length : bi);
  });
}

function tableFormatConfigFromSettings(settings) {
  const definitions = tableFormatDefinitions();
  const saved = Array.isArray(settings?.tableFormatActions)
    ? settings.tableFormatActions
    : defaultTableFormatActions();
  const byId = new Map(saved.map((item) => [item.id, item]));
  return definitions.map((action) => ({
    ...action,
    enabled: byId.get(action.id)?.enabled !== false
  })).sort((a, b) => {
    const ai = saved.findIndex((item) => item.id === a.id);
    const bi = saved.findIndex((item) => item.id === b.id);
    return (ai < 0 ? definitions.length : ai) - (bi < 0 ? definitions.length : bi);
  });
}

function englishActionName(action) {
  if (action.commandName) return action.commandName;
  if (action.custom) return `Custom ${String(action.id || '').replace(/^custom-/, '')}`;
  return String(action.id || '')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function parseCalloutTypeList(value) {
  const items = Array.isArray(value) ? value : String(value || '').split(',');
  const seen = new Set();
  const result = [];
  for (const raw of items) {
    const type = String(raw || '').trim().toLowerCase();
    if (!type || seen.has(type)) continue;
    seen.add(type);
    result.push(type);
  }
  return result;
}

function trackChildModal(parent, child) {
  if (!parent.childModals) parent.childModals = new Set();
  parent.childModals.add(child);
  const originalClose = child.close.bind(child);
  child.close = () => {
    parent.childModals.delete(child);
    originalClose();
  };
  return child;
}

function hashText(value) {
  const text = String(value ?? '');
  let hash = 2166136261;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function attachDragReorder(handle, row, getTargetId, onReorder) {
  handle.addEventListener('dragstart', (event) => {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', getTargetId());
    row.addClass('is-dragging');
  });
  handle.addEventListener('dragend', () => row.removeClass('is-dragging'));
  row.addEventListener('dragover', (event) => {
    if (!Array.from(event.dataTransfer.types || []).includes('text/plain')) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    row.addClass('is-drag-over');
  });
  row.addEventListener('dragleave', () => row.removeClass('is-drag-over'));
  row.addEventListener('drop', (event) => {
    event.preventDefault();
    row.removeClass('is-drag-over');
    const fromId = event.dataTransfer.getData('text/plain');
    const targetId = getTargetId();
    if (!fromId || !targetId || fromId === targetId) return;
    onReorder(fromId, targetId);
  });
}

function makeId() {
  return `cl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function textPart(text = '') {
  return { kind: 'text', id: makeId(), text };
}

/**
 * Merge text blocks in the order they were selected. Exactly one newline is
 * kept at every junction, so trailing/leading blank lines of adjacent blocks
 * never turn into an empty paragraph or an extra quoted line.
 */
function joinMergeTextValues(values = []) {
  const list = values.map((value) => String(value ?? '').replace(/\r\n?/g, '\n'));
  return list.map((value, index) => {
    let next = value;
    if (index > 0) next = next.replace(/^\n+/, '');
    if (index < list.length - 1) next = next.replace(/\n+$/, '');
    return next;
  }).join('\n');
}

function tablePart(header = [], aligns = [], rows = []) {
  const cols = Math.max(1, header?.length || 0, aligns?.length || 0, ...(rows || []).map((r) => r?.length || 0));
  const normalizedHeader = Array.from({ length: cols }, (_, i) => String(header?.[i] ?? ''));
  const normalizedAligns = Array.from({ length: cols }, (_, i) => {
    const a = aligns?.[i];
    return a === 'left' || a === 'center' || a === 'right' ? a : null;
  });
  const normalizedRows = (rows || []).map((row) => Array.from({ length: cols }, (_, i) => String(row?.[i] ?? '')));
  return { kind: 'table', id: makeId(), header: normalizedHeader, aligns: normalizedAligns, rows: normalizedRows };
}

function codePart(language = '', code = '', fence = null) {
  const savedFence = fence && (fence.char === '`' || fence.char === '~')
    ? { char: fence.char, length: Math.max(3, Number(fence.length) || 3) }
    : null;
  return { kind: 'code', id: makeId(), language: String(language || ''), code: String(code ?? ''), fence: savedFence };
}

function mathPart(formula = '') {
  return { kind: 'math', id: makeId(), formula: String(formula ?? '') };
}

function commentPart(text = '') {
  return { kind: 'comment', id: makeId(), text: String(text ?? '') };
}

function quotePart(text = '') {
  return { kind: 'quote', id: makeId(), text: String(text ?? '') };
}

function calloutPart(type = DEFAULT_TYPE, title = '', fold = 'none', parts = []) {
  return {
    kind: 'callout',
    id: makeId(),
    type: type || DEFAULT_TYPE,
    title: title || '',
    fold: fold || 'none',
    parts
  };
}

function clonePart(part) {
  if (part.kind === 'text') return textPart(part.text);
  if (part.kind === 'table') return tablePart([...(part.header || [])], [...(part.aligns || [])], (part.rows || []).map((r) => [...r]));
  if (part.kind === 'code') return codePart(part.language, part.code, part.fence);
  if (part.kind === 'math') return mathPart(part.formula);
  if (part.kind === 'comment') return commentPart(part.text);
  if (part.kind === 'quote') return quotePart(part.text);
  return calloutPart(part.type, part.title, part.fold, (part.parts || []).map(clonePart));
}

function isContentPart(part) {
  return part?.kind === 'text' || part?.kind === 'table' || part?.kind === 'code' || part?.kind === 'math' || part?.kind === 'comment' || part?.kind === 'quote';
}

function contentParts(node) {
  return (node?.parts || []).filter(isContentPart);
}

/** Content blocks and nested callouts share one ordered content sequence. */
function isSequencePart(part) {
  return isContentPart(part) || part?.kind === 'callout';
}

function sequenceParts(node) {
  return (node?.parts || []).filter(isSequencePart);
}

let cachedCalloutBadgeIcon = null;

/** A universal badge glyph taken from the icon pack bundled with Obsidian. */
function getCalloutBadgeIcon() {
  if (cachedCalloutBadgeIcon) return cachedCalloutBadgeIcon;
  let ids = [];
  try {
    ids = typeof getIconIds === 'function' ? getIconIds() : [];
  } catch (error) { /* icon pack is optional */ }
  const available = new Set(ids.map((id) => String(id).replace(/^lucide-/, '')));
  cachedCalloutBadgeIcon = ['message-square-quote', 'square-quote', 'info']
    .find((name) => available.has(name)) || 'info';
  return cachedCalloutBadgeIcon;
}

function parseMarkdownToCalloutParts(markdown) {
  const normalized = String(markdown || '').replace(/\r\n?/g, '\n');
  if (!normalized.trim()) return [textPart('')];
  // A trailing newline in the selection is a layout detail, not an empty
  // content block. Strip it from the parsing copy only: the modal keeps the
  // full original selection for range checks and saving.
  const text = normalized.replace(/\n+$/, '');
  if (!text.trim()) return [textPart('')];
  const lines = text.split('\n');
  const synthetic = ['> [!note]', ...lines.map((line) => `> ${line}`)];
  const parsed = parseCalloutAt(synthetic, 0, 1);
  const parts = Array.isArray(parsed?.node?.parts) ? parsed.node.parts : [];
  // Guard against any whitespace-only tail the parser may still produce.
  while (parts.length) {
    const last = parts[parts.length - 1];
    if (last?.kind !== 'text' || String(last.text ?? '').trim()) break;
    parts.pop();
  }
  return parts.length ? parts : [textPart(text)];
}

function splitTableRow(line) {
  let value = String(line || '').trim();
  if (value.startsWith('|')) value = value.slice(1);
  if (value.endsWith('|') && !value.endsWith('\\|')) value = value.slice(0, -1);
  const cells = [];
  let current = '';
  let escaped = false;
  for (let i = 0; i < value.length; i++) {
    const ch = value[i];
    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      current += ch;
      continue;
    }
    if (ch === '|') {
      cells.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  cells.push(current.trim());
  return cells.map((cell) => cell.replace(/\\\|/g, '|'));
}

function parseTableAlignCell(cell) {
  const v = String(cell || '').trim();
  if (!/^:?-{3,}:?$/.test(v)) return undefined;
  const left = v.startsWith(':');
  const right = v.endsWith(':');
  if (left && right) return 'center';
  if (right) return 'right';
  if (left) return 'left';
  return null;
}

function isTableSeparatorLine(content) {
  const cells = splitTableRow(content);
  if (cells.length < 1) return false;
  const aligns = cells.map(parseTableAlignCell);
  if (aligns.some((a) => a === undefined)) return false;
  return aligns;
}

function isTableRowLine(content) {
  const value = String(content || '').trim();
  if (!value.includes('|')) return false;
  if (isBlockStart(value) && !value.startsWith('|')) return false;
  return true;
}

function parseMarkdownTable(lines, startLine, baseDepth) {
  const headerQuote = readQuotePrefix(lines[startLine] || '');
  if (headerQuote.depth !== baseDepth) return null;
  if (!isTableRowLine(headerQuote.rest)) return null;
  const nextQuote = readQuotePrefix(lines[startLine + 1] || '');
  if (nextQuote.depth !== baseDepth) return null;
  const aligns = isTableSeparatorLine(nextQuote.rest);
  if (!aligns) return null;
  const header = splitTableRow(headerQuote.rest);
  const cols = Math.max(header.length, aligns.length, 1);
  const normHeader = Array.from({ length: cols }, (_, i) => String(header[i] ?? ''));
  const normAligns = Array.from({ length: cols }, (_, i) => (i < aligns.length ? aligns[i] : null));
  const rows = [];
  let endLine = startLine + 1;
  for (let index = startLine + 2; index < lines.length; index++) {
    const quote = readQuotePrefix(lines[index] || '');
    if (quote.depth !== baseDepth) break;
    if (!quote.rest.trim()) break;
    if (parseCalloutHeader(quote.rest) || getFenceStart(quote.rest)) break;
    if (!isTableRowLine(quote.rest)) break;
    if (isTableSeparatorLine(quote.rest)) break;
    const cells = splitTableRow(quote.rest);
    rows.push(Array.from({ length: cols }, (_, i) => String(cells[i] ?? '')));
    endLine = index;
  }
  return { part: tablePart(normHeader, normAligns, rows), endLine };
}

function escapeTableCell(value) {
  return String(value ?? '').replace(/\r\n?/g, '<br>').replace(/\|/g, '\\|').trim();
}

function serializeTablePart(part) {
  const cols = Math.max(1, part.header?.length || 0, part.aligns?.length || 0, ...(part.rows || []).map((r) => r.length || 0));
  const header = Array.from({ length: cols }, (_, i) => escapeTableCell(part.header?.[i] ?? ''));
  const aligns = Array.from({ length: cols }, (_, i) => {
    const a = part.aligns?.[i];
    if (a === 'center') return ':---:';
    if (a === 'right') return '---:';
    if (a === 'left') return ':---';
    return '---';
  });
  const rows = (part.rows || []).map((row) => Array.from({ length: cols }, (_, i) => escapeTableCell(row?.[i] ?? '')));
  return [
    `| ${header.join(' | ')} |`,
    `| ${aligns.join(' | ')} |`,
    ...rows.map((row) => `| ${row.join(' | ')} |`)
  ];
}

function readQuotePrefix(line, options = {}) {
  let position = 0;
  let depth = 0;
  let leadingIndent = 0;
  let hasUnusualIndent = false;
  let listPrefix = '';

  // Callouts written inside a list start with a marker before the quote:
  // "\t- > [!NOTE]". Keep that marker so the original list nesting survives.
  if (options.allowListPrefix) {
    const marker = String(line || '').match(/^([ \t]*)(?:[-*+]|\d+[.)])[ \t]+(?=>)/);
    if (marker) {
      listPrefix = marker[0];
      position = listPrefix.length;
    }
  }

  while (position < line.length) {
    const indentStart = position;
    while (line[position] === ' ' || line[position] === '\t') position++;
    const indent = position - indentStart;
    if (indent > 3 || line[position] !== '>') {
      position = indentStart;
      break;
    }

    if (depth === 0 && !listPrefix) leadingIndent = indent;
    else if (indent > 0) hasUnusualIndent = true;
    position++;
    if (line[position] === ' ' || line[position] === '\t') position++;
    depth++;
  }

  return {
    depth,
    leadingIndent,
    // Leading indent is a list indent and is preserved on save. This flag is
    // only for unusual indent between quote markers, which is left untouched.
    hasUnusualIndent,
    listPrefix,
    rest: depth > 0 ? line.slice(position) : line
  };
}

function getRawLinePrefix(line) {
  const value = String(line || '');
  const quote = readQuotePrefix(value, { allowListPrefix: true });
  return value.slice(0, Math.max(0, value.length - quote.rest.length));
}

function attachRawLines(part, lines, startLine, endLine, separatorLines = []) {
  const start = Math.max(0, Math.min(startLine, endLine));
  const end = Math.max(start, endLine);
  part.__rawLines = lines.slice(start, end + 1).map((line) => String(line || ''));
  part.__rawPrefix = part.__rawLines.length ? getRawLinePrefix(part.__rawLines[0]) : '';
  part.__rawSeparatorLines = separatorLines.map((line) => String(line || ''));
  return part;
}

function markPartDirty(part) {
  if (!part) return;
  part.__dirty = true;
}

function markSubtreeDirty(node) {
  markPartDirty(node);
  for (const part of node?.parts || []) {
    markPartDirty(part);
    if (part.kind === 'callout') markSubtreeDirty(part);
  }
}

/** Stable fingerprint of everything the serializer can output, excluding raw cache fields. */
function partSignature(part) {
  const data = {};
  for (const [key, value] of Object.entries(part || {})) {
    if (key === 'id' || key.startsWith('__')) continue;
    data[key] = value;
  }
  return JSON.stringify(data);
}

function capturePartSignatures(root) {
  const map = new Map();
  const visit = (part, parentId, index) => {
    map.set(part.id, { signature: partSignature(part), parentId, index });
    if (part.kind !== 'callout') return;
    (part.parts || []).forEach((child, childIndex) => visit(child, part.id, childIndex));
  };
  visit(root, null, 0);
  return map;
}

function parseCalloutHeader(content) {
  const match = String(content || '').match(/^\s{0,3}\[!([^\]\r\n]+)\]([+-]?)(?:[ \t]+(.*))?\s*$/);
  if (!match) return null;
  return {
    type: match[1].trim() || DEFAULT_TYPE,
    fold: match[2] === '+' ? 'open' : match[2] === '-' ? 'closed' : 'none',
    title: match[3] || ''
  };
}

function getFenceStart(content) {
  const match = String(content || '').match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
  if (!match) return null;
  if (match[1][0] === '`' && match[2].includes('`')) return null;
  return { char: match[1][0], length: match[1].length };
}

function isFenceClose(content, fence) {
  const escaped = fence.char === '`' ? '`' : '~';
  const match = String(content || '').match(new RegExp(`^ {0,3}(${escaped}{${fence.length},})[ \\t]*$`));
  return Boolean(match);
}

function chooseCodeFence(code, preferred, language = '') {
  let char = preferred?.char === '~' ? '~' : '`';
  // A backtick fence cannot have backticks in its info string.
  if (char === '`' && String(language || '').includes('`')) char = '~';
  const minLength = Math.max(3, Number(preferred?.length) || 3);
  const value = String(code ?? '').replace(/\r\n?/g, '\n');
  let maxRun = 0;
  for (const match of value.matchAll(char === '`' ? /`+/g : /~+/g)) {
    maxRun = Math.max(maxRun, match[0].length);
  }
  return { char, length: Math.max(minLength, maxRun + 1) };
}

function isBlockStart(content) {
  const value = String(content || '').replace(/^ {0,3}/, '');
  if (!value) return false;
  return /^(?:#{1,6}(?:\s|$)|>|`{3,}|~{3,}|(?:[-+*]|\d+[.)])\s|(?:[-*_]){3,}$|<!--|<\/?(?:div|table|pre|script|style|section|details)\b)/i.test(value);
}

function getFencedLineMask(lines) {
  const mask = new Array(lines.length).fill(false);
  const activeFences = new Map();

  for (let index = 0; index < lines.length; index++) {
    const quote = readQuotePrefix(lines[index] || '');
    for (const [depth] of activeFences) {
      if (quote.depth < depth) activeFences.delete(depth);
    }

    let inside = false;
    for (const [depth, fence] of activeFences) {
      if (quote.depth >= depth) {
        inside = true;
        mask[index] = true;
        if (quote.depth === depth && isFenceClose(quote.rest, fence)) activeFences.delete(depth);
        break;
      }
    }
    if (inside) continue;

    const fence = getFenceStart(quote.rest);
    if (fence) activeFences.set(quote.depth, fence);
  }
  return mask;
}

function isBlankQuotedLine(line, prefix) {
  return line === prefix || line === prefix.trimEnd();
}

function findNextNonBlankQuote(lines, index, baseDepth) {
  let next = index + 1;
  while (next < lines.length) {
    const quote = readQuotePrefix(lines[next] || '', { allowListPrefix: true });
    if (quote.depth >= baseDepth && quote.depth <= baseDepth + 1 && !quote.rest.trim()) {
      next++;
      continue;
    }
    return { index: next, quote };
  }
  return null;
}

function isSeparatorBeforeSibling(lines, index, baseDepth) {
  const next = findNextNonBlankQuote(lines, index, baseDepth);
  return Boolean(next && next.quote.depth === baseDepth && parseCalloutHeader(next.quote.rest));
}

function isSeparatorBeforeChild(lines, index, baseDepth) {
  const next = findNextNonBlankQuote(lines, index, baseDepth);
  return Boolean(next && next.quote.depth === baseDepth + 1 && parseCalloutHeader(next.quote.rest));
}

/**
 * True when the accumulated text still sits inside an unclosed %%comment%%.
 * Obsidian comments may span several lines, so a blank quoted line inside one
 * must not split the text part: the opener and closer would land in different
 * rendered fragments and stop being recognised as a comment.
 */
function textHasOpenComment(textBuffer) {
  let markers = 0;
  for (const rawLine of textBuffer) {
    // Backtick spans hold literal text; %% inside them is not a comment.
    const line = String(rawLine ?? '').replace(/`[^`]*`/g, '');
    markers += (line.match(/%%/g) || []).length;
  }
  return markers % 2 === 1;
}

/**
 * Describes the list that owns the end of the accumulated text, or returns null
 * when the text does not end inside a list. Indented continuation lines keep
 * looking backwards for their marker.
 */
function getOpenListContext(textBuffer) {
  for (let index = textBuffer.length - 1; index >= 0; index--) {
    const line = String(textBuffer[index] ?? '');
    if (!line.trim()) continue;
    const marker = line.match(/^([ \t]*)(?:([-+*])|(\d+)([.)]))[ \t]+/);
    if (marker) {
      // CommonMark list identity depends on the bullet character or ordered-list
      // delimiter. A blank line between different list kinds starts a new block;
      // treating every marker as interchangeable swallowed separate editor parts.
      const markerType = marker[2] ? `bullet:${marker[2]}` : `ordered:${marker[4]}`;
      return { indent: marker[1].length, contentIndent: marker[0].length, markerType };
    }
    // An indented non-marker line can be the continuation of a list item.
    if (/^[ \t]{2,}\S/.test(line)) continue;
    return null;
  }
  return null;
}

/**
 * True when the next source line continues the list stored in textBuffer:
 * another marker at the same or deeper level, or an indented continuation.
 */
function textContinuesList(textBuffer, nextRest) {
  const context = getOpenListContext(textBuffer);
  if (!context) return false;
  const value = String(nextRest ?? '');
  const marker = value.match(/^([ \t]*)(?:([-+*])|(\d+)([.)]))[ \t]+/);
  if (marker) {
    const indent = marker[1].length;
    if (indent > context.indent) return true;
    if (indent < context.indent) return false;
    const markerType = marker[2] ? `bullet:${marker[2]}` : `ordered:${marker[4]}`;
    return markerType === context.markerType;
  }
  const indent = (value.match(/^[ \t]*/) || [''])[0].length;
  return Boolean(value.trim()) && indent >= context.contentIndent;
}

/**
 * Decides whether a blank quoted line belongs to the current text block.
 * Ordinary prose still splits into separate paragraphs; loose lists, quotes
 * with several paragraphs and multi-line Obsidian comments stay in one part
 * so the rendered Markdown keeps its structure.
 */
function shouldKeepBlankInTextPart(lines, index, baseDepth, textBuffer) {
  if (!textBuffer.length) return false;
  if (textHasOpenComment(textBuffer)) return true;

  const next = findNextNonBlankQuote(lines, index, baseDepth);
  if (!next || next.quote.depth < baseDepth) return false;

  let lastLine = '';
  for (let offset = textBuffer.length - 1; offset >= 0; offset--) {
    if (String(textBuffer[offset] ?? '').trim()) {
      lastLine = String(textBuffer[offset]);
      break;
    }
  }
  if (!lastLine) return false;

  // A nested blockquote ("quote > quote") keeps its paragraphs in one quote.
  if (/^[ \t]*>/.test(lastLine) && next.quote.depth > baseDepth) return true;

  const nextRest = next.quote.depth === baseDepth
    ? next.quote.rest
    : `${'> '.repeat(next.quote.depth - baseDepth)}${next.quote.rest}`;
  return textContinuesList(textBuffer, nextRest);
}

/** Continuation indent used by a callout written after a list marker. */
function calloutBodyIndent(lines, startLine, baseDepth, headerPrefix) {
  if (!headerPrefix) {
    const first = readQuotePrefix(lines[startLine] || '');
    return String(lines[startLine] || '').slice(0, first.leadingIndent);
  }
  const markerIndent = (headerPrefix.match(/^[ \t]*/) || [''])[0];
  const markerText = headerPrefix.slice(markerIndent.length);
  const fallback = `${markerIndent}${' '.repeat(markerText.length)}`;
  for (let index = startLine + 1; index < lines.length; index++) {
    const quote = readQuotePrefix(lines[index] || '');
    if (quote.depth > baseDepth) continue;
    if (quote.depth < baseDepth || quote.leadingIndent === 0) break;
    return String(lines[index] || '').slice(0, quote.leadingIndent);
  }
  return fallback;
}

/**
 * Parses one callout. A callout ends when its blockquote level ends or when
 * another callout header appears at the same quote depth (a sibling).
 * The latter case is important for notes containing many sibling callouts.
 */
function parseCalloutAt(lines, startLine, baseDepth) {
  const first = readQuotePrefix(lines[startLine] || '', { allowListPrefix: true });
  if (first.depth !== baseDepth) return null;
  const header = parseCalloutHeader(first.rest);
  if (!header) return null;
  const headerPrefix = first.listPrefix || '';
  const leadingIndent = calloutBodyIndent(lines, startLine, baseDepth, headerPrefix);

  const node = calloutPart(header.type, header.title, header.fold, []);
  let textBuffer = [];
  let endLine = startLine;
  let paragraphOpen = false;
  let pendingBlankLines = 0;
  let textStartLine = -1;
  let textSeparatorLines = [];
  let hasUnusualIndent = first.hasUnusualIndent;

  const flushText = () => {
    if (textBuffer.length > 0) {
      const part = textPart(textBuffer.join('\n'));
      attachRawLines(part, lines, textStartLine >= 0 ? textStartLine : endLine, endLine, textSeparatorLines);
      node.parts.push(part);
      textBuffer = [];
      textStartLine = -1;
      textSeparatorLines = [];
    }
  };

  const blankLinesBefore = (index) => lines.slice(Math.max(startLine + 1, index - pendingBlankLines), index);

  for (let index = startLine + 1; index < lines.length; index++) {
    const line = lines[index] || '';
    const quote = readQuotePrefix(line);

    if (quote.depth >= baseDepth && quote.depth <= baseDepth + 1 && quote.hasUnusualIndent && parseCalloutHeader(quote.rest)) {
      hasUnusualIndent = true;
    }

    if (quote.depth < baseDepth) {
      // A callout header at a parent level is never a lazy continuation of this child.
      // List callouts hide their quote marker behind a list marker, so re-read
      // the line with that marker enabled before deciding to break.
      const parentCallout = readQuotePrefix(line, { allowListPrefix: true });
      if (parentCallout.depth <= baseDepth && parseCalloutHeader(parentCallout.rest)) break;
      // CommonMark allows lazy continuation only for an open paragraph.
      if (line.trim() && paragraphOpen && !isBlockStart(line)) {
        textBuffer.push(line);
        endLine = index;
        continue;
      }
      break;
    }

    if (quote.depth === baseDepth) {
      if (parseCalloutHeader(quote.rest)) break;
      if (!quote.rest.trim()) {
        if (isSeparatorBeforeSibling(lines, index, baseDepth)) break;
        // Blank lines around a nested callout belong to that boundary. Keep them
        // as separators instead of dropping them, otherwise dirtying a neighbour
        // silently collapses the blank line.
        if (isSeparatorBeforeChild(lines, index, baseDepth)
          || (!textBuffer.length && node.parts[node.parts.length - 1]?.kind === 'callout')) {
          pendingBlankLines++;
          endLine = index;
          continue;
        }
        // Loose lists, multi-paragraph blockquotes and comments spanning a
        // blank line belong to one text block. Splitting them would restart
        // numbering, break the quote border and hide the comment's closing %%.
        if (shouldKeepBlankInTextPart(lines, index, baseDepth, textBuffer)) {
          textBuffer.push('');
          pendingBlankLines = 0;
          paragraphOpen = false;
          endLine = index;
          continue;
        }
        // A blank quoted line separates two paragraphs of this callout.
        // The serializer writes one blank line between paragraphs, so only
        // additional consecutive blanks need to be stored inside the next part.
        flushText();
        pendingBlankLines++;
        paragraphOpen = false;
        endLine = index;
        continue;
      }

      const openedFence = getFenceStart(quote.rest);
      const table = parseMarkdownTable(lines, index, baseDepth);
      if (table) {
        const separatorLines = blankLinesBefore(index);
        flushText();
        paragraphOpen = false;
        pendingBlankLines = 0;
        attachRawLines(table.part, lines, index, table.endLine, separatorLines);
        node.parts.push(table.part);
        endLine = table.endLine;
        index = table.endLine;
        continue;
      }

      if (openedFence) {
        const separatorLines = blankLinesBefore(index);
        flushText();
        paragraphOpen = false;
        pendingBlankLines = 0;
        const lang = String(quote.rest || '').replace(/^ {0,3}(?:`{3,}|~{3,})/, '').trim();
        const codeStartLine = index;
        const codeLines = [];
        let fenceEnd = index;
        for (let fi = index + 1; fi < lines.length; fi++) {
          const fq = readQuotePrefix(lines[fi] || '');
          if (fq.depth < baseDepth) { fenceEnd = fi - 1; break; }
          const frest = fq.depth === baseDepth ? fq.rest : `${'> '.repeat(fq.depth - baseDepth)}${fq.rest}`;
          if (fq.depth === baseDepth && isFenceClose(fq.rest, openedFence)) {
            fenceEnd = fi;
            index = fi;
            break;
          }
          codeLines.push(frest);
          fenceEnd = fi;
          if (fi === lines.length - 1) index = fi;
        }
        if (fenceEnd !== index) index = fenceEnd;
        const code = codePart(lang, codeLines.join('\n'), openedFence);
        attachRawLines(code, lines, codeStartLine, index, separatorLines);
        node.parts.push(code);
        endLine = index;
        continue;
      }

      const mathOpen = String(quote.rest || '').match(/^\s*\$\$\s*(.*)$/);
      if (mathOpen) {
        const separatorLines = blankLinesBefore(index);
        const mathStartLine = index;
        flushText();
        paragraphOpen = false;
        pendingBlankLines = 0;
        const firstContent = mathOpen[1] || '';
        const mathLines = [];
        let mathEnd = index;
        const inlineClose = firstContent.match(/^(.*)\$\$\s*$/);
        if (firstContent && inlineClose) {
          mathLines.push(inlineClose[1]);
        } else {
          if (firstContent) mathLines.push(firstContent);
          let closed = false;
          for (let mi = index + 1; mi < lines.length; mi++) {
            const mq = readQuotePrefix(lines[mi] || '');
            if (mq.depth < baseDepth) { mathEnd = mi - 1; break; }
            const mrest = mq.depth === baseDepth ? mq.rest : `${'> '.repeat(mq.depth - baseDepth)}${mq.rest}`;
            const closeMatch = String(mrest || '').match(/^(.*)\$\$\s*$/);
            if (closeMatch) {
              if (closeMatch[1] !== '') mathLines.push(closeMatch[1]);
              mathEnd = mi;
              index = mi;
              closed = true;
              break;
            }
            mathLines.push(mrest);
            mathEnd = mi;
            if (mi === lines.length - 1) { index = mi; }
          }
          if (!closed && mathEnd !== index) index = mathEnd;
        }
        const math = mathPart(mathLines.join('\n'));
        attachRawLines(math, lines, mathStartLine, index, separatorLines);
        node.parts.push(math);
        endLine = index;
        paragraphOpen = false;
        continue;
      }

      if (textStartLine < 0) {
        const extra = pendingBlankLines > 1 ? pendingBlankLines - 1 : 0;
        textStartLine = index - extra;
        textSeparatorLines = blankLinesBefore(index).slice(0, pendingBlankLines > 1 ? 1 : pendingBlankLines);
      }
      if (pendingBlankLines > 1) {
        for (let extra = 1; extra < pendingBlankLines; extra++) textBuffer.push('');
      }
      pendingBlankLines = 0;
      textBuffer.push(quote.rest);
      endLine = index;

      if (!quote.rest.trim() || isBlockStart(quote.rest)) paragraphOpen = false;
      else paragraphOpen = true;
      continue;
    }

    if (quote.depth === baseDepth + 1) {
      if (!quote.rest.trim()) {
        if (isSeparatorBeforeChild(lines, index, baseDepth) || node.parts[node.parts.length - 1]?.kind === 'callout') {
          continue;
        }
      }
      const childHeader = parseCalloutHeader(quote.rest);
      if (childHeader) {
        const separatorLines = blankLinesBefore(index);
        flushText();
        const child = parseCalloutAt(lines, index, baseDepth + 1);
        if (child) {
          child.node.sourceRange = {
            startLine: child.startLine,
            endLine: child.endLine,
            quoteDepth: child.baseDepth,
            hasUnusualIndent: Boolean(child.node.sourceRange?.hasUnusualIndent),
            headerPrefix: child.headerPrefix,
            leadingIndent: child.leadingIndent
          };
          attachRawLines(child.node, lines, child.startLine, child.endLine, separatorLines);
          pendingBlankLines = 0;
          node.parts.push(child.node);
          if (child.node.sourceRange?.hasUnusualIndent) hasUnusualIndent = true;
          endLine = child.endLine;
          index = child.endLine;
          paragraphOpen = false;
          continue;
        }
      }
    }

    // A nested blockquote that is not a callout remains ordinary Markdown.
    if (textStartLine < 0) {
      const extra = pendingBlankLines > 1 ? pendingBlankLines - 1 : 0;
      textStartLine = index - extra;
      textSeparatorLines = blankLinesBefore(index).slice(0, pendingBlankLines > 1 ? 1 : pendingBlankLines);
    }
    if (pendingBlankLines > 1) {
      for (let extra = 1; extra < pendingBlankLines; extra++) textBuffer.push('');
    }
    pendingBlankLines = 0;
    textBuffer.push(`${'> '.repeat(quote.depth - baseDepth)}${quote.rest}`);
    endLine = index;
    paragraphOpen = false;
  }

  if (pendingBlankLines > 0) {
    if (textStartLine < 0) textStartLine = endLine - pendingBlankLines + 1;
    textSeparatorLines = blankLinesBefore(endLine + 1).slice(0, 1);
    for (let extra = 0; extra < pendingBlankLines; extra++) textBuffer.push('');
  }
  flushText();
  node.sourceRange = { startLine, endLine, quoteDepth: baseDepth, hasUnusualIndent, headerPrefix, leadingIndent };
  return { node, startLine, endLine, baseDepth, headerPrefix, leadingIndent };
}

function findCalloutAt(source, cursorLine) {
  const lines = String(source || '').split('\n');
  const fencedLines = getFencedLineMask(lines);

  // The nearest preceding callout header is the deepest possible candidate.
  // If its parsed range does not contain the cursor, continue upward to its parent.
  for (let index = Math.min(cursorLine, lines.length - 1); index >= 0; index--) {
    if (fencedLines[index]) continue;
    const quote = readQuotePrefix(lines[index] || '', { allowListPrefix: true });
    if (quote.depth < 1 || !parseCalloutHeader(quote.rest)) continue;

    const parsed = parseCalloutAt(lines, index, quote.depth);
    if (parsed && cursorLine >= parsed.startLine && cursorLine <= parsed.endLine) return parsed;
  }
  return null;
}

function collectCalloutHeaderOffsets(sourceText) {
  const lines = String(sourceText || '').split('\n');
  const fencedLines = getFencedLineMask(lines);
  const offsets = [];
  for (let index = 0; index < lines.length; index++) {
    if (fencedLines[index]) continue;
    const quote = readQuotePrefix(lines[index] || '', { allowListPrefix: true });
    if (quote.depth > 0 && parseCalloutHeader(quote.rest)) offsets.push(index);
  }
  return offsets;
}

function serializeCallout(node, parentQuoteDepth = 0, indentPrefix = '', headerPrefix = '') {
  const quotePrefix = '> '.repeat(parentQuoteDepth + 1);
  const prefix = `${indentPrefix}${quotePrefix}`;
  const parentBlank = prefix.trimEnd();
  const rawPrefixMatches = (part) => String(part.__rawPrefix || '').trimEnd() === prefix.trimEnd();
  const isBlank = (line) => isBlankQuotedLine(line, prefix);
  // Keep an untouched callout byte-for-byte as it appeared in the note.
  // Moving a callout marks it dirty, so a changed nesting level never reuses raw lines.
  if (!headerPrefix && node.__rawLines && !node.__dirty && rawPrefixMatches(node)) {
    return node.__rawLines.join('\n');
  }
  const fold = node.fold === 'open' ? '+' : node.fold === 'closed' ? '-' : '';
  const type = String(node.type || DEFAULT_TYPE).trim().replace(/[\]\r\n]/g, '') || DEFAULT_TYPE;
  const title = String(node.title || '').replace(/[\r\n]/g, ' ');
  const output = [`${headerPrefix || indentPrefix}${quotePrefix}[!${type}]${fold}${title ? ` ${title}` : ''}`];
  const parts = node.parts || [];
  const separatorLinesOf = (part) => Array.isArray(part?.__rawSeparatorLines) ? part.__rawSeparatorLines : [];
  const hasSavedSeparators = (part) => Array.isArray(part.__rawSeparatorLines);
  const isRawPart = (part) => Boolean(part.__rawLines && !part.__dirty && rawPrefixMatches(part));
  const countBlanks = (lines) => lines.reduce((total, line) => total + (isBlank(line) ? 1 : 0), 0);
  const trailingBlanks = () => {
    let total = 0;
    for (let index = output.length - 1; index >= 0; index--) {
      if (!isBlank(output[index])) break;
      total++;
    }
    return total;
  };
  // Every part owns the blank lines that precede it. A single helper adds them
  // once, so a dirty block can no longer emit its own trailing blank and then
  // repeat the same blank as the next part's saved separator.
  const ensureLeadingBlanks = (part, index) => {
    const blankOnlyRaw = part.__rawLines && isRawPart(part)
      && part.__rawLines.every((line) => isBlank(line));
    if (blankOnlyRaw) return;
    // A parsed text part that is only blank lines stores the same blank line
    // both as a separator and as its value; its value already renders it.
    const blankOnlyText = part.kind === 'text' && hasSavedSeparators(part)
      && String(part.text || '').split('\n').every((line) => line === '');
    if (blankOnlyText) return;
    // Child callouts are always separated from their neighbours by one blank
    // line, matching how the parser normalises nested callout boundaries.
    const childAdjacent = index > 0 && (part.kind === 'callout' || parts[index - 1]?.kind === 'callout');
    let required = childAdjacent ? 1 : 0;
    if (part.kind !== 'text' && !hasSavedSeparators(part)) required = Math.max(required, 1);
    const saved = countBlanks(separatorLinesOf(part));
    const target = Math.max(saved, required);
    const trailing = trailingBlanks();
    let missing = target - trailing;
    if (missing <= 0) return;
    // Prefer the separator exactly as it was written ("> > " keeps its space),
    // but skip the blank lines that the previous part already produced.
    const savedBlankLines = separatorLinesOf(part).filter((line) => isBlank(line));
    let skip = Math.min(trailing, savedBlankLines.length);
    for (const line of savedBlankLines) {
      if (skip > 0) { skip--; continue; }
      if (missing <= 0) break;
      output.push(line);
      missing--;
    }
    while (missing > 0) {
      output.push(parentBlank);
      missing--;
    }
  };
  // A text block that starts with 4+ spaces or a tab needs a blank line after the header,
  // otherwise Markdown reads it as a continuation of the title instead of an indented code block.
  if (parts[0]?.kind === 'text' && /^( {4}|\t)/.test(String(parts[0].text || ''))) output.push(parentBlank);

  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    ensureLeadingBlanks(part, index);
    if (isRawPart(part)) {
      for (const line of part.__rawLines) output.push(line);
      continue;
    }
    if (part.kind === 'text') {
      const value = String(part.text || '').replace(/\r\n?/g, '\n');
      const blankOnlyValue = value.split('\n').every((line) => line === '');
      if (!blankOnlyValue && parts[index - 1]?.kind === 'text' && !isBlank(output[output.length - 1])) output.push(parentBlank);
      for (const line of value.split('\n')) {
        // Keep blank quoted lines as ">" instead of adding a trailing space.
        output.push(line === '' ? prefix.trimEnd() : `${prefix}${line}`);
      }
      continue;
    }

    if (part.kind === 'table') {
      for (const line of serializeTablePart(part)) output.push(`${prefix}${line}`);
      continue;
    }

    if (part.kind === 'code') {
      const lang = String(part.language || '').trim();
      const code = String(part.code || '').replace(/\r\n?/g, '\n');
      const fenceSpec = chooseCodeFence(code, part.fence, lang);
      const fence = fenceSpec.char.repeat(fenceSpec.length);
      output.push(`${prefix}${fence}${lang ? lang : ''}`);
      for (const line of code.split('\n')) output.push(`${prefix}${line}`);
      output.push(`${prefix}${fence}`);
      continue;
    }

    if (part.kind === 'math') {
      const formula = String(part.formula || '').replace(/\r\n?/g, '\n');
      output.push(`${prefix}$$`);
      if (formula) for (const line of formula.split('\n')) output.push(`${prefix}${line}`);
      output.push(`${prefix}$$`);
      continue;
    }

    if (part.kind === 'comment') {
      const value = String(part.text || '').replace(/\r\n?/g, '\n');
      const lines = value.split('\n');
      if (lines.length <= 1) {
        output.push(`${prefix}%%${value}%%`);
      } else {
        output.push(`${prefix}%%`);
        for (const line of lines) output.push(`${prefix}${line}`);
        output.push(`${prefix}%%`);
      }
      continue;
    }

    if (part.kind === 'quote') {
      const value = String(part.text || '').replace(/\r\n?/g, '\n');
      for (const line of value.split('\n')) output.push(`${prefix}> ${line}`);
      continue;
    }

    if (part.kind === 'callout') {
      output.push(serializeCallout(part, parentQuoteDepth + 1, indentPrefix));
    }
  }

  return output.join('\n');
}
function findPart(root, targetId, owner = null, index = -1) {
  if (root.id === targetId) return { part: root, owner, index, isRoot: !owner };
  for (let i = 0; i < (root.parts || []).length; i++) {
    const part = root.parts[i];
    if (part.id === targetId) return { part, owner: root, index: i, isRoot: false };
    if (part.kind === 'callout') {
      const found = findPart(part, targetId, root, i);
      if (found) return found;
    }
  }
  return null;
}

/** IDs are the keys of every selection/history map, so duplicates are unsafe. */
function ensureUniqueTreeIds(root) {
  const seen = new Set([root.id]);
  const visit = (node) => {
    for (const part of node.parts || []) {
      if (seen.has(part.id)) part.id = makeId();
      seen.add(part.id);
      if (part.kind === 'callout') visit(part);
    }
  };
  visit(root);
  return root;
}

function directText(node) {
  return (node.parts || []).filter((part) => part.kind === 'text').map((part) => part.text || '').join(' ');
}

function isTablePart(part) {
  return part?.kind === 'table';
}

function tableSize(part) {
  const cols = Math.max(part?.header?.length || 0, part?.aligns?.length || 0, ...(part?.rows || []).map((r) => r?.length || 0));
  const rows = (part?.rows || []).length;
  return { cols, rows };
}

function tableToMarkdown(part) {
  return serializeTablePart(part).join('\n');
}

function stripMarkdownPreview(value) {
  return String(value || '')
    .replace(/!\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, tr('изображение: $1'))
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, '$2 || $1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, tr('изображение $1'))
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/[`*_~>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getTreeCounts(node) {
  let callouts = 1;
  let contentBlocks = 0;
  for (const part of node.parts || []) {
    if (part.kind === 'text' || part.kind === 'table' || part.kind === 'code' || part.kind === 'math' || part.kind === 'comment' || part.kind === 'quote') contentBlocks++;
    else if (part.kind === 'callout') {
      const nested = getTreeCounts(part);
      callouts += nested.callouts;
      contentBlocks += nested.contentBlocks;
    }
  }
  return { callouts, contentBlocks };
}

function adjacentCallout(parts = [], index, direction) {
  if (!Number.isFinite(index) || index < 0) return null;
  if (direction < 0) {
    for (let i = index - 1; i >= 0; i--) {
      if (parts[i]?.kind === 'callout') return parts[i];
    }
    return null;
  }
  for (let i = index + 1; i < parts.length; i++) {
    if (parts[i]?.kind === 'callout') return parts[i];
  }
  return null;
}

function getThemeCalloutStyle(type) {
  if (TYPE_STYLE_CACHE.has(type)) return TYPE_STYLE_CACHE.get(type);
  let result = { color: '', icon: '' };
  try {
    const probe = document.createElement('div');
    probe.className = 'callout';
    probe.setAttribute('data-callout', type);
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    probe.style.pointerEvents = 'none';
    const styleHost = document.querySelector('.markdown-reading-view, .markdown-preview-view') || document.body;
    styleHost.appendChild(probe);
    const computed = getComputedStyle(probe);
    result.color = computed.getPropertyValue('--callout-color').trim();
    result.icon = computed.getPropertyValue('--callout-icon').trim().replace(/^['"]|['"]$/g, '');
    probe.remove();
  } catch (error) {
    // A CSS snippet may still provide metadata even when a computed style is unavailable.
  }
  TYPE_STYLE_CACHE.set(type, result);
  return result;
}

function normalizeCalloutColor(value) {
  const color = String(value || '').trim();
  if (!color) return '';
  // Obsidian versions before 1.13 commonly used comma-delimited RGB tuples.
  const commaTuple = color.match(/^\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})(?:\s*,\s*([\d.]+))?\s*$/);
  if (commaTuple) {
    const [, r, g, b, alpha] = commaTuple;
    return alpha ? `rgb(${r} ${g} ${b} / ${alpha})` : `rgb(${r} ${g} ${b})`;
  }
  const spaceTuple = color.match(/^\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*$/);
  if (spaceTuple) return `rgb(${spaceTuple[1]} ${spaceTuple[2]} ${spaceTuple[3]})`;
  return color;
}

function normalizeCalloutIcon(value, fallback = 'message-square') {
  const icon = String(value || '').trim().replace(/^['"]|['"]$/g, '');
  if (!icon) return fallback;
  if (icon.toLowerCase() === 'transparent' || icon.toLowerCase() === 'none') return '';
  if (icon.startsWith('lucide-')) return icon.slice('lucide-'.length);
  if (/^[a-z0-9-]+$/i.test(icon)) return icon;
  // SVG/custom CSS icon strings cannot be passed to Obsidian's setIcon helper.
  return fallback;
}

function getTypeDefinition(type) {
  const known = TYPE_LOOKUP.get(type);
  const discovered = TYPE_DISCOVERED_STYLES.get(type) || {};
  const live = getThemeCalloutStyle(type);
  const iconValue = live.icon || discovered.icon || '';
  const iconFallback = known?.icon || 'message-square';
  return {
    type,
    label: known?.label || discovered.label || type,
    icon: normalizeCalloutIcon(iconValue, iconFallback),
    color: normalizeCalloutColor(live.color || discovered.color || ''),
    sources: discovered.sources || []
  };
}

function getCalloutColor(type) {
  const fallbacks = {
    note: 'var(--callout-color, var(--interactive-accent))',
    info: 'var(--callout-color, var(--color-blue))',
    warning: 'var(--callout-color, var(--color-orange))',
    danger: 'var(--callout-color, var(--color-red))',
    success: 'var(--callout-color, var(--color-green))',
    tip: 'var(--callout-color, var(--color-green))',
    question: 'var(--callout-color, var(--color-purple))',
    example: 'var(--callout-color, var(--color-cyan))',
    quote: 'var(--callout-color, var(--text-muted))'
  };
  const discovered = TYPE_DISCOVERED_STYLES.get(type) || {};
  const computed = getThemeCalloutStyle(type).color;
  return normalizeCalloutColor(computed || discovered.color || '') || fallbacks[type] || 'var(--interactive-accent)';
}

function setTypeIcon(element, type) {
  const resolved = type || DEFAULT_TYPE;
  const info = getTypeDefinition(resolved);
  element.empty();
  element.style.setProperty('--cl-type-color', getCalloutColor(resolved));
  if (info.icon) setIcon(element, info.icon);
}

function stripCssComments(css) {
  let output = '';
  let quote = '';
  let escaped = false;
  for (let i = 0; i < String(css || '').length; i++) {
    const char = css[i];
    const next = css[i + 1];
    if (quote) {
      output += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      output += char;
      continue;
    }
    if (char === '/' && next === '*') {
      i += 2;
      while (i < css.length && !(css[i] === '*' && css[i + 1] === '/')) {
        if (css[i] === '\n') output += '\n';
        i++;
      }
      i++;
      continue;
    }
    output += char;
  }
  return output;
}

function getCssBlocks(css) {
  const source = stripCssComments(css);
  const stack = [];
  const blocks = [];
  let statementStart = 0;
  let quote = '';
  let escaped = false;
  let parenDepth = 0;
  let bracketDepth = 0;

  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") { quote = char; continue; }
    if (char === '(') { parenDepth++; continue; }
    if (char === ')') { parenDepth = Math.max(0, parenDepth - 1); continue; }
    if (char === '[') { bracketDepth++; continue; }
    if (char === ']') { bracketDepth = Math.max(0, bracketDepth - 1); continue; }
    if (parenDepth || bracketDepth) continue;

    if (char === '{') {
      stack.push({ selector: source.slice(statementStart, i).trim(), bodyStart: i + 1 });
      statementStart = i + 1;
    } else if (char === '}') {
      const block = stack.pop();
      if (block) blocks.push({ selector: block.selector, body: source.slice(block.bodyStart, i) });
      statementStart = i + 1;
    } else if (char === ';' && stack.length === 0) {
      statementStart = i + 1;
    }
  }
  return blocks;
}

function parseTopLevelCssDeclarations(body) {
  const declarations = new Map();
  let chunk = '';
  let quote = '';
  let escaped = false;
  let parenDepth = 0;
  let braceDepth = 0;
  const chunks = [];
  for (let i = 0; i < body.length; i++) {
    const char = body[i];
    if (quote) {
      chunk += char;
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") { quote = char; chunk += char; continue; }
    if (char === '(') { parenDepth++; chunk += char; continue; }
    if (char === ')') { parenDepth = Math.max(0, parenDepth - 1); chunk += char; continue; }
    if (char === '{') { braceDepth++; chunk = ''; continue; }
    if (char === '}') { braceDepth = Math.max(0, braceDepth - 1); chunk = ''; continue; }
    if (char === ';' && parenDepth === 0 && braceDepth === 0) { chunks.push(chunk); chunk = ''; continue; }
    if (braceDepth === 0) chunk += char;
  }
  if (chunk.trim()) chunks.push(chunk);
  for (const item of chunks) {
    const colon = item.indexOf(':');
    if (colon < 0) continue;
    const property = item.slice(0, colon).trim().toLowerCase();
    if (property === '--callout-color' || property === '--callout-icon') {
      declarations.set(property, item.slice(colon + 1).trim());
    }
  }
  return declarations;
}

function parseCssCalloutDefinitions(css, sourceName) {
  const results = [];
  const attributePattern = /\[\s*data-callout\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\]\s]+))\s*(?:i)?\s*\]/gi;
  for (const block of getCssBlocks(css)) {
    if (!block.selector || !block.selector.includes('data-callout')) continue;
    const declarations = parseTopLevelCssDeclarations(block.body);
    const color = declarations.get('--callout-color') || '';
    const icon = declarations.get('--callout-icon') || '';
    const ids = new Set();
    let match;
    attributePattern.lastIndex = 0;
    while ((match = attributePattern.exec(block.selector)) !== null) {
      const id = String(match[1] || match[2] || match[3] || '').trim();
      if (id && /^[a-z0-9_-]+$/i.test(id)) ids.add(id.toLowerCase());
    }
    for (const id of ids) {
      results.push({
        type: id,
        color: normalizeCalloutColor(color),
        icon: String(icon || '').trim().replace(/^['"]|['"]$/g, ''),
        source: sourceName
      });
    }
  }
  return results;
}

function toCssColorFromManager(callout, api) {
  try {
    const parsed = api?.getColor?.(callout);
    if (parsed && typeof parsed.r === 'number' && typeof parsed.g === 'number' && typeof parsed.b === 'number') {
      return `rgb(${parsed.r} ${parsed.g} ${parsed.b})`;
    }
  } catch (error) {
    // Preserve the raw API value below.
  }
  return normalizeCalloutColor(callout?.color || '');
}

async function listCssSnippetFiles(app) {
  const configDir = app.vault.configDir || '.obsidian';
  const root = `${configDir.replace(/\\/g, '/')}/snippets`;
  const files = [];
  const visited = new Set();
  const walk = async (folder) => {
    if (visited.has(folder)) return;
    visited.add(folder);
    let listing;
    try { listing = await app.vault.adapter.list(folder); } catch (error) { return; }
    for (const file of listing.files || []) {
      if (/\.css$/i.test(file)) files.push(file);
    }
    for (const subfolder of listing.folders || []) await walk(subfolder);
  };
  await walk(root);
  return files.sort((a, b) => a.localeCompare(b));
}

function applyIndentGuideClass(app, el) {
  if (!el) return;
  const enabled = app?.vault?.getConfig?.('showIndentGuide') !== false;
  el.toggleClass('show-indentation-guide', enabled);
}

/**
 * Task checkboxes in rendered previews are display-only. Keep them out of the
 * modal tab order so Obsidian's focus trap cannot jump to the first task when
 * a toolbar button is pressed. The final preview also disables them fully.
 */
function preparePreviewCheckboxes(container, { disable = false } = {}) {
  if (!container) return;
  container.querySelectorAll('input[type="checkbox"]').forEach((input) => {
    input.tabIndex = -1;
    if (disable) {
      input.disabled = true;
      input.setAttribute('disabled', '');
    }
  });
  if (container.dataset.clCheckboxFocusGuard === '1') return;
  container.dataset.clCheckboxFocusGuard = '1';
  container.addEventListener('focusin', (event) => {
    const target = event.target;
    if (target?.matches?.('input[type="checkbox"]')) {
      target.tabIndex = -1;
      target.blur();
    }
  });
}

class CalloutComposerModal extends Modal {
  constructor(plugin, editor, mode, options = {}) {
    super(plugin.app);
    this.plugin = plugin;
    this.editor = editor;
    this.mode = mode;
    this.sourcePath = options.sourcePath || plugin.app.workspace.getActiveFile()?.path || '';
    const initialParts = Array.isArray(options.initialParts)
      ? options.initialParts.map(clonePart)
      : (options.selectedText ? [textPart(options.selectedText)] : []);
    this.root = ensureUniqueTreeIds(options.root || calloutPart(
      plugin.settings.defaultType || DEFAULT_TYPE,
      '',
      'none',
      initialParts
    ));
    this.baselineSignatures = capturePartSignatures(this.root);
    this.selectedId = this.root.id;
    this.sourceSnapshot = editor.getValue();
    this.range = options.range || null;
    this.originalRangeText = options.originalRangeText != null
      ? options.originalRangeText
      : (this.range ? editor.getRange(this.range.from, this.range.to) : null);
    this.anchorBefore = '';
    this.anchorAfter = '';
    this.insertAnchorBefore = '';
    this.insertAnchorAfter = '';
    if (this.range && this.originalRangeText !== null) {
      const start = this.getSourceOffset(this.range.from, this.sourceSnapshot);
      const end = this.getSourceOffset(this.range.to, this.sourceSnapshot);
      this.anchorBefore = this.sourceSnapshot.slice(Math.max(0, start - 160), start);
      this.anchorAfter = this.sourceSnapshot.slice(end, end + 160);
    } else if (!this.range) {
      const cursor = editor.getCursor();
      const offset = this.getSourceOffset(cursor, this.sourceSnapshot);
      this.insertAnchorBefore = this.sourceSnapshot.slice(Math.max(0, offset - 160), offset);
      this.insertAnchorAfter = this.sourceSnapshot.slice(offset, offset + 160);
    }
    this.baseQuoteDepth = options.baseQuoteDepth || 0;
    this.indentPrefix = options.indentPrefix || '';
    this.headerPrefix = options.headerPrefix || '';
    this.typeOptions = options.typeOptions || plugin.typeOptions;
    this.editingTextIds = new Set();
    this.previewComponents = [];
    this.typePickerOpen = false;
    this.typeFilter = '';
    this.moveMode = 'branch';
    this.structureUndoStack = [];
    this.structureRedoStack = [];
    this.contentUndoStack = [];
    this.contentRedoStack = [];
    this.sequenceHistoryKind = 'content';
    this.textHistories = new Map();
    this.lastFormatEvent = null;
    this.formatGridKeepOpen = false;
    this.maxHistory = 100;
    this.activeContentId = null;
    this.activeTextareaEl = null;
    this.selectedCalloutIds = new Set();
    this.selectedContentIds = new Set();
    this.collapsedIds = new Set();
    this.pendingContentMove = null;
    this.mergeMode = null;
    this.mergeUndoStack = [];
    this.paragraphScrollLeft = 0;
    this.linkSuggestOpen = false;
    this.treeQuery = '';
    this.searchMatches = [];
    this.searchMatchCalloutIds = new Set();
    this.searchMatchContentIds = new Set();
    this.activeMatchIndex = -1;
    this.searchExpandedIds = new Set();
    this.collapsedBeforeSearch = null;
    this.draftKey = null;
    this.draftEntry = null;
    this.draftBannerEl = null;
    this.draftIsStale = false;
    this.hasUserChanges = false;
    this.draftAppliedSuccessfully = false;
    this.draftAutosaveTimer = null;
    this.statusTimer = null;
    this.statusHideTimer = null;
  }

  scheduleDraftAutosave() {
    if (this.draftAutosaveTimer) window.clearTimeout(this.draftAutosaveTimer);
    this.draftAutosaveTimer = window.setTimeout(() => {
      this.draftAutosaveTimer = null;
      if (!this.hasUserChanges || this.draftAppliedSuccessfully) return;
      void this.plugin.putDraft(this.getDraftKey(), this.buildDraft())
        .then(() => this.plugin.queueDraftSave())
        .catch((error) => { console.warn('Callout Composer: could not autosave draft.', error); });
    }, 800);
  }

  markAncestorsDirty(id) {
    const found = findPart(this.root, id);
    let owner = found?.owner || null;
    while (owner) {
      markPartDirty(owner);
      owner = findPart(this.root, owner.id)?.owner || null;
    }
  }

  markDirtyById(id) {
    const found = findPart(this.root, id);
    if (!found) return;
    markPartDirty(found.part);
    this.markAncestorsDirty(id);
    this.hasUserChanges = true;
    this.scheduleDraftAutosave();
  }

  markNodeDirty(nodeId) {
    this.markDirtyById(nodeId);
  }

  markOwnerDirty(owner) {
    if (owner?.id) this.markDirtyById(owner.id);
  }

  markRangeDirty(ids = []) {
    for (const id of ids) this.markDirtyById(id);
  }

  /** Detect every structural/content edit without instrumenting each button. */
  syncDirtyFromBaseline() {
    if (!this.baselineSignatures) return false;
    const seen = new Set();
    let changed = false;
    const visit = (part, parentId, index) => {
      seen.add(part.id);
      const signature = partSignature(part);
      const entry = this.baselineSignatures.get(part.id);
      if (!entry) {
        markPartDirty(part);
        this.markAncestorsDirty(part.id);
        changed = true;
      } else if (entry.signature !== signature || entry.parentId !== parentId || entry.index !== index) {
        // A moved callout changes its quote prefix, so its descendants cannot
        // reuse raw lines. A plain content edit keeps sibling raw lines intact.
        if (entry.parentId !== parentId && part.kind === 'callout') markSubtreeDirty(part);
        else markPartDirty(part);
        this.markAncestorsDirty(part.id);
        if (entry.parentId && entry.parentId !== parentId) this.markAncestorsDirty(entry.parentId);
        changed = true;
      }
      this.baselineSignatures.set(part.id, { signature, parentId, index });
      if (part.kind !== 'callout') return;
      (part.parts || []).forEach((child, childIndex) => visit(child, part.id, childIndex));
    };
    visit(this.root, null, 0);
    for (const [id, entry] of Array.from(this.baselineSignatures)) {
      if (seen.has(id)) continue;
      if (entry.parentId) this.markDirtyById(entry.parentId);
      this.baselineSignatures.delete(id);
      changed = true;
    }
    if (changed) {
      this.hasUserChanges = true;
      this.scheduleDraftAutosave();
    }
    return changed;
  }

  trackChildModal(modal) {
    return trackChildModal(this, modal);
  }

  onOpen() {
    this.modalEl.addClass('callout-composer-modal');
    this.childModals = new Set();
    this.treeQuery = '';
    this.treeSearchInputEl = null;
    this.searchMatches = [];
    this.searchMatchCalloutIds = new Set();
    this.searchMatchContentIds = new Set();
    this.activeMatchIndex = -1;
    this.searchExpandedIds = new Set();
    this.collapsedBeforeSearch = null;
    this.typePickerOpen = false;
    this.typeFilter = '';
    this.pendingContentMove = null;
    this.linkSuggestOpen = false;
    this.contentEl.empty();
    this.contentEl.addClass('callout-composer-content');
    this.setTitle('');

    const shell = this.contentEl.createDiv({ cls: 'cl-shell' });
    const layout = shell.createDiv({ cls: 'cl-layout' });
    const treePanel = layout.createDiv({ cls: 'cl-tree-panel' });
    this.treePanelEl = treePanel;
    const treeHeader = treePanel.createDiv({ cls: 'cl-panel-header' });
    treeHeader.createEl('div', { text: tr('ДЕРЕВО CALLOUT') });
    this.countEl = treeHeader.createEl('span', { cls: 'cl-count' });
    const treeHeaderActions = treeHeader.createDiv({ cls: 'cl-tree-header-actions' });
    const showPreview = treeHeaderActions.createEl('button', { cls: 'cl-small-button', text: tr('Предпросмотр'), attr: { type: 'button' } });
    showPreview.addEventListener('click', () => this.openPreview());

    this.treeToolbarEl = treePanel.createDiv({ cls: 'cl-tree-toolbar' });
    this.contentToolbarEl = treePanel.createDiv({ cls: 'cl-content-toolbar' });
    this.renderTreeSearch(treePanel);
    this.protectSearchFromModalClose();
    this.treeEl = treePanel.createDiv({ cls: 'cl-tree' });

    const detailPanel = layout.createDiv({ cls: 'cl-detail-panel' });
    const detailHeader = detailPanel.createDiv({ cls: 'cl-panel-header' });
    detailHeader.createEl('div', { text: tr('СВОЙСТВА ВЫБРАННОГО CALLOUT') });
    this.detailsEl = detailPanel.createDiv({ cls: 'cl-details' });

    const footer = shell.createDiv({ cls: 'cl-footer' });
    this.statusEl = footer.createDiv({
      cls: 'cl-status',
      text: '',
      attr: { role: 'status', 'aria-live': 'polite' }
    });
    const footerActions = footer.createDiv({ cls: 'cl-footer-actions' });
    const cancel = footerActions.createEl('button', { cls: 'cl-button cl-button-muted', text: tr('Отмена') });
    cancel.addEventListener('click', () => this.close());
    const save = footerActions.createEl('button', { cls: 'cl-button cl-button-primary', text: this.mode === 'edit' ? tr('Сохранить') : tr('Создать') });
    save.addEventListener('click', () => this.apply());

    this.modalKeyDownHandler = (event) => this.onModalKeyDown(event);
    this.modalEl.addEventListener('keydown', this.modalKeyDownHandler, true);
    // Capture at window level so Obsidian's modal Escape handler cannot close
    // the editor before the inline search gets a chance to handle the key.
    window.addEventListener('keydown', this.modalKeyDownHandler, true);
    this.outsideContentClickHandler = (event) => this.onOutsideContentClick(event);
    this.modalEl.addEventListener('click', this.outsideContentClickHandler);

    this.render();
    void this.checkDraft();
    // Obsidian focuses the first tabbable control only after onOpen returns,
    // so blur it on the next tick. Nothing should start focused in this modal.
    window.setTimeout(() => {
      const active = document.activeElement;
      if (active && this.modalEl?.contains(active) && typeof active.blur === 'function') {
        active.blur();
      }
    }, 0);
  }

  getDraftKey() {
    if (this.draftKey) return this.draftKey;
    const rangeKey = this.range
      ? `${this.range.from.line}:${this.range.from.ch}-${this.range.to.line}:${this.range.to.ch}`
      : 'cursor';
    this.draftKey = `${this.sourcePath || 'без-имени'}::${this.mode}::${rangeKey}`;
    return this.draftKey;
  }

  getDraftFingerprint() {
    return hashText([
      this.sourceSnapshot,
      this.originalRangeText || '',
      this.anchorBefore,
      this.anchorAfter,
      this.baseQuoteDepth,
      this.indentPrefix,
      this.headerPrefix
    ].join('\u0000'));
  }

  buildDraft() {
    const tree = JSON.parse(JSON.stringify(this.root));
    return {
      version: 1,
      notePath: this.sourcePath,
      mode: this.mode,
      fingerprint: this.getDraftFingerprint(),
      markdown: this.serializeRoot(0),
      tree,
      selection: { selectedId: this.selectedId, activeContentId: this.activeContentId },
      baseQuoteDepth: this.baseQuoteDepth,
      indentPrefix: this.indentPrefix,
      headerPrefix: this.headerPrefix
    };
  }

  async checkDraft() {
    const draft = await this.plugin.getDraft(this.getDraftKey());
    if (!draft || !this.modalEl?.isConnected) return;
    this.draftEntry = draft;
    this.draftIsStale = draft.fingerprint !== this.getDraftFingerprint();
    this.renderDraftBanner();
  }

  renderDraftBanner() {
    this.draftBannerEl?.remove();
    this.draftBannerEl = null;
    if (!this.draftEntry || !this.treePanelEl?.isConnected) return;
    const banner = document.createElement('div');
    banner.className = `cl-draft-banner ${this.draftIsStale ? 'is-stale' : ''}`.trim();
    this.treePanelEl.insertBefore(banner, this.treeSearchEl || this.treeEl || null);
    this.draftBannerEl = banner;
    const text = banner.createSpan({ cls: 'cl-draft-banner-text' });
    text.setText(this.draftIsStale
      ? tr('Есть черновик, но исходный блок изменился. Восстановление может затереть новые правки.')
      : tr('Найден сохранённый черновик этого Callout.'));

    const restore = banner.createEl('button', {
      cls: 'cl-small-button',
      text: tr('Восстановить'),
      attr: { type: 'button' }
    });
    restore.addEventListener('click', () => {
      if (this.draftIsStale && !banner.hasClass('is-confirming')) {
        banner.addClass('is-confirming');
        text.setText(tr('Восстановить черновик всё равно? Текущие изменения блока будут заменены.'));
        restore.setText(tr('Всё равно восстановить'));
        return;
      }
      this.restoreDraft();
    });
    const remove = banner.createEl('button', {
      cls: 'cl-small-button cl-button-muted',
      text: tr('Удалить черновик'),
      attr: { type: 'button' }
    });
    remove.addEventListener('click', () => void this.discardDraft());
    const close = banner.createEl('button', {
      cls: 'cl-icon-action cl-small-icon-button',
      attr: { type: 'button', 'aria-label': tr('Скрыть') }
    });
    setIcon(close, 'x');
    close.addEventListener('click', () => {
      banner.remove();
      this.draftBannerEl = null;
    });
  }

  restoreDraft() {
    if (!this.draftEntry?.tree) return;
    try {
      this.root = JSON.parse(JSON.stringify(this.draftEntry.tree));
      this.selectedId = this.draftEntry.selection?.selectedId || this.root.id;
      this.activeContentId = this.draftEntry.selection?.activeContentId || null;
      if (!findPart(this.root, this.selectedId)) this.selectedId = this.root.id;
      if (this.activeContentId && !findPart(this.root, this.activeContentId)) this.activeContentId = null;
      this.hasUserChanges = true;
      // Snapshots from before the draft replacement point at foreign ids.
      this.clearStructureHistory();
      this.clearContentHistory();
      this.textHistories.clear();
      this.selectedContentIds.clear();
      this.selectedCalloutIds.clear();
      // The stored draft is still kept for autosave on close/apply, but it has
      // already been applied in this session: do not offer it again on rerender.
      this.draftEntry = null;
      this.draftIsStale = false;
      this.draftBannerEl?.remove();
      this.draftBannerEl = null;
      this.render();
      this.setStatus(tr('Черновик восстановлен.'), { transient: true });
    } catch (error) {
      this.failSave('DRAFT_MALFORMED', tr('Черновик повреждён и не может быть восстановлен.'));
    }
  }

  async discardDraft() {
    await this.plugin.removeDraft(this.getDraftKey());
    this.draftEntry = null;
    this.draftBannerEl?.remove();
    this.draftBannerEl = null;
    this.setStatus(tr('Черновик удалён.'), { transient: true });
  }

  completeApply() {
    this.draftAppliedSuccessfully = true;
    if (this.draftAutosaveTimer) {
      window.clearTimeout(this.draftAutosaveTimer);
      this.draftAutosaveTimer = null;
    }
    void this.plugin.removeDraft(this.getDraftKey())
      .then(() => this.plugin.flushDraftSave())
      .catch((error) => { console.warn('Callout Composer: could not clear saved draft.', error); });
  }

  /**
   * Obsidian closes a modal on Escape before this modal can intercept the key.
   * While the inline search has focus and text, keep the editor open and clear
   * the search instead; an empty search still allows the usual Escape to close.
   */
  protectSearchFromModalClose() {
    if (this.closePatchedForSearch) return;
    const originalClose = this.close.bind(this);
    this.closePatchedForSearch = true;
    this.close = (...args) => {
      if (this.treeSearchEl?.contains(document.activeElement) && String(this.treeQuery || '').trim()) {
        this.clearTreeSearch();
        return;
      }
      return originalClose(...args);
    };
  }

  renderTreeSearch(parent) {
    const root = parent.createDiv({ cls: 'cl-tree-search' });
    this.treeSearchEl = root;
    const icon = root.createSpan({ cls: 'cl-tree-search-icon' });
    setIcon(icon, 'search');
    const input = root.createEl('input', {
      cls: 'cl-input cl-tree-search-input',
      attr: { type: 'search', placeholder: tr('Найти в дереве…'), 'aria-label': tr('Поиск по дереву Callout') }
    });
    this.treeSearchInputEl = input;
    input.addEventListener('input', () => {
      this.treeQuery = input.value;
      this.updateTreeSearch();
    });
    this.treeSearchCountEl = root.createEl('span', { cls: 'cl-tree-search-count', text: '0 / 0' });

    const prev = root.createEl('button', {
      cls: 'cl-icon-action cl-small-icon-button',
      attr: { type: 'button', 'aria-label': tr('Предыдущее совпадение') }
    });
    setIcon(prev, 'chevron-up');
    setTooltip(prev, tr('Предыдущее совпадение'), { placement: 'top' });
    prev.addEventListener('click', () => this.moveTreeSearch(-1));

    const next = root.createEl('button', {
      cls: 'cl-icon-action cl-small-icon-button',
      attr: { type: 'button', 'aria-label': tr('Следующее совпадение') }
    });
    setIcon(next, 'chevron-down');
    setTooltip(next, tr('Следующее совпадение'), { placement: 'top' });
    next.addEventListener('click', () => this.moveTreeSearch(1));

    const clear = root.createEl('button', {
      cls: 'cl-icon-action cl-small-icon-button',
      attr: { type: 'button', 'aria-label': tr('Очистить поиск') }
    });
    setIcon(clear, 'x');
    setTooltip(clear, tr('Очистить поиск'), { placement: 'top' });
    clear.addEventListener('click', () => this.clearTreeSearch());
  }

  normalizeSearchText(value) {
    return String(value || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  getCalloutParentIds(targetId) {
    const result = [];
    const visit = (node, parents) => {
      if (node.id === targetId) {
        result.push(...parents);
        return true;
      }
      for (const part of node.parts || []) {
        if (part.kind === 'callout' && visit(part, [...parents, node.id])) return true;
      }
      return false;
    };
    visit(this.root, []);
    return result;
  }

  searchTextForPart(part) {
    if (part.kind === 'table') {
      return [...(part.header || []), ...(part.rows || []).flat()].join(' ');
    }
    if (part.kind === 'code') return `${part.language || ''} ${part.code || ''}`;
    if (part.kind === 'math') return part.formula || '';
    return part.text || '';
  }

  getSearchSnippet(text, term) {
    const value = String(text || '').replace(/\s+/g, ' ').trim();
    const index = value.toLowerCase().indexOf(term.toLowerCase());
    if (index < 0) return value.slice(0, 80);
    const start = Math.max(0, index - 24);
    const end = Math.min(value.length, index + term.length + 36);
    return `${start > 0 ? '…' : ''}${value.slice(start, end)}${end < value.length ? '…' : ''}`;
  }

  /** Highlight search hits inside plain text without ever inserting HTML. */
  appendHighlightedText(parent, text, term) {
    const value = String(text ?? '');
    const needle = String(term || '').toLowerCase();
    if (!needle) {
      parent.appendChild(document.createTextNode(value));
      return;
    }
    const lower = value.toLowerCase();
    let from = 0;
    let at = lower.indexOf(needle, from);
    while (at >= 0) {
      if (at > from) parent.appendChild(document.createTextNode(value.slice(from, at)));
      parent.createEl('mark', { cls: 'cl-search-term', text: value.slice(at, at + needle.length) });
      from = at + needle.length;
      at = lower.indexOf(needle, from);
    }
    if (from < value.length) parent.appendChild(document.createTextNode(value.slice(from)));
  }

  calloutMatchesSearch(node) {
    if (!this.treeQuery) return false;
    return this.searchMatchCalloutIds.has(node.id) || this.searchExpandedIds.has(node.id);
  }

  /** Short reason why a nested callout is marked during a tree search. */
  getCalloutSearchSnippet(node) {
    const term = this.normalizeSearchText(this.treeQuery);
    if (!term) return '';
    const header = `${node.type || ''} ${node.title || ''}`;
    if (this.normalizeSearchText(header).includes(term)) return this.getSearchSnippet(header, term);
    let found = '';
    const visit = (current) => {
      if (found) return;
      for (const part of current.parts || []) {
        if (part.kind === 'callout') {
          visit(part);
          if (found) return;
        } else if (this.searchMatchContentIds.has(part.id)) {
          const text = this.searchTextForPart(part);
          if (this.normalizeSearchText(text).includes(term)) {
            found = this.getSearchSnippet(text, term);
            return;
          }
        }
      }
    };
    visit(node);
    return found;
  }

  /** Same compact snippet line for content cards in the details panel. */
  appendSearchSnippet(headerEl, part) {
    if (!this.treeQuery) return;
    const term = this.normalizeSearchText(this.treeQuery);
    if (!term || !this.searchMatchContentIds.has(part.id)) return;
    const text = this.searchTextForPart(part);
    if (!this.normalizeSearchText(text).includes(term)) return;
    const snippet = headerEl.createSpan({ cls: 'cl-search-snippet' });
    this.appendHighlightedText(snippet, this.getSearchSnippet(text, term), term);
  }

  updateSearchCount() {
    if (!this.treeSearchCountEl) return;
    const total = this.searchMatches.length;
    const current = total ? this.activeMatchIndex + 1 : 0;
    this.treeSearchCountEl.setText(tr('{{current}} / {{total}}', { current, total }));
  }

  updateTreeSearch() {
    const term = this.normalizeSearchText(this.treeQuery);
    if (!term) {
      this.clearTreeSearch(false);
      return;
    }
    if (!this.collapsedBeforeSearch) this.collapsedBeforeSearch = new Set(this.collapsedIds);

    // One navigation stop per callout. Several matches inside the same
    // callout are kept together so a single Enter/Next jumps to the next
    // found callout in the tree instead of stepping through its blocks.
    const matches = [];
    const byCallout = new Map();
    const addMatch = (calloutId, contentId, snippet) => {
      let match = byCallout.get(calloutId);
      if (!match) {
        match = { calloutId, contentIds: [], snippet: '' };
        byCallout.set(calloutId, match);
        matches.push(match);
      }
      if (contentId) match.contentIds.push(contentId);
      if (!match.snippet) match.snippet = snippet;
    };
    const visit = (node) => {
      const header = `${node.type || ''} ${node.title || ''}`;
      if (this.normalizeSearchText(header).includes(term)) {
        addMatch(node.id, null, this.getSearchSnippet(header, term));
      }
      for (const part of node.parts || []) {
        if (part.kind === 'callout') {
          visit(part);
          continue;
        }
        const text = this.searchTextForPart(part);
        if (this.normalizeSearchText(text).includes(term)) addMatch(node.id, part.id, this.getSearchSnippet(text, term));
      }
    };
    visit(this.root);

    this.searchMatches = matches;
    this.searchMatchCalloutIds = new Set(matches.map((match) => match.calloutId));
    this.searchMatchContentIds = new Set(matches.flatMap((match) => match.contentIds));
    this.searchExpandedIds = new Set();
    for (const match of matches) {
      for (const parentId of this.getCalloutParentIds(match.calloutId)) this.searchExpandedIds.add(parentId);
    }
    // Typing only marks the results. Navigation starts when the user presses
    // a search button / Enter / arrow keys; no automatic jump or scrolling.
    this.activeMatchIndex = -1;
    this.updateSearchCount();
    this.render();
  }

  /** Select and reveal the callout of the active search result. */
  activateTreeSearchMatch(index = this.activeMatchIndex) {
    const match = this.searchMatches[index];
    if (!match) return;
    this.activeMatchIndex = index;
    this.clearMultiSelection();
    this.selectCallout(match.calloutId);
    for (const id of [...this.getCalloutParentIds(match.calloutId), match.calloutId]) {
      this.collapsedIds.delete(id);
      this.searchExpandedIds.add(id);
    }
    this.render();
    this.scrollToActiveTreeMatch();
    this.scrollDetailsToSearchMatch();
  }

  scrollToActiveTreeMatch() {
    const match = this.searchMatches[this.activeMatchIndex];
    if (!match) return;
    requestAnimationFrame(() => {
      const row = this.treeEl?.querySelector(`.cl-tree-row[data-part-id="${match.calloutId}"]`);
      (row || this.treeEl?.querySelector('.cl-tree-row.cl-search-active'))?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      const contentId = match.contentIds[0];
      if (contentId) {
        this.treeEl?.querySelector(`.cl-paragraph-chip[data-content-id="${contentId}"]`)
          ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }
    });
  }

  scrollDetailsToSearchMatch() {
    const card = this.detailsEl?.querySelector('.cl-body-fragment.cl-search-active');
    if (!card) return;
    const cardBox = card.getBoundingClientRect();
    const hostBox = this.detailsEl.getBoundingClientRect();
    if (cardBox.top >= hostBox.top && cardBox.bottom <= hostBox.bottom) return;
    card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  moveTreeSearch(delta) {
    const total = this.searchMatches.length;
    if (!total) return;
    const current = this.activeMatchIndex;
    const next = current < 0
      ? (delta > 0 ? 0 : total - 1)
      : (current + delta + total) % total;
    this.activateTreeSearchMatch(next);
    this.updateSearchCount();
  }

  clearTreeSearch(resetInput = true) {
    if (resetInput && this.treeSearchInputEl) this.treeSearchInputEl.value = '';
    if (resetInput) this.treeQuery = '';
    if (this.collapsedBeforeSearch) this.collapsedIds = new Set(this.collapsedBeforeSearch);
    this.collapsedBeforeSearch = null;
    this.searchMatches = [];
    this.searchMatchCalloutIds = new Set();
    this.searchMatchContentIds = new Set();
    this.searchExpandedIds = new Set();
    this.activeMatchIndex = -1;
    this.updateSearchCount();
    this.render();
  }

  /** Undo/redo stays reachable even when focus is not inside a text field. */
  onModalKeyDown(event) {
    const target = event.target;
    const active = document.activeElement;
    const inModal = target instanceof Node && Boolean(this.modalEl?.contains(target));
    // The editor deliberately starts with nothing focused, and clicking inert
    // areas drops focus to <body>; shortcuts must still work in those states.
    // A child modal (table/math editor) owns the keyboard while it is open.
    const neutralFocus = (!active || active === document.body) && !this.childModals?.size;
    if (!inModal && !neutralFocus) return;
    if (this.treeSearchEl?.contains(target)) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.moveTreeSearch(1);
        return;
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.moveTreeSearch(-1);
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.moveTreeSearch(event.shiftKey ? -1 : 1);
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        this.clearTreeSearch();
        return;
      }
    }
    if (inModal && event.key === 'Escape' && this.pendingContentMove) {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.cancelContentMoveToCallout();
      return;
    }
    if (inModal && event.key === 'Escape' && this.mergeMode) {
      event.preventDefault();
      event.stopImmediatePropagation();
      this.cancelMergeMode();
      return;
    }
    if (target instanceof HTMLElement && target.closest('textarea, input, [contenteditable="true"]')) return;
    if (event.isComposing) return;
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = String(event.key || '').toLowerCase();
    const isZ = event.code === 'KeyZ' || key === 'z';
    if (!isZ) return;
    // Always undo the latest change regardless of what is selected. Routing by
    // selection used to skip content history whenever a callout was selected.
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.shiftKey) this.redoSequence();
    else this.undoSequence();
  }

  onClose() {
    if (this.modalKeyDownHandler) {
      this.modalEl.removeEventListener('keydown', this.modalKeyDownHandler, true);
      window.removeEventListener('keydown', this.modalKeyDownHandler, true);
    }
    if (this.outsideContentClickHandler) {
      this.modalEl.removeEventListener('click', this.outsideContentClickHandler);
      this.outsideContentClickHandler = null;
    }
    this.closeFormatIconGrid();
    this.removeTypePickerEl();
    for (const modal of Array.from(this.childModals || [])) {
      try { modal.close(); } catch (error) { /* already closed */ }
    }
    this.childModals = new Set();
    this.previewModal = null;
    if (this.draftAutosaveTimer) {
      window.clearTimeout(this.draftAutosaveTimer);
      this.draftAutosaveTimer = null;
    }
    this.clearStatusTimers();
    this.syncDirtyFromBaseline();
    if (this.hasUserChanges && !this.draftAppliedSuccessfully) {
      void this.plugin.putDraft(this.getDraftKey(), this.buildDraft())
        .then(() => this.plugin.flushDraftSave())
        .catch((error) => { console.warn('Callout Composer: could not persist draft on close.', error); });
    }
    for (const component of this.previewComponents) {
      try { component.unload(); } catch (error) { /* already unloaded */ }
    }
    this.previewComponents = [];
    if (this.plugin.activeModal === this) this.plugin.activeModal = null;
    this.contentEl.empty();
  }


  render() {
    this.syncDirtyFromBaseline();
    const strip = this.treeEl?.querySelector('.cl-paragraph-strip');
    if (strip) this.paragraphScrollLeft = strip.scrollLeft;
    this.renderTree();
    this.renderDetails();
    const counts = getTreeCounts(this.root);
    this.countEl.setText(tr('{{callouts}} Callout · {{blocks}} блоков контента', { callouts: counts.callouts, blocks: counts.contentBlocks }));
    const restored = this.treeEl?.querySelector('.cl-paragraph-strip');
    if (restored) {
      restored.scrollLeft = this.paragraphScrollLeft;
      restored.querySelector('.cl-paragraph-chip.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  getActionTarget() {
    const info = this.getActiveItemInfo();
    if (!info) return { kind: 'callout' };
    return info.found.part.kind === 'callout'
      ? { kind: 'callout-badge' }
      : { kind: 'content' };
  }

  isValidSequenceFound(found) {
    return Boolean(found?.owner && isSequencePart(found.part));
  }

  /** True when candidateId is the callout itself or sits inside its subtree. */
  isCalloutInside(candidateId, ancestorId) {
    if (!candidateId || !ancestorId) return false;
    if (candidateId === ancestorId) return true;
    let found = findPart(this.root, candidateId);
    while (found?.owner) {
      if (found.owner.id === ancestorId) return true;
      found = findPart(this.root, found.owner.id);
    }
    return false;
  }

  /** Target validation shared by all cross-callout sequence moves. */
  isValidSequenceMoveTarget(targetOwner, founds = []) {
    if (!this.isValidCalloutTarget(findPart(this.root, targetOwner?.id))) return false;
    // A badge carries its whole subtree, so neither it nor any descendant can
    // receive the group without creating a cycle.
    if (founds.some((found) => found.part.kind === 'callout' && this.isCalloutInside(targetOwner.id, found.part.id))) return false;
    return founds.some((found) => {
      const live = findPart(this.root, found?.part?.id);
      return this.isValidSequenceFound(live) && live.owner.id !== targetOwner.id;
    });
  }

  isActiveCalloutBadge() {
    const info = this.getActiveItemInfo();
    return Boolean(info && info.found.part.kind === 'callout');
  }

  /** Active item is either a content block or a nested callout badge. */
  getActiveItemInfo() {
    if (!this.activeContentId) return null;
    const found = findPart(this.root, this.activeContentId);
    if (!this.isValidSequenceFound(found)) return null;
    const items = sequenceParts(found.owner);
    return {
      found,
      items,
      index: items.findIndex((part) => part.id === this.activeContentId),
      rawIndex: found.index,
      number: found.index + 1
    };
  }

  getActiveContentInfo() {
    const info = this.getActiveItemInfo();
    if (!info || !isContentPart(info.found.part)) return null;
    return info;
  }

  /** One-based position of a callout in the tree, including the root. */
  getCalloutOrdinal(id) {
    let ordinal = 0;
    const visit = (node) => {
      ordinal += 1;
      if (node.id === id) return true;
      for (const part of node.parts || []) {
        if (part.kind === 'callout' && visit(part)) return true;
      }
      return false;
    };
    return visit(this.root) ? ordinal : 0;
  }

  /** Shared badge for the editable object shown in the active toolbar. */
  makeObjectBadge(parent, text, ariaLabel) {
    const badge = parent.createSpan({ cls: 'cl-object-badge', text });
    badge.setAttribute('aria-label', ariaLabel);
    setTooltip(badge, ariaLabel, { placement: 'top' });
    return badge;
  }

  contentFragmentClasses(part, extra = '') {
    const match = Boolean(this.treeQuery) && this.searchMatchContentIds.has(part.id);
    const activeMatch = this.searchMatches[this.activeMatchIndex];
    const active = match && Boolean(activeMatch?.contentIds.includes(part.id));
    return [
      'cl-body-fragment',
      extra,
      this.activeContentId === part.id ? 'is-active' : '',
      this.selectedContentIds.has(part.id) ? 'is-multi-selected' : '',
      this.isMergeDisabledPart(part) ? 'is-merge-disabled' : '',
      match ? 'cl-search-match' : '',
      active ? 'cl-search-active' : ''
    ].filter(Boolean).join(' ');
  }

  syncContentFragmentSelection(card, part, owner, event) {
    this.toggleSequenceSelection(part.id, owner.id, event.ctrlKey || event.metaKey);
    this.revealSelectedInTree(false);
    this.detailsEl.querySelectorAll('[data-sequence-id]').forEach((element) => {
      const id = element.getAttribute('data-sequence-id');
      element.toggleClass('is-active', id === this.activeContentId);
      element.toggleClass('is-multi-selected', this.selectedContentIds.has(id));
    });
  }

  selectCallout(nodeId) {
    this.selectedId = nodeId;
    this.activeContentId = null;
    this.activeTextareaEl = null;
    this.selectedContentIds.clear();
    this.typePickerOpen = false;
  }

  selectContent(partId, ownerId) {
    this.selectedId = ownerId;
    this.activeContentId = partId;
    this.activeTextareaEl = null;
    this.selectedCalloutIds.clear();
    // Editing a block that is not part of the current group ends that group.
    // The explicit merge mode owns its own ordered selection and must survive
    // focus changes inside an editor.
    if (!this.mergeMode && this.selectedContentIds.size && !this.selectedContentIds.has(partId)) this.selectedContentIds.clear();
  }

  /**
   * A click on empty space (or on a non-block control outside the content
   * list) ends the block-level selection but keeps the current callout open.
   * Without this, the highlight could only be cleared by picking a callout in
   * the tree or by selecting another content block.
   */
  clearContentSelection() {
    if (!this.activeContentId && !this.selectedContentIds.size) return;
    this.activeContentId = null;
    this.activeTextareaEl = null;
    this.selectedContentIds.clear();
    this.render();
  }

  onOutsideContentClick(event) {
    // Explicit modes own their own selection and must keep it across clicks.
    if (this.mergeMode || this.pendingContentMove) return;
    if (!this.activeContentId && !this.selectedContentIds.size) return;
    const target = event.target;
    if (!(target instanceof Element) || !this.modalEl?.contains(target)) return;
    // Blocks and the controls that act on them (toolbars, tree rows, footer
    // buttons) keep their existing selection behaviour.
    if (target.closest('[data-sequence-id], .cl-content-toolbar, .cl-tree-toolbar, .cl-tree-row, .cl-footer')) return;
    if (target.closest('button, input, textarea, select, a, label, [contenteditable="true"]')) return;
    this.clearContentSelection();
  }

  /** Selecting a badge keeps its parent callout active; it never navigates. */
  selectCalloutBadge(partId, ownerId) {
    const found = findPart(this.root, partId);
    if (!this.isValidSequenceFound(found) || found.part.kind !== 'callout' || found.owner.id !== ownerId) return false;
    this.selectedContentIds.clear();
    this.selectContent(partId, ownerId);
    return true;
  }

  /**
   * Text-like blocks where Markdown formatting commands are allowed.
   * Code and math blocks are plain text input: they keep undo/redo, but no formatting.
   */
  getActiveTextTarget() {
    const info = this.getActiveContentInfo();
    if (!info || !['text', 'comment', 'quote'].includes(info.found.part.kind)) return null;
    if (!this.activeTextareaEl?.isConnected) return null;
    return info;
  }

  getActiveParagraphInfo() {
    return this.getActiveTextTarget();
  }

  isValidCalloutFound(found) {
    return Boolean(found?.owner && found.part.kind === 'callout');
  }

  /** A move target may be the root callout, unlike a group-selection item. */
  isValidCalloutTarget(found) {
    return Boolean(found?.part?.kind === 'callout');
  }

  isValidContentFound(found) {
    return Boolean(found?.owner && isContentPart(found.part));
  }

  /** Ctrl/Cmd+click grouping. The two sets are mutually exclusive. */
  normalizeMultiSelection() {
    for (const id of Array.from(this.selectedCalloutIds)) {
      if (!this.isValidCalloutFound(findPart(this.root, id))) this.selectedCalloutIds.delete(id);
    }
    for (const id of Array.from(this.selectedContentIds)) {
      if (!this.isValidSequenceFound(findPart(this.root, id))) this.selectedContentIds.delete(id);
    }
  }

  clearMultiSelection() {
    this.selectedCalloutIds.clear();
    this.selectedContentIds.clear();
  }

  /**
   * Transient IDs can outlive the objects they pointed at after undo/move.
   * Rebuild all selection state from the live tree before rendering or acting.
   */
  reconcileSelection() {
    this.normalizeMultiSelection();
    this.selectedCalloutIds = new Set(this.getSelectedCalloutFounds().map((found) => found.part.id));
    this.selectedContentIds = new Set(this.getSelectedSequenceFounds().map((found) => found.part.id));
    if (this.selectedCalloutIds.size) this.selectedContentIds.clear();
    else if (this.selectedContentIds.size) this.selectedCalloutIds.clear();
    if (this.selectedCalloutIds.size) {
      const last = Array.from(this.selectedCalloutIds).pop();
      this.selectedId = last;
      this.activeContentId = null;
      this.activeTextareaEl = null;
    }
    if (this.selectedContentIds.size && !this.selectedContentIds.has(this.activeContentId)) {
      const last = Array.from(this.selectedContentIds).pop();
      const found = findPart(this.root, last);
      this.activeContentId = last;
      if (found?.owner) this.selectedId = found.owner.id;
    }
    const selected = findPart(this.root, this.selectedId);
    if (!selected || (selected.part.kind !== 'callout' && !selected.isRoot)) {
      const fallback = this.activeContentId ? findPart(this.root, this.activeContentId) : null;
      this.selectedId = fallback?.owner?.id || this.root.id;
    }
    if (this.activeContentId) {
      const info = this.getActiveItemInfo();
      if (!info) {
        this.activeContentId = null;
        this.activeTextareaEl = null;
      } else {
        this.selectedId = info.found.owner.id;
      }
    }
    this.revalidatePendingContentMove();
    this.revalidateMergeMode();
  }

  /** Callouts that can receive the staged sequence items without creating a cycle. */
  countAvailableCalloutTargets(founds) {
    const ownerIds = new Set(founds.map((found) => found.owner.id));
    const badgeIds = new Set(founds.filter((found) => found.part.kind === 'callout').map((found) => found.part.id));
    let count = 0;
    const visit = (node) => {
      const insideBadge = [...badgeIds].some((id) => this.isCalloutInside(node.id, id));
      if (!ownerIds.has(node.id) && !insideBadge) count += 1;
      for (const part of node.parts || []) {
        if (part.kind === 'callout') visit(part);
      }
    };
    visit(this.root);
    return count;
  }

  revalidatePendingContentMove() {
    const pending = this.pendingContentMove;
    if (!pending) return;
    const founds = (pending.founds || [])
      .map((found) => findPart(this.root, found?.part?.id))
      .filter((found) => this.isValidSequenceFound(found));
    if (!founds.length || this.countAvailableCalloutTargets(founds) === 0) {
      this.pendingContentMove = null;
      return;
    }
    pending.founds = founds;
    pending.excludedIds = new Set(founds.map((found) => found.owner.id));
  }

  toggleCalloutSelection(nodeId, additive) {
    const found = findPart(this.root, nodeId);
    // The root is a normal selectable callout, but it cannot join a group:
    // a group needs a valid owner for move/duplicate/delete operations.
    if (!found || found.part.kind !== 'callout') return;
    if (this.mergeMode) {
      // Clicking the merge owner keeps the merge selection untouched; leaving
      // for another callout exits the mode so the tree never becomes ambiguous.
      if (nodeId === this.mergeMode.ownerId) return;
      this.mergeMode = null;
    }
    if (!additive || found.isRoot) {
      this.selectCallout(nodeId);
      this.clearMultiSelection();
      return;
    }
    this.selectedContentIds.clear();
    if (this.selectedCalloutIds.has(nodeId)) {
      this.selectedCalloutIds.delete(nodeId);
      if (this.selectedId === nodeId) {
        const next = this.selectedCalloutIds.values().next().value;
        if (next) this.selectCallout(next);
        else {
          this.selectedId = this.root.id;
          this.activeContentId = null;
          this.activeTextareaEl = null;
        }
      }
    } else {
      this.selectedCalloutIds.add(nodeId);
      this.selectCallout(nodeId);
    }
  }

  /** Ctrl/Cmd+click grouping across content blocks and nested callout badges. */
  toggleSequenceSelection(partId, ownerId, additive) {
    const found = findPart(this.root, partId);
    if (!this.isValidSequenceFound(found) || found.owner.id !== ownerId) return;
    if (this.mergeMode) {
      if (found.owner.id !== this.mergeMode.ownerId) {
        // A block in another callout leaves the current merge and selects
        // normally. Non-text blocks of the merge callout stay inert.
        this.mergeMode = null;
      } else if (!this.isMergeablePart(found.part)) {
        return;
      }
    }
    if (!additive) {
      this.selectContent(partId, ownerId);
      this.clearMultiSelection();
      return;
    }
    this.selectedCalloutIds.clear();
    if (this.selectedContentIds.has(partId)) {
      this.selectedContentIds.delete(partId);
      if (this.activeContentId === partId) {
        const next = this.selectedContentIds.values().next().value;
        const nextFound = next ? findPart(this.root, next) : null;
        if (this.isValidSequenceFound(nextFound)) this.selectContent(next, nextFound.owner.id);
        else if (this.mergeMode) {
          this.selectedId = this.mergeMode.ownerId;
          this.activeContentId = null;
          this.activeTextareaEl = null;
        } else {
          this.selectedId = this.root.id;
          this.activeContentId = null;
          this.activeTextareaEl = null;
        }
      }
    } else {
      this.selectedContentIds.add(partId);
      this.selectContent(partId, ownerId);
    }
  }

  toggleContentSelection(partId, ownerId, additive) {
    return this.toggleSequenceSelection(partId, ownerId, additive);
  }

  /** Only ordinary text-like parts can take part in a merge. */
  isMergeablePart(part) {
    return Boolean(part) && ['text', 'comment', 'quote'].includes(part.kind);
  }

  mergeTextOfPart(part) {
    if (!this.isMergeablePart(part)) return '';
    return String(part.text ?? '');
  }

  /**
   * The callout that can host a merge for the current active block / selection.
   * Text blocks from different callouts are never merged together.
   */
  getMergeCandidateOwnerId() {
    const selected = this.getSelectedSequenceFounds()
      .filter((found) => this.isMergeablePart(found.part));
    if (selected.length) {
      const ownerId = selected[0].owner.id;
      if (selected.every((found) => found.owner.id === ownerId)) return ownerId;
    }
    const active = this.getActiveContentInfo();
    if (active && this.isMergeablePart(active.found.part)) return active.found.owner.id;
    return null;
  }

  /** Selected text blocks of the merge owner, in click order. */
  getMergeSelectionFounds(ownerId = this.mergeMode?.ownerId) {
    if (!ownerId) return [];
    return this.getSelectedSequenceFounds().filter((found) =>
      found.owner.id === ownerId && this.isMergeablePart(found.part)
    );
  }

  getMergeOrderMap() {
    const map = new Map();
    if (!this.mergeMode) return map;
    this.getMergeSelectionFounds().forEach((found, index) => {
      map.set(found.part.id, index);
    });
    return map;
  }

  /**
   * True for a table/code/math/callout block that must be visibly inert while
   * the merge mode is active in its callout.
   */
  isMergeDisabledPart(part, ownerId = null) {
    if (!this.mergeMode || !part) return false;
    const liveOwnerId = ownerId || findPart(this.root, part.id)?.owner?.id;
    return liveOwnerId === this.mergeMode.ownerId && !this.isMergeablePart(part);
  }

  appendMergeOrderMarker(parent, partId) {
    if (!this.mergeMode) return;
    const order = this.getMergeOrderMap().get(partId);
    if (order === undefined) return;
    const label = tr('Порядок объединения: {{number}}', { number: order + 1 });
    const marker = parent.createSpan({
      cls: 'cl-merge-order',
      text: `→${order + 1}`,
      attr: { 'aria-label': label }
    });
    setTooltip(marker, label, { placement: 'top' });
    return marker;
  }

  startMergeMode() {
    if (this.pendingContentMove) this.cancelContentMoveToCallout();
    const ownerId = this.getMergeCandidateOwnerId();
    if (!ownerId) {
      new Notice(tr('Выберите текстовый блок Callout для объединения.'));
      return;
    }
    let seed = this.getMergeSelectionFounds(ownerId);
    if (!seed.length) {
      const active = this.getActiveContentInfo();
      if (active && active.found.owner.id === ownerId && this.isMergeablePart(active.found.part)) {
        seed = [active.found];
      }
    }
    this.mergeMode = { ownerId };
    this.selectedCalloutIds.clear();
    this.selectedContentIds = new Set(seed.map((found) => found.part.id));
    const last = seed[seed.length - 1];
    if (last) this.selectContent(last.part.id, ownerId);
    else {
      this.selectedId = ownerId;
      this.activeContentId = null;
      this.activeTextareaEl = null;
    }
    this.render();
    this.revealSelectedInTree(false);
    this.focusActiveParagraphChip();
  }

  cancelMergeMode() {
    if (!this.mergeMode) return;
    this.mergeMode = null;
    this.render();
  }

  /** Replace all selected text blocks with one block at the last click position. */
  completeMerge() {
    const mode = this.mergeMode;
    if (!mode) return;
    const founds = this.getMergeSelectionFounds(mode.ownerId);
    if (founds.length < 2) {
      new Notice(tr('Выберите минимум два текстовых блока.'));
      return;
    }
    const ownerFound = findPart(this.root, mode.ownerId);
    if (!ownerFound || ownerFound.part.kind !== 'callout') {
      this.cancelMergeMode();
      return;
    }
    const owner = ownerFound.part;
    const before = this.captureFullStructure();
    before.__label = 'объединение текстовых блоков';
    before.__sel = { ownerId: owner.id, ids: founds.map((found) => found.part.id) };
    const selectedIds = new Set(founds.map((found) => found.part.id));
    const lastId = founds[founds.length - 1].part.id;
    const merged = textPart(joinMergeTextValues(founds.map((found) => this.mergeTextOfPart(found.part))));
    const nextParts = [];
    let inserted = false;
    for (const part of owner.parts || []) {
      if (part.id === lastId) {
        nextParts.push(merged);
        inserted = true;
        continue;
      }
      if (selectedIds.has(part.id)) continue;
      nextParts.push(part);
    }
    if (!inserted) nextParts.push(merged);
    owner.parts = nextParts;

    for (const id of selectedIds) this.textHistories.delete(id);
    this.mergeMode = null;
    this.selectedContentIds = new Set([merged.id]);
    this.selectContent(merged.id, owner.id);
    this.activeTextareaEl = null;
    this.markDirtyById(merged.id);
    before.__afterSel = { ownerId: owner.id, ids: [merged.id] };
    const recorded = this.recordStructure(before, 'content');
    this.render();
    this.revealSelectedInTree(false);
    this.focusActiveParagraphChip();
    if (recorded) this.showMergeUndoNotice(before);
  }

  /** Notice with an inline Undo button; works only while the merge is still the latest tree action. */
  showMergeUndoNotice(entry) {
    const fragment = document.createDocumentFragment();
    fragment.createSpan({ text: tr('Текстовые блоки объединены') + ' ' });
    const notice = new Notice(fragment, 8000);
    const button = fragment.createEl('button', { text: tr('Отменить'), cls: 'cl-merge-undo-notice' });
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (this.structureUndoStack[this.structureUndoStack.length - 1] === entry) this.undoStructure();
      notice.hide();
    });
  }

  /** Re-select blocks/callouts recorded in a history snapshot. */
  applyHistorySelection(sel) {
    if (!sel) return;
    this.mergeMode = null;
    this.activeTextareaEl = null;
    this.selectedCalloutIds.clear();
    this.selectedContentIds.clear();

    // Older merge snapshots used the shape { ownerId, ids }.
    const legacyIds = Array.isArray(sel.ids) ? sel.ids : null;
    const contentIds = (legacyIds || sel.contentIds || []).filter((id) => Boolean(findPart(this.root, id)));
    const calloutIds = (sel.calloutIds || []).filter((id) => Boolean(findPart(this.root, id)));
    const requestedContentId = sel.activeContentId && findPart(this.root, sel.activeContentId)
      ? sel.activeContentId
      : null;
    const selectedId = sel.selectedId && findPart(this.root, sel.selectedId) ? sel.selectedId : null;

    if (requestedContentId) {
      const found = findPart(this.root, requestedContentId);
      this.selectContent(requestedContentId, found?.owner?.id || selectedId || this.root.id);
      this.selectedContentIds = new Set(contentIds.length ? contentIds : [requestedContentId]);
      return;
    }
    if (legacyIds && legacyIds.length) {
      const last = legacyIds[legacyIds.length - 1];
      const found = findPart(this.root, last);
      this.selectContent(last, found?.owner?.id || sel.ownerId || this.root.id);
      this.selectedContentIds = new Set(legacyIds);
      return;
    }
    if (calloutIds.length) {
      this.selectCallout(calloutIds[calloutIds.length - 1]);
      this.selectedCalloutIds = new Set(calloutIds);
      return;
    }
    if (contentIds.length) {
      const last = contentIds[contentIds.length - 1];
      const found = findPart(this.root, last);
      this.selectContent(last, found?.owner?.id || this.root.id);
      this.selectedContentIds = new Set(contentIds);
      return;
    }
    if (selectedId) this.selectCallout(selectedId);
  }

  /** Drop stale merge state after undo/redo or a callout removal. */
  revalidateMergeMode() {
    if (!this.mergeMode) return;
    const ownerFound = findPart(this.root, this.mergeMode.ownerId);
    if (!ownerFound || ownerFound.part.kind !== 'callout') {
      this.mergeMode = null;
      return;
    }
    for (const id of Array.from(this.selectedContentIds)) {
      const found = findPart(this.root, id);
      if (!found || found.owner.id !== this.mergeMode.ownerId || !this.isMergeablePart(found.part)) {
        this.selectedContentIds.delete(id);
      }
    }
    const activeFound = this.activeContentId ? findPart(this.root, this.activeContentId) : null;
    if (!activeFound || activeFound.owner?.id !== this.mergeMode.ownerId || !this.isMergeablePart(activeFound.part)) {
      const lastId = Array.from(this.selectedContentIds).pop();
      this.activeContentId = lastId || null;
      this.activeTextareaEl = null;
      this.selectedId = this.mergeMode.ownerId;
    }
  }

  isSelectedDescendant(id) {
    let found = findPart(this.root, id);
    while (found?.owner) {
      if (this.selectedCalloutIds.has(found.owner.id)) return true;
      found = findPart(this.root, found.owner.id);
    }
    return false;
  }

  duplicateSelectedCallouts() {
    const founds = this.getEffectiveCalloutFounds();
    if (!founds.length) return;
    if (founds.length < 2) {
      this.duplicateCallout(founds[0].owner, founds[0].index);
      return;
    }
    const before = this.captureStructure();
    const created = [];
    for (const found of founds) {
      if (!this.isValidCalloutFound(findPart(this.root, found.part.id))) continue;
      const copy = clonePart(found.part);
      found.owner.parts.splice(found.index + 1, 0, copy);
      created.push(copy.id);
    }
    if (!created.length) return;
    this.clearMultiSelection();
    for (const id of created) this.selectedCalloutIds.add(id);
    if (created.length) this.selectCallout(created[created.length - 1]);
    this.recordStructure(before);
    this.render();
  }

  async removeSelectedCallouts() {
    const founds = this.getEffectiveCalloutFounds();
    if (!founds.length) return;
    if (founds.length < 2) return this.removeCallout(founds[0].owner, founds[0].index);
    if (!await this.confirmDeletion('callout', tr('Удалить {{count}} Callout вместе со всеми вложенными блоками?', { count: founds.length }))) return;
    const before = this.captureStructure();
    const fallbackOwner = founds[0].owner.id;
    const removedContentIds = [];
    const collectContentIds = (node) => {
      for (const part of node.parts || []) {
        if (isContentPart(part)) removedContentIds.push(part.id);
        else if (part.kind === 'callout') collectContentIds(part);
      }
    };
    let removed = 0;
    for (const found of founds) {
      const live = findPart(this.root, found.part.id);
      if (!this.isValidCalloutFound(live)) continue;
      collectContentIds(live.part);
      live.owner.parts.splice(live.index, 1);
      removed += 1;
    }
    if (!removed) return;
    this.pruneDeletedContentIds(removedContentIds);
    this.clearMultiSelection();
    this.selectedId = findPart(this.root, fallbackOwner) ? fallbackOwner : this.root.id;
    this.activeContentId = null;
    this.activeTextareaEl = null;
    this.recordStructure(before);
    this.render();
  }

  duplicateSelectedContent() {
    return this.duplicateSelectedSequence();
  }

  async removeSelectedContent() {
    return this.removeSelectedSequence();
  }

  /** Duplicate content blocks and callout badges as one ordered operation. */
  duplicateSelectedSequence() {
    const founds = this.getMovableSequenceFounds();
    if (!founds.length) return;
    if (founds.length === 1 && isContentPart(founds[0].part)) return this.duplicateParagraph();
    const hasBadge = founds.some((found) => found.part.kind === 'callout');
    const beforeStructure = hasBadge ? this.captureStructure() : null;
    const beforeContent = hasBadge ? null : this.captureContent();
    const created = [];
    for (const found of founds) {
      const live = findPart(this.root, found.part.id);
      if (!this.isValidSequenceFound(live)) continue;
      const copy = clonePart(live.part);
      live.owner.parts.splice(live.index + 1, 0, copy);
      if (isContentPart(copy) && ['text', 'comment', 'quote', 'code'].includes(copy.kind)) this.editingTextIds.add(copy.id);
      created.push(copy.id);
    }
    if (!created.length) return;
    this.clearMultiSelection();
    for (const id of created) this.selectedContentIds.add(id);
    const last = findPart(this.root, created[created.length - 1]);
    if (last) this.selectContent(last.part.id, last.owner?.id || this.selectedId);
    if (hasBadge) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    this.render();
    this.revealSelectedInTree(false);
    this.focusActiveParagraphChip();
  }

  /** Removing a badge deletes the nested callout subtree too. */
  async removeSelectedSequence() {
    const founds = this.getMovableSequenceFounds();
    if (!founds.length) return;
    if (founds.length === 1 && isContentPart(founds[0].part)) return this.removeParagraph();
    const badgeCount = founds.filter((found) => found.part.kind === 'callout').length;
    const kinds = founds.map((found) => found.part.kind);
    const confirmKind = badgeCount ? 'callout'
      : kinds.includes('text') || kinds.includes('comment') || kinds.includes('quote') ? 'text'
        : (kinds[0] || 'text');
    const message = badgeCount
      ? tr('Удалить выбранные элементы контента, включая {{count}} Callout вместе со всеми вложенными блоками?', { count: badgeCount })
      : tr('Удалить {{count}} блоков контента?', { count: founds.length });
    if (!await this.confirmDeletion(confirmKind, message)) return;
    const hasBadge = badgeCount > 0;
    const beforeStructure = hasBadge ? this.captureStructure() : null;
    const beforeContent = hasBadge ? null : this.captureContent();
    const removedContentIds = [];
    const collectContentIds = (node) => {
      for (const part of node.parts || []) {
        if (isContentPart(part)) removedContentIds.push(part.id);
        else if (part.kind === 'callout') collectContentIds(part);
      }
    };
    let removed = 0;
    for (const found of founds) {
      const live = findPart(this.root, found.part.id);
      if (!this.isValidSequenceFound(live)) continue;
      if (live.part.kind === 'callout') collectContentIds(live.part);
      else removedContentIds.push(live.part.id);
      live.owner.parts.splice(live.index, 1);
      removed += 1;
    }
    if (!removed) return;
    this.pruneDeletedContentIds(removedContentIds);
    this.clearMultiSelection();
    this.activeContentId = null;
    this.activeTextareaEl = null;
    if (hasBadge) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    this.render();
  }

  getSelectedCalloutFounds() {
    this.normalizeMultiSelection();
    return Array.from(this.selectedCalloutIds)
      .filter((id) => !this.isSelectedDescendant(id))
      .map((id) => findPart(this.root, id))
      .filter((found) => this.isValidCalloutFound(found));
  }

  /** Sequence selection may mix content blocks and nested callout badges. */
  getSelectedSequenceFounds() {
    this.normalizeMultiSelection();
    return Array.from(this.selectedContentIds)
      .map((id) => findPart(this.root, id))
      .filter((found) => this.isValidSequenceFound(found));
  }

  getSelectedContentFounds() {
    return this.getSelectedSequenceFounds().filter((found) => isContentPart(found.part));
  }

  /** Group when possible, otherwise the single callout shown in the toolbar. */
  getEffectiveCalloutFounds() {
    const group = this.getSelectedCalloutFounds();
    if (group.length) return group;
    const found = findPart(this.root, this.selectedId);
    return this.isValidCalloutFound(found) ? [found] : [];
  }

  /** Content-only set: used by operations that cannot accept a callout badge. */
  getMovableContentFounds() {
    const selected = this.getSelectedContentFounds();
    if (selected.length > 1) return selected;
    const info = this.getActiveContentInfo();
    return info ? [info.found] : [];
  }

  /** Sequence set: used by ordering, duplication and deletion. */
  getMovableSequenceFounds() {
    const selected = this.getSelectedSequenceFounds();
    if (selected.length > 1) return selected;
    const info = this.getActiveItemInfo();
    return info ? [info.found] : [];
  }

  /** Target callout is picked directly in the tree, not in a separate modal. */
  startContentMoveToCallout() {
    if (this.pendingContentMove) {
      this.cancelContentMoveToCallout();
      return;
    }
    if (this.mergeMode) this.mergeMode = null;
    const founds = this.getMovableSequenceFounds();
    if (!founds.length) return;
    if (this.countAvailableCalloutTargets(founds) === 0) {
      new Notice(tr('Нет другого Callout, куда можно перенести выбранный блок.'));
      return;
    }
    const excludedIds = new Set(founds.map((found) => found.owner.id));
    this.pendingContentMove = { founds, excludedIds };
    this.collapsedIds.clear();
    this.render();
  }

  cancelContentMoveToCallout() {
    if (!this.pendingContentMove) return;
    this.pendingContentMove = null;
    this.render();
  }

  isContentMoveTarget(node) {
    const pending = this.pendingContentMove;
    if (!pending || node?.kind !== 'callout' || pending.excludedIds.has(node.id)) return false;
    return this.isValidSequenceMoveTarget(node, pending.founds);
  }

  completeContentMoveToCallout(targetOwner) {
    const pending = this.pendingContentMove;
    if (!pending) return;
    const founds = pending.founds
      .map((found) => findPart(this.root, found?.part?.id))
      .filter((found) => this.isValidSequenceFound(found));
    const target = findPart(this.root, targetOwner?.id);
    if (!this.isValidCalloutTarget(target) || !founds.length || !this.isContentMoveTarget(target.part)) {
      new Notice(tr('Этот Callout нельзя использовать как цель. Выберите другой.'));
      this.revalidatePendingContentMove();
      this.render();
      return;
    }
    this.pendingContentMove = null;
    this.moveContentToCallout(target.part, founds);
  }

  moveContentToCallout(targetOwner, founds) {
    if (!this.isValidSequenceMoveTarget(targetOwner, founds)) return;
    const resolved = founds
      .map((found) => findPart(this.root, found?.part?.id))
      .filter((found) => this.isValidSequenceFound(found)
        && found.owner.id !== targetOwner.id
        && !(found.part.kind === 'callout' && this.isCalloutInside(targetOwner.id, found.part.id)));
    if (!resolved.length) return;
    const hasBadge = resolved.some((found) => found.part.kind === 'callout');
    const beforeStructure = hasBadge ? this.captureStructure() : null;
    const beforeContent = hasBadge ? null : this.captureContent();
    for (const { owner, items } of this.groupFoundsByOwner(resolved).values()) {
      if (owner.id === targetOwner.id) continue;
      targetOwner.parts.push(...this.removeFoundsFromOwner(owner, items));
    }
    if (hasBadge) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    // Keep the moved items selected in their NEW owner so the content toolbar
    // and undo/redo remain visible after the move.
    this.selectedContentIds = new Set(resolved.map((found) => found.part.id));
    this.selectContent(resolved[resolved.length - 1].part.id, targetOwner.id);
    this.render();
    this.revealSelectedInTree(false);
    this.focusActiveParagraphChip();
  }

  groupFoundsByOwner(founds) {
    const groups = new Map();
    for (const found of founds) {
      if (!groups.has(found.owner.id)) groups.set(found.owner.id, { owner: found.owner, items: [] });
      groups.get(found.owner.id).items.push(found);
    }
    for (const group of groups.values()) group.items.sort((a, b) => a.index - b.index);
    return groups;
  }

  /** Split selected siblings into contiguous runs so gaps are not swallowed. */
  groupSelectedRuns(founds) {
    const result = [];
    for (const { owner, items } of this.groupFoundsByOwner(founds).values()) {
      const byId = new Map(items.map((item) => [item.part.id, item]));
      let run = null;
      owner.parts.forEach((part, index) => {
        const found = byId.get(part.id);
        if (!found) {
          run = null;
          return;
        }
        if (!run) {
          run = { owner, items: [] };
          result.push(run);
        }
        run.items.push({ ...found, index });
      });
    }
    return result;
  }

  removeFoundsFromOwner(owner, items) {
    const ids = new Set(items.map((item) => item.part.id));
    owner.parts = owner.parts.filter((part) => !ids.has(part.id));
    return items.map((item) => item.part);
  }

  /** Feasibility checks are shared by the toolbar and by the operations. */
  canMoveCallouts(direction, founds = this.getEffectiveCalloutFounds()) {
    if (!founds.length) return false;
    const selectedIds = new Set(founds.map((found) => found.part.id));
    const runs = this.groupSelectedRuns(founds);
    return runs.length > 0 && runs.every(({ owner, items }) => {
      const firstIndex = owner.parts.findIndex((part) => part === items[0].part);
      const lastIndex = owner.parts.findIndex((part) => part === items[items.length - 1].part);
      if (firstIndex < 0 || lastIndex < 0) return false;
      const neighbour = direction < 0
        ? owner.parts.slice(0, firstIndex).reverse().find((part) => part.kind === 'callout' && !selectedIds.has(part.id))
        : owner.parts.slice(lastIndex + 1).find((part) => part.kind === 'callout' && !selectedIds.has(part.id));
      return Boolean(neighbour);
    });
  }

  canIndentCallouts(direction, founds = this.getEffectiveCalloutFounds()) {
    if (!founds.length) return false;
    const isIndent = direction === 'indent' || direction > 0;
    if (isIndent) {
      const selectedIds = new Set(founds.map((found) => found.part.id));
      const runs = this.groupSelectedRuns(founds);
      return runs.length > 0 && runs.every(({ owner, items }) => {
        const firstIndex = owner.parts.findIndex((part) => part === items[0].part);
        if (firstIndex < 0) return false;
        return Boolean(owner.parts.slice(0, firstIndex).reverse()
          .find((part) => part.kind === 'callout' && !selectedIds.has(part.id)));
      });
    }
    return founds.every((found) => Boolean(findPart(this.root, found.owner.id)?.owner));
  }

  /** Left/right ordering accepts both content blocks and callout badges. */
  canMoveContentHorizontal(direction, founds = this.getMovableSequenceFounds()) {
    const selectedIds = new Set(founds.map((found) => found.part.id));
    return founds.some((found) => {
      const parts = found.owner.parts;
      const index = parts.findIndex((part) => part === found.part);
      if (index < 0) return false;
      if (direction < 0) {
        for (let i = index - 1; i >= 0; i--) {
          if (isSequencePart(parts[i]) && !selectedIds.has(parts[i].id)) return true;
        }
      } else {
        for (let i = index + 1; i < parts.length; i++) {
          if (isSequencePart(parts[i]) && !selectedIds.has(parts[i].id)) return true;
        }
      }
      return false;
    });
  }

  canMoveContentToSibling(direction, founds = this.getMovableSequenceFounds()) {
    const selectedIds = new Set(founds.map((found) => found.part.id));
    return founds.length > 0 && founds.every((found) => {
      const location = findPart(this.root, found.owner.id);
      if (!location?.owner) return false;
      const target = adjacentCallout(location.owner.parts, location.index, direction);
      if (!target || selectedIds.has(target.id)) return false;
      return !founds.some((item) => item.part.kind === 'callout' && this.isCalloutInside(target.id, item.part.id));
    });
  }

  canMoveContentVertical(direction, founds = this.getMovableSequenceFounds()) {
    const selectedIds = new Set(founds.map((found) => found.part.id));
    return founds.length > 0 && founds.every((found) => {
      if (direction < 0) {
        const location = findPart(this.root, found.owner.id);
        if (!location?.owner) return false;
        return !founds.some((item) => item.part.kind === 'callout' && this.isCalloutInside(location.owner.id, item.part.id));
      }
      return found.owner.parts.some((part) => part.kind === 'callout'
        && !selectedIds.has(part.id)
        && !founds.some((item) => item.part.kind === 'callout' && this.isCalloutInside(part.id, item.part.id)));
    });
  }

  /** Re-resolve IDs after a move: their old owner may no longer contain them. */
  selectLastFound(founds, isContent = false) {
    const resolved = (founds || [])
      .map((found) => findPart(this.root, found?.part?.id))
      .filter((found) => isContent ? this.isValidSequenceFound(found) : this.isValidCalloutFound(found));
    if (!resolved.length) return;
    const last = resolved[resolved.length - 1];
    if (isContent) {
      this.selectedContentIds = new Set(resolved.map((found) => found.part.id));
      this.selectContent(last.part.id, last.owner.id);
    } else {
      this.selectedCalloutIds = new Set(resolved.map((found) => found.part.id));
      this.selectCallout(last.part.id);
    }
  }

  /** Neighbour move for a group of callouts. One structure undo step. */
  moveSelectedCallouts(direction) {
    const founds = this.getEffectiveCalloutFounds();
    if (!founds.length || !this.canMoveCallouts(direction, founds)) return;
    if (founds.length < 2) return this.moveCallout(founds[0], direction);
    const before = this.captureStructure();
    let changed = false;
    const selectedIds = new Set(founds.map((found) => found.part.id));
    const runs = this.groupSelectedRuns(founds);
    if (direction > 0) runs.reverse();
    for (const { owner, items } of runs) {
      const firstIndex = owner.parts.findIndex((part) => part.id === items[0].part.id);
      const lastIndex = owner.parts.findIndex((part) => part.id === items[items.length - 1].part.id);
      if (firstIndex < 0 || lastIndex < 0) continue;
      const neighbour = direction < 0
        ? owner.parts.slice(0, firstIndex).reverse().find((part) => part.kind === 'callout' && !selectedIds.has(part.id))
        : owner.parts.slice(lastIndex + 1).find((part) => part.kind === 'callout' && !selectedIds.has(part.id));
      if (!neighbour) continue;
      const moving = this.removeFoundsFromOwner(owner, items);
      const neighbourIndex = owner.parts.findIndex((part) => part.id === neighbour.id);
      if (neighbourIndex < 0) continue;
      owner.parts.splice(neighbourIndex + (direction > 0 ? 1 : 0), 0, ...moving);
      changed = true;
    }
    if (!changed) return;
    this.recordStructure(before);
    this.selectLastFound(founds);
    this.render();
  }

  /** Indent/outdent for a group of callouts. One structure undo step. */
  moveSelectedCalloutsIndent(direction) {
    const isIndent = direction === 'indent' || direction > 0;
    const founds = this.getEffectiveCalloutFounds();
    if (!founds.length || !this.canIndentCallouts(direction, founds)) return;
    if (founds.length < 2) return this.changeIndent(founds[0], isIndent ? 'indent' : 'outdent');
    const before = this.captureStructure();
    let changed = false;
    if (isIndent) {
      const selectedIds = new Set(founds.map((found) => found.part.id));
      const runs = this.groupSelectedRuns(founds);
      runs.reverse();
      for (const { owner, items } of runs) {
        const firstIndex = owner.parts.findIndex((part) => part.id === items[0].part.id);
        if (firstIndex < 0) continue;
        const previous = owner.parts.slice(0, firstIndex).reverse()
          .find((part) => part.kind === 'callout' && !selectedIds.has(part.id));
        if (!previous) continue;
        previous.parts.push(...this.removeFoundsFromOwner(owner, items));
        changed = true;
      }
    } else {
      const groups = [...this.groupFoundsByOwner(founds).values()];
      groups.sort((a, b) =>
        (findPart(this.root, b.owner.id)?.index ?? -1) - (findPart(this.root, a.owner.id)?.index ?? -1));
      for (const { owner, items } of groups) {
        const parentLocation = findPart(this.root, owner.id);
        if (!parentLocation?.owner) continue;
        const moving = this.removeFoundsFromOwner(owner, items);
        parentLocation.owner.parts.splice(parentLocation.index + 1, 0, ...moving);
        changed = true;
      }
    }
    if (!changed) return;
    this.recordStructure(before);
    this.selectLastFound(founds);
    this.render();
  }

  /** Reorder selected sequence items inside their callout. One undo step. */
  moveSelectedContentHorizontal(direction) {
    const founds = this.getMovableSequenceFounds();
    if (!founds.length || !this.canMoveContentHorizontal(direction, founds)) return;
    if (founds.length < 2) return this.moveParagraphHorizontal(direction);
    const beforeContent = this.captureContent();
    const beforeStructure = founds.some((found) => found.part.kind === 'callout')
      ? this.captureStructure()
      : null;
    const selectedIds = new Set(founds.map((found) => found.part.id));
    const ordered = [...founds].sort((a, b) => direction < 0 ? a.index - b.index : b.index - a.index);
    let changed = false;
    for (const found of ordered) {
      const parts = found.owner.parts;
      const index = parts.findIndex((part) => part.id === found.part.id);
      if (index < 0) continue;
      let neighbourIndex = -1;
      if (direction < 0) {
        for (let i = index - 1; i >= 0; i--) {
          if (isSequencePart(parts[i]) && !selectedIds.has(parts[i].id)) { neighbourIndex = i; break; }
        }
      } else {
        for (let i = index + 1; i < parts.length; i++) {
          if (isSequencePart(parts[i]) && !selectedIds.has(parts[i].id)) { neighbourIndex = i; break; }
        }
      }
      if (neighbourIndex < 0) continue;
      const swap = parts[index];
      parts[index] = parts[neighbourIndex];
      parts[neighbourIndex] = swap;
      changed = true;
    }
    if (!changed) return;
    if (beforeStructure) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    this.selectLastFound(founds, true);
    this.render();
    this.focusActiveParagraphChip();
  }

  /** Move selected sequence items to the neighbouring callout. One undo step. */
  moveSelectedContentToSiblingCallout(direction) {
    const founds = this.getMovableSequenceFounds();
    if (!founds.length || !this.canMoveContentToSibling(direction, founds)) return;
    if (founds.length < 2) return this.moveParagraphToSiblingCallout(direction);
    const hasBadge = founds.some((found) => found.part.kind === 'callout');
    const beforeStructure = hasBadge ? this.captureStructure() : null;
    const beforeContent = hasBadge ? null : this.captureContent();
    const selectedIds = new Set(founds.map((found) => found.part.id));
    let changed = false;
    const groups = [...this.groupFoundsByOwner(founds).values()];
    // Insertion at the start reverses processing order; undo that so the
    // selected items keep their original relative order.
    if (direction > 0) groups.reverse();
    for (const { owner, items } of groups) {
      const ownerLocation = findPart(this.root, owner.id);
      if (!ownerLocation?.owner) continue;
      const targetOwner = adjacentCallout(ownerLocation.owner.parts, ownerLocation.index, direction);
      if (!targetOwner || selectedIds.has(targetOwner.id)) continue;
      if (founds.some((found) => found.part.kind === 'callout' && this.isCalloutInside(targetOwner.id, found.part.id))) continue;
      const moving = this.removeFoundsFromOwner(owner, items);
      targetOwner.parts.splice(direction < 0 ? targetOwner.parts.length : 0, 0, ...moving);
      changed = true;
    }
    if (!changed) return;
    if (hasBadge) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    this.selectLastFound(founds, true);
    this.render();
    this.revealSelectedInTree(false);
    this.focusActiveParagraphChip();
  }

  /** Move selected sequence items into parent/child callout. One undo step. */
  moveSelectedContentVertical(direction) {
    const founds = this.getMovableSequenceFounds();
    if (!founds.length || !this.canMoveContentVertical(direction, founds)) return;
    if (founds.length < 2) return this.moveParagraphVertical(direction);
    const hasBadge = founds.some((found) => found.part.kind === 'callout');
    const beforeStructure = hasBadge ? this.captureStructure() : null;
    const beforeContent = hasBadge ? null : this.captureContent();
    const selectedIds = new Set(founds.map((found) => found.part.id));
    let changed = false;
    const groups = [...this.groupFoundsByOwner(founds).values()];
    if (direction < 0) {
      groups.sort((a, b) =>
        (findPart(this.root, b.owner.id)?.index ?? -1) - (findPart(this.root, a.owner.id)?.index ?? -1));
      for (const { owner, items } of groups) {
        const parentLocation = findPart(this.root, owner.id);
        if (!parentLocation?.owner) continue;
        if (founds.some((found) => found.part.kind === 'callout' && this.isCalloutInside(parentLocation.owner.id, found.part.id))) continue;
        const moving = this.removeFoundsFromOwner(owner, items);
        parentLocation.owner.parts.splice(parentLocation.index + 1, 0, ...moving);
        changed = true;
      }
    } else {
      for (const { owner, items } of groups) {
        const child = owner.parts.find((part) => part.kind === 'callout'
          && !selectedIds.has(part.id)
          && !founds.some((found) => found.part.kind === 'callout' && this.isCalloutInside(part.id, found.part.id)));
        if (!child) continue;
        child.parts.push(...this.removeFoundsFromOwner(owner, items));
        changed = true;
      }
    }
    if (!changed) return;
    if (hasBadge) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    this.selectLastFound(founds, true);
    this.render();
    this.revealSelectedInTree(false);
    this.focusActiveParagraphChip();
  }

  renderContentToolbar() {
    if (!this.contentToolbarEl) return;
    this.contentToolbarEl.toggleClass('is-visible', Boolean(this.pendingContentMove) || Boolean(this.mergeMode) || Boolean(this.getActiveItemInfo()));
    this.contentToolbarEl.toggleClass('is-move-mode', Boolean(this.pendingContentMove));
    this.contentToolbarEl.toggleClass('is-merge-mode', Boolean(this.mergeMode));
    if (this.pendingContentMove) {
      const count = this.pendingContentMove.founds.length;
      this.contentToolbarEl.createSpan({
        cls: 'cl-content-toolbar-label',
        text: count > 1
          ? tr('ПЕРЕНЕСТИ {{count}} БЛОКА → ВЫБЕРИ CALLOUT В ДРЕВЕ', { count })
          : tr('ПЕРЕНЕСТИ БЛОК → ВЫБЕРИ CALLOUT В ДРЕВЕ')
      });
      this.makeIconAction(this.contentToolbarEl, 'x', tr('Отменить перенос (Esc)'), () => this.cancelContentMoveToCallout());
      const undo = this.makeIconAction(this.contentToolbarEl, 'rotate-ccw',
        this.historyBlockedTooltip('content', false) || tr('Отменить изменение контента'), () => this.undoScope('content'));
      const redo = this.makeIconAction(this.contentToolbarEl, 'rotate-cw',
        this.historyBlockedTooltip('content', true) || tr('Повторить изменение контента'), () => this.redoScope('content'));
      undo.disabled = !this.canUndoScope('content');
      redo.disabled = !this.canRedoScope('content');
      return;
    }
    if (this.mergeMode) {
      const selected = this.getMergeSelectionFounds();
      this.contentToolbarEl.createSpan({
        cls: 'cl-content-toolbar-label',
        text: selected.length >= 2
          ? tr('ОБЪЕДИНИТЬ ТЕКСТ: ВЫБРАНО {{count}} — ПОДТВЕРДИТЕ', { count: selected.length })
          : tr('ОБЪЕДИНИТЬ ТЕКСТ: ВЫБЕРИТЕ 2+ БЛОКА')
      });
      const confirm = this.makeIconAction(this.contentToolbarEl, 'merge',
        tr('Объединить выбранные текстовые блоки'), () => this.completeMerge());
      confirm.classList.add('cl-merge-confirm');
      confirm.disabled = selected.length < 2;
      this.makeIconAction(this.contentToolbarEl, 'x', tr('Отменить объединение (Esc)'), () => this.cancelMergeMode());
      const undo = this.makeIconAction(this.contentToolbarEl, 'rotate-ccw',
        this.historyBlockedTooltip('content', false) || tr('Отменить изменение контента'), () => this.undoScope('content'));
      const redo = this.makeIconAction(this.contentToolbarEl, 'rotate-cw',
        this.historyBlockedTooltip('content', true) || tr('Повторить изменение контента'), () => this.redoScope('content'));
      undo.disabled = !this.canUndoScope('content');
      redo.disabled = !this.canRedoScope('content');
      return;
    }
    const info = this.getActiveItemInfo();
    if (!info) return;

    const movable = this.getMovableSequenceFounds();
    const multiple = movable.length > 1;
    const badgeSelected = movable.some((found) => found.part.kind === 'callout');
    // Content actions deliberately use a different icon set from the callout
    // toolbar, even where the operation feels similar.
    const toPrevCallout = this.makeIconAction(this.contentToolbarEl, 'arrow-left',
      multiple ? tr('Переместить выбранные блоки в предыдущий соседний Callout') : tr('Переместить блок в предыдущий соседний Callout'),
      () => this.moveSelectedContentToSiblingCallout(-1));
    const toNextCallout = this.makeIconAction(this.contentToolbarEl, 'arrow-right',
      multiple ? tr('Переместить выбранные блоки в следующий соседний Callout') : tr('Переместить блок в следующий соседний Callout'),
      () => this.moveSelectedContentToSiblingCallout(1));
    const left = this.makeIconAction(this.contentToolbarEl, 'chevrons-left',
      badgeSelected && !multiple ? tr('Бейдж Callout левее в этом Callout')
        : multiple ? tr('Сдвинуть выбранные блоки левее в этом Callout') : tr('Блок левее в этом Callout'),
      () => this.moveSelectedContentHorizontal(-1));
    const right = this.makeIconAction(this.contentToolbarEl, 'chevrons-right',
      badgeSelected && !multiple ? tr('Бейдж Callout правее в этом Callout')
        : multiple ? tr('Сдвинуть выбранные блоки правее в этом Callout') : tr('Блок правее в этом Callout'),
      () => this.moveSelectedContentHorizontal(1));
    const toParent = this.makeIconAction(this.contentToolbarEl, 'arrow-up',
      multiple ? tr('Переместить выбранные блоки в родительский Callout') : tr('Переместить блок в родительский Callout'),
      () => this.moveSelectedContentVertical(-1));
    const toChild = this.makeIconAction(this.contentToolbarEl, 'arrow-down',
      multiple ? tr('Переместить выбранные блоки в дочерний Callout') : tr('Переместить блок в дочерний Callout'),
      () => this.moveSelectedContentVertical(1));
    const toChosen = this.makeIconAction(this.contentToolbarEl, 'corner-down-right',
      multiple ? tr('Перенести выбранные блоки в Callout (выбрать в древе)') : tr('Перенести блок в Callout (выбрать в древе)'),
      () => this.startContentMoveToCallout());
    toChosen.setAttribute('aria-pressed', 'false');
    const merge = this.makeIconAction(this.contentToolbarEl, 'merge',
      tr('Объединить текстовые блоки'),
      () => this.startMergeMode());
    merge.classList.add('cl-merge-toggle');
    merge.setAttribute('aria-pressed', 'false');
    const duplicate = this.makeIconAction(this.contentToolbarEl, 'layers',
      multiple ? tr('Дублировать выбранные элементы контента') : tr('Дублировать блок'),
      () => this.duplicateSelectedSequence());
    const remove = this.makeIconAction(this.contentToolbarEl, 'trash',
      multiple ? tr('Удалить выбранные элементы контента') : tr('Удалить блок'),
      () => this.removeSelectedSequence(), true);
    const undo = this.makeIconAction(this.contentToolbarEl, 'rotate-ccw',
      this.historyBlockedTooltip('content', false) || tr('Отменить изменение контента'),
      () => this.undoScope('content'));
    const redo = this.makeIconAction(this.contentToolbarEl, 'rotate-cw',
      this.historyBlockedTooltip('content', true) || tr('Повторить изменение контента'),
      () => this.redoScope('content'));
    this.makeObjectBadge(
      this.contentToolbarEl,
      multiple ? `×${movable.length}` : `№${info.number}`,
      multiple
        ? tr('Выбрано блоков: {{count}}', { count: movable.length })
        : tr('Выбран блок {{number}}', { number: info.number })
    );

    // Cross-callout moves accept the whole sequence, including callout badges
    // and mixed groups. Cycle-prone targets are filtered by the move helpers.
    toPrevCallout.disabled = !this.canMoveContentToSibling(-1, movable);
    toNextCallout.disabled = !this.canMoveContentToSibling(1, movable);
    left.disabled = !this.canMoveContentHorizontal(-1, movable);
    right.disabled = !this.canMoveContentHorizontal(1, movable);
    toParent.disabled = !this.canMoveContentVertical(-1, movable);
    toChild.disabled = !this.canMoveContentVertical(1, movable);
    toChosen.disabled = this.countAvailableCalloutTargets(movable) === 0;
    merge.disabled = !this.getMergeCandidateOwnerId();
    duplicate.disabled = false;
    remove.disabled = false;
    undo.disabled = !this.canUndoScope('content');
    redo.disabled = !this.canRedoScope('content');
  }

  isCalloutCollapsed(node) {
    if (!this.treeQuery) return this.collapsedIds.has(node.id);
    if (this.searchExpandedIds.has(node.id)) return false;
    return Boolean(this.collapsedBeforeSearch?.has(node.id));
  }

  renderTree() {
    // Rebuilding the tree used to reset its scroll position, which made
    // selecting a content block or another callout visibly jerk the viewport.
    this.reconcileSelection();
    const treeScrollTop = this.treeEl?.scrollTop || 0;
    const treeScrollLeft = this.treeEl?.scrollLeft || 0;
    this.treeToolbarEl.empty();
    this.contentToolbarEl?.empty();
    this.treeEl.empty();
    this.treeEl.toggleClass('is-content-focus', Boolean(this.activeContentId && this.getActiveItemInfo()));
    this.treeEl.toggleClass('is-content-move-mode', Boolean(this.pendingContentMove));
    this.treeEl.toggleClass('is-merge-mode', Boolean(this.mergeMode));
    this.renderContentToolbar();
    const selected = findPart(this.root, this.selectedId);
    const calloutFounds = this.getEffectiveCalloutFounds();
    const multiCallouts = calloutFounds.length > 1;

    // First button: nesting chain. Second button: same-level neighbour.
    this.makeIconAction(this.treeToolbarEl, 'corner-down-right',
      tr('Добавить вложенный Callout (следующий уровень вложенности)'),
      () => this.addCallout());
    const addSibling = this.makeIconAction(this.treeToolbarEl, 'list-plus',
      tr('Добавить Callout на том же уровне'),
      () => {
        if (selected?.owner) this.addSiblingCallout(selected.owner, selected.index);
      });
    addSibling.disabled = multiCallouts || !selected?.owner;

    const totalCallouts = getTreeCounts(this.root).callouts;
    // Grouped moves always carry whole subtrees; the single-node mode toggle
    // must not suggest otherwise. It is irrelevant with one callout as well.
    if (totalCallouts <= 1 && this.moveMode !== 'branch') this.moveMode = 'branch';
    if (totalCallouts > 1) {
      const modeButton = this.makeIconAction(this.treeToolbarEl,
        this.moveMode === 'branch' ? 'list-tree' : 'square',
        this.moveMode === 'branch'
          ? tr('Режим: вместе с дочерними Callout. Нажмите для переключения')
          : tr('Режим: только выбранный Callout. Нажмите для переключения'),
        () => {
          this.moveMode = this.moveMode === 'branch' ? 'single' : 'branch';
          this.renderTree();
        });
      modeButton.classList.add('cl-mode-toggle');
      modeButton.setAttribute('aria-pressed', String(this.moveMode === 'branch'));
      modeButton.disabled = multiCallouts;
    }

    const up = this.makeIconAction(this.treeToolbarEl, 'arrow-up',
      multiCallouts ? tr('Переместить выбранные Callout выше') : tr('Переместить Callout выше'),
      () => this.moveSelectedCallouts(-1));
    const down = this.makeIconAction(this.treeToolbarEl, 'arrow-down',
      multiCallouts ? tr('Переместить выбранные Callout ниже') : tr('Переместить Callout ниже'),
      () => this.moveSelectedCallouts(1));
    const outdent = this.makeIconAction(this.treeToolbarEl, 'outdent',
      multiCallouts ? tr('Вынести выбранные Callout на уровень выше') : tr('Вынести Callout на уровень выше'),
      () => this.moveSelectedCalloutsIndent(-1));
    const indent = this.makeIconAction(this.treeToolbarEl, 'indent',
      multiCallouts ? tr('Вложить выбранные Callout в предыдущий') : tr('Вложить Callout в предыдущий'),
      () => this.moveSelectedCalloutsIndent(1));
    const duplicate = this.makeIconAction(this.treeToolbarEl, 'copy',
      multiCallouts ? tr('Дублировать выбранные Callout') : tr('Дублировать Callout'),
      () => this.duplicateSelectedCallouts());
    const remove = this.makeIconAction(this.treeToolbarEl, 'trash-2',
      multiCallouts ? tr('Удалить выбранные Callout') : tr('Удалить Callout'),
      () => this.removeSelectedCallouts(), true);
    const undoEntry = this.structureUndoStack[this.structureUndoStack.length - 1];
    const redoEntry = this.structureRedoStack[this.structureRedoStack.length - 1];
    const undoLabel = undoEntry?.__label;
    const redoLabel = redoEntry?.__label;
    const undo = this.makeIconAction(this.treeToolbarEl, 'undo-2',
      this.historyBlockedTooltip('tree', false)
        || (undoLabel ? tr('Отменить: {{action}}', { action: tr(undoLabel) }) : tr('Отменить изменение древа Callout')),
      () => this.undoScope('tree'));
    const redo = this.makeIconAction(this.treeToolbarEl, 'redo-2',
      this.historyBlockedTooltip('tree', true)
        || (redoLabel ? tr('Повторить: {{action}}', { action: tr(redoLabel) }) : tr('Повторить изменение древа Callout')),
      () => this.redoScope('tree'));
    if (selected) {
      const ordinal = this.getCalloutOrdinal(this.selectedId);
      this.makeObjectBadge(
        this.treeToolbarEl,
        multiCallouts ? `×${calloutFounds.length}` : `№${ordinal}`,
        multiCallouts
          ? tr('Выбрано Callout: {{count}}', { count: calloutFounds.length })
          : tr('Выбран Callout {{number}}', { number: ordinal })
      );
    }

    duplicate.disabled = !calloutFounds.length;
    remove.disabled = !calloutFounds.length;
    up.disabled = !this.canMoveCallouts(-1, calloutFounds);
    down.disabled = !this.canMoveCallouts(1, calloutFounds);
    outdent.disabled = !this.canIndentCallouts(-1, calloutFounds);
    indent.disabled = !this.canIndentCallouts(1, calloutFounds);
    // The tree toolbar only undoes tree actions; the content toolbar undoes
    // content actions. Ctrl+Z stays the single chronological undo for both.
    undo.disabled = !this.canUndoScope('tree');
    redo.disabled = !this.canRedoScope('tree');
    if (this.pendingContentMove) {
      for (const button of this.treeToolbarEl.querySelectorAll('button')) button.disabled = true;
    }

    this.renderTreeEntry(this.root, 0);
    this.treeEl.scrollTop = treeScrollTop;
    this.treeEl.scrollLeft = treeScrollLeft;
  }

  renderTreeEntry(node, depth, parent = this.treeEl) {
    const info = getTypeDefinition(node.type || DEFAULT_TYPE);
    const color = getCalloutColor(node.type || DEFAULT_TYPE);
    const childCallouts = (node.parts || []).filter((part) => part.kind === 'callout');
    const ownSequence = sequenceParts(node);
    const mergeOwner = Boolean(this.mergeMode && this.mergeMode.ownerId === node.id);
    const mergeOrderMap = mergeOwner ? this.getMergeOrderMap() : null;
    const collapsed = this.isCalloutCollapsed(node);
    const contentActive = Boolean(this.activeContentId && ownSequence.some((part) => part.id === this.activeContentId));
    const searchTerm = this.normalizeSearchText(this.treeQuery);
    const activeMatch = this.searchMatches[this.activeMatchIndex];
    const searchMatch = Boolean(searchTerm) && this.searchMatchCalloutIds.has(node.id);
    const searchActive = searchMatch && activeMatch?.calloutId === node.id;
    const ownMatch = Boolean(searchTerm) && ownSequence.some((part) =>
      this.searchMatchContentIds.has(part.id)
      || (part.kind === 'callout' && this.searchMatchCalloutIds.has(part.id))
    );
    const row = parent.createDiv({
      cls: [
        'cl-tree-row',
        this.selectedId === node.id ? 'is-selected' : '',
        (this.selectedCalloutIds.has(node.id) || this.selectedContentIds.has(node.id)) ? 'is-multi-selected' : '',
        childCallouts.length ? 'has-children' : '',
        contentActive ? 'is-content-active' : '',
        mergeOwner ? 'is-merge-owner' : '',
        searchMatch ? 'cl-search-match' : '',
        searchActive ? 'cl-search-active' : '',
        this.pendingContentMove ? (this.isContentMoveTarget(node) ? 'is-move-target' : 'is-move-source') : ''
      ].filter(Boolean).join(' '),
      attr: { 'data-part-id': node.id }
    });
    row.style.setProperty('--cl-type-color', color);
    row.style.setProperty('--cl-depth', String(depth));

    if (childCallouts.length) {
      const toggle = row.createEl('button', {
        cls: 'cl-tree-toggle',
        attr: { type: 'button', 'aria-label': tr('Свернуть ветвь'), 'aria-expanded': String(!collapsed) }
      });
      setIcon(toggle, collapsed ? 'chevron-right' : 'chevron-down');
      setTooltip(toggle, tr('Свернуть ветвь'), { placement: 'top' });
      // During a tree-based content move every callout must stay reachable.
      toggle.disabled = Boolean(this.pendingContentMove);
      toggle.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (this.pendingContentMove) return;
        if (collapsed) {
          this.collapsedIds.delete(node.id);
          this.collapsedBeforeSearch?.delete(node.id);
          this.searchExpandedIds.add(node.id);
        } else {
          this.collapsedIds.add(node.id);
          if (this.collapsedBeforeSearch) this.collapsedBeforeSearch.add(node.id);
          this.searchExpandedIds.delete(node.id);
        }
        // A chevron belongs to the callout branch, so clear any content-block
        // selection before re-rendering the tree and details.
        this.clearMultiSelection();
        this.selectCallout(node.id);
        this.render();
      });
    }

    const selectButton = row.createEl('button', { cls: 'cl-tree-select', attr: { type: 'button', 'aria-label': tr('Выбрать {{title}}', { title: node.title || displayTitlePlaceholder(this.plugin.settings.titlePlaceholder) }) } });
    const icon = selectButton.createSpan({ cls: 'cl-tree-icon' });
    if (info.icon) setIcon(icon, info.icon);
    // While searching, show the type as text too. A coloured icon alone does
    // not explain why a callout whose title has no matching words was hit.
    if (searchTerm) {
      const typeLabel = selectButton.createSpan({ cls: 'cl-tree-type-label' });
      this.appendHighlightedText(typeLabel, node.type || DEFAULT_TYPE, searchTerm);
    }
    const name = selectButton.createEl('span', { cls: `cl-tree-name ${node.title ? '' : 'is-placeholder'}`.trim() });
    this.appendHighlightedText(name, node.title || displayTitlePlaceholder(this.plugin.settings.titlePlaceholder), searchTerm);
    if (ownSequence.length >= 1) {
      const chip = selectButton.createSpan({
        cls: `cl-paragraph-chip ${ownMatch ? 'cl-search-match' : ''}`.trim(),
        attr: { 'aria-label': tr('Блоков контента: {{count}}', { count: ownSequence.length }) }
      });
      chip.style.setProperty('--cl-type-color', color);
      const chipIcon = chip.createSpan({ cls: 'cl-paragraph-chip-icon' });
      setIcon(chipIcon, 'layers');
      chip.createSpan({ cls: 'cl-paragraph-chip-number', text: String(ownSequence.length) });
    }
    const activateCallout = (event) => {
      if (this.pendingContentMove) {
        event.preventDefault();
        event.stopPropagation();
        if (this.isContentMoveTarget(node)) this.completeContentMoveToCallout(node);
        else new Notice(tr('Этот Callout нельзя использовать как цель. Выберите другой.'));
        return;
      }
      this.toggleCalloutSelection(node.id, event.ctrlKey || event.metaKey);
      this.render();
    };
    selectButton.addEventListener('click', activateCallout);
    // The whole row is clickable, not only its title and icon. The chevron
    // keeps its own handler and stops propagation.
    row.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('.cl-tree-select, .cl-tree-toggle')) return;
      activateCallout(event);
    });

    // Keep matching badges visible even when their callout is not selected.
    if (ownSequence.length && (this.selectedId === node.id || ownMatch)) {
      const strip = parent.createDiv({ cls: 'cl-paragraph-strip' });
      strip.style.setProperty('--cl-depth', String(depth));
      ownSequence.forEach((part, contentIndex) => {
        const number = contentIndex + 1;
        if (part.kind === 'callout') {
          const chipMatch = Boolean(this.treeQuery) && this.searchMatchCalloutIds.has(part.id);
          const chipActive = chipMatch && activeMatch?.calloutId === part.id;
          const chip = strip.createEl('button', {
            cls: [
              'cl-paragraph-chip',
              'cl-paragraph-chip-callout',
              this.activeContentId === part.id ? 'is-active' : '',
              this.selectedContentIds.has(part.id) ? 'is-multi-selected' : '',
              chipMatch ? 'cl-search-match' : '',
              chipActive ? 'cl-search-active' : ''
            ].filter(Boolean).join(' '),
            attr: {
              type: 'button',
              'aria-label': tr('Callout {{number}}', { number }),
              'data-sequence-id': part.id,
              'data-callout-id': part.id
            }
          });
          chip.style.setProperty('--cl-type-color', getCalloutColor(part.type || DEFAULT_TYPE));
          if (mergeOwner) {
            chip.classList.add('is-merge-disabled');
            chip.disabled = true;
          }
          const chipIcon = chip.createSpan({ cls: 'cl-paragraph-chip-icon' });
          setIcon(chipIcon, getCalloutBadgeIcon());
          chip.createSpan({ cls: 'cl-paragraph-chip-number', text: String(number) });
          chip.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            if (this.pendingContentMove) {
              this.cancelContentMoveToCallout();
              return;
            }
            this.toggleSequenceSelection(part.id, node.id, event.ctrlKey || event.metaKey);
            this.revealSelectedInTree(false);
            this.renderDetails({ scrollToActive: true });
            requestAnimationFrame(() => {
              const activeChip = this.treeEl?.querySelector(`.cl-paragraph-strip .cl-paragraph-chip[data-sequence-id="${part.id}"]`);
              activeChip?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            });
          });
          return;
        }

        const kind = part.kind;
        const iconName = kind === 'table' ? 'table-2'
          : kind === 'code' ? 'code-2'
          : kind === 'math' ? 'sigma'
          : kind === 'comment' ? 'message-square'
          : kind === 'quote' ? 'quote'
          : 'align-left';
        const label = kind === 'table' ? tr('Таблица')
          : kind === 'code' ? tr('Код')
          : kind === 'math' ? tr('Формула')
          : kind === 'comment' ? tr('Комментарий')
          : kind === 'quote' ? tr('Цитата')
          : tr('Абзац');
        const chipMatch = Boolean(this.treeQuery) && this.searchMatchContentIds.has(part.id);
        const chipActive = chipMatch && Boolean(activeMatch?.contentIds.includes(part.id));
        const chip = strip.createEl('button', {
          cls: [
            'cl-paragraph-chip',
            this.activeContentId === part.id ? 'is-active' : '',
            this.selectedContentIds.has(part.id) ? 'is-multi-selected' : '',
            chipMatch ? 'cl-search-match' : '',
            chipActive ? 'cl-search-active' : ''
          ].filter(Boolean).join(' '),
          attr: {
            type: 'button',
            'aria-label': `${label} ${number}`,
            'data-content-id': part.id,
            'data-sequence-id': part.id
          }
        });
        chip.style.setProperty('--cl-type-color', color);
        if (mergeOwner && !this.isMergeablePart(part)) {
          chip.classList.add('is-merge-disabled');
          chip.disabled = true;
        }
        const chipIcon = chip.createSpan({ cls: 'cl-paragraph-chip-icon' });
        setIcon(chipIcon, iconName);
        chip.createSpan({ cls: 'cl-paragraph-chip-number', text: String(number) });
        if (mergeOwner && mergeOrderMap?.has(part.id)) {
          const order = mergeOrderMap.get(part.id);
          const orderLabel = tr('Порядок объединения: {{number}}', { number: order + 1 });
          const marker = chip.createSpan({ cls: 'cl-merge-order', text: `→${order + 1}`, attr: { 'aria-label': orderLabel } });
          setTooltip(marker, orderLabel, { placement: 'top' });
        }
        chip.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (this.pendingContentMove) {
            this.cancelContentMoveToCallout();
            return;
          }
          this.toggleSequenceSelection(part.id, node.id, event.ctrlKey || event.metaKey);
          this.revealSelectedInTree(false);
          this.renderDetails({ scrollToActive: true });
          requestAnimationFrame(() => {
            const activeChip = this.treeEl?.querySelector(`.cl-paragraph-strip .cl-paragraph-chip[data-sequence-id="${part.id}"]`);
            activeChip?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          });
        });
      });
    }

    if (childCallouts.length) {
      const children = parent.createDiv({ cls: `cl-tree-children ${collapsed ? 'is-collapsed' : ''}`.trim() });
      for (const child of childCallouts) this.renderTreeEntry(child, depth + 1, children);
    }
  }

  scrollDetailsToActiveContent() {
    if (!this.activeContentId || !this.detailsEl) return;
    const card = this.detailsEl.querySelector(`[data-sequence-id="${this.activeContentId}"]`);
    if (!card) return;
    const cardBox = card.getBoundingClientRect();
    const hostBox = this.detailsEl.getBoundingClientRect();
    if (cardBox.top >= hostBox.top && cardBox.bottom <= hostBox.bottom) return;
    card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  autoGrowTextarea(textarea) {
    if (!textarea?.isConnected) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.max(textarea.scrollHeight, 110)}px`;
  }

  revealSelectedInTree(scrollToSelection = true) {
    const selected = findPart(this.root, this.selectedId);
    if (!selected) return;
    let owner = selected.owner;
    while (owner) {
      this.collapsedIds.delete(owner.id);
      owner = findPart(this.root, owner.id)?.owner || null;
    }
    const strip = this.treeEl?.querySelector('.cl-paragraph-strip');
    if (strip) this.paragraphScrollLeft = strip.scrollLeft;
    this.renderTree();
    const restored = this.treeEl?.querySelector('.cl-paragraph-strip');
    if (restored) restored.scrollLeft = this.paragraphScrollLeft;
    if (scrollToSelection) {
      this.treeEl.querySelector('.cl-tree-row.is-selected .cl-tree-select')?.scrollIntoView({ block: 'nearest' });
    }
    if (this.activeContentId) {
      const activeChip = this.treeEl.querySelector(`.cl-paragraph-strip .cl-paragraph-chip[data-sequence-id="${this.activeContentId}"]`)
        || this.treeEl.querySelector('.cl-paragraph-strip .cl-paragraph-chip.is-active');
      activeChip?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  makeIconAction(parent, iconName, tooltip, handler, danger = false) {
    const button = parent.createEl('button', { cls: `cl-icon-action ${danger ? 'is-danger' : ''}`, attr: { type: 'button', 'aria-label': tooltip } });
    setTooltip(button, tooltip, { placement: 'top' });
    setIcon(button, iconName);
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      handler(event);
    });
    return button;
  }

  enhancePreviewHeadings(container) {
    if (!container) return;
    const headings = Array.from(container.querySelectorAll('h1, h2, h3, h4, h5, h6'));
    headings.forEach((heading, idx) => {
      const level = Number(heading.tagName.slice(1)) || 1;
      heading.classList.add('cl-preview-heading');
      heading.dataset.level = String(level);
      heading.style.marginLeft = `${Math.max(0, level - 1) * 10}px`;
      // Wrap following siblings until next heading of same or higher level
      let next = heading.nextElementSibling;
      while (next) {
        const m = next.tagName.match(/^H([1-6])$/);
        if (m && Number(m[1]) <= level) break;
        const current = next;
        next = next.nextElementSibling;
        current.classList.add('cl-preview-heading-body');
        current.style.marginLeft = `${level * 10}px`;
      }
    });
  }

  renderDetails(options = {}) {
    const detailsScrollTop = this.detailsEl?.scrollTop || 0;
    const scrollToActive = options.scrollToActive === true;
    for (const component of this.previewComponents) {
      try { component.unload(); } catch (error) { /* safe cleanup */ }
    }
    this.previewComponents = [];
    this.detailsEl.empty();
    this.removeTypePickerEl();

    if (this.activeContentId && !findPart(this.root, this.activeContentId)) {
      this.activeContentId = null;
      this.activeTextareaEl = null;
    }

    const found = findPart(this.root, this.selectedId);
    if (!found || found.part.kind !== 'callout') {
      this.selectedId = this.root.id;
      return this.renderDetails(options);
    }

    this.renderCalloutDetails(found.part, found);
    this.renderDraftBanner();
    if (this.detailsEl) {
      if (scrollToActive && this.activeContentId) {
        requestAnimationFrame(() => {
          this.scrollDetailsToActiveContent();
        });
      } else {
        this.detailsEl.scrollTop = detailsScrollTop;
        requestAnimationFrame(() => {
          if (this.detailsEl && !scrollToActive) this.detailsEl.scrollTop = detailsScrollTop;
        });
      }
    }
  }

  renderCalloutDetails(node, found) {
    const metaRow = this.detailsEl.createDiv({ cls: 'cl-meta-row' });
    this.renderTypePicker(node, metaRow);
    this.renderFoldControls(node, metaRow);
    this.makeField(tr('Заголовок'), node.title, (value) => {
      node.title = value;
      this.updateSelectedTreePreview();
    }, displayTitlePlaceholder(this.plugin.settings.titlePlaceholder), () => this.markNodeDirty(node.id));
    this.renderBodySequence(node);
  }

  removeTypePickerEl() {
    if (this.typePickerFocusTimer) {
      window.clearTimeout(this.typePickerFocusTimer);
      this.typePickerFocusTimer = null;
    }
    this.typePickerEl?.remove();
    this.typePickerEl = null;
    this.typePickerAnchorEl = null;
    if (this.typePickerHandlers) {
      const handlers = this.typePickerHandlers;
      document.removeEventListener('mousedown', handlers.mousedown, true);
      document.removeEventListener('keydown', handlers.keydown, true);
      window.removeEventListener('resize', handlers.resize, true);
      document.removeEventListener('scroll', handlers.scroll, true);
      this.typePickerHandlers = null;
    }
  }

  closeTypePicker() {
    this.typePickerOpen = false;
    this.typeFilter = '';
    this.removeTypePickerEl();
  }

  positionTypePicker(anchor, picker) {
    if (!anchor || !picker) return;
    const rect = anchor.getBoundingClientRect();
    const width = Math.max(rect.width, 320);
    const maxWidth = Math.min(460, window.innerWidth - 24);
    const finalWidth = Math.min(width, maxWidth);
    picker.style.width = `${finalWidth}px`;
    let left = rect.left;
    if (left + finalWidth > window.innerWidth - 12) left = Math.max(12, window.innerWidth - finalWidth - 12);
    picker.style.left = `${left}px`;
    const height = picker.offsetHeight || 0;
    let top = rect.bottom + 6;
    if (height && top + height > window.innerHeight - 12 && rect.top - height - 6 > 12) {
      top = rect.top - height - 6;
    }
    picker.style.top = `${Math.max(12, top)}px`;
  }

  getVisibleFavoriteTypes() {
    const excluded = new Set(parseCalloutTypeList(this.plugin.settings.excludedTypes));
    return parseCalloutTypeList(this.plugin.settings.favoriteTypes)
      .filter((type) => !excluded.has(type));
  }

  /** Rebuild the two picker lists after a settings-side favorite change. */
  refreshFavoriteTypes() {
    if (!this.typePickerOpen || !this.typePickerEl || !this.typePickerNode) return;
    this.renderTypeOptions(this.typePickerNode, this.typePickerEl);
  }

  /**
   * Editor-side star clicks must not rebuild the picker: that changes its
   * geometry and scroll position. Move just the one row between the two
   * groups and update its star, leaving focus and menu position untouched.
   */
  syncFavoriteStars() {
    if (!this.typePickerOpen || !this.typePickerEl) return;
    const favoritesList = this.typePickerEl.querySelector('.cl-type-favorites .cl-type-list');
    const othersList = this.typePickerEl.querySelector('.cl-type-others .cl-type-list');
    if (!favoritesList || !othersList) return;
    const favoriteSet = new Set(this.getVisibleFavoriteTypes());
    const rows = [...favoritesList.children, ...othersList.children];
    const rowByType = new Map();

    for (const row of rows) {
      const star = row.querySelector('.cl-type-favorite');
      const type = star?.getAttribute('data-type');
      if (!type) continue;
      rowByType.set(type, row);
      const isFavorite = favoriteSet.has(type);
      star.classList.toggle('is-favorite', isFavorite);
      star.setAttribute('aria-pressed', String(isFavorite));
      const label = isFavorite ? tr('Удалить из избранного') : tr('Добавить в избранное');
      star.setAttribute('aria-label', label);
      setTooltip(star, label, { placement: 'top' });
      setIcon(star, isFavorite ? 'star' : 'star-off');
      const target = isFavorite ? favoritesList : othersList;
      if (row.parentElement !== target) target.appendChild(row);
    }

    // Restore the settings order inside the favorites group.
    for (const type of [...favoriteSet].reverse()) {
      const row = rowByType.get(type);
      if (row) favoritesList.prepend(row);
    }

    // Show/hide the favorites rows with its first/last item.
    favoritesList.closest('.cl-type-group')?.classList.toggle('is-empty', favoritesList.children.length === 0);
  }

  renderTypePicker(node, parent = this.detailsEl) {
    const wrapper = parent.createDiv({ cls: 'cl-field cl-type-field' });
    wrapper.createEl('label', { cls: 'cl-label', text: tr('Тип Callout') });
    const typeInfo = getTypeDefinition(node.type || DEFAULT_TYPE);
    const color = getCalloutColor(node.type || DEFAULT_TYPE);
    const current = wrapper.createEl('button', { cls: 'cl-type-current', attr: { type: 'button', 'aria-expanded': String(this.typePickerOpen) } });
    current.style.setProperty('--cl-type-color', color);
    const icon = current.createSpan({ cls: 'cl-type-current-icon' });
    if (typeInfo.icon) setIcon(icon, typeInfo.icon);
    current.createSpan({ cls: 'cl-type-current-label', text: node.type || DEFAULT_TYPE });
    current.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const next = !this.typePickerOpen;
      this.closeTypePicker();
      this.typePickerOpen = next;
      this.renderDetails();
    });

    if (!this.typePickerOpen) return;
    this.removeTypePickerEl();
    this.typePickerNode = node;

    const picker = document.body.createDiv({ cls: 'cl-type-options cl-type-options-floating' });
    this.typePickerEl = picker;
    this.typePickerAnchorEl = current;
    const search = picker.createEl('input', { cls: 'cl-input cl-type-search', attr: { type: 'search', placeholder: tr('Найти тип…') } });
    search.value = this.typeFilter;
    search.addEventListener('input', () => {
      this.typeFilter = search.value;
      this.renderTypeOptions(node, picker);
      this.positionTypePicker(current, picker);
    });
    this.renderTypeOptions(node, picker);
    this.positionTypePicker(current, picker);

    const closePicker = (evt) => {
      if (!this.typePickerOpen) return;
      if (picker.contains(evt.target) || current.contains(evt.target)) return;
      this.closeTypePicker();
      current.setAttribute('aria-expanded', 'false');
    };
    const onKey = (evt) => {
      if (evt.key === 'Escape') {
        this.closeTypePicker();
        current.setAttribute('aria-expanded', 'false');
        return;
      }
      if (document.activeElement === search || evt.ctrlKey || evt.metaKey || evt.altKey) return;
      if (evt.key === 'Backspace') {
        evt.preventDefault();
        search.value = search.value.slice(0, -1);
      } else if (evt.key.length === 1) {
        evt.preventDefault();
        search.value += evt.key;
      } else return;
      this.typeFilter = search.value;
      this.renderTypeOptions(node, picker);
      this.positionTypePicker(current, picker);
      search.focus();
    };
    const onResize = () => this.positionTypePicker(current, picker);
    const onScroll = () => this.positionTypePicker(current, picker);
    document.addEventListener('mousedown', closePicker, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', onResize, true);
    document.addEventListener('scroll', onScroll, true);
    this.typePickerHandlers = { mousedown: closePicker, keydown: onKey, resize: onResize, scroll: onScroll };

    this.typePickerFocusTimer = window.setTimeout(() => {
      this.typePickerFocusTimer = null;
      if (!picker.isConnected) return;
      this.positionTypePicker(current, picker);
      search.focus();
    }, 0);
  }

  renderTypeOptions(node, picker) {
    const previous = picker.querySelector('.cl-type-lists');
    const favoriteScroll = previous?.querySelector('.cl-type-favorites .cl-type-list')?.scrollTop || 0;
    const otherScroll = previous?.querySelector('.cl-type-others .cl-type-list')?.scrollTop || 0;
    previous?.remove();
    picker.querySelector('.cl-type-empty')?.remove();

    const term = String(this.typeFilter || '').trim().toLowerCase();
    const excluded = new Set(parseCalloutTypeList(this.plugin.settings.excludedTypes));
    // Favorites come straight from settings. A type typed there may not be
    // discovered in the current vault, so synthesise a plain option for it
    // instead of silently dropping it from the editor picker.
    const favoriteTypes = this.getVisibleFavoriteTypes()
      .filter((type) => !term || type.toLowerCase().includes(term));
    const favoriteSet = new Set(favoriteTypes);
    const known = new Map((this.typeOptions || []).map((item) => [item.type, item]));
    const favorites = favoriteTypes.map((type) => known.get(type) || { type, icon: '' });
    const others = this.typeOptions.filter((item) => !excluded.has(item.type)
      && !favoriteSet.has(item.type)
      && (!term || item.type.toLowerCase().includes(term)));
    const options = [...favorites, ...others];

    const lists = picker.createDiv({ cls: 'cl-type-lists' });
    const makeGroup = (groupClass, label, items, scrollTop) => {
      const group = lists.createDiv({ cls: `cl-type-group ${groupClass}`.trim() });
      group.createDiv({ cls: 'cl-type-group-label', text: label });
      const list = group.createDiv({ cls: 'cl-type-list' });
      list.scrollTop = scrollTop;
      for (const item of items) {
        const row = list.createDiv({ cls: 'cl-type-option-row' });
        const button = row.createEl('button', { cls: `cl-type-option ${node.type === item.type ? 'is-current' : ''}`, attr: { type: 'button' } });
        button.style.setProperty('--cl-type-color', getCalloutColor(item.type));
        const icon = button.createSpan({ cls: 'cl-type-option-icon' });
        if (item.icon) setIcon(icon, item.icon);
        button.createSpan({ cls: 'cl-type-option-name', text: item.type });
        button.addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          node.type = item.type;
          this.closeTypePicker();
          this.render();
        });

        const isFavorite = favoriteSet.has(item.type);
        const starLabel = isFavorite ? tr('Удалить из избранного') : tr('Добавить в избранное');
        const star = row.createEl('button', {
          cls: `cl-type-favorite ${isFavorite ? 'is-favorite' : ''}`.trim(),
          attr: {
            type: 'button',
            'data-type': item.type,
            'aria-pressed': String(isFavorite),
            'aria-label': starLabel
          }
        });
        setIcon(star, isFavorite ? 'star' : 'star-off');
        setTooltip(star, starLabel, { placement: 'top' });
        // Do not let the star take focus: the picker lives outside the modal,
        // and Obsidian's focus trap would yank focus back and scroll the panel.
        star.addEventListener('mousedown', (event) => event.preventDefault());
        star.addEventListener('click', async (event) => {
          event.preventDefault();
          event.stopPropagation();
          await this.plugin.toggleFavoriteType(item.type, 'editor');
        });
      }
      // An empty favorites group keeps its heading and one row of space so the
      // "all types" list below never changes its scroll viewport.
      if (groupClass.includes('cl-type-favorites')) group.classList.toggle('is-empty', items.length === 0);
    };
    makeGroup('cl-type-favorites', tr('Избранное'), favorites, favoriteScroll);
    makeGroup('cl-type-others', tr('Все типы'), others, otherScroll);

    if (!options.length) lists.createDiv({ cls: 'cl-type-empty', text: tr('Тип не найден.') });
  }

  makeField(label, value, onChange, placeholder = '', onCommit = null) {
    const wrapper = this.detailsEl.createDiv({ cls: 'cl-field' });
    wrapper.createEl('label', { cls: 'cl-label', text: label });
    const input = wrapper.createEl('input', { cls: label === tr('Заголовок') ? 'cl-input cl-title-input' : 'cl-input', attr: { type: 'text', placeholder } });
    input.value = value || '';
    if (label === tr('Заголовок')) input.placeholder = displayTitlePlaceholder(this.plugin.settings.titlePlaceholder) || placeholder || tr('Заголовок');
    input.addEventListener('input', () => onChange(input.value));
    if (onCommit) {
      input.addEventListener('change', onCommit);
      input.addEventListener('blur', onCommit);
    }
    return input;
  }

  renderFoldControls(node, parent = this.detailsEl) {
    const wrapper = parent.createDiv({ cls: 'cl-field cl-fold-field' });
    wrapper.createEl('label', { cls: 'cl-label', text: tr('Сворачивание') });
    const group = wrapper.createDiv({ cls: 'cl-fold-controls' });
    const options = [
      { value: 'none', icon: 'minus', title: tr('Не сворачивается') },
      { value: 'open', icon: 'chevron-down', title: tr('Сворачиваемый, изначально открыт') },
      { value: 'closed', icon: 'chevron-right', title: tr('Сворачиваемый, изначально закрыт') }
    ];
    for (const option of options) {
      const button = group.createEl('button', { cls: `cl-fold-button ${node.fold === option.value ? 'is-active' : ''}`, attr: { type: 'button', 'aria-label': option.title } });
      button.style.setProperty('--icon-size', '20px');
      setIcon(button, option.icon);
      const svg = button.querySelector('svg');
      if (svg) {
        svg.removeAttribute('width');
        svg.removeAttribute('height');
        svg.style.removeProperty('width');
        svg.style.removeProperty('height');
        svg.style.removeProperty('min-width');
        svg.style.removeProperty('min-height');
      }
      button.addEventListener('click', () => {
        node.fold = option.value;
        this.markNodeDirty(node.id);
        this.render();
      });
    }
  }

  renderBodySequence(node) {
    const section = this.detailsEl.createDiv({ cls: 'cl-body-section' });
    const header = section.createDiv({ cls: 'cl-body-header' });
    header.createEl('div', { cls: 'cl-section-title', text: tr('Содержимое Callout') });

    const parts = node.parts || [];
    const insertTypes = contentTypeConfigFromSettings(this.plugin.settings).filter((item) => item.enabled);

    const makeInsertGroup = (cls) => section.createDiv({ cls: `cl-sequence-insert ${cls}`.trim() });
    const addByType = (type, index) => {
      if (type === 'table') return this.addTable(node, index);
      if (type === 'code') return this.addCode(node, index);
      if (type === 'math') return this.addMath(node, index);
      return this.addText(node, index);
    };
    const addInsertButtons = (parent, suffix, index) => {
      for (const item of insertTypes) {
        const btn = parent.createEl('button', {
          cls: item.id === 'text' ? 'cl-small-button' : 'cl-small-button cl-small-secondary',
          text: `+ ${item.label}${suffix}`,
          attr: { type: 'button' }
        });
        btn.addEventListener('click', () => addByType(item.id, index));
      }
    };
    const addInsertBetween = (index) => {
      addInsertButtons(makeInsertGroup('cl-sequence-insert-between'), '', index);
    };

    if (!parts.length) {
      const empty = section.createDiv({ cls: 'cl-empty-body cl-empty-body-actions' });
      empty.createSpan({ text: tr('Пусто') });
      addInsertButtons(empty.createDiv({ cls: 'cl-insert-actions' }), '', 0);
    } else {
      addInsertButtons(makeInsertGroup('cl-sequence-insert-start'), tr(' в начало'), 0);
    }

    parts.forEach((part, index) => {
      if (index > 0) addInsertBetween(index);
      // Positions are shared by content blocks and nested callout badges.
      const contentNumber = index + 1;
      if (part.kind === 'text') {
        this.renderTextPart(section, node, part, index, contentNumber);
      } else if (part.kind === 'table') {
        this.renderTablePart(section, node, part, index, contentNumber);
      } else if (part.kind === 'code') {
        this.renderCodePart(section, node, part, index, contentNumber);
      } else if (part.kind === 'math') {
        this.renderMathPart(section, node, part, index, contentNumber);
      } else if (part.kind === 'comment' || part.kind === 'quote') {
        this.renderTextPart(section, node, part, index, contentNumber);
      } else if (part.kind === 'callout') {
        this.renderChildReference(section, node, part, index, contentNumber);
      }
    });

    if (parts.length) {
      addInsertButtons(makeInsertGroup('cl-sequence-insert-end'), tr(' в конец'), parts.length);
    }
  }

  refreshInsertButtons() {
    if (!this.detailsEl) return;
    this.renderDetails();
  }

  confirmDeletion(kind, message) {
    if (this.plugin.settings.confirmDeletion === false) return true;
    const settingKey = kind === 'callout'
      ? 'confirmDeleteCallout'
      : kind === 'table'
        ? 'confirmDeleteTableBlock'
        : kind === 'code'
          ? 'confirmDeleteCodeBlock'
          : kind === 'math'
            ? 'confirmDeleteMathBlock'
            : 'confirmDeleteTextBlock';
    if (this.plugin.settings[settingKey] === false) return Promise.resolve(true);
    return new Promise((resolve) => {
      this.trackChildModal(new CalloutComposerConfirmModal(this.plugin.app, message, resolve)).open();
    });
  }

  /**
   * Renders a content block in the editor panel. Inline %%comments%% use the
   * same visual style as a standalone comment block here. The final callout
   * preview deliberately keeps Obsidian's native behaviour (comments hidden).
   */
  renderMarkdownWithComments(text, container, renderComponent) {
    const source = String(text ?? '');
    const comments = [];
    const marked = source.replace(/%%[\s\S]*?%%/g, (match) => {
      const index = comments.push(match) - 1;
      return `\uE000CL${index}\uE001`;
    });
    return MarkdownRenderer.render(this.app, marked, container, this.sourcePath, renderComponent).then(() => {
      if (!comments.length) return;
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      const tokenPattern = /\uE000CL(\d+)\uE001/g;
      for (const node of textNodes) {
        const value = node.nodeValue || '';
        if (!value.includes('\uE000')) continue;
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;
        let match;
        tokenPattern.lastIndex = 0;
        while ((match = tokenPattern.exec(value)) !== null) {
          if (match.index > lastIndex) fragment.appendChild(document.createTextNode(value.slice(lastIndex, match.index)));
          const commentEl = document.createElement('span');
          commentEl.className = 'cl-comment-preview-text cl-inline-comment';
          commentEl.textContent = comments[Number(match[1])] ?? '';
          fragment.appendChild(commentEl);
          lastIndex = match.index + match[0].length;
        }
        if (lastIndex < value.length) fragment.appendChild(document.createTextNode(value.slice(lastIndex)));
        node.parentNode.replaceChild(fragment, node);
      }
    });
  }

  renderTextPart(parent, owner, part, index, contentNumber) {
    const label = part.kind === 'code' ? tr('Код') : part.kind === 'math' ? tr('Формула') : part.kind === 'comment' ? tr('Комментарий') : part.kind === 'quote' ? tr('Цитата') : tr('Абзац');
    const valueKey = part.kind === 'math' ? 'formula' : (part.kind === 'code' ? 'code' : 'text');
    const getValue = () => String(part[valueKey] ?? '');
    const setValue = (value) => { part[valueKey] = value; };
    const card = parent.createDiv({ cls: this.contentFragmentClasses(part), attr: { 'data-content-id': part.id, 'data-sequence-id': part.id, 'data-text-id': part.id } });
    card.style.setProperty('--cl-type-color', getCalloutColor(owner.type || DEFAULT_TYPE));
    card.addEventListener('click', (event) => {
      if (event.target.closest('button, textarea, a')) return;
      this.syncContentFragmentSelection(card, part, owner, event);
    });

    const header = card.createDiv({ cls: 'cl-fragment-header' });
    const title = header.createEl('div', { cls: 'cl-fragment-title', text: `${label} ${contentNumber}` });
    this.appendMergeOrderMarker(title, part.id);
    this.appendSearchSnippet(header, part);
    const actions = header.createDiv({ cls: 'cl-fragment-actions' });
    const editing = this.editingTextIds.has(part.id) || !getValue().trim();

    const toggleTooltip = editing ? tr('Предпросмотр') : tr('Изменить Markdown');
    const toggle = actions.createEl('button', {
      cls: `cl-icon-action${editing ? ' is-active' : ''}`,
      attr: { type: 'button', 'aria-label': toggleTooltip }
    });
    setIcon(toggle, editing ? 'eye' : 'pencil-line');
    setTooltip(toggle, toggleTooltip, { placement: 'top' });
    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      if (editing) this.editingTextIds.delete(part.id);
      else this.editingTextIds.add(part.id);
      this.renderDetails();
      requestAnimationFrame(() => {
        const nextCard = this.detailsEl?.querySelector(`[data-content-id="${part.id}"]`);
        nextCard?.scrollIntoView({ block: 'nearest' });
      });
    });

    if (editing) {
      const textarea = card.createEl('textarea', { cls: 'cl-body-textarea', attr: { spellcheck: 'false' } });
      textarea.value = getValue();
      textarea.placeholder = label;
      this.autoGrowTextarea(textarea);
      const textHistory = this.getTextHistory(part.id);
      textHistory.last = textarea.value;
      textarea.addEventListener('focus', () => {
        textHistory.last = textarea.value;
        this.selectContent(part.id, owner.id);
        if (!this.mergeMode) this.clearMultiSelection();
        this.activeTextareaEl = textarea;
        this.revealSelectedInTree(false);
      });
      textarea.addEventListener('input', () => {
        this.recordTextInput(part.id, textHistory.last, textarea.value);
        setValue(textarea.value);
        this.syncDirtyFromBaseline();
        this.selectContent(part.id, owner.id);
        this.activeTextareaEl = textarea;
        this.autoGrowTextarea(textarea);
        this.detectLinkTrigger(textarea);
      });
      textarea.addEventListener('keydown', (event) => {
        if (event.isComposing) return;
        const listEditing = part.kind === 'text' || part.kind === 'quote';
        if (listEditing && event.key === 'Enter'
          && !event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
          if (continueMarkdownList(textarea)) {
            event.preventDefault();
            event.stopPropagation();
            dispatchTextareaInput(textarea);
            return;
          }
        }
        if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          event.stopPropagation();
          const listLine = listEditing ? getMarkdownListLineAtCaret(textarea) : null;
          const changed = listLine
            ? indentMarkdownListLine(textarea, listLine, event.shiftKey)
            : indentTextareaValue(textarea, event.shiftKey);
          if (!changed) return;
          this.recordTextInput(part.id, textHistory.last, textarea.value);
          setValue(textarea.value);
          this.syncDirtyFromBaseline();
          this.selectContent(part.id, owner.id);
          this.activeTextareaEl = textarea;
          this.autoGrowTextarea(textarea);
          return;
        }
        if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
        const isZ = event.code === 'KeyZ' || String(event.key || '').toLowerCase() === 'z';
        if (!isZ) return;
        const textHistory = this.getTextHistory(part.id);
        const hasLocal = event.shiftKey ? textHistory.redo.length > 0 : textHistory.undo.length > 0;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (hasLocal) {
          if (event.shiftKey) this.redoText(textarea, part, valueKey);
          else this.undoText(textarea, part, valueKey);
        } else if (event.shiftKey) {
          this.redoSequence();
        } else {
          this.undoSequence();
        }
      });
      textarea.addEventListener('contextmenu', (event) => {
        event.preventDefault();
        this.selectContent(part.id, owner.id);
        if (!this.mergeMode) this.clearMultiSelection();
        this.activeTextareaEl = textarea;
        this.revealSelectedInTree(false);
        this.showFormatContextMenu(event);
      });
    } else {
      const preview = card.createDiv({ cls: 'cl-markdown-preview markdown-rendered' });
      applyIndentGuideClass(this.app, preview);
      const text = getValue();
      if (!text.trim()) {
        preview.createDiv({ cls: 'cl-empty-body', text: tr('Пустой блок.') });
      } else {
        const renderComponent = new Component();
        renderComponent.load();
        this.previewComponents.push(renderComponent);
        if (part.kind === 'comment') {
          preview.addClass('is-comment-view');
          preview.createDiv({ cls: 'cl-comment-preview-text', text });
        } else {
          this.renderMarkdownWithComments(text, preview, renderComponent).then(() => {
            // Task checkboxes are display-only: without a write-back handler a
            // click would only toggle the DOM and be lost on the next render.
            preparePreviewCheckboxes(preview, { disable: true });
            this.enhancePreviewHeadings(preview);
          }).catch(() => {
            preview.createEl('pre', { text });
          });
        }
      }
    }
  }

  renderTablePart(parent, owner, part, index, contentNumber) {
    const card = parent.createDiv({ cls: this.contentFragmentClasses(part, 'cl-table-fragment'), attr: { 'data-content-id': part.id, 'data-sequence-id': part.id } });
    card.style.setProperty('--cl-type-color', getCalloutColor(owner.type || DEFAULT_TYPE));
    card.addEventListener('click', (event) => {
      if (event.target.closest('button, a, input, textarea')) return;
      this.syncContentFragmentSelection(card, part, owner, event);
    });

    const { cols, rows } = tableSize(part);
    const header = card.createDiv({ cls: 'cl-fragment-header' });
    header.createEl('div', { cls: 'cl-fragment-title', text: tr('Таблица {{number}} · {{rows}}×{{cols}}', { number: contentNumber, rows: rows + 1, cols }) });
    this.appendSearchSnippet(header, part);
    const actions = header.createDiv({ cls: 'cl-fragment-actions' });
    const edit = actions.createEl('button', { cls: 'cl-icon-action', attr: { type: 'button', 'aria-label': tr('Редактировать таблицу') } });
    setIcon(edit, 'pencil-line');
    setTooltip(edit, tr('Редактировать таблицу'), { placement: 'top' });
    edit.addEventListener('click', (event) => {
      event.stopPropagation();
      this.selectContent(part.id, owner.id);
      this.openTableEditor(owner, part, index);
    });

    const preview = card.createDiv({ cls: 'cl-markdown-preview cl-table-preview markdown-rendered' });
    const renderComponent = new Component();
    renderComponent.load();
    this.previewComponents.push(renderComponent);
    const previewTable = preview.createEl('table', { cls: 'cl-table-preview-grid' });
    const renderCell = (cellEl, value, align) => {
      if (align) cellEl.style.textAlign = align;
      const text = String(value ?? '');
      if (!text) return;
      this.renderMarkdownWithComments(text, cellEl, renderComponent).then(() => {
        preparePreviewCheckboxes(cellEl, { disable: true });
      }).catch(() => {
        cellEl.setText(text);
      });
    };
    const previewHead = previewTable.createEl('thead');
    const previewHeadRow = previewHead.createEl('tr');
    (part.header || []).forEach((cell, col) => {
      renderCell(previewHeadRow.createEl('th'), cell, part.aligns?.[col]);
    });
    const previewBody = previewTable.createEl('tbody');
    (part.rows || []).forEach((row) => {
      const tr = previewBody.createEl('tr');
      (row || []).forEach((cell, col) => {
        renderCell(tr.createEl('td'), cell, part.aligns?.[col]);
      });
    });
  }

  renderCodePart(parent, owner, part, index, contentNumber) {
    const card = parent.createDiv({ cls: this.contentFragmentClasses(part), attr: { 'data-content-id': part.id, 'data-sequence-id': part.id } });
    card.style.setProperty('--cl-type-color', getCalloutColor(owner.type || DEFAULT_TYPE));
    card.addEventListener('click', (event) => {
      if (event.target.closest('button, textarea, input, a')) return;
      this.syncContentFragmentSelection(card, part, owner, event);
    });
    const header = card.createDiv({ cls: 'cl-fragment-header' });
    const langLabel = part.language ? ` · ${part.language}` : '';
    header.createEl('div', { cls: 'cl-fragment-title', text: tr('Код {{number}}{{language}}', { number: contentNumber, language: langLabel }) });
    this.appendSearchSnippet(header, part);
    const actions = header.createDiv({ cls: 'cl-fragment-actions' });
    const editing = this.editingTextIds.has(part.id) || (!String(part.code || '').trim() && !String(part.language || '').trim());
    const toggle = actions.createEl('button', { cls: `cl-icon-action${editing ? ' is-active' : ''}`, attr: { type: 'button', 'aria-label': editing ? tr('Предпросмотр') : tr('Редактировать') } });
    setIcon(toggle, editing ? 'eye' : 'pencil-line');
    setTooltip(toggle, editing ? tr('Предпросмотр') : tr('Редактировать'), { placement: 'top' });
    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      if (editing) this.editingTextIds.delete(part.id);
      else this.editingTextIds.add(part.id);
      this.selectContent(part.id, owner.id);
      this.renderDetails();
      requestAnimationFrame(() => {
        const nextCard = this.detailsEl?.querySelector(`[data-content-id="${part.id}"]`);
        nextCard?.scrollIntoView({ block: 'nearest' });
      });
    });

    if (editing) {
      const langInput = card.createEl('input', { cls: 'cl-input cl-code-lang-input', attr: { type: 'text', placeholder: tr('Язык (js, python, ...)') } });
      langInput.value = part.language || '';
      langInput.addEventListener('input', () => {
        part.language = langInput.value.trim();
        this.syncDirtyFromBaseline();
        this.selectContent(part.id, owner.id);
      });
      langInput.addEventListener('contextmenu', (event) => showTextInputClipboardMenu(event, langInput));
      const textarea = card.createEl('textarea', { cls: 'cl-body-textarea cl-code-textarea', attr: { spellcheck: 'false' } });
      textarea.value = part.code || '';
      textarea.placeholder = tr('Код');
      this.autoGrowTextarea(textarea);
      const textHistory = this.getTextHistory(part.id);
      textHistory.last = textarea.value;
      textarea.addEventListener('focus', () => {
        textHistory.last = textarea.value;
        this.selectContent(part.id, owner.id);
        if (!this.mergeMode) this.clearMultiSelection();
        this.activeTextareaEl = textarea;
        this.revealSelectedInTree(false);
      });
      textarea.addEventListener('input', () => {
        this.recordTextInput(part.id, textHistory.last, textarea.value);
        part.code = textarea.value;
        this.syncDirtyFromBaseline();
        this.selectContent(part.id, owner.id);
        this.activeTextareaEl = textarea;
        this.autoGrowTextarea(textarea);
      });
      textarea.addEventListener('keydown', (event) => {
        if (event.isComposing) return;
        if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          event.stopPropagation();
          continueCodeIndent(textarea);
          dispatchTextareaInput(textarea);
          return;
        }
        if (event.key === 'Tab' && !event.ctrlKey && !event.metaKey && !event.altKey) {
          event.preventDefault();
          event.stopPropagation();
          const changed = indentTextareaValue(textarea, event.shiftKey);
          if (!changed) return;
          this.recordTextInput(part.id, textHistory.last, textarea.value);
          part.code = textarea.value;
          this.syncDirtyFromBaseline();
          this.selectContent(part.id, owner.id);
          this.activeTextareaEl = textarea;
          this.autoGrowTextarea(textarea);
          return;
        }
        if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
        const isZ = event.code === 'KeyZ' || String(event.key || '').toLowerCase() === 'z';
        if (!isZ) return;
        const textHistory = this.getTextHistory(part.id);
        const hasLocal = event.shiftKey ? textHistory.redo.length > 0 : textHistory.undo.length > 0;
        event.preventDefault();
        event.stopImmediatePropagation();
        if (hasLocal) {
          if (event.shiftKey) this.redoText(textarea, part, 'code');
          else this.undoText(textarea, part, 'code');
        } else if (event.shiftKey) {
          this.redoSequence();
        } else {
          this.undoSequence();
        }
      });
      textarea.addEventListener('contextmenu', (event) => showTextInputClipboardMenu(event, textarea));
    } else {
      const preview = card.createDiv({ cls: 'cl-markdown-preview markdown-rendered' });
      const renderComponent = new Component();
      renderComponent.load();
      this.previewComponents.push(renderComponent);
      const md = `\`\`\`${part.language || ''}\n${String(part.code || '')}\n\`\`\``;
      MarkdownRenderer.render(this.app, md, preview, this.sourcePath, renderComponent).catch(() => {
        preview.createEl('pre').createEl('code', { text: String(part.code || '') });
      });
    }
  }

  renderMathPart(parent, owner, part, index, contentNumber) {
    const card = parent.createDiv({ cls: this.contentFragmentClasses(part), attr: { 'data-content-id': part.id, 'data-sequence-id': part.id } });
    card.style.setProperty('--cl-type-color', getCalloutColor(owner.type || DEFAULT_TYPE));
    card.addEventListener('click', (event) => {
      if (event.target.closest('button, textarea, input, a')) return;
      this.syncContentFragmentSelection(card, part, owner, event);
    });
    const header = card.createDiv({ cls: 'cl-fragment-header' });
    header.createEl('div', { cls: 'cl-fragment-title', text: tr('Формула {{number}}', { number: contentNumber }) });
    this.appendSearchSnippet(header, part);
    const actions = header.createDiv({ cls: 'cl-fragment-actions' });
    const edit = actions.createEl('button', { cls: 'cl-icon-action', attr: { type: 'button', 'aria-label': tr('Редактировать формулу') } });
    setIcon(edit, 'pencil-line');
    setTooltip(edit, tr('Редактировать формулу'), { placement: 'top' });
    edit.addEventListener('click', (event) => {
      event.stopPropagation();
      this.selectContent(part.id, owner.id);
      this.openMathEditor(owner, part, index);
    });

    const previewHost = card.createDiv({ cls: 'cl-math-preview-wrap cl-math-preview-in-content' });
    const renderComponent = new Component();
    renderComponent.load();
    this.previewComponents.push(renderComponent);
    renderFormulaPreview(previewHost, {
      app: this.app,
      sourcePath: this.sourcePath,
      component: renderComponent,
      formula: part.formula,
      emptyText: tr('Пустая формула.')
    });
  }



  openTableEditor(owner, part, index) {
    this.trackChildModal(new CalloutComposerTableModal(this.app, this.plugin, part, (nextPart) => {
      const currentIndex = owner.parts.findIndex((p) => p.id === part.id);
      const targetIndex = currentIndex >= 0 ? currentIndex : index;
      const next = tablePart(nextPart.header, nextPart.aligns, nextPart.rows);
      next.id = part.id;
      owner.parts[targetIndex] = next;
      this.selectContent(next.id, owner.id);
      this.render();
      this.scrollDetailsToActiveContent();
    })).open();
  }

  openMathEditor(owner, part, index) {
    this.trackChildModal(new CalloutComposerMathModal(this.app, this.plugin, part, (formula) => {
      const currentIndex = owner.parts.findIndex((p) => p.id === part.id);
      const targetIndex = currentIndex >= 0 ? currentIndex : index;
      const next = mathPart(formula);
      next.id = part.id;
      owner.parts[targetIndex] = next;
      this.selectContent(next.id, owner.id);
      this.render();
      this.scrollDetailsToActiveContent();
    })).open();
  }

  renderChildReference(parent, owner, child, index, number = index + 1) {
    const info = getTypeDefinition(child.type || DEFAULT_TYPE);
    const color = getCalloutColor(child.type || DEFAULT_TYPE);
    const match = this.calloutMatchesSearch(child);
    const activeMatch = this.searchMatches[this.activeMatchIndex];
    const isActive = match && activeMatch?.calloutId === child.id;
    const badgeActive = this.activeContentId === child.id;
    const card = parent.createDiv({
      cls: [
        'cl-child-reference',
        badgeActive ? 'is-active' : '',
        this.isMergeDisabledPart(child, owner.id) ? 'is-merge-disabled' : '',
        match ? 'cl-search-match' : '',
        isActive ? 'cl-search-active' : ''
      ].filter(Boolean).join(' '),
      attr: { 'data-callout-id': child.id, 'data-sequence-id': child.id }
    });
    card.style.setProperty('--cl-type-color', color);

    // Child callouts are represented as entities, not as a second body preview.
    // Their own properties and text are shown only after selecting them in the tree.
    const reference = card.createDiv({ cls: 'cl-child-reference-main', attr: { 'aria-label': tr('Вложенный Callout {{number}}: {{title}}', { number, title: child.title || displayTitlePlaceholder(this.plugin.settings.titlePlaceholder) }) } });
    const icon = reference.createSpan({ cls: 'cl-child-reference-icon' });
    if (info.icon) setIcon(icon, info.icon);
    const text = reference.createSpan({ cls: `cl-child-reference-text ${child.title ? '' : 'is-placeholder'}`.trim() });
    this.appendHighlightedText(text, child.title || displayTitlePlaceholder(this.plugin.settings.titlePlaceholder), this.normalizeSearchText(this.treeQuery));
    if (match) {
      const snippet = this.getCalloutSearchSnippet(child);
      if (snippet) {
        const hint = card.createSpan({ cls: 'cl-search-snippet' });
        this.appendHighlightedText(hint, snippet, this.normalizeSearchText(this.treeQuery));
      }
    }
    // Whole card navigates to the child callout, not just its title/icon.
    card.addEventListener('click', () => {
      if (this.isMergeDisabledPart(child, owner.id)) return;
      this.selectCallout(child.id);
      this.render();
      this.revealSelectedInTree(true);
    });
  }

  updateSelectedTreePreview() {
    const strip = this.treeEl?.querySelector('.cl-paragraph-strip');
    if (strip) this.paragraphScrollLeft = strip.scrollLeft;
    this.renderTree();
    const restored = this.treeEl?.querySelector('.cl-paragraph-strip');
    if (restored) {
      restored.scrollLeft = this.paragraphScrollLeft;
      restored.querySelector('.cl-paragraph-chip.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  }

  focusSelectedTreeNode() {
    const selected = this.treeEl?.querySelector('.cl-tree-row.is-selected .cl-tree-select');
    selected?.focus();
  }

  captureHistorySelection() {
    return {
      selectedId: this.selectedId,
      activeContentId: this.activeContentId,
      calloutIds: Array.from(this.selectedCalloutIds || []),
      contentIds: Array.from(this.selectedContentIds || [])
    };
  }

  captureStructure() {
    const copyParts = (parts = []) => parts.map((part) => {
      if (part.kind === 'text') return { ...part, text: String(part.text || '') };
      if (part.kind === 'table') {
        return {
          ...part,
          header: [...(part.header || [])],
          aligns: [...(part.aligns || [])],
          rows: (part.rows || []).map((row) => [...row])
        };
      }
      if (part.kind === 'code') return { ...part, language: String(part.language || ''), code: String(part.code || '') };
      if (part.kind === 'math') return { ...part, formula: String(part.formula || '') };
      if (part.kind === 'comment') return { ...part, text: String(part.text || '') };
      if (part.kind === 'quote') return { ...part, text: String(part.text || '') };
      return { ...part, parts: copyParts(part.parts || []) };
    });
    const snapshot = copyParts(this.root.parts || []);
    snapshot.__sel = this.captureHistorySelection();
    return snapshot;
  }

  /**
   * Structure snapshots normally keep the live text of blocks that still exist,
   * because text edits have their own history. A merge deletes text blocks, so
   * its snapshot must keep the captured text for a faithful undo.
   */
  captureFullStructure() {
    const snapshot = this.captureStructure();
    snapshot.__fullText = true;
    return snapshot;
  }

  restoreStructure(snapshot) {
    const current = new Map();
    const useSnapshotText = Boolean(snapshot?.__fullText);
    const collect = (parts = []) => {
      for (const part of parts) {
        current.set(part.id, part);
        if (part.kind === 'callout') collect(part.parts || []);
      }
    };
    collect(this.root.parts || []);

    const restoreParts = (parts = []) => parts.map((part) => {
      const live = current.get(part.id);
      if (part.kind === 'text') {
        return { ...part, text: useSnapshotText || live?.kind !== 'text' ? part.text : live.text };
      }
      if (part.kind === 'table') {
        const source = live?.kind === 'table' ? live : part;
        return {
          ...part,
          header: [...(source.header || [])],
          aligns: [...(source.aligns || [])],
          rows: (source.rows || []).map((row) => [...row])
        };
      }
      if (part.kind === 'code') {
        const source = live?.kind === 'code' ? live : part;
        return { ...part, language: String(source.language || ''), code: String(source.code || '') };
      }
      if (part.kind === 'math') {
        const source = live?.kind === 'math' ? live : part;
        return { ...part, formula: String(source.formula || '') };
      }
      if (part.kind === 'comment') {
        const source = useSnapshotText || live?.kind !== 'comment' ? part : live;
        return { ...part, text: String(source.text || '') };
      }
      if (part.kind === 'quote') {
        const source = useSnapshotText || live?.kind !== 'quote' ? part : live;
        return { ...part, text: String(source.text || '') };
      }
      return {
        ...part,
        type: live?.kind === 'callout' ? live.type : part.type,
        title: live?.kind === 'callout' ? live.title : part.title,
        fold: live?.kind === 'callout' ? live.fold : part.fold,
        parts: restoreParts(part.parts || [])
      };
    });

    this.root.parts = restoreParts(snapshot || []);
  }

  captureContent() {
    return this.captureStructure();
  }

  restoreContent(snapshot) {
    this.restoreStructure(snapshot);
  }

  normalizeContentSnapshot(snapshot) {
    const nodes = new Map();
    const collect = (node) => {
      nodes.set(node.id, node);
      for (const part of node.parts || []) {
        if (part.kind === 'callout') collect(part);
      }
    };
    collect(this.root);
    for (const id of Object.keys(snapshot)) {
      if (id === '__order') continue;
      const info = snapshot[id];
      const owner = nodes.get(info.ownerId);
      if (!owner || owner.kind !== 'callout') {
        delete snapshot[id];
        continue;
      }
      if (info.anchor) {
        const found = findPart(this.root, info.anchor);
        if (!found || found.owner?.id !== info.ownerId) {
          info.anchor = null;
          info.end = true;
        }
      }
    }
    if (snapshot.__order) {
      for (const [ownerId, ids] of Object.entries(snapshot.__order)) {
        const owner = nodes.get(ownerId);
        if (!owner || owner.kind !== 'callout') {
          delete snapshot.__order[ownerId];
          continue;
        }
        snapshot.__order[ownerId] = ids.filter((id) => Boolean(findPart(this.root, id)));
      }
    }
    return snapshot;
  }

  normalizeAllContentHistory() {
    // Content history now lives in the unified structure stack, whose full
    // snapshots must keep deleted ids so undo can restore them.
  }

  recordStructure(before, scope = 'tree') {
    const after = this.captureStructure();
    const signature = (parts = []) => parts.map((part) =>
      `${part.id}:${part.kind}:${part.kind === 'callout' ? `[${signature(part.parts || [])}]` : ''}`
    ).join(',');
    if (signature(before) === signature(after)) return false;
    before.__scope = before.__scope || scope;
    if (!before.__sel) before.__sel = this.captureHistorySelection();
    if (!before.__afterSel) before.__afterSel = after.__sel || this.captureHistorySelection();
    this.structureUndoStack.push(before);
    if (this.structureUndoStack.length > this.maxHistory) this.structureUndoStack.shift();
    this.structureRedoStack = [];
    return true;
  }

  recordContent(before) {
    return this.recordStructure(before, 'content');
  }

  clearStructureHistory() {
    this.structureUndoStack = [];
    this.structureRedoStack = [];
  }

  clearContentHistory() {
    this.contentUndoStack = [];
    this.contentRedoStack = [];
  }

  pruneDeletedContentIds(ids) {
    // History snapshots are full tree states and must keep deleted ids so undo
    // can bring the blocks back. Only the per-block text history is disposable.
    for (const id of ids) this.textHistories.delete(id);
  }

  undoStructure() {
    if (!this.structureUndoStack.length) return;
    const current = this.captureStructure();
    const previous = this.structureUndoStack.pop();
    current.__label = previous.__label;
    current.__scope = previous.__scope || 'tree';
    current.__sel = previous.__afterSel;
    current.__afterSel = previous.__sel;
    this.structureRedoStack.push(current);
    this.restoreStructure(previous);
    this.applyHistorySelection(previous.__sel);
    this.render();
    if (this.activeContentId && this.getActiveItemInfo()) this.focusActiveParagraphChip();
    else this.focusSelectedTreeNode();
  }

  redoStructure() {
    if (!this.structureRedoStack.length) return;
    const current = this.captureStructure();
    const next = this.structureRedoStack.pop();
    current.__label = next.__label;
    current.__scope = next.__scope || 'tree';
    current.__sel = next.__afterSel;
    current.__afterSel = next.__sel;
    this.structureUndoStack.push(current);
    this.restoreStructure(next);
    this.applyHistorySelection(next.__sel);
    this.render();
    if (this.activeContentId && this.getActiveItemInfo()) this.focusActiveParagraphChip();
    else this.focusSelectedTreeNode();
  }

  undoContent() {
    return this.undoStructure();
  }

  redoContent() {
    return this.redoStructure();
  }

  historyTop() {
    return this.structureUndoStack[this.structureUndoStack.length - 1] || null;
  }

  historyRedoTop() {
    return this.structureRedoStack[this.structureRedoStack.length - 1] || null;
  }

  canUndoScope(scope) {
    const top = this.historyTop();
    return Boolean(top) && (top.__scope || 'tree') === scope;
  }

  canRedoScope(scope) {
    const top = this.historyRedoTop();
    return Boolean(top) && (top.__scope || 'tree') === scope;
  }

  undoScope(scope) {
    if (this.canUndoScope(scope)) this.undoStructure();
  }

  redoScope(scope) {
    if (this.canRedoScope(scope)) this.redoStructure();
  }

  /** Explains why a scoped toolbar button is disabled while the other scope is on top. */
  historyBlockedTooltip(scope, redo) {
    const top = redo ? this.historyRedoTop() : this.historyTop();
    if (!top || (top.__scope || 'tree') === scope) return null;
    const other = (top.__scope || 'tree') === 'tree' ? tr('древо Callout') : tr('контент');
    return redo
      ? tr('Последнее отменённое изменение — {{other}}. Повторите его через Ctrl+Shift+Z', { other })
      : tr('Последнее изменение — {{other}}. Отмените его через Ctrl+Z', { other });
  }

  canUndoSequence() {
    return this.structureUndoStack.length > 0;
  }

  canRedoSequence() {
    return this.structureRedoStack.length > 0;
  }

  /** One chronological undo for every kind of edit (content and callout tree). */
  undoSequence() {
    this.undoStructure();
  }

  redoSequence() {
    this.redoStructure();
  }

  getTextHistory(id) {
    if (!this.textHistories.has(id)) this.textHistories.set(id, { undo: [], redo: [], last: '' });
    return this.textHistories.get(id);
  }

  recordTextInput(id, previous, current) {
    const history = this.getTextHistory(id);
    if (previous === current) return;
    history.undo.push(previous);
    if (history.undo.length > this.maxHistory) history.undo.shift();
    history.redo = [];
    history.last = current;
    this.syncDirtyFromBaseline();
  }

  applyTextHistory(textarea, part, valueKey, value) {
    const oldCaret = textarea.selectionStart ?? value.length;
    part[valueKey] = value;
    textarea.value = value;
    this.getTextHistory(part.id).last = value;
    const caret = Math.min(value.length, oldCaret);
    textarea.setSelectionRange(caret, caret);
    this.autoGrowTextarea(textarea);
    textarea.focus();
    this.syncDirtyFromBaseline();
  }

  undoText(textarea, part, valueKey) {
    const history = this.getTextHistory(part.id);
    if (!history.undo.length) return;
    history.redo.push(textarea.value);
    this.applyTextHistory(textarea, part, valueKey, history.undo.pop());
  }

  redoText(textarea, part, valueKey) {
    const history = this.getTextHistory(part.id);
    if (!history.redo.length) return;
    history.undo.push(textarea.value);
    this.applyTextHistory(textarea, part, valueKey, history.redo.pop());
  }

  /** Keep moved/duplicated blocks visible in the content details scroll area. */
  scrollDetailsToSelectedContent() {
    if (!this.detailsEl) return;
    const ids = this.selectedContentIds.size
      ? Array.from(this.selectedContentIds)
      : (this.activeContentId ? [this.activeContentId] : []);
    if (!ids.length) return;
    const cards = ids
      .map((id) => this.detailsEl.querySelector(`[data-sequence-id="${id}"]`))
      .filter(Boolean);
    if (!cards.length) return;
    const hostBox = this.detailsEl.getBoundingClientRect();
    if (!hostBox.height) return;
    const tops = cards.map((card) => card.getBoundingClientRect().top);
    const bottoms = cards.map((card) => card.getBoundingClientRect().bottom);
    const top = Math.min(...tops);
    const bottom = Math.max(...bottoms);
    if (top >= hostBox.top && bottom <= hostBox.bottom) return;
    const groupHeight = bottom - top;
    const delta = groupHeight <= hostBox.height
      ? top - (hostBox.top + (hostBox.height - groupHeight) / 2)
      : (top < hostBox.top ? top - hostBox.top : bottom - hostBox.bottom);
    this.detailsEl.scrollTop += delta;
  }

  /** Keep the active badge visible in the horizontally scrollable chip strip. */
  scrollChipStripToActive() {
    const chip = this.treeEl?.querySelector('.cl-paragraph-strip .cl-paragraph-chip.is-active');
    const strip = chip?.parentElement;
    if (!chip || !strip) return;
    const chipBox = chip.getBoundingClientRect();
    const stripBox = strip.getBoundingClientRect();
    if (chipBox.left >= stripBox.left && chipBox.right <= stripBox.right) return;
    strip.scrollLeft += chipBox.left < stripBox.left
      ? chipBox.left - stripBox.left - 4
      : chipBox.right - stripBox.right + 4;
  }

  focusActiveParagraphChip() {
    if (!this.activeContentId) return;
    this.treeEl?.querySelector('.cl-paragraph-strip .cl-paragraph-chip.is-active')?.focus({ preventScroll: true });
    // renderDetails() restores its previous scrollTop in a rAF; run after it.
    requestAnimationFrame(() => {
      this.scrollChipStripToActive();
      this.scrollDetailsToSelectedContent();
    });
  }


  liftDirectChildren(found) {
    if (!found?.owner) return [];
    const node = found.part;
    const children = (node.parts || []).filter((part) => part.kind === 'callout');
    node.parts = (node.parts || []).filter((part) => part.kind !== 'callout');
    found.owner.parts.splice(found.index, 1, ...children);
    return children;
  }

  changeIndent(found, direction) {
    const live = findPart(this.root, found?.part?.id);
    if (!this.isValidCalloutFound(live)) return;
    const owner = live.owner;
    const node = live.part;
    const before = this.captureStructure();

    if (direction === 'indent') {
      const previous = owner.parts.slice(0, live.index).reverse().find((part) => part.kind === 'callout');
      if (!previous) return;
      if (this.moveMode === 'single') {
        this.liftDirectChildren(live); // Replaces the selected node with its direct children.
      } else {
        const currentIndex = owner.parts.findIndex((part) => part === node);
        if (currentIndex >= 0) owner.parts.splice(currentIndex, 1);
      }
      previous.parts.push(node);
    } else {
      const parentLocation = findPart(this.root, owner.id);
      if (!parentLocation?.owner) return;
      if (this.moveMode === 'single') {
        this.liftDirectChildren(live);
      } else {
        const currentIndex = owner.parts.findIndex((part) => part === node);
        if (currentIndex >= 0) owner.parts.splice(currentIndex, 1);
      }
      parentLocation.owner.parts.splice(parentLocation.index + 1, 0, node);
    }

    this.recordStructure(before);
    this.render();
    this.focusSelectedTreeNode();
  }

  addText(owner, index = owner.parts.length) {
    const before = this.captureContent();
    const part = textPart('');
    owner.parts.splice(index, 0, part);
    this.editingTextIds.add(part.id);
    this.selectContent(part.id, owner.id);
    this.activeTextareaEl = null;
    this.recordContent(before);
    this.render();
  }

  addTable(owner, index = owner.parts.length) {
    const before = this.captureContent();
    const part = tablePart(['', '', ''], [null, null, null], [['', '', ''], ['', '', '']]);
    owner.parts.splice(index, 0, part);
    this.selectContent(part.id, owner.id);
    this.activeTextareaEl = null;
    this.recordContent(before);
    this.render();
    this.scrollDetailsToActiveContent();
  }

  addCode(owner, index = owner.parts.length) {
    const before = this.captureContent();
    const part = codePart('', '');
    owner.parts.splice(index, 0, part);
    this.editingTextIds.add(part.id);
    this.selectContent(part.id, owner.id);
    this.activeTextareaEl = null;
    this.recordContent(before);
    this.render();
    this.scrollDetailsToActiveContent();
  }

  addMath(owner, index = owner.parts.length) {
    const before = this.captureContent();
    const part = mathPart('');
    owner.parts.splice(index, 0, part);
    this.selectContent(part.id, owner.id);
    this.activeTextareaEl = null;
    this.recordContent(before);
    this.render();
    this.scrollDetailsToActiveContent();
  }



  addCallout() {
    // Adds INSIDE the selected callout and selects the new child, so repeated
    // clicks build a nesting chain: A -> A.1 -> A.1.1 -> ...
    const parentFound = findPart(this.root, this.selectedId);
    const parent = parentFound?.part?.kind === 'callout' ? parentFound.part : this.root;
    const before = this.captureStructure();
    const child = calloutPart(this.plugin.settings.defaultType || DEFAULT_TYPE, '', 'none', []);
    parent.parts.push(child);
    this.clearMultiSelection();
    this.selectCallout(child.id);
    this.collapsedIds.delete(parent.id);
    this.recordStructure(before);
    this.render();
    this.focusSelectedTreeNode();
  }

  addSiblingCallout(owner, partIndex) {
    // The second button creates a callout NEXT TO the selected one, on exactly
    // the same level. It then moves the selection to the new sibling so further
    // clicks continue along that level.
    const liveParent = findPart(this.root, owner?.id);
    if (!liveParent || liveParent.part.kind !== 'callout' || !Number.isInteger(partIndex)
      || partIndex < 0 || partIndex >= (liveParent.part.parts || []).length) return;
    const before = this.captureStructure();
    const sibling = calloutPart(this.plugin.settings.defaultType || DEFAULT_TYPE, '', 'none', []);
    liveParent.part.parts.splice(partIndex + 1, 0, sibling);
    this.clearMultiSelection();
    this.selectCallout(sibling.id);
    this.collapsedIds.delete(liveParent.part.id);
    this.recordStructure(before);
    this.render();
    this.focusSelectedTreeNode();
  }

  duplicateCallout(owner, partIndex) {
    const liveParent = findPart(this.root, owner?.id);
    const child = liveParent?.part?.parts?.[partIndex];
    if (!liveParent || liveParent.part.kind !== 'callout' || child?.kind !== 'callout') return;
    const before = this.captureStructure();
    const copy = clonePart(child);
    liveParent.part.parts.splice(partIndex + 1, 0, copy);
    this.clearMultiSelection();
    this.selectedId = copy.id;
    this.activeContentId = null;
    this.activeTextareaEl = null;
    this.recordStructure(before);
    this.render();
  }

  async removeCallout(owner, partIndex) {
    const liveParent = findPart(this.root, owner?.id);
    const child = liveParent?.part?.parts?.[partIndex];
    if (!liveParent || liveParent.part.kind !== 'callout' || child?.kind !== 'callout') return;
    const name = child.title || child.type;
    if (!await this.confirmDeletion('callout', tr('Удалить Callout «{{name}}» вместе со всеми вложенными блоками?', { name }))) return;
    // The tree may have changed while the dialog was open — resolve again.
    const currentParent = findPart(this.root, owner?.id);
    const currentChild = currentParent?.part?.parts?.[partIndex];
    if (!currentParent || currentParent.part.kind !== 'callout' || currentChild?.kind !== 'callout' || currentChild.id !== child.id) return;
    const before = this.captureStructure();
    const removedContentIds = [];
    const collectContentIds = (node) => {
      for (const part of node.parts || []) {
        if (isContentPart(part)) removedContentIds.push(part.id);
        else if (part.kind === 'callout') collectContentIds(part);
      }
    };
    collectContentIds(currentChild);
    this.pruneDeletedContentIds(removedContentIds);
    currentParent.part.parts.splice(partIndex, 1);
    this.clearMultiSelection();
    this.selectedId = currentParent.part.id;
    this.activeContentId = null;
    this.activeTextareaEl = null;
    this.recordStructure(before);
    this.render();
  }

  moveCallout(found, direction) {
    const live = findPart(this.root, found?.part?.id);
    if (!this.isValidCalloutFound(live)) return;
    const owner = live.owner;
    const node = live.part;
    const originalIndex = live.index;
    const previousSibling = owner.parts.slice(0, originalIndex).reverse().find((part) => part.kind === 'callout');
    const nextSibling = owner.parts.slice(originalIndex + 1).find((part) => part.kind === 'callout');
    const targetSibling = direction < 0 ? previousSibling : nextSibling;
    if (!targetSibling) return;

    const before = this.captureStructure();
    if (this.moveMode === 'single') this.liftDirectChildren(live);
    else {
      const currentIndex = owner.parts.findIndex((part) => part === node);
      if (currentIndex >= 0) owner.parts.splice(currentIndex, 1);
    }

    const targetIndex = owner.parts.findIndex((part) => part === targetSibling);
    if (targetIndex < 0) {
      this.restoreStructure(before);
      return;
    }
    owner.parts.splice(targetIndex + (direction > 0 ? 1 : 0), 0, node);

    this.recordStructure(before);
    this.render();
    this.focusSelectedTreeNode();
  }

  getFormatConfig() {
    return formatConfigFromSettings(this.plugin.settings);
  }

  getEnabledFormatActions() {
    const grouped = getGroupedFormatIds(this.plugin.settings);
    return this.getFormatConfig().filter((action) => action.enabled && !grouped.has(action.id));
  }

  getGroupFormatActions(groupAction) {
    const available = new Map(getAllFormatActions(this.plugin.settings).map((item) => [item.id, item]));
    const result = [];
    for (const id of (groupAction.items || [])) {
      const action = available.get(id);
      if (action && action.id !== groupAction.id && action.kind !== 'group') result.push(action);
    }
    return result;
  }

  applyAction(id) {
    const target = this.getActionTarget();
    if (id === 'undo') return this.undoSequence();
    if (id === 'redo') return this.redoSequence();

    if (target.kind === 'content') {
      if (id === 'up') return this.moveSelectedContentVertical(-1);
      if (id === 'down') return this.moveSelectedContentVertical(1);
      if (id === 'outdent') return this.moveSelectedContentHorizontal(-1);
      if (id === 'indent') return this.moveSelectedContentHorizontal(1);
      if (id === 'duplicate') return this.duplicateSelectedSequence();
      if (id === 'delete') return this.removeSelectedSequence();
      return;
    }

    // A badge is a content-sequence item that also happens to be a tree node.
    // Ordering, cross-callout moves, duplication, deletion and history apply.
    if (target.kind === 'callout-badge') {
      if (id === 'up') return this.moveSelectedContentVertical(-1);
      if (id === 'down') return this.moveSelectedContentVertical(1);
      if (id === 'outdent') return this.moveSelectedContentHorizontal(-1);
      if (id === 'indent') return this.moveSelectedContentHorizontal(1);
      if (id === 'duplicate') return this.duplicateSelectedSequence();
      if (id === 'delete') return this.removeSelectedSequence();
      return;
    }

    const selected = findPart(this.root, this.selectedId);
    if (id === 'addChild') return this.addCallout();
    if (id === 'addSibling') {
      if (this.isValidCalloutFound(selected)) this.addSiblingCallout(selected.owner, selected.index);
      return;
    }
    if (id === 'up') return this.moveSelectedCallouts(-1);
    if (id === 'down') return this.moveSelectedCallouts(1);
    if (id === 'outdent') return this.moveSelectedCalloutsIndent(-1);
    if (id === 'indent') return this.moveSelectedCalloutsIndent(1);
    if (id === 'duplicate') return this.duplicateSelectedCallouts();
    if (id === 'delete') return this.removeSelectedCallouts();
  }

  moveParagraphHorizontal(direction) {
    const info = this.getActiveItemInfo();
    if (!info) return;
    const other = info.items[info.index + direction];
    if (!other || !isSequencePart(other)) return;
    const isBadge = info.found.part.kind === 'callout';
    const beforeStructure = isBadge ? this.captureStructure() : null;
    const beforeContent = isBadge ? null : this.captureContent();
    const parts = info.found.owner.parts;
    const currentIndex = parts.findIndex((part) => part.id === info.found.part.id);
    const otherIndex = parts.findIndex((part) => part.id === other.id);
    if (currentIndex < 0 || otherIndex < 0) return;
    parts[currentIndex] = other;
    parts[otherIndex] = info.found.part;
    if (isBadge) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    this.render();
    this.focusActiveParagraphChip();
  }

  moveParagraphVertical(direction) {
    const info = this.getActiveItemInfo();
    if (!info) return;
    const owner = info.found.owner;
    const isBadge = info.found.part.kind === 'callout';
    let targetOwner;
    let insertIndex;
    if (direction < 0) {
      const parent = findPart(this.root, owner.id);
      if (!parent?.owner) return;
      targetOwner = parent.owner;
      insertIndex = parent.index + 1;
    } else {
      const child = owner.parts.find((part) => part.kind === 'callout'
        && (!isBadge || !this.isCalloutInside(part.id, info.found.part.id)));
      if (!child) return;
      targetOwner = child;
      insertIndex = child.parts.length;
    }
    const beforeStructure = isBadge ? this.captureStructure() : null;
    const beforeContent = isBadge ? null : this.captureContent();
    owner.parts.splice(info.found.index, 1);
    targetOwner.parts.splice(insertIndex, 0, info.found.part);
    this.selectContent(info.found.part.id, targetOwner.id);
    if (isBadge) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    this.render();
    this.revealSelectedInTree(false);
    this.focusActiveParagraphChip();
  }

  moveParagraphToSiblingCallout(direction) {
    const info = this.getActiveItemInfo();
    if (!info) return;
    const ownerLocation = findPart(this.root, info.found.owner.id);
    if (!ownerLocation?.owner) return;
    const targetOwner = adjacentCallout(ownerLocation.owner.parts, ownerLocation.index, direction);
    if (!targetOwner) return;
    if (info.found.part.kind === 'callout' && this.isCalloutInside(targetOwner.id, info.found.part.id)) return;

    const isBadge = info.found.part.kind === 'callout';
    const beforeStructure = isBadge ? this.captureStructure() : null;
    const beforeContent = isBadge ? null : this.captureContent();
    info.found.owner.parts.splice(info.found.index, 1);
    targetOwner.parts.splice(direction < 0 ? targetOwner.parts.length : 0, 0, info.found.part);
    this.selectContent(info.found.part.id, targetOwner.id);
    if (isBadge) this.recordStructure(beforeStructure, 'content');
    else this.recordContent(beforeContent);
    this.render();
    this.revealSelectedInTree(false);
    this.focusActiveParagraphChip();
  }

  duplicateParagraph() {
    const info = this.getActiveContentInfo();
    if (!info) return;
    const before = this.captureContent();
    const copy = clonePart(info.found.part);
    info.found.owner.parts.splice(info.found.index + 1, 0, copy);
    this.selectContent(copy.id, info.found.owner.id);
    if (copy.kind === 'text' || copy.kind === 'comment' || copy.kind === 'quote' || copy.kind === 'code') this.editingTextIds.add(copy.id);
    this.recordContent(before);
    this.render();
    this.focusActiveParagraphChip();
  }

  async removeParagraph() {
    const info = this.getActiveContentInfo();
    if (!info) return;
    const kind = info.found.part.kind;
    const label = kind === 'table' ? tr('Удалить таблицу?')
      : kind === 'code' ? tr('Удалить блок кода?')
      : kind === 'math' ? tr('Удалить формулу?')
      : tr('Удалить абзац?');
    if (!await this.confirmDeletion(kind, label)) return;
    const current = this.getActiveContentInfo();
    if (!current || current.found.part.id !== info.found.part.id) return;
    const before = this.captureContent();
    current.found.owner.parts.splice(current.found.index, 1);
    this.activeContentId = null;
    this.activeTextareaEl = null;
    this.recordContent(before);
    this.render();
  }

  clearFormattingValue(value) {
    let v = String(value ?? '');
    for (let i = 0; i < 4; i++) {
      const next = v
        .replace(/\*\*([\s\S]*?)\*\*/g, '$1')
        .replace(/__([\s\S]*?)__/g, '$1')
        .replace(/~~([\s\S]*?)~~/g, '$1')
        .replace(/==\s*(?:🔴|🟠|🟡|🟢|🔵|🟣)?\s*([\s\S]*?)\s*==/g, '$1')
        .replace(/==([\s\S]*?)==/g, '$1')
        .replace(/`([^`]*?)`/g, '$1')
        .replace(/\*([^*\n]+?)\*/g, '$1')
        .replace(/_([^_\n]+?)_/g, '$1');
      if (next === v) break;
      v = next;
    }
    return v;
  }

  applyFormatAction(id) {
    const action = getAllFormatActions(this.plugin.settings).find((item) => item.id === id);
    if (!action) return;
    if (!this.getActiveTextTarget()) return;
    const textarea = this.activeTextareaEl?.isConnected ? this.activeTextareaEl : null;
    if (!textarea) return;
    const from = textarea.selectionStart;
    const to = textarea.selectionEnd;
    const selected = textarea.value.slice(from, to);
    if (action.kind === 'link' || action.kind === 'linkAlias') {
      this.openLinkSuggest(action.kind === 'linkAlias', textarea, selected);
      return;
    }
    if (action.kind === 'image') {
      this.openImageSuggest(textarea, from, to);
      return;
    }
    if (action.kind === 'webLink') {
      this.openWebLinkModal(textarea, from, to, selected);
      return;
    }
    if (action.kind === 'date' || action.kind === 'time') {
      this.openDateTimeModal(action.kind, textarea, from, to);
      return;
    }
    if (action.kind === 'highlightColor' || action.id === 'highlightColor') {
      this.openHighlightColorGroup(textarea, from, to, this.lastFormatEvent);
      return;
    }
    if (action.kind === 'group') {
      this.openFormatGroup(action);
      return;
    }
    if (action.kind === 'clearFormatting' || action.id === 'clearFormatting') {
      const from2 = textarea.selectionStart;
      const to2 = textarea.selectionEnd;
      const selected2 = textarea.value.slice(from2, to2);
      const cleaned = this.clearFormattingValue(selected2 || textarea.value);
      if (to2 > from2) textarea.setRangeText(cleaned, from2, to2, 'select');
      else { textarea.value = cleaned; textarea.setSelectionRange(cleaned.length, cleaned.length); }
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.focus();
      return;
    }
    let replacement = '';
    let caret = null;
    if (action.kind === 'wrap') {
      const body = selected || action.placeholder || '';
      replacement = `${action.before}${body}${action.after}`;
      if (!body) caret = from + action.before.length;
    } else if (action.kind === 'prefix') {
      if (selected) {
        replacement = selected.split('\n').map((line) => `${action.prefix}${line}`).join('\n');
      } else {
        replacement = action.prefix;
        caret = from + action.prefix.length;
      }
    } else if (action.kind === 'insert') {
      replacement = action.value;
      caret = from + replacement.length;
    }
    if (action.custom && hasForbiddenCustomInsert(replacement)) {
      new Notice(tr('Кастомное действие не может создавать Callout или разрывать абзац.'));
      return;
    }
    textarea.setRangeText(replacement, from, to, caret === null ? 'select' : 'end');
    if (caret !== null) textarea.setSelectionRange(caret, caret);
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    textarea.focus();
  }

  openDateTimeModal(kind, textarea, from, to) {
    this.trackChildModal(new CalloutComposerDateTimeModal(this.app, kind, this.plugin.settings, (value) => {
      if (!textarea.isConnected) return;
      const currentFrom = Math.min(from, textarea.value.length);
      const currentTo = Math.min(to, textarea.value.length);
      textarea.setRangeText(value, currentFrom, currentTo, 'end');
      const caret = currentFrom + value.length;
      textarea.setSelectionRange(caret, caret);
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.focus();
    })).open();
  }

  openHighlightColorGroup(textarea, from, to, event) {
    const actions = HIGHLIGHT_COLORS.map((option) => ({
      id: `highlightColor-${option.id}`,
      name: option.label,
      icon: 'circle',
      swatch: option.swatch,
      kind: 'highlightColorOption',
      onSelect: () => this.applyHighlightColor(textarea, from, to, option.emoji)
    }));
    const useGrid = Boolean(this.formatIconGridEl) || this.plugin.settings.formatMenuLayout === 'grid';
    if (!useGrid) {
      this.showHighlightColorListMenu(event, actions);
      return;
    }
    if (!this.formatIconGridEl) {
      const point = event && Number.isFinite(event.clientX)
        ? event
        : { clientX: Math.round(window.innerWidth / 2), clientY: Math.round(window.innerHeight / 2) };
      this.showFormatIconGrid(point, this.getEnabledFormatActions());
    }
    // Back returns to the exact grid view that opened the colours (main grid or a group).
    const previous = this.formatGridView || { actions: this.getEnabledFormatActions(), withBack: false, title: '' };
    this.renderFormatIconGridButtons(this.formatIconGridEl, actions, true, tr('Цвет подсветки'), () => {
      this.renderFormatIconGridButtons(this.formatIconGridEl, previous.actions, previous.withBack, previous.title);
    });
    this.formatGridKeepOpen = true;
  }

  /** List-mode colour picker: a regular menu, with Back to the menu it came from. */
  showHighlightColorListMenu(event, actions) {
    const context = this.formatListContext || { type: 'main' };
    const menu = new Menu();
    menu.addItem((item) => {
      item.setTitle(tr('Назад')).setIcon('arrow-left').onClick(() => {
        if (context.type === 'group') this.showFormatGroupListMenu(event, context.action);
        else this.showFormatContextMenu(event);
      });
      item.dom?.addClass('cl-format-menu-back');
    });
    menu.addSeparator();
    for (const action of actions) {
      menu.addItem((item) => {
        item.setTitle(action.name).setIcon('circle').onClick(() => action.onSelect());
        const svg = item.dom?.querySelector('.menu-item-icon svg');
        if (svg && action.swatch) {
          svg.style.color = action.swatch;
          svg.style.fill = action.swatch;
        }
      });
    }
    this.showFormatListMenu(menu, event);
  }

  showFormatListMenu(menu, event) {
    if (event && Number.isFinite(event.clientX)) {
      menu.showAtPosition({ x: event.clientX, y: event.clientY });
    } else {
      menu.showAtPosition({ x: Math.round(window.innerWidth / 2), y: Math.round(window.innerHeight / 2) });
    }
  }

  applyHighlightColor(textarea, from, to, emoji) {
    if (!textarea.isConnected) return;
    const currentFrom = Math.min(from, textarea.value.length);
    const currentTo = Math.min(to, textarea.value.length);
    const selected = textarea.value.slice(currentFrom, currentTo);
    const result = buildHighlightReplacement(selected, emoji);
    textarea.setRangeText(result.value, currentFrom, currentTo, 'select');
    textarea.setSelectionRange(
      currentFrom + result.bodyStart,
      currentFrom + result.bodyStart + result.body.length
    );
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    textarea.focus();
  }

  showFormatContextMenu(event) {
    this.lastFormatEvent = event;
    const actions = this.getEnabledFormatActions();
    if (!actions.length) return;
    const layout = this.plugin.settings.formatMenuLayout === 'grid' ? 'grid' : 'list';
    if (layout === 'grid') {
      this.showFormatIconGrid(event, actions);
      return;
    }
    this.formatListContext = { type: 'main' };
    const menu = new Menu();
    for (const action of actions) {
      menu.addItem((item) => {
        item.setTitle(action.name).setIcon(action.icon).onClick(() => {
          if (action.kind === 'group') this.showFormatGroupListMenu(event, action);
          else this.applyFormatAction(action.id);
        });
        applyGroupEntryStyle(item.dom, action);
      });
    }
    menu.showAtMouseEvent(event);
  }

  showFormatGroupListMenu(event, groupAction) {
    const items = this.getGroupFormatActions(groupAction);
    if (!items.length) {
      new Notice(tr('В этой группе нет доступных команд.'));
      return;
    }
    this.lastFormatEvent = event;
    this.formatListContext = { type: 'group', action: groupAction };
    const menu = new Menu();
    menu.addItem((item) => {
      item.setTitle(tr('Назад')).setIcon('arrow-left').onClick(() => this.showFormatContextMenu(event));
      item.dom?.addClass('cl-format-menu-back');
    });
    menu.addSeparator();
    for (const action of items) {
      menu.addItem((item) => item
        .setTitle(action.name)
        .setIcon(action.icon)
        .onClick(() => this.applyFormatAction(action.id)));
    }
    menu.showAtMouseEvent(event);
  }

  closeFormatIconGrid() {
    this.formatGridKeepOpen = false;
    if (this.formatIconGridEl) {
      this.formatIconGridEl.remove();
      this.formatIconGridEl = null;
    }
    this.formatIconGridParentActions = null;
    if (this.formatIconGridHandlers) {
      const handlers = this.formatIconGridHandlers;
      document.removeEventListener('pointerdown', handlers.pointerdown, true);
      document.removeEventListener('keydown', handlers.keydown, true);
      document.removeEventListener('wheel', handlers.scroll, true);
      document.removeEventListener('scroll', handlers.scroll, true);
      window.removeEventListener('resize', handlers.scroll);
      this.formatIconGridHandlers = null;
    }
  }

  openFormatGroup(groupAction) {
    const panel = this.formatIconGridEl;
    if (!panel) return;
    const items = this.getGroupFormatActions(groupAction);
    if (!items.length) {
      new Notice(tr('В этой группе нет доступных команд.'));
      return;
    }
    this.renderFormatIconGridButtons(panel, items, true, groupAction.name);
  }

  renderFormatIconGridButtons(panel, actions, withBack = false, title = '', backTo = null) {
    this.formatGridView = { actions, withBack, title };
    panel.empty();
    panel.toggleClass('is-group', withBack);
    if (withBack) {
      const head = panel.createDiv({ cls: 'cl-format-icon-grid-head' });
      head.createSpan({ cls: 'cl-format-icon-grid-title', text: title });
      head.createEl('button', { cls: 'cl-format-icon-grid-back', text: tr('← Назад'), attr: { type: 'button' } })
        .addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (backTo) { backTo(); return; }
          const parent = this.formatIconGridParentActions || this.getEnabledFormatActions();
          this.renderFormatIconGridButtons(panel, parent, false);
        });
    }
    for (const action of actions) {
      const button = panel.createEl('button', {
        cls: 'cl-format-icon-grid-item',
        attr: { type: 'button', 'aria-label': action.name }
      });
      setTooltip(button, action.name, { placement: 'top' });
      applyGroupEntryStyle(button, action);
      const glyph = button.createSpan({ cls: 'cl-format-icon-grid-icon' });
      if (action.swatch) {
        glyph.addClass('cl-format-color-dot');
        glyph.style.setProperty('--cl-color-dot', action.swatch);
      } else {
        setIcon(glyph, action.icon);
      }
      button.addEventListener('click', (clickEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
        if (typeof action.onSelect === 'function') {
          action.onSelect();
          this.closeFormatIconGrid();
          return;
        }
        if (action.kind === 'group') {
          this.formatIconGridParentActions = actions;
          this.openFormatGroup(action);
          return;
        }
        this.applyFormatAction(action.id);
        if (!this.formatGridKeepOpen) this.closeFormatIconGrid();
        this.formatGridKeepOpen = false;
      });
    }
  }

  showFormatIconGrid(event, actions) {
    this.lastFormatEvent = event;
    this.closeFormatIconGrid();
    const panel = document.body.createDiv({ cls: 'cl-format-icon-grid-menu' });
    this.formatIconGridEl = panel;
    this.formatIconGridParentActions = actions;
    this.renderFormatIconGridButtons(panel, actions, false);

    const gap = 6;
    const rect = panel.getBoundingClientRect();
    let left = event.clientX + gap;
    let top = event.clientY + gap;
    if (left + rect.width > window.innerWidth - gap) left = event.clientX - rect.width - gap;
    if (top + rect.height > window.innerHeight - gap) top = event.clientY - rect.height - gap;
    panel.style.left = `${Math.max(gap, left)}px`;
    panel.style.top = `${Math.max(gap, top)}px`;

    const onPointerDown = (pointerEvent) => {
      if (!panel.contains(pointerEvent.target)) this.closeFormatIconGrid();
    };
    const onKeyDown = (keyEvent) => {
      if (keyEvent.key === 'Escape') this.closeFormatIconGrid();
    };
    const onScroll = () => this.closeFormatIconGrid();
    this.formatIconGridHandlers = {
      pointerdown: onPointerDown,
      keydown: onKeyDown,
      scroll: onScroll
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('wheel', onScroll, true);
    document.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
  }

  detectLinkTrigger(textarea) {
    if (this.linkSuggestOpen) return;
    const cursor = textarea.selectionStart;
    const before = textarea.value.slice(0, cursor);
    const match = before.match(/\[\[([^\]\n]*)$/);
    if (!match) return;
    this.linkSuggestOpen = true;
    this.openLinkSuggest(false, textarea, '', { from: cursor - match[0].length, to: cursor });
  }

  openLinkSuggest(withAlias, textarea, selectedText, range = null) {
    const finish = (alias) => {
      this.linkSuggestOpen = false;
      const link = `[[${fileBasename}${alias ? `|${alias}` : ''}]]`;
      const from = range ? range.from : textarea.selectionStart;
      const to = range ? range.to : textarea.selectionEnd;
      textarea.setRangeText(link, from, to, 'end');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.focus();
    };
    let fileBasename = '';
    this.trackChildModal(new CalloutComposerLinkSuggestModal(this.app, (file) => {
      fileBasename = file.basename;
      if (withAlias && !selectedText) {
        this.trackChildModal(new CalloutComposerAliasModal(this.app, finish, () => { this.linkSuggestOpen = false; })).open();
      } else {
        finish(selectedText);
      }
    }, () => { this.linkSuggestOpen = false; })).open();
  }

  openImageSuggest(textarea, from, to) {
    this.trackChildModal(new CalloutComposerImageSuggestModal(this.app, (file) => {
      const embed = `![[${file.path}]]`;
      textarea.setRangeText(embed, from, to, 'end');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.focus();
    })).open();
  }

  openWebLinkModal(textarea, from, to, selected) {
    this.trackChildModal(new CalloutComposerWebLinkModal(this.app, selected, (url, text) => {
      const label = text || selected || '';
      const link = `[${label}](${url})`;
      textarea.setRangeText(link, from, to, 'end');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
      textarea.focus();
    })).open();
  }

  openPreview() {
    if (this.previewModal) this.previewModal.close();
    const modal = this.trackChildModal(new CalloutComposerPreviewModal(
      this.app,
      () => this.serializeRoot(0),
      this.sourcePath,
      () => { this.previewModal = null; }
    ));
    this.previewModal = modal;
    modal.open();
  }

  setStatus(message, options = {}) {
    const isError = typeof options === 'boolean' ? options : Boolean(options.isError);
    const transient = typeof options === 'object' && Boolean(options.transient);
    const duration = typeof options === 'object' && Number(options.duration) > 0
      ? Number(options.duration)
      : 3000;
    this.clearStatusTimers();
    this.statusEl.removeClass('is-leaving');
    this.statusEl.empty();
    this.statusEl.toggleClass('is-error', isError);
    this.statusEl.toggleClass('is-transient', transient && Boolean(message));
    this.statusEl.toggleClass('is-visible', Boolean(message));
    if (!message) return;
    this.statusEl.setText(message);
    if (!transient) return;
    const progress = this.statusEl.createSpan({
      cls: 'cl-status-progress',
      attr: { 'aria-hidden': 'true' }
    });
    progress.style.animationDuration = `${duration}ms`;
    this.statusTimer = window.setTimeout(() => {
      this.statusTimer = null;
      this.statusEl.addClass('is-leaving');
      this.statusHideTimer = window.setTimeout(() => {
        this.statusHideTimer = null;
        this.statusEl.removeClass('is-visible');
        this.statusEl.removeClass('is-transient');
        this.statusEl.removeClass('is-leaving');
        this.statusEl.empty();
      }, 180);
    }, duration);
  }

  clearStatusTimers() {
    if (this.statusTimer) {
      window.clearTimeout(this.statusTimer);
      this.statusTimer = null;
    }
    if (this.statusHideTimer) {
      window.clearTimeout(this.statusHideTimer);
      this.statusHideTimer = null;
    }
  }

  serializeRoot(parentDepth = 0) {
    return serializeCallout(this.root, parentDepth, this.indentPrefix, this.headerPrefix);
  }

  getSourceOffset(pos, source) {
    const lines = String(source || '').split('\n');
    let offset = 0;
    const line = Math.max(0, Math.min(Number(pos?.line) || 0, lines.length - 1));
    for (let index = 0; index < line; index++) offset += lines[index].length + 1;
    return offset + Math.max(0, Number(pos?.ch) || 0);
  }

  getPosAtOffset(offset, source) {
    const lines = String(source || '').split('\n');
    let remaining = Math.max(0, Math.min(offset, String(source || '').length));
    for (let line = 0; line < lines.length; line++) {
      if (remaining <= lines[line].length) return { line, ch: remaining };
      remaining -= lines[line].length + 1;
    }
    return { line: lines.length - 1, ch: lines[lines.length - 1].length };
  }

  findUniqueNeedle(haystack, needle) {
    if (!needle) return 0;
    const first = haystack.indexOf(needle);
    if (first < 0) return -1;
    return haystack.indexOf(needle, first + 1) < 0 ? first : -1;
  }

  locateOriginalRange(current) {
    const original = String(this.originalRangeText ?? '');
    const needle = `${this.anchorBefore}${original}${this.anchorAfter}`;
    const match = this.findUniqueNeedle(current, needle);
    if (match < 0) return null;
    const start = match + this.anchorBefore.length;
    const from = this.getPosAtOffset(start, current);
    const to = this.getPosAtOffset(start + original.length, current);
    if (this.editor.getRange(from, to) !== original) return null;
    return { from, to };
  }

  locateInsertionPoint(current) {
    const needle = `${this.insertAnchorBefore}${this.insertAnchorAfter}`;
    const match = this.findUniqueNeedle(current, needle);
    if (match < 0) return null;
    const cursorOffset = match + this.insertAnchorBefore.length;
    const lineStart = current.lastIndexOf('\n', Math.max(0, cursorOffset - 1)) + 1;
    return this.getPosAtOffset(lineStart, current);
  }

  failSave(code, message) {
    this.lastErrorCode = code;
    this.setStatus(message, true);
    new Notice(tr('Callout Composer: сохранение отменено. Подробности в строке состояния редактора.'));
    console.warn(`Callout Composer save blocked: ${code}`);
  }

  apply() {
    if (!this.editor || typeof this.editor.getValue !== 'function' || typeof this.editor.replaceRange !== 'function') {
      this.failSave('NOTE_CLOSED', tr('Заметка закрыта или редактор больше недоступен. Сохранение отменено.'));
      return;
    }

    const currentValue = this.editor.getValue();
    const markdown = this.serializeRoot(this.baseQuoteDepth);

    if (this.mode === 'edit' && this.range) {
      const located = this.locateOriginalRange(currentValue);
      if (!located) {
        this.failSave('RANGE_CHANGED', tr('Исходный блок изменился или найден неоднозначно. Сохранение отменено, чтобы не затереть новые правки.'));
        return;
      }
      this.editor.replaceRange(markdown, located.from, located.to);
      this.completeApply();
      new Notice(tr('Callout сохранён.'));
      this.close();
      return;
    }

    if (this.range) {
      const located = this.locateOriginalRange(currentValue);
      if (!located) {
        this.failSave('RANGE_CHANGED', tr('Выделенный фрагмент изменился или найден неоднозначно. Сохранение отменено.'));
        return;
      }
      const startOffset = this.getSourceOffset(located.from, currentValue);
      const endOffset = this.getSourceOffset(located.to, currentValue);
      const after = currentValue.slice(endOffset);
      // Absorb the blank lines that already follow the selection, then restore
      // exactly one blank line between the new callout and the remaining text.
      const leadingBreak = after.match(/^(?:[ \t]*\n)+/);
      const consumed = leadingBreak ? leadingBreak[0].length : 0;
      const rest = after.slice(consumed);
      const replacement = `${markdown}\n\n${rest}`;
      const replaceTo = this.getPosAtOffset(endOffset + consumed, currentValue);
      this.editor.replaceRange(replacement, located.from, replaceTo);
      const nextValue = `${currentValue.slice(0, startOffset)}${replacement}${currentValue.slice(endOffset + consumed)}`;
      this.editor.setCursor(this.getPosAtOffset(startOffset + markdown.length + 2, nextValue));
    } else {
      const point = this.locateInsertionPoint(currentValue);
      if (!point) {
        this.failSave('ANCHOR_AMBIGUOUS', tr('Место вставки изменилось или найдено неоднозначно. Сохранение отменено.'));
        return;
      }
      const lines = currentValue.split('\n');
      const line = Math.max(0, Math.min(point.line, lines.length - 1));
      const previousLine = line > 0 ? lines[line - 1] : null;
      const prefix = previousLine !== null && previousLine.trim() ? '\n' : '';
      // Consume the cursor's blank line and any following blank run so repeated
      // insertions in the same place never stack empty lines.
      let blankEnd = line;
      while (blankEnd < lines.length && !String(lines[blankEnd] || '').trim()) blankEnd++;
      const from = { line, ch: 0 };
      const to = blankEnd >= lines.length
        ? { line: lines.length - 1, ch: String(lines[lines.length - 1] || '').length }
        : { line: blankEnd, ch: 0 };
      this.editor.replaceRange(`${prefix}${markdown}\n\n`, from, to);
      const startLine = line + (prefix ? 1 : 0);
      const cursorLine = startLine + markdown.split('\n').length + 1;
      this.editor.setCursor({ line: cursorLine, ch: 0 });
    }

    this.completeApply();
    new Notice(tr('Callout вставлен в заметку.'));
    this.close();
  }
}


class CalloutComposerIconPickerModal extends Modal {
  constructor(app, plugin, onSelect, selectedIcon = null, persist = true) {
    super(app);
    this.plugin = plugin;
    this.onSelect = onSelect;
    this.selectedIcon = selectedIcon || plugin.settings.inlineEditIcon || 'pencil-line';
    this.persist = persist;
    this.query = '';
  }

  onOpen() {
    this.modalEl.addClass('cl-icon-picker-modal');
    this.titleEl.setText(tr('Выбор иконки'));
    const search = this.contentEl.createEl('input', {
      cls: 'cl-icon-picker-search',
      attr: { type: 'search', placeholder: tr('Поиск по названию иконки…'), 'aria-label': tr('Поиск иконки') }
    });
    this.listEl = this.contentEl.createDiv({ cls: 'cl-icon-picker-list' });
    search.addEventListener('input', () => {
      this.query = search.value.trim().toLowerCase();
      this.renderIcons();
    });
    this.renderIcons();
    search.focus();
  }

  renderIcons() {
    this.listEl.empty();
    const ids = (typeof getIconIds === 'function' ? getIconIds() : [])
      .filter((id) => id.toLowerCase().includes(this.query))
      .sort();
    if (!ids.length) {
      this.listEl.createEl('p', { text: tr('Иконки не найдены.') });
      return;
    }
    for (const id of ids) {
      const item = this.listEl.createEl('button', {
        cls: `cl-icon-picker-item ${this.selectedIcon === id ? 'is-selected' : ''}`,
        attr: { type: 'button', 'aria-label': id }
      });
      setTooltip(item, id, { placement: 'top' });
      const icon = item.createSpan({ cls: 'cl-icon-picker-glyph' });
      setIcon(icon, id);
      item.addEventListener('click', async () => {
        if (this.persist) {
          this.plugin.settings.inlineEditIcon = id;
          await this.plugin.saveSettings();
        }
        this.onSelect?.(id);
        this.close();
      });
    }
  }
}

function fileBasename(path) {
  const name = String(path || '').split(/[\\/]/).pop() || '';
  return name.replace(/\.[^.]+$/, '');
}

class CalloutComposerLinkSuggestModal extends FuzzySuggestModal {
  constructor(app, onSelect, onCancel) {
    super(app);
    this.onSelect = onSelect;
    this.onCancel = onCancel;
    this.setPlaceholder(tr('Выберите заметку…'));
  }

  getItems() {
    return this.app.vault.getMarkdownFiles().sort((a, b) => a.basename.localeCompare(b.basename, 'ru'));
  }

  getItemText(file) {
    return file.basename;
  }

  onChooseItem(file) {
    this.chosen = true;
    this.onSelect?.(file);
  }

  onClose() {
    super.onClose();
    if (!this.chosen) this.onCancel?.();
  }
}

class CalloutComposerImageSuggestModal extends Modal {
  constructor(app, onSelect) {
    super(app);
    this.onSelect = onSelect;
    this.files = this.app.vault.getFiles()
      .filter((file) => IMAGE_EXTENSIONS.has(String(file.extension || '').toLowerCase()))
      .sort((a, b) => a.basename.localeCompare(b.basename, 'ru') || a.path.localeCompare(b.path, 'ru'));
  }

  onOpen() {
    this.modalEl.addClass('cl-image-suggest-modal');
    this.titleEl.setText(tr('Вставка изображения'));
    const search = this.contentEl.createEl('input', {
      cls: 'cl-image-suggest-search',
      attr: { type: 'search', placeholder: tr('Поиск по имени файла…'), 'aria-label': tr('Поиск изображения') }
    });
    this.listEl = this.contentEl.createDiv({ cls: 'cl-image-suggest-list' });
    search.addEventListener('input', () => this.renderList(search.value));
    this.renderList('');
    search.focus();
  }

  renderList(query) {
    this.listEl.empty();
    const term = String(query || '').trim().toLowerCase();
    const files = term ? this.files.filter((file) => file.path.toLowerCase().includes(term)) : this.files;
    if (!files.length) {
      this.listEl.createDiv({ cls: 'cl-image-suggest-empty', text: tr('Изображения не найдены.') });
      return;
    }
    for (const file of files) {
      const item = this.listEl.createEl('button', {
        cls: 'cl-image-suggest-item',
        attr: { type: 'button', 'aria-label': file.basename }
      });
      if (typeof this.app.vault.getResourcePath === 'function') {
        item.createEl('img', {
          cls: 'cl-image-suggest-thumb',
          attr: { src: this.app.vault.getResourcePath(file), alt: '', loading: 'lazy', draggable: 'false' }
        });
      }
      const text = item.createDiv({ cls: 'cl-image-suggest-text' });
      text.createDiv({ cls: 'cl-image-suggest-name', text: file.basename });
      item.addEventListener('click', () => {
        this.onSelect?.(file);
        this.close();
      });
    }
  }
}

class CalloutComposerAliasModal extends Modal {
  constructor(app, onSubmit, onCancel, initialValue = '') {
    super(app);
    this.onSubmit = onSubmit;
    this.onCancel = onCancel;
    this.initialValue = String(initialValue || '');
  }

  onOpen() {
    this.titleEl.setText(tr('Псевдоним ссылки'));
    const input = this.contentEl.createEl('input', {
      cls: 'cl-alias-input',
      attr: { type: 'text', placeholder: tr('Имя ссылки') }
    });
    input.value = this.initialValue;
    const button = this.contentEl.createEl('button', { cls: 'mod-cta', text: tr('Вставить'), attr: { type: 'button' } });
    const submit = () => {
      const value = input.value.trim();
      if (!value) return;
      this.chosen = true;
      this.onSubmit?.(value);
      this.close();
    };
    button.addEventListener('click', submit);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        submit();
      }
    });
    input.focus();
  }

  onClose() {
    super.onClose();
    if (!this.chosen) this.onCancel?.();
  }
}

class CalloutComposerWebLinkModal extends Modal {
  constructor(app, selectedText, onSubmit) {
    super(app);
    this.selectedText = selectedText;
    this.onSubmit = onSubmit;
  }

  onOpen() {
    this.titleEl.setText(tr('Ссылка на сайт'));
    const content = this.contentEl;
    content.createDiv({ cls: 'cl-custom-field-label', text: 'URL' });
    this.urlInput = content.createEl('input', {
      cls: 'cl-custom-input',
      attr: { type: 'url', placeholder: 'https://example.com' }
    });
    content.createDiv({ cls: 'cl-custom-field-label', text: tr('Текст ссылки') });
    this.textInput = content.createEl('input', {
      cls: 'cl-custom-input',
      attr: { type: 'text', placeholder: tr('Название') }
    });
    this.textInput.value = this.selectedText || '';
    const actions = content.createDiv({ cls: 'cl-modal-actions' });
    actions.createEl('button', { cls: 'mod-cta', text: tr('Вставить'), attr: { type: 'button' } })
      .addEventListener('click', () => this.submit());
    actions.createEl('button', { text: tr('Отмена'), attr: { type: 'button' } })
      .addEventListener('click', () => this.close());
    this.urlInput.focus();
  }

  submit() {
    const url = this.urlInput.value.trim();
    if (!url) return;
    this.onSubmit?.(url, this.textInput.value.trim());
    this.close();
  }
}

class CalloutComposerDateTimeModal extends Modal {
  constructor(app, kind, settings, onSubmit) {
    super(app);
    this.kind = kind === 'time' ? 'time' : 'date';
    this.settings = settings || {};
    this.onSubmit = onSubmit;
  }

  onOpen() {
    this.modalEl.addClass('cl-date-time-modal');
    this.titleEl.setText(this.kind === 'date' ? tr('Дата') : tr('Время'));
    const content = this.contentEl;
    const now = new Date();
    content.createDiv({
      cls: 'cl-custom-field-label',
      text: this.kind === 'date' ? tr('Выберите дату') : tr('Выберите время')
    });
    this.input = content.createEl('input', {
      cls: 'cl-custom-input',
      attr: {
        type: this.kind === 'date' ? 'date' : 'time',
        'aria-label': this.kind === 'date' ? tr('Дата') : tr('Время')
      }
    });
    // The time format from settings decides strictly whether seconds are
    // shown, picked and inserted.
    this.withSeconds = this.kind === 'time' && timeStyleHasSeconds(this.settings.timeFormat);
    this.input.value = this.kind === 'date' ? dateInputValue(now) : timeInputValue(now, this.withSeconds);
    if (this.kind === 'time') this.input.step = this.withSeconds ? '1' : '60';
    this.preview = content.createDiv({ cls: 'cl-date-time-preview' });
    const updatePreview = () => {
      const date = this.kind === 'date'
        ? parseDateInputValue(this.input.value)
        : parseTimeInputValue(this.input.value);
      if (!date) {
        this.preview.setText(tr('Значение не выбрано'));
        return;
      }
      this.preview.setText(tr('Вставится: {{value}}', { value: this.formatValue(date) }));
    };
    this.input.addEventListener('input', updatePreview);
    updatePreview();
    const actions = content.createDiv({ cls: 'cl-modal-actions' });
    actions.createEl('button', { cls: 'mod-cta', text: tr('Вставить'), attr: { type: 'button' } })
      .addEventListener('click', () => this.submit());
    actions.createEl('button', { text: tr('Отмена'), attr: { type: 'button' } })
      .addEventListener('click', () => this.close());
    this.input.focus();
  }

  formatValue(date) {
    return this.kind === 'date'
      ? formatDateValue(date, this.settings.dateFormat)
      : formatTimeValue(date, timeStyleWithSeconds(this.settings.timeFormat, this.withSeconds));
  }

  submit() {
    const date = this.kind === 'date'
      ? parseDateInputValue(this.input.value)
      : parseTimeInputValue(this.input.value);
    if (!date) {
      new Notice(this.kind === 'date' ? tr('Выберите дату.') : tr('Выберите время.'));
      return;
    }
    const value = this.formatValue(date);
    this.onSubmit?.(value);
    this.close();
  }
}

/** Styled replacement for the native, unstyleable window.confirm prompt. */
class CalloutComposerConfirmModal extends Modal {
  constructor(app, message, onResult) {
    super(app);
    this.message = message;
    this.onResult = onResult;
    this.confirmed = false;
    this.settled = false;
  }

  onOpen() {
    this.modalEl.addClass('cl-confirm-modal');
    this.titleEl.setText(tr('Подтверждение удаления'));
    const body = this.contentEl.createDiv({ cls: 'cl-confirm-body' });
    const icon = body.createSpan({ cls: 'cl-confirm-icon' });
    setIcon(icon, 'alert-triangle');
    body.createDiv({ cls: 'cl-confirm-message', text: String(this.message ?? '') });

    const actions = this.contentEl.createDiv({ cls: 'cl-modal-actions' });
    actions.createEl('button', {
      cls: 'cl-button cl-button-danger',
      text: tr('Удалить'),
      attr: { type: 'button' }
    }).addEventListener('click', () => this.finish(true));
    const cancel = actions.createEl('button', {
      cls: 'cl-button cl-button-muted',
      text: tr('Отмена'),
      attr: { type: 'button' }
    });
    cancel.addEventListener('click', () => this.finish(false));
    this.contentEl.addEventListener('keydown', (event) => {
      const tag = event.target?.tagName;
      if (event.key !== 'Enter' || tag === 'TEXTAREA' || tag === 'BUTTON') return;
      event.preventDefault();
      this.finish(true);
    });
    cancel.focus();
  }

  finish(confirmed) {
    if (this.settled) return;
    this.settled = true;
    this.confirmed = Boolean(confirmed);
    this.close();
  }

  onClose() {
    if (this.onResult) this.onResult(this.confirmed);
    this.onResult = null;
  }
}

class CalloutComposerCustomActionModal extends Modal {
  constructor(app, plugin, action, onSave, onDelete) {
    super(app);
    this.plugin = plugin;
    this.action = action;
    this.onSave = onSave;
    this.onDelete = onDelete;
    this.icon = action?.icon || 'pencil';
    this.childModals = new Set();
  }

  addField(parent, label, value, placeholder, multiline = false) {
    parent.createDiv({ cls: 'cl-custom-field-label', text: label });
    if (multiline) {
      const input = parent.createEl('textarea', { cls: 'cl-custom-textarea', attr: { placeholder } });
      input.value = value || '';
      return input;
    }
    const input = parent.createEl('input', { cls: 'cl-custom-input', attr: { type: 'text', placeholder } });
    input.value = value || '';
    return input;
  }

  onOpen() {
    this.titleEl.setText(this.action ? tr('Правка команды') : tr('Новая команда'));
    const content = this.contentEl;
    this.nameInput = this.addField(content, tr('Название'), this.action?.name, tr('Моя команда'));
    this.commandInput = this.addField(content, tr('Название в палитре команд (латиницей)'), this.action?.commandName, 'My command');

    content.createDiv({ cls: 'cl-custom-field-label', text: tr('Иконка') });
    const iconRow = content.createDiv({ cls: 'cl-custom-icon-row' });
    const iconButton = iconRow.createEl('button', { cls: 'cl-custom-icon-button', attr: { type: 'button' } });
    const glyph = iconButton.createSpan();
    setIcon(glyph, this.icon);
    const iconHint = iconRow.createSpan({ cls: 'cl-custom-field-hint', text: this.icon });
    iconButton.addEventListener('click', () => {
      trackChildModal(this, new CalloutComposerIconPickerModal(this.app, this.plugin, (id) => {
        this.icon = id;
        glyph.empty();
        setIcon(glyph, id);
        iconHint.setText(id);
      }, this.icon, false)).open();
    });

    content.createDiv({ cls: 'cl-custom-field-label', text: tr('Тип команды') });
    this.kindSelect = content.createEl('select', { cls: 'cl-custom-select' });
    this.kindSelect.createEl('option', { value: 'insert', text: tr('Простая вставка текста') });
    this.kindSelect.createEl('option', { value: 'wrap', text: tr('Оболочка вокруг выделенного текста') });
    this.kindSelect.createEl('option', { value: 'group', text: tr('Группа команд') });
    this.kindSelect.value = this.action?.kind || 'insert';

    this.insertSection = content.createDiv({ cls: 'cl-custom-fields-section' });
    this.valueInput = this.addField(this.insertSection, tr('Вставляемый текст'), this.action?.value, tr('Например, **жирный**'), true);

    this.wrapSection = content.createDiv({ cls: 'cl-custom-fields-section' });
    this.beforeInput = this.addField(this.wrapSection, tr('До выделенного текста'), this.action?.before, tr('Например, **'));
    this.afterInput = this.addField(this.wrapSection, tr('После выделенного текста'), this.action?.after, tr('Например, **'));
    this.placeholderInput = this.addField(this.wrapSection, tr('Текст, если ничего не выделено'), this.action?.placeholder, tr('Текст'));

    this.groupSection = content.createDiv({ cls: 'cl-custom-fields-section' });
    this.groupSection.createDiv({ cls: 'cl-custom-field-hint', text: tr('Команды внутри группы показываются той же сеткой. Вложенные группы не поддерживаются.') });
    this.groupSection.createDiv({ cls: 'cl-custom-field-label', text: tr('Вид группы в меню') });
    this.groupStyleSelect = this.groupSection.createEl('select', { cls: 'cl-custom-select' });
    const styleLabels = {
      plain: tr('Обычный'),
      marker: tr('С маркером ›'),
      accent: tr('Выделенный цветом'),
      outline: tr('С рамкой')
    };
    for (const key of FORMAT_GROUP_STYLES) this.groupStyleSelect.createEl('option', { value: key, text: styleLabels[key] });
    this.groupStyleSelect.value = FORMAT_GROUP_STYLES.includes(this.action?.groupStyle) ? this.action.groupStyle : 'marker';
    this.groupList = this.groupSection.createDiv({ cls: 'cl-custom-group-list' });

    const allActions = getAllFormatActions(this.plugin.settings)
      .filter((item) => item.id !== this.action?.id && !(item.custom && item.kind === 'group'));
    const byId = new Map(allActions.map((item) => [item.id, item]));
    const savedItems = Array.isArray(this.action?.items)
      ? this.action.items.map((entry) => String(entry)).filter((id) => byId.has(id))
      : [];
    const selectedItems = new Set(savedItems);
    const displayOrder = [
      ...savedItems,
      ...allActions.map((item) => item.id).filter((id) => !selectedItems.has(id))
    ];
    const renderGroupList = () => {
      const scrollTop = this.groupList.scrollTop;
      this.groupList.empty();
      for (const id of displayOrder) {
        const candidate = byId.get(id);
        if (!candidate) continue;
        const selected = selectedItems.has(id);
        const row = this.groupList.createDiv({ cls: 'cl-custom-group-row' });
        row.toggleClass('is-selected', selected);
        const handle = row.createSpan({ cls: 'cl-drag-handle', text: '⋮⋮', attr: { draggable: 'true', 'aria-label': tr('Переместить') } });
        handle.toggleClass('is-disabled', !selected);
        attachDragReorder(handle, row, () => candidate.id, (fromId, targetId) => {
          const from = displayOrder.indexOf(fromId);
          const to = displayOrder.indexOf(targetId);
          if (from < 0 || to < 0) return;
          const [moved] = displayOrder.splice(from, 1);
          displayOrder.splice(to, 0, moved);
          renderGroupList();
        });
        const label = row.createEl('label', { cls: 'cl-custom-group-label' });
        const checkbox = label.createEl('input', { attr: { type: 'checkbox' } });
        checkbox.checked = selected;
        const glyph = label.createSpan({ cls: 'cl-format-setting-icon' });
        setIcon(glyph, candidate.icon);
        label.createSpan({ text: candidate.name });
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) selectedItems.add(id);
          else selectedItems.delete(id);
          row.toggleClass('is-selected', checkbox.checked);
          handle.toggleClass('is-disabled', !checkbox.checked);
        });
      }
      this.groupList.scrollTop = scrollTop;
    };
    renderGroupList();
    this.getGroupItems = () => displayOrder.filter((id) => selectedItems.has(id));

    const updateSections = () => {
      const kind = this.kindSelect.value;
      this.insertSection.toggleClass('is-hidden', kind !== 'insert');
      this.wrapSection.toggleClass('is-hidden', kind !== 'wrap');
      this.groupSection.toggleClass('is-hidden', kind !== 'group');
    };
    this.kindSelect.addEventListener('change', updateSections);
    updateSections();

    const actions = content.createDiv({ cls: 'cl-modal-actions' });
    actions.createEl('button', { cls: 'mod-cta', text: tr('Сохранить'), attr: { type: 'button' } })
      .addEventListener('click', () => this.save());
    if (this.action) {
      actions.createEl('button', { cls: 'mod-warning', text: tr('Удалить'), attr: { type: 'button' } })
        .addEventListener('click', () => {
          this.onDelete?.(this.action.id);
          this.close();
        });
    }
    actions.createEl('button', { text: tr('Отмена'), attr: { type: 'button' } })
      .addEventListener('click', () => this.close());
  }

  save() {
    const name = this.nameInput.value.trim();
    if (!name) {
      new Notice(tr('Введите название команды.'));
      return;
    }
    const kind = CUSTOM_FORMAT_KINDS.has(this.kindSelect.value) ? this.kindSelect.value : 'insert';
    if (kind === 'group' && !this.getGroupItems().length) {
      new Notice(tr('Выберите хотя бы одну команду для группы.'));
      return;
    }
    const result = {
      id: this.action?.id || `custom-${Date.now().toString(36)}`,
      name,
      commandName: this.commandInput.value.trim(),
      icon: this.icon,
      kind,
      value: kind === 'insert' ? this.valueInput.value : '',
      before: kind === 'wrap' ? this.beforeInput.value : '',
      after: kind === 'wrap' ? this.afterInput.value : '',
      placeholder: kind === 'wrap' ? this.placeholderInput.value : '',
      language: '',
      items: kind === 'group' ? this.getGroupItems() : [],
      groupStyle: kind === 'group' ? this.groupStyleSelect.value : 'marker',
      custom: true
    };
    this.onSave?.(result);
    this.close();
  }

  onClose() {
    for (const modal of Array.from(this.childModals || [])) {
      try { modal.close(); } catch (error) { /* already closed */ }
    }
    this.childModals = new Set();
  }
}

// Simple operators and constants. Structural actions (fractions, powers,
// sums, matrices) stay in the function row below. These buttons always show
// the math glyph itself, even in the "words" button mode, so the row stays
// compact and one line tall.
const MATH_SYMBOL_ACTIONS = [
  { glyph: '+', label: tr('Плюс'), insert: '+' },
  { glyph: '−', label: tr('Минус'), insert: '-' },
  { glyph: '×', label: tr('Умножить'), insert: '\\times ' },
  { glyph: '÷', label: tr('Разделить'), insert: '\\div ' },
  { glyph: '·', label: tr('Умножение точкой'), insert: '\\cdot ' },
  { glyph: '±', label: tr('Плюс-минус'), insert: '\\pm ' },
  { glyph: '=', label: tr('Равно'), insert: '=' },
  { glyph: '≠', label: tr('Не равно'), insert: '\\neq ' },
  { glyph: '≈', label: tr('Примерно'), insert: '\\approx ' },
  { glyph: '≤', label: tr('Меньше или равно'), insert: '\\leq ' },
  { glyph: '≥', label: tr('Больше или равно'), insert: '\\geq ' },
  { glyph: '∞', label: tr('Бесконечность'), insert: '\\infty ' },
  { glyph: 'π', label: tr('Пи'), insert: '\\pi ' },
  { glyph: '°', label: tr('Градус'), insert: '^{\\circ}' },
  { glyph: '%', label: tr('Процент'), insert: '\\%' }
];

class CalloutComposerMathModal extends Modal {
  constructor(app, plugin, part, onSave) {
    super(app);
    this.plugin = plugin;
    this.part = part;
    this.onSave = onSave;
    this.formula = String(part?.formula || '');
    this.maxHistory = 60;
  }

  onOpen() {
    this.modalEl.addClass('cl-math-modal');
    const { contentEl } = this;
    contentEl.empty();
    contentEl.createEl('h3', { text: tr('Редактор формулы') });

    const buttonMode = this.plugin?.settings?.mathEditorButtonMode
      || this.app?.plugins?.plugins?.['callout-composer']?.settings?.mathEditorButtonMode
      || 'icons';
    const useIconButtons = buttonMode === 'icons';
    const iconOr = createToolbarIconResolver();
    const actions = [
      { label: tr('Дробь'), hint: tr('Вставить дробь с полями для числителя и знаменателя.'), icon: ['divide', 'minus', 'plus'], before: '\\frac{', after: '}{ }', placeholder: 'a' },
      { label: tr('Корень'), hint: tr('Вставить корень с полем под радикалом.'), icon: ['square-radical', 'square-root', 'sigma'], before: '\\sqrt{', after: '}', placeholder: 'x' },
      { label: tr('Степень'), hint: tr('Добавить верхний индекс к выделенному выражению.'), icon: ['superscript', 'arrow-up', 'chevrons-up'], before: '^{', after: '}', placeholder: 'n' },
      { label: tr('Индекс'), hint: tr('Добавить нижний индекс к выделенному выражению.'), icon: ['subscript', 'arrow-down', 'chevrons-down'], before: '_{', after: '}', placeholder: 'i' },
      { label: tr('Сумма'), hint: tr('Вставить знак суммы с нижним и верхним пределами.'), icon: ['sigma', 'plus', 'list'], before: '\\sum_{', after: '}^{ }', placeholder: 'i=1' },
      { label: tr('Интеграл'), hint: tr('Вставить интеграл с пределами.'), icon: ['integral', 'function-square', 'square-function', 'sigma'], before: '\\int_{', after: '}^{ }', placeholder: 'a' },
      { label: tr('Скобки'), hint: tr('Обернуть выделенное парными скобками.'), icon: ['parentheses', 'braces', 'brackets', 'code'], before: '\\left(', after: '\\right)', placeholder: 'x' },
      { label: tr('Матрица'), hint: tr('Вставить матрицу из двух строк и двух столбцов.'), icon: ['layout-grid', 'grid-2x2', 'table-2', 'table'], before: '\\begin{bmatrix}\n', after: '\n\\end{bmatrix}', placeholder: 'a & b \\\\ c & d' },
    ];
    const symbolToolbar = contentEl.createDiv({
      cls: 'cl-math-toolbar cl-math-symbols'
    });
    const toolbar = contentEl.createDiv({
      cls: `cl-math-toolbar ${useIconButtons ? 'is-icons' : 'is-text'}`
    });
    const insertSymbol = (action) => {
      const previous = textarea.value;
      const start = textarea.selectionStart ?? previous.length;
      const end = textarea.selectionEnd ?? start;
      const hasSelection = end > start;
      // The trailing space keeps a freshly inserted symbol separated from the
      // following formula. When a selection is being replaced it becomes an
      // unwanted gap, so drop it in that case only.
      const insert = hasSelection ? String(action.insert).replace(/\s+$/, '') : action.insert;
      // Insertion buttons behave like typing: a selected fragment is replaced
      // by the inserted symbol instead of the symbol being appended after it.
      textarea.setRangeText(insert, start, end, 'end');
      // setRangeText does not fire "input", so record the change explicitly
      // for the modal's own Ctrl/Cmd+Z history.
      recordFormula(previous, textarea.value);
      this.formula = textarea.value;
      renderPreview();
      textarea.focus();
    };
    for (const action of MATH_SYMBOL_ACTIONS) {
      createToolbarButton(symbolToolbar, {
        label: action.label,
        tooltip: `${action.label} (${action.glyph})`,
        glyph: action.glyph,
        useIconButtons: true,
        fn: () => insertSymbol(action)
      });
    }
    const insertAction = (action) => {
      const previous = textarea.value;
      const start = textarea.selectionStart ?? previous.length;
      const end = textarea.selectionEnd ?? start;
      const hasSelection = end > start;
      const selected = previous.slice(start, end) || action.placeholder || '';
      // Empty fields in templates are padded with a space so the caret has a
      // spot to land on. When the template replaces existing text that padding
      // only adds stray spaces, so strip it from the replacement variant.
      const after = hasSelection ? String(action.after).replace(/\{\s+\}/g, '{}') : action.after;
      const next = `${action.before}${selected}${after}`;
      textarea.setRangeText(next, start, end, 'end');
      const cursorStart = start + action.before.length;
      const cursorEnd = cursorStart + selected.length;
      textarea.setSelectionRange(cursorStart, cursorEnd);
      recordFormula(previous, textarea.value);
      this.formula = textarea.value;
      renderPreview();
      textarea.focus();
    };
    for (const action of actions) {
      createToolbarButton(toolbar, {
        label: action.label,
        hint: action.hint,
        icon: action.icon,
        useIconButtons,
        iconOr,
        fn: () => insertAction(action)
      });
    }

    const history = { undo: [], redo: [], last: this.formula };
    const recordFormula = (previous, current) => {
      if (previous === current) return;
      history.undo.push(previous);
      if (history.undo.length > this.maxHistory) history.undo.shift();
      history.redo = [];
      history.last = current;
    };
    const applyFormula = (value) => {
      const caret = Math.min(textarea.selectionStart ?? value.length, value.length);
      textarea.value = value;
      textarea.setSelectionRange(caret, caret);
      this.formula = value;
      history.last = value;
      renderPreview();
      textarea.focus();
    };

    const textarea = contentEl.createEl('textarea', { cls: 'cl-textarea cl-math-textarea', attr: { spellcheck: 'false', placeholder: tr('LaTeX формула, например: \\frac{a}{b}') } });
    textarea.value = this.formula;
    textarea.addEventListener('focus', () => { history.last = textarea.value; });
    textarea.addEventListener('input', () => {
      recordFormula(history.last, textarea.value);
      this.formula = textarea.value;
      renderPreview();
    });
    textarea.addEventListener('contextmenu', (event) => showTextInputClipboardMenu(event, textarea));
    // Undo/redo must work regardless of keyboard layout (Ctrl+Z on a Russian
    // layout reports key "я", so event.code is the reliable check), and while
    // focus is anywhere inside the modal. The window capture listener also
    // stops Obsidian's own undo command from stealing the shortcut.
    const handleHistoryKey = (event) => {
      if (event.isComposing) return;
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const isZ = event.code === 'KeyZ' || String(event.key || '').toLowerCase() === 'z';
      if (!isZ) return;
      if (!this.modalEl?.isConnected) return;
      const target = event.target;
      const active = document.activeElement;
      const inModal = this.modalEl.contains(target) || this.modalEl.contains(active);
      const neutralFocus = !active || active === document.body;
      if (!inModal && !neutralFocus) return;
      const canLocal = event.shiftKey ? history.redo.length > 0 : history.undo.length > 0;
      if (!canLocal) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.shiftKey) {
        history.undo.push(textarea.value);
        applyFormula(history.redo.pop());
      } else {
        history.redo.push(textarea.value);
        applyFormula(history.undo.pop());
      }
    };
    this._historyKeyHandler = handleHistoryKey;
    window.addEventListener('keydown', handleHistoryKey, true);

    contentEl.createEl('div', { cls: 'cl-section-title', text: tr('Предпросмотр') });
    const previewHost = contentEl.createDiv({ cls: 'cl-math-preview-wrap' });
    const renderComponent = new Component();
    renderComponent.load();
    this._renderComponent = renderComponent;

    const renderPreview = () => renderFormulaPreview(previewHost, {
      app: this.app,
      sourcePath: '',
      component: renderComponent,
      formula: this.formula
    });
    renderPreview();
    setTimeout(() => {
      const active = document.activeElement;
      if (active && active.closest?.('.cl-math-toolbar')) active.blur();
      textarea.focus();
    }, 0);

    const footer = contentEl.createDiv({ cls: 'cl-modal-actions cl-modal-actions-centered' });
    footer.createEl('button', { cls: 'cl-button cl-button-muted', text: tr('Отмена'), attr: { type: 'button' } }).addEventListener('click', () => this.close());
    footer.createEl('button', { cls: 'cl-button cl-button-primary', text: tr('Сохранить'), attr: { type: 'button' } }).addEventListener('click', () => {
      this.onSave?.(String(this.formula || ''));
      this.close();
    });
  }

  onClose() {
    if (this._historyKeyHandler) {
      window.removeEventListener('keydown', this._historyKeyHandler, true);
      this._historyKeyHandler = null;
    }
    this._renderComponent?.unload();
    this.contentEl.empty();
  }
}

class CalloutComposerTableModal extends Modal {
  constructor(app, plugin, part, onSave) {
    super(app);
    this.plugin = plugin;
    this.onSave = onSave;
    const cols = Math.max(1, part.header?.length || 0, ...(part.rows || []).map((r) => r.length || 0));
    this.header = Array.from({ length: cols }, (_, i) => String(part.header?.[i] ?? ''));
    this.aligns = Array.from({ length: cols }, (_, i) => part.aligns?.[i] || null);
    this.rows = (part.rows || []).length ? part.rows.map((r) => Array.from({ length: cols }, (_, i) => String(r?.[i] ?? ''))) : [Array.from({ length: cols }, () => '')];
    this.anchor = null;
    this.focus = { section: 'body', row: 0, col: 0 };
    this.dragging = false;
    this.pointerSelecting = false;
    this.cellEls = new Map();
    this.colEls = [];
    this.lastTableFormatEvent = null;
    this.tableMenuParentActions = null;
    this.tableMenuKeepOpen = false;
    this.childModals = new Set();
    this.undoStack = [];
    this.redoStack = [];
    this.maxHistory = 100;
    this.cellEditSession = null;
    this._historyKeyHandler = null;
  }

  onOpen() {
    this.modalEl.addClass('cl-table-modal');
    this.contentEl.empty();
    this.installTableHistoryKeys();
    this.render();
  }

  onClose() {
    this.dragging = false;
    if (this._historyKeyHandler) {
      window.removeEventListener('keydown', this._historyKeyHandler, true);
      this._historyKeyHandler = null;
    }
    for (const modal of Array.from(this.childModals || [])) {
      try { modal.close(); } catch (error) { /* already closed */ }
    }
    this.childModals = new Set();
    this.contentEl.empty();
  }

  colCount() { return this.header.length; }
  rowCount() { return this.rows.length; }

  /** Width of one column in ch, based on its longest header/body value. */
  columnWidth(col) {
    let longest = String(this.header[col] ?? '').length;
    for (const row of this.rows) longest = Math.max(longest, String(row?.[col] ?? '').length);
    return Math.max(9, Math.min(64, longest + 4));
  }

  /** Keep one column evenly wide without touching the other columns. */
  updateColumnWidth(col) {
    const el = this.colEls?.[col];
    if (!el) return;
    el.style.width = `${this.columnWidth(col)}ch`;
  }

  cellKey(section, row, col) { return `${section}:${row}:${col}`; }

  captureTableState() {
    return {
      header: this.header.map((value) => String(value ?? '')),
      aligns: this.aligns.map((value) => (['left', 'center', 'right'].includes(value) ? value : null)),
      rows: this.rows.map((row) => row.map((value) => String(value ?? ''))),
      focus: { ...this.focus },
      anchor: this.anchor ? { ...this.anchor } : null
    };
  }

  recordHistoryStep(snapshot) {
    this.undoStack.push(snapshot || this.captureTableState());
    if (this.undoStack.length > this.maxHistory) this.undoStack.shift();
    this.redoStack = [];
  }

  beginStructuralChange() {
    this.recordHistoryStep(this.captureTableState());
    this.cellEditSession = null;
  }

  beginCellEdit() {
    this.cellEditSession = { snapshot: this.captureTableState(), pushed: false };
  }

  markCellEdited() {
    if (!this.cellEditSession) this.beginCellEdit();
    if (this.cellEditSession.pushed) return;
    this.recordHistoryStep(this.cellEditSession.snapshot);
    this.cellEditSession.pushed = true;
  }

  restoreTableState(state) {
    if (!state) return;
    this.header = state.header.map((value) => String(value ?? ''));
    this.aligns = state.aligns.map((value) => (['left', 'center', 'right'].includes(value) ? value : null));
    this.rows = state.rows.map((row) => row.map((value) => String(value ?? '')));
    this.normalizeShape();
    this.focus = this.clampPos(state.focus || { section: 'body', row: 0, col: 0 });
    this.anchor = state.anchor ? this.clampPos(state.anchor) : null;
    this.cellEditSession = null;
    this.render();
    this.focusCell(this.focus);
  }

  undoTable() {
    if (!this.undoStack.length) return false;
    const current = this.captureTableState();
    const previous = this.undoStack.pop();
    this.redoStack.push(current);
    if (this.redoStack.length > this.maxHistory) this.redoStack.shift();
    this.cellEditSession = null;
    this.restoreTableState(previous);
    return true;
  }

  redoTable() {
    if (!this.redoStack.length) return false;
    const current = this.captureTableState();
    const next = this.redoStack.pop();
    this.undoStack.push(current);
    if (this.undoStack.length > this.maxHistory) this.undoStack.shift();
    this.cellEditSession = null;
    this.restoreTableState(next);
    return true;
  }

  installTableHistoryKeys() {
    const handler = (event) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      const isZ = event.code === 'KeyZ' || String(event.key || '').toLowerCase() === 'z';
      if (!isZ) return;
      if (!this.modalEl?.isConnected) return;
      const target = event.target;
      const active = document.activeElement;
      const inModal = this.modalEl.contains(target) || this.modalEl.contains(active);
      const neutralFocus = !active || active === document.body;
      if (!inModal && !neutralFocus) return;
      // Consume the shortcut even when the table history is empty so the
      // browser's native input undo cannot desync the table snapshot.
      event.preventDefault();
      event.stopPropagation();
      if (event.shiftKey) {
        if (this.redoStack.length) this.redoTable();
      } else if (this.undoStack.length) {
        this.undoTable();
      }
    };
    this._historyKeyHandler = handler;
    window.addEventListener('keydown', handler, true);
  }

  clampPos(pos) {
    const col = Math.max(0, Math.min(pos.col, this.colCount() - 1));
    if (pos.section === 'header') return { section: 'header', row: 0, col };
    const row = Math.max(0, Math.min(pos.row, this.rowCount() - 1));
    return { section: 'body', row, col };
  }

  hasSelection() {
    return !!this.anchor;
  }

  setFocus(pos, extend = false) {
    const next = this.clampPos(pos);
    this.focus = next;
    if (extend) {
      if (!this.anchor) this.anchor = { ...next };
    } else {
      this.anchor = null;
    }
    this.syncSelectionUI();
  }

  selectionRect() {
    if (!this.anchor) return null;
    const a = this.clampPos(this.anchor);
    const f = this.clampPos(this.focus);
    const aIdx = a.section === 'header' ? -1 : a.row;
    const fIdx = f.section === 'header' ? -1 : f.row;
    const r0 = Math.min(aIdx, fIdx);
    const r1 = Math.max(aIdx, fIdx);
    const c0 = Math.min(a.col, f.col);
    const c1 = Math.max(a.col, f.col);
    return { r0, r1, c0, c1, includesHeader: r0 <= -1 };
  }

  isSelected(section, row, col) {
    const sel = this.selectionRect();
    if (!sel) return false;
    const rowIdx = section === 'header' ? -1 : row;
    return rowIdx >= sel.r0 && rowIdx <= sel.r1 && col >= sel.c0 && col <= sel.c1;
  }

  selectedBodyRows() {
    const sel = this.selectionRect();
    if (sel) {
      if (sel.r1 < 0) return [];
      const start = Math.max(0, sel.r0);
      const rows = [];
      for (let r = start; r <= sel.r1; r++) rows.push(r);
      return rows;
    }
    return this.focus.section === 'body' ? [this.focus.row] : [];
  }

  selectedCols() {
    const sel = this.selectionRect();
    if (sel) {
      const cols = [];
      for (let c = sel.c0; c <= sel.c1; c++) cols.push(c);
      return cols;
    }
    return [this.focus.col];
  }

  addRow(at) {
    this.beginStructuralChange();
    const cols = this.colCount();
    const row = Array.from({ length: cols }, () => '');
    const idx = Math.max(0, Math.min(at, this.rows.length));
    this.rows.splice(idx, 0, row);
    this.anchor = { section: 'body', row: idx, col: Math.min(this.focus.col, cols - 1) };
    this.focus = { ...this.anchor };
    this.render();
    this.focusCell(this.focus);
  }

  normalizeShape() {
    const cols = Math.max(1, this.header.length, this.aligns.length, ...(this.rows.map((r) => r.length)));
    this.header = Array.from({ length: cols }, (_, i) => String(this.header[i] ?? ''));
    this.aligns = Array.from({ length: cols }, (_, i) => (['left', 'center', 'right'].includes(this.aligns[i]) ? this.aligns[i] : null));
    if (!this.rows.length) this.rows = [Array.from({ length: cols }, () => '')];
    this.rows = this.rows.map((r) => Array.from({ length: cols }, (_, i) => String(r?.[i] ?? '')));
    this.focus = this.clampPos(this.focus || { section: 'body', row: 0, col: 0 });
    this.anchor = this.anchor ? this.clampPos(this.anchor) : null;
  }

  deleteSelectedRows() {
    const sel = this.selectionRect();
    const rows = this.selectedBodyRows();
    if (!rows.length) {
      if (sel && sel.includesHeader) {
        // Header-only selection: promote the first body row to the header,
        // so the action still removes one visible row.
        if (this.rows.length) {
          this.beginStructuralChange();
          this.header = this.rows[0].map((v) => String(v ?? ''));
          this.rows = this.rows.slice(1);
          if (!this.rows.length) this.rows = [Array.from({ length: this.colCount() }, () => '')];
          this.anchor = null;
          this.focus = { section: 'body', row: 0, col: Math.min(this.focus.col, this.colCount() - 1) };
          this.normalizeShape();
          this.render(); this.focusCell(this.focus);
          return;
        }
        this.beginStructuralChange();
        this.header = this.header.map(() => '');
        this.anchor = null;
        this.render(); this.focusCell({ section: 'header', row: 0, col: this.focus.col });
      }
      return;
    }
    if (rows.length >= this.rowCount()) {
      new Notice(tr('В таблице должна остаться хотя бы одна строка.'));
      return;
    }
    const toDelete = new Set(rows);
    this.beginStructuralChange();
    this.rows = this.rows.filter((_, i) => !toDelete.has(i));
    const nextRow = Math.min(rows[0], this.rowCount() - 1);
    this.anchor = null;
    this.focus = { section: 'body', row: nextRow, col: Math.min(this.focus.col, this.colCount() - 1) };
    this.normalizeShape();
    this.render(); this.focusCell(this.focus);
  }

  addColumn(at) {
    const idx = Math.max(0, Math.min(at, this.colCount()));
    this.beginStructuralChange();
    this.header.splice(idx, 0, '');
    this.aligns.splice(idx, 0, null);
    this.rows.forEach((r) => r.splice(idx, 0, ''));
    this.anchor = null;
    this.focus = { section: this.focus.section, row: this.focus.section === 'body' ? Math.min(this.focus.row, this.rowCount() - 1) : 0, col: idx };
    this.render(); this.focusCell(this.focus);
  }

  deleteSelectedColumns() {
    const cols = this.selectedCols();
    if (!cols.length) return;
    if (cols.length >= this.colCount()) {
      new Notice(tr('В таблице должен остаться хотя бы один столбец.'));
      return;
    }
    const toDelete = new Set(cols);
    const keep = (_, i) => !toDelete.has(i);
    this.beginStructuralChange();
    this.header = this.header.filter(keep);
    this.aligns = this.aligns.filter(keep);
    this.rows = this.rows.map((r) => r.filter(keep));
    const nextCol = Math.min(cols[0], this.colCount() - 1);
    this.anchor = null;
    this.focus = { section: this.focus.section, row: this.focus.section === 'body' ? Math.min(this.focus.row, this.rowCount() - 1) : 0, col: nextCol };
    this.normalizeShape();
    this.render(); this.focusCell(this.focus);
  }

  deleteSelectedCells() {
    const sel = this.selectionRect();
    if (!sel) { this.clearSelectedCells(); return; }
    const fullWidth = sel.c0 === 0 && sel.c1 === this.colCount() - 1;
    const fullHeight = sel.includesHeader && sel.r1 >= this.rowCount() - 1;
    if (fullWidth) { this.deleteSelectedRows(); return; }
    if (fullHeight) { this.deleteSelectedColumns(); return; }
    this.clearSelectedCells();
  }

  clearSelectedCells() {
    this.beginStructuralChange();
    const sel = this.selectionRect();
    if (sel) {
      for (let c = sel.c0; c <= sel.c1; c++) {
        if (sel.includesHeader) this.header[c] = '';
        const rStart = Math.max(0, sel.r0);
        for (let r = rStart; r <= sel.r1; r++) this.rows[r][c] = '';
      }
    } else {
      const { section, row, col } = this.focus;
      if (section === 'header') this.header[col] = '';
      else this.rows[row][col] = '';
    }
    this.render(); this.focusCell(this.focus);
  }

  moveSelection(dr, dc) {
    const sel = this.selectionRect();
    const hasRange = !!this.anchor && !!sel && (sel.r0 !== sel.r1 || sel.c0 !== sel.c1 || sel.includesHeader);
    const getVal = (section, r, c) => section === 'header' ? this.header[c] : this.rows[r][c];
    const setVal = (section, r, c, v) => { if (section === 'header') this.header[c] = v; else this.rows[r][c] = v; };

    if (!hasRange) {
      const from = this.clampPos(this.focus);
      const fromIdx = from.section === 'header' ? -1 : from.row;
      const toIdx = fromIdx + dr;
      const toCol = from.col + dc;
      if (toCol < 0 || toCol >= this.colCount()) return;
      if (toIdx < -1 || toIdx >= this.rowCount()) return;
      const to = toIdx === -1 ? { section: 'header', row: 0, col: toCol } : { section: 'body', row: toIdx, col: toCol };
      if (to.section === from.section && to.row === from.row && to.col === from.col) return;
      const a = getVal(from.section, from.row, from.col);
      const b = getVal(to.section, to.row, to.col);
      this.beginStructuralChange();
      setVal(from.section, from.row, from.col, b);
      setVal(to.section, to.row, to.col, a);
      this.anchor = null; this.focus = to;
      this.render(); this.focusCell(to);
      return;
    }

    const r0 = sel.r0, r1 = sel.r1, c0 = sel.c0, c1 = sel.c1, includesHeader = sel.includesHeader;
    const nc0 = c0 + dc, nc1 = c1 + dc;
    const nr0 = r0 + dr, nr1 = r1 + dr;
    if (nc0 < 0 || nc1 >= this.colCount()) return;
    if (nr0 < -1 || nr1 >= this.rowCount()) return;

    this.beginStructuralChange();
    const coords = [];
    for (let c = c0; c <= c1; c++) {
      for (let r = r0; r <= r1; r++) {
        if (r === -1) coords.push({ section: 'header', r: 0, c });
        else if (r >= 0) coords.push({ section: 'body', r, c });
      }
    }
    const destCoords = coords.map((p) => ({ section: (p.section === 'header' ? -1 : p.r) + dr === -1 ? 'header' : 'body', r: (p.section === 'header' ? -1 : p.r) + dr === -1 ? 0 : (p.section === 'header' ? -1 : p.r) + dr, c: p.c + dc }));
    // Snapshot every touched cell first: with overlapping ranges this is a
    // real swap, so no source cell is silently cleared.
    const keyOf = (p) => `${p.section}:${p.r}:${p.c}`;
    const before = new Map();
    for (const p of [...coords, ...destCoords]) {
      const key = keyOf(p);
      if (!before.has(key)) before.set(key, getVal(p.section, p.r, p.c));
    }
    coords.forEach((p, i) => setVal(p.section, p.r, p.c, before.get(keyOf(destCoords[i]))));
    destCoords.forEach((p, i) => setVal(p.section, p.r, p.c, before.get(keyOf(coords[i]))));

    const mapPos = (p) => {
      if (!p) return null;
      const pIdx = p.section === 'header' ? -1 : p.row;
      const inSel = pIdx >= r0 && pIdx <= r1 && p.col >= c0 && p.col <= c1;
      if (!inSel) return p;
      const nIdx = pIdx + dr;
      return nIdx === -1 ? { section: 'header', row: 0, col: p.col + dc } : { section: 'body', row: nIdx, col: p.col + dc };
    };
    this.anchor = mapPos(this.anchor);
    this.focus = mapPos(this.focus) || this.focus;
    this.normalizeShape();
    this.render();
    this.focusCell(this.focus);
  }

  setAlignForSelection(align) {
    const cols = this.selectedCols();
    if (!cols.length) return;
    this.beginStructuralChange();
    for (const c of cols) this.aligns[c] = align;
    this.render(); this.focusCell(this.focus);
  }

  focusCell(pos) {
    const p = this.clampPos(pos);
    const el = this.cellEls.get(this.cellKey(p.section, p.row, p.col));
    el?.focus();
  }

  orderedCellKeys() {
    const keys = [];
    for (let col = 0; col < this.colCount(); col++) keys.push(this.cellKey('header', 0, col));
    for (let row = 0; row < this.rowCount(); row++) {
      for (let col = 0; col < this.colCount(); col++) keys.push(this.cellKey('body', row, col));
    }
    return keys;
  }

  onCellKeyDown(event, section, row, col) {
    if (event.key === 'Tab') {
      event.preventDefault();
      const keys = this.orderedCellKeys();
      const index = keys.indexOf(this.cellKey(section, row, col));
      const nextKey = keys[index + (event.shiftKey ? -1 : 1)];
      if (!nextKey) return;
      const [nextSection, nextRow, nextCol] = nextKey.split(':');
      const next = { section: nextSection, row: Number(nextRow), col: Number(nextCol) };
      this.setFocus(next);
      this.focusCell(next);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      this.addRow(section === 'body' ? row + 1 : 0);
      return;
    }
    const deltas = {
      ArrowUp: [-1, 0],
      ArrowDown: [1, 0],
      ArrowLeft: [0, -1],
      ArrowRight: [0, 1]
    };
    const delta = deltas[event.key];
    if (!delta) return;
    const input = event.target;
    // Horizontal arrows first move the caret inside the cell; only a move past
    // the text boundary jumps to the neighbouring cell.
    if (event.key === 'ArrowLeft' && (input?.selectionStart ?? 0) > 0) return;
    if (event.key === 'ArrowRight' && (input?.selectionEnd ?? 0) < (input?.value?.length ?? 0)) return;
    event.preventDefault();
    const current = this.clampPos({ section, row, col });
    let index = current.section === 'header' ? -1 : current.row;
    index += delta[0];
    const nextCol = current.col + delta[1];
    if (index < -1 || index >= this.rowCount() || nextCol < 0 || nextCol >= this.colCount()) return;
    const next = index === -1
      ? { section: 'header', row: 0, col: nextCol }
      : { section: 'body', row: index, col: nextCol };
    this.setFocus(next, event.shiftKey);
    this.focusCell(next);
  }

  render() {
    this.contentEl.empty();
    this.cellEls.clear();
    this.setTitle(tr('Редактирование таблицы'));

    const buttonMode = this.plugin?.settings?.tableEditorButtonMode
      || this.app?.plugins?.plugins?.['callout-composer']?.settings?.tableEditorButtonMode
      || 'icons';
    const useIconButtons = buttonMode === 'icons';
    const toolbar = this.contentEl.createDiv({
      cls: `cl-table-toolbar ${useIconButtons ? 'is-icons' : 'is-text'}`
    });
    const iconOr = createToolbarIconResolver();
    const makeGroup = () => toolbar.createDiv({ cls: 'cl-table-toolbar-group' });
    const mkToolBtn = (parent, opts) => createToolbarButton(parent, {
      ...opts,
      useIconButtons,
      iconOr
    });

    const getFocus = () => this.clampPos(this.focus);
    const rowInsertAt = () => { const f = getFocus(); return f.section === 'body' ? f.row : 0; };

    const rowsGroup = makeGroup();
    mkToolBtn(rowsGroup, {
      label: tr('Добавить строку выше'), short: tr('Строка выше'),
      hint: tr('Вставить новую строку перед текущей.'),
      icon: ['rows-3', 'rows-2', 'list'], badge: ['plus', 'circle-plus'], badgePos: 'top',
      fn: () => { const f = getFocus(); this.addRow(f.section === 'body' ? f.row : 0); }
    });
    mkToolBtn(rowsGroup, {
      label: tr('Добавить строку ниже'), short: tr('Строка ниже'),
      hint: tr('Вставить новую строку после текущей.'),
      icon: ['rows-3', 'rows-2', 'list'], badge: ['plus', 'circle-plus'], badgePos: 'bottom',
      fn: () => {
        const f = getFocus();
        this.addRow((f.section === 'body' ? f.row : 0) + (f.section === 'body' ? 1 : 0));
      }
    });
    mkToolBtn(rowsGroup, {
      label: tr('Удалить строки, содержащие выделение'), short: tr('Удалить строки'),
      hint: tr('Удалить строки, в которых есть выделенные ячейки.'),
      icon: ['rows-3', 'rows-2', 'list'], badge: ['trash-2', 'trash', 'x'], badgePos: 'right', danger: true,
      fn: () => this.deleteSelectedRows()
    });

    const columnsGroup = makeGroup();
    mkToolBtn(columnsGroup, {
      label: tr('Добавить столбец слева'), short: tr('Столбец слева'),
      hint: tr('Вставить новый столбец перед текущим.'),
      icon: ['columns-3', 'columns-2', 'table-2', 'table'], badge: ['plus', 'circle-plus'], badgePos: 'left',
      fn: () => this.addColumn(getFocus().col)
    });
    mkToolBtn(columnsGroup, {
      label: tr('Добавить столбец справа'), short: tr('Столбец справа'),
      hint: tr('Вставить новый столбец после текущего.'),
      icon: ['columns-3', 'columns-2', 'table-2', 'table'], badge: ['plus', 'circle-plus'], badgePos: 'right',
      fn: () => this.addColumn(getFocus().col + 1)
    });
    mkToolBtn(columnsGroup, {
      label: tr('Удалить столбцы, содержащие выделение'), short: tr('Удалить столбцы'),
      hint: tr('Удалить столбцы, в которых есть выделенные ячейки.'),
      icon: ['columns-3', 'columns-2', 'table-2', 'table'], badge: ['trash-2', 'trash', 'x'], badgePos: 'right', danger: true,
      fn: () => this.deleteSelectedColumns()
    });

    const cellsGroup = makeGroup();
    mkToolBtn(cellsGroup, {
      label: tr('Удалить ячейки (при полном выделении удаляет строки/столбцы)'), short: tr('Очистить'),
      hint: tr('Очистить содержимое выделенных ячеек.'),
      icon: ['eraser', 'paintbrush'], danger: true, fn: () => this.deleteSelectedCells()
    });

    const moveGroup = makeGroup();
    mkToolBtn(moveGroup, {
      label: tr('Переместить содержимое вверх'), short: tr('Сдвинуть вверх'),
      hint: tr('Переместить содержимое выделенных ячеек на строку выше.'),
      icon: ['move', 'move-vertical', 'arrow-up-down'], badge: ['chevron-up', 'arrow-up'], badgePos: 'top',
      fn: () => this.moveSelection(-1, 0)
    });
    mkToolBtn(moveGroup, {
      label: tr('Переместить содержимое вниз'), short: tr('Сдвинуть вниз'),
      hint: tr('Переместить содержимое выделенных ячеек на строку ниже.'),
      icon: ['move', 'move-vertical', 'arrow-up-down'], badge: ['chevron-down', 'arrow-down'], badgePos: 'bottom',
      fn: () => this.moveSelection(1, 0)
    });
    mkToolBtn(moveGroup, {
      label: tr('Переместить содержимое влево'), short: tr('Сдвинуть влево'),
      hint: tr('Переместить содержимое выделенных ячеек на столбец левее.'),
      icon: ['move', 'move-horizontal', 'arrow-right-left'], badge: ['chevron-left', 'arrow-left'], badgePos: 'left',
      fn: () => this.moveSelection(0, -1)
    });
    mkToolBtn(moveGroup, {
      label: tr('Переместить содержимое вправо'), short: tr('Сдвинуть вправо'),
      hint: tr('Переместить содержимое выделенных ячеек на столбец правее.'),
      icon: ['move', 'move-horizontal', 'arrow-right-left'], badge: ['chevron-right', 'arrow-right'], badgePos: 'right',
      fn: () => this.moveSelection(0, 1)
    });

    const alignGroup = makeGroup();
    mkToolBtn(alignGroup, {
      label: tr('Выровнять слева'), short: tr('По левому краю'),
      hint: tr('Выровнять выделенные столбцы по левому краю.'),
      icon: ['align-left', 'align-horizontal'], fn: () => this.setAlignForSelection('left')
    });
    mkToolBtn(alignGroup, {
      label: tr('Выровнять по центру'), short: tr('По центру'),
      hint: tr('Выровнять выделенные столбцы по центру.'),
      icon: ['align-center', 'align-horizontal'], fn: () => this.setAlignForSelection('center')
    });
    mkToolBtn(alignGroup, {
      label: tr('Выровнять справа'), short: tr('По правому краю'),
      hint: tr('Выровнять выделенные столбцы по правому краю.'),
      icon: ['align-right', 'align-horizontal'], fn: () => this.setAlignForSelection('right')
    });

    const wrap = this.contentEl.createDiv({ cls: 'cl-table-grid-wrap' });
    const table = wrap.createEl('table', { cls: 'cl-table-grid' });
    const colgroup = table.createEl('colgroup');
    this.colEls = [];
    for (let col = 0; col < this.colCount(); col++) {
      const colEl = colgroup.createEl('col');
      colEl.style.width = `${this.columnWidth(col)}ch`;
      this.colEls.push(colEl);
    }
    const thead = table.createEl('thead');
    const headRow = thead.createEl('tr');
    this.header.forEach((cell, col) => {
      const th = headRow.createEl('th');
      th.addClass('cl-table-cell');
      if (this.isSelected('header', 0, col)) th.addClass('is-selected');
      const align = this.aligns[col];
      if (align) th.style.textAlign = align;
      const inp = th.createEl('input', { cls: 'cl-table-cell-input', attr: { type: 'text', value: cell } });
      inp.style.textAlign = align || 'left';
      inp.title = String(cell ?? '');
      this.cellEls.set(this.cellKey('header', 0, col), inp);
      inp.addEventListener('focus', () => {
        if (!this.pointerSelecting && !this.dragging) this.focus = this.clampPos({ section: 'header', row: 0, col });
        this.beginCellEdit();
      });
      inp.addEventListener('input', () => {
        this.markCellEdited();
        this.header[col] = inp.value;
        this.updateColumnWidth(col);
        inp.title = inp.value;
      });
      inp.addEventListener('mousedown', (e) => this.onCellMouseDown(e, 'header', 0, col));
      inp.addEventListener('keydown', (e) => this.onCellKeyDown(e, 'header', 0, col));
      inp.addEventListener('mouseenter', () => this.onCellMouseEnter('header', 0, col));
      inp.addEventListener('contextmenu', (e) => this.showCellMenu(e, 'header', 0, col));
    });

    const tbody = table.createEl('tbody');
    this.rows.forEach((row, rowIndex) => {
      const tr = tbody.createEl('tr');
      row.forEach((cell, col) => {
        const td = tr.createEl('td');
        td.addClass('cl-table-cell');
        if (this.isSelected('body', rowIndex, col)) td.addClass('is-selected');
        const align = this.aligns[col];
        if (align) td.style.textAlign = align;
        const inp = td.createEl('input', { cls: 'cl-table-cell-input', attr: { type: 'text', value: cell } });
        inp.style.textAlign = align || 'left';
        inp.title = String(cell ?? '');
        this.cellEls.set(this.cellKey('body', rowIndex, col), inp);
        inp.addEventListener('focus', () => {
          if (!this.pointerSelecting && !this.dragging) this.focus = this.clampPos({ section: 'body', row: rowIndex, col });
          this.beginCellEdit();
        });
        inp.addEventListener('input', () => {
          this.markCellEdited();
          this.rows[rowIndex][col] = inp.value;
          this.updateColumnWidth(col);
          inp.title = inp.value;
        });
        inp.addEventListener('mousedown', (e) => this.onCellMouseDown(e, 'body', rowIndex, col));
        inp.addEventListener('keydown', (e) => this.onCellKeyDown(e, 'body', rowIndex, col));
        inp.addEventListener('mouseenter', () => this.onCellMouseEnter('body', rowIndex, col));
        inp.addEventListener('contextmenu', (e) => this.showCellMenu(e, 'body', rowIndex, col));
      });
    });

    wrap.addEventListener('mouseup', () => { this.dragging = false; });
    wrap.addEventListener('mouseleave', () => { this.dragging = false; });

    const footer = this.contentEl.createDiv({ cls: 'cl-modal-actions cl-modal-actions-centered' });
    const cancel = footer.createEl('button', { cls: 'cl-button cl-button-muted', text: tr('Отмена'), attr: { type: 'button' } });
    cancel.addEventListener('click', () => this.close());
    const save = footer.createEl('button', { cls: 'cl-button cl-button-primary', text: tr('Сохранить'), attr: { type: 'button' } });
    save.addEventListener('click', () => {
      this.onSave?.({ header: this.header.map((v) => String(v ?? '')), aligns: [...this.aligns], rows: this.rows.map((r) => r.map((v) => String(v ?? ''))) });
      this.close();
    });

    // Restore the working focus instead of leaving it on the first toolbar button.
    setTimeout(() => {
      const active = document.activeElement;
      if (active && active.closest?.('.cl-table-toolbar')) active.blur();
      this.focusCell(this.focus);
    }, 0);
  }

  onCellMouseDown(event, section, row, col) {
    if (event.button !== 0) return;
    if (event.shiftKey) {
      event.preventDefault();
      this.pointerSelecting = true;
      this.focus = this.clampPos({ section, row, col });
      this.syncSelectionUI();
      this.focusCell(this.focus);
      setTimeout(() => { this.pointerSelecting = false; }, 0);
      return;
    }
    this.dragging = true;
    this.pointerSelecting = true;
    this.anchor = { section, row, col };
    this.focus = { section, row, col };
    this.syncSelectionUI();
  }

  onCellMouseEnter(section, row, col) {
    if (!this.dragging) return;
    this.focus = { section, row, col };
    this.syncSelectionUI();
  }

  syncSelectionUI() {
    this.contentEl.querySelectorAll('.cl-table-cell.is-selected').forEach((el) => el.removeClass('is-selected'));
    for (const [key, input] of this.cellEls.entries()) {
      const [section, rowStr, colStr] = key.split(':');
      const row = Number(rowStr);
      const col = Number(colStr);
      if (this.isSelected(section, row, col)) input.closest('.cl-table-cell')?.addClass('is-selected');
    }
  }

  showCellMenu(event, section, row, col) {
    event.preventDefault();
    event.stopPropagation();
    if (!this.isSelected(section, row, col)) {
      this.anchor = null;
      this.focus = this.clampPos({ section, row, col });
      this.syncSelectionUI();
    }
    const input = this.cellEls.get(this.cellKey(section, row, col));
    input?.focus();

    const actions = this.getTableMenuActions();
    const layout = this.plugin.settings.tableFormatMenuLayout === 'grid' ? 'grid' : 'list';
    if (layout === 'grid') this.showTableFormatGrid(event, actions);
    else this.showTableFormatList(event, actions);
  }

  closeTableFormatMenu() {
    this.tableMenuKeepOpen = false;
    this.tableMenuEl?.remove();
    this.tableMenuEl = null;
    if (this.tableMenuHandlers) {
      const h = this.tableMenuHandlers;
      document.removeEventListener('pointerdown', h.pointerdown, true);
      document.removeEventListener('keydown', h.keydown, true);
      document.removeEventListener('wheel', h.scroll, true);
      document.removeEventListener('scroll', h.scroll, true);
      window.removeEventListener('resize', h.scroll);
      this.tableMenuHandlers = null;
    }
  }

  hasSingleCellSelection() {
    const sel = this.selectionRect();
    if (!this.anchor || !sel) return true;
    return sel.r0 === sel.r1 && sel.c0 === sel.c1;
  }

  getTableMenuActions() {
    const single = this.hasSingleCellSelection();
    const seen = new Set();
    return tableFormatConfigFromSettings(this.plugin.settings)
      .filter((a) => a.enabled)
      .filter((a) => (seen.has(a.id) ? false : (seen.add(a.id), true)))
      .map((a) => (single || !TABLE_SINGLE_CELL_ACTION_IDS.has(a.id) ? a : { ...a, disabled: true }));
  }

  showTableFormatList(event, actions) {
    this.closeTableFormatMenu();
    this.lastTableFormatEvent = event;
    const menu = new Menu();
    for (const action of actions) {
      menu.addItem((item) => {
        item.setTitle(action.name).setIcon(action.icon);
        if (action.disabled) {
          if (typeof item.setDisabled === 'function') item.setDisabled(true);
          return;
        }
        item.onClick(() => this.applyCellFormat(action));
      });
    }
    menu.showAtMouseEvent(event);
  }

  showTableFormatGrid(event, actions) {
    this.closeTableFormatMenu();
    this.lastTableFormatEvent = event;
    const panel = document.body.createDiv({ cls: 'cl-format-icon-grid-menu' });
    this.tableMenuEl = panel;
    this.tableMenuParentActions = actions;
    this.renderTableFormatGridButtons(panel, actions);
    this.positionTableFormatMenu(panel, event);
    this.installTableFormatHandlers(panel);
  }

  renderTableFormatGridButtons(panel, actions, withBack = false, title = '') {
    panel.empty();
    panel.toggleClass('is-group', withBack);
    if (withBack) {
      const head = panel.createDiv({ cls: 'cl-format-icon-grid-head' });
      head.createSpan({ cls: 'cl-format-icon-grid-title', text: title });
      head.createEl('button', { cls: 'cl-format-icon-grid-back', text: tr('← Назад'), attr: { type: 'button' } })
        .addEventListener('click', (event) => {
          event.preventDefault();
          event.stopPropagation();
          this.renderTableFormatGridButtons(panel, this.tableMenuParentActions || this.getTableMenuActions());
        });
    }
    for (const action of actions) {
      const disabled = action.disabled === true;
      const btn = panel.createEl('button', {
        cls: `cl-format-icon-grid-item${disabled ? ' is-disabled' : ''}`,
        attr: {
          type: 'button',
          'aria-label': action.name,
          'aria-disabled': disabled ? 'true' : 'false'
        }
      });
      setTooltip(btn, disabled ? `${action.name} — ${tr('Только для одной ячейки')}` : action.name, { placement: 'top' });
      const glyph = btn.createSpan({ cls: 'cl-format-icon-grid-icon' });
      if (action.swatch) {
        glyph.addClass('cl-format-color-dot');
        glyph.style.setProperty('--cl-color-dot', action.swatch);
      } else {
        setIcon(glyph, action.icon);
      }
      btn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (disabled) return;
        if (typeof action.onSelect === 'function') {
          action.onSelect();
          this.closeTableFormatMenu();
          return;
        }
        this.applyCellFormat(action);
        if (!this.tableMenuKeepOpen) this.closeTableFormatMenu();
        this.tableMenuKeepOpen = false;
      });
    }
  }

  positionTableFormatMenu(panel, event) {
    const gap = 6;
    const rect = panel.getBoundingClientRect();
    let left = event.clientX + gap;
    let top = event.clientY + gap;
    if (left + rect.width > window.innerWidth - gap) left = event.clientX - rect.width - gap;
    if (top + rect.height > window.innerHeight - gap) top = event.clientY - rect.height - gap;
    panel.style.left = `${Math.max(gap, left)}px`;
    panel.style.top = `${Math.max(gap, top)}px`;
  }

  installTableFormatHandlers(panel) {
    const handlers = {
      pointerdown: (event) => { if (!panel.contains(event.target)) this.closeTableFormatMenu(); },
      keydown: (event) => { if (event.key === 'Escape') this.closeTableFormatMenu(); },
      scroll: () => this.closeTableFormatMenu(),
    };
    this.tableMenuHandlers = handlers;
    setTimeout(() => {
      document.addEventListener('pointerdown', handlers.pointerdown, true);
      document.addEventListener('keydown', handlers.keydown, true);
      document.addEventListener('wheel', handlers.scroll, true);
      document.addEventListener('scroll', handlers.scroll, true);
      window.addEventListener('resize', handlers.scroll);
    }, 0);
  }

  showTableHighlightColorGroup(targets) {
    const actions = HIGHLIGHT_COLORS.map((option) => ({
      id: `highlightColor-${option.id}`,
      name: option.label,
      icon: 'circle',
      swatch: option.swatch,
      onSelect: () => {
        for (const target of targets) {
          this.applyHighlightColorToCell(target.input, target.from, target.to, option.emoji);
        }
      }
    }));
    if (!this.tableMenuEl) {
      const point = this.lastTableFormatEvent && Number.isFinite(this.lastTableFormatEvent.clientX)
        ? this.lastTableFormatEvent
        : { clientX: Math.round(window.innerWidth / 2), clientY: Math.round(window.innerHeight / 2) };
      this.showTableFormatGrid(point, this.getTableMenuActions());
    }
    this.renderTableFormatGridButtons(this.tableMenuEl, actions, true, tr('Цвет подсветки'));
    this.tableMenuKeepOpen = true;
  }

  applyHighlightColorToCell(input, from, to, emoji) {
    if (!input.isConnected) return;
    const result = buildHighlightReplacement(input.value.slice(from, to), emoji);
    input.focus();
    input.setRangeText(result.value, from, to, 'select');
    input.setSelectionRange(
      from + result.bodyStart,
      from + result.bodyStart + result.body.length
    );
    input.dispatchEvent(new Event('input', { bubbles: true }));
    this.focusCell(this.focus);
  }

  getSelectionInputs() {
    const sel = this.selectionRect();
    const inputs = [];
    if (!sel) {
      const input = this.cellEls.get(this.cellKey(this.focus.section, this.focus.row, this.focus.col));
      if (input) inputs.push(input);
      return inputs;
    }
    for (let c = sel.c0; c <= sel.c1; c++) {
      if (sel.includesHeader) {
        const inp = this.cellEls.get(this.cellKey('header', 0, c));
        if (inp) inputs.push(inp);
      }
      const rStart = Math.max(0, sel.r0);
      for (let r = rStart; r <= sel.r1; r++) {
        const inp = this.cellEls.get(this.cellKey('body', r, c));
        if (inp) inputs.push(inp);
      }
    }
    return inputs;
  }

  applySingleCellInsertAction(action, input, from, to) {
    const selected = input.value.slice(from, to);
    const insert = (text, selection) => {
      if (!input.isConnected) return;
      input.focus();
      input.setRangeText(text, from, to, 'end');
      const start = selection?.[0] ?? from + text.length;
      const end = selection?.[1] ?? start;
      input.setSelectionRange(start, end);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      this.focusCell(this.focus);
    };

    if (action.kind === 'link' || action.kind === 'linkAlias') {
      trackChildModal(this, new CalloutComposerLinkSuggestModal(this.app, (file) => {
        const name = String(file.basename || '');
        const withAlias = (alias) => {
          const cleanAlias = String(alias || '').trim() || name;
          const text = `[[${name}|${cleanAlias}]]`;
          insert(text, [from + name.length + 3, from + name.length + 3 + cleanAlias.length]);
        };
        if (action.kind === 'linkAlias') {
          trackChildModal(this, new CalloutComposerAliasModal(this.app, withAlias, () => {}, selected || name)).open();
        } else {
          insert(`[[${name}]]`);
        }
      }, () => {})).open();
      return;
    }
    if (action.kind === 'webLink') {
      trackChildModal(this, new CalloutComposerWebLinkModal(this.app, selected, (url, label) => {
        const clean = String(url || '').trim();
        if (!clean) return;
        const textValue = label ? `[${label}](${clean})` : clean;
        const labelLength = label ? String(label).length + 1 : 0;
        insert(textValue, [from + labelLength, from + labelLength + (label ? String(label).length : clean.length)]);
      })).open();
      return;
    }
    if (action.kind === 'image') {
      trackChildModal(this, new CalloutComposerImageSuggestModal(this.app, (file) => {
        insert(`![${selected || ''}](${file.path})`);
      })).open();
    }
  }

  applyCellFormat(action) {
    const inputs = this.getSelectionInputs();
    if (!inputs.length) return;
    if (TABLE_SINGLE_CELL_ACTION_IDS.has(action.id) && !this.hasSingleCellSelection()) return;

    if (action.id === 'date' || action.id === 'time') {
      const input = inputs[0];
      if (!input?.isConnected) return;
      const from = Math.min(input.selectionStart ?? 0, input.value.length);
      const to = Math.min(input.selectionEnd ?? from, input.value.length);
      trackChildModal(this, new CalloutComposerDateTimeModal(this.app, action.id, this.plugin.settings, (value) => {
        if (!input.isConnected) return;
        input.focus();
        input.setRangeText(value, from, to, 'end');
        input.setSelectionRange(from + value.length, from + value.length);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        this.focusCell(this.focus);
      })).open();
      return;
    }

    if (action.id === 'highlightColor' || action.kind === 'highlightColor') {
      // Highlight is a block-level style like bold/italic: when a cell has no
      // text selection, the whole cell content is highlighted. Multiple
      // selected cells are all updated with the chosen colour.
      const targets = inputs
        .filter((input) => input?.isConnected)
        .map((input) => {
          const start = Math.min(input.selectionStart ?? 0, input.value.length);
          const end = Math.min(input.selectionEnd ?? start, input.value.length);
          if (end > start) return { input, from: start, to: end };
          return { input, from: 0, to: input.value.length };
        });
      if (!targets.length) return;
      this.showTableHighlightColorGroup(targets);
      return;
    }

    for (const input of inputs) {
      const from = input.selectionStart ?? 0;
      const to = input.selectionEnd ?? 0;
      const hasSelection = to > from;
      const selected = hasSelection ? input.value.slice(from, to) : input.value;

      if (action.id === 'clear-cells') {
        input.value = '';
        input.setSelectionRange(0, 0);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        continue;
      }

      if (action.id === 'clearFormatting' || action.kind === 'clearFormatting') {
        const cleaned = this.clearFormattingValue(selected);
        if (hasSelection) input.setRangeText(cleaned, from, to, 'select');
        else { input.value = cleaned; input.setSelectionRange(cleaned.length, cleaned.length); }
        input.dispatchEvent(new Event('input', { bubbles: true }));
        continue;
      }

      if (['link', 'linkAlias', 'webLink', 'image'].includes(action.id)) {
        this.applySingleCellInsertAction(action, input, from, to);
        return;
      }

      if (action.kind !== 'wrap') continue;
      const body = hasSelection ? selected : (selected || action.placeholder || '');
      const replacement = `${action.before}${body}${action.after}`;
      if (hasSelection) {
        input.setRangeText(replacement, from, to, 'select');
      } else {
        input.value = replacement;
        const pos = replacement.length;
        input.setSelectionRange(pos, pos);
      }
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    this.focusCell(this.focus);
  }
}

class CalloutComposerPreviewModal extends Modal {
  constructor(app, getMarkdown, sourcePath, onClose) {
    super(app);
    this.getMarkdown = getMarkdown;
    this.sourcePath = sourcePath;
    this.onCloseCallback = onClose;
    this.previewComponent = null;
  }

  onOpen() {
    this.modalEl.addClass('callout-composer-preview-modal');
    this.titleEl.setText(tr('Предпросмотр Callout'));
    this.previewEl = this.contentEl.createDiv({ cls: 'cl-preview-content markdown-reading-view markdown-rendered' });
    applyIndentGuideClass(this.app, this.previewEl);
    preparePreviewCheckboxes(this.previewEl, { disable: true });
    this.renderPreview();
  }

  renderPreview() {
    this.previewEl.empty();
    if (this.previewComponent) {
      try { this.previewComponent.unload(); } catch (error) { /* already unloaded */ }
    }
    this.previewComponent = new Component();
    this.previewComponent.load();
    const markdown = this.getMarkdown();
    if (!markdown.trim()) {
      this.previewEl.createDiv({ cls: 'cl-empty-body', text: tr('Пусто') });
      return;
    }
    MarkdownRenderer.render(this.app, markdown, this.previewEl, this.sourcePath, this.previewComponent).then(() => {
      preparePreviewCheckboxes(this.previewEl, { disable: true });
    }).catch(() => {
      this.previewEl.createEl('pre', { text: markdown });
    });
  }

  onClose() {
    if (this.previewComponent) {
      try { this.previewComponent.unload(); } catch (error) { /* already unloaded */ }
    }
    this.previewComponent = null;
    this.contentEl.empty();
    this.onCloseCallback?.();
  }
}

class CalloutComposerSettingTab extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.childModals = new Set();
  }

  hide() {
    for (const modal of Array.from(this.childModals || [])) {
      try { modal.close(); } catch (error) { /* already closed */ }
    }
    this.childModals = new Set();
    super.hide();
  }

  isSettingsSectionOpen(id) {
    const sections = this.plugin.settings?.uiState?.settingsSections;
    return sections?.[id] === true;
  }

  async setSettingsSectionOpen(id, open) {
    if (!this.plugin.settings.uiState || typeof this.plugin.settings.uiState !== 'object') this.plugin.settings.uiState = {};
    if (!this.plugin.settings.uiState.settingsSections || typeof this.plugin.settings.uiState.settingsSections !== 'object') {
      this.plugin.settings.uiState.settingsSections = {};
    }
    this.plugin.settings.uiState.settingsSections[id] = open === true;
    await this.plugin.saveSettings();
  }

  createSettingsSection(containerEl, name, desc) {
    const section = containerEl.createDiv({ cls: 'cl-settings-section' });
    const header = section.createDiv({ cls: 'cl-settings-section-header' });
    header.createEl('h3', { cls: 'cl-settings-section-title', text: name });
    if (desc) header.createDiv({ cls: 'cl-settings-section-desc', text: desc });
    const body = section.createDiv({ cls: 'cl-settings-section-body' });
    return { section, header, body };
  }

  createSettingsDetails(body, id, label, count) {
    const details = body.createEl('details', { cls: 'cl-settings-details' });
    details.open = this.isSettingsSectionOpen(id);
    const summary = details.createEl('summary', { cls: 'cl-settings-details-summary' });
    const text = summary.createSpan({ cls: 'cl-settings-details-label', text: label });
    const countEl = summary.createSpan({ cls: 'cl-settings-details-count', text: String(count) });
    summary.createSpan({ cls: 'cl-settings-details-chevron', text: '▾' });
    details.addEventListener('toggle', () => { void this.setSettingsSectionOpen(id, details.open); });
    const content = details.createDiv({ cls: 'cl-settings-details-body' });
    return { details, summary, text, countEl, content };
  }

  getSettingsScrollContainer() {
    let el = this.containerEl?.parentElement || null;
    while (el) {
      const overflowY = window.getComputedStyle(el).overflowY;
      if (overflowY === 'auto' || overflowY === 'scroll') return el;
      el = el.parentElement;
    }
    return null;
  }

  redisplaySettings() {
    const scroller = this.getSettingsScrollContainer();
    const scrollTop = scroller?.scrollTop || 0;
    const restore = () => { if (scroller?.isConnected) scroller.scrollTop = scrollTop; };

    // A focus move to an element rebuilt by display() can make the browser
    // scroll it into view. Reapply the saved scroll immediately if that happens.
    const onFocusIn = (event) => {
      if (this.containerEl?.contains?.(event.target)) restore();
    };
    document.addEventListener('focusin', onFocusIn, true);
    try {
      this.display();
      restore();
      // display() resolves type pickers asynchronously; their layout may settle
      // a frame or two later. Reapply the scroll position after each settle.
      requestAnimationFrame(() => {
        restore();
        requestAnimationFrame(() => {
          document.removeEventListener('focusin', onFocusIn, true);
          restore();
        });
      });
    } catch (error) {
      document.removeEventListener('focusin', onFocusIn, true);
      restore();
      throw error;
    }
  }

  withStableScroll(container, renderFn) {
    const scroller = this.getSettingsScrollContainer();
    const scrollTop = scroller?.scrollTop || 0;
    const restore = () => { if (scroller?.isConnected) scroller.scrollTop = scrollTop; };
    const onFocusIn = (event) => {
      if (container?.contains?.(event.target)) restore();
    };
    document.addEventListener('focusin', onFocusIn, true);
    try {
      renderFn();
      restore();
      requestAnimationFrame(() => {
        restore();
        requestAnimationFrame(() => {
          document.removeEventListener('focusin', onFocusIn, true);
          restore();
        });
      });
    } catch (error) {
      document.removeEventListener('focusin', onFocusIn, true);
      restore();
      throw error;
    }
  }

  createGroupResetButton(parent, { icon, scopeIcon = null, tooltip, onClick, before = null }) {
    const button = parent.createEl('button', {
      cls: 'cl-settings-details-reset cl-icon-button cl-small-icon-button',
      attr: { type: 'button', 'aria-label': tooltip }
    });
    setIcon(button.createSpan({ cls: 'cl-settings-details-reset-glyph' }), icon);
    if (scopeIcon) {
      setIcon(button.createSpan({ cls: 'cl-settings-details-reset-scope' }), scopeIcon);
    }
    setTooltip(button, tooltip, { placement: 'top' });
    if (before) parent.insertBefore(button, before);
    button.addEventListener('mousedown', () => {
      try { button.focus({ preventScroll: true }); }
      catch (error) { /* native focus is acceptable if preventScroll is unsupported */ }
    });
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') event.stopPropagation();
    });
    button.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (document.activeElement === button) button.blur();
      void onClick();
    });
    return button;
  }

  getDefaultGroupConfig(key) {
    if (key === 'formatActions') return defaultFormatActions();
    if (key === 'tableFormatActions') return defaultTableFormatActions();
    if (key === 'contentTypes') return DEFAULT_SETTINGS.contentTypes.map((item) => ({ ...item }));
    return [];
  }

  async applyGroupReset(key, { resetOrder = false, resetEnabled = false }, rerender, afterSave) {
    if (!resetOrder && !resetEnabled) return false;
    const settings = this.plugin.settings;
    const current = (Array.isArray(settings[key]) ? settings[key] : [])
      .map((item) => ({ id: String(item?.id || ''), enabled: item?.enabled !== false }))
      .filter((item) => item.id);
    const defaults = this.getDefaultGroupConfig(key);
    const defaultById = new Map(defaults.map((item) => [item.id, item.enabled]));
    const currentById = new Map(current.map((item) => [item.id, item.enabled]));

    let next;
    if (resetOrder && resetEnabled) {
      next = defaults.map((item) => ({ ...item }));
    } else if (resetOrder) {
      next = defaults.map((item) => ({
        id: item.id,
        enabled: currentById.has(item.id) ? currentById.get(item.id) : item.enabled
      }));
    } else {
      next = current.map((item) => ({
        id: item.id,
        enabled: defaultById.has(item.id) ? defaultById.get(item.id) : item.enabled
      }));
    }

    if (resetOrder) {
      // Custom entries are a separate setting, so preserve them without
      // changing their enabled state or relative order.
      for (const item of current) {
        if (!defaultById.has(item.id)) next.push({ ...item });
      }
    }

    settings[key] = next.map((item) => ({ id: item.id, enabled: item.enabled !== false }));
    if (afterSave) afterSave(settings[key]);
    await this.plugin.saveSettings();
    this.withStableScroll(this.containerEl, () => rerender());
    return true;
  }

  addSettingReset(setting, keys, afterReset) {
    setting.addExtraButton((button) => button
      .setIcon('rotate-ccw')
      .setTooltip(tr('Сбросить параметр'))
      .onClick(async () => {
        for (const key of keys) this.plugin.settings[key] = DEFAULT_SETTINGS[key];
        if (afterReset) await afterReset();
        await this.plugin.saveSettings();
        const active = document.activeElement;
        if (active && active !== document.body && typeof active.blur === 'function') active.blur();
        this.redisplaySettings();
        new Notice(tr('Параметр восстановлен.'));
      }));
    const resetButtonEl = setting.settingEl.querySelector('.clickable-icon:last-child');
    if (resetButtonEl) {
      resetButtonEl.addEventListener('mousedown', () => {
        try { resetButtonEl.focus({ preventScroll: true }); }
        catch (error) { /* native focus is acceptable if preventScroll is unsupported */ }
      });
    }
    return setting;
  }

  sizeInlineSetting(setting) {
    const name = String(setting.nameEl?.textContent || '').trim();
    const grow = Math.min(1.8, 1 + Math.max(0, name.length - 4) * 0.08);
    setting.settingEl.style.flexGrow = String(grow);
    return setting;
  }

  addSettingInfo(setting, text) {
    const badge = setting.nameEl.createSpan({
      cls: 'cl-setting-info-icon',
      attr: { 'aria-label': tr('Подсказка') }
    });
    setIcon(badge, 'info');
    setTooltip(badge, text, { placement: 'top' });
    return setting;
  }

  createTypeSelect(parent, onChange, initialValue = null, emptyLabel = tr('Выберите тип Callout…')) {
    const root = parent.createDiv({ cls: 'cl-setting-type-select' });
    const current = root.createEl('button', {
      cls: 'cl-setting-type-current',
      attr: { type: 'button', 'aria-haspopup': 'listbox', 'aria-expanded': 'false' }
    });
    const iconEl = current.createSpan({ cls: 'cl-setting-type-current-icon' });
    const labelEl = current.createSpan({ cls: 'cl-setting-type-current-label', text: tr('Загрузка…') });
    const chevron = current.createSpan({ cls: 'cl-setting-type-current-chevron' });
    setIcon(chevron, 'chevron-down');

    const menu = root.createDiv({ cls: 'cl-setting-type-menu' });
    menu.style.display = 'none';
    const list = menu.createDiv({ cls: 'cl-setting-type-list', attr: { role: 'listbox' } });
    const search = menu.createEl('input', {
      cls: 'cl-input cl-setting-type-search',
      attr: { type: 'search', placeholder: tr('Найти тип Callout…'), 'aria-label': tr('Поиск типа Callout') }
    });

    let options = [];
    let value = initialValue === null ? (this.plugin.settings.defaultType || DEFAULT_TYPE) : initialValue;
    let filter = '';
    let ready = false;
    let open = false;

    // Focusing a search field can scroll the whole settings pane. Keep the
    // pane still while still allowing keyboard filtering of the type list.
    const focusWithoutScroll = (element) => {
      try { element.focus({ preventScroll: true }); }
      catch (error) { element.focus(); }
    };

    // When the setting sits near the bottom of the pane, open the menu above
    // the button instead of letting focus drag the pane down to reveal it.
    const positionMenu = () => {
      menu.style.top = '';
      menu.style.bottom = '';
      const rect = current.getBoundingClientRect();
      const height = menu.offsetHeight || 240;
      let scrollParent = root.parentElement;
      while (scrollParent && scrollParent !== document.body) {
        const overflow = window.getComputedStyle(scrollParent).overflowY;
        if (overflow === 'auto' || overflow === 'scroll') break;
        scrollParent = scrollParent.parentElement;
      }
      const bounds = scrollParent && scrollParent !== document.body
        ? scrollParent.getBoundingClientRect()
        : { top: 0, bottom: window.innerHeight };
      const spaceBelow = bounds.bottom - 12 - rect.bottom;
      const spaceAbove = rect.top - bounds.top - 12;
      if (spaceBelow < height + 4 && spaceAbove > spaceBelow) {
        menu.style.top = 'auto';
        menu.style.bottom = 'calc(100% + 4px)';
      }
    };

    const updateCurrent = () => {
      if (value) setTypeIcon(iconEl, value);
      else iconEl.empty();
      labelEl.setText(value || emptyLabel);
    };

    const close = () => {
      if (!open) return;
      open = false;
      menu.style.display = 'none';
      current.setAttribute('aria-expanded', 'false');
      setIcon(chevron, 'chevron-down');
      document.removeEventListener('mousedown', onDocumentMouseDown, true);
      document.removeEventListener('keydown', onDocumentKeyDown, true);
    };
    const onDocumentMouseDown = (event) => {
      if (!root.contains(event.target)) close();
    };
    const onDocumentKeyDown = (event) => {
      if (event.key === 'Escape') {
        close();
        focusWithoutScroll(current);
        return;
      }
      if (document.activeElement === search || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === 'Backspace') {
        event.preventDefault();
        search.value = search.value.slice(0, -1);
      } else if (event.key.length === 1) {
        event.preventDefault();
        search.value += event.key;
      } else return;
      filter = search.value;
      renderOptions();
      focusWithoutScroll(search);
    };

    const renderOptions = () => {
      list.empty();
      const term = filter.trim().toLowerCase();
      const items = options.filter((item) => !term
        || item.type.toLowerCase().includes(term)
        || String(item.label || '').toLowerCase().includes(term));
      for (const item of items) {
        const button = list.createEl('button', {
          cls: `cl-setting-type-option ${item.type === value ? 'is-selected' : ''}`,
          attr: { type: 'button', role: 'option', 'aria-selected': String(item.type === value) }
        });
        const glyph = button.createSpan({ cls: 'cl-setting-type-option-icon' });
        setTypeIcon(glyph, item.type);
        button.createSpan({ cls: 'cl-setting-type-option-name', text: item.type });
        button.addEventListener('click', async () => {
          value = item.type;
          updateCurrent();
          await onChange(value);
          close();
          focusWithoutScroll(current);
        });
      }
      if (!items.length) list.createDiv({ cls: 'cl-setting-type-empty', text: tr('Совпадений нет.') });
    };

    search.addEventListener('input', () => {
      filter = search.value;
      renderOptions();
    });

    current.addEventListener('click', () => {
      if (!ready) return;
      if (open) {
        close();
        return;
      }
      open = true;
      menu.style.display = 'block';
      current.setAttribute('aria-expanded', 'true');
      setIcon(chevron, 'chevron-up');
      renderOptions();
      positionMenu();
      document.addEventListener('mousedown', onDocumentMouseDown, true);
      document.addEventListener('keydown', onDocumentKeyDown, true);
      window.setTimeout(() => focusWithoutScroll(search), 0);
    });

    return {
      setLoading() {
        current.disabled = true;
      },
      setOptions(next) {
        options = next.slice();
        ready = true;
        current.disabled = false;
        updateCurrent();
      }
    };
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.addClass('cl-settings-root');

    const basics = this.createSettingsSection(containerEl, tr('Основное'), tr('Параметры новых Callout и фильтр типов.'));

    const placeholderSetting = new Setting(basics.body)
      .setName(tr('Заглушка заголовка'))
      .setDesc(tr('Показывается, когда у Callout нет заголовка.'))
      .addText((text) => text
        .setPlaceholder(tr('Заголовок'))
        .setValue(displayTitlePlaceholder(this.plugin.settings.titlePlaceholder))
        .onChange(async (value) => {
          this.plugin.settings.titlePlaceholder = value || tr('Заголовок');
          await this.plugin.saveSettings();
        }));
    this.addSettingReset(placeholderSetting, ['titlePlaceholder']);

    const typeSetting = new Setting(basics.body)
      .setName(tr('Тип Callout по умолчанию'));
    const typeSelect = this.createTypeSelect(typeSetting.controlEl, async (value) => {
      this.plugin.settings.defaultType = value || DEFAULT_TYPE;
      await this.plugin.saveSettings();
    });
    typeSelect.setLoading();
    this.plugin.collectCalloutTypes().then((types) => {
      if (!containerEl.isConnected) return;
      typeSelect.setOptions(types);
    }).catch((error) => {
      console.warn('Callout Composer: failed to populate callout type settings.', error);
      const fallback = this.plugin.settings.defaultType || DEFAULT_TYPE;
      typeSelect.setOptions([{ type: fallback, label: fallback }]);
    });
    this.addSettingReset(typeSetting, ['defaultType']);

    const favoriteSetting = new Setting(basics.body)
      .setName(tr('Избранные типы Callout'))
      .setDesc(tr('Быстрый доступ к типам в окне редактирования.'));
    favoriteSetting.settingEl.addClass('cl-setting-favorite-types');
    const favoriteControl = favoriteSetting.controlEl.createDiv({ cls: 'cl-favorite-types-control' });
    const favoriteInput = favoriteControl.createEl('textarea', {
      cls: 'cl-input cl-favorite-types-input',
      attr: { rows: '2', placeholder: 'tip, warning', 'aria-label': tr('Избранные типы Callout') }
    });
    const refreshFavoriteInput = () => {
      favoriteInput.value = (this.plugin.settings.favoriteTypes || []).join(', ');
    };
    refreshFavoriteInput();
    favoriteInput.addEventListener('change', async () => {
      this.plugin.settings.favoriteTypes = parseCalloutTypeList(favoriteInput.value);
      await this.plugin.queueSaveSettings();
      refreshFavoriteInput();
      this.plugin.notifyFavoritesChanged();
    });
    const favoriteSelect = this.createTypeSelect(
      favoriteControl,
      async (type) => { await this.plugin.toggleFavoriteType(type); },
      '',
      tr('Добавить тип…')
    );
    favoriteSelect.setLoading();
    this.plugin.collectCalloutTypes().then((types) => {
      if (!favoriteControl.isConnected) return;
      favoriteSelect.setOptions(types);
    }).catch(() => {
      favoriteSelect.setOptions([]);
    });
    this.refreshFavoritesControl = refreshFavoriteInput;
    this.addSettingReset(favoriteSetting, ['favoriteTypes'], () => {
      this.plugin.notifyFavoritesChanged();
    });

    const excludedSetting = new Setting(basics.body)
      .setName(tr('Исключённые типы Callout'))
      .setDesc(tr('Скрытые типы в списке выбора.'));
    excludedSetting.settingEl.addClass('cl-setting-excluded-types');
    const excludedControl = excludedSetting.controlEl.createDiv({ cls: 'cl-excluded-types-control' });
    const excludedInput = excludedControl.createEl('textarea', {
      cls: 'cl-input cl-excluded-types-input',
      attr: { rows: '2', placeholder: 'tip, warning', 'aria-label': tr('Исключённые типы Callout') }
    });
    const refreshExcludedInput = () => {
      excludedInput.value = (this.plugin.settings.excludedTypes || []).join(', ');
    };
    refreshExcludedInput();
    excludedInput.addEventListener('change', async () => {
      this.plugin.settings.excludedTypes = parseCalloutTypeList(excludedInput.value);
      await this.plugin.saveSettings();
      refreshExcludedInput();
    });
    const excludedSelect = this.createTypeSelect(
      excludedControl,
      async (type) => {
        this.plugin.settings.excludedTypes = parseCalloutTypeList([...(this.plugin.settings.excludedTypes || []), type]);
        await this.plugin.saveSettings();
        refreshExcludedInput();
      },
      '',
      tr('Добавить тип…')
    );
    excludedSelect.setLoading();
    this.plugin.collectCalloutTypes().then((types) => {
      if (!excludedControl.isConnected) return;
      excludedSelect.setOptions(types);
    }).catch(() => {
      excludedSelect.setOptions([]);
    });
    this.addSettingReset(excludedSetting, ['excludedTypes']);

    const behaviorSection = this.createSettingsSection(containerEl, tr('Поведение и контент'));
    const behaviorInline = behaviorSection.body.createDiv({ cls: 'cl-settings-inline' });

    const showInlineSetting = new Setting(behaviorInline)
      .setName(tr('Кнопка в блоке'));
    showInlineSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    this.addSettingInfo(showInlineSetting, tr('Кнопка редактора отображается в блоке callout заметки.'));
    showInlineSetting.addToggle((toggle) => toggle
      .setValue(this.plugin.settings.showInlineEditButton === true)
      .onChange(async (value) => {
        this.plugin.settings.showInlineEditButton = value;
        await this.plugin.saveSettings();
        this.refreshInlineButtons();
      }));
    this.addSettingReset(showInlineSetting, ['showInlineEditButton'], () => this.refreshInlineButtons());

    const iconSetting = new Setting(behaviorInline)
      .setName('');
    iconSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-no-name', 'cl-setting-center-control');
    const iconPreview = iconSetting.controlEl.createSpan({ cls: 'cl-setting-icon-preview' });
    const updateIconPreview = () => {
      iconPreview.empty();
      setIcon(iconPreview, this.plugin.settings.inlineEditIcon || 'pencil-line');
    };
    updateIconPreview();
    iconSetting.addButton((button) => button
      .setButtonText(tr('Иконка'))
      .onClick(() => trackChildModal(this, new CalloutComposerIconPickerModal(this.app, this.plugin, () => {
        this.refreshInlineButtons();
        this.redisplaySettings();
      })).open()));
    this.addSettingReset(iconSetting, ['inlineEditIcon'], () => this.refreshInlineButtons());

    const buttonOrderSetting = new Setting(behaviorInline)
      .setName('');
    buttonOrderSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-no-name', 'cl-setting-center-control');
    const orderGroup = buttonOrderSetting.controlEl.createDiv({
      cls: 'cl-order-choice',
      attr: { role: 'radiogroup', 'aria-label': tr('Порядок кнопок') }
    });
    const orderButtons = new Map();
    const orderOptions = [
      { value: 'native-first', label: tr('Сначала редактирование текста') },
      { value: 'composer-first', label: tr('Сначала кнопка плагина') }
    ];
    for (const option of orderOptions) {
      const button = orderGroup.createEl('button', {
        cls: 'cl-order-choice-button',
        attr: { type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': option.label }
      });
      setTooltip(button, option.label, { placement: 'top' });
      const composerIcon = () => setIcon(
        button.createSpan({ cls: 'cl-order-glyph cl-order-glyph-composer' }),
        this.plugin.settings.inlineEditIcon || 'pencil-line'
      );
      const nativeIcon = () => setIcon(button.createSpan({ cls: 'cl-order-glyph' }), 'code-2');
      if (option.value === 'native-first') { nativeIcon(); composerIcon(); } else { composerIcon(); nativeIcon(); }
      button.addEventListener('click', async () => {
        this.plugin.settings.inlineButtonOrder = option.value;
        await this.plugin.saveSettings();
        this.refreshInlineButtons();
        for (const [key, item] of orderButtons) {
          const selected = key === option.value;
          item.toggleClass('is-selected', selected);
          item.setAttribute('aria-checked', String(selected));
        }
      });
      orderButtons.set(option.value, button);
    }
    const updateOrderChoice = () => {
      const selectedValue = this.plugin.settings.inlineButtonOrder || DEFAULT_SETTINGS.inlineButtonOrder;
      for (const [key, item] of orderButtons) {
        const selected = key === selectedValue;
        item.toggleClass('is-selected', selected);
        item.setAttribute('aria-checked', String(selected));
      }
    };
    updateOrderChoice();
    this.addSettingReset(buttonOrderSetting, ['inlineButtonOrder'], () => this.refreshInlineButtons());

    behaviorInline.createDiv({ cls: 'cl-settings-inline-divider' });
    behaviorInline.createDiv({ cls: 'cl-settings-inline-subtitle', text: tr('Панели инструментов') });
    const toolbarRow = behaviorInline.createDiv({ cls: 'cl-inline-group' });

    const mathButtonModeSetting = new Setting(toolbarRow)
      .setName(tr('Формулы'));
    mathButtonModeSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    mathButtonModeSetting.addDropdown((dropdown) => dropdown
      .addOption('icons', tr('Иконки'))
      .addOption('text', tr('Слова'))
      .setValue(this.plugin.settings.mathEditorButtonMode === 'icons' ? 'icons' : 'text')
      .onChange(async (value) => {
        this.plugin.settings.mathEditorButtonMode = value === 'icons' ? 'icons' : 'text';
        await this.plugin.saveSettings();
      }));
    this.sizeInlineSetting(mathButtonModeSetting);
    this.addSettingReset(mathButtonModeSetting, ['mathEditorButtonMode']);

    const tableButtonModeSetting = new Setting(toolbarRow)
      .setName(tr('Таблица'));
    tableButtonModeSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    tableButtonModeSetting.addDropdown((dropdown) => dropdown
      .addOption('icons', tr('Иконки'))
      .addOption('text', tr('Слова'))
      .setValue(this.plugin.settings.tableEditorButtonMode === 'icons' ? 'icons' : 'text')
      .onChange(async (value) => {
        this.plugin.settings.tableEditorButtonMode = value === 'icons' ? 'icons' : 'text';
        await this.plugin.saveSettings();
      }));
    this.sizeInlineSetting(tableButtonModeSetting);
    this.addSettingReset(tableButtonModeSetting, ['tableEditorButtonMode']);

    behaviorInline.createDiv({ cls: 'cl-settings-inline-divider' });
    behaviorInline.createDiv({ cls: 'cl-settings-inline-subtitle', text: tr('Контекстные меню') });
    const contextMenuRow = behaviorInline.createDiv({ cls: 'cl-inline-group' });

    const formatMenuSetting = new Setting(contextMenuRow)
      .setName(tr('Форматирование текста'));
    formatMenuSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    formatMenuSetting.addDropdown((dropdown) => dropdown
      .addOption('list', tr('Список'))
      .addOption('grid', tr('Сетка'))
      .setValue(this.plugin.settings.formatMenuLayout === 'grid' ? 'grid' : 'list')
      .onChange(async (value) => {
        this.plugin.settings.formatMenuLayout = value === 'grid' ? 'grid' : 'list';
        await this.plugin.saveSettings();
      }));
    this.sizeInlineSetting(formatMenuSetting);
    this.addSettingReset(formatMenuSetting, ['formatMenuLayout']);

    const tableMenuSetting = new Setting(contextMenuRow)
      .setName(tr('Форматирование в таблице'));
    tableMenuSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    tableMenuSetting.addDropdown((dropdown) => dropdown
      .addOption('list', tr('Список'))
      .addOption('grid', tr('Сетка'))
      .setValue(this.plugin.settings.tableFormatMenuLayout === 'grid' ? 'grid' : 'list')
      .onChange(async (value) => {
        this.plugin.settings.tableFormatMenuLayout = value === 'grid' ? 'grid' : 'list';
        await this.plugin.saveSettings();
      }));
    this.sizeInlineSetting(tableMenuSetting);
    this.addSettingReset(tableMenuSetting, ['tableFormatMenuLayout']);

    behaviorInline.createDiv({ cls: 'cl-settings-inline-divider' });
    behaviorInline.createDiv({ cls: 'cl-settings-inline-subtitle', text: tr('Формат даты и времени') });
    const dateTimeRow = behaviorInline.createDiv({ cls: 'cl-inline-group' });

    const dateFormatSetting = new Setting(dateTimeRow)
      .setName(tr('Дата'));
    dateFormatSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    dateFormatSetting.addDropdown((dropdown) => {
      for (const style of DATE_FORMATS) dropdown.addOption(style, dateFormatLabel(style));
      dropdown
        .setValue(DATE_FORMATS.includes(this.plugin.settings.dateFormat) ? this.plugin.settings.dateFormat : 'iso')
        .onChange(async (value) => {
          this.plugin.settings.dateFormat = DATE_FORMATS.includes(value) ? value : 'iso';
          await this.plugin.saveSettings();
        });
    });
    this.sizeInlineSetting(dateFormatSetting);
    this.addSettingReset(dateFormatSetting, ['dateFormat']);

    const timeFormatSetting = new Setting(dateTimeRow)
      .setName(tr('Время'));
    timeFormatSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    timeFormatSetting.addDropdown((dropdown) => {
      for (const style of TIME_FORMATS) dropdown.addOption(style, timeFormatLabel(style));
      dropdown
        .setValue(TIME_FORMATS.includes(this.plugin.settings.timeFormat) ? this.plugin.settings.timeFormat : 'hm')
        .onChange(async (value) => {
          this.plugin.settings.timeFormat = TIME_FORMATS.includes(value) ? value : 'hm';
          await this.plugin.saveSettings();
        });
    });
    this.sizeInlineSetting(timeFormatSetting);
    this.addSettingReset(timeFormatSetting, ['timeFormat']);

    behaviorInline.createDiv({ cls: 'cl-settings-inline-divider' });
    behaviorInline.createDiv({ cls: 'cl-settings-inline-subtitle', text: tr('Подтверждение удаления') });

    const syncConfirmDeletion = () => {
      const settings = this.plugin.settings;
      settings.confirmDeletion = Boolean(
        settings.confirmDeleteCallout !== false
        || settings.confirmDeleteTextBlock !== false
        || settings.confirmDeleteTableBlock !== false
        || settings.confirmDeleteCodeBlock !== false
        || settings.confirmDeleteMathBlock !== false
      );
    };
    const makeConfirmSetting = (name, key) => {
      const setting = new Setting(behaviorInline)
        .setName(name);
      setting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
      setting.addToggle((toggle) => toggle
        .setValue(this.plugin.settings[key] !== false)
        .onChange(async (value) => {
          this.plugin.settings[key] = value;
          syncConfirmDeletion();
          await this.plugin.saveSettings();
        }));
      this.addSettingReset(setting, [key], () => syncConfirmDeletion());
      return setting;
    };
    makeConfirmSetting('Callout', 'confirmDeleteCallout');
    makeConfirmSetting(tr('Абзацы'), 'confirmDeleteTextBlock');
    makeConfirmSetting(tr('Таблицы'), 'confirmDeleteTableBlock');
    makeConfirmSetting(tr('Код'), 'confirmDeleteCodeBlock');
    makeConfirmSetting(tr('Формулы'), 'confirmDeleteMathBlock');

    behaviorInline.createDiv({ cls: 'cl-settings-inline-divider' });
    behaviorInline.createDiv({ cls: 'cl-settings-inline-subtitle', text: tr('Контекстное меню заметки') });

    const editContextSetting = new Setting(behaviorInline)
      .setName(tr('Редактировать Callout'));
    editContextSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    this.addSettingInfo(editContextSetting, tr('Доступно с выделенным текстом в заметке или через контекстное меню блока.'));
    editContextSetting.addToggle((toggle) => toggle
      .setValue(this.plugin.settings.showEditContextAction === true)
      .onChange(async (value) => {
        this.plugin.settings.showEditContextAction = value;
        await this.plugin.saveSettings();
      }));
    this.addSettingReset(editContextSetting, ['showEditContextAction']);
    const createContextSetting = new Setting(behaviorInline)
      .setName(tr('Создать Callout'));
    createContextSetting.settingEl.addClass('cl-setting-inline-row', 'cl-setting-center-control');
    this.addSettingInfo(createContextSetting, tr('Доступно с выделенным текстом в заметке или через контекстное меню с выбором действия.'));
    createContextSetting.addToggle((toggle) => toggle
      .setValue(this.plugin.settings.showCreateContextAction === true)
      .onChange(async (value) => {
        this.plugin.settings.showCreateContextAction = value;
        await this.plugin.saveSettings();
      }));
    this.addSettingReset(createContextSetting, ['showCreateContextAction']);

    let contentTypeConfig = contentTypeConfigFromSettings(this.plugin.settings);
    const contentSection = this.createSettingsSection(
      containerEl,
      tr('Добавление контента'),
      tr('Порядок и видимость типов контента: перетаскивайте строки, флажки включают кнопки добавления.')
    );
    const contentTypesDetails = this.createSettingsDetails(contentSection.body, 'contentTypes', tr('Типы контента'), contentTypeConfig.length);
    const contentTypesList = contentTypesDetails.content.createDiv({ cls: 'cl-format-settings' });
    const persistContentTypes = async () => {
      this.plugin.settings.contentTypes = contentTypeConfig.map((item) => ({ id: item.id, enabled: item.enabled !== false }));
      syncLegacyContentTypeFlags(this.plugin.settings, contentTypeConfig);
      await this.plugin.saveSettings();
      this.plugin.activeModal?.refreshInsertButtons?.();
    };
    const renderContentTypeSettings = () => {
      contentTypeConfig = contentTypeConfigFromSettings(this.plugin.settings);
      contentTypesList.empty();
      contentTypesDetails.countEl.setText(String(contentTypeConfig.length));
      contentTypeConfig.forEach((item) => {
        const def = CONTENT_TYPE_DEFS.find((entry) => entry.id === item.id) || item;
        const row = contentTypesList.createDiv({ cls: 'cl-format-setting-row' });
        const handle = row.createSpan({ cls: 'cl-drag-handle', text: '⋮⋮', attr: { draggable: 'true', 'aria-label': tr('Переместить') } });
        attachDragReorder(handle, row, () => item.id, async (fromId, targetId) => {
          const from = contentTypeConfig.findIndex((entry) => entry.id === fromId);
          const to = contentTypeConfig.findIndex((entry) => entry.id === targetId);
          if (from < 0 || to < 0) return;
          const [moved] = contentTypeConfig.splice(from, 1);
          contentTypeConfig.splice(to, 0, moved);
          await persistContentTypes();
          renderContentTypeSettings();
        });
        const toggleLabel = row.createEl('label', { cls: 'cl-format-setting-toggle' });
        const checkbox = toggleLabel.createEl('input', { attr: { type: 'checkbox' } });
        checkbox.checked = item.enabled !== false;
        const glyph = toggleLabel.createSpan({ cls: 'cl-format-setting-icon' });
        setIcon(glyph, def.icon || 'pencil');
        toggleLabel.createSpan({ text: def.label || item.id });
        checkbox.addEventListener('change', async () => {
          item.enabled = checkbox.checked;
          await persistContentTypes();
        });
      });
    };
    renderContentTypeSettings();

    const contentTypesChevron = contentTypesDetails.summary.querySelector('.cl-settings-details-chevron');
    const syncContentTypesAfterReset = (next) => {
      syncLegacyContentTypeFlags(this.plugin.settings, next);
      this.plugin.activeModal?.refreshInsertButtons?.();
    };
    this.createGroupResetButton(contentTypesDetails.summary, {
      icon: 'rotate-ccw',
      scopeIcon: 'list-ordered',
      tooltip: tr('Сбросить порядок'),
      before: contentTypesChevron,
      onClick: async () => {
        const changed = await this.applyGroupReset(
          'contentTypes', { resetOrder: true }, renderContentTypeSettings, syncContentTypesAfterReset
        );
        if (changed) new Notice(tr('Порядок восстановлен.'));
      }
    });
    this.createGroupResetButton(contentTypesDetails.summary, {
      icon: 'rotate-ccw',
      scopeIcon: 'check-check',
      tooltip: tr('Сбросить включения'),
      before: contentTypesChevron,
      onClick: async () => {
        const changed = await this.applyGroupReset(
          'contentTypes', { resetEnabled: true }, renderContentTypeSettings, syncContentTypesAfterReset
        );
        if (changed) new Notice(tr('Включения восстановлены.'));
      }
    });

    const paragraphSection = this.createSettingsSection(containerEl, tr('Форматирование абзацев'), tr('Действия для текста абзаца.'));
    let formatConfig = formatConfigFromSettings(this.plugin.settings);
    let tableFormatConfig = tableFormatConfigFromSettings(this.plugin.settings);
    const formatDetails = this.createSettingsDetails(paragraphSection.body, 'paragraphActions', tr('Действия'), formatConfig.length);
    const formatList = formatDetails.content.createDiv({ cls: 'cl-format-settings' });
    const customDetails = this.createSettingsDetails(paragraphSection.body, 'paragraphCustomActions', tr('Свои команды'), (this.plugin.settings.customFormatActions || []).length);
    const customList = customDetails.content.createDiv({ cls: 'cl-custom-actions' });

    const tableSection = this.createSettingsSection(
      containerEl,
      tr('Форматирование таблиц'),
      tr('Действия для выбранных ячеек таблицы. Ссылки на заметки, ссылки на сайты, изображения, дата и время работают только с одной выделенной ячейкой. Жирный, курсив, цвет подсветки и другие стили применяются ко всем выделенным ячейкам.')
    );
    const tableDetails = this.createSettingsDetails(tableSection.body, 'tableActions', tr('Действия'), tableFormatConfig.length);
    const tableFormatList = tableDetails.content.createDiv({ cls: 'cl-format-settings' });

    const renderFormatSettings = () => {
      formatConfig = formatConfigFromSettings(this.plugin.settings);
      formatList.empty();
      formatDetails.countEl.setText(String(formatConfig.length));
      formatConfig.forEach((action) => {
        const row = formatList.createDiv({ cls: 'cl-format-setting-row' });
        const handle = row.createSpan({ cls: 'cl-drag-handle', text: '⋮⋮', attr: { draggable: 'true', 'aria-label': tr('Переместить') } });
        attachDragReorder(handle, row, () => action.id, async (fromId, targetId) => {
          const from = formatConfig.findIndex((item) => item.id === fromId);
          const to = formatConfig.findIndex((item) => item.id === targetId);
          if (from < 0 || to < 0) return;
          const [moved] = formatConfig.splice(from, 1);
          formatConfig.splice(to, 0, moved);
          await this.persistFormatConfig(formatConfig);
          renderFormatSettings();
        });
        const toggleLabel = row.createEl('label', { cls: 'cl-format-setting-toggle' });
        const checkbox = toggleLabel.createEl('input', { attr: { type: 'checkbox' } });
        checkbox.checked = action.enabled;
        const glyph = toggleLabel.createSpan({ cls: 'cl-format-setting-icon' });
        setIcon(glyph, action.icon);
        toggleLabel.createSpan({ text: action.name });
        checkbox.addEventListener('change', async () => {
          action.enabled = checkbox.checked;
          await this.persistFormatConfig(formatConfig);
        });
      });
    };

    const renderTableFormatSettings = () => {
      tableFormatConfig = tableFormatConfigFromSettings(this.plugin.settings);
      tableFormatList.empty();
      tableDetails.countEl.setText(String(tableFormatConfig.length));
      tableFormatConfig.forEach((action) => {
        const row = tableFormatList.createDiv({ cls: 'cl-format-setting-row' });
        const handle = row.createSpan({ cls: 'cl-drag-handle', text: '⋮⋮', attr: { draggable: 'true', 'aria-label': tr('Переместить') } });
        attachDragReorder(handle, row, () => action.id, async (fromId, targetId) => {
          const from = tableFormatConfig.findIndex((item) => item.id === fromId);
          const to = tableFormatConfig.findIndex((item) => item.id === targetId);
          if (from < 0 || to < 0) return;
          const [moved] = tableFormatConfig.splice(from, 1);
          tableFormatConfig.splice(to, 0, moved);
          this.plugin.settings.tableFormatActions = tableFormatConfig.map((item) => ({ id: item.id, enabled: item.enabled }));
          await this.plugin.saveSettings();
          renderTableFormatSettings();
        });
        const toggleLabel = row.createEl('label', { cls: 'cl-format-setting-toggle' });
        const checkbox = toggleLabel.createEl('input', { attr: { type: 'checkbox' } });
        checkbox.checked = action.enabled;
        const glyph = toggleLabel.createSpan({ cls: 'cl-format-setting-icon' });
        setIcon(glyph, action.icon);
        toggleLabel.createSpan({ text: action.name });
        checkbox.addEventListener('change', async () => {
          action.enabled = checkbox.checked;
          this.plugin.settings.tableFormatActions = tableFormatConfig.map((item) => ({ id: item.id, enabled: item.enabled }));
          await this.plugin.saveSettings();
        });
      });
    };

    const refreshAllFormat = () => {
      formatConfig = formatConfigFromSettings(this.plugin.settings);
      renderFormatSettings();
      renderCustomActions();
    };
    const renderCustomActions = () => {
      customList.empty();
      const customs = Array.isArray(this.plugin.settings.customFormatActions) ? this.plugin.settings.customFormatActions : [];
      customDetails.countEl.setText(String(customs.length));
      if (!customs.length) {
        customList.createDiv({ cls: 'cl-custom-actions-empty', text: tr('Своих команд пока нет.') });
      }
      for (const action of customs) {
        const row = customList.createDiv({ cls: 'cl-custom-action-row' });
        const glyph = row.createSpan({ cls: 'cl-format-setting-icon' });
        setIcon(glyph, action.icon || 'pencil');
        const info = row.createDiv({ cls: 'cl-custom-action-info' });
        info.createDiv({ cls: 'cl-custom-action-name', text: action.name });
        const kindLabels = {
          insert: tr('Вставка текста'),
          wrap: tr('Оболочка вокруг выделенного'),
          group: tr('Группа команд')
        };
        info.createDiv({ cls: 'cl-custom-action-desc', text: kindLabels[action.kind] || tr('Вставка текста') });
        const editBtn = row.createEl('button', { cls: 'cl-icon-button cl-small-icon-button', attr: { type: 'button', 'aria-label': tr('Изменить') } });
        setIcon(editBtn, 'pencil');
        editBtn.addEventListener('click', () => {
          trackChildModal(this, new CalloutComposerCustomActionModal(this.app, this.plugin, action, async (updated) => {
            const index = this.plugin.settings.customFormatActions.findIndex((item) => item.id === updated.id);
            if (index >= 0) this.plugin.settings.customFormatActions[index] = updated;
            await this.plugin.saveSettings();
            this.plugin.refreshFormatCommands();
            refreshAllFormat();
          }, async (id) => {
            this.plugin.settings.customFormatActions = this.plugin.settings.customFormatActions.filter((item) => item.id !== id);
            this.plugin.settings.formatActions = (this.plugin.settings.formatActions || []).filter((item) => item.id !== id);
            await this.plugin.saveSettings();
            this.plugin.refreshFormatCommands();
            refreshAllFormat();
          })).open();
        });
        const removeBtn = row.createEl('button', { cls: 'cl-icon-button cl-small-icon-button', attr: { type: 'button', 'aria-label': tr('Удалить') } });
        setIcon(removeBtn, 'trash-2');
        removeBtn.addEventListener('click', async () => {
          this.plugin.settings.customFormatActions = this.plugin.settings.customFormatActions.filter((item) => item.id !== action.id);
          this.plugin.settings.formatActions = (this.plugin.settings.formatActions || []).filter((item) => item.id !== action.id);
          await this.plugin.saveSettings();
          this.plugin.refreshFormatCommands();
          refreshAllFormat();
        });
      }
      const toolsRow = customList.createDiv({ cls: 'cl-custom-actions-tools' });
      const restoreBtn = toolsRow.createEl('button', { text: tr('Восстановить группу «Форматирование»'), attr: { type: 'button' } });
      restoreBtn.addEventListener('click', async () => {
        ensureDefaultFormatGroup(this.plugin.settings);
        await this.plugin.saveSettings();
        this.plugin.refreshFormatCommands();
        refreshAllFormat();
        new Notice(tr('Группа восстановлена.'));
      });
      const removable = customs.filter((item) => item.id !== DEFAULT_FORMAT_GROUP_ID);
      const clearBtn = toolsRow.createEl('button', { cls: 'mod-warning', text: tr('Удалить все свои команды'), attr: { type: 'button' } });
      clearBtn.disabled = !removable.length;
      clearBtn.addEventListener('click', async () => {
        if (!removable.length) return;
        if (!window.confirm(tr('Удалить все созданные вами команды форматирования абзаца? Встроенная группа сохранится.'))) return;
        const ids = new Set(removable.map((item) => item.id));
        this.plugin.settings.customFormatActions = this.plugin.settings.customFormatActions.filter((item) => !ids.has(item.id));
        this.plugin.settings.formatActions = (this.plugin.settings.formatActions || []).filter((item) => !ids.has(item.id));
        await this.plugin.saveSettings();
        this.plugin.refreshFormatCommands();
        refreshAllFormat();
        new Notice(tr('Свои команды удалены.'));
      });
      customList.createEl('button', { cls: 'mod-cta', text: tr('Добавить команду'), attr: { type: 'button' } })
        .addEventListener('click', () => {
          trackChildModal(this, new CalloutComposerCustomActionModal(this.app, this.plugin, null, async (created) => {
            this.plugin.settings.customFormatActions.push(created);
            await this.plugin.saveSettings();
            this.plugin.refreshFormatCommands();
            refreshAllFormat();
          })).open();
        });
    };

    renderFormatSettings();
    renderTableFormatSettings();
    renderCustomActions();

    const formatChevron = formatDetails.summary.querySelector('.cl-settings-details-chevron');
    this.createGroupResetButton(formatDetails.summary, {
      icon: 'rotate-ccw',
      scopeIcon: 'list-ordered',
      tooltip: tr('Сбросить порядок'),
      before: formatChevron,
      onClick: async () => {
        const changed = await this.applyGroupReset(
          'formatActions', { resetOrder: true }, renderFormatSettings
        );
        if (changed) new Notice(tr('Порядок восстановлен.'));
      }
    });
    this.createGroupResetButton(formatDetails.summary, {
      icon: 'rotate-ccw',
      scopeIcon: 'check-check',
      tooltip: tr('Сбросить включения'),
      before: formatChevron,
      onClick: async () => {
        const changed = await this.applyGroupReset(
          'formatActions', { resetEnabled: true }, renderFormatSettings
        );
        if (changed) new Notice(tr('Включения восстановлены.'));
      }
    });

    const tableChevron = tableDetails.summary.querySelector('.cl-settings-details-chevron');
    this.createGroupResetButton(tableDetails.summary, {
      icon: 'rotate-ccw',
      scopeIcon: 'list-ordered',
      tooltip: tr('Сбросить порядок'),
      before: tableChevron,
      onClick: async () => {
        const changed = await this.applyGroupReset(
          'tableFormatActions', { resetOrder: true }, renderTableFormatSettings
        );
        if (changed) new Notice(tr('Порядок восстановлен.'));
      }
    });
    this.createGroupResetButton(tableDetails.summary, {
      icon: 'rotate-ccw',
      scopeIcon: 'check-check',
      tooltip: tr('Сбросить включения'),
      before: tableChevron,
      onClick: async () => {
        const changed = await this.applyGroupReset(
          'tableFormatActions', { resetEnabled: true }, renderTableFormatSettings
        );
        if (changed) new Notice(tr('Включения восстановлены.'));
      }
    });

    const resetSection = this.createSettingsSection(containerEl, tr('Сброс'));
    const resetSetting = new Setting(resetSection.body)
      .setName(tr('Восстановить все настройки'))
      .setDesc(tr('Содержимое заметок не меняется.'));
    resetSetting.settingEl.addClass('cl-setting-reset-all');
    resetSetting.addButton((button) => button
      .setButtonText(tr('Сбросить всё'))
      .onClick(async () => {
        // Settings are rebuilt from the current defaults; only the open/closed
        // state of the settings sections is kept as transient UI state.
        const currentUiState = this.plugin.settings?.uiState;
        const nextSettings = createDefaultSettings();
        if (currentUiState && typeof currentUiState === 'object') {
          nextSettings.uiState = currentUiState;
        }
        this.plugin.settings = nextSettings;
        await this.plugin.saveSettings();
        this.plugin.activeModal?.refreshInsertButtons?.();
        this.refreshInlineButtons();
        this.plugin.refreshFormatCommands();
        this.plugin.notifyFavoritesChanged();
        this.redisplaySettings();
        new Notice(tr('Все настройки восстановлены.'));
      }));
  }

  async persistFormatConfig(config) {
    this.plugin.settings.formatActions = config.map((item) => ({ id: item.id, enabled: item.enabled }));
    await this.plugin.saveSettings();
  }

  refreshInlineButtons() {
    for (const doc of this.plugin.inlineButtonObservers.keys()) {
      doc.querySelectorAll('.cl-inline-edit').forEach((button) => button.remove());
      this.plugin.injectEditButtons(doc);
    }
  }
}

module.exports = class CalloutComposerPlugin extends Plugin {
  async onload() {
    const loaded = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, loaded);
    if (!Array.isArray(this.settings.formatActions)) this.settings.formatActions = defaultFormatActions();
    else this.settings.formatActions = this.settings.formatActions
      .filter((item) => String(item?.id) !== 'highlight')
      .map((item) => ({ ...item }));
    this.settings.tableFormatActions = normalizeTableFormatActions(this.settings.tableFormatActions);
    // Note links used to be disabled in the table editor. Enable them once for
    // existing installs so plain and aliased note insertion is available there.
    if (!this.settings.tableNoteLinksMigrated) {
      const noteLinkIds = new Set(['link', 'linkAlias']);
      let noteLinksChanged = false;
      this.settings.tableFormatActions = this.settings.tableFormatActions.map((item) => {
        if (!noteLinkIds.has(item.id) || item.enabled) return item;
        noteLinksChanged = true;
        return { ...item, enabled: true };
      });
      this.settings.tableNoteLinksMigrated = true;
      if (noteLinksChanged) await this.saveSettings();
    }
    // Older builds kept "clear formatting" after the insertion actions. Move it
    // next to the text styles once, while preserving the rest of the user order.
    if (!this.settings.tableFormatOrderMigrated) {
      const actions = this.settings.tableFormatActions.slice();
      const textIds = new Set(['bold', 'italic', 'strikethrough', 'highlightColor', 'inlineCode', 'mathInline']);
      const clearIndex = actions.findIndex((item) => item.id === 'clearFormatting');
      let lastTextIndex = -1;
      actions.forEach((item, index) => { if (textIds.has(item.id)) lastTextIndex = index; });
      let orderChanged = false;
      if (clearIndex >= 0 && lastTextIndex >= 0 && clearIndex !== lastTextIndex + 1) {
        const [clear] = actions.splice(clearIndex, 1);
        lastTextIndex = -1;
        actions.forEach((item, index) => { if (textIds.has(item.id)) lastTextIndex = index; });
        actions.splice(lastTextIndex + 1, 0, clear);
        this.settings.tableFormatActions = actions;
        orderChanged = true;
      }
      this.settings.tableFormatOrderMigrated = true;
      if (orderChanged) await this.saveSettings();
    }
    this.settings.favoriteTypes = parseCalloutTypeList(this.settings.favoriteTypes);
    this.settings.excludedTypes = parseCalloutTypeList(this.settings.excludedTypes);
    if (!Array.isArray(this.settings.customFormatActions)) this.settings.customFormatActions = [];
    this.settings.customFormatActions = this.settings.customFormatActions
      .map(normalizeCustomFormatAction)
      .filter(Boolean)
      .map((action) => ({ ...action, items: (action.items || []).filter((id) => id !== 'highlight') }));
    // Fresh installs get the default "basic formatting" group; existing users can restore it from settings.
    if (!loaded || !Array.isArray(loaded.formatActions)) ensureDefaultFormatGroup(this.settings);
    if (this.settings.formatMenuLayout !== 'grid') this.settings.formatMenuLayout = 'list';
    if (this.settings.tableFormatMenuLayout !== 'grid') this.settings.tableFormatMenuLayout = 'list';
    if (this.settings.mathEditorButtonMode !== 'icons') this.settings.mathEditorButtonMode = 'text';
    if (this.settings.tableEditorButtonMode !== 'icons') this.settings.tableEditorButtonMode = 'text';
    if (!DATE_FORMATS.includes(this.settings.dateFormat)) this.settings.dateFormat = 'iso';
    if (!TIME_FORMATS.includes(this.settings.timeFormat)) this.settings.timeFormat = 'hm';
    // Migrate pre-rename values so existing users keep the plugin-first inline button order.
    if (this.settings.inlineButtonOrder !== 'native-first' && this.settings.inlineButtonOrder !== 'composer-first') {
      this.settings.inlineButtonOrder = 'composer-first';
    }
    this.settings.contentTypes = contentTypeConfigFromSettings(this.settings)
      .map((item) => ({ id: item.id, enabled: item.enabled }));
    syncLegacyContentTypeFlags(this.settings, this.settings.contentTypes);
    delete this.settings.selectionColor;
    if (!this.settings.uiState || typeof this.settings.uiState !== 'object') this.settings.uiState = {};
    if (!this.settings.uiState.settingsSections || typeof this.settings.uiState.settingsSections !== 'object') this.settings.uiState.settingsSections = {};
    // With linked confirmation triggers, a disabled master means all children are disabled.
    if (this.settings.confirmDeletion === false
      && (this.settings.confirmDeleteCallout !== false || this.settings.confirmDeleteTextBlock !== false || this.settings.confirmDeleteTableBlock !== false || this.settings.confirmDeleteCodeBlock !== false || this.settings.confirmDeleteMathBlock !== false)) {
      this.settings.confirmDeleteCallout = false;
      this.settings.confirmDeleteTextBlock = false;
      this.settings.confirmDeleteTableBlock = false;
      this.settings.confirmDeleteCodeBlock = false;
      this.settings.confirmDeleteMathBlock = false;
      await this.saveSettings();
    }
    this.typeOptions = TYPE_DEFINITIONS.slice();
    this.typeCacheAt = 0;
    this.typeCachePromise = null;
    this.calloutManagerApi = null;
    this.calloutManagerInstance = null;
    this.calloutManagerChangeHandler = null;
    this.activeModal = null;
    this.register(() => { try { this.activeModal?.close(); } catch (error) { /* already closed */ } });
    this.settingsTab = null;
    this.settingsSaveQueue = Promise.resolve();
    this.modalLaunchPending = false;
    this.typeRefreshTimer = null;
    this.drafts = null;
    this.draftWriteQueue = Promise.resolve();
    this.draftSaveTimer = null;
    this.draftStorageWarningShown = false;
    this.register(() => {
      if (this.typeRefreshTimer) window.clearTimeout(this.typeRefreshTimer);
      if (this.draftSaveTimer) window.clearTimeout(this.draftSaveTimer);
    });

    this.settingsTab = new CalloutComposerSettingTab(this.app, this);
    this.addSettingTab(this.settingsTab);
    // Request the external API after the workspace is ready because plugin
    // load order is not guaranteed.
    this.app.workspace.onLayoutReady(() => this.scheduleCalloutTypeRefresh());

    this.registerEvent(this.app.workspace.on('css-change', () => {
      TYPE_STYLE_CACHE.clear();
      this.scheduleCalloutTypeRefresh();
    }));

    const snippetRoot = `${(this.app.vault.configDir || '.obsidian').replace(/\\/g, '/')}/snippets/`;
    const onSnippetFileChange = (file) => {
      if (file?.path && file.path.replace(/\\/g, '/').startsWith(snippetRoot) && /\.css$/i.test(file.path)) {
        this.scheduleCalloutTypeRefresh();
      }
    };
    this.registerEvent(this.app.vault.on('create', onSnippetFileChange));
    this.registerEvent(this.app.vault.on('modify', onSnippetFileChange));
    this.registerEvent(this.app.vault.on('delete', onSnippetFileChange));
    this.registerEvent(this.app.vault.on('rename', (file, oldPath) => {
      onSnippetFileChange(file);
      if (oldPath && oldPath.replace(/\\/g, '/').startsWith(snippetRoot) && /\.css$/i.test(oldPath)) this.scheduleCalloutTypeRefresh();
    }));

    this.addCommand({
      id: 'create-callout-tree',
      name: 'Create callout tree',
      editorCallback: (editor, view) => this.openCreate(editor, view?.file?.path)
    });

    this.addCommand({
      id: 'edit-callout-at-cursor',
      name: 'Edit callout at cursor',
      editorCallback: (editor, view) => this.openEdit(editor, view?.file?.path)
    });

    this.addCommand({
      id: 'undo-composer-change',
      name: 'Undo last change in Callout Composer',
      checkCallback: (checking) => {
        const modal = this.activeModal;
        if (!modal || typeof modal.canUndoSequence !== 'function' || !modal.canUndoSequence()) return false;
        if (!checking) modal.undoSequence();
        return true;
      }
    });

    this.addCommand({
      id: 'redo-composer-change',
      name: 'Redo last change in Callout Composer',
      checkCallback: (checking) => {
        const modal = this.activeModal;
        if (!modal || typeof modal.canRedoSequence !== 'function' || !modal.canRedoSequence()) return false;
        if (!checking) modal.redoSequence();
        return true;
      }
    });

    this.registeredFormatCommands = new Set();
    this.refreshFormatCommands();

    this.registerEvent(this.app.workspace.on('editor-menu', (menu, editor, view) => {
      if (this.settings.showEditContextAction === true) {
        menu.addItem((item) => {
          item
            .setTitle(tr('Редактировать Callout'))
            .setIcon('pencil')
            .onClick(() => this.openEdit(editor, view?.file?.path));
        });
      }
      if (this.settings.showCreateContextAction === true) {
        menu.addItem((item) => {
          item
            .setTitle(tr('Создать Callout'))
            .setIcon('layers')
            .onClick(() => this.openCreate(editor, view?.file?.path));
        });
      }
    }));

    this.sectionContexts = new WeakMap();
    this.inlineButtonObservers = new Map();
    this.inlineButtonScheduled = new WeakSet();

    this.registerMarkdownPostProcessor((element, context) => {
      if (element.closest?.('.callout-composer-modal, .callout-composer-preview-modal')) return;
      if (element.matches?.('.callout') || element.querySelector?.('.callout')) {
        this.sectionContexts.set(element, context);
      }
    });

    this.app.workspace.onLayoutReady(() => this.watchWorkspaceDocuments());
    this.registerEvent(this.app.workspace.on('window-open', (win) => {
      this.watchDocument(win?.doc || win?.document);
    }));
    this.registerEvent(this.app.workspace.on('layout-change', () => this.watchWorkspaceDocuments()));
    this.registerEvent(this.app.workspace.on('active-leaf-change', () => this.watchWorkspaceDocuments()));
    this.register(() => this.destroyInlineEditButtons());

    this.addRibbonIcon('layers', 'Open Callout Composer', () => {
      const view = this.app.workspace.getActiveViewOfType(MarkdownView);
      if (!view) {
        new Notice('Open a Markdown note.');
        return;
      }
      this.openCreate(view.editor, view.file?.path);
    });
  }

  formatCommandDefinition(action) {
    return {
      id: `format-${action.id}`,
      name: `Format: ${englishActionName(action)}`,
      checkCallback: (checking) => {
        const modal = this.activeModal;
        if (!modal || !modal.getFormatConfig().some((item) => item.id === action.id && item.enabled)) return false;
        if (!modal.getActiveTextTarget()) return false;
        if (!checking) modal.applyFormatAction(action.id);
        return true;
      }
    };
  }

  refreshFormatCommands() {
    const actions = getAllFormatActions(this.settings).filter((action) => action.kind !== 'group');
    const canRemove = typeof this.app.commands?.removeCommand === 'function';
    if (canRemove) {
      for (const id of (this.registeredFormatCommands || [])) this.app.commands.removeCommand(id);
      for (const action of actions) this.addCommand(this.formatCommandDefinition(action));
    } else {
      const existing = new Set(this.registeredFormatCommands || []);
      for (const action of actions) {
        const id = `format-${action.id}`;
        if (!existing.has(id)) this.addCommand(this.formatCommandDefinition(action));
      }
    }
    this.registeredFormatCommands = new Set(actions.map((action) => `format-${action.id}`));
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  /** Serialize settings writes so rapid clicks cannot overwrite each other. */
  queueSaveSettings() {
    this.settingsSaveQueue = this.settingsSaveQueue
      .then(() => this.saveSettings())
      .catch((error) => { console.warn('Callout Composer: could not save settings.', error); });
    return this.settingsSaveQueue;
  }

  /** Single source of truth for favorite toggles from settings and editor. */
  async toggleFavoriteType(type, source = 'settings') {
    const normalized = parseCalloutTypeList([type]);
    if (!normalized.length) return parseCalloutTypeList(this.settings.favoriteTypes);
    const value = normalized[0];
    const current = parseCalloutTypeList(this.settings.favoriteTypes);
    const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
    this.settings.favoriteTypes = parseCalloutTypeList(next);
    await this.queueSaveSettings();
    this.notifyFavoritesChanged(source);
    return this.settings.favoriteTypes.slice();
  }

  notifyFavoritesChanged(source = 'settings') {
    try { this.settingsTab?.refreshFavoritesControl?.(); } catch (error) { /* settings tab may be closed */ }
    try {
      const modal = this.activeModal;
      if (!modal) return;
      if (source === 'editor') modal.syncFavoriteStars?.();
      else modal.refreshFavoriteTypes?.();
    } catch (error) { /* modal may be closing */ }
  }

  getDraftsPath() {
    const configDir = String(this.app.vault.configDir || '.obsidian').replace(/\\/g, '/').replace(/\/$/, '');
    return `${configDir}/plugins/callout-composer/drafts.json`;
  }

  normalizeDrafts(data) {
    const entries = data && typeof data === 'object' && data.entries && typeof data.entries === 'object'
      ? data.entries
      : {};
    const now = Date.now();
    const result = {};
    for (const [key, entry] of Object.entries(entries)) {
      if (!entry || typeof entry !== 'object') continue;
      const updatedAt = Number(entry.updatedAt) || 0;
      const size = String(entry.markdown || '').length + String(entry.tree || '').length;
      if (!updatedAt || now - updatedAt > 7 * 24 * 60 * 60 * 1000) continue;
      if (size > 200 * 1024) continue;
      result[String(key)] = entry;
    }
    const keys = Object.keys(result).sort((a, b) => (Number(result[b].updatedAt) || 0) - (Number(result[a].updatedAt) || 0));
    for (const key of keys.slice(20)) delete result[key];
    return { version: 1, entries: result };
  }

  async loadDrafts() {
    if (this.drafts) return this.drafts;
    let parsed = null;
    try {
      const adapter = this.app.vault.adapter;
      const path = this.getDraftsPath();
      if (await adapter.exists(path)) parsed = JSON.parse(await adapter.read(path));
    } catch (error) {
      console.warn('Callout Composer: could not read drafts.json.', error);
    }
    if (!parsed) {
      try {
        const raw = window.localStorage.getItem('callout-composer-drafts');
        if (raw) parsed = JSON.parse(raw);
      } catch (error) { /* localStorage may be unavailable */ }
    }
    this.drafts = this.normalizeDrafts(parsed);
    return this.drafts;
  }

  async saveDrafts() {
    const drafts = await this.loadDrafts();
    const json = JSON.stringify(drafts);
    if (json.length > 1024 * 1024) {
      const keys = Object.keys(drafts.entries);
      for (const key of keys.slice(0, Math.ceil(keys.length / 2))) delete drafts.entries[key];
    }
    const payload = JSON.stringify(drafts);
    try {
      await this.app.vault.adapter.write(this.getDraftsPath(), payload);
    } catch (error) {
      try { window.localStorage.setItem('callout-composer-drafts', payload); } catch (fallbackError) { /* storage unavailable */ }
      if (!this.draftStorageWarningShown) {
        this.draftStorageWarningShown = true;
        new Notice(tr('Не удалось записать черновик в drafts.json. Использовано локальное хранилище Obsidian.'));
      }
      console.warn('Callout Composer: drafts fallback to localStorage.', error);
    }
  }

  queueDraftSave() {
    if (this.draftSaveTimer) window.clearTimeout(this.draftSaveTimer);
    this.draftSaveTimer = window.setTimeout(() => {
      this.draftSaveTimer = null;
      this.draftWriteQueue = this.draftWriteQueue
        .then(() => this.saveDrafts())
        .catch((error) => { console.warn('Callout Composer: could not save drafts.', error); });
    }, 600);
  }

  async flushDraftSave() {
    if (this.draftSaveTimer) {
      window.clearTimeout(this.draftSaveTimer);
      this.draftSaveTimer = null;
    }
    await this.draftWriteQueue;
    await this.saveDrafts();
  }

  async getDraft(key) {
    const drafts = await this.loadDrafts();
    return drafts.entries[key] || null;
  }

  async putDraft(key, entry) {
    const drafts = await this.loadDrafts();
    drafts.entries[key] = { ...entry, updatedAt: Date.now() };
    this.queueDraftSave();
  }

  async removeDraft(key) {
    const drafts = await this.loadDrafts();
    if (!drafts.entries[key]) return;
    delete drafts.entries[key];
    this.queueDraftSave();
  }

  invalidateCalloutTypes() {
    this.typeCacheAt = 0;
    this.typeCachePromise = null;
    TYPE_STYLE_CACHE.clear();
  }

  scheduleCalloutTypeRefresh() {
    this.invalidateCalloutTypes();
    if (this.typeRefreshTimer) window.clearTimeout(this.typeRefreshTimer);
    this.typeRefreshTimer = window.setTimeout(() => {
      this.typeRefreshTimer = null;
      this.collectCalloutTypes(true).catch((error) => {
        console.warn('Callout Composer: automatic type refresh failed.', error);
      });
    }, 300);
  }

  async ensureCalloutManagerApi() {
    const plugins = this.app.plugins;
    const manager = plugins?.plugins?.['callout-manager'];
    const enabled = plugins?.enabledPlugins?.has?.('callout-manager');
    if (!enabled || !manager || typeof manager.newApiHandle !== 'function') return null;
    if (this.calloutManagerApi && this.calloutManagerInstance === manager) return this.calloutManagerApi;

    try {
      const api = await manager.newApiHandle('v1', this, () => manager.destroyApiHandle('v1', this));
      this.calloutManagerInstance = manager;
      this.calloutManagerApi = api;
      if (typeof api?.on === 'function') {
        const handler = () => this.scheduleCalloutTypeRefresh();
        api.on('change', handler);
        this.register(() => {
          try { api.off?.('change', handler); } catch (error) { /* API may already be unloaded */ }
        });
      }
      return api;
    } catch (error) {
      console.warn('Callout Composer: Callout Manager API is unavailable; using CSS snippet scanning.', error);
      return null;
    }
  }

  async collectCalloutTypes(force = false) {
    const now = Date.now();
    if (!force && this.typeCachePromise && now - this.typeCacheAt < 120000) return this.typeCachePromise;

    this.typeCachePromise = (async () => {
      const definitions = new Map();
      const addDefinition = (definition) => {
        const type = String(definition?.type || '').trim().toLowerCase();
        if (!type || !/^[a-z0-9_-]+$/i.test(type)) return;
        const previous = definitions.get(type) || { type, label: type, icon: '', color: '', sources: [] };
        const sources = new Set([...(previous.sources || []), ...(definition.sources || (definition.source ? [definition.source] : []))]);
        definitions.set(type, {
          ...previous,
          ...definition,
          type,
          label: definition.label || previous.label || type,
          icon: definition.icon || previous.icon || '',
          color: definition.color || previous.color || '',
          sources: Array.from(sources)
        });
      };

      for (const item of TYPE_DEFINITIONS) addDefinition({ ...item, source: tr('Obsidian · встроенный тип') });

      // Preferred source: the external API aggregates built-ins, the active theme,
      // enabled snippets, and user-created types while preserving source metadata.
      const managerApi = await this.ensureCalloutManagerApi();
      if (managerApi?.getCallouts) {
        try {
          for (const callout of managerApi.getCallouts()) {
            const sourceLabels = (callout.sources || []).map((source) => {
              if (source.type === 'builtin') return 'Obsidian';
              if (source.type === 'theme') return tr('Тема: {{theme}}', { theme: source.theme });
              if (source.type === 'snippet') return tr('Сниппет: {{snippet}}', { snippet: source.snippet });
              if (source.type === 'custom') return 'Callout Manager';
              return source.type || tr('Источник');
            });
            addDefinition({
              type: callout.id,
              label: managerApi.getTitle?.(callout) || callout.id,
              icon: callout.icon || '',
              color: toCssColorFromManager(callout, managerApi),
              sources: sourceLabels
            });
          }
        } catch (error) {
          console.warn('Callout Composer: could not read Callout Manager callouts.', error);
        }
      }

      // Fallback and supplement: read every CSS file under the vault's snippets
      // folder, including currently disabled snippets. Disabled snippets remain
      // selectable, but their CSS styling will not apply until the snippet is enabled.
      const snippetFiles = await listCssSnippetFiles(this.app);
      for (const path of snippetFiles) {
        let css = '';
        try { css = await this.app.vault.adapter.read(path); } catch (error) { continue; }
        for (const item of parseCssCalloutDefinitions(css, tr('Сниппет: {{path}}', { path }))) {
          addDefinition({
            type: item.type,
            icon: item.icon,
            color: item.color,
            source: item.source
          });
        }
      }

      // Also inspect currently loaded CSSStyleSheets (active themes and snippets).
      // Access to some stylesheets can be blocked by the browser; those are skipped.
      const scanRuleList = (rules, sourceLabel) => {
        for (const rule of Array.from(rules || [])) {
          if (rule.selectorText && rule.selectorText.includes('data-callout')) {
            const selector = rule.selectorText;
            const ids = Array.from(selector.matchAll(/\[\s*data-callout\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\]\s]+))\s*(?:i)?\s*\]/gi))
              .map((match) => String(match[1] || match[2] || match[3] || '').trim().toLowerCase())
              .filter((id) => /^[a-z0-9_-]+$/i.test(id));
            for (const type of ids) {
              const color = rule.style?.getPropertyValue('--callout-color') || '';
              const icon = rule.style?.getPropertyValue('--callout-icon') || '';
              addDefinition({ type, color: normalizeCalloutColor(color), icon, source: sourceLabel });
            }
          }
          if (rule.cssRules) {
            try { scanRuleList(rule.cssRules, sourceLabel); } catch (error) { /* inaccessible nested rules */ }
          }
        }
      };
      for (const sheet of Array.from(document.styleSheets || [])) {
        try {
          scanRuleList(sheet.cssRules, tr('Активная таблица стилей'));
        } catch (error) {
          // Cross-origin stylesheets are intentionally ignored; other sources cover them.
        }
      }

      TYPE_DISCOVERED_STYLES.clear();
      const options = [];
      for (const [type, definition] of definitions) {
        TYPE_DISCOVERED_STYLES.set(type, definition);
        const rendered = getTypeDefinition(type);
        options.push({ ...definition, ...rendered, sources: definition.sources || [] });
      }
      const builtInOrder = TYPE_DEFINITIONS.map((item) => item.type);
      options.sort((a, b) => {
        const aIndex = builtInOrder.indexOf(a.type);
        const bIndex = builtInOrder.indexOf(b.type);
        if (aIndex >= 0 && bIndex >= 0) return aIndex - bIndex;
        if (aIndex >= 0) return -1;
        if (bIndex >= 0) return 1;
        return a.type.localeCompare(b.type);
      });
      this.typeOptions = options;
      return options;
    })();

    this.typeCacheAt = now;
    return this.typeCachePromise;
  }

  // Repeated create/edit commands must not spawn a stack of identical modals.
  focusExistingModal() {
    if (!this.activeModal) return false;
    this.activeModal.bringToFront?.();
    return true;
  }

  async openCreate(editor, sourcePath = '') {
    if (this.focusExistingModal() || this.modalLaunchPending) return;
    this.modalLaunchPending = true;
    try {
      const selectedText = editor.getSelection();
      let range = null;
      if (selectedText) {
        range = { from: editor.getCursor('from'), to: editor.getCursor('to') };
      }
      const initialParts = selectedText ? parseMarkdownToCalloutParts(selectedText) : null;
      const typeOptions = await this.collectCalloutTypes();
      const modal = new CalloutComposerModal(this, editor, 'create', {
        selectedText,
        initialParts,
        range,
        originalRangeText: selectedText,
        sourcePath,
        typeOptions
      });
      this.activeModal = modal;
      modal.open();
    } finally {
      this.modalLaunchPending = false;
    }
  }

  openEdit(editor, sourcePath = '') {
    if (this.focusExistingModal() || this.modalLaunchPending) return;
    const source = editor.getValue();
    const cursor = editor.getCursor();
    const parsed = findCalloutAt(source, cursor.line);
    if (!parsed) {
      new Notice(tr('Курсор не находится внутри распознанного Callout. Поставь курсор на строку нужного блока и повтори команду.'));
      return;
    }
    if (parsed.node.sourceRange?.hasUnusualIndent) {
      new Notice(tr('Этот Callout использует нестандартные отступы между маркерами цитаты. Редактор не меняет такие блоки, чтобы не повредить их вложенность.'));
      return;
    }
    this.openParsedEdit(editor, parsed, sourcePath);
  }

  async openParsedEdit(editor, parsed, sourcePath = '') {
    if (this.focusExistingModal() || this.modalLaunchPending) return;
    this.modalLaunchPending = true;
    try {
      const from = { line: parsed.startLine, ch: 0 };
      const endText = editor.getLine(parsed.endLine) || '';
      const to = { line: parsed.endLine, ch: endText.length };
      const originalRangeText = editor.getRange(from, to);
      const typeOptions = await this.collectCalloutTypes();

      const modal = new CalloutComposerModal(this, editor, 'edit', {
        root: parsed.node,
        range: { from, to },
        originalRangeText,
        baseQuoteDepth: parsed.baseDepth - 1,
        indentPrefix: parsed.leadingIndent || '',
        headerPrefix: parsed.headerPrefix || '',
        sourcePath,
        typeOptions
      });
      this.activeModal = modal;
      modal.open();
    } finally {
      this.modalLaunchPending = false;
    }
  }

  watchWorkspaceDocuments() {
    for (const [doc, observer] of Array.from(this.inlineButtonObservers || [])) {
      if (!doc?.body || doc.defaultView?.closed) {
        try { observer.disconnect(); } catch (error) { /* already disconnected */ }
        this.inlineButtonObservers.delete(doc);
      }
    }
    const docs = new Set();
    if (typeof document !== 'undefined') docs.add(document);
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      const container = view?.containerEl;
      const doc = container?.doc || container?.ownerDocument || view?.contentEl?.ownerDocument;
      if (doc) docs.add(doc);
    });
    for (const doc of docs) this.watchDocument(doc);
  }

  watchDocument(doc) {
    if (!doc?.body || this.inlineButtonObservers.has(doc)) return;
    const Observer = doc.defaultView?.MutationObserver || globalThis.MutationObserver;
    if (!Observer) return;
    const observer = new Observer(() => this.scheduleEditButtonInjection(doc));
    observer.observe(doc.body, { childList: true, subtree: true });
    this.inlineButtonObservers.set(doc, observer);
    this.injectEditButtons(doc);
  }

  scheduleEditButtonInjection(doc) {
    if (this.inlineButtonScheduled.has(doc)) return;
    this.inlineButtonScheduled.add(doc);
    const win = doc.defaultView;
    const run = () => {
      this.inlineButtonScheduled.delete(doc);
      if (this.inlineButtonObservers.has(doc)) this.injectEditButtons(doc);
    };
    if (win?.requestAnimationFrame) win.requestAnimationFrame(run);
    else setTimeout(run, 30);
  }

  injectEditButtons(doc) {
    if (this.settings.showInlineEditButton !== true || !doc?.body) return;
    let callouts = [];
    try { callouts = Array.from(doc.querySelectorAll('.callout')); } catch (error) { return; }
    if (!callouts.length) return;
    for (const calloutEl of callouts) {
      if (calloutEl.closest?.('.callout-composer-modal, .callout-composer-preview-modal')) continue;
      const title = calloutEl.querySelector(':scope > .callout-title');
      if (!title) continue;

      const cmBlock = calloutEl.closest('.cm-embed-block');
      const widgetRoot = cmBlock?.querySelector('.callout');
      const isWidgetRoot = Boolean(cmBlock && widgetRoot === calloutEl);
      const embedActions = isWidgetRoot
        ? (cmBlock.querySelector(':scope > .embed-actions') || cmBlock.querySelector('.embed-actions'))
        : null;
      const target = embedActions || title;
      if (target.querySelector(':scope > .cl-inline-edit')) continue;

      const button = doc.createElement('button');
      button.className = `cl-inline-edit clickable-icon ${embedActions ? 'cl-inline-edit-in-actions' : ''}`.trim();
      button.type = 'button';
      setIcon(button, this.settings.inlineEditIcon || 'pencil');
      button.addEventListener('mousedown', (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      button.addEventListener('click', async (event) => {
        event.preventDefault();
        event.stopPropagation();
        await this.openCalloutFromRenderedElement(calloutEl);
      });

      if (embedActions) {
        // In Live Preview, keep the plugin action beside Obsidian's native <> edit button.
        const nativeEdit = embedActions.querySelector('.edit-block-button, .cm-edit-block-button');
        if (nativeEdit?.parentElement === embedActions) {
          if (this.settings.inlineButtonOrder === 'composer-first') nativeEdit.insertAdjacentElement('beforebegin', button);
          else nativeEdit.insertAdjacentElement('afterend', button);
        } else embedActions.appendChild(button);
      } else {
        // In Reading View (and for nested rendered callouts), keep the action in the title.
        const foldButton = title.querySelector(':scope > .callout-fold');
        if (foldButton) foldButton.insertAdjacentElement('afterend', button);
        else title.appendChild(button);
      }
    }
  }

  destroyInlineEditButtons() {
    for (const [doc, observer] of this.inlineButtonObservers) {
      try { observer.disconnect(); } catch (error) { /* document already closed */ }
      try { doc.querySelectorAll('.cl-inline-edit').forEach((button) => button.remove()); } catch (error) { /* document already closed */ }
    }
    this.inlineButtonObservers.clear();
  }

  findMarkdownViewForElement(element) {
    let result = null;
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (!(view instanceof MarkdownView)) return;
      const container = view.containerEl;
      if (container && (container === element || container.contains(element))) result = view;
    });
    return result;
  }

  findSectionContext(element) {
    let current = element;
    while (current && current !== current.ownerDocument?.body) {
      const context = this.sectionContexts.get(current);
      if (context) {
        try {
          const info = context.getSectionInfo(current);
          if (info) return { container: current, context, info };
        } catch (error) {
          // Continue to an outer post-processor container.
        }
      }
      current = current.parentElement;
    }
    return null;
  }

  getCalloutsInContainer(container) {
    const result = [];
    if (container?.matches?.('.callout')) result.push(container);
    result.push(...Array.from(container?.querySelectorAll?.('.callout') || []));
    return result;
  }

  /** Map a rendered callout to its source line by type/title/body, not DOM order alone. */
  findRenderedCalloutLine(calloutEl, container, sourceText, lineStart = 0, lineHint = null) {
    const lines = String(sourceText || '').split('\n');
    const offsets = collectCalloutHeaderOffsets(sourceText);
    if (!offsets.length) return null;
    const rendered = this.getCalloutsInContainer(container || calloutEl);
    const domIndex = rendered.indexOf(calloutEl);
    const normalize = (value) => String(value || '').replace(/\s+/g, ' ').trim().toLowerCase();
    const elType = normalize(calloutEl.getAttribute?.('data-callout') || '');
    const elClasses = normalize(calloutEl.className || '');
    const elTitle = normalize(calloutEl.querySelector('.callout-title-inner')?.textContent || '');
    const elBody = normalize(calloutEl.querySelector('.callout-content')?.textContent || '');
    const typeMatches = (candidate) => !elType
      || candidate.type === elType
      || elClasses.includes(`callout-${elType}`);
    const candidates = offsets.map((offset) => {
      const quote = readQuotePrefix(lines[offset] || '', { allowListPrefix: true });
      const parsed = parseCalloutAt(lines, offset, quote.depth);
      if (!parsed) return null;
      const text = (parsed.node.parts || [])
        .filter((part) => isContentPart(part) && part.kind === 'text')
        .map((part) => String(part.text || ''))
        .join(' ');
      return {
        line: lineStart + offset,
        type: normalize(parsed.node.type),
        title: normalize(parsed.node.title),
        text: normalize(text)
      };
    }).filter(Boolean);

    let matches = candidates.filter((candidate) => typeMatches(candidate)
      && (!elTitle || candidate.title === elTitle));
    if (!matches.length) matches = candidates.filter(typeMatches);
    if (!matches.length) return null;

    if (matches.length > 1 && elBody) {
      const bodyMatches = matches.filter((candidate) => candidate.text
        && (candidate.text.includes(elBody.slice(0, 60)) || elBody.includes(candidate.text.slice(0, 60))));
      if (bodyMatches.length) matches = bodyMatches;
    }
    if (matches.length > 1 && Number.isFinite(lineHint)) {
      matches.sort((a, b) => Math.abs(a.line - lineHint) - Math.abs(b.line - lineHint));
    }
    if (matches.length > 1 && domIndex >= 0) {
      const sameBefore = rendered.slice(0, domIndex + 1).filter((element) => {
        const type = normalize(element.getAttribute?.('data-callout') || '');
        const title = normalize(element.querySelector('.callout-title-inner')?.textContent || '');
        return (!elType || type === elType || normalize(element.className || '').includes(`callout-${elType}`))
          && (!elTitle || title === elTitle);
      }).length;
      return matches[Math.min(Math.max(sameBefore - 1, 0), matches.length - 1)].line;
    }
    return matches[0].line;
  }

  async openCalloutFromRenderedElement(calloutEl) {
    const view = this.findMarkdownViewForElement(calloutEl);
    const editor = view?.editor;
    if (!view || !editor) {
      new Notice(tr('Не удалось найти исходную заметку этого Callout. Используй команду редактирования по курсору.'));
      return;
    }

    const source = editor.getValue();
    let targetLine = null;
    let sourcePath = view.file?.path || '';

    // Reading View: the Markdown post-processor gives us a source section.
    const section = this.findSectionContext(calloutEl);
    if (section) {
      const mapped = this.findRenderedCalloutLine(
        calloutEl,
        section.container,
        section.info.text || '',
        section.info.lineStart || 0
      );
      if (mapped !== null) {
        targetLine = mapped;
        sourcePath = section.context.sourcePath || sourcePath;
      }
    }

    // Live Preview: use CodeMirror's DOM-to-document position mapping.
    // The callout may be nested inside a rendered block widget.
    if (targetLine === null) {
      const cm = editor.cm;
      const cmBlock = calloutEl.closest('.cm-embed-block') || calloutEl.closest('.cm-callout');
      let lineHint = null;
      if (cm && typeof cm.posAtDOM === 'function' && cmBlock) {
        try {
          lineHint = editor.offsetToPos(cm.posAtDOM(cmBlock)).line;
        } catch (error) {
          console.warn('Callout Composer: could not map rendered Callout to its source position.', error);
        }
      }
      targetLine = this.findRenderedCalloutLine(calloutEl, cmBlock || calloutEl, source, 0, lineHint);
      if (targetLine === null && lineHint !== null) {
        const direct = findCalloutAt(source, lineHint);
        if (direct?.node.sourceRange) targetLine = direct.node.sourceRange.startLine;
      }
    }

    if (targetLine === null) {
      new Notice(tr('Не удалось однозначно сопоставить этот Callout с исходником (например, несколько одинаковых блоков в списках). Поставь курсор внутрь нужного блока и запусти команду редактирования по курсору.'));
      return;
    }

    const parsed = findCalloutAt(source, targetLine);
    if (!parsed) {
      new Notice(tr('Не удалось распознать выбранный Callout в исходном Markdown.'));
      return;
    }
    if (parsed.node.sourceRange?.hasUnusualIndent) {
      new Notice(tr('Этот Callout использует нестандартные отступы между маркерами цитаты, поэтому его редактирование отключено для защиты исходной структуры.'));
      return;
    }

    const leaf = this.app.workspace.getLeavesOfType('markdown').find((item) => item.view === view);
    if (leaf) this.app.workspace.setActiveLeaf(leaf, { focus: true });
    await this.openParsedEdit(editor, parsed, sourcePath);
  }

};
