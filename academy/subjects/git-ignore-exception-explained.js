(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "git-ignore-attributes");
  const junior = window.ATLAS_LEVELS.junior[lesson.id];
  const explanation = String.raw`## Мини-опыт: исключаем папку сборки, но оставляем инструкцию

В школьном проекте есть каталог artifacts с автоматически созданными результатами и полезной инструкцией README.txt. Результаты можно пересоздать, инструкцию нужно сохранить. Если объявить весь каталог исключённым, Git не обязан просматривать его содержимое ради поиска отдельного исключения из правила.

![Если родительский каталог исключён целиком, файл внутри нельзя вернуть одним правилом; если исключено содержимое, нужный файл можно вернуть](./assets/illustrations/git-ignore-parent.svg)

### Два похожих правила дают разный результат

Представим главный .gitignore в корне проекта. Сначала пробуем:

~~~text
/build/
/artifacts/
!/artifacts/README.txt
~~~

Строка /build/ исключает только каталог build рядом с этим файлом правил (здесь — в корне). Каталог docs/build находится глубже и под это правило не попадает. Строка /artifacts/ исключает сам родительский каталог. Git не обходит исключённую папку, поэтому правило с ! для её отдельного файла не сработает.

Исправим вторую строку:

~~~text
/build/
/artifacts/*
!/artifacts/README.txt
~~~

Теперь исключаются элементы непосредственно внутри artifacts. Сам родительский каталог не исключён; Git может проверить следующий файл. Последнее подходящее правило с ! возвращает README.txt в список доступных для добавления, но остальные элементы остаются исключёнными. Для более сложных вложенных путей потребуется отдельно учитывать исключение каждого родителя.

Это политика выбора новых путей. Уже отслеживаемый файл не перестаёт отслеживаться только потому, что изменились правила. Отдельно проверяйте [индекс](atlas:git-index); отличие пустых папок от файлов разобрано в [главе о снимках](atlas:git-origins).

### Проверяем правила на настоящем Git

Пример запускается Python 3 и Git 2.34+. В собственной временной папке мы создаём только четыре вымышленных учебных файла, без сети, реальных настроек или секретов. Функция ignored вызывает git check-ignore -q до добавления файлов: код 0 — путь исключён, код 1 — не исключён, другой код означает ошибку. Не превращаем ошибку проверки в ответ «не исключён».

~~~python
import os
from pathlib import Path
import subprocess
import tempfile

with tempfile.TemporaryDirectory(prefix="atlas-ignore-parent-") as tmp:
    repo = Path(tmp) / "repo"
    repo.mkdir()
    env = {
        "PATH": os.environ["PATH"],
        "HOME": tmp,
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": os.devnull,
    }

    def git(*args):
        return subprocess.run(
            ["git", "-C", str(repo), *args],
            env=env, text=True, capture_output=True, check=True,
        ).stdout

    def ignored(path):
        result = subprocess.run(
            ["git", "-C", str(repo), "check-ignore", "-q", "--", path],
            env=env, capture_output=True,
        )
        assert result.returncode in (0, 1)
        return result.returncode == 0

    git("init", "-q", "-b", "main")
    inputs = {
        "build/output.dat": "demo build",
        "docs/build/example.txt": "manual example",
        "artifacts/output.dat": "demo artifact",
        "artifacts/README.txt": "how to reproduce",
    }
    for name, value in inputs.items():
        path = repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(value, encoding="utf-8")

    rules = repo / ".gitignore"
    rules.write_text("/build/\n/artifacts/\n!/artifacts/README.txt\n", encoding="utf-8")
    assert ignored("build/output.dat")
    assert not ignored("docs/build/example.txt")
    assert ignored("artifacts/README.txt")
    print("Родитель исключён: README скрыт")

    rules.write_text("/build/\n/artifacts/*\n!/artifacts/README.txt\n", encoding="utf-8")
    assert ignored("artifacts/output.dat")
    assert not ignored("artifacts/README.txt")
    assert ignored("build/output.dat")
    assert not ignored("docs/build/example.txt")
    print("Исключено содержимое: README доступен")

    # Только в этой новой учебной копии известны все файлы.
    git("add", "--all")
    actual = git("ls-files").splitlines()
    assert actual == [".gitignore", "artifacts/README.txt", "docs/build/example.txt"]
    print("В индексе: " + ", ".join(actual))
~~~

Ожидаемый вывод:

- Родитель исключён: README скрыт
- Исключено содержимое: README доступен
- В индексе: .gitignore, artifacts/README.txt, docs/build/example.txt

На диске все четыре учебных файла остались. Но подготовленный снимок содержит только нужные пути и сам .gitignore. Команда git check-ignore -v с конкретным путём помогает узнать, какое правило сработало. Эта команда по умолчанию не предназначена для объяснения уже отслеживаемых путей; для них сначала смотрите git ls-files.

Самопроверка: в первой группе правил уберите начальный / у build/. Как изменится судьба docs/build/example.txt? Затем верните / и замените исправленное /artifacts/* на /artifacts/. Почему README снова оказывается исключён? Обе ошибки обнаруживаются проверками.

Первоисточник: [gitignore](https://git-scm.com/docs/gitignore), [git check-ignore](https://git-scm.com/docs/git-check-ignore).

`;
  junior.body += "\n\n" + explanation;
  lesson.body += "\n\n" + explanation;
})();
