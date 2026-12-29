(function () {
  const id = "docker-diagnostics";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const introduction = `## Детективная задача: куда делся сайт?

Представьте школьный сайт: вчера работал, сегодня браузер пишет «не удалось подключиться». Есть как минимум три объяснения: приложение завершилось, приложение живо, но сеть не пропускает запрос, либо приложение отвечает ошибкой из-за внутренней зависимости.

Не перезапускайте всё подряд. Сначала отделите наблюдение от предположения.

- **Status** — состояние контейнера. Exited означает, что главный процесс завершился; Running — что он работает, но это ещё не доказательство доступности сайта.
- **Exit code** — число, возвращённое завершившимся процессом. Например, 7 может быть собственной ошибкой приложения. Число 137 часто означает SIGKILL, но программа может вернуть 137 сама. OOMKilled — отдельный признак завершения при нехватке памяти.
- **Log (журнал)** — записанные приложением сообщения; проверьте время, а не только последнюю строку.
- **Healthcheck** — периодическая проверка выбранного свойства. Она не доказывает, что все функции исправны.

![Диагностика от симптома к трём проверяемым гипотезам](./assets/illustrations/docker-diagnostic-path.svg)

Если процесс завершился, исследуйте код и журнал. Если он работает, проверьте адрес и порт из самого контейнера, а потом с той стороны, где находится клиент. Если сервер отвечает ошибкой, например 503, выясните, какая зависимость не готова. См. [сигналы процессов Linux](atlas:linux-signals), [сетевой путь Docker](atlas:docker-networking) и [готовность приложения](atlas:docker-health).

`;

  const safeLab = `## Практика: создать и исследовать контролируемый отказ

Только в отдельной лабораторной Linux-среде. Нужен уже установленный образ alpine:3. Команда не скачивает образы, не публикует порты, не создаёт постоянные данные. Выполните весь блок в Bash. Проверяем локальный Unix socket и фиксируем именно его перед созданием контейнера. Затем обращаемся только по ID нового объекта — никогда по заранее известному имени, которое могло быть занято.

~~~bash
(
set -eu
[ -z "\${DOCKER_HOST:-}" ] && [ -z "\${DOCKER_CONTEXT:-}" ] || exit 2
context=$(docker context show)
endpoint=$(docker context inspect "$context" --format '{{(index .Endpoints "docker").Host}}')
case "$endpoint" in
  unix://*) [ -S "\${endpoint#unix://}" ] || exit 2 ;;
  *) exit 2 ;;
esac
d() { command docker --host "$endpoint" "$@"; }
d image inspect alpine:3 >/dev/null
id=$(d create --network none --memory 64m --cpus 0.25 --pids-limit 32 \\
  --log-driver local alpine:3 sh -c 'echo starting; echo error >&2; exit 7')
[[ "$id" =~ ^[0-9a-f]{64}$ ]] || exit 2
trap 'status=$?; if ! d rm -f "$id" >/dev/null; then echo "Проверьте учебный ID: $id" >&2; exit 1; fi; exit "$status"' EXIT
rc=0
d start -a "$id" || rc=$?
printf 'Код запуска: %s\\n' "$rc"
d logs --timestamps "$id"
d inspect --format '{{.State.Status}} {{.State.ExitCode}} {{.State.OOMKilled}}' "$id"
test "$(d inspect --format '{{.State.ExitCode}}' "$id")" = 7
test "$(d inspect --format '{{.State.OOMKilled}}' "$id")" = false
)
~~~

**Ожидаемое наблюдение:** starting и error в журнале, exited 7 false в состоянии. Проверяем именно State.ExitCode, а не полагаемся только на код команды клиента. Контейнер удаляется при выходе из вложенной оболочки (круглые скобки). Если не удалось создать контейнер, выполнение остановится до установки cleanup trap: существующие объекты не затронуты.

`;

  const oldStart = lesson.body.indexOf("## Практика: намеренно завершившийся контейнер");
  const oldEnd = lesson.body.indexOf("## События и место на диске", oldStart);
  if (oldStart < 0 || oldEnd < 0) throw new Error("Missing Docker diagnostics practice");
  const old = lesson.body.slice(oldStart, oldEnd);
  const logs = old.slice(old.indexOf("## Журналы"), old.indexOf("## Метрики и ограничения"))
    .replace(/~~~sh\ndocker info[\s\S]*?~~~\n\n/, "");
  const metrics = old.slice(old.indexOf("## Метрики и ограничения"))
    .replace(/~~~sh\ndocker run -d[\s\S]*?~~~\n\n/, "");
  lesson.body = introduction + lesson.body.slice(0, oldStart) + safeLab + logs + metrics + lesson.body.slice(oldEnd);
  junior.body = introduction + junior.body.replace("Код 137 означает завершение сигналом 9", "Код 137 часто связан с завершением сигналом 9");
  lesson.body = lesson.body.replace("Код 137 показывает SIGKILL, а не его причину.", "Код 137 часто связан с SIGKILL, но сам по себе не доказывает ни сигнал, ни его причину.");
})();
