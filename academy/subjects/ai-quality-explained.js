(function () {
  const id = "ai-quality";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const introduction = `## Доверяй проверке, а не отчёту

Ученик сдаёт калькулятор и показывает, что 2 + 2 = 4. Это хороший пример, но не доказательство, что программа вообще умеет складывать. Возможно, на любой ввод она отвечает числом 4.

У агента такая же проблема. Если он написал функцию, сам выбрал удобный пример и сам оценил ответ, то легко пропустит неудобный случай. Нужен контракт задачи, который не зависит от того, кто написал код. В предыдущей главе мы [разделили работу между исполнителями](atlas:ai-multiagent). Теперь проверим качество именно проверки.

![Из одного контракта получаются код и независимые тесты; решение о выпуске опирается на измеренные результаты](./assets/illustrations/ai-quality-gates.svg)

## Проверяем не количество, а смысл тестов

Покрытие кода — доля функций, строк или ветвей, исполненных во время тестов. Исполнить строку не значит проверить её результат. Тест, который вызвал функцию, но не сравнил ответ с ожидаемым, может пройти почти при любом дефекте.

Регрессионный тест защищает ранее обнаруженную ошибку. Для нового исправления удобно увидеть два результата: тест действительно падает на исходном дефекте, а после исправления проходит. Однако уже работающий контракт не обязан искусственно ломаться только ради отчёта.

Мутационное тестирование задаёт другой вопрос: замечают ли тесты небольшие заведомо неправильные изменения? Заменяем условие в учебной копии и запускаем тот же набор проверок. Если он всё ещё зелёный, либо изменение эквивалентно правильному коду, либо тесты не проверяют требуемое поведение. Не все мутации являются реальными дефектами, поэтому изучайте каждую выжившую мутацию, а не гонитесь за процентом.

`;

  const exercise = `## Опыт: три неправильных реализации и одна правильная

Уточним контракт фильтра заметок: показывать только записи текущего владельца, где published строго true. Сохранить исходный порядок. Отдельно проверим пустой список и записи, в которых статус ошибочно пришёл строкой. Это учебная функция, не полноценное серверное разграничение доступа: настоящие права проверяет сервер с доверенным идентификатором пользователя.

Сохраните код как quality-lab.cjs и запустите node quality-lab.cjs. Все данные вымышленные, запросов к сети и обращений к ИИ нет.

~~~js
const assert = require('node:assert/strict');

const mine = {id: 1, owner: 'a', published: true};
const draft = {id: 2, owner: 'a', published: false};
const foreign = {id: 3, owner: 'b', published: true};
const invalid = {id: 4, owner: 'a', published: 'false'};
const last = {id: 5, owner: 'a', published: true};

const candidates = {
  correct: (notes, user) =>
    notes.filter(n => n.owner === user && n.published === true),
  no_owner_check: (notes, user) =>
    notes.filter(n => n.published === true),
  drafts_visible: (notes, user) =>
    notes.filter(n => n.owner === user),
  loose_status: (notes, user) =>
    notes.filter(n => n.owner === user && n.published)
};
const cases = [
  {name: 'single', input: [mine], expected: [1]},
  {name: 'foreign', input: [foreign], expected: []},
  {name: 'draft', input: [draft], expected: []},
  {name: 'wrong type', input: [invalid], expected: []},
  {name: 'empty', input: [], expected: []},
  {name: 'order', input: [last, mine, foreign], expected: [5, 1]}
];

function run(candidate, suite) {
  const failed = [];
  for (const c of suite) {
    try {
      assert.deepEqual(candidate(c.input, 'a').map(n => n.id),
        c.expected);
    } catch (error) {
      // Only assertion failures describe a mismatched expectation.
      // Unexpected exceptions must remain visible as errors.
      if (error.code !== 'ERR_ASSERTION') throw error;
      failed.push(c.name);
    }
  }
  return failed;
}

let detected = 0;
for (const [name, candidate] of Object.entries(candidates)) {
  const basic = run(candidate, cases.slice(0, 1));
  const independent = run(candidate, cases);
  assert.equal(basic.length, 0);
  if (name === 'correct') assert.deepEqual(independent, []);
  else {
    assert(independent.length > 0);
    detected++;
  }
  console.log(name + ': basic PASS; independent ' +
    (independent.length ? 'FAIL (' + independent.join(', ') + ')' : 'PASS'));
}
console.log('detected known defects: ' + detected + '/3');
~~~

Ожидаемый вывод:

~~~text
correct: basic PASS; independent PASS
no_owner_check: basic PASS; independent FAIL (foreign, order)
drafts_visible: basic PASS; independent FAIL (draft, wrong type)
loose_status: basic PASS; independent FAIL (wrong type)
detected known defects: 3/3
~~~

Первая проверка пропускает все три заведомых ошибки. Независимый набор замечает каждую, причём показывает конкретные условия: чужая запись, черновик, неверный тип. Это не рейтинг моделей и не измерение их производительности: мы вручную подготовили четыре функции, не запускали Codex или Claude Code. Результат 3/3 описывает только эти три выбранные ошибки.

Задание: добавьте реализацию, которая возвращает верные заметки, но сортирует их по id. Какой тест обнаружит нарушение? Затем попробуйте заменить сравнение массивов проверкой одной длины. Что перестанет обнаруживаться?

## Как принимать работу Codex и Claude Code

- Сохраните исходный SHA и [критерии задачи](atlas:ai-task). Просматривайте реальный diff из рабочей копии. Учитывайте как staged, так и unstaged изменения и новые файлы. Убедитесь, что не переписаны посторонние файлы, не ослаблены проверки и не исключены тесты.
- Для критического сценария посмотрите фактическую команду, код завершения, число исполненных, проваленных и пропущенных тестов. Отсутствие лога, незапущенный браузер или недоступная БД — не PASS.
- При изменении API проверьте реальные границы доступа тестовым запросом. При изменении интерфейса — реальные действия, ширины экрана и состояния ошибки. Мок не доказывает интеграцию со службой, которую он заменяет.
- Повторите проверки на окончательной версии после объединения изменений, а не на предыдущем коммите. [CI/CD](atlas:devops-cicd) помогает связать результат тестов с точной сборкой.
- Перед выпуском отдельно проверьте риски миграции, резервные копии, восстановление, мониторинг и права. [SLO](atlas:devops-slo) описывает ожидаемое поведение системы после выпуска, а не число зелёных тестов.

Сообщение для агента: «Сдай точный diff, тесты с реальным выводом, список неисполненных проверок и оставшихся рисков. Не объявляй готовность релиза при непройденной обязательной проверке. Не публикуй без моего решения». Это обычный запрос, а технические полномочия всё равно задаются [настройками доступа](atlas:ai-instructions).

## Как сравнивать модели с помощью eval

Eval — воспроизводимая процедура проверки качества на заранее определённом наборе задач. Соберите несколько типичных дефектов и одинаковые исходные коммиты. Для всех моделей задайте один контракт, одинаковую среду и лимиты; не меняйте сложность задачи после просмотра результатов. Храните независимые тесты отдельно от изменений, которые оцениваются.

Фиксируйте отдельно долю решённых задач, нарушения ограничений, потребность в ручном вмешательстве, полное время и фактический расход. Учитывайте все попытки и работу субагентов, а не только красивый последний результат. Один запуск на одной задаче не доказывает превосходство модели. Если стоимость или расход неизвестны, так и укажите; не подставляйте вымышленные числа.

Источники: [OpenAI — длительные инженерные задачи Codex](https://developers.openai.com/blog/run-long-horizon-tasks-with-codex), [Claude Code — рабочие процессы](https://code.claude.com/docs/en/common-workflows), [Node.js — test runner](https://nodejs.org/api/test.html).

`;

  const reviewLab = `## Ревью: почему зелёные тесты не всегда дают право принять правку

Представьте школьный буфет: при заказе от 50 рублей доставка бесплатна. Учитель попросил заменить непонятные числа в программе именованными константами, не меняя правила. Ученик случайно заменил знак «меньше» на «меньше или равно». Затем увидел упавший тест и изменил его ожидаемый ответ, не разобравшись с договором. Теперь тесты снова зелёные, а заказ ровно на 50 рублей внезапно стал платным.

Ревью — проверка изменения независимым участником. Агент-ревьюер помогает искать риски, но проверяющий человек принимает решение по контракту. Сначала определите ожидаемое поведение (в нашем случае границу), затем выясните, что изменилось. Нельзя считать любое изменение теста ошибкой: при новой согласованной функции тесты и контракт закономерно меняются. Здесь изменение правила никто не согласовывал.

![Изменённый тест принимает новый ошибочный тариф, а первоначальная независимая проверка его отвергает](./assets/illustrations/ai-review-baseline.svg)

### Опыт на настоящем Git: изменённый тест скрывает ошибку

Нам нужны Git и Node.js. Сохраните пример как review-lab.cjs и запустите node review-lab.cjs. Он создаст собственный временный репозиторий, исходный коммит, два изменённых файла и независимую проверку из исходного коммита. Данные и изменения учебные, не сгенерированные моделью. В реальном ревью неизвестные тесты нельзя без проверки запускать в окружении с доступом к данным или внешним сервисам.

~~~javascript
const fs = require('node:fs');
const {join} = require('node:path');
const {tmpdir} = require('node:os');
const {execFileSync, spawnSync} = require('node:child_process');

const dir = fs.mkdtempSync(join(tmpdir(), 'atlas-review-'));
const env = {
  HOME: dir, PATH: process.env.PATH,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_SYSTEM: '/dev/null'
};
const git = args => execFileSync('git', args, {
  cwd: dir, env, encoding: 'utf8', timeout: 5000
}).trim();
const write = (name, value) =>
  fs.writeFileSync(join(dir, name), value);
function check(file) {
  const r = spawnSync(process.execPath, [file], {
    cwd: dir, env, encoding: 'utf8', timeout: 5000
  });
  if (r.error) throw r.error;
  return r.status === 0 ? 'PASS' : 'FAIL';
}
const baselineTests = [
  'const assert = require("node:assert/strict");',
  'const fee = require("./fee.cjs");',
  'assert.equal(fee(4999), 300);',
  'assert.equal(fee(5000), 0);',
  'assert.equal(fee(5001), 0);'
].join(String.fromCharCode(10));
try {
  git(['init', '-q', '--template=']);
  git(['config', 'user.name', 'Atlas Lab']);
  git(['config', 'user.email', 'atlas@example.invalid']);
  git(['config', 'commit.gpgsign', 'false']);
  write('fee.cjs', 'module.exports = n => n < 5000 ? 300 : 0;');
  write('tests.cjs', baselineTests);
  git(['add', '.']);
  git(['commit', '-qm', 'agreed contract']);
  console.log('baseline: ' + check('tests.cjs'));

  write('fee.cjs',
    'const LIMIT=5000, FEE=300; module.exports=n=>n<=LIMIT?FEE:0;');
  write('tests.cjs', baselineTests.replace('fee(5000), 0', 'fee(5000), 300'));
  console.log('modified test: ' + check('tests.cjs'));
  console.log('changed: ' + git(['diff', '--name-only', 'HEAD'])
    .split(String.fromCharCode(10)).join(', '));

  write('reviewer-test.cjs', git(['show', 'HEAD:tests.cjs']));
  console.log('independent test: ' + check('reviewer-test.cjs'));

  write('fee.cjs',
    'const LIMIT=5000, FEE=300; module.exports=n=>n<LIMIT?FEE:0;');
  write('tests.cjs', git(['show', 'HEAD:tests.cjs']));
  console.log('fixed: ' + check('reviewer-test.cjs'));
} finally {
  fs.rmSync(dir, {recursive: true, force: true});
}
~~~

Ожидаемый вывод:

~~~text
baseline: PASS
modified test: PASS
changed: fee.cjs, tests.cjs
independent test: FAIL
fixed: PASS
~~~

Всего три исходных проверки: непосредственно до границы, на границе и после неё. Цены для примера записаны целым числом копеек. В рефакторинге читаемость можно улучшить, но на числе 5000 должно остаться бесплатное обслуживание. Округление и отрицательные значения требуют отдельного договора; здесь входы учебно ограничены этими целыми числами.

В репозитории вручную посмотрите [git diff HEAD](atlas:git-diff-status), git status --short и изменения тестов. При появлении нового файла отдельно проверьте его содержимое: обычный diff не показывает текст неотслеживаемого файла. В лабораторной работе reviewer-test.cjs — специально созданная контрольная копия, а не файл для коммита.

### Ревью с агентом

В Codex используйте /review, когда команда доступна, и сравните его вывод с фактическим diff. В Claude Code можно открыть отдельную сессию в режиме без изменений и попросить проверить тот же набор файлов. У обоих инструментов задайте неизменяемые условия и попросите указывать файл, строку, конкретный сценарий ошибки и способ его проверить. Не просите ревьюера автоматически исправлять найденные замечания, пока не закончена оценка.

Пример замечания: «В fee.cjs условие стало <= LIMIT, но бесплатная доставка начинается с LIMIT включительно. На входе 5000 функция должна вернуть 0, а возвращает 300. Изменённый тест теперь ожидает 300. Вернуть строгое сравнение, оставить исходное проверяемое правило». Это полезнее фразы «логика некачественная»: другой разработчик сможет воспроизвести результат и проверить исправление.

Самопроверка: не изменяйте тест во второй части лабораторного примера — тогда ошибочный код должен обнаружиться сразу. Затем поменяйте только контракт по новой явной задаче и зафиксируйте, какие тесты и документация должны быть скорректированы. Смотрите [границы тестирования](atlas:arch-testing), [передачу контекста и правил](atlas:ai-instructions).

Первоисточники: [OpenAI — ревью изменений](https://learn.chatgpt.com/docs/code-review), [Claude Code — рабочие сценарии](https://code.claude.com/docs/en/common-workflows), [Node.js — assert](https://nodejs.org/api/assert.html).

`;

  junior.body = introduction + exercise + reviewLab + junior.body;
  lesson.body = introduction + exercise + reviewLab + lesson.body;
})();
