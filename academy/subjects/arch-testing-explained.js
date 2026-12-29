(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "arch-testing");
  const text = `## Как проверить не только формулу, но и работающую систему

Представьте библиотеку. Правило: книга может быть выдана только зарегистрированному читателю. Проверить, умеет ли библиотекарь отличать пустое имя от настоящего, недостаточно. Нужно ещё знать, что система не сохранит выдачу для несуществующего читателя, а запись переживёт закрытие и повторное открытие приложения.

- **Модульный тест** проверяет одно правило в изоляции. Например, срок выдачи должен быть положительным целым числом.
- **Интеграционный тест** проверяет границу между двумя настоящими компонентами: запросом приложения и базой данных. Именно так можно увидеть, включена ли проверка ссылок между таблицами.
- **Контрактный тест** задаёт согласованное поведение интерфейса с обеих сторон. Если клиент ожидает ошибку при неизвестном читателе, реализация обязана вернуть именно согласованную ошибку, а не произвольное падение.
- **Сквозной тест** (end-to-end, E2E) проходит реальный пользовательский путь: открыть приложение, выбрать книгу, подтвердить выдачу и увидеть её в списке. Такой тест проверяет больше границ, но обычно дороже.

![Четыре слоя проверки одной выдачи: предметное правило, настоящее хранилище, контракт интерфейса и пользовательский путь](./assets/illustrations/arch-test-boundaries.svg)

Модульный тест можно выполнить тысячи раз быстро. Он не обязан запускать браузер или базу данных. Но одинаковый зелёный цвет двух проверок не означает, что они доказали одно и то же.

## Опыт: правило проходит, а база всё равно ошибается

В SQLite внешний ключ связывает запись с существующей строкой другой таблицы. Включение поддержки внешних ключей задаётся для каждого подключения. Ошибка в настройке одного нового подключения способна сделать интеграцию некорректной, даже если отдельные тесты предметных функций успешны.

Ниже — один самодостаточный скрипт Python 3 со стандартной библиотекой. Каждая база создаётся в новом временном каталоге, сетевых запросов нет. Сначала проверим обе границы на двух вариантах подключения.

~~~python
from pathlib import Path
from sqlite3 import connect, IntegrityError
from tempfile import TemporaryDirectory
from contextlib import closing

def validate_days(days):
    if type(days) is not int or days < 1:
        raise ValueError('invalid days')
    return days

def open_db(path, enforce):
    db = connect(path)
    db.execute('PRAGMA foreign_keys = ON' if enforce
               else 'PRAGMA foreign_keys = OFF')
    return db

def issue(db, reader, days):
    try:
        with db:
            db.execute('INSERT INTO loans VALUES (?, ?)',
                       (reader, validate_days(days)))
        return 'issued'
    except IntegrityError:
        return 'unknown reader'

def real_boundary(path, enforce):
    with closing(open_db(path, enforce)) as db:
        with db:
            db.executescript("""
                CREATE TABLE readers (id INTEGER PRIMARY KEY);
                CREATE TABLE loans (
                    reader INTEGER NOT NULL REFERENCES readers(id),
                    days INTEGER NOT NULL CHECK(days > 0)
                );
                INSERT INTO readers VALUES (1);
            """)
        assert issue(db, 1, 7) == 'issued'

    # Новое подключение, как при следующем запросе приложения.
    with closing(open_db(path, enforce)) as db:
        result = issue(db, 99, 7)
        rows = db.execute(
            'SELECT reader, days FROM loans ORDER BY reader'
        ).fetchall()
        expected = ('unknown reader', [(1, 7)]) if enforce else (
            'issued', [(1, 7), (99, 7)])
        assert (result, rows) == expected, 'storage contract'
        print('guarded' if enforce else 'broken', result, rows)

assert validate_days(7) == 7
for bad in (0, -1, True, 1.5, '7'):
    try:
        validate_days(bad)
    except ValueError:
        continue
    raise AssertionError('unit rule')
print('unit: 6 cases passed')
with TemporaryDirectory() as d:
    real_boundary(Path(d) / 'broken.sqlite', False)
    real_boundary(Path(d) / 'guarded.sqlite', True)
~~~

Ожидаемый вывод:

~~~text
unit: 6 cases passed
broken issued [(1, 7), (99, 7)]
guarded unknown reader [(1, 7)]
~~~

Здесь намеренно показано ошибочное подключение, а не утверждается, что это правильное поведение библиотеки. Оба варианта используют одну и ту же проверенную функцию срока. Только проверка с настоящей БД отличает ложную выдачу от отказа. Закрытие и открытие базы дополнительно проверяет, что первая запись сохранилась.

В учебной схеме только одно возможное нарушение целостности при корректном сроке и типе идентификатора. В промышленном адаптере нельзя без разбора превращать все IntegrityError в «неизвестный читатель»: разные ограничения требуют разных доменных ошибок. Реальные тесты также должны проверять возвращаемые ошибки и устойчивость к отказам.

## Что проверять при изменении архитектуры

Если правило не зависит от ввода-вывода, тестируйте его быстро и отдельно. Для каждого внешнего адаптера добавьте общий набор контрактных сценариев и выполните их на реальной реализации. Затем короткие сквозные сценарии проверят, что маршруты, авторизация, настройки и интерфейс действительно связаны. Проверка SQLite не заменяет проверку используемой в продукте СУБД. Наша лаборатория не запускает HTTP, браузер и не доказывает безопасность или доступность всего сервиса.

Самостоятельная задача: поменяйте только ветку PRAGMA для защищённого варианта на OFF. Предскажите, какой тест сохранит зелёный результат и какой выявит нарушение. Затем восстановите правильную настройку. Разберите [контракты адаптеров](atlas:arch-contracts), [транзакции](atlas:arch-transactions) и [независимую проверку изменений](atlas:ai-quality).

Первоисточники: [SQLite — внешние ключи](https://www.sqlite.org/foreignkeys.html), [Python — unittest](https://docs.python.org/3/library/unittest.html), [Python — sqlite3](https://docs.python.org/3/library/sqlite3.html).
`;
  lesson.body = text + "\n## Другие приёмы тестирования\n\n" + lesson.body;
})();
