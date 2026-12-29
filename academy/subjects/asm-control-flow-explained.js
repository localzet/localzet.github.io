(function () {
  const id = "asm-control-flow";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const text = `## Как процессор выбирает дорогу

Представьте развилку в коридоре. Табличка гласит: если в коробке нет деталей, идите к выходу; иначе берите одну деталь и возвращайтесь к проверке. В программе это условные переходы. По умолчанию CPU читает следующую инструкцию, а JMP просто меняет адрес выполнения. Jcc меняет его только при указанном условии.

CMP A, B сравнивает два числа: вычисляет A − B для флагов, но не записывает разность поверх A или B. TEST A, A вычисляет побитовое И для флагов и тоже не меняет A. Так можно определить, равно ли значение нулю, не уничтожая его.

В [главе о битах](atlas:asm-binary) мы уже видели CF и OF. Теперь пригодятся четыре флага:

- ZF: результат равен нулю. После CMP это равенство исходных значений.
- CF: заём при вычитании; если A меньше B при беззнаковой интерпретации.
- SF: старший бит вычисленной разности.
- OF: знаковая разность не помещается в выбранную разрядность.

После CMP знаковое и беззнаковое сравнения используют разные комбинации флагов. При сравнении 0xFF и 0x01 без знака получаем 255 > 1, со знаком −1 < 1. Оба утверждения верны для одного набора битов.

- JE/JZ: ZF=1, равно; JNE/JNZ: ZF=0, не равно.
- JB: CF=1, беззнаковое меньше; JAE: CF=0, беззнаковое больше или равно.
- JL: SF ≠ OF, знаковое меньше; JGE: SF = OF, знаковое больше или равно.
- JA: CF=0 и ZF=0; JG: SF=OF и ZF=0. В английских именах above/below обозначают беззнаковые, greater/less — знаковые сравнения.

Почему недостаточно одного SF? В восьми битах разность −128 − 127 математически равна −255, а в восьми битах получается +1. SF=0, но OF=1, поэтому JL правильно считает −128 меньшим 127. Это частый источник ошибок на границах диапазона.

![Два результата сравнения одних и тех же байтов и цикл с отдельной проверкой нуля](./assets/illustrations/asm-branch-loop.svg)

## Цикл должен уметь закончиться

Допустим, нужно вычислить сумму от 1 до N. Сначала проверяем входные данные. Если N=0, результат 0 и не делаем ни одной итерации. Иначе записываем N в ECX, добавляем его к RAX, уменьшаем ECX на единицу и повторяем, пока ZF после DEC равен нулю. Перед началом также проверяем верхнюю границу, чтобы ограничить работу.

DEC меняет ZF, но не CF. Если между CMP и Jcc вставить ADD или другую инструкцию, изменяющую флаги, ветвление может проверять уже не тот результат. MOV и LEA не перезаписывают эти флаги; в следующем примере это важно для двух переходов, использующих один CMP.

## Практика: настоящий процессор, а не только формулы

Linux x86-64, GNU as и C-компилятор cc. Установка не нужна, если инструменты уже есть. Создадим два небольших файла в собственной временной папке; программа проверит все 65 536 возможных пар восьмибитных чисел и несколько граничных значений цикла. Это обычное короткое вычисление, без доступа к сети или внешним данным.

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
cat > branches.s <<'ASM'
.intel_syntax noprefix
.global compare8, sum_to
.section .text
compare8:
    xor eax, eax
    cmp dil, sil
    jge signed_done
    mov eax, 1
signed_done:
    jae unsigned_done
    lea eax, [rax + 2]
unsigned_done:
    ret

sum_to:
    cmp edi, 1000
    ja too_large
    xor eax, eax
    mov ecx, edi
    test ecx, ecx
    jz done
again:
    add rax, rcx
    dec ecx
    jnz again
done:
    ret
too_large:
    mov rax, -1
    ret
.section .note.GNU-stack,"",@progbits
ASM
cat > main.c <<'C'
#include <stdint.h>
#include <inttypes.h>
#include <stdio.h>
extern unsigned compare8(unsigned a, unsigned b);
extern uint64_t sum_to(unsigned n);

static int signed8(unsigned x) {
    return x < 128 ? (int)x : (int)x - 256;
}
int main(void) {
    const unsigned samples[][2] = {
        {255, 1}, {128, 127}, {127, 255}, {0, 0}
    };
    for (unsigned i = 0; i < 4; ++i) {
        unsigned a = samples[i][0], b = samples[i][1];
        unsigned v = compare8(a, b);
        printf("%02X < %02X: signed=%u unsigned=%u\\n",
               a, b, v & 1, (v >> 1) & 1);
    }
    for (unsigned a = 0; a < 256; ++a) {
        for (unsigned b = 0; b < 256; ++b) {
            unsigned expected = (unsigned)(signed8(a) < signed8(b))
                                + 2u * (unsigned)(a < b);
            if (compare8(a, b) != expected) {
                fprintf(stderr, "FAIL: %u,%u\\n", a, b);
                return 1;
            }
        }
    }
    puts("PASS: 65536 comparisons");
    const unsigned n[] = {0, 1, 5, 1000, 1001};
    for (unsigned i = 0; i < 5; ++i) {
        uint64_t expect = n[i] <= 1000
                        ? (uint64_t)n[i] * (n[i] + 1) / 2
                        : UINT64_MAX;
        uint64_t value = sum_to(n[i]);
        if (value != expect) return 1;
        if (value == UINT64_MAX) printf("sum(%u): rejected\\n", n[i]);
        else printf("sum(%u) = %" PRIu64 "\\n", n[i], value);
    }
    return 0;
}
C
as --64 -o branches.o branches.s
cc -std=c11 -O2 -Wall -Wextra -Werror main.c branches.o -o demo
./demo
)
~~~

Ожидаемый вывод:

~~~text
FF < 01: signed=1 unsigned=0
80 < 7F: signed=1 unsigned=0
7F < FF: signed=0 unsigned=1
00 < 00: signed=0 unsigned=0
PASS: 65536 comparisons
sum(0) = 0
sum(1) = 1
sum(5) = 15
sum(1000) = 500500
sum(1001): rejected
~~~

Compare8 возвращает два ответа в одном числе: бит 0 для знакового «меньше», бит 1 для беззнакового. Первый переход JGE пропускает MOV, если знаковое меньше ложно; второй JAE пропускает прибавление 2, если беззнаковое меньше ложно. MOV и LEA оставляют флаги CMP неизменными. C независимо вычисляет ответы, явно интерпретируя каждый байт со знаком. Sum_to возвращает UINT64_MAX при неподдерживаемом входе; при ограничении N ≤ 1000 это значение не может совпасть с правильной суммой.

Попробуйте заменить только JGE на JAE. Тест должен обнаружить первую пару, для которой потерялась разница знаковой и беззнаковой интерпретаций. Если начнёте декрементирующий цикл без проверки нуля, он станет очень длинным, поэтому не запускайте такой изменённый пример без ограничения. Лучше предскажите результат на бумаге.

Подробнее о регистрах и вызове из C — [функции и ABI](atlas:asm-functions). Источник: [Intel SDM, тома 1 и 2](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html) (CMP, TEST, Jcc, DEC, MOV, LEA), [GNU as](https://sourceware.org/binutils/docs/as.html).
`;
  junior.body = text;
  lesson.body = text + "\n## Дополнительный вариант на NASM\n\nЕсли NASM установлен, следующий короткий пример показывает код выхода 15. Используйте отдельную новую временную папку, не перезаписывайте имеющиеся файлы.\n\n" + lesson.body;
})();
