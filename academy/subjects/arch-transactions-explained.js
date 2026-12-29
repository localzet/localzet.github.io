(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "arch-transactions");
  const text = `## Один билет, два покупателя

На школьную экскурсию осталось одно свободное место. Два секретаря одновременно смотрят на список и оба видят единицу. Каждый решает выдать билет, и каждый записывает, что свободных мест теперь ноль. Итоговый остаток выглядит правильным, но билетов два. Это нарушение бизнес-правила, которое обычная проверка «остаток неотрицательный» не ловит.

База данных работает с командами, а приложение — с бизнес-операциями. Операция выдачи билета требует не только уменьшить остаток, но и записать, кому билет достался. Если вторая команда не выполнится, первая тоже должна отмениться.

- **Атомарность**: либо вся операция завершилась, либо изменения отменены.
- **Согласованность**: после подтверждения операция должна соблюдать ограничения и бизнес-инварианты. Последние следует проектировать и проверять, база не угадывает их.
- **Изоляция**: правила видимости и одновременного изменения данных разными транзакциями.
- **Долговечность**: подтверждённое изменение должно переживать предусмотренные отказные ситуации при корректных настройках хранения. Например, подтверждение в памяти без записи на устойчивый носитель ещё не является такой гарантией.

![Два заранее прочитанных остатка позволяют выдать два билета; условное обновление внутри транзакции позволяет только одному изменению пройти](./assets/illustrations/arch-last-ticket.svg)

## Опыт в настоящей SQLite, два подключения

Понадобится Python 3 со стандартным sqlite3. Скрипт создаёт временные базы, не использует серверы и не трогает настоящие данные. Два соединения заранее читают один остаток; затем последовательно воспроизводим запланированный порядок их операций. Это детерминированное воспроизведение опасного чередования, а не многопоточный нагрузочный тест.

~~~python
from pathlib import Path
from sqlite3 import connect, IntegrityError
from tempfile import TemporaryDirectory

def scenario(path, guarded):
    a = connect(path, isolation_level=None)
    b = connect(path, isolation_level=None)
    try:
        a.executescript("""
            CREATE TABLE stock (quantity INTEGER CHECK(quantity >= 0));
            INSERT INTO stock VALUES (1);
            CREATE TABLE sales (ticket TEXT PRIMARY KEY NOT NULL);
        """)
        before_a = a.execute('SELECT quantity FROM stock').fetchone()[0]
        before_b = b.execute('SELECT quantity FROM stock').fetchone()[0]
        assert before_a == before_b == 1

        def buy(db, ticket, previous):
            db.execute('BEGIN IMMEDIATE')
            try:
                if guarded:
                    change = db.execute(
                        'UPDATE stock SET quantity = quantity - 1 '
                        'WHERE quantity > 0'
                    )
                    if change.rowcount != 1:
                        db.execute('ROLLBACK')
                        return False
                else:
                    # Ошибка: используется старое значение из чтения.
                    db.execute('UPDATE stock SET quantity = ?', (previous - 1,))
                db.execute('INSERT INTO sales VALUES (?)', (ticket,))
                db.execute('COMMIT')
                return True
            except IntegrityError:
                db.execute('ROLLBACK')
                return False
            except Exception:
                db.execute('ROLLBACK')
                raise

        ok = [buy(a, 'A', before_a), buy(b, 'B', before_b)]
        quantity = a.execute('SELECT quantity FROM stock').fetchone()[0]
        sold = a.execute('SELECT COUNT(*) FROM sales').fetchone()[0]
        expected = (0, 1, [True, False]) if guarded else (0, 2, [True, True])
        assert (quantity, sold, ok) == expected, 'last ticket invariant'
        print('guarded' if guarded else 'stale', quantity, sold, ok)
        if guarded:
            # Новый билет, но повторный идентификатор A уже существует.
            a.execute('UPDATE stock SET quantity = 1')
            assert not buy(a, 'A', 1)
            assert b.execute('SELECT quantity FROM stock').fetchone()[0] == 1, 'rollback stock'
            assert b.execute('SELECT COUNT(*) FROM sales').fetchone()[0] == 1
            print('duplicate sale rolled back')
    finally:
        a.close()
        b.close()

with TemporaryDirectory() as d:
    scenario(Path(d) / 'stale.sqlite', False)
    scenario(Path(d) / 'guarded.sqlite', True)
~~~

Ожидаемый результат:

~~~text
stale 0 2 [True, True]
guarded 0 1 [True, False]
duplicate sale rolled back
~~~

Первая строка показывает реальный дефект на двух отдельных соединениях SQLite. Оба независимо прочитали единицу до начала покупки, затем оба записали ноль. Даже транзакция с блокировкой записи не исправит использование старого значения, прочитанного до неё. Во второй строке UPDATE проверяет актуальное состояние базы и возвращает число изменённых строк. Если строка не изменилась, билет не выдан. Третий опыт демонстрирует атомарность: остаток уменьшается, затем INSERT сталкивается с уже существующим ключом, транзакция целиком отменяется.

В упражнении бизнес-правило с одним остатком и единственной строкой; в реальной схеме понадобятся идентификатор товара, ограничения, проверка входа и обработка конфликтов/тайм-аутов.

## Что меняется в PostgreSQL и распределённых системах

SQLite допускает только одну записывающую транзакцию одновременно; BEGIN IMMEDIATE пытается заранее получить возможность записи. PostgreSQL использует другие механизмы, включая MVCC, блокировки строк и уровни изоляции. Нельзя считать опыт SQLite доказательством работы PostgreSQL при конкуренции: там нужно повторно проверить конкретную реализацию на нескольких соединениях. Изучите точное поведение целевой СУБД, отдельно протестируйте повтор всей транзакции при предусмотренных ошибках изоляции.

Транзакция БД также не может автоматически отменить выданный внешним сервисом билет или письмо. Для устойчивых внешних действий важны [предметные границы и outbox](atlas:arch-ddd), а также [повторы после потери ответа](atlas:arch-distributed).

Первоисточники: [SQLite — транзакции](https://www.sqlite.org/lang_transaction.html), [SQLite — изоляция](https://www.sqlite.org/isolation.html), [PostgreSQL — изоляция транзакций](https://www.postgresql.org/docs/current/transaction-iso.html).
`;
  lesson.body = text + "\n## Другие свойства транзакций\n\n" + lesson.body;
})();
