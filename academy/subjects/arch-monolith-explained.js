(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "arch-monolith");
  const text = `## Один школьный кабинет или отдельные здания?

Представьте школу, где библиотекарь выдаёт книги, секретарь записывает учеников в кружки, а бухгалтерия принимает оплату. Все находятся в одном здании, но каждый распоряжается своей частью работы. Чтобы записать ребёнка в кружок, секретарю не надо копировать чужой журнал: он задаёт понятный вопрос ответственному сотруднику.

В программе **модуль** — часть кода с собственной обязанностью и известным интерфейсом. Интерфейс — набор операций и обещаний об их результате, а не только красивое название папки. Например, каталог отвечает, сколько мест осталось, а регистрация не должна знать, в каком столбце таблицы каталог хранит этот остаток.

**Монолит** выпускается как одно приложение. Он может быть как хорошо организованным, так и запутанным. **Модульный монолит** выпускается одной единицей, но внутри соблюдаются ограничения на зависимости и ответственность за данные. **Микросервисы** выпускаются независимо, общаются через сетевые интерфейсы и обычно имеют собственные границы владения данными. Это не три ступени качества: удачный небольшой монолит лучше неудачной распределённой системы.

![Границы ответственности в модульном монолите: регистрация обращается к публичному каталогу, а не к его внутреннему хранилищу](./assets/illustrations/arch-module-boundary.svg)

## Как заметить нарушение границы

Если регистрация импортирует приватное хранилище каталога, изменение таблицы или формата данных может сломать регистрацию. Если же регистрация спрашивает только «есть ли свободное место?» через публичную функцию, внутреннее устройство каталога возможно изменить, не переписывая потребителей. Так работают [контракты](atlas:arch-contracts).

- Один процесс не означает одну огромную функцию. Модули можно разделять и тестировать без запуска отдельных серверов.
- Общая БД в монолите не отменяет владение данными. Чужой модуль не должен менять чужие таблицы в обход их правил.
- HTTP не устраняет связанность: совместное обновление схем, обязательный одновременный выпуск и циклы вызовов остаются проблемой.
- Если выносить границу в сеть, надо заново продумать [неизвестный результат и повторы](atlas:arch-distributed), авторизацию, версии контракта, мониторинг и восстановление.

## Опыт: нарушаем границу на маленькой программе

Понадобится Python 3, без установки библиотек. Скрипт создаёт четыре настоящих файла модулей во временной папке, запускает программу и проверяет статические импорты. База и сеть не нужны. Введите этот код в отдельный файл и запустите python3 имя_файла.py.

~~~python
import ast
import subprocess
import sys
import tempfile
from pathlib import Path

modules = {
    'main': 'from enrollment import can_join\\nprint(can_join(1), can_join(2))\\n',
    'enrollment': 'from catalog_api import remaining\\ndef can_join(group):\\n    return remaining(group) > 0\\n',
    'catalog_api': 'from catalog_storage import seats\\ndef remaining(group):\\n    return seats.get(group, 0)\\n',
    'catalog_storage': 'seats = {1: 2, 2: 0}\\n',
}
allowed = {
    'main': {'enrollment'},
    'enrollment': {'catalog_api'},
    'catalog_api': {'catalog_storage'},
    'catalog_storage': set(),
}

def violations(files):
    problems = []
    for name, source in files.items():
        for node in ast.walk(ast.parse(source)):
            if isinstance(node, ast.Import):
                targets = [a.name for a in node.names]
            elif isinstance(node, ast.ImportFrom):
                targets = [node.module]
            else:
                continue
            for target in targets:
                if target in files and target not in allowed[name]:
                    problems.append((name, target))
    return sorted(problems)

assert violations(modules) == []
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    for name, source in modules.items():
        (root / (name + '.py')).write_text(source, encoding='utf-8')
    result = subprocess.run(
        [sys.executable, '-E', '-s', '-B', str(root / 'main.py')],
        capture_output=True, text=True, timeout=5, check=True,
    )
    assert result.stdout.strip() == 'True False'
    print('working:', result.stdout.strip())

wrong = dict(modules)
wrong['enrollment'] += 'from catalog_storage import seats\\n'
assert violations(wrong) == [('enrollment', 'catalog_storage')], 'private import escaped'
print('private import rejected')

wrong = dict(modules)
wrong['catalog_storage'] += 'import enrollment\\n'
assert violations(wrong) == [('catalog_storage', 'enrollment')]
print('reverse dependency rejected')
~~~

Ожидаемый результат:

~~~text
working: True False
private import rejected
reverse dependency rejected
~~~

Первая проверка показывает, что запись на кружок с местами возможна, а на заполненный — нет. Вторая и третья выявляют архитектурную ошибку, даже если функциональная проверка не заметила бы лишний импорт. Обратная зависимость хранилища от регистрации создаёт цикл. Это небольшой учебный анализатор только для обычных абсолютных импортов этих четырёх модулей; он не защищает от динамических импортов, прямого доступа к БД, обхода через Python reflection или подмены файлов. Для большого проекта нужны правила архитектурного тестирования, проверка всех путей доступа к данным и интеграционные тесты.

## Когда стоит отделять сервис

Сначала определите, что именно требует независимого выпуска или масштабирования. Если каталог меняется раз в месяц, а регистрация каждый день, их можно постепенно развести. Если каждое изменение требует одной общей транзакции между ними, сетевое разделение может оказаться сложнее, чем внутренние модули. Переход оправдан измеримыми целями, а не количеством контейнеров. См. [архитектурные решения](atlas:arch-purpose) и [границы предметной области](atlas:arch-ddd).

Первичные материалы: [Python — модули](https://docs.python.org/3/tutorial/modules.html), [Python — AST](https://docs.python.org/3/library/ast.html).
`;
  lesson.body = text + "\n## Инженерное сравнение вариантов\n\n" + lesson.body;
})();
