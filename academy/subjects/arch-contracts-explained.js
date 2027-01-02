(function () {
  const id = "arch-contracts";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const text = `## Библиотека не обязана знать устройство компьютера библиотекаря

Представьте школьную запись на кружок. У стойки нужно назвать ученика и кружок, получить ответ «записан», «уже записан» или «мест нет». Библиотекарь может вести бумажный журнал или электронную таблицу. Для ученика процедура не должна внезапно измениться.

Контракт — это договор между частями программы: какие данные можно передать, что вернётся, когда операция считается успешной, какие ошибки ожидаемы и какие последствия она имеет. Интерфейс содержит имена операций и типы, но не все эти смысловые правила. Например, функция reserve(user, group) в обоих вариантах принимает две строки; однако если повторное нажатие кнопки занимает второе место, контракт нарушен даже при одинаковой сигнатуре.

## Разделение ответственности без кучи папок

- Входной адаптер: принимает запрос HTTP, CLI или кнопку интерфейса и приводит данные к понятной форме. Не решает бизнес-правило сам.
- Прикладной сценарий (use case): координирует действие и формулирует его ограничения. Превращает результат в понятный вызывающему коду контракт.
- Выходной порт: договор о том, что требуется от хранилища или другого внешнего ресурса.
- Выходной адаптер: реализация договора, например память или SQLite. Замена адаптера не обязана менять сценарий.

![Одна операция записи, два сменяемых адаптера и единая проверка контракта](./assets/illustrations/arch-reservation-contract.svg)

Это один из способов применять архитектуру портов и адаптеров. Он полезен там, где есть реальная изменяемость, независимые тесты или сложные правила. Не надо добавлять абстракцию только ради количества файлов. Сначала определите границы и наблюдаемое поведение.

## Опыт: запись на кружок и повторное нажатие кнопки

Договоримся: один учащийся занимает в конкретном кружке не более одного места. В учебной модели у каждого кружка ровно одно место. Повторный запрос того же ученика даже в уже заполненном кружке возвращает «already_reserved», а не «full». Пустой или нестроковый идентификатор не создаёт запись. Проверку существования кружка в настоящей системе необходимо добавить отдельно. Вместо проверки вместимости отдельным запросом с последующей записью выходной порт обязуется сделать это одной согласованной операцией.

Потребуется Python 3 со стандартным модулем sqlite3 (обычно входит в установку). Никаких внешних серверов. SQLite находится только в памяти, соединение закрывается после опыта. Два самостоятельных адаптера должны выполнить один и тот же контрактный набор.

~~~python
import sqlite3

def reserve(port, group, user):
    if not isinstance(group, str) or not isinstance(user, str):
        return 'invalid'
    if not group.strip() or not user.strip():
        return 'invalid'
    return port.try_reserve(group, user)

class Memory:
    def __init__(self):
        self.by_group = {}
    def try_reserve(self, group, user):
        previous = self.by_group.get(group)
        if previous == user:
            return 'already_reserved'
        if previous is not None:
            return 'full'
        self.by_group[group] = user
        return 'created'

class SQLite:
    def __init__(self):
        self.db = sqlite3.connect(':memory:', isolation_level=None)
        self.db.execute(
            'CREATE TABLE seats (grp TEXT PRIMARY KEY, usr TEXT NOT NULL)')
    def try_reserve(self, group, user):
        self.db.execute('BEGIN IMMEDIATE')
        try:
            row = self.db.execute(
                'SELECT usr FROM seats WHERE grp=?', (group,)).fetchone()
            if row:
                result = 'already_reserved' if row[0] == user else 'full'
            else:
                self.db.execute('INSERT INTO seats VALUES (?, ?)', (group, user))
                result = 'created'
            self.db.execute('COMMIT')
            return result
        except BaseException:
            self.db.execute('ROLLBACK')
            raise

def check_contract(port):
    cases = [
        ('robotics', '', 'invalid'),
        ('robotics', None, 'invalid'),
        ('   ', 'anna', 'invalid'),
        ('robotics', 'anna', 'created'),
        ('robotics', 'anna', 'already_reserved'),
        ('robotics', 'max', 'full'),
        ('chess', 'max', 'created'),
        ('chess', 'anna', 'full'),
        ('robotics', 'anna', 'already_reserved'),
    ]
    for group, user, expected in cases:
        actual = reserve(port, group, user)
        assert actual == expected, (group, user, actual, expected)
    print(f'{type(port).__name__}: {len(cases)} contract cases passed')

check_contract(Memory())
store = SQLite()
try:
    check_contract(store)
finally:
    store.db.close()
~~~

Ожидаемый результат:

~~~text
Memory: 9 contract cases passed
SQLite: 9 contract cases passed
~~~

Приложение не знает, как хранится запись. SQL не попадает в сценарий reserve. При удалении проверки повторной записи из адаптера Memory второй запрос даст full вместо already_reserved; контрактный тест обнаружит смену поведения, даже если сигнатура метода осталась прежней. Попробуйте самостоятельно, затем верните проверку.

## Что доказано и что ещё предстоит

Оба адаптера прошли последовательный тест в одном процессе. Вариант Memory не предназначен для многопоточной конкурентной записи. SQLite использует транзакцию с блокировкой записи и ограничение уникальности; конкретная конкуренция между несколькими соединениями, обработка busy/timeout и повтор запросов — отдельная интеграционная проверка. Модель не содержит аутентификации, разграничения прав или настоящего HTTP. Для реального кружка могут понадобиться отмена, несколько мест, срок регистрации и надёжное хранение. Это новые требования, а не бесплатные свойства архитектуры.

Стабильный контракт не обязательно совпадает с формой реализации. Если в следующей версии добавляется поле ответа, проверяйте потребителей: строгая схема может отклонить неожиданные поля. Если меняется смысл статуса, новое имя метода само по себе не спасает совместимость.

Первоисточник: [Alistair Cockburn — Hexagonal Architecture](https://alistair.cockburn.us/hexagonal-architecture/), [SQLite: транзакции](https://www.sqlite.org/lang_transaction.html), [Python sqlite3](https://docs.python.org/3/library/sqlite3.html). Продолжайте с [инженерной проверки изменений](atlas:ai-quality) и примерами архитектурных границ.
`;
  const migration = `## Мини-опыт: меняем схему БД, пока старая версия приложения ещё работает

Представьте школьный каталог, где название книги записывали в столбец title. Новый интерфейс хочет использовать имя display_name. Если сразу переименовать столбец, старая версия приложения, которая продолжает выполнять SELECT title, перестанет работать. Несколько экземпляров приложения могут обновляться не одновременно, а фоновые задания иногда продолжают выполнять старые запросы.

Одно решение называется expand–migrate–contract: сначала расширить схему совместимым изменением, затем переносить данные и версии кода, и только после выполнения условий убрать устаревшую часть. Это последовательность этапов, а не один универсальный SQL-скрипт. Удаление прежнего столбца осложняет откат, поэтому оно требует отдельного решения.

![Переход: старый title остаётся источником истины во время совместимости, после остановки старых писателей выполняется финальный перенос и проверка данных](./assets/illustrations/arch-expand-contract.svg)

- Expand: добавить новый nullable-столбец. Старые запросы, которые явно перечисляют столбцы, продолжают работать. Запросы INSERT без списка столбцов, SELECT * с фиксированным числом полей и строгие клиенты требуют отдельных проверок.
- Migrate: пока старые писатели меняют только title, именно он остаётся источником истины. Новая версия должна читать title и при записи поддерживать оба поля. Backfill — заполнение новых полей по уже существующим данным.
- Switch: остановить все старые писатели, включая задачи в очередях. Повторно заполнить новые поля из источника истины, проверить отсутствие несовпадений, затем переключить чтение. Временная схема должна сохранять возможность возврата к согласованной версии.
- Contract: после истечения периода отката и проверки всех потребителей можно удалить старое поле отдельной миграцией. В лаборатории ничего не удаляем.

Особенно опасная догадка — читать COALESCE(display_name, title) сразу после первого backfill. Если старая версия изменила title уже после заполнения display_name, последний не равен null, но содержит старое название. COALESCE выберет неактуальное значение. Это ошибка контракта, а не просто вопрос стиля SQL.

### Практика с двумя настоящими соединениями SQLite

Сохраните пример как migration_lab.py и выполните python3 migration_lab.py. Он создаёт собственную новую временную БД с искусственными строками каталога. Соединения old и new представляют две версии, выполняющие операции последовательно. Параллельная нагрузка, блокировки релизов, процедуры резервного копирования и ограничения конкретной СУБД здесь не проверяются.

~~~python
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory
from contextlib import closing

def compat_read(db, book_id):
    return db.execute(
        "SELECT title FROM books WHERE id = ?", (book_id,)
    ).fetchone()[0]

def finalize(db, old_writers_active):
    if old_writers_active:
        raise RuntimeError("old writers still active")
    with db:
        db.execute(
            "UPDATE books SET display_name = title WHERE display_name IS NOT title"
        )
        mismatch = db.execute(
            "SELECT count(*) FROM books WHERE display_name IS NOT title"
        ).fetchone()[0]
        if mismatch:
            raise RuntimeError("backfill incomplete")

with TemporaryDirectory() as tmp:
    path = Path(tmp) / "books.db"
    with closing(sqlite3.connect(path)) as old, closing(sqlite3.connect(path)) as new:
        with old:
            old.execute("CREATE TABLE books(id INTEGER PRIMARY KEY, title TEXT NOT NULL)")
            old.execute("INSERT INTO books(id, title) VALUES(1, 'Git')")
        with new:
            new.execute("ALTER TABLE books ADD COLUMN display_name TEXT")
            new.execute("UPDATE books SET display_name = title")

        # Старая версия всё ещё пишет в исходное поле.
        with old:
            old.execute("UPDATE books SET title = 'Git 2' WHERE id = 1")
            old.execute("INSERT INTO books(id, title) VALUES(2, 'Linux')")
        stale = new.execute(
            "SELECT COALESCE(display_name, title) FROM books WHERE id = 1"
        ).fetchone()[0]
        assert stale == "Git"
        assert compat_read(new, 1) == "Git 2"
        assert compat_read(new, 2) == "Linux"
        print("fallback stale:", stale)
        print("compatible:", compat_read(new, 1))

        # Новый писатель сохраняет старый договор.
        with new:
            new.execute(
                "UPDATE books SET title = ?, display_name = ? WHERE id = 2",
                ("Linux 2", "Linux 2")
            )
        assert compat_read(old, 2) == "Linux 2"

        try:
            finalize(new, True)
        except RuntimeError as error:
            assert str(error) == "old writers still active"
            print("switch refused: active old writer")
        else:
            raise AssertionError("switch accepted too early")

    # В опыте оба соединения закрылись; внешних писателей нет.
    with closing(sqlite3.connect(path)) as final:
        finalize(final, False)
        result = final.execute(
            "SELECT id, display_name FROM books ORDER BY id"
        ).fetchall()
        assert result == [(1, "Git 2"), (2, "Linux 2")]
        assert final.execute(
            "SELECT count(*) FROM books WHERE display_name IS NOT title"
        ).fetchone()[0] == 0
        print("switch:", result)
~~~

Ожидаемый вывод:

~~~text
fallback stale: Git
compatible: Git 2
switch refused: active old writer
switch: [(1, 'Git 2'), (2, 'Linux 2')]
~~~

В реальном развёртывании нельзя считать переданное булево значение доказательством отсутствия старых писателей. В опыте это модель условия допуска, а отсутствие других процессов обеспечено самим изолированным сценарием. На живой системе нужны подтверждённая версия всех экземпляров, остановка либо обновление фоновых задач, план на случай блокировок и проверка восстановления. Для SQLite инструкция with db управляет транзакцией, а closing закрывает соединение; это не одно действие.

Самопроверка: измените SELECT title в compat_read на SELECT COALESCE(display_name, title). В момент после старой записи вернётся неправильное имя. Затем восстановите код и замените условие финального переноса display_name IS NOT title на display_name IS NULL. Обновлённая первая строка не будет исправлена, и проверка остановит переключение.

Подробнее: [контроль транзакций](atlas:arch-transactions), [устойчивое развёртывание](atlas:devops-cicd), [проверки](atlas:arch-testing), [резервные копии](atlas:devops-backups). Первоисточники: [SQLite ALTER TABLE](https://sqlite.org/lang_altertable.html), [SQLite transactions](https://sqlite.org/lang_transaction.html), [Python sqlite3](https://docs.python.org/3/library/sqlite3.html).

`;
  junior.body = text + migration;
  lesson.body = text + "\n" + migration + "\n## Дополнительные архитектурные стили\n\n" + lesson.body;
})();
