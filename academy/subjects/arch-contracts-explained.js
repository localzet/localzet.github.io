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
  junior.body = text;
  lesson.body = text + "\n## Дополнительные архитектурные стили\n\n" + lesson.body;
})();
