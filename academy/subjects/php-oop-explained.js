(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "php-oop");
  const junior = window.ATLAS_LEVELS.junior[lesson.id];
  const intro = String.raw`## Классы и объекты: школьная типография

Представьте школьный копировальный центр. Есть заказ на печать, правило скидки и расчёт цены. Если один огромный класс будет и принимать заказ, и печатать, и хранить данные, и отправлять уведомления, каждую перемену придётся вносить в него. Лучше разделить обязанности.

Класс — описание состояния и операций, объект — конкретный экземпляр. У двух экземпляров одного класса могут быть разные данные. Конструктор запускается при создании экземпляра через new; ему можно передать необходимые значения.

- public: метод или свойство доступны снаружи.
- private: доступ из самого класса; изменение состояния проходит через его методы.
- protected: доступ также из наследников. Используйте наследование осознанно.
- readonly: после инициализации свойство нельзя переназначить (это не обязательно делает все вложенные объекты неизменяемыми).
- final class: нельзя создать наследника этого класса.

Инкапсуляция означает не просто private. Например, объект «заказ» не должен принимать отрицательное количество страниц. Мы проверяем этот инвариант при создании вместо того, чтобы надеяться, что каждый вызывающий код сделает это правильно. Об этом подробнее в [главе об инвариантах](atlas:arch-ddd).

## Интерфейс и композиция

Интерфейс сообщает, какой метод обязуется предоставить реализация. Он не определяет, как устроена формула скидки. Два класса могут реализовать один интерфейс по-разному. При этом одинаковые типы параметров и результата сами по себе не доказывают смысловую совместимость: ограничения и наблюдаемое поведение проверяем тестами.

Композиция — один объект хранит ссылки на другие и использует их. Вместо того чтобы делать расчёт цены наследником калькулятора скидок, передадим калькулятор в конструктор. Это явное внедрение зависимости (dependency injection).

![Модуль расчёта использует интерфейс правила скидки](./assets/illustrations/php-oop-composition.svg)

Контейнер зависимостей фреймворка может создавать объекты за нас, но для этого примера не нужен: достаточно обычного new. Так предметная логика не зависит от HTTP, базы данных или конкретного фреймворка. [Порты и адаптеры](atlas:arch-contracts) — развитие той же идеи.

`;
  const lab = String.raw`## Практика: оценка стоимости печати

Сохраняем финансовые величины целыми числами в копейках, как обсуждали в [главе о типах](atlas:php-types). У заказа от 1 до 500 страниц; стоимость одной страницы 300 копеек. Это учебная модель, она не принимает платежи.

Сохраните в отдельный файл print.php и запустите php print.php:

~~~php
<?php
declare(strict_types=1);

final readonly class PrintOrder {
    public function __construct(public int $pages) {
        if ($pages < 1 || $pages > 500) {
            throw new InvalidArgumentException('Количество страниц вне диапазона');
        }
    }
}

interface DiscountPolicy {
    // Размер скидки в копейках, от нуля до исходной суммы.
    public function discount(int $subtotal): int;
}

final class RegularPrice implements DiscountPolicy {
    public function discount(int $subtotal): int {
        return 0;
    }
}

final class SchoolPrice implements DiscountPolicy {
    public function discount(int $subtotal): int {
        return intdiv($subtotal, 10);
    }
}

final class PrintQuote {
    public function __construct(private readonly DiscountPolicy $policy) {}

    public function total(PrintOrder $order): int {
        $subtotal = $order->pages * 300;
        $discount = $this->policy->discount($subtotal);
        if ($discount < 0 || $discount > $subtotal) {
            throw new LogicException('Некорректная скидка');
        }
        return $subtotal - $discount;
    }
}

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}

$ten = new PrintOrder(10);
$regular = new PrintQuote(new RegularPrice());
$school = new PrintQuote(new SchoolPrice());
check($regular->total($ten) === 3000, 'Обычная стоимость');
check($school->total($ten) === 2700, 'Школьная скидка');
check($school->total(new PrintOrder(1)) === 270, 'Одна страница');
check($school->total(new PrintOrder(500)) === 135000, '500 страниц');

foreach ([0, 501] as $pages) {
    try {
        new PrintOrder($pages);
        throw new RuntimeException('Принят неверный заказ');
    } catch (InvalidArgumentException $expected) {}
}

// Анонимный объект реализует тот же интерфейс для проверки границы.
$broken = new class implements DiscountPolicy {
    public function discount(int $subtotal): int {
        return $subtotal + 1;
    }
};
try {
    (new PrintQuote($broken))->total($ten);
    throw new RuntimeException('Принята неверная скидка');
} catch (LogicException $expected) {}

echo "Обычная цена: 3000\n";
echo "Школьная цена: 2700\n";
echo "Границы заказа: OK\n";
echo "Некорректная скидка: отказ\n";
~~~

Правило скидки и проверка заказа независимы. Можно заменить RegularPrice на SchoolPrice, не переписывая PrintQuote. Анонимный объект в конце имитирует некорректную реализацию интерфейса и показывает, что тип int ещё не гарантирует корректное значение.

Самопроверка: добавьте DiscountPolicy со скидкой в 200 копеек, но не больше суммы заказа. Напишите проверку обычного заказа, а затем подумайте, каким тестом обнаружить ошибку, при которой скидка становится отрицательной. Почему здесь композиция удобнее наследования? Как разнести классы по файлам с помощью [Composer и PSR-4](atlas:php-composer)?

Первоисточник: документация PHP по [классам и объектам](https://www.php.net/manual/en/language.oop5.php).
`;
  junior.body = intro + "\n## Первые объекты\n\n" + junior.body;
  lesson.body = intro + "\n" + lab + "\n## Дополнительная практика с классами\n\n" + lesson.body;
})();
