(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "internet-dnssec");
  const text = `## Как отличить настоящий адрес от подменённого?

Представьте, что школьная администрация вывешивает расписание на стенде. Кто-то может приклеить поверх лист с другим номером кабинета. Если у каждого официального листа есть проверяемая цифровая подпись администрации, вы сможете отличить заменённый лист. Но сначала нужно знать, какому ключу доверять. Получить новый ключ с того же поддельного листа недостаточно.

Так устроена защита [DNS](atlas:internet-dns) от незаметной подмены записей. DNSSEC позволяет резолверу проверить, что подписанные данные соответствуют доверенной зоне, а не случайному ключу. Это проверка происхождения и целостности, не шифрование, не проверка порядочности сайта и не замена [TLS](atlas:internet-tls).

![Цепочка от опоры доверия через DS, DNSKEY и подпись набора A-записей](./assets/illustrations/internet-dnssec-chain.svg)

## Что именно проверяется

- RRset — все записи с одинаковым именем, типом и классом. Например, несколько IPv4-адресов одного имени образуют набор A-записей.
- RRSIG — подпись набора, с указанием алгоритма, ключа и интервала действия.
- DNSKEY — публичный ключ зоны. Вместе с подписанным набором DNSKEY позволяет проверять остальные наборы.
- DS — запись в родительской зоне, содержащая в том числе дайджест имени и DNSKEY дочерней зоны. Сначала проверяется подпись родителя над DS; только потом найденный дочерний ключ сопоставляется с DS. Самостоятельно подписанные данные без доверенной цепочки доказательством не являются.
- Trust anchor — заранее доверенная опора, обычно публичный корневой KSK или сведения о нём. Её нельзя принимать из непроверенного ответа.

Резолвер также проверяет доказательство отсутствия записей (NSEC или NSEC3), когда зона подписана. Отказ в проверке подписи не доказывает, что домена нет. Состояния DNSSEC различаются: secure — цепочка проверена; insecure — доказана неподписанная делегация; bogus — ожидали проверяемую цепочку, но она не прошла; indeterminate — недостаточно опоры или условий для определения. Не приравнивайте insecure к bogus; обычный проверяющий резолвер при bogus, как правило, возвращает SERVFAIL. Неверные часы способны сделать действующую подпись просроченной.

## Практика: настоящие подписи, упрощённые DNS-данные

Используем Python 3 и OpenSSL 3.x, временные ключи ECDSA P-256. Условный родитель подписывает описание делегации, где записан SHA-256 публичного ключа ребёнка. Ребёнок подписывает имя, тип, адрес и время действия. Затем приложение проверяет всё по порядку. Это учебный формат JSON, а не DNS wire format: настоящий DS вычисляется из канонического имени владельца и RDATA DNSKEY, а RRSIG охватывает канонический набор записей и поля подписи. Мы не запускаем DNS-сервер и не меняем настройки системы.

~~~python
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile


def run(*args, data=None):
    return subprocess.run(["openssl", *map(str, args)],
                          input=data, capture_output=True, timeout=5)


def encode(obj):
    return json.dumps(obj, sort_keys=True, separators=(",", ":")).encode()


with tempfile.TemporaryDirectory() as tmp:
    directory = Path(tmp)

    def generate(label):
        private = directory / (label + ".key")
        public = directory / (label + ".pub")
        result = run("genpkey", "-algorithm", "EC", "-pkeyopt",
                     "ec_paramgen_curve:prime256v1", "-out", private)
        assert result.returncode == 0, result.stderr
        result = run("pkey", "-in", private, "-pubout", "-out", public)
        assert result.returncode == 0, result.stderr
        return private, public

    def digest(public):
        result = run("pkey", "-pubin", "-in", public, "-outform", "DER")
        assert result.returncode == 0, result.stderr
        return hashlib.sha256(result.stdout).hexdigest()

    def sign(private, obj):
        result = run("dgst", "-sha256", "-sign", private, data=encode(obj))
        assert result.returncode == 0, result.stderr
        return result.stdout

    def verify(public, obj, signature):
        sig_path = directory / "check.sig"
        sig_path.write_bytes(signature)
        return run("dgst", "-sha256", "-verify", public,
                   "-signature", sig_path, data=encode(obj)).returncode == 0

    root_key, root_public = generate("root")
    child_key, child_public = generate("child")
    other_key, other_public = generate("other")
    delegation = {"zone": "school.example.", "digest": digest(child_public)}
    record = {"name": "www.school.example.", "type": "A",
              "address": "192.0.2.10", "start": 100, "end": 200}
    ds_sig = sign(root_key, delegation)
    record_sig = sign(child_key, record)

    def validate(ds, ds_signature, key, answer, signature, now):
        if not verify(root_public, ds, ds_signature):
            return "BAD_PARENT_SIGNATURE"
        if digest(key) != ds["digest"]:
            return "BAD_CHILD_KEY"
        if answer["name"] != "www." + ds["zone"] or answer["type"] != "A":
            return "BAD_NAME_OR_TYPE"
        if not verify(key, answer, signature):
            return "BAD_RECORD_SIGNATURE"
        if not answer["start"] <= now <= answer["end"]:
            return "BAD_TIME"
        return "SECURE"

    assert validate(delegation, ds_sig, child_public, record, record_sig, 150) == "SECURE", "valid"
    fake_ds = {**delegation, "digest": digest(other_public)}
    assert validate(fake_ds, ds_sig, other_public, record, record_sig, 150) == "BAD_PARENT_SIGNATURE", "parent tampered"
    assert validate(delegation, ds_sig, other_public, record, record_sig, 150) == "BAD_CHILD_KEY", "wrong key"
    fake_record = {**record, "address": "192.0.2.99"}
    assert validate(delegation, ds_sig, child_public, fake_record, record_sig, 150) == "BAD_RECORD_SIGNATURE", "record tampered"
    wrong_name = {**record, "name": "www.other.example."}
    assert validate(delegation, ds_sig, child_public, wrong_name, sign(child_key, wrong_name), 150) == "BAD_NAME_OR_TYPE", "wrong name"
    for now in (99, 201):
        assert validate(delegation, ds_sig, child_public, record, record_sig, now) == "BAD_TIME", "time bound"
    print("SECURE: valid signed delegation and record")
    print("6 rejected: parent, key, record, name, early, expired")
~~~

Сохраните код и запустите в терминале. Временный каталог с ключами удаляется автоматически. Первая строка результата означает, что обе подписи и связь ключей проверены. Вторая — что шесть отрицательных сценариев отвергнуты. Не используйте такие временные незашифрованные ключи в настоящем сервисе. Подставьте чужой ключ или измените адрес, оставив подпись: проверка отвергнет данные. Подписывать уже изменённые данные своим достоверным ключом технически возможно — DNSSEC не защищает от владельца зоны, который сам публикует неверный IP.

Пример не реализует избыточные ключи, форматы DS/DNSKEY/RRSIG, NSEC/NSEC3, серийную арифметику времени DNSSEC или сам DNS-протокол. Его цель — доказать различие между проверкой подписи и доверием к ключу.

## Смена корневой опоры

По [отчёту IANA](https://www.iana.org/news/2026/root-zone-ksk-rollover-completed-as-planned) от октября 2026 года, смена корневого KSK завершилась 11 октября 2026 года. На 30 декабря 2026 года [официальный график](https://www.iana.org/dnssec/files) предусматривает отзыв KSK-2017 11 января 2027 года; это план, не уже состоявшееся событие. Корневой KSK подписывает набор DNSKEY, а не каждый адрес в Интернете. Не подменяйте опору вручную и не выключайте проверку для устранения SERVFAIL: проверьте часы, цепочку, настройки доверия и рекомендации своего резолвера.

Для диагностики dig +dnssec запрашивает DNSSEC-данные, но сам по себе не доказывает локальную валидацию; AD означает утверждение доверенного проверяющего резолвера о проверке возвращённых данных, а не самостоятельный результат dig. Проверяйте отдельно DNSSEC и HTTPS. Подробнее: [RFC 4033](https://www.rfc-editor.org/rfc/rfc4033.html), [RFC 4034](https://www.rfc-editor.org/rfc/rfc4034.html), [RFC 4035](https://www.rfc-editor.org/rfc/rfc4035.html), [RFC 9499](https://www.rfc-editor.org/rfc/rfc9499.html).
`;
  const previous = lesson.body.replace('начал подписывать корневую DNS-зону', 'начал подписывать набор DNSKEY корневой зоны');
  lesson.body = text + "\n## Углубление: роли ключей и диагностика\n\n" + previous;
})();
