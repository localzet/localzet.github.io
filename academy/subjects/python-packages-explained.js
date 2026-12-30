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
  junior.body = intro + "\n## Первые модули\n\n" + junior.body;
  lesson.body = intro + "\n" + lab + "\n## Дополнительная практика с пакетами\n\n" + lesson.body;
})();
