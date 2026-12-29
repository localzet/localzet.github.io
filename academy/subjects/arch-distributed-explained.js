(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "arch-distributed");
  const text = `## Куда исчез ответ?

Представьте школьный автомат, выдающий билеты на экскурсию. Вы нажали кнопку, но экран завис. Есть два разных случая: команда вообще не дошла до обработчика или билет уже выделен, а экран не получил подтверждение. Для человека оба случая выглядят одинаково. Нажатие второй раз может выдать ещё один билет.

В распределённой системе это обычная ситуация. Разные части программы работают в разных процессах или на разных машинах, а сеть между ними не гарантирует доставку, порядок и своевременность. Клиент может получить тайм-аут, хотя сервер уже успешно изменил состояние. Тайм-аут означает «ответ не получен вовремя», а не «операция отменена».

![Два пути потери сообщения: до выполнения и после фиксации результата; повторяется исходный ключ операции](./assets/illustrations/arch-retry-unknown.svg)

## Повторяем намерение, а не создаём новое

У операции есть два идентификатора. Идентификатор попытки пригодится для журналов и трассировки. Ключ идемпотентности обозначает одно намерение: выделить билет конкретному посетителю. При повторе запроса ключ намерения остаётся прежним.

- Первый запрос с новым ключом фиксирует изменение и результат.
- Повтор с прежним ключом и теми же параметрами возвращает сохранённый результат.
- Прежний ключ с другими параметрами отклоняется: это уже другое намерение.
- Ключи ограничены областью владельца и операции; один посетитель не должен получить чужой результат по совпавшему ключу.
- Если число попыток исчерпано, клиент сообщает «результат неизвестен», а затем выясняет статус по тому же ключу. Нельзя обещать отмену без подтверждения сервера.

В настоящем сервисе проверка ключа, уникальное ограничение, изменение состояния и сохранение ответа должны быть согласованы транзакцией; иначе два одновременных запроса могут оба решить, что они первые. Для внешнего эффекта, например отправки письма, одной локальной транзакции недостаточно: понадобятся [контракт внешнего сервиса](atlas:arch-contracts), идемпотентный потребитель или [outbox](atlas:arch-ddd). Срок хранения ключей тоже нужно определить в контракте: после удаления записи старый повтор вновь станет неотличим от новой операции.

## Практика: потеря до и после действия

Запустите пример в Python 3. Сеть здесь моделируется специально выбранными событиями, поэтому результаты воспроизводимы без сервера и случайных задержек. Счётчик обозначает число выданных билетов (от одного до трёх за операцию), результат — номер последнего из них. Словарь обозначает память одного последовательного обработчика; он не защищает от перезапуска, конкурентных запросов и потери данных.

~~~python
class Tickets:
    def __init__(self):
        self.counter = 0
        self.saved = {}

    def issue(self, owner, key, quantity):
        if type(quantity) is not int or not 1 <= quantity <= 3:
            raise ValueError('quantity must be 1..3')
        scoped_key = (owner, key)
        if scoped_key in self.saved:
            old_quantity, result = self.saved[scoped_key]
            if old_quantity != quantity:
                raise ValueError('key conflict')
            return result
        self.counter += quantity
        result = self.counter
        self.saved[scoped_key] = (quantity, result)
        return result

def transport(server, owner, key, loss):
    if loss == 'before':
        raise TimeoutError('request lost')
    result = server.issue(owner, key, 1)
    if loss == 'after':
        raise TimeoutError('response lost')
    return result

def retry(server, owner, key, losses, limit=3):
    attempts = 0
    for loss in losses[:limit]:
        attempts += 1
        try:
            return ('confirmed', transport(server, owner, key, loss), attempts)
        except TimeoutError:
            pass
    return ('unknown', None, attempts)

for name, losses, expected in [
    ('lost response', ['after', 'ok'], ('confirmed', 1, 2)),
    ('lost request', ['before', 'ok'], ('confirmed', 1, 2)),
    ('exhausted', ['after'] * 4, ('unknown', None, 3)),
    ('never received', ['before'] * 4, ('unknown', None, 3)),
]:
    server = Tickets()
    actual = retry(server, 'student-a', 'trip-01', losses)
    assert actual == expected, (name, actual)
    expected_count = 0 if name == 'never received' else 1
    assert server.counter == expected_count, (name, server.counter)
    # Запрашиваем статус в модели по исходной паре.
    saved = server.saved.get(('student-a', 'trip-01'))
    assert (saved is not None) == bool(expected_count), name
    print(name, actual[0], 'issued:', server.counter)

server = Tickets()
assert server.issue('student-a', 'trip-01', 1) == 1
assert server.issue('student-b', 'trip-01', 1) == 2, 'owner collision'
assert server.issue('student-a', 'trip-01', 1) == 1
try:
    server.issue('student-a', 'trip-01', 2)
except ValueError as error:
    assert str(error) == 'key conflict'
else:
    raise AssertionError('key conflict accepted')
assert server.counter == 2
print('PASS: owner scopes, repeat and conflict')
~~~

Результат:

~~~text
lost response confirmed issued: 1
lost request confirmed issued: 1
exhausted unknown issued: 1
never received unknown issued: 0
PASS: owner scopes, repeat and conflict
~~~

Обратите внимание на два последних сетевых сценария. В обоих клиент говорит «неизвестно», но реальное состояние сервера различается. Это не ошибка модели, а важная часть контракта. Попробуйте генерировать новый ключ каждой попытки: сценарий потерянного ответа обнаружит лишний билет. Уберите владельца из ключа хранилища: проверка двух посетителей выявит смешение результатов.

## Ограничиваем число повторов

В бою нужны ограничение общей длительности, максимум попыток, увеличение пауз между ними (backoff) с небольшим случайным разбросом (jitter) и классификация ошибок. Ошибку формата запроса или запрет доступа обычно не исправит повтор того же запроса. При перегрузке повторные запросы могут только ухудшить положение.

Если три слоя подряд каждый выполняет до трёх попыток, один исходный запрос способен вызвать до 27 попыток в самом глубоком сервисе. Поэтому согласуйте, какой слой повторяет вызов, как общий срок передаётся по цепочке, и наблюдайте число повторов, тайм-ауты и фактический итог операции. Метрики и трассы разобраны в [наблюдаемости](atlas:devops-observability).

Эта лаборатория не подтверждает отказоустойчивость реального кластера, атомарность БД или точную однократную доставку. Она проверяет смысл ответа клиента при потере сообщения и ограниченном повторе. Для следующего шага нужны конкурентное выполнение, устойчивое хранилище, тест перезапуска и измеренные дедлайны.

Первичные материалы: [AWS Builders’ Library — безопасные повторные запросы](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/), [ограничение повторов](https://docs.aws.amazon.com/wellarchitected/latest/framework/rel05-bp03.html).
`;
  lesson.body = text + "\n## Другие свойства распределённых систем\n\n" + lesson.body;
})();
