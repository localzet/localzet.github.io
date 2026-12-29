(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "arch-ddd");
  const text = `## Один заказ — несколько разных представлений

Представьте школьную столовую, в которой ученик заранее заказывает обед. Кассиру важно, оплачен ли заказ, повару — что приготовить, а кладовщику — сколько осталось продуктов. Все трое произносят слово «заказ», но им нужны разные правила и сведения. Единая таблица на все случаи легко превращается в набор полей, смысл которых никто до конца не понимает.

DDD помогает сначала разобраться с предметной областью (доменом), а уже потом выбирать классы, таблицы и фреймворк. Общий язык — это согласованные термины и правила, которыми пользуются и разработчики, и люди, отвечающие за процесс. Граница их применимости называется bounded context: учёт оплаты не должен самостоятельно решать, что лежит на складе. Это логическая граница, а не указание обязательно запускать отдельный сервер.

## Что должно оставаться истинным

Инвариант — правило, которое обязано выполняться после каждой допустимой операции. Например, отменённый заказ нельзя оплатить, а оплаченному заказу нельзя повторно выставить оплату из-за повторного нажатия кнопки. Это не оформление интерфейса: проверка должна работать даже при запросе через API.

Сущность (entity) имеет идентичность: заказ №17 остаётся тем же заказом после изменения состояния. Объект-значение (value object) не требует отдельной личности: две денежные суммы по 100 копеек в одной валюте равны. Целое число минимальных денежных единиц позволяет не заносить в учебный расчёт погрешность двоичных дробей. В реальной модели нужны правила валюты, округления и допустимых сумм.

Агрегат объединяет связанные данные, изменение которых должно сохранять инварианты. Его корень — согласованная точка изменения. Для простого заказа это сам заказ; для заказа с позициями корень может проверять допустимость скидок и сумму позиций. Не превращайте все связанные таблицы в один огромный агрегат: сначала выясните, какие правила действительно требуют общей транзакции.

## Доставка события без потери факта оплаты

Когда заказ переходит в состояние paid, кухне нужно об этом узнать. Если сначала изменить базу, а потом отправить сообщение, приложение может остановиться между этими шагами. Если отправить сообщение до коммита, кухня может начать готовить неоплаченный заказ.

Transactional outbox сохраняет факт изменения и запись для будущей отправки в одной локальной транзакции. Коммит фиксирует оба изменения; откат отменяет оба. После этого отдельный доставщик читает подтверждённые записи. Он может повторить отправку после сбоя, поэтому получатель должен обрабатывать одинаковый идентификатор события без повторного эффекта.

![Граница агрегата заказа: состояние и событие сохраняются вместе, доставка и кухня находятся за границей транзакции](./assets/illustrations/arch-ddd-outbox.svg)

## Опыт: три состояния, один переход, настоящее SQLite

Понадобится Python 3 со стандартным sqlite3. Всё происходит в памяти, без сетевых сервисов и реальных платежей. Модель намеренно разделяет доменное решение (что разрешено) и сохранение (как обеспечить атомарность). В SQLite термин BEGIN IMMEDIATE начинает транзакцию записи; он не обещает бесконечное ожидание блокировки. В этой лаборатории только одно соединение.

~~~python
import sqlite3

def decide(state):
    if state == 'cancelled':
        return 'rejected'
    if state == 'paid':
        return 'already_paid'
    if state != 'pending':
        return 'invalid'
    return 'paid'

db = sqlite3.connect(':memory:', isolation_level=None)
db.executescript("""
CREATE TABLE orders (id INTEGER PRIMARY KEY, state TEXT NOT NULL);
CREATE TABLE outbox (id TEXT PRIMARY KEY, order_id INTEGER NOT NULL);
INSERT INTO orders VALUES (1,'pending'),(2,'cancelled'),(3,'pending');
""")

def pay(order_id, fail_before_outbox=False):
    db.execute('BEGIN IMMEDIATE')
    try:
        row = db.execute(
            'SELECT state FROM orders WHERE id=?', (order_id,)).fetchone()
        result = decide(row[0]) if row else 'not_found'
        if result == 'paid':
            db.execute("UPDATE orders SET state='paid' WHERE id=?",
                       (order_id,))
            if fail_before_outbox:
                raise RuntimeError('simulated outage')
            event_id = f'paid:{order_id}'
            db.execute('INSERT INTO outbox VALUES (?,?)',
                       (event_id, order_id))
        db.execute('COMMIT')
        return result
    except BaseException:
        if db.in_transaction:
            db.execute('ROLLBACK')
        raise

def snapshot():
    return (db.execute('SELECT * FROM orders ORDER BY id').fetchall(),
            db.execute('SELECT * FROM outbox ORDER BY id').fetchall())

try:
    before = snapshot()
    assert pay(2) == 'rejected', 'cancelled must be rejected'
    assert pay(404) == 'not_found'
    assert snapshot() == before
    print('PASS: rejected and unknown orders unchanged')

    try:
        pay(3, fail_before_outbox=True)
    except RuntimeError as error:
        assert str(error) == 'simulated outage'
    else:
        raise AssertionError('outage not simulated')
    assert snapshot() == before, 'outage must roll back both records'
    print('PASS: state and outbox rolled back')

    assert pay(1) == 'paid'
    committed = snapshot()
    assert pay(1) == 'already_paid'
    assert snapshot() == committed
    assert committed[0][0] == (1, 'paid')
    assert committed[1] == [('paid:1', 1)]
    print('PASS: committed once, repeat unchanged')

    assert pay(3) == 'paid'
    events = snapshot()[1]
    # Illustrate an idempotent consumer in memory only.
    kitchen = {}
    for event_id, order_id in events + events:
        kitchen.setdefault(event_id, order_id)
    assert sorted(kitchen.values()) == [1, 3]
    assert len(kitchen) == 2
    print('PASS: duplicate delivery, two distinct effects')
finally:
    db.close()
~~~

Ожидаемый результат:

~~~text
PASS: rejected and unknown orders unchanged
PASS: state and outbox rolled back
PASS: committed once, repeat unchanged
PASS: duplicate delivery, two distinct effects
~~~

Теперь попробуйте мысленно убрать проверку cancelled. Что произойдёт? Проверка отклонения обнаружит нарушение. Если убрать откат транзакции, сравнение состояния до и после имитированного сбоя тоже перестанет проходить. Именно эти ситуации ценнее одного успешного запроса.

## Что именно доказывает эксперимент

Доказано поведение небольшой однопроцессной модели и атомарность двух записей в реальной SQLite. Повторная доставка лишь имитируется. Для производственной системы нужны устойчивое хранилище обработанных событий, атомарность отметки обработки вместе с локальным эффектом, стратегия блокировок и повторов, а также реальные тесты сбоя доставщика и параллельных запросов.

Сравните этот пример с [контрактами портов и адаптеров](atlas:arch-contracts), а вопрос повторов и частичных отказов — с главой [распределённых систем](atlas:arch-distributed). Первичные технические материалы: [SQLite — транзакции](https://sqlite.org/lang_transaction.html), [AWS — паттерн transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html).
`;
  lesson.body = text + "\n## Дополнительные детали модели\n\n" + lesson.body;
})();
