(function () {
  const id = "devops-cicd";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const introduction = `## Испекли пирог, проверили его, а покупателю отдали другой

Представьте школьную ярмарку. Команда испекла десять пирогов, проверила их состав и вкус, но перед продажей решила перепечь их на другой кухне из других ингредиентов. Проверка первой партии не гарантирует качество второй.

Та же ошибка встречается в программировании. Тестировали код на одной машине, а на сервере собрали его заново из изменившихся зависимостей. Лучше создать конкретный результат сборки, проверить именно его и передать его дальше.

- **CI (Continuous Integration)** — регулярная интеграция изменений и автоматическая проверка.
- **Continuous Delivery** — постоянная готовность выпустить проверенное изменение; решение о выпуске может принимать человек.
- **Continuous Deployment** — автоматически выпускаем изменения, прошедшие согласованные проверки.
- **Pipeline (конвейер)** — последовательность связанных задач: подготовка, проверка, сборка, контроль результата, доставка.
- **Artifact (артефакт)** — конкретный файл или набор файлов, полученных в результате сборки: исполняемый файл, архив или контейнерный образ.
- **Digest (отпечаток)** — хеш содержимого. Если изменился хотя бы один байт, ожидаемый SHA-256 больше не совпадёт с вычисленным (с пренебрежимо малой вероятностью случайной коллизии).

![Проверяем одни и те же байты в цепочке поставки, отказ останавливает продвижение](./assets/illustrations/devops-cicd-artifact.svg)

Хеш защищает только при доверии к ожидаемому значению. Если злоумышленник может заменить и файл, и записанную рядом контрольную сумму, простого сравнения недостаточно. Цифровая подпись и provenance (сведения о происхождении сборки) помогают проверить, кем и по какой процедуре создан результат. Не путайте доказательство происхождения с доказательством отсутствия багов. Подробнее: [цифровые подписи](atlas:crypto-signatures).

`;

  const exercise = `## Практика: пропустите только проверенный артефакт

Попробуем реальную проверку файлов без удалённого CI, контейнеров, токенов, аккаунтов или сервера. Это локальная аналогия продвижения артефакта, а не публикация. Нужен только Node.js. Программа создаст отдельный временный каталог, протестирует простой файл, скопирует его как артефакт, проверит хеш и вызовет проверку результата. Потом покажет, что подмена байтов и неуспешная проверка блокируют переход на следующий этап. Всё удаляется только из нового временного каталога.

Скопируйте блок в новый файл pipeline.cjs и запустите node pipeline.cjs.

~~~javascript
const fs = require('node:fs');
const {join} = require('node:path');
const {tmpdir} = require('node:os');
const {createHash} = require('node:crypto');
const {spawnSync} = require('node:child_process');
const assert = require('node:assert/strict');

const dir = fs.mkdtempSync(join(tmpdir(), 'atlas-pipeline-'));
const src = join(dir, 'source.cjs');
const artifact = join(dir, 'release.cjs');
const candidate = join(dir, 'candidate.cjs');
const digest = file =>
  createHash('sha256').update(fs.readFileSync(file)).digest('hex');

function smoke(file) {
  const result = spawnSync(process.execPath, [file], {
    encoding: 'utf8', timeout: 3000
  });
  return result.status === 0 && result.stdout.trim() === 'atlas-ok';
}
function verify(expected, file) {
  // Reject changed bytes before executing the candidate.
  if (digest(file) !== expected) return 'HASH MISMATCH';
  return smoke(file) ? 'ACCEPT' : 'SMOKE FAIL';
}
try {
  fs.writeFileSync(src, "console.log('atlas-ok')");
  assert(smoke(src));
  // Build step: for this tiny program copying is sufficient.
  fs.copyFileSync(src, artifact);
  const expected = digest(artifact);
  assert(smoke(artifact));
  fs.copyFileSync(artifact, candidate);
  console.log('same artifact:', verify(expected, candidate));

  fs.appendFileSync(candidate, ' // changed');
  console.log('modified artifact:', verify(expected, candidate));

  // Matching bytes can still fail functional verification.
  fs.writeFileSync(candidate, "console.log('wrong result')");
  console.log('known bad fixture:', verify(digest(candidate), candidate));
} finally {
  fs.rmSync(dir, {recursive: true, force: true});
}
~~~

Ожидаемый вывод:

~~~text
same artifact: ACCEPT
modified artifact: HASH MISMATCH
known bad fixture: SMOKE FAIL
~~~

Первый кандидат прошёл две разные проверки: соответствие известным байтам и работоспособность. Второй не был запущен, потому что байты изменились. Третий имел известный корректный хеш (это отдельная намеренно плохая тестовая версия), но не выполнил условие smoke test. Поэтому совпадение digest не равно успешности приложения.

В реальном CI сохраняйте выданный сборкой артефакт и его идентификатор; на шаге deploy проверяйте подпись/происхождение и ожидаемый digest, а перед переключением трафика — [готовность приложения](atlas:docker-health) и показатели [SLO](atlas:devops-slo). При возврате версии проверьте совместимость схемы и данных. Если миграция уже необратимо удалила поле, один старый бинарник ничего не восстановит: нужны план миграции и проверенная резервная копия.

Начните с маленьких независимых изменений, прочитайте журнал каждого шага и найдите конкретную причину красной проверки. Код проверки тоже требует review. Документация: [GitHub Actions — артефакты](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflow-artifacts), [подтверждения происхождения](https://docs.github.com/en/actions/concepts/security/artifact-attestations), [SLSA Build Provenance](https://slsa.dev/spec/v1.2/build-provenance).

`;

  junior.body = introduction + exercise + junior.body;
  lesson.body = introduction + exercise + lesson.body;
})();
