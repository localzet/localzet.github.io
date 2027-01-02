(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "python-packages");
  const junior = window.ATLAS_LEVELS.junior[lesson.id];
  const intro = `## Разложим программу по полкам

В школьной библиотеке есть разные полки: учебники по математике, языкам и истории. Длинная программа тоже становится удобнее, когда связанные функции собраны в отдельных файлах. Обычный файл Python — модуль. Каталог с модулями может быть пакетом: единым пространством имён.

Представим пакет atlas_demo с модулем mathutils.py. Команда from atlas_demo.mathutils import double означает: найдите пакет atlas_demo, в нём модуль mathutils и возьмите из него имя double. Не копируйте саму функцию в каждый файл. Импорт обеспечивает доступ к уже определённой функции.

![Исходники пакета, импорт, точка входа и установка в отдельное окружение](./assets/illustrations/python-package-layout.svg)

## Что происходит во время импорта

Интерпретатор ищет модуль через механизм импорта; для обычных файлов важен порядок путей в sys.path. Во время первого обычного импорта выполняется код верхнего уровня, затем загруженный объект модуля обычно остаётся в sys.modules. Повторный импорт в том же процессе, как правило, использует этот объект.

Импорт не должен неожиданно запускать всю программу, менять базу или запрашивать сеть. Вынесите основную работу в функцию main и вызывайте её при запуске. Для файла удобно условие if __name__ == "__main__": main(). Для пакета можно сделать __main__.py и запустить python -m имя_пакета.

Внутри обычного пакета __init__.py может быть пустым. Импорт from .mathutils import double использует контекст текущего пакета: одна точка означает «из этого пакета». Запуск внутреннего файла напрямую отличается от python -m atlas_demo, поскольку в первом случае контекста пакета может не быть. Сначала изучите [функции и область имён](atlas:python-flow-functions).

## Пакет кода и устанавливаемый пакет — не одно и то же

- Импортируемый пакет — каталог модулей, доступных через Python import.
- Дистрибутив — устанавливаемый артефакт с метаданными, версиями и файлами. Имя дистрибутива и имя, используемое в import, могут различаться.
- Wheel (файл .whl) — формат готового к установке дистрибутива; у него есть данные о совместимости с версией Python, платформой и ABI. Source distribution (sdist) — исходный архив, из которого инструмент может собирать wheel.
- pyproject.toml описывает проект: metadata в [project], требования к сборке в [build-system], настройки выбранных инструментов в [tool.*]. pip — установщик, а не компилятор языка или универсальный менеджер lock-файлов.

Пример маленького pyproject.toml:

~~~toml
[build-system]
requires = ["setuptools"]
build-backend = "setuptools.build_meta"

[project]
name = "atlas-demo"
version = "0.1.0"
requires-python = ">=3.10"
dependencies = []
~~~

Это метаданные примера. Для сборки нужен установленный или доступный backend; показанный фрагмент сам по себе не доказывает, что артефакт построен. В отдельном учебном проекте с доверенными инструментами можно использовать python -m build, а wheel устанавливать в новое [виртуальное окружение](atlas:python-start). Не устанавливайте неизвестные пакеты или случайные сборочные плагины.

## Версии, зависимости и проверки

Библиотека описывает допустимые версии своих зависимостей. Приложение обычно фиксирует точный набор совместимых версий для воспроизводимой развёртки. pip freeze показывает снимок уже установленных дистрибутивов, но не гарантирует воспроизведение на другой ОС; pip check находит несовместимость объявленных зависимостей, но не проверяет работоспособность программы.

Если import не сработал, сначала проверьте, где запущен именно этот Python (sys.executable), имя модуля, структуру пакета и путь импорта. Если при сборке возникла ошибка, отделите требования backend от зависимостей самого приложения. Не подменяйте файлы стандартной библиотеки своими одноимёнными файлами.

Первоисточники: [модули Python](https://docs.python.org/3/tutorial/modules.html), [схема pyproject.toml](https://packaging.python.org/en/latest/guides/writing-pyproject-toml/), [практика упаковки](https://packaging.python.org/en/latest/tutorials/packaging-projects/).
`;
  const lab = `## Опыт: настоящий пакет и тесты без интернета

Следующий самодостаточный скрипт создаёт только временный каталог, в нём маленький обычный пакет с относительным импортом и unittest. Он трижды запускает интерпретатор: обычный import, запуск пакета через -m и тесты. Никаких внешних зависимостей, установки пакетов или сетевых запросов.

~~~python
from pathlib import Path
import subprocess
import sys
import tempfile

def run(root, *args):
    return subprocess.run(
        [sys.executable, "-E", "-s", "-B", *args],
        cwd=root, text=True, capture_output=True, timeout=10
    )

with tempfile.TemporaryDirectory(prefix="atlas-package-") as directory:
    root = Path(directory)
    pkg = root / "atlas_demo"
    pkg.mkdir()

    files = {
        pkg / "__init__.py": "",
        pkg / "mathutils.py": "def double(value):" + chr(10) + "    return value * 2" + chr(10),
        pkg / "__main__.py": "from .mathutils import double" + chr(10) + "print(double(21))" + chr(10),
        root / "test_mathutils.py": (
            "import unittest" + chr(10)
            + "from atlas_demo.mathutils import double" + chr(10)
            + "class MathTests(unittest.TestCase):" + chr(10)
            + "    def test_double(self):" + chr(10)
            + "        self.assertEqual(double(21), 42)" + chr(10)
        ),
    }
    for path, content in files.items():
        path.write_text(content, encoding="utf-8")

    imported = run(root, "-c", "import atlas_demo.mathutils")
    assert imported.returncode == 0 and not imported.stdout

    launched = run(root, "-m", "atlas_demo")
    assert launched.returncode == 0, launched.stderr
    assert launched.stdout.strip() == "42"

    tested = run(root, "-m", "unittest", "-v")
    assert tested.returncode == 0, tested.stderr
    assert "Ran 1 test" in tested.stderr

    direct = run(root, str(pkg / "__main__.py"))
    assert direct.returncode != 0
    assert "relative import" in direct.stderr

    print("Импорт: без вывода")
    print("Запуск пакета:", launched.stdout.strip())
    print("Один тест прошёл")
    print("Прямой запуск: относительный импорт не найден")
~~~

Результат показывает разницу между импортом и запуском, а также реальную проверку функции независимым процессом Python. Флаги -E, -s и -B уменьшают влияние настроек окружения и пользовательских пакетов и не создают .pyc. Это не песочница. Временный каталог удаляется после опыта. Сборку и установку wheel этот опыт намеренно не проверяет.

Самопроверка: измените double так, чтобы она умножала на три. Какой assert обнаружит ошибку первым? Добавьте функцию triple и второй тест. Затем в отдельном собственном проекте соберите wheel по официальному руководству PyPA; установите только свой артефакт в новое окружение и проверьте, что импорт работает из другой рабочей папки.
`;
  const jsonLab = `## Мини-опыт: читаем JSON с помощью стандартной библиотеки

Представьте школьный конкурс, в котором результаты передаются из одной программы в другую. Вместо текста со свободными фразами программы могут обмениваться структурированными данными. JSON — текстовый формат: объект содержит поля с именами, массив — последовательность значений. Например, {"name":"Ира","score":0} означает один результат.

Модуль json уже входит в стандартную библиотеку Python. Его не надо устанавливать через pip. json.loads превращает текст в объекты Python, json.dumps — наоборот. Объект JSON обычно становится словарём, массив — списком, строка — str, числа — int или float, true/false — True/False, null — None. Подробнее о [типах Python](atlas:python-values).

![Текст JSON сначала разбирается, затем проверяется по правилам приложения; это две разные проверки](./assets/illustrations/python-json-contract.svg)

### Синтаксис JSON и правила нашей программы

Валидный JSON ещё не гарантирует, что в нём есть нужные поля. Например, {} — допустимый JSON, но там отсутствует балл. Наша программа принимает объект с непустым именем и целым баллом от 0 до 100 включительно.

Важно не перепутать три ситуации: поля score нет, поле явно содержит null, поле содержит 0. Ноль — корректная оценка. Если проверять только if not score, мы потеряем законный ноль. Кроме того, bool в Python — подкласс int: True может пройти проверку isinstance(score, int), хотя для нашего договора логическое значение не является оценкой. Проверим тип явно.

### Проверяем данные и ошибки

~~~python
import json

def read_result(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return "Некорректный JSON", None

    if not isinstance(data, dict):
        return "Ожидался объект", None
    if "score" not in data:
        return "Нет поля score", None
    score = data["score"]
    if score is None:
        return "Пустой балл", None
    if type(score) is not int or not 0 <= score <= 100:
        return "Неверный балл", None

    name = data.get("name")
    if not isinstance(name, str) or not name.strip():
        return "Неверное имя", None
    return "OK", (name.strip(), score)

cases = [
    ('{"name":" Ира ","score":0}', ("OK", ("Ира", 0))),
    ('{"name":"Лев","score":100}', ("OK", ("Лев", 100))),
    ('{"name":"Ира"}', ("Нет поля score", None)),
    ('{"name":"Ира","score":null}', ("Пустой балл", None)),
    ('{"name":"Ира","score":true}', ("Неверный балл", None)),
    ('{"name":"Ира","score":"90"}', ("Неверный балл", None)),
    ('{"name":"Ира","score":-1}', ("Неверный балл", None)),
    ('{"name":"Ира","score":101}', ("Неверный балл", None)),
    ('{"name":"  ","score":5}', ("Неверное имя", None)),
    ('[]', ("Ожидался объект", None)),
    ('{"score":}', ("Некорректный JSON", None)),
]

for text, expected in cases:
    assert read_result(text) == expected, (text, expected)

status, result = read_result(cases[0][0])
assert status == "OK"
name, score = result
encoded = json.dumps({"name": name, "score": score}, ensure_ascii=False)
assert json.loads(encoded) == {"name": "Ира", "score": 0}
print("Проверено:", len(cases))
print("JSON:", encoded)
~~~

Ожидаемый результат: «Проверено: 11», затем JSON: {"name": "Ира", "score": 0}. Повторное декодирование проверяет значения, а не точное оформление текста: пробелы или способ записи Unicode могут отличаться.

Мы перехватываем только JSONDecodeError на этапе разбора. Все остальные правила относятся к приложению. Метод get возвращает None для отсутствующего ключа по умолчанию, поэтому там, где важно различить отсутствие поля и явное null, сначала проверяем наличие ключа. В более крупном проекте такую проверку можно описать формальной схемой. Здесь достаточно небольших функций и понятных сообщений.

Самопроверка: замените if score is None на if not score — первый случай с нулём должен упасть. Затем замените type(score) is not int на not isinstance(score, int) — почему True теперь ошибочно принимается? Оба дефекта обнаруживают проверки. Для дополнительных примеров ошибок и возврата результата см. [функции и исключения](atlas:python-flow-functions) и [проверки поведения](atlas:arch-testing).

Первоисточник: [модуль json](https://docs.python.org/3/library/json.html).

`;
  const csvLab = String.raw`## Мини-опыт: CSV — не просто строка с запятыми

Представьте список кружков: название, число мест, заметка. Название «Роботы, схемы» содержит запятую, заметка — кавычки и даже перевод строки. Если делить каждую строку по запятой, получится не таблица, а лишние столбцы и записи. CSV — текстовый табличный формат с правилами экранирования; запись может занимать несколько строк файла.

![Одна запись CSV, три поля и перенос внутри заметки](./assets/illustrations/python-csv-fields.svg)

В этом опыте создадим собственную таблицу на диске и прочитаем её модулем csv из стандартной библиотеки. Ничего устанавливать не надо. Формат для записи и чтения должен совпадать: разделитель, символ кавычек, кодировка. Для файлов csv в Python используйте newline='' — модуль сам обработает границы записей. Кодировка UTF-8 сохранит русские буквы. Числа читаются строками; превращение в int — отдельное решение программы.

~~~python
import csv
from pathlib import Path
from tempfile import TemporaryDirectory

header = ["название", "места", "заметка"]
rows = [
    ["Роботы, схемы", "0", 'мастер сказал "готово"'],
    ["Python", "12", "первый день\r\nвторой день"],
    ["Git", "3", ""],
]

with TemporaryDirectory() as directory:
    path = Path(directory) / "courses.csv"
    with path.open("w", encoding="utf-8", newline="") as file:
        writer = csv.writer(file)
        writer.writerow(header)
        writer.writerows(rows)

    with path.open(encoding="utf-8", newline="") as file:
        decoded = list(csv.reader(file))

    assert decoded == [header, *rows]
    assert sum(int(row[1]) for row in decoded[1:]) == 15
    with path.open(encoding="utf-8", newline="") as file:
        naive = [line.rstrip("\r\n").split(",") for line in file]
    assert len(naive) > len(decoded)
    assert len(naive[1]) > len(header)
    print("Записей:", len(decoded) - 1)
    print("Мест:", sum(int(row[1]) for row in decoded[1:]))
    print("Наивный разбор: неверное число строк и полей")
~~~

Результат:

~~~text
Записей: 3
Мест: 15
Наивный разбор: неверное число строк и полей
~~~

writer сам заключает поля в кавычки при необходимости, а кавычку внутри такого поля удваивает. reader восстанавливает исходное значение, включая перевод строки внутри заметки. Пустая заметка — полноценное поле; ноль мест — настоящий ноль, а не отсутствие данных. Сравнение списков проверяет все поля, не только общий итог. Число 15 — независимое ожидание. Само совпадение при записи и чтении одной библиотекой не доказывает совместимость со всеми внешними программами: для обмена заранее согласуйте диалект CSV и правила полей.

Самопроверка: замените decoded = list(csv.reader(file)) на decoded = [line.rstrip().split(",") for line in file]. Тест обнаружит потерю структуры. Затем верните reader и удалите newline="" только при открытии для чтения. На этом примере внутренний CRLF превратится в LF и точное сравнение выявит дефект. Для огромных таблиц обрабатывайте reader в цикле вместо list, см. [генераторы и чтение файла](atlas:python-flow-functions). Для неоднородных вложенных данных см. предыдущую практику с JSON.

Первоисточник: [модуль csv Python](https://docs.python.org/3/library/csv.html).

`;
  junior.body = intro + "\n" + jsonLab + "\n" + csvLab + "\n## Первые модули\n\n" + junior.body;
  lesson.body = intro + "\n" + lab + "\n" + jsonLab + "\n" + csvLab + "\n## Дополнительная практика с пакетами\n\n" + lesson.body;
})();
