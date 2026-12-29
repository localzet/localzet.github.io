(function () {
  const id = "docker-health";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const introduction = `## Больница открыта, но принимает ли она пациентов?

Представьте школьный медпункт. Медсестра пришла, но кабинет ещё закрыт: нет подготовленных инструментов. Через десять минут кабинет готов. Потом перестаёт работать очередь регистрации, хотя медсестра всё ещё на месте. Один сигнал «человек присутствует» не позволяет решить, можно ли входить.

В приложении то же самое. Процесс Python или PHP не завершился — контейнер running. Но он может ещё загружать данные, зависнуть или потерять связь с базой. Клиенту важен не сам процесс, а возможность выполнить конкретную операцию.

- **Liveness (живость):** завис ли сам процесс? Сигнал нужен, чтобы решить, требуется ли восстановление процесса.
- **Readiness (готовность):** можно ли прямо сейчас принимать новую работу? Например, регистрация на мероприятие должна успеть обратиться к БД.
- **Startup (завершение запуска):** закончилось ли начальное приготовление? Медленный запуск сам по себе не означает поломку.
- **Healthcheck в Docker:** одна команда проверки внутри контейнера. Её назначение задаёте вы; Docker не превращает автоматически один healthcheck в три отдельных механизма.

![Процесс работает, готовность меняется, действия зависят от того, кто читает результат](./assets/illustrations/docker-health-signals.svg)

Предположим, API отвечает OK на /live, но база на несколько секунд недоступна, поэтому /ready отвечает 503. Не перезапускайте все экземпляры API только из-за общего отказа БД: они не исправят базу и могут вызвать лавину новых соединений. Балансировщик или оркестратор может временно прекратить направлять новую работу, если договорились, что /ready измеряет именно это.

Docker отмечает starting, healthy или unhealthy. Без настроенной проверки поля Health может не быть. Один только unhealthy не запускает перезапуск обычного самостоятельного контейнера Docker Engine. У Kubernetes отдельные startup, liveness и readiness probes, у них другие действия; см. [оркестрацию](atlas:devops-k8s).

## Что произойдёт при нестабильной зависимости?

Пусть retries равен 3. После трёх **последовательных** неудач проверка показывает unhealthy. Если между двумя неудачами был успех, цепочка начинается заново. Один успешный probe возвращает healthy. В start_period (льготный период запуска) неудачи до первого успеха не увеличивают счётчик; если первый успех произошёл раньше окончания периода, последующие неудачи уже учитываются.

Interval — когда примерно выполняется очередная проверка, timeout — сколько времени ей даётся. Timeout также может дать неудачный результат. Не рассчитывайте точное время обнаружения умножением retries на interval без учёта времени самих проверок, запуска и расписания Engine.

`;

  const exercise = `## Опыт без сервера: рассчитайте состояния вручную

Сначала попробуйте предсказать последовательность. В этом учебном опыте мы передаём уже полученные результаты: ok, inGrace (в пределах стартового периода) и их предполагаемый порядок. Здесь нет настоящего Docker, таймеров, сети или имитации его планировщика. Запустите пример целиком в любой Node.js-среде:

~~~javascript
let state = 'starting';
let failures = 0;
const retries = 3;

function check(ok, inGrace = false) {
  if (ok) {
    failures = 0;
    state = 'healthy';
  } else if (!(state === 'starting' && inGrace)) {
    failures += 1;
    if (failures >= retries) state = 'unhealthy';
  }
  return state;
}

const inputs = [
  [false, true],  // Start: not ready yet.
  [true, true],   // First successful probe.
  [false, true],  // Even within grace, failures now count.
  [false, false],
  [true, false],  // Success interrupts the failure streak.
  [false, false],
  [false, false],
  [false, false],
  [true, false]   // Recovery.
];
console.log(inputs.map(args => check(...args)).join(' '));
~~~

Ожидаемый вывод:

~~~text
starting healthy healthy healthy healthy healthy healthy unhealthy healthy
~~~

Теперь замените второй успешный ответ на ошибку. Попробуйте объяснить, когда счётчик начнёт расти. Затем верните исходный вариант. Если healthcheck мгновенно проверяет лишь наличие процесса, этот опыт может показывать healthy даже при неисправном HTTP API: алгоритм счётчика не делает плохую проверку хорошей.

Для реального HTTP-пути пройдите [двухконтейнерный опыт Compose](atlas:docker-compose). Для диагностики причины нужен журнал и независимые наблюдения: [диагностика контейнера](atlas:docker-diagnostics). Для качественного контроля сервиса нужны также проверяемые показатели и алерты, а не только зелёный статус: [наблюдаемость](atlas:devops-observability).

Документация: [Dockerfile HEALTHCHECK](https://docs.docker.com/reference/dockerfile/#healthcheck), [Compose healthcheck](https://docs.docker.com/reference/compose-file/services/#healthcheck), [пробы Kubernetes](https://kubernetes.io/docs/concepts/workloads/pods/probes/).

`;
  junior.body = introduction + exercise + junior.body;
  lesson.body = introduction + exercise + lesson.body;
})();
