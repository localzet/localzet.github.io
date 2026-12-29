(function () {
  const id = "docker-compose";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const lab = `## Практика: школьная библиотека из двух контейнеров

Представьте школьную библиотеку. Один сотрудник выдаёт книги, другой приходит за книгой. Второму недостаточно знать, что библиотекарь пришёл на работу: нужно дождаться открытия библиотеки.

- **Service (сервис)** — описание роли контейнера, например библиотекарь или читатель.
- **Project (проект)** — группа ресурсов с общим именем. Разным экспериментам нужны разные имена.
- **Healthcheck** — проверка готовности сервиса, выполняемая внутри его контейнера. В нашем опыте это реальный HTTP-запрос.
- **depends_on** — зависимость запуска. Условие service_healthy ждёт успешную проверку библиотекаря перед стартом читателя.

![Compose запускает сервер, ждёт его готовности и затем запускает клиента](./assets/illustrations/docker-compose-readiness.svg)

Попробуйте на отдельном учебном Linux Engine с Docker Compose v2 и уже загруженным busybox:1.36. Оба контейнера используют один реальный образ. Сервер отдаёт текст atlas-ready по HTTP; клиент находит его по имени web и проверяет точный ответ. Это не два процесса в одном контейнере. Порты не опубликованы на хосте, сеть внутренняя, образ не скачивается, постоянные данные не создаются.

Весь блок выполняется в Bash; он проверяет локальный Unix socket, создаёт новый случайный проект и очищает только его ресурсы. Если предусловие не выполнено, остановитесь, а не исправляйте проверки путём их удаления.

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
d compose version
d image inspect busybox:1.36 >/dev/null
command -v timeout >/dev/null
dir=$(mktemp -d /tmp/atlas-compose.XXXXXXXXXX)
project=$(basename "$dir" | tr '[:upper:]' '[:lower:]' | tr -cd 'a-z0-9-')
[[ "$project" =~ ^atlas-compose[a-z0-9]{10}$ ]] || { rmdir "$dir"; exit 2; }
# Use an explicit empty env file and config, not the current directory.
c=(env -i "PATH=$PATH" "HOME=$HOME" docker --host "$endpoint" compose
   --project-directory "$dir" --env-file /dev/null -p "$project" -f "$dir/compose.yaml")
started=0
cleanup() {
  local rc=$?
  if [ "$started" = 1 ]; then
    if ! timeout 30s "\${c[@]}" down; then
      printf 'Не удалось очистить проект %s; конфигурация %s сохранена.\\n' "$project" "$dir" >&2
      exit 1
    fi
  fi
  rm -f "$dir/compose.yaml"
  rmdir "$dir"
  exit "$rc"
}
trap cleanup EXIT
# Refuse any resource already labeled with this project.
existing=$(d container ls -aq --filter "label=com.docker.compose.project=$project")
[ -z "$existing" ] || exit 2
for kind in network volume; do
  existing=$(d "$kind" ls -q --filter "label=com.docker.compose.project=$project")
  [ -z "$existing" ] || exit 2
done
cat > "$dir/compose.yaml" <<'YAML'
services:
  web:
    image: busybox:1.36
    pull_policy: never
    command: ["sh", "-ec", "mkdir -p /www; printf atlas-ready >/www/index.html; exec httpd -f -p 8080 -h /www"]
    healthcheck:
      test: ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1:8080/"]
      interval: 1s
      timeout: 2s
      retries: 10
    mem_limit: 64m
    cpus: 0.25
    pids_limit: 32
  client:
    image: busybox:1.36
    pull_policy: never
    depends_on:
      web:
        condition: service_healthy
    # Compare exact response in a shell inside the client.
    command: ["sh", "-ec", "result=$$(wget -q -O - http://web:8080/); test \\\"$$result\\\" = atlas-ready; echo atlas-ready"]
    mem_limit: 64m
    cpus: 0.25
    pids_limit: 32
networks:
  default:
    internal: true
YAML
"\${c[@]}" config --quiet
started=1
timeout --signal=INT --kill-after=10s 60s "\${c[@]}" up \\
  --pull never --no-build --abort-on-container-exit --exit-code-from client
"\${c[@]}" ps -a
)
~~~

**Ожидаемое наблюдение:** web становится healthy, client выводит atlas-ready и завершается с кодом 0, после чего Compose останавливает web. При выходе временный проект удаляется. Если клиент завершился иначе, сохраните вывод терминала и выясните причину; не считайте отсутствие ошибки в Docker Compose config доказательством доступности HTTP.

Почему в healthcheck адрес 127.0.0.1, а в клиенте web? Первый запрос идёт в свой контейнер; второй через [DNS и сеть Docker](atlas:docker-networking) в соседний контейнер. Если поменять имя web на localhost в клиенте, он будет искать сервер у себя и проверка не пройдёт. В YAML двойной знак доллара передаёт переменную внутренней оболочке вместо подстановки переменной Compose.

**Пределы опыта:** readiness не гарантирует, что зависимость никогда не упадёт. Реальный клиент должен выдерживать временные ошибки, иметь таймауты и ограниченные повторные попытки; см. [проверки живости и готовности](atlas:docker-health) и [диагностику отказов](atlas:docker-diagnostics). Для постоянных данных нужны отдельные [тома и резервирование](atlas:docker-volumes).

`;

  // Use one complete example at both levels instead of a placeholder.
  const before = junior.body;
  junior.body = junior.body.replace(/~~~yaml\nservices:[\s\S]*?~~~\n\n[^\n]*учебные placeholders[^\n]*\n\n/, lab);
  if (junior.body === before) throw new Error("Missing Compose placeholder example");
  lesson.body = lab + lesson.body;
})();
