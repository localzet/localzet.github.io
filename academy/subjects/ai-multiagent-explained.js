(function () {
  const id = "ai-multiagent";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const introduction = `## Две руки, одна сборка

Представьте двух одноклассников, которые собирают модель моста. Один проектирует опоры, другой проверяет, какую нагрузку выдерживает настил. Если оба одновременно переписывают один чертёж, они могут уничтожить работу друг друга. Если заранее согласовать размеры и затем соединить детали, задачи можно выполнять параллельно.

Главный агент — координатор. Субагент получает конкретную часть работы со своим контекстом: сообщениями, файлами и результатами инструментов. Контекст не означает отдельную копию файлов. Два субагента могут работать в одном каталоге, конфликтовать при записи, запускать общие процессы и пользоваться общими внешними сервисами.

[Git worktree](atlas:git-worktree-lab) даёт отдельный рабочий каталог и индекс Git, сохраняя общую историю коммитов. Это удобно для параллельных изменений, но не полноценная песочница. Отдельная папка не разделяет базы данных, порты, ключи или права ОС. Для этих ресурсов нужны отдельные ограничения среды.

![Два независимых рабочих дерева от одного коммита, объединение изменений и общий тест](./assets/illustrations/ai-multiagent-worktrees.svg)

## Как разделить работу

Строим фильтр опубликованных заметок. Договоримся о контракте: функция visible принимает массив заметок, оставляет только опубликованные и сохраняет порядок. Исходная реализация ошибочно возвращает всё.

- Разработчик меняет только notes.cjs. Приёмка — фильтруются черновики, включая пустой массив.
- Тестировщик создаёт только test.cjs. Он проверяет контракт независимо от реализации; тест должен падать на исходном дефекте.
- Координатор принимает два коммита, изучает diff, объединяет в отдельной ветке и запускает общий тест. Если менялся контракт, сначала согласует его заново.
- Ревьюер проверяет граничные случаи и доказательства, а не утверждает «выглядит хорошо». Никакой автоматической публикации лишь потому, что оба агента отчитались.

Если две задачи требуют менять один формат данных, сначала договоритесь о формате. Если одна задача обязана закончиться прежде другой, проведите их последовательно.

## Где это находится в Codex и Claude Code

В Codex можно поручить конкретные независимые задачи субагентам, а для параллельных изменяющих чатов выбрать Worktree и базовую ветку. В актуальном CLI доступен просмотр субагентов через /subagents. В desktop-приложении новый worktree по умолчанию может начинаться с detached HEAD: это указатель на конкретный коммит, а не именованную ветку. Сохраните результат в осмысленном коммите/ветке, прежде чем передавать его на интеграцию.

Claude Code позволяет запускать отдельные интерактивные сессии с помощью claude --worktree ИМЯ. Для объявленного субагента предусмотрен параметр isolation: worktree. Это разные механизмы: наличие субагента само по себе не доказывает файловой изоляции. Проверьте git rev-parse HEAD и рабочую папку каждой сессии; Claude по умолчанию может выбрать базовую ветку, отличную от HEAD родителя. Уточняйте возможности установленной версии по официальным руководствам.

Для простой задачи один агент обычно дешевле. Параллельность может ускорить работу по времени, но каждый агент читает свой контекст и расходует токены на инструменты и ответы. Начните с двух независимых ролей, ограниченных файлами и критерием остановки, а не с десятка одинаковых «разработчиков». Сравнивайте общий расход и качество всей задачи, не только время каждого помощника.

`;

  const exercise = `## Опыт без запуска ИИ: два worktree, два коммита

Понадобятся Git и Node.js. Сохраните следующий файл как multiagent-lab.cjs и запустите node multiagent-lab.cjs. Скрипт создаёт только новый временный репозиторий вне нынешнего проекта, использует отдельный HOME и отключает глобальную/системную конфигурацию Git. Сетевые запросы, подписка или реальные агенты не нужны. Роли имитируют обычные локальные действия.

~~~js
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync, execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-agents-'));
const main = path.join(root, 'main');
const dev = path.join(root, 'developer');
const qa = path.join(root, 'tester');
const env = {
  PATH: process.env.PATH,
  HOME: root,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: path.join(root, 'empty-config'),
  GIT_TERMINAL_PROMPT: '0',
  LC_ALL: 'C'
};
function git(cwd, ...args) {
  return execFileSync('git', args, {
    cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']
  }).trim();
}
function write(cwd, name, content) {
  fs.writeFileSync(path.join(cwd, name), content);
}
function test(cwd) {
  const r = spawnSync(process.execPath, ['test.cjs'], {
    cwd, env, encoding: 'utf8'
  });
  assert.ifError(r.error);
  return r;
}
try {
  fs.mkdirSync(main);
  git(main, 'init', '-q', '--template=', '-b', 'main');
  git(main, 'config', 'user.name', 'Atlas Lab');
  git(main, 'config', 'user.email', 'atlas@example.invalid');
  git(main, 'config', 'commit.gpgsign', 'false');
  write(main, 'notes.cjs', 'exports.visible = notes => notes;');
  git(main, 'add', 'notes.cjs');
  git(main, 'commit', '-qm', 'baseline');
  const base = git(main, 'rev-parse', 'HEAD');

  git(main, 'worktree', 'add', '-q', '-b', 'dev', dev, base);
  git(main, 'worktree', 'add', '-q', '-b', 'qa', qa, base);
  assert.equal(git(dev, 'rev-parse', 'HEAD'), base);
  assert.equal(git(qa, 'rev-parse', 'HEAD'), base);

  write(dev, 'notes.cjs',
    'exports.visible = notes => notes.filter(n => n.published === true);');
  git(dev, 'add', 'notes.cjs');
  git(dev, 'commit', '-qm', 'fix filter');
  write(qa, 'test.cjs', [
    "const assert = require('node:assert/strict');",
    "const {visible} = require('./notes.cjs');",
    "const a = {id: 1, published: true};",
    "const b = {id: 2, published: false};",
    "const c = {id: 3, published: true};",
    "assert.deepEqual(visible([a,b,c]), [a,c]);",
    "assert.deepEqual(visible([]), []);"
  ].join('\\n'));
  git(qa, 'add', 'test.cjs');
  git(qa, 'commit', '-qm', 'test contract');
  const bad = test(qa);
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /AssertionError/);
  console.log('BASE + TEST: FAIL (expected)');

  assert.equal(git(main, 'status', '--porcelain'), '');
  assert.equal(git(main, 'rev-parse', 'HEAD'), base);
  console.log('MAIN: unchanged');

  git(main, 'switch', '-qc', 'integration');
  git(main, 'merge', '--no-edit', '-q', 'dev');
  git(main, 'merge', '--no-edit', '-q', 'qa');
  assert.equal(test(main).status, 0);
  assert.equal(git(main, 'status', '--porcelain'), '');
  assert.equal(git(main, 'rev-parse', 'main'), base);
  console.log('INTEGRATION: PASS');
  git(main, 'worktree', 'remove', dev);
  git(main, 'worktree', 'remove', qa);
} finally {
  // All directories and branches belong to this temporary lab.
  fs.rmSync(root, {recursive: true, force: true});
}
~~~

Ожидаемый вывод:

~~~text
BASE + TEST: FAIL (expected)
MAIN: unchanged
INTEGRATION: PASS
~~~

Падение первого теста важно: независимый тест обнаружил реальный дефект исходной реализации. После объединения тот же тест проходит. В настоящем проекте сравнивайте ещё покрытие, безопасность, сборку, совместимость и регрессии. Здесь доказаны только два условия учебного контракта, а не полноценное качество продукта.

Задание: измените только исправление, чтобы оно возвращало все заметки кроме первой. Почему проверка на черновик должна отловить такую ошибку? Чистое рабочее дерево после merge не означает, что программа правильная.

## Чек-лист интегратора

1. У всех участников один согласованный базовый коммит и контракт задачи.
2. Каждый результат имеет свой список изменённых файлов, коммит и тесты с действительным выводом.
3. Проверьте пересечения путей и зависимостей. Не разрешайте конфликт механическим выбором последнего файла.
4. Объединяйте результаты в отдельном кандидате, повторяйте проверки на объединённом коде. Только после приёмки рассматривайте публикацию.
5. Если агент остановился, выясните его фактический статус и ограничения. Не создавайте новые копии для обхода лимитов.

Источники: [Git worktree](https://git-scm.com/docs/git-worktree), [Codex — рабочие деревья](https://developers.openai.com/codex/app/worktrees), [Codex — субагенты](https://developers.openai.com/codex/concepts/multi-agents), [Claude Code — worktrees](https://code.claude.com/docs/en/worktrees), [Claude Code — субагенты](https://code.claude.com/docs/en/sub-agents). Следующая глава: [проверка качества результата ИИ](atlas:ai-quality).

`;

  junior.body = introduction + exercise + junior.body;
  lesson.body = introduction + exercise + lesson.body;
})();
