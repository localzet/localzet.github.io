(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "git-origins");
  const junior = window.ATLAS_LEVELS.junior[lesson.id];
  const explanation = String.raw`## Мини-опыт: почему Git не сохраняет пустую папку

Представьте коробку с папками для школьного проекта. В одной лежит инструкция, две другие пока пустые. Git сохраняет снимок отслеживаемых файлов и их путей. Пустая папка без файлов при обычном добавлении через git add не становится отдельной записью для следующего коммита. Она может существовать у вас на диске, но не появиться в новой рабочей копии коллеги.

![Рабочая папка может содержать пустые каталоги, а снимок Git отражает только подготовленные файлы](./assets/illustrations/git-empty-folders.svg)

### Пустая папка и пустой файл — разные вещи

Путь docs/.gitkeep — обычный файл, пусть даже нулевого размера. Название .gitkeep — распространённое соглашение, а не встроенная команда Git. Можно вместо него сохранить README.md с пояснением задачи папки. Если каталог создаётся самим приложением при запуске, возможно, хранить маркер вообще не нужно.

Не путайте пустую папку с игнорируемой: файлы в последней существуют, но исключаются правилами выбора. Подробнее — [что входит в снимок](atlas:git-ignore-attributes). [Индекс](atlas:git-index) показывает подготовленные пути до коммита.

### Проверим на настоящем Git

Следующий пример запускается Python 3 и Git 2.34+. Он создаёт собственное временное хранилище, отключает внешние Git-конфигурации и в конце удаляет только его. Все файлы вымышленные; клонирование выполняется из локальной учебной папки, без сети.

~~~python
import os
from pathlib import Path
import subprocess
import tempfile

with tempfile.TemporaryDirectory(prefix="atlas-git-folders-") as tmp:
    root = Path(tmp)
    repo = root / "repo"
    repo.mkdir()
    env = {
        "PATH": os.environ["PATH"],
        "HOME": tmp,
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": os.devnull,
    }

    def git(directory, *args):
        return subprocess.check_output(
            ["git", "-C", str(directory), *args],
            env=env, text=True,
        ).strip()

    git(repo, "init", "-q", "-b", "main")
    git(repo, "config", "user.name", "Atlas Student")
    git(repo, "config", "user.email", "student@example.invalid")
    git(repo, "config", "commit.gpgsign", "false")
    git(repo, "config", "core.autocrlf", "false")

    (repo / "README.md").write_text("Atlas Notes", encoding="utf-8")
    (repo / "uploads").mkdir()
    (repo / "docs").mkdir()

    # Все файлы этого маленького учебного repo заранее известны.
    git(repo, "add", "--all")
    assert git(repo, "ls-files") == "README.md"
    git(repo, "commit", "-qm", "Start")
    assert (repo / "uploads").is_dir()
    assert git(repo, "ls-tree", "-r", "--name-only", "HEAD") == "README.md"

    (repo / "docs" / ".gitkeep").write_bytes(b"")
    git(repo, "add", "--", "docs/.gitkeep")
    git(repo, "commit", "-qm", "Keep docs folder")
    assert git(repo, "cat-file", "-s", "HEAD:docs/.gitkeep") == "0"

    clone = root / "copy"
    git(repo, "clone", "--quiet", "--local", str(repo), str(clone))
    assert (clone / "docs" / ".gitkeep").read_bytes() == b""
    assert not (clone / "uploads").exists()
    print("docs: есть пустой файл")
    print("uploads: папки нет")
~~~

Результат новой рабочей копии: «docs: есть пустой файл», затем «uploads: папки нет». В исходной папке uploads существует. Но в сохранённом снимке нет ни одной отслеживаемой записи внутри uploads, и при клонировании пустой каталог не создаётся.

Самопроверка: добавьте файл note.txt в uploads перед первой командой git add. Почему проверка списка отслеживаемых файлов упадёт? Затем верните пустой каталог и запишите в marker непустые байты. Почему тест размера 0 сломается, хотя папка по-прежнему будет видна в новой копии? Так мы проверяем конкретные свойства, а не только внешний вид дерева.

В реальном проекте сначала решите, должна ли папка появляться из Git или её создаёт программа; сохранённое дерево исходников само по себе не обязано повторять файловую систему целиком. См. [git ls-files](https://git-scm.com/docs/git-ls-files) и [git ls-tree](https://git-scm.com/docs/git-ls-tree).

`;
  junior.body += "\n\n" + explanation;
  lesson.body += "\n\n" + explanation;
})();
