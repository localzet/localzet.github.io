(function () {
  const id = "asm-addressing";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const text = `## Номер ячейки и её содержимое

Представьте шкафчик с пронумерованными ящиками. Номер 12 — это не содержимое ящика 12. Если на карточке написан номер, его можно переписать, не открывая ящик. Адрес памяти работает похоже.

Память адресуется байтами. Четыре байта образуют 32-битное число (dword). В [главе о битах](atlas:asm-binary) мы уже выяснили, почему на x86 младший байт числа располагается первым.

Допустим, для примера регистр RDI содержит адрес 0x1000, а там расположен массив из трёх 32-битных чисел: 10, −7, 42. Это нарисованные адреса, не реальные указатели для запуска программы.

- MOV RAX, RDI копирует адрес как число. Память не читается.
- LEA RAX, [RDI + 8] вычисляет 0x1008. Ящик всё ещё закрыт.
- MOV EAX, [RDI + 8] читает четыре байта с 0x1008, получая 42.
- MOVSXD RAX, DWORD PTR [RDI + 4] читает четыре байта и расширяет знак до 64 бит. Результат −7, не большое положительное число.

LEA означает load effective address, то есть вычисление эффективного адреса. Несмотря на скобки, эта инструкция не обращается к памяти. Запись EAX, напротив, обнуляет верхние 32 бита RAX: если прочитать отрицательное 32-битное число обычным MOV в EAX, а затем трактовать весь RAX как int64, знак потеряется. Для такого преобразования есть MOVSXD.

![Массив из трёх чисел: базовый адрес, индекс и четыре байта на элемент; LEA возвращает адрес, MOV читает значение](./assets/illustrations/asm-array-address.svg)

## Как найти элемент по индексу

Эффективный адрес часто имеет вид base + index × scale + displacement. Base — начало массива, index — номер элемента с нуля, scale — размер шага (допустимы 1, 2, 4, 8), displacement — постоянное смещение в байтах. Для массива int32_t шаг равен четырём.

При индексе 2 получаем 0x1000 + 2 × 4 = 0x1008. Если перепутать масштаб и использовать 1 вместо 4, получим смещённый адрес, а не второй элемент. Даже если процессор допустит невыровненное чтение, результат окажется неправильным.

x86-64 не проверяет границы объекта за программиста. Доступ разрешается на уровне страниц виртуальной памяти, а массив может занимать лишь несколько байтов одной страницы. Поэтому чтение за границей не обязательно вызывает исключение. Почитайте [условные переходы](atlas:asm-control-flow): проверять индекс нужно до чтения.

## Практика: безопасный индекс в настоящей программе

Нужны Linux x86-64, GNU as и C-компилятор cc (если они уже установлены). В SysV ABI первые три аргумента передаются в RDI, RSI, RDX; подробнее в [главе о функциях](atlas:asm-functions). Передаём указатель, количество элементов и индекс. По договорённости результат имеет тип int64_t, а INT64_MIN зарезервирован для отказа, поскольку ни одно значение int32_t не может с ним совпасть.

~~~bash
(
set -eu
[ "$(uname -s)" = Linux ] && [ "$(uname -m)" = x86_64 ] || {
    echo 'Нужен Linux x86-64' >&2
    exit 1
}
command -v as >/dev/null
command -v cc >/dev/null
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cd "$work"
cat > read.s <<'ASM'
.intel_syntax noprefix
.global read_index
.section .text
read_index:
    test rdi, rdi
    jz rejected
    cmp rdx, rsi
    jae rejected
    lea rax, [rdi + rdx*4]
    movsxd rax, DWORD PTR [rax]
    ret
rejected:
    movabs rax, 0x8000000000000000
    ret
.section .note.GNU-stack,"",@progbits
ASM
cat > main.c <<'C'
#include <stdint.h>
#include <stddef.h>
#include <inttypes.h>
#include <stdio.h>
extern int64_t read_index(const int32_t *p, size_t count,
                          size_t index);
int main(void) {
    const int32_t a[] = {10, -7, 42, INT32_MIN};
    const size_t n = sizeof a / sizeof a[0];
    const struct {
        const int32_t *p;
        size_t count, index;
    } cases[] = {
        {a, n, 0}, {a, n, 1}, {a, n, 2}, {a, n, 3},
        {a, n, 4}, {a, n, (size_t)-1}, {a, 0, 0},
        {NULL, n, 0}, {NULL, 0, 0}
    };
    for (size_t i = 0; i < sizeof cases / sizeof cases[0]; ++i) {
        const int32_t *p = cases[i].p;
        size_t count = cases[i].count, index = cases[i].index;
        int64_t expected = p && index < count
                         ? p[index] : INT64_MIN;
        int64_t actual = read_index(p, count, index);
        if (actual != expected) {
            fprintf(stderr, "FAIL: case %zu\\n", i);
            return 1;
        }
        if (actual == INT64_MIN) printf("case %zu: rejected\\n", i);
        else printf("case %zu: %" PRId64 "\\n", i, actual);
    }
    puts("PASS: 9 cases");
    return 0;
}
C
as --64 -o read.o read.s
cc -std=c11 -O2 -Wall -Wextra -Werror main.c read.o -o demo
./demo
)
~~~

Ожидаемый результат:

~~~text
case 0: 10
case 1: -7
case 2: 42
case 3: -2147483648
case 4: rejected
case 5: rejected
case 6: rejected
case 7: rejected
case 8: rejected
PASS: 9 cases
~~~

Проверка TEST отсекает нулевой указатель. CMP и JAE отсекают индекс, который не меньше длины при интерпретации без знака (в том числе (size_t)-1 — очень большое беззнаковое число). LEA только после этих проверок вычисляет адрес. MOVSXD сохраняет знак. Контракт предполагает, что ненулевой указатель действительно обозначает действующий массив указанной длины; произвольный указатель или лживое значение count эта функция не проверяет.

Попробуйте заменить масштаб 4 на 1 в LEA. Здесь пробное чтение с неправильным масштабом всё ещё остаётся внутри выделенного массива, а независимая проверка C должна обнаружить неверный результат. Не удаляйте проверку границ и не пытайтесь читать произвольные адреса.

Первоисточники: [Intel SDM, том 2: MOV, LEA, MOVSXD](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html), [GNU as](https://sourceware.org/binutils/docs/as.html).
`;
  junior.body = text;
  lesson.body = text + "\n## Дополнительные примеры NASM и GDB\n\nИспользуйте отдельную новую временную папку для этих примеров.\n\n" + lesson.body;
})();
