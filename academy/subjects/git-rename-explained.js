(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "git-diff-status");
  const junior = window.ATLAS_LEVELS.junior[lesson.id];
  const explanation = String.raw`## Мини-опыт: переименование файла — не магическая запись

У школьной команды был файл draft.txt, а готовую инструкцию хочется назвать guide.txt. Содержание остаётся тем же. В графическом файловом менеджере это переименование; в Git полезно понимать, что именно попадёт в новый снимок.

Git хранит дерево путей каждого коммита, а не отдельный журнал действий редактора. Когда сравниваются два дерева, Git может распознать удалённый старый путь и добавленный новый как переименование. При одинаковом содержимом распознать случай легко; при одновременных больших правках совпадение может не определиться. Поэтому результат diff зависит от способа сравнения, а не означает существование специальной записи «rename» внутри коммита.

![Одинаковые байты файла находятся под разными именами в двух снимках; diff может показать переименование или удаление и добавление](./assets/illustrations/git-rename-snapshots.svg)

### Два способа переместить файл

- git mv draft.txt guide.txt переименует файл в рабочей папке и подготавливает изменения путей в [индексе](atlas:git-index).
- Обычное переименование через файловый менеджер или mv меняет рабочую папку. Git затем видит удалённый старый путь и новый неотслеживаемый. Нужно проверить status и добавить оба изменения, чтобы в новом снимке остался только новый путь.
- git diff --cached --name-status --find-renames=100% просит показать точные (100% совпадающие) переименования в подготовленном снимке. --no-renames показывает те же различия без такого распознавания: D — удалённый, A — добавленный путь.

Распознавание не обязано работать при любом наборе файлов: алгоритм сравнения ищет соответствия по содержимому. Позже при чтении [истории](atlas:git-history-reading) это тоже имеет значение.

### Сравниваем два представления одного изменения

Пример запускается Python 3 и Git 2.34+ в новом временном каталоге, без доступа к сети и без пользовательских настроек Git. У всех файлов учебные названия. Функция git запускает обычные команды; проверки assert позволяют повторить опыт без ручного сравнения вывода.

~~~python
import os
from pathlib import Path
import subprocess
import tempfile

with tempfile.TemporaryDirectory(prefix="atlas-git-rename-") as tmp:
    repo = Path(tmp) / "repo"
    repo.mkdir()
    env = {
        "PATH": os.environ["PATH"],
        "HOME": tmp,
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": os.devnull,
    }

    def git(*args):
        return subprocess.check_output(
            ["git", "-C", str(repo), *args],
            env=env, text=True,
        ).rstrip("\n")

    git("init", "-q", "-b", "main")
    git("config", "user.name", "Atlas Student")
    git("config", "user.email", "student@example.invalid")
    git("config", "commit.gpgsign", "false")
    git("config", "core.autocrlf", "false")
    (repo / "draft.txt").write_text("Atlas Notes\nStart here\n", encoding="utf-8")
    git("add", "--", "draft.txt")
    git("commit", "-qm", "Write draft")
    blob = git("rev-parse", "HEAD:draft.txt")

    git("mv", "--", "draft.txt", "guide.txt")
    renamed = git("diff", "--cached", "--name-status", "--find-renames=100%")
    separate = git("diff", "--cached", "--name-status", "--no-renames")
    assert renamed == "R100\tdraft.txt\tguide.txt"
    assert set(separate.splitlines()) == {"D\tdraft.txt", "A\tguide.txt"}
    git("commit", "-qm", "Rename guide")
    assert git("rev-parse", "HEAD:guide.txt") == blob
    print("Один снимок изменений: R100 или D + A")

    # Обычное переименование файла без Git.
    (repo / "guide.txt").rename(repo / "tutorial.txt")
    status = git("status", "--porcelain", "--untracked-files=all", "--no-renames")
    assert set(status.splitlines()) == {" D guide.txt", "?? tutorial.txt"}
    print("Рабочая папка: удаление и новый файл")

    git("add", "--", "guide.txt", "tutorial.txt")
    assert git("diff", "--cached", "--name-status", "--find-renames=100%") == "R100\tguide.txt\ttutorial.txt"
    print("После add: R100")
~~~

Результат: сначала видим два допустимых представления одного и того же изменения (R100 или D + A). После обычного переименования статус показывает удалённый файл и новый путь, а после добавления обоих Git снова распознаёт R100. Содержимое первого файла в истории остаётся доступным: изменилось имя, а не байты этого снимка.

Самопроверка: поменяйте содержимое guide.txt после git mv и добавьте его заново. Почему требование 100% совпадения перестанет выполняться? Затем восстановите исходный опыт и уберите из последней git add путь guide.txt. Почему в подготовленном снимке останется старый путь, а ожидаемое переименование не появится?

Перед настоящим коммитом просматривайте diff, особенно если переименование совмещено с логическими изменениями. Справочники: [git mv](https://git-scm.com/docs/git-mv), [git diff](https://git-scm.com/docs/git-diff), [git status](https://git-scm.com/docs/git-status).

`;
  junior.body += "\n\n" + explanation;
  lesson.body += "\n\n" + explanation;
})();
