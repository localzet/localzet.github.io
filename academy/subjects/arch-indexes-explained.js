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
  lesson.body = text + "\n## Исследование индексов в PostgreSQL\n\n" + lesson.body;
})();
