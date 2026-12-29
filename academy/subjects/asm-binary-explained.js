(function () {
  const id = "asm-binary";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const introduction = `## Восемь выключателей

Представьте восемь лампочек. Каждую можно включить или выключить: это один бит. Но каждая имеет свой вес, как разряды обычного числа. Справа налево веса равны 1, 2, 4, 8, 16, 32, 64 и 128. Если включены лампочки 8, 4 и 1, получаем число 13.

~~~text
Вес:   128 64 32 16  8  4  2  1
Бит:     0  0  0  0  1  1  0  1
Сумма:                 8 +4   +1 = 13
~~~

Восьми битам соответствует один байт, у которого 256 возможных комбинаций: от 00000000 до 11111111. Длинные цепочки неудобно читать. Шестнадцатеричная система сокращает каждые четыре бита до одного символа: 0000 → 0, 1001 → 9, 1010 → A, 1111 → F. Поэтому 00001101 = 0x0D, а 11111111 = 0xFF.

## Почему 11111111 может быть и 255, и −1

Программа договаривается, как понимать байт. При беззнаковой записи все восемь весов положительны. В дополнительном коде старший разряд имеет вес −128, остальные позитивные. Тогда 11111111 = −128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = −1.

- Без знака: диапазон 0…255.
- Со знаком: диапазон −128…127.
- Сам набор восьми битов не меняется. Тип интерпретации выбирается программой. У процессора нет отдельной метки «отрицательное число» у каждого байта.

У 8-битного сложения остаются восемь младших битов результата. Девятый бит может выйти за границу. Например, 255 + 1 даёт 256, но в восьми битах остаётся 0. На x86 процессор после ADD выставляет CF (carry, беззнаковый перенос) и OF (overflow, знаковое переполнение) по разным условиям.

127 + 1 при восьми битах даёт 0x80. В беззнаковом мире это 128 и перенос не нужен. В знаковом мире это −128, хотя математическое ожидание +128 не помещается. Поэтому CF=0, OF=1. При 255 + 1 (или −1 + 1 на том же наборе битов) CF=1, OF=0.

![Битовые веса, две интерпретации байта и порядок четырёх байтов в памяти](./assets/illustrations/asm-bits-endian.svg)

## Адрес памяти не равен весу разряда

У каждой ячейки памяти есть адрес. Представим, что четырёхбайтовое число 0x12345678 начинается по адресу 0x1000. На x86-64 с little-endian младший байт 0x78 записывается первым, по самому маленькому адресу. На big-endian первым будет 0x12. Это порядок байтов целого числа, не изменение порядка цифр внутри байта.

~~~text
Адрес           0x1000  0x1001  0x1002  0x1003
little-endian       78      56      34      12
big-endian          12      34      56      78
~~~

Порядок нужен при чтении файлов и сетевых полей. Например, если байты 78 56 34 12 прочитать как big-endian, получится уже другое число, 0x78563412. Многие сетевые целочисленные поля имеют фиксированный big-endian, но нельзя распространять это правило на любой формат без его спецификации.

## Опыт на Python: числа и байты

Запустите код в Python 3. Он не создаёт файлов и одинаково работает на x86 и ARM. Сначала предскажите результат, затем сравните с выводом.

~~~python
value = 0x12345678
little = value.to_bytes(4, 'little')
big = value.to_bytes(4, 'big')
print(little.hex(' '), big.hex(' '))
print(hex(int.from_bytes(little, 'big')))
raw = bytes([255])
print(int.from_bytes(raw, 'big', signed=False),
      int.from_bytes(raw, 'big', signed=True))

def add8(a, b):
    total = a + b
    result = total & 0xFF
    cf = int(total > 0xFF)
    # Same input signs, different result sign.
    of = int(((a ^ result) & (b ^ result) & 0x80) != 0)
    return result, cf, of

for a, b in [(255, 1), (127, 1), (128, 128), (1, 2)]:
    result, cf, of = add8(a, b)
    print(f'{a}+{b}: {result:02x} CF={cf} OF={of}')
~~~

Ожидаемый вывод:

~~~text
78 56 34 12 12 34 56 78
0x78563412
255 -1
255+1: 00 CF=1 OF=0
127+1: 80 CF=0 OF=1
128+128: 00 CF=1 OF=1
1+2: 03 CF=0 OF=0
~~~

Это программная модель 8-битного ADD для аргументов от 0 до 255. В Python целые числа могут расти без фиксированного восьмибитного размера; поэтому маска 0xFF нужна специально. В языках с фиксированным типом правила переполнения зависят от языка: например, signed overflow в C не обязан вести себя как аппаратный ADD. Следующий опыт читает именно аппаратные флаги x86.

`;

  const native = `## Middle: проверяем флаги настоящим ассемблером

Нужны Linux x86-64, GNU-compatible C compiler и GNU assembler. Проверяем uname -m и cc --version. Если архитектура другая или компилятор не установлен, этот практикум пропускаем, а опыт Python всё ещё работает.

[Соглашение вызова SysV AMD64](atlas:asm-functions) задаёт, где функция получает аргументы и возвращает результат. В данном конкретном примере младшие байты первых двух целочисленных регистров аргументов — DIL и SIL. Возвращаем упакованные байт результата и два флага в EAX. Не нужно пока заучивать все регистры: важно увидеть, как ADD, SETC и SETO работают с одним и тем же результатом.

Скопируйте блок в shell. Он создаёт уникальный временный каталог, компилирует только учебную программу, запускает её и удаляет именно этот каталог. Нет sudo, установки пакетов или записи в существующий проект.

~~~bash
set -eu
[ "$(uname -s)" = Linux ] && [ "$(uname -m)" = x86_64 ] || {
  echo "Requires Linux x86-64"; exit 1;
}
command -v cc >/dev/null || { echo "Compiler unavailable"; exit 1; }
d=$(mktemp -d)
trap 'rm -rf -- "$d"' EXIT
cat > "$d/add8.S" <<'ASM'
.intel_syntax noprefix
.text
.global add8_flags
.type add8_flags, @function
add8_flags:
    xor eax, eax
    add dil, sil
    setc al
    seto dl
    movzx edx, dl
    shl edx, 1
    or eax, edx
    movzx edx, dil
    shl edx, 8
    or eax, edx
    ret
.size add8_flags, .-add8_flags
.section .note.GNU-stack,"",@progbits
ASM
cat > "$d/main.c" <<'C'
#include <stdint.h>
#include <stdio.h>
extern unsigned add8_flags(uint8_t a, uint8_t b);
int main(void) {
    const unsigned pairs[][2] = {{255,1},{127,1},{128,128},{1,2}};
    for (unsigned i=0; i<4; i++) {
        unsigned a=pairs[i][0], b=pairs[i][1];
        unsigned v=add8_flags((uint8_t)a,(uint8_t)b);
        printf("%u+%u: %02x CF=%u OF=%u\\n",
            a,b,(v >> 8) & 255u,v & 1u,(v >> 1) & 1u);
    }
    return 0;
}
C
cc -Wall -Wextra -Werror "$d/main.c" "$d/add8.S" -o "$d/probe"
"$d/probe"
~~~

Четыре строки должны совпасть с последними четырьмя строками опыта Python. Здесь действительно исполняется инструкция ADD, а не только модель: SETC записывает перенос в младший байт AL, SETO записывает знаковое переполнение в DL. Только потом SHL/OR упаковывают уже сохранённые флаги; сами эти инструкции тоже меняют флаги, поэтому порядок сохранения важен. Старшие биты аргументов не используются. Секция .note.GNU-stack не требует исполняемого стека.

Дальше флаги используются для [условий и циклов](atlas:asm-control-flow). Попробуйте пары 0 + 0, 128 + 1 и 254 + 2. Предскажите оба флага независимо. Сопоставьте фактический вывод с Python, не путайте программную модель с измерением машины.

Источники: [Intel Software Developer Manuals](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html) (ADD, SETcc, RFLAGS), [GNU assembler](https://www.sourceware.org/binutils/docs/as.html), [Python — встроенные числовые типы](https://docs.python.org/3/library/stdtypes.html#int.to_bytes).

`;

  junior.body = introduction + junior.body;
  // Replace the former shared /tmp filename exercise with the isolated examples.
  const old = /## Практика: исследуем байты[\s\S]*?(?=## Проверочные задачи)/;
  if (!old.test(lesson.body)) throw new Error("Missing asm binary practice");
  lesson.body = introduction + native + lesson.body.replace(old, "");
})();
