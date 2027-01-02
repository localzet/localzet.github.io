(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "arch-indexes");
  const text = `## Как библиотека находит книгу по каталогу

Представьте тысячи книг на полках. Можно проверить каждую обложку в поисках автора. Другой вариант — отдельный каталог: в нём фамилии расположены в известном порядке, а возле каждой указано, где лежит книга. По каталогу легче найти несколько подходящих книг, зато при поступлении новой книги нужно обновить ещё и каталог.

Таблица базы данных хранит записи. Индекс хранит ключи и сведения, позволяющие добраться до соответствующих записей. Часто это дерево, страницы которого содержат упорядоченные ключи. Чтобы найти ключ, база выбирает ветвь на каждом уровне, пока не доберётся до нужных записей. Дерево остаётся сбалансированным при вставках и удалениях; поддержание этой структуры занимает ресурсы.

![Сканирование всей таблицы и поиск через дерево с указателями на записи](./assets/illustrations/arch-index-search.svg)

Если индекс построен по паре (группа, номер), ключи упорядочены сначала по группе, затем по номеру внутри группы. Это помогает найти записи конкретной группы и диапазон номеров в ней. Поиск только по номеру может оказаться менее удобным; конкретная СУБД иногда применяет дополнительные стратегии. Не превращайте правило левого префикса в абсолютный запрет на использование индекса.

- **Селективность** — насколько хорошо условие отбирает небольшую долю записей. Чем больше строк нужно вернуть, тем меньше может быть выгода от отдельных обращений по индексу.
- **Составной индекс** содержит упорядоченную комбинацию нескольких столбцов.
- **Покрывающий индекс** содержит данные, достаточные для ответа на запрос без отдельного чтения строк там, где это допускает СУБД и её состояние.
- **Уникальный индекс** дополнительно запрещает недопустимые повторения ключа согласно семантике базы.
- **Планировщик** выбирает стратегию выполнения запроса, оценивая стоимость вариантов с учётом статистики и доступных структур.

## Опыт на настоящей SQLite

Понадобится Python 3 со стандартным sqlite3. Всё происходит в памяти, не нужен сервер и ничего не записывается в ваши базы. Возьмём 5000 синтетических книг. Для группы 17 номера 10, 11 и 12 должны дать ровно три записи независимо от выбранного способа поиска.

~~~python
from sqlite3 import connect, IntegrityError
from contextlib import closing

with closing(connect(':memory:')) as db:
    db.execute('CREATE TABLE books ('
               'id INTEGER PRIMARY KEY, shelf INTEGER NOT NULL, '
               'slot INTEGER NOT NULL, title TEXT NOT NULL)')
    db.executemany('INSERT INTO books VALUES (?, ?, ?, ?)', [
        (s * 50 + n + 1, s, n, f'Book {s}/{n}')
        for s in range(100) for n in range(50)
    ])
    db.commit()

    tail = ' WHERE shelf = ? AND slot BETWEEN ? AND ? ORDER BY slot'
    args = (17, 10, 12)
    plain = 'SELECT title FROM books' + tail
    expected = [('Book 17/10',), ('Book 17/11',), ('Book 17/12',)]
    before = db.execute(plain, args).fetchall()
    scan = db.execute('EXPLAIN QUERY PLAN ' + plain, args).fetchall()
    assert before == expected, 'result contract'
    assert any('SCAN books' in row[3] for row in scan), 'table scan'
    print('before: table scan, 3 results')

    db.execute('CREATE UNIQUE INDEX shelf_slot ON books(shelf, slot)')
    db.execute('ANALYZE')
    # INDEXED BY требует использовать этот индекс в учебном запросе.
    forced = 'SELECT title FROM books INDEXED BY shelf_slot' + tail
    after = db.execute(forced, args).fetchall()
    plan = db.execute('EXPLAIN QUERY PLAN ' + forced, args).fetchall()
    assert after == before, 'indexed result contract'
    assert any('SEARCH' in row[3] and 'shelf_slot' in row[3]
               for row in plan), 'indexed search'
    assert db.execute(plain, args).fetchall() == expected
    print('after: indexed search, same 3 results')

    try:
        with db:
            db.execute('INSERT INTO books VALUES (?, ?, ?, ?)',
                       (6000, 17, 10, 'Duplicate'))
    except IntegrityError:
        print('duplicate key rejected')
    else:
        raise AssertionError('unique constraint')
    assert db.execute('SELECT COUNT(*) FROM books').fetchone()[0] == 5000
~~~

Ожидаемый вывод:

~~~text
before: table scan, 3 results
after: indexed search, same 3 results
duplicate key rejected
~~~

EXPLAIN QUERY PLAN показывает выбранную стратегию SQLite; в поле detail ищем SCAN или SEARCH, не время в миллисекундах. Этот формат диагностического вывода может меняться между версиями SQLite. INDEXED BY здесь нужен для учебной проверки конкретного индекса, а не для принудительного управления планом во всех приложениях. Обычный запрос также выполняется после создания индекса без подсказки. Убедитесь самостоятельно, какой план он выбирает, убрав INDEXED BY из EXPLAIN. Это настоящий эксперимент с индексом и ограничением, но не измерение ускорения и не проверка PostgreSQL.

## Цена индекса и инженерное решение

Добавляя индекс, мы увеличиваем расход места, нагрузку на запись и обслуживание структуры. Не стоит автоматически индексировать все поля. Сначала берут реальные частые запросы, выясняют их условия и сортировку, измеряют на репрезентативных данных и смотрят план. После изменения сравнивают не только скорость чтения, но также запись, объём хранения и корректность результатов. Уникальность — самостоятельное требование к целостности, а не просто оптимизация.

Самостоятельная задача: замените CREATE UNIQUE INDEX на CREATE INDEX, сохранив имя, затем запустите опыт. Какой поиск продолжит работать и какая проверка упадёт? После верните исходный вариант. Связанные темы: [транзакции](atlas:arch-transactions), [границы тестирования](atlas:arch-testing), [производительность системы](atlas:arch-performance).

Первоисточники: [SQLite — планировщик](https://www.sqlite.org/queryplanner.html), [SQLite — EXPLAIN QUERY PLAN](https://www.sqlite.org/eqp.html), [PostgreSQL — составные индексы](https://www.postgresql.org/docs/current/indexes-multicolumn.html).
`;
  const paging = `## Мини-опыт: почему таблица повторяет строки на следующей странице

Представьте список заявок на школьную выставку, отсортированный по баллам. На первой странице показали две заявки, а затем кто-то добавил новую запись с меньшим баллом. Номера видимых строк сдвинулись. Если второй запрос просто пропускает первые две строки, он может вернуть заявку, которую пользователь уже видел.

Пагинация — получение списка небольшими порциями вместо отправки всех строк. OFFSET означает «пропусти указанное число строк». Cursor, или курсор продолжения, указывает на место относительно последнего уже полученного ключа. Keyset-пагинация использует условие сравнения с ключом, а не количество пропущенных строк.

![Вставка перед первой страницей сдвигает OFFSET, но курсор (балл, ID) продолжает после известной пары](./assets/illustrations/arch-pagination-keyset.svg)

Чтобы порядок был однозначным, одного балла недостаточно: две заявки могут получить одинаковый балл. Сортируем по (score, id), где id уникален, оба поля не null. Восходящий курсор содержит эту пару из последней строки. На следующей странице используем строгое сравнение WHERE (score, id) > (?, ?) и тот же ORDER BY score, id. Это сравнение пар по лексикографическому порядку: сначала балл, при равенстве — ID. Например, (10, 3) больше (10, 2).

### Практика с настоящей SQLite

Сохраните файл как paging_lab.py и выполните python3 paging_lab.py. Используется стандартная библиотека и собственная новая временная БД. Два соединения выполняют операции последовательно: читающее приложение получает страницу, другое соединение добавляет строчку, затем первое продолжает чтение. Никаких внешних таблиц, данных или серверов.

~~~python
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory
from contextlib import closing

def offset_page(db, skip):
    return db.execute(
        "SELECT id, score FROM entries ORDER BY score, id LIMIT 2 OFFSET ?",
        (skip,)
    ).fetchall()

def after_page(db, cursor):
    last_id, last_score = cursor
    return db.execute(
        """SELECT id, score FROM entries
           WHERE (score, id) > (?, ?)
           ORDER BY score, id LIMIT 2""",
        (last_score, last_id)
    ).fetchall()

def ids(page):
    return [item[0] for item in page]

with TemporaryDirectory() as tmp:
    path = Path(tmp) / "entries.db"
    with closing(sqlite3.connect(path)) as read, closing(sqlite3.connect(path)) as writer:
        with writer:
            writer.execute(
                "CREATE TABLE entries(id INTEGER PRIMARY KEY, score INTEGER NOT NULL)"
            )
            writer.executemany("INSERT INTO entries VALUES(?, ?)",
                               [(1, 10), (2, 10), (3, 10), (4, 20), (5, 30)])
            writer.execute("CREATE INDEX entries_order ON entries(score, id)")

        first = offset_page(read, 0)
        assert ids(first) == [1, 2]

        with writer:
            writer.execute("INSERT INTO entries VALUES(6, 5)")

        shifted = offset_page(read, 2)
        assert ids(shifted) == [2, 3]
        assert set(ids(first)) & set(ids(shifted)) == {2}

        second = after_page(read, first[-1])
        assert ids(second) == [3, 4]
        third = after_page(read, second[-1])
        assert ids(third) == [5]
        assert after_page(read, third[-1]) == []

        combined = ids(first + second + third)
        assert combined == [1, 2, 3, 4, 5]
        print("first:", ids(first))
        print("offset after insert:", ids(shifted))
        print("cursor pages:", ids(second), ids(third))
        print("cursor result:", combined)
~~~

Ожидаемый вывод:

~~~text
first: [1, 2]
offset after insert: [2, 3]
cursor pages: [3, 4] [5]
cursor result: [1, 2, 3, 4, 5]
~~~

Страница OFFSET повторила заявку 2, поскольку новая заявка 6 оказалась раньше уже просмотренных. Курсор продолжил после (10, 2) и сохранил заявку 3 с тем же баллом. Важное ограничение: новая заявка 6 в результат нашего прохода не попала, потому что она находится до курсора. При изменении сортировочных значений уже просмотренные записи могут перемещаться. Курсор сам по себе не даёт обещания неизменяемого снимка данных: если бизнесу нужен единый снимок, фиксируйте соответствующий режим чтения или версию набора отдельно.

На большой таблице сравнение по ключу может помочь использовать индекс без чтения всех пропускаемых строк. SQLite описывает этот эффект в официальном примере scrolling window. Составной индекс согласован с порядком поиска, но это не измерение ускорения: сравните планы и фактическую нагрузку на репрезентативных данных. OFFSET остаётся удобным, например для небольшого стабильного списка и перехода к конкретному номеру страницы.

Самопроверка: измените строгое сравнение > на >=. Первая строка следующей страницы продублирует прежнюю. Затем верните > и замените сравнение пары на score > ? AND id > ?: строка 3 с равным баллом потеряется. В обеих ситуациях исходный договор должен быть нарушен и тест упадёт.

Связанные темы: [контракты и совместимость](atlas:arch-contracts), [согласованность транзакций](atlas:arch-transactions), [производительность](atlas:arch-performance), [проверка границ](atlas:arch-testing). Первоисточники: [SQLite Row Values: scrolling window](https://www.sqlite.org/rowvalue.html#scrolling_window_queries), [SQLite SELECT, ORDER BY и LIMIT](https://www.sqlite.org/lang_select.html), [PostgreSQL LIMIT и OFFSET](https://www.postgresql.org/docs/current/queries-limit.html).

`;
  lesson.body = text + "\n" + paging + "\n## Исследование индексов в PostgreSQL\n\n" + lesson.body;
})();
