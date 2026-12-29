(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "crypto-rsa-dh");
  const text = `## Как договориться о секрете, если канал видят другие?

Представьте двух школьников, которые общаются через открытую доску объявлений. В первом случае у одного есть запираемый ящик: любой может положить в него письмо и защёлкнуть замок, но только владелец ключа способен открыть. Это аналогия шифрования открытым ключом, например RSA-OAEP. В другом случае оба хотят независимо получить одинаковый секрет после обмена публичными данными. Это отдельная задача согласования ключа, для которой применяют Diffie–Hellman, в том числе X25519.

![Два механизма: RSA передаёт зашифрованное сообщение, X25519 согласует одинаковый секрет](./assets/illustrations/crypto-key-agreement.svg)

## RSA: публичный ключ не является паролем

RSA позволяет выполнить публичную операцию на одном ключе и специальную обратную операцию с закрытым ключом. Сам по себе математический алгоритм ещё не безопасный протокол. RSA-OAEP случайно преобразует короткое сообщение перед публичной операцией; два шифрования одного и того же сообщения обычно дают различные результаты. Цифровые подписи используют другой безопасный формат (например, RSA-PSS), а не просто «шифрование закрытым ключом». Подробнее — [основы криптографии](atlas:crypto-foundations) и [цифровые подписи](atlas:crypto-signatures).

RSA не шифрует произвольно большие файлы одним вызовом. Для RSA-OAEP граница сообщения равна k - 2 × hLen - 2, где k — размер модуля RSA в байтах, hLen — длина выходного хеша OAEP. Например, 2048 бит = 256 байт, SHA-256 = 32 байта, поэтому максимум 190 байт. Практические гибридные схемы защищают небольшой случайный симметричный ключ, а большие данные — [аутентифицированным шифрованием](atlas:crypto-aes). Не собирайте свой формат и протокол из примитивов, используйте готовые библиотеки и стандарты.

## X25519: ключ не передаётся готовым

У Алисы и Бориса есть свои временные закрытые ключи a и b. Они отправляют друг другу только открытые значения A и B. Каждый вызывает функцию согласования со своим закрытым ключом и открытым ключом другой стороны. Полученные 32 байта совпадают. В нормальном протоколе из согласованного секрета с помощью KDF (например, HKDF) выводят ключи для разных целей, связывая их с контекстом сеанса. Сам результат X25519 не следует напрямую трактовать как готовый ключ конкретного шифра. Неожиданный ключ или нулевой секрет нужно отвергать по правилам выбранной библиотеки и протокола.

Это не подтверждает личность собеседника: если активный посредник меняет оба открытых значения на свои, он может согласовать по одному секрету с Алисой и Борисом. Поэтому [TLS](atlas:internet-tls) связывает согласование ключа с проверенным сертификатом и подписью обмена. При временных ключах и надлежащем уничтожении материала сеанса возможно свойство прямой секретности: поздняя утечка долговременного ключа подписи не раскрывает старый сеанс. Само наличие DH не гарантирует это свойство.

## Практика: реальные OpenSSL RSA-OAEP и X25519

Нужны Python 3 и OpenSSL 3.x. Создадим только временные учебные ключи в локальном каталоге. Ни ключи, ни согласованный секрет не печатаются. Мы не открываем сеть и не меняем доверенные сертификаты. Это проверка двух криптографических механизмов, а не реализация безопасного сетевого протокола.

~~~python
from pathlib import Path
import subprocess
import tempfile


def run(*args, data=None):
    return subprocess.run(["openssl", *map(str, args)],
                          input=data, capture_output=True, timeout=15)


def checked(*args, data=None):
    result = run(*args, data=data)
    assert result.returncode == 0, result.stderr
    return result.stdout


with tempfile.TemporaryDirectory() as tmp:
    directory = Path(tmp)

    def generate(label, algorithm, *options):
        private = directory / (label + ".key")
        public = directory / (label + ".pub")
        checked("genpkey", "-algorithm", algorithm, *options, "-out", private)
        checked("pkey", "-in", private, "-pubout", "-out", public)
        return private, public

    a, A = generate("alice", "X25519")
    b, B = generate("boris", "X25519")
    c, C = generate("other", "X25519")

    def derive(private, peer):
        secret = checked("pkeyutl", "-derive", "-inkey", private,
                         "-peerkey", peer)
        assert len(secret) == 32 and any(secret), "invalid secret"
        return secret

    left = derive(a, B)
    right = derive(b, A)
    assert left == right, "same shared secret"
    assert derive(a, C) != right, "different peer"
    assert derive(c, A) != left, "third party paired with Alice"
    print("X25519: same secret for correct peers; other peer differs")

    private, public = generate("rsa", "RSA", "-pkeyopt", "rsa_keygen_bits:2048")
    wrong_private, _ = generate("rsa-other", "RSA", "-pkeyopt", "rsa_keygen_bits:2048")
    oaep = ("-pkeyopt", "rsa_padding_mode:oaep",
            "-pkeyopt", "rsa_oaep_md:sha256", "-pkeyopt", "rsa_mgf1_md:sha256")
    message = b"synthetic school note"

    def encrypt(body):
        return run("pkeyutl", "-encrypt", "-pubin", "-inkey", public, *oaep, data=body)

    def decrypt(key, body):
        return run("pkeyutl", "-decrypt", "-inkey", key, *oaep, data=body)

    first = encrypt(message)
    second = encrypt(message)
    assert first.returncode == second.returncode == 0, "RSA encrypt"
    assert first.stdout != second.stdout, "fresh OAEP randomness"
    restored = decrypt(private, first.stdout)
    assert restored.returncode == 0 and restored.stdout == message, "correct private key"
    assert decrypt(wrong_private, first.stdout).returncode != 0, "wrong private key"
    corrupted = bytes([first.stdout[0] ^ 1]) + first.stdout[1:]
    assert decrypt(private, corrupted).returncode != 0, "corrupted ciphertext"
    limit = encrypt(b"x" * 190)
    assert limit.returncode == 0, "OAEP limit 190"
    assert encrypt(b"x" * 191).returncode != 0, "OAEP over limit"
    print("RSA-OAEP: randomized encryption, correct key restores message")
    print("RSA-OAEP: wrong key, corrupted data and 191-byte input rejected")
~~~

После запуска должны появиться три строки, а временный каталог удалится. Первая строка доказывает согласование правильных пар ключей, не идентичность людей за ними. Вторая подтверждает реальное шифрование и расшифрование. Третья — проверенные отказы. Случайные ключи и шифротексты при повторе меняются, результат проверки сохраняется. Самостоятельно замените публичный ключ собеседника: совпадение исчезнет. Это лаборатория, а не рекомендации по длине ключей для нового продукта; в приложении используйте актуальную политику криптобиблиотеки и протоколы с аутентификацией.

Первоисточники: [RFC 7748 — X25519](https://www.rfc-editor.org/rfc/rfc7748.html), [RFC 8017 — RSA-OAEP/RSA-PSS](https://www.rfc-editor.org/rfc/rfc8017.html), [RFC 9846 — TLS 1.3](https://www.rfc-editor.org/rfc/rfc9846.html), [OpenSSL pkeyutl](https://docs.openssl.org/3.5/man1/openssl-pkeyutl/).
`;
  const previous = lesson.body.replace(/## Как исследовать без написания криптобиблиотеки[\s\S]*?(?=## Что нужно запомнить)/, "");
  lesson.body = text + "\n## Углубление: математика и прямая секретность\n\n" + previous;
})();
