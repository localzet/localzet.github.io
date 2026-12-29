(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "internet-certificates");
  const junior = window.ATLAS_LEVELS.junior[lesson.id];
  const intro = `## Кто подписал удостоверение?

Представьте школьный пропуск: на нём написано имя ученика и есть подпись администрации. Незнакомец тоже может напечатать карточку с любым именем. Пропуск полезен только тогда, когда охрана знает, чьей подписи доверяет, проверяет имя и срок действия.

В [TLS](atlas:internet-tls) похожую роль играет сертификат X.509. Это подписанный документ, который связывает открытый ключ с идентификатором сервиса. Закрытый ключ остаётся у владельца: во время согласования TLS сервер доказывает владение им. Один скопированный открытый сертификат ещё не даёт возможности выдать себя за его владельца.

## Откуда берётся доверие

- Корень (root CA): удостоверяющий центр, которому клиент уже доверяет по собственной настройке. Самоподписанный документ не становится доверенным автоматически.
- Промежуточный CA: получает от вышестоящего CA право подписывать сертификаты в пределах ограничений. Его сертификат сервер обычно передаёт вместе с конечным.
- Конечный сертификат (leaf): содержит открытый ключ сервиса, срок и имена, для которых его выпустили. Он не должен подписывать другие сертификаты.

![Путь проверки от сертификата сайта через промежуточный CA к доверенному корню](./assets/illustrations/internet-certificate-chain.svg)

Браузер строит цепочку от сайта до доверенного корня. Корень не обязательно присылает сервер, а даже если присылает, это не означает, что клиент ему доверяет. PKI — инфраструктура открытых ключей: правила выпуска, проверки, обновления, отзыва сертификатов и управления доверием.

## Почему возникают разные ошибки

- Имя: открыли atlas.test, а в сертификате указан другой адрес. Для DNS-имён современный стандарт проверки идентичности RFC 9525 использует dNSName в расширении Subject Alternative Name (SAN), а не устаревшее поле Common Name.
- Срок: текущий момент должен входить в период действия; неверные часы устройства тоже могут помешать проверке.
- Цепочка: клиент не нашёл промежуточный CA или не доверяет корню.
- Назначение: сертификат для клиентской аутентификации не обязан подходить для TLS-сервера. Расширения ограничивают допустимые способы использования ключа.

Проверьте себя: если [DNS](atlas:internet-dns) вернул правильный IP, но сертификат выдан для другого сайта, следует ли доверять ему? Нет: IP помогает доставить запрос, а проверка имени связывает соединение с ожидаемым сервисом.

HTTPS защищает соединение с проверенной идентичностью в рамках доверия клиента. Значок замка не оценивает безопасность содержимого сайта, честность его владельца или отсутствие программных ошибок.

`;
  const lab = String.raw`## Практика: настоящая цепочка доверия без Интернета

Понадобятся Python 3 и OpenSSL 3.x. Лаборатория создаст только временные учебные ключи и три сертификата, не меняет системное хранилище, не открывает сетевых портов и не использует публичные CA. Корень будет действовать семь дней, промежуточный сертификат пять, конечный один. Имена специально принадлежат тестовой зоне .test.

Сначала предскажите результат: правильно подписанный конечный сертификат пройдёт проверку имени и назначения только с полной цепочкой до доверенного корня. Уберите промежуточный сертификат, измените ожидаемое имя или время проверки — подпись останется прежней, но результат изменится.

~~~python
import os
import subprocess
import tempfile
import time
from pathlib import Path


def run(*args, expected_error=None):
    command = ["openssl", *args]
    result = subprocess.run(command, capture_output=True, text=True,
                            timeout=20, env={**os.environ, "LC_ALL": "C"})
    if expected_error is None:
        assert result.returncode == 0, result.stderr
    else:
        assert result.returncode != 0, "unexpected acceptance"
        assert f"error {expected_error} at " in result.stderr, result.stderr
    return result.stdout


with tempfile.TemporaryDirectory(prefix="atlas-pki-") as directory:
    p = Path(directory)
    def path(name):
        return str(p / name)

    # Root: explicit trust anchor, may sign one intermediate.
    run("req", "-new", "-x509", "-newkey", "ec",
        "-pkeyopt", "ec_paramgen_curve:prime256v1", "-noenc",
        "-keyout", path("root.key"), "-out", path("root.pem"),
        "-days", "7", "-subj", "/CN=Atlas Classroom Root",
        "-set_serial", "1",
        "-addext", "basicConstraints=critical,CA:TRUE,pathlen:1",
        "-addext", "keyUsage=critical,keyCertSign,cRLSign",
        "-addext", "subjectKeyIdentifier=hash")

    (p / "intermediate.ext").write_text(
        "basicConstraints=critical,CA:TRUE,pathlen:0\n"
        "keyUsage=critical,keyCertSign,cRLSign\n"
        "subjectKeyIdentifier=hash\n"
        "authorityKeyIdentifier=keyid:always\n", encoding="ascii")
    (p / "leaf.ext").write_text(
        "basicConstraints=critical,CA:FALSE\n"
        "keyUsage=critical,digitalSignature\n"
        "extendedKeyUsage=serverAuth\n"
        "subjectAltName=DNS:atlas.test\n"
        "subjectKeyIdentifier=hash\n"
        "authorityKeyIdentifier=keyid:always\n", encoding="ascii")

    for name, issuer, serial, days, cn in [
        ("intermediate", "root", "2", "5", "Atlas Classroom CA"),
        ("leaf", "intermediate", "3", "1", "Atlas Service"),
    ]:
        run("req", "-new", "-newkey", "ec",
            "-pkeyopt", "ec_paramgen_curve:prime256v1", "-noenc",
            "-keyout", path(name + ".key"),
            "-out", path(name + ".csr"), "-subj", "/CN=" + cn)
        run("x509", "-req", "-in", path(name + ".csr"),
            "-CA", path(issuer + ".pem"),
            "-CAkey", path(issuer + ".key"),
            "-set_serial", serial, "-days", days,
            "-extfile", path(name + ".ext"),
            "-out", path(name + ".pem"))

    identity = run("x509", "-in", path("leaf.pem"), "-noout",
                   "-ext", "subjectAltName")
    assert "DNS:atlas.test" in identity

    base = ["verify", "-x509_strict", "-CAfile", path("root.pem"),
            "-no-CApath", "-no-CAstore"]
    chain = ["-untrusted", path("intermediate.pem")]
    name = ["-verify_hostname", "atlas.test"]
    server = ["-purpose", "sslserver"]
    leaf = path("leaf.pem")

    run(*base, *chain, *name, *server, leaf)
    print("OK: full chain, name and purpose")

    run(*base, *name, *server, leaf, expected_error=20)
    print("REJECT: missing intermediate")

    run(*base, *chain, "-verify_hostname", "wrong.test",
        *server, leaf, expected_error=62)
    print("REJECT: wrong name")

    future = str(int(time.time()) + 2 * 86400)
    run(*base, *chain, *name, *server, "-attime", future,
        leaf, expected_error=10)
    print("REJECT: expired leaf")

    run(*base, *chain, *name, "-purpose", "sslclient",
        leaf, expected_error=26)
    print("REJECT: wrong purpose")
~~~

Сохраните код как pki.py и выполните python3 pki.py. Вы получите одну успешную проверку и четыре ожидаемых отказа. Числа ошибок в примере относятся к OpenSSL: 20 — недоступен сертификат локального издателя, 62 — несовпадение имени, 10 — истёк срок, 26 — неподходящее назначение. Проверка требует конкретной причины отказа, поэтому любой случайный сбой команды не считается успешным тестом.

- CAfile передаёт доверенный учебный корень только этому процессу. untrusted передаёт кандидата для построения пути, но не делает его trust anchor.
- basicConstraints и keyUsage определяют, может ли сертификат быть CA. pathlen ограничивает глубину промежуточных CA. SAN явно содержит имя сайта; serverAuth задаёт назначение конечного сертификата.
- attime меняет момент проверки в одном вызове, не системные часы.
- Временный каталог с закрытыми ключами удаляется при выходе, в том числе при исключении. Не используйте такие незашифрованные учебные ключи в настоящем сервисе.

Это настоящая проверка цепочки средствами OpenSSL, но не полноценная TLS-сессия, проверка отзыва, Certificate Transparency, публичного домена или политики конкретного браузера. OpenSSL CLI в некоторых случаях поддерживает устаревший fallback на CN; наш тест явно создаёт и проверяет SAN и не претендует на полную реализацию RFC 9525. Для реального сервиса нужны также проверка владения ключом в handshake, политика доверия приложения, проверка системного времени, корректная доставка цепочки и обновление сертификатов.

Первоисточники: [RFC 5280 — X.509 PKI](https://www.rfc-editor.org/rfc/rfc5280.html), [RFC 9525 — идентичность сервиса](https://www.rfc-editor.org/rfc/rfc9525.html), [OpenSSL verify](https://docs.openssl.org/3.5/man1/openssl-verify/), [параметры проверки OpenSSL](https://docs.openssl.org/3.5/man1/openssl-verification-options/).
`;
  junior.body = intro + "\n" + junior.body.replace(/^[\s\S]*?(?=## Практика)/, "").replace("## Практика", "## Дополнительная практика с доступом в Интернет");
  const previous = lesson.body.replace(/## Практика: читаем тестовый сертификат локально[\s\S]*?(?=## Цепочка, имена и расширения)/, "");
  lesson.body = intro + lab + "\n## Углубление: сертификаты и их жизненный цикл\n\n" + previous;
})();
