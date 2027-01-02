(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "arch-performance");
  const text = `## Почему на перемене очередь растёт, хотя касса не сломалась?

Школьная столовая обслуживает двух учеников за минуту. Пока приходит не более двух, очередь успевает исчезать. Если в каждую минуту приходят три, один человек остаётся ждать, в следующую минуту к нему добавляется ещё один. Скорость кассира не уменьшилась, но время пребывания ученика в очереди растёт.

У приложения похожая проблема: запросы могут ждать свободное соединение с БД, поток, место в очереди или другой ограниченный ресурс.

- **Задержка (latency)**: время от подачи запроса до наблюдаемого результата, в том числе ожидание.
- **Пропускная способность (throughput)**: сколько операций завершается за секунду, минуту и т. п.
- **Насыщение (saturation)**: насколько ресурс приблизился к предельной ёмкости.
- **Хвост задержек**: сравнительно медленные запросы. Среднее может выглядеть приятно, хотя некоторые люди ждут неприемлемо долго.

Не путайте время работы кассира со временем от прихода ученика до получения еды. Добавление новых касс может помочь, но если все они ждут единственную плиту, ограничение останется.

![При одинаковом притоке очередь растёт при обслуживании двух заявок за такт; ограничение очереди возвращает часть запросов с отказом](./assets/illustrations/arch-queue-capacity.svg)

## Маленький опыт: перегрузка и ограничение очереди

Сравним две политики. В модели 4 такта приходят по 3 запроса, потом приток прекращается. Обработчик завершает до двух за такт, очередь FIFO обслуживается в порядке поступления. Во втором случае очередь имеет предел четыре записи **до обслуживания**; лишние запросы отвергаются, а не теряются незаметно. Такт — условная единица модели, а не измеренная секунда работы настоящего сервера.

~~~python
from collections import deque
from math import ceil

def run(arrivals, workers, limit=None):
    if workers < 1 or (limit is not None and limit < 1):
        raise ValueError('invalid capacity')
    queue = deque()
    latency = []
    rejected = peak = 0
    ticks = list(arrivals)
    for tick in range(len(ticks)):
        for _ in range(ticks[tick]):
            if limit is not None and len(queue) >= limit:
                rejected += 1
            else:
                queue.append(tick)
        peak = max(peak, len(queue))
        for _ in range(min(workers, len(queue))):
            start = queue.popleft()
            latency.append(tick - start + 1)
    assert not queue, 'observation ended before drain'
    assert len(latency) + rejected == sum(ticks), 'lost request'
    ordered = sorted(latency)
    p95 = ordered[ceil(len(ordered) * 0.95) - 1] if ordered else None
    return len(latency), rejected, peak, p95

load = [3, 3, 3, 3, 0, 0]
for name, workers, limit, expected in [
    ('unbounded', 2, None, (12, 0, 6, 3)),
    ('bounded', 2, 4, (10, 2, 4, 2)),
    ('extra capacity', 3, None, (12, 0, 3, 1)),
    ('no arrivals', 2, 4, (0, 0, 0, None)),
]:
    incoming = [0] * 6 if name == 'no arrivals' else load
    actual = run(incoming, workers, limit)
    assert actual == expected, (name, actual)
    print(name, *actual)
~~~

Результат: завершено, отвергнуто, максимальная длина очереди до обслуживания, p95 задержки в тактах.

~~~text
unbounded 12 0 6 3
bounded 10 2 4 2
extra capacity 12 0 3 1
no arrivals 0 0 0 None
~~~

В первом случае все двенадцать операций завершены, но некоторые ждут три такта. Во втором p95 успешно обработанных запросов улучшился, зато два человека получили отказ. Нельзя объявить систему лучше, измерив только p95 и скрыв долю отказов. Третья строка добавляет реальную ёмкость **в модели** и действительно улучшает оба результата. Если исходное узкое место осталось, добавление рабочих процессов не даст такого эффекта. При отсутствии запросов p95 не существует; ноль не является измеренной задержкой.

## Что делать на реальном сервере

- Ограничить количество одновременно выполняемых операций, очередь и общий срок обработки.
- При заполнении явно отказаться, если действие можно безопасно повторить. Для HTTP это может быть 429 при превышении лимита клиента или 503 при временной недоступности.
- Backpressure (обратное давление) предлагает источнику замедлиться; load shedding (ограничение нагрузки) сознательно отбрасывает или отвергает лишнюю работу. Это разные меры.
- Измерять входной поток, успешность, ошибки, длину и возраст очереди, задержку p95/p99, насыщение CPU, пула БД и диска. Сначала понять узкое место с помощью [наблюдаемости](atlas:devops-observability).
- Не превращать отказы в лавину повторов. Прочитайте [распределённые отказы](atlas:arch-distributed) и [SLO](atlas:devops-slo), чтобы договориться о бюджете задержек и ошибок.

Это детерминированная учебная симуляция, не нагрузочный тест и не доказательство конкретного p95 на реальном железе. Для измерения производительности понадобится изолированный стенд, репрезентативные данные, контролируемая интенсивность и длительность, а также учёт всех успешных и отклонённых операций.

Первоисточник: [Google SRE — обработка перегрузки](https://sre.google/sre-book/handling-overload/).
`;
  const cacheLab = `## Мини-опыт: быстрый ответ из кэша бывает устаревшим

В библиотеке рядом со стойкой лежит список часто запрашиваемых книг. Не нужно каждый раз идти в архив, если название уже есть в списке. Однако если книгу переименовали, краткий список может содержать прежнее название. Так работает локальный кэш: копия значения помогает сократить обращения к основному источнику, но возникает вопрос актуальности.

Cache-aside — модель, при которой приложение сначала обращается к кэшу, при отсутствии значения читает основной источник и добавляет результат в кэш. Hit — попадание в актуальную запись кэша, miss — отсутствие подходящей записи. Expiration (истечение срока хранения) и invalidation (явное исключение устаревшей записи) — разные способы заставить программу перечитать источник.

![При cache hit приложение отвечает из памяти, по истечении TTL читает SQLite, а после успешной записи в БД удаляет старую запись из кэша](./assets/illustrations/arch-cache-expiry.svg)

TTL (time to live) в этом учебном опыте обозначает время жизни записи с момента заполнения. Он не продлевается при каждом чтении. При ttl = 10 и заполнении в момент 0 значение допустимо до момента 10, но уже не в сам момент 10. Истечение проверяется по управляемой условной шкале времени; в реальной программе для измерения интервала жизни локального кэша полезно применять монотонные часы.

### Практика: кэш перед настоящим SQLite

Сохраните пример как cache_lab.py и выполните python3 cache_lab.py. Используется стандартная библиотека, временная БД с двумя вымышленными книгами и детерминированное условное время. Нет ожидания реальных секунд и сети, поэтому опыт легко повторить. Мы считаем обращения к основной БД, а не измеряем реальную задержку.

~~~python
import sqlite3
from pathlib import Path
from tempfile import TemporaryDirectory
from contextlib import closing

class Catalog:
    def __init__(self, db):
        self.db = db
        self.cache = {}
        self.reads = 0

    def get(self, book_id, now):
        hit = self.cache.get(book_id)
        if hit is not None and now < hit[1]:
            return hit[0]
        if hit is not None:
            del self.cache[book_id]

        self.reads += 1
        row = self.db.execute(
            "SELECT title FROM books WHERE id = ?", (book_id,)
        ).fetchone()
        if row is None:
            return None  # отсутствие не сохраняем в кэш
        self.cache[book_id] = (row[0], now + 10)
        return row[0]

    def rename(self, book_id, title):
        with self.db:
            row = self.db.execute(
                "UPDATE books SET title = ? WHERE id = ?", (title, book_id)
            )
            if row.rowcount != 1:
                raise KeyError(book_id)
        self.cache.pop(book_id, None)

with TemporaryDirectory() as tmp:
    path = Path(tmp) / "catalog.db"
    with closing(sqlite3.connect(path)) as db, closing(sqlite3.connect(path)) as source:
        with db:
            db.execute("CREATE TABLE books(id INTEGER PRIMARY KEY, title TEXT NOT NULL)")
            db.execute("INSERT INTO books VALUES(1, 'Atlas')")

        app = Catalog(db)
        assert app.get(1, 0) == "Atlas"
        assert app.get(1, 1) == "Atlas"
        assert app.reads == 1
        print("hit: only", app.reads, "source read")

        # Имитируем другое приложение, которое изменило БД.
        with source:
            source.execute("UPDATE books SET title = 'Atlas 2' WHERE id = 1")
        assert app.get(1, 9) == "Atlas"
        assert app.get(1, 10) == "Atlas 2"
        assert app.reads == 2
        print("expiry: refreshed at 10")

        app.rename(1, "Atlas 3")
        assert app.get(1, 11) == "Atlas 3"
        assert app.reads == 3
        print("write: cache invalidated")

        assert app.get(2, 11) is None
        with source:
            source.execute("INSERT INTO books VALUES(2, 'Python')")
        assert app.get(2, 12) == "Python"
        assert app.reads == 5
        print("not-found: not cached")
        print("total source reads:", app.reads)
~~~

Ожидаемый вывод:

~~~text
hit: only 1 source read
expiry: refreshed at 10
write: cache invalidated
not-found: not cached
total source reads: 5
~~~

Первые два обращения означают одно чтение основного источника и одно попадание в кэш. Изменение из другого соединения не посылает этому приложению уведомление, поэтому до истечения срока оно может возвращать устаревшее значение. Когда собственный метод rename успешно завершил транзакцию, он удаляет запись из кэша. Следующее чтение получает новое значение из БД.

Не воспринимайте пример как гарантию строгой согласованности нескольких экземпляров. Другой процесс может изменить БД между чтением и сохранением результата в кэше. При гонках, сбоях внешнего кэша или потере уведомления простое удаление не гарантирует, что всегда вернётся последняя версия. Для таких требований дополнительно выбирают механизмы согласования, версионирование, контроль конкурентности или не кэшируют критичные данные. Параллельность, отказ Redis и лимит размера здесь не моделируются; словарь учебного приложения не защищён от неограниченного роста.

Самопроверка: измените now < hit[1] на now <= hit[1], тогда на границе срока останется устаревшее значение. Затем верните строгое сравнение и удалите self.cache.pop(book_id, None) в rename — уже записанная в БД новая версия не окажется доступна до истечения срока. Обе мутации должны нарушить исходный договор.

Связанные темы: [DNS TTL](atlas:internet-dns), [контракты](atlas:arch-contracts), [распределённая работа](atlas:arch-distributed), [метрики](atlas:devops-observability). Для реального кэша сначала измерьте долю попаданий, длительность запросов, размер и стоимость устаревания, не увеличивайте TTL без проверки. Первоисточники: [Azure Architecture Center — Cache-aside](https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside), [SQLite transactions](https://sqlite.org/lang_transaction.html).

`;
  const queryLab = `## Мини-опыт: один запрос для списка и ещё по одному на каждую строку

В школьном журнале нужно показать три кружка и количество занятий в каждом. Можно один раз взять список кружков, а затем делать отдельный запрос за числом занятий каждого кружка. На трёх строках это четыре SQL-запроса, на ста строках — сто один. Отсюда название N+1: первый запрос получает N объектов, ещё N запросов — связанные с ними значения.

Проблема часто появляется при работе ORM (object-relational mapper — средство отображения объектов программы на записи БД): ленивое получение связанной коллекции может выполнить запрос, когда приложение обращается к свойству объекта. Сам факт использования ORM не означает N+1. Проверьте наблюдаемые обращения к БД. Часто помогают загрузка связанных данных порцией или агрегирование в одном запросе. Но оптимизация не должна менять смысл результата.

![N+1 выполняет четыре SELECT, общий LEFT JOIN и COUNT по ключу занятий сохраняют все три кружка одним SELECT](./assets/illustrations/arch-query-n-plus-one.svg)

Составляем отчёт, где кружок без занятий должен отобразиться с нулём. Обычный JOIN вернёт только строки, для которых есть соответствующая запись, а LEFT JOIN оставит и кружок без записей второй таблицы. В такой строке поле ID занятия будет NULL. COUNT(l.id) считает ненулевые значения ID занятий; COUNT(*) на этой объединённой таблице посчитает и строку без занятия, ошибочно показав 1.

### Практика: измеряем число реально выполненных запросов

Сохраните как query_lab.py и выполните python3 query_lab.py. Пример использует стандартный Python и реальную SQLite в оперативной памяти. Никаких внешних соединений или персональных данных. Наблюдатель SQL через set_trace_callback записывает выполненные выражения только в пределах специально подготовленных функций. Для нашего примера считаем выражения, начинающиеся с SELECT. В реальном приложении есть дополнительные источники выражений, триггеры и транзакционные команды; не переносите такой упрощённый классификатор на весь SQL без уточнений.

~~~python
import sqlite3
from contextlib import closing

def naive_report(db):
    courses = db.execute("SELECT id, title FROM courses ORDER BY id").fetchall()
    result = []
    for course_id, title in courses:
        count = db.execute(
            "SELECT count(*) FROM lessons WHERE course_id = ?",
            (course_id,)
        ).fetchone()[0]
        result.append((title, count))
    return result

def grouped_report(db):
    return db.execute(
        """SELECT c.title, COUNT(l.id)
           FROM courses AS c
           LEFT JOIN lessons AS l ON l.course_id = c.id
           GROUP BY c.id, c.title
           ORDER BY c.id"""
    ).fetchall()

def observe(db, fn):
    statements = []
    db.set_trace_callback(statements.append)
    try:
        result = fn(db)
    finally:
        db.set_trace_callback(None)
    selects = sum(sql.lstrip().upper().startswith("SELECT")
                  for sql in statements)
    return result, selects

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
      CREATE TABLE courses(id INTEGER PRIMARY KEY, title TEXT NOT NULL);
      CREATE TABLE lessons(id INTEGER PRIMARY KEY, course_id INTEGER NOT NULL);
      CREATE INDEX lessons_course ON lessons(course_id);
      INSERT INTO courses VALUES(1, 'Linux'), (2, 'Git'), (3, 'Python');
      INSERT INTO lessons VALUES(1, 1), (2, 1), (3, 2);
    """)
    expected = [("Linux", 2), ("Git", 1), ("Python", 0)]
    naive, n = observe(db, naive_report)
    grouped, m = observe(db, grouped_report)

    assert naive == expected
    assert grouped == expected
    assert n == 4
    assert m == 1
    print("report:", grouped)
    print("N+1:", n, "SELECT")
    print("grouped:", m, "SELECT")
~~~

Ожидаемый вывод:

~~~text
report: [('Linux', 2), ('Git', 1), ('Python', 0)]
N+1: 4 SELECT
grouped: 1 SELECT
~~~

Второй вариант действительно выполнил меньше SELECT, а результат совпал со старыми правилами. Это доказательство числа запросов на конкретном учебном наборе, не доказательство ускорения в четыре раза. Один большой JOIN может прочитать больше строк, породить повторения и увеличить использование памяти; объединение нескольких связей может потребовать отдельного агрегирования, иначе счётчик размножится. Если список большой, ограничьте страницу и исследуйте план [индексов](atlas:arch-indexes), прежде чем выбирать между JOIN, несколькими запросами с порциями ID и готовым агрегатом.

Для настоящего приложения смотрите число обращений на пользовательский сценарий, длительность и объём результата, проверяйте работу на пустых связях и больших выборках. Не записывайте весь SQL с пользовательскими параметрами в публичные логи: в запросах могут оказаться чувствительные данные. В нашем тесте только вымышленные названия, и observer не печатает SQL.

Самопроверка: в grouped_report замените LEFT JOIN на JOIN. Кружок Python пропадёт из результата. Верните LEFT JOIN, затем замените COUNT(l.id) на COUNT(*). Теперь кружок останется, но число занятий станет неправильным. Обе мутации должны быть обнаружены; меньшее число запросов не является достаточным критерием.

Связанные темы: [индексы и пагинация](atlas:arch-indexes), [контрактные проверки](atlas:arch-contracts), [наблюдаемость](atlas:devops-observability). Первоисточники: [SQLite SELECT и JOIN](https://www.sqlite.org/lang_select.html), [агрегатные функции SQLite](https://www.sqlite.org/lang_aggfunc.html), [Python sqlite3 trace callback](https://docs.python.org/3/library/sqlite3.html#sqlite3.Connection.set_trace_callback).

`;
  lesson.body = text + "\n" + cacheLab + "\n" + queryLab + "\n## Другие инструменты анализа производительности\n\n" + lesson.body;
})();
