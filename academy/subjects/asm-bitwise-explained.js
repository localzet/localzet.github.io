(function () {
  const id = "asm-bitwise";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const text = `## Восемь переключателей в одной коробке

Представьте панель с восемью лампочками. Каждая может гореть или не гореть. Вместо восьми отдельных чисел мы запишем их состояния в один байт: 1 значит включено, 0 — выключено. Вспомните [битовые веса](atlas:asm-binary): самая правая лампа имеет номер 0 и вес 1, следующая номер 1 и вес 2.

Маска — это число, чьи единицы отмечают биты, с которыми требуется работать. Для одного бита с номером k используем 1, сдвинутую на k разрядов влево.

- AND (И): 1 только если оба бита равны 1. Маска 00000111 оставляет младшие три бита.
- OR (ИЛИ): 1 если хотя бы один бит равен 1. Включает отмеченные маской биты.
- XOR (исключающее ИЛИ): 1 если биты различаются. Переключает отмеченные биты, не затрагивая остальные.
- NOT (НЕ): меняет каждый бит на противоположный в пределах размера операнда.

Пусть байт 00000101 обозначает две включённые лампочки. OR с 00000010 даёт 00000111. AND с 11111011 выключает лампочку номер 2: 00000011. XOR с 00000001 переключает лампочку номер 0: 00000010. TEST проверяет биты (ставит флаги как AND), но не изменяет исходное значение; за ним удобно выполнить [условный переход](atlas:asm-control-flow).

## Несколько полей в одном байте

В учебном датчике договоримся о формате сообщения: бит 7 — готовность, биты 6–4 — режим работы от 0 до 7, младшие четыре — номер датчика от 0 до 15. Это придуманное учебное соглашение, а не стандарт реального устройства.

В байте B6 hex (10110110) готовность = 1, режим = 3, номер = 6. Чтобы заменить режим на 5, выполним три действия:

1. AND с 10001111 (8F hex) обнуляет только биты 6–4, оставляя 86.
2. Число 5 сдвигаем влево на четыре: 50 hex.
3. OR объединяет 86 и 50, выходит D6. Готовность и номер не изменились.

Чтобы извлечь режим, сначала сдвигаем байт вправо на четыре, а затем оставляем AND с 7. Если подать режим 8, он не помещается в три бита; наша функция откажется, а не молча изменит соседнее поле.

![Учебный байт датчика B6 с тремя полями и замена режима на пять без изменения соседних битов](./assets/illustrations/asm-bit-fields.svg)

## Сдвиг и вращение — разные вещи

SHL заполняет освободившиеся младшие биты нулями. SHR делает то же со старшими битами при сдвиге вправо. SAR при сдвиге вправо копирует старший (знаковый) бит. ROR не теряет вытесненный младший бит, а переносит его в старший.

Например, для восьмибитного B1 hex (10110001) сдвиг SHR на 1 даёт 58 (01011000), SAR — D8 (11011000), ROR — D8 тоже, поскольку младший бит был 1. Для B0 hex ROR даёт 58, а SAR — D8: разные механизмы могут иногда давать одинаковый результат, но не всегда.

Арифметический SAR для отрицательного числа на 1 эквивалентен округлению вниз при делении на 2, а не округлению к нулю: −3 превращается в −2. В C целочисленное деление −3 / 2 даёт −1. Поэтому выбор инструкции зависит от требуемого смысла, а также от [размера регистра](atlas:asm-first).

## Практика: изменяем поле и проверяем все варианты

Linux x86-64 с GNU as и cc. Упражнение не требует сети, датчиков или специальных прав. Реальная функция ассемблера заменяет средние три бита, а C проверяет каждый из 256 байтов и каждый из восьми допустимых режимов. Дополнительно сравним три операции сдвига/вращения для двух фиксированных байтов.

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
cat > bits.s <<'ASM'
.intel_syntax noprefix
.global set_mode, shift_three
.section .text
set_mode:
    cmp edi, 255
    ja rejected
    cmp esi, 7
    ja rejected
    mov eax, edi
    and eax, 0x8f
    shl esi, 4
    or eax, esi
    ret
rejected:
    mov eax, -1
    ret

shift_three:
    mov eax, edi
    shr al, 1
    mov edx, edi
    sar dl, 1
    mov ecx, edi
    ror cl, 1
    movzx eax, al
    movzx edx, dl
    movzx ecx, cl
    shl edx, 8
    shl ecx, 16
    or eax, edx
    or eax, ecx
    ret
.section .note.GNU-stack,"",@progbits
ASM
cat > main.c <<'C'
#include <stdio.h>
extern int set_mode(unsigned byte, unsigned mode);
extern unsigned shift_three(unsigned byte);
int main(void) {
    for (unsigned byte = 0; byte < 256; ++byte) {
        for (unsigned mode = 0; mode < 8; ++mode) {
            /* Independent model: separate fields by arithmetic. */
            unsigned expected = (byte / 128) * 128
                              + mode * 16 + byte % 16;
            if (set_mode(byte, mode) != (int)expected) {
                fprintf(stderr, "FAIL: %u,%u\\n", byte, mode);
                return 1;
            }
        }
        if (set_mode(byte, 8) != -1) return 1;
        unsigned expected = byte / 2
             + ((byte / 2 + (byte >= 128 ? 128 : 0)) * 256)
             + ((byte / 2 + (byte % 2) * 128) * 65536);
        if (shift_three(byte) != expected) return 1;
    }
    if (set_mode(256, 1) != -1 || set_mode(0, (unsigned)-1) != -1)
        return 1;
    printf("B6 mode=5 -> %02X\\n", (unsigned)set_mode(0xb6, 5));
    const unsigned samples[] = {0xb1, 0xb0};
    for (unsigned i = 0; i < 2; ++i) {
        unsigned v = shift_three(samples[i]);
        printf("%02X: SHR=%02X SAR=%02X ROR=%02X\\n",
               samples[i], v & 255, (v >> 8) & 255, v >> 16);
    }
    puts("PASS: 2048 updates, 258 rejections, 256 shifts");
}
C
as --64 -o bits.o bits.s
cc -std=c11 -O2 -Wall -Wextra -Werror main.c bits.o -o demo
./demo
)
~~~

Ожидаемый вывод:

~~~text
B6 mode=5 -> D6
B1: SHR=58 SAR=D8 ROR=D8
B0: SHR=58 SAR=D8 ROR=58
PASS: 2048 updates, 258 rejections, 256 shifts
~~~

SET_MODE возвращает −1 при неподдерживаемом входе; успешный байт всегда от 0 до 255. SHIFT_THREE упаковывает три результата в отдельные байты одного 32-битного числа. Код C извлекает их с помощью тех же математических идей, но независимо проверяет их арифметической моделью. Попробуйте поменять маску 8F на 0F: готовность исчезнет, и тест обязательно остановится с FAIL. Верните правильную маску.

Первоисточник: [Intel SDM, том 2: AND, OR, XOR, TEST, SHL, SHR, SAR, ROR](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html).
`;
  junior.body = text;
  lesson.body = text + "\n## Дополнительные примеры NASM\n\nИспользуйте новую временную папку.\n\n" + lesson.body;
})();
