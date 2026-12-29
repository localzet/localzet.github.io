(function () {
  const id = "docker-volumes";
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === id);
  const junior = window.ATLAS_LEVELS.junior[id];

  const introduction = `## Куда исчез школьный журнал?

Представьте приложение, в котором учитель записывает оценки в файл /data/journal.txt. Приложение обновили: старый контейнер удалили и запустили новый. Если оценки исчезли, это не обязательно ошибка самого приложения. Сначала выясните, где оно хранило файл.

У контейнера есть исходные файлы образа и собственный изменяемый слой (**writable layer**). Этот слой похож на черновик, прикреплённый к одному экземпляру контейнера. Он остаётся при остановке и запуске того же контейнера, но удаляется вместе с ним.

**Монтирование** даёт процессу доступ к другому хранилищу через обычный путь. Контейнер может обращаться к /data, не зная, лежит ли этот каталог на отдельном томе. Это механизм [монтирования Linux](atlas:linux-mount-overlay).

- **Named volume (именованный том)**: независимый ресурс, которым управляет Docker. Новый контейнер может подключить тот же том. Сам том можно удалить отдельно.
- **Bind mount**: подключение конкретного файла или каталога хоста. Например, /home/student/project → /app. Изменения могут затронуть файлы вне контейнера; действуют [права доступа Linux](atlas:linux-permissions).
- **Backup (резервная копия)**: отдельная копия, из которой можно восстановить данные. Том сам по себе не защищён от повреждения, удаления или отказа диска.

![Три способа записи: слой удаляется вместе с контейнером, том и каталог хоста сохраняются независимо](./assets/illustrations/docker-storage-lifecycle.svg)

Если подключить хранилище к уже существующему каталогу /app, исходное содержимое каталога образа окажется скрыто этим монтированием. Для нового пустого volume Docker по умолчанию может скопировать в него исходные файлы каталога; для bind mount такого заполнения нет. Это не удаление исходных файлов и не гарантия миграции данных между версиями приложения.

## Маленький опыт: восстановить одну запись

Используйте только отдельную лабораторную Linux-среду и заранее подготовленный образ busybox:1.36. Проверяем локальный Docker context и используем один зафиксированный Unix socket. Команды не загружают образы из сети, не открывают порты, не используют существующие тома и выполняются во вложенной оболочке Bash (круглые скобки).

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
d image inspect busybox:1.36 >/dev/null
backup_dir=$(mktemp -d)
lab_id="atlas-volume-$(basename "$backup_dir")"
source_volume=''
restore_volume=''
cleanup() {
  status=$?
  for v in "$source_volume" "$restore_volume"; do
    [ -n "$v" ] || continue
    if [ "$(d volume inspect --format '{{index .Labels "com.localzet.atlas.lab"}}' "$v")" = "$lab_id" ]; then
      d volume rm "$v" >/dev/null || status=1
    else
      status=1
    fi
  done
  rm -f -- "$backup_dir/journal.tar" || status=1
  rmdir -- "$backup_dir" || status=1
  [ "$status" -eq 0 ] || printf 'Проверьте учебную метку %s\\n' "$lab_id" >&2
  exit "$status"
}
trap cleanup EXIT
source_volume=$(d volume create --label "com.localzet.atlas.lab=$lab_id")
restore_volume=$(d volume create --label "com.localzet.atlas.lab=$lab_id")
[ -n "$source_volume" ] && [ -n "$restore_volume" ] && [ "$source_volume" != "$restore_volume" ] || exit 2
for v in "$source_volume" "$restore_volume"; do
  [ "$(d volume inspect --format '{{index .Labels "com.localzet.atlas.lab"}}' "$v")" = "$lab_id" ] || exit 2
done
run() { d run --rm --pull=never --network none --memory 64m --cpus 0.25 --pids-limit 32 "$@"; }
run --mount "type=volume,source=$source_volume,target=/data" \\
  busybox:1.36 sh -c 'printf "%s\\n" "Alice: 5" > /data/journal.txt'
original=$(run --mount "type=volume,source=$source_volume,target=/data,readonly" \\
  busybox:1.36 cat /data/journal.txt)
run --mount "type=volume,source=$source_volume,target=/data,readonly" \\
  busybox:1.36 tar -C /data -cf - journal.txt > "$backup_dir/journal.tar"
run -i --mount "type=volume,source=$restore_volume,target=/data" \\
  busybox:1.36 tar -C /data -xf - < "$backup_dir/journal.tar"
restored=$(run --mount "type=volume,source=$restore_volume,target=/data,readonly" \\
  busybox:1.36 cat /data/journal.txt)
printf 'До: %s\\nПосле: %s\\n' "$original" "$restored"
test "$original" = 'Alice: 5' && test "$restored" = "$original"
)
~~~

**Ожидаемый результат:** обе строки содержат Alice: 5. Первый контейнер удалён благодаря --rm, второй прочитал тот же том, третий создал архив, а четвёртый восстановил его в другом томе. Последняя проверка читает файл из восстановленного тома, а не оригинала. С помощью --label отмечаем собственные учебные тома; cleanup удаляет только тома, чья метка совпала, и временную копию. Его сообщение при ошибке не следует воспринимать как разрешение удалять другие тома.

Этот опыт проверяет лишь простой текстовый файл без активных записывающих процессов. Временный архив в лаборатории не является полноценным резервным копированием. В реальной эксплуатации храните копию отдельно и тестируйте восстановление.
`;

  const advanced = `## Что именно означает «резервная копия работает»

Для базы данных недостаточно получить архив каталога. Если один процесс меняет страницы данных, а другой копирует их в этот момент, архив может содержать файлы из несовместимых состояний. Нужен способ получить согласованную точку: штатный логический экспорт БД, поддерживаемая процедура физического резервирования или корректно организованный snapshot.

- **RPO** — сколько данных допустимо потерять. Например, если согласована потеря не более 15 минут изменений, копирование раз в сутки не удовлетворяет требованию.
- **RTO** — сколько времени допустимо восстанавливать сервис. Даже архив, который успешно распаковывается, не доказывает, что приложение вернётся в работу за час.
- **Checksum (контрольная сумма)** помогает заметить повреждение содержимого архива, но сама по себе не проверяет его полезность для приложения.

Проверяйте восстановление на отдельном новом ресурсе: сверяйте выбранные записи, ограничения целостности, версии схемы, права, фактическое время восстановления и доступность приложения. Не перезаписывайте исходную БД для первого опыта. Подробнее: [резервирование и восстановление](atlas:devops-backups). Документация: [volumes](https://docs.docker.com/engine/storage/volumes/), [bind mounts](https://docs.docker.com/engine/storage/bind-mounts/).

`;

  junior.body = introduction + junior.body;
  const start = lesson.body.indexOf("## Практика: данные переживают контейнер");
  const end = lesson.body.indexOf("## Резервное копирование и удаление", start);
  if (start < 0 || end < 0) throw new Error("Missing legacy Docker volume practice");
  const binding = `## Bind mount и tmpfs

При bind mount явно укажите источник и назначение, а если файлы нужны только для чтения — readonly. Например, §--mount type=bind,source=/путь/к/собственным/данным,target=/data,readonly§ показывает форму аргумента, а не команду для запуска: замените путь на существующий учебный каталог, проверьте context и права.

Bind mount связывает контейнер с файловой системой машины, на которой работает daemon. Для удалённого Docker контекста это не обязательно клиентский компьютер. §--mount§ обычно сообщает об отсутствующем bind source; короткий -v в некоторых случаях создаёт каталог.

Tmpfs предназначен для временных файлов (например, рабочий каталог промежуточного расчёта). Содержимое исчезает при остановке контейнера; возможны особенности swap. Не храните там единственную копию пользовательских данных.

`;
  lesson.body = introduction + advanced + lesson.body.slice(0, start) + binding + lesson.body.slice(end);
  lesson.body = lesson.body.replace("§docker volume rm atlas-data§", "§docker volume rm ИМЯ_ТОМА§");
})();
