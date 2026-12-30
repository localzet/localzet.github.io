(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "crypto-aes");
  const text = `## Как сохранить письмо в тайне и заметить подмену?

Представьте ящик с замком и защитной пломбой. Замок не позволяет прочитать письмо без ключа, а пломба помогает заметить, если кто-то изменил содержимое или надпись на ящике. Современное аутентифицированное шифрование выполняет обе задачи математически: выдаёт шифротекст и тег, которые проверяются вместе с ключом, контекстом и nonce. Если проверка не проходит, приложение не получает доверенное письмо.

![AES-GCM защищает содержимое и проверяет неизменность открытого контекста](./assets/illustrations/crypto-aes-gcm-envelope.svg)

## Почему AES — не готовый протокол

AES преобразует один блок из 16 байт с помощью ключа. Размер ключа может быть 128, 192 или 256 бит, но размер блока при этом не меняется. Режим определяет, как обработать сообщение любой допустимой длины. Например, ECB одинаково шифрует одинаковые блоки одним ключом, что может сохранять заметные повторения в структурах данных. CBC и CTR сами по себе не подтверждают целостность: активное изменение шифротекста способно повлиять на результат.

AES-GCM — режим AEAD (authenticated encryption with associated data). Он сочетает шифрование и проверку целостности, включая дополнительные данные AAD. Для передачи защищённого сообщения обычно нужны:

- Ключ, которым владеют уполномоченные стороны. Долговременный ключ не отправляют вместе с шифротекстом.
- Nonce/IV, значение, которое не должно повторяться с одним и тем же ключом. Для GCM типична длина 96 бит (12 байт). Nonce передают вместе с сообщением.
- AAD — открытый контекст, который должен оставаться неизменным, например идентификатор версии протокола и получателя. Мы не скрываем его, но изменение ломает проверку.
- Шифротекст и тег аутентификации. При расшифровании нужно получить именно те AAD и nonce, которые использовались при шифровании.

Не путайте AEAD с цифровой подписью: любой владелец симметричного ключа может создать допустимое сообщение. Также правильный тег сам по себе не защищает от повторной доставки того же сообщения. Обработка повторов, последовательность сообщений, авторизация и организация ключей относятся к протоколу. Например, [TLS](atlas:internet-tls) связывает ключи с контекстом сеанса и управляет nonce для защищённых записей.

Повтор nonce при одном ключе опасен в GCM: он повторно использует часть ключевого потока и ослабляет аутентификацию. Не полагайтесь на часы, ID объекта без гарантии уникальности или случайный nonce без контроля количества сообщений. В реальной системе используйте готовый протокол/библиотеку, устойчивую к перезапуску схему уникальности и правила ротации. Ключи можно согласовать при помощи [X25519](atlas:crypto-rsa-dh) и получить разные ключи через KDF. Не используйте вместо криптографического ключа простой пароль.

## Практика: реальный AES-GCM и проверка повреждений

Понадобится Node.js с Web Crypto API. Сначала сравним результат AES-128-GCM с известным тест-вектором (нулевые ключ, nonce и блок — только открытые эталонные данные, никогда не реальные секреты). Отдельно создадим новый случайный AES-256 ключ и единственный nonce для одного учебного сообщения с AAD. Web Crypto возвращает plaintext только после успешной проверки тега. Никаких файлов, сети или постоянного хранения ключей.

~~~js
const {webcrypto} = require('node:crypto');
const assert = require('node:assert/strict');
const {subtle} = webcrypto;

async function main() {
  const algorithm = (iv, additionalData) => ({
    name: 'AES-GCM', iv, additionalData, tagLength: 128,
  });

  // Public test fixture: one operation with the known zero key and IV.
  const testKey = await subtle.importKey('raw', new Uint8Array(16),
    {name: 'AES-GCM'}, false, ['encrypt']);
  const vector = Buffer.from(await subtle.encrypt(
    algorithm(new Uint8Array(12), new Uint8Array()), testKey, new Uint8Array(16),
  ));
  assert.equal(vector.toString('hex'),
    '0388dace60b6a392f328c2b971b2fe78ab6e47d42cec13bdf53a67b21257bddf',
    'known vector');

  const key = await subtle.generateKey({name: 'AES-GCM', length: 256},
    false, ['encrypt', 'decrypt']);
  const wrongKey = await subtle.generateKey({name: 'AES-GCM', length: 256},
    false, ['encrypt', 'decrypt']);
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const aad = Buffer.from('version=1;recipient=lab');
  const plaintext = Buffer.from('synthetic school note');
  const ciphertext = Buffer.from(await subtle.encrypt(algorithm(iv, aad), key, plaintext));

  async function decrypt(k, nonce, context, encrypted) {
    return Buffer.from(await subtle.decrypt(algorithm(nonce, context), k, encrypted));
  }
  assert.deepEqual(await decrypt(key, iv, aad, ciphertext), plaintext, 'valid data');
  assert.equal(ciphertext.length, plaintext.length + 16, 'tag length');

  const changedCipher = Buffer.from(ciphertext);
  changedCipher[0] ^= 1;
  const changedTag = Buffer.from(ciphertext);
  changedTag[changedTag.length - 1] ^= 1;
  const wrongIv = Buffer.from(iv);
  wrongIv[0] ^= 1;
  for (const [label, args] of [
    ['ciphertext', [key, iv, aad, changedCipher]],
    ['tag', [key, iv, aad, changedTag]],
    ['AAD', [key, iv, Buffer.from('version=2;recipient=lab'), ciphertext]],
    ['nonce', [key, wrongIv, aad, ciphertext]],
    ['key', [wrongKey, iv, aad, ciphertext]],
  ]) {
    await assert.rejects(() => decrypt(...args), {name: 'OperationError'}, label);
  }
  console.log('AES-GCM known vector OK; valid plaintext restored');
  console.log('5 rejected: ciphertext, tag, AAD, nonce, key');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
~~~

Ожидаются две строки. Измените байт AAD или шифротекста: расшифрование отклонится, хотя ключ сохранился. Изменение тега или подстановка другого nonce также отвергаются. В выводе не показываются ключи или plaintext. Здесь AES-GCM возвращает ciphertext с тегом в конце; в других API поля могут быть отдельными. Проверять корректность формата и длины нужно по контракту конкретной библиотеки. В Node Crypto потоковое расшифрование иногда выдаёт байты до финальной проверки тега: такие байты нельзя применять или отдавать пользователю, пока проверка не завершена успешно. Поэтому в примере использован whole-message Web Crypto API.

Опыты не являются тестом производительности, доказательством безопасности любого формата хранения или рекомендацией многократно использовать nonce. Модель учебная: один случайный ключ, одно шифрование, однократное хранение в памяти. В полноценном приложении нужна строгая схема управления ключами и nonce, ограничение размеров, проверка метаданных, обработка ошибок без утечки информации.

Первоисточники: [NIST FIPS 197 — AES](https://csrc.nist.gov/pubs/fips/197/final), [NIST SP 800-38D — GCM](https://csrc.nist.gov/pubs/sp/800/38/d/final), [Node.js Web Crypto API](https://nodejs.org/api/webcrypto.html), [RFC 5116 — AEAD](https://www.rfc-editor.org/rfc/rfc5116.html).
`;
  lesson.body = text + "\n## Углубление: блочный шифр, режимы и аппаратное ускорение\n\n" + lesson.body;
})();
