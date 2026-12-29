(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "internet-tls");
  const text = `## TLS: закрытый разговор с проверенным собеседником

Представьте, что хотите переслать заявление в школьную канцелярию. Недостаточно спрятать записку в закрытый конверт: сначала нужно убедиться, что его получит именно канцелярия, а не незнакомец, который назвался секретарём. TLS решает похожие две задачи: согласует защищённый канал и проверяет личность собеседника.

При открытии HTTPS-адреса клиент получает IP через [DNS](atlas:internet-dns), затем обычно устанавливает [TCP](atlas:internet-tcp) или QUIC для [HTTP/3](atlas:internet-http3). TLS 1.3 согласует параметры защиты. После этого [HTTP](atlas:internet-http) может передавать прикладные сообщения. В QUIC TLS встроен в механизм установления соединения, а защищённые QUIC-пакеты не являются обычными TLS-записями поверх TCP.

## Три разных вида работы с ключами

- Ключи согласования. Клиент и сервер обмениваются открытыми значениями и вычисляют общий секрет, не отправляя его целиком по сети. В обычном новом сертификатном handshake TLS 1.3 это обмен временными ключами (EC)DHE.
- Аутентификация. Сервер предъявляет сертификат и доказывает владение соответствующим закрытым ключом, подписывая нужную часть истории согласования. Клиент проверяет цепочку доверия, допустимые назначения сертификата, срок его действия и совпадение имени сервиса.
- Защита сообщений. Из общего секрета и истории handshake выводятся ключи с помощью HKDF. Для прикладных данных используются симметричные ключи и AEAD: шифрование одновременно с проверкой целостности. Открытый сертификат не является ключом шифрования каждого HTTP-запроса.

![Согласование ключей, проверка сервера и защищённые данные](./assets/illustrations/internet-tls-handshake.svg)

Подпись удостоверяющего центра подтверждает связь открытого ключа с удостоверенной личностью в рамках правил PKI. Проверка имени тоже обязательна: корректно подписанный сертификат для другого сайта не подходит. Подробности — [сертификаты X.509](atlas:internet-certificates). TLS не доказывает, что владелец сайта заслуживает доверия, не исправляет утечки в приложении и не гарантирует безопасность данных после расшифрования на сервере.

## Практика: настоящий handshake в памяти

Вам понадобятся Python 3 с модулем ssl и OpenSSL 3 в терминале. Мы не запускаем сервер, не слушаем порт и ничего не отправляем в Интернет. Создадим временный учебный удостоверяющий центр и сертификат только для school.example, затем соединяем два объекта TLS через буферы памяти. Каждый буфер хранит байты, которые в настоящем приложении передавались бы по сети. Только клиент этой лаборатории доверяет созданному центру; системное хранилище сертификатов не меняется.

~~~python
import ssl
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

def issue_certificates(folder):
    def openssl(*args):
        subprocess.run(["openssl", *args], cwd=folder, check=True,
                       stdout=subprocess.DEVNULL, stderr=subprocess.PIPE,
                       timeout=20)

    openssl("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2",
            "-subj", "/CN=Atlas lab CA", "-keyout", "ca.key", "-out", "ca.pem",
            "-addext", "basicConstraints=critical,CA:TRUE",
            "-addext", "keyUsage=critical,keyCertSign,cRLSign")
    openssl("req", "-new", "-newkey", "rsa:2048", "-nodes",
            "-subj", "/CN=school.example", "-keyout", "server.key",
            "-out", "server.csr")
    (folder / "extensions.cnf").write_text(
        "basicConstraints=critical,CA:FALSE\\n"
        "keyUsage=critical,digitalSignature\\n"
        "extendedKeyUsage=serverAuth\\n"
        "subjectAltName=DNS:school.example\\n"
    )
    openssl("x509", "-req", "-in", "server.csr", "-CA", "ca.pem",
            "-CAkey", "ca.key", "-CAcreateserial", "-days", "1",
            "-extfile", "extensions.cnf", "-out", "server.pem")

def exchange(folder, hostname, trusted):
    client_ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    server_ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    for ctx in (client_ctx, server_ctx):
        ctx.minimum_version = ssl.TLSVersion.TLSv1_3
    if trusted:
        client_ctx.load_verify_locations(cafile=str(folder / "ca.pem"))
    server_ctx.load_cert_chain(str(folder / "server.pem"),
                               str(folder / "server.key"))
    c_in, c_out = ssl.MemoryBIO(), ssl.MemoryBIO()
    s_in, s_out = ssl.MemoryBIO(), ssl.MemoryBIO()
    client = client_ctx.wrap_bio(c_in, c_out, server_hostname=hostname)
    server = server_ctx.wrap_bio(s_in, s_out, server_side=True)

    def transfer(source, destination):
        data = source.read()
        if data:
            destination.write(data)

    done = [False, False]
    for _ in range(32):
        for i, peer in enumerate((client, server)):
            if not done[i]:
                try:
                    peer.do_handshake()
                    done[i] = True
                except ssl.SSLWantReadError:
                    pass
            transfer(c_out, s_in)
            transfer(s_out, c_in)
        if all(done):
            break
    assert all(done), "handshake incomplete"
    assert client.version() == "TLSv1.3"
    payload = b"Atlas: protected message"
    client.write(payload)
    transfer(c_out, s_in)
    assert server.read(4096) == payload, "data mismatch"

with TemporaryDirectory(prefix="atlas-tls-") as directory:
    folder = Path(directory)
    issue_certificates(folder)
    exchange(folder, "school.example", True)
    print("TLS 1.3: verified handshake and message")
    for name, trusted in [("other.example", True), ("school.example", False)]:
        try:
            exchange(folder, name, trusted)
        except ssl.SSLCertVerificationError:
            print("rejected:", name, "trusted CA" if trusted else "no trusted CA")
        else:
            raise AssertionError("certificate validation failed to reject")
~~~

В первом случае handshake и обмен сообщением действительно проходят через OpenSSL, в двух остальных библиотека отвергает сертификат. Удалять системные сертификаты или отключать check_hostname/CERT_REQUIRED ради успешного подключения не нужно. Если проверка на реальном сайте не проходит, исследуйте имя, цепочку, системное время, конфигурацию доверия и назначение сертификата. Не путайте лабораторию с проверкой реальной сети, производительности, TLS-терминации или всех атак на протокол.

Первоисточники: [RFC 9846 — TLS 1.3](https://www.rfc-editor.org/rfc/rfc9846.html), [RFC 9525 — проверка личности сервиса](https://www.rfc-editor.org/rfc/rfc9525.html), [документация Python ssl](https://docs.python.org/3/library/ssl.html).
`;
  lesson.body = text + "\n## Углубление: история SSL, handshake и криптографические механизмы\n\n" + lesson.body;
})();
