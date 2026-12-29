(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "asm-instructions");
  const text = `## Инструкция — маленький договор с процессором

Когда вы читаете справочник, у каждой команды важно понять четыре вещи: какие данные она принимает, куда пишет результат, какие флаги меняет и что может сделать её недопустимой. Одна мнемоника бывает представлена разными кодировками. Например, MOV с регистром, числом или ячейкой памяти кодируется по-разному. Смотрите допустимые формы конкретной инструкции, а не только её название.

У обычного x86-64 две части синтаксиса Intel: назначение слева, источник справа. Так MOV RAX, RBX изменяет RAX, а не RBX. [Размер операнда](atlas:asm-first) определяет, сколько бит участвует. Для [адресации памяти](atlas:asm-addressing) квадратные скобки обозначают обращение к памяти, а LEA — вычисление адреса. Некоторые инструкции имеют неявные операнды (например, DIV использует пары регистров, зависящие от размера).

В [главе о флагах](atlas:asm-binary) мы уже выяснили, что процессор различает знаковое переполнение и беззнаковый перенос. В этой главе научимся использовать перенос как данные для следующей инструкции.

## Зачем нужны ADC и SBB

Представьте сложение столбиком 99 + 1. В младшем разряде 9 + 1 получается 0 с переносом единицы в старший. Затем 9 + перенос даёт второй 0 и новый перенос. Результат — 100.

В процессоре принцип тот же, только «цифра» может быть сразу 64-битным словом. Два 64-битных слова позволяют хранить одно беззнаковое 128-битное число. Младшее слово представляет остаток от деления на 2⁶⁴, старшее — число целых блоков по 2⁶⁴.

- ADD складывает младшие части и устанавливает CF, если сумма не помещается в их разрядность.
- ADC (add with carry) складывает старшие части и прибавляет старый CF. Новый CF показывает переполнение всего 128-битного результата.
- SUB вычитает младшую часть и устанавливает CF, если потребовался заём.
- SBB (subtract with borrow) вычитает старшую часть и предыдущий CF.

![Цепочка переноса от младшего 64-битного слова к старшему](./assets/illustrations/asm-carry-chain.svg)

Между ADD и ADC нельзя вставлять произвольную инструкцию, меняющую CF, иначе пропадёт перенос. MOV сохраняет арифметические флаги, XOR их меняет. Не заменяйте ADC на ADD. Даже если программа проходит тесты на маленьких числах, она может ошибаться на границе младшего слова.

## Практика: сложение 128 бит на обычных регистрах

Учебное упражнение для Linux x86-64 с GNU as и GNU-совместимым C-компилятором, поддерживающим расширение unsigned __int128. Реализация на ассемблере: два обычных сложения с переносом и сохранение двух частей в выделенный вызывающим кодом массив. Независимый эталон в C использует 128-битную арифметику; сложение беззнаковых чисел определено по модулю 2¹²⁸. Вне этого окружения пример может потребовать адаптации.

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
cat > wide.s <<'ASM'
.intel_syntax noprefix
.global add_words
.global sub_words
.section .text
add_words:
    add rdi, rdx
    adc rsi, rcx
    mov [r8], rdi
    mov [r8+8], rsi
    setc al
    movzx eax, al
    ret
sub_words:
    sub rdi, rdx
    sbb rsi, rcx
    mov [r8], rdi
    mov [r8+8], rsi
    setc al
    movzx eax, al
    ret
.section .note.GNU-stack,"",@progbits
ASM
cat > main.c <<'C'
#include <stdint.h>
#include <inttypes.h>
#include <stdio.h>
extern unsigned add_words(uint64_t a0, uint64_t a1,
                          uint64_t b0, uint64_t b1, uint64_t out[2]);
extern unsigned sub_words(uint64_t a0, uint64_t a1,
                          uint64_t b0, uint64_t b1, uint64_t out[2]);
typedef unsigned __int128 Wide;
int main(void) {
    const uint64_t v[] = {0, 1, 2, UINT64_MAX - 1, UINT64_MAX};
    unsigned checked = 0;
    for (unsigned i=0;i<5;i++) for (unsigned j=0;j<5;j++)
    for (unsigned k=0;k<5;k++) for (unsigned l=0;l<5;l++) {
        const Wide a = ((Wide)v[j]<<64) | v[i];
        const Wide b = ((Wide)v[l]<<64) | v[k];
        uint64_t out[2];
        unsigned carry = add_words(v[i], v[j], v[k], v[l], out);
        Wide actual = ((Wide)out[1]<<64) | out[0];
        if (actual != a+b || carry != (a+b<a)) {
            fputs("FAIL: ADD/ADC\\n",stderr); return 1;
        }
        unsigned borrow = sub_words(v[i], v[j], v[k], v[l], out);
        actual = ((Wide)out[1]<<64) | out[0];
        if (actual != a-b || borrow != (a<b)) {
            fputs("FAIL: SUB/SBB\\n",stderr); return 1;
        }
        ++checked;
    }
    printf("PASS: %u pairs, %u operations\\n", checked, checked*2);
}
C
as --64 -o wide.o wide.s
cc -std=c11 -O2 -Wall -Wextra -Werror main.c wide.o -o demo
./demo
)
~~~

Ожидаемый результат:

~~~text
PASS: 625 pairs, 1250 operations
~~~

В [SysV ABI](atlas:asm-functions) аргументы передаются в RDI, RSI, RDX, RCX и R8. R8 указывает на два 64-битных элемента результата. SETC записывает в AL один бит состояния CF, MOVZX расширяет этот байт до EAX, не меняя его значение. Возвращаемый unsigned равен 0 или 1. В C старшие/младшие части складываются в эталон без неоднозначности знака. Вся арифметика беззнаковая; никакого обещания для знаковых переполнений.

Проверьте себя: почему обычное ADD вместо ADC может ошибиться на входе (младшая часть = UINT64_MAX) + 1? Выполните локально замену только этой строки: тест должен вернуть FAIL. Верните правильный код. Аналогично замените SBB на SUB: тест обнаружит потерянный заём.

Другие семейства и правила чтения полной ISA ниже. Не пробуйте привилегированные или неподдерживаемые инструкции на основной системе. Источники: [Intel SDM, том 2: ADD, ADC, SUB, SBB, SETcc](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html) и [GCC — 128-bit Integers](https://gcc.gnu.org/onlinedocs/gcc/_005f_005fint128.html).
`;
  lesson.body = text + "\n" + lesson.body;
})();
