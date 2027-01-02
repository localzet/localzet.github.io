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
  lesson.body = text + "\n" + cacheLab + "\n## Другие инструменты анализа производительности\n\n" + lesson.body;
})();
