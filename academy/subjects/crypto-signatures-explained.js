(function () {
  const lesson = window.ATLAS_DATA.lessons.find(item => item.id === "crypto-signatures");
  const text = `## Кто подписал школьное объявление?

Представьте школьный приказ: дата, номер и текст. Печать рядом с приказом сама по себе ничего не доказывает: её картинку можно скопировать. Цифровая подпись вычисляется для конкретных байтов документа с помощью закрытого ключа. Получатель проверяет эти байты и подпись открытым ключом. Измените даже пробел, и проверка прежней подписи уже не пройдёт.

![Подпись связывает документ с закрытым ключом, проверка требует доверенного открытого ключа](./assets/illustrations/crypto-signature-trust.svg)

## Что именно подтверждает подпись?

- Закрытый ключ нужен для создания подписи; его не передают проверяющим.
- Открытый ключ позволяет любому проверять подпись, но не создавать её от имени владельца.
- Подпись не скрывает документ: для конфиденциальности нужен отдельный механизм, например [AES-GCM](atlas:crypto-aes).
- Корректная подпись доказывает соответствие сообщения и ключа, но не личность владельца ключа. Если злоумышленник подменит документ, подпись и открытый ключ одновременно, математическая проверка может пройти. Поэтому связывайте ключ с доверенным источником: закреплённым ключом, [сертификатом](atlas:internet-certificates) или доверенным реестром.
- Подпись не означает, что действие разрешено или что сообщение ещё актуально. Например, подписанное приглашение можно повторно предъявить. Получатель отдельно проверяет назначение, срок, получателя и факт использования.

## Три разных семейства

RSA-PSS использует RSA с вероятностным кодированием подписи (с солью). ECDSA основан на эллиптических кривых и зависит от безопасного выбора одноразового числа: повтор или предсказуемость такого числа могут раскрыть закрытый ключ. Ed25519 — конкретная схема EdDSA с детерминированным вычислением подписи для одного сообщения и ключа. Это не значит, что можно создавать ключи без хорошей случайности. В каждом случае используйте библиотеку, а не самостоятельно придуманную формулу. [RSA и X25519](atlas:crypto-rsa-dh) помогают отличать подпись от шифрования и согласования ключа: X25519 — обмен ключами, Ed25519 — подпись.

## Практика: настоящая подпись Ed25519 в Node.js

Создадим два временных ключа в памяти: доверенный школьный и посторонний. Подпишем точную строку UTF-8. Проверяющий получает ожидаемый открытый ключ из заранее доверенной настройки, а не из сообщения. Сравним правильный документ и четыре изменения. В реальном протоколе используйте его стандартный формат подписываемого контекста и сериализации; здесь формат фиксирован только для учебного примера.

~~~js
const {generateKeyPairSync, sign, verify} = require('node:crypto');
const assert = require('node:assert/strict');

const school = generateKeyPairSync('ed25519');
const other = generateKeyPairSync('ed25519');
const note = Buffer.from('school-notice:v1;id=42;message=Library open', 'utf8');
const signature = sign(null, note, school.privateKey);
const trustedKey = school.publicKey;

function check(document, proof, key = trustedKey) {
  return verify(null, document, key, proof);
}
assert.equal(check(note, signature), true, 'valid');
const changed = Buffer.from(note);
changed[changed.length - 1] ^= 1;
assert.equal(check(changed, signature), false, 'document');
const changedProof = Buffer.from(signature);
changedProof[0] ^= 1;
assert.equal(check(note, changedProof), false, 'signature');
assert.equal(check(note, signature, other.publicKey), false, 'wrong key');
const wrongSignerProof = sign(null, note, other.privateKey);
assert.equal(check(note, wrongSignerProof), false, 'untrusted signer');

// A mathematically valid signature from an unrelated key is not trusted.
assert.equal(check(note, wrongSignerProof, other.publicKey), true);
assert.equal(check(note, signature), true, 'replay still verifies');
console.log('Ed25519 valid; 4 refusals; untrusted self-verification and replay distinguished');
~~~

Изменив документ, вы не изменили исходную подпись, поэтому проверка отклоняет его. Последние две проверки особенно важны: подпись постороннего тоже корректна под его собственным ключом; повтор оригинала остаётся математически корректным. В реальном приложении полученный из сети ключ нужно сверять с доверенным, а право на действие и повтор проверять отдельно.

Не публикуйте закрытый ключ, даже если его можно хранить в файле. Для реальных подписей учитывайте формат, управление ключами, ротацию, отзыв, разделение назначений и требования конкретного стандарта. Результат эксперимента не доказывает безопасность всей системы.

Первоисточники: [RFC 8032 — EdDSA](https://www.rfc-editor.org/rfc/rfc8032), [RFC 8017 — RSA-PSS](https://www.rfc-editor.org/rfc/rfc8017), [Node.js Crypto](https://nodejs.org/api/crypto.html).
`;
  lesson.body = text + "\n## Углубление: устройство схем цифровой подписи\n\n" + lesson.body;
})();
