# uz-proxy

So'rovlarni O'zbekistondagi server IP'si orqali yuboradigan kichik proxy.

Ba'zi saytlar faqat O'zbekistondan ochiladi. Ilovangiz chet eldagi serverda bo'lsa, so'rovni shu proxy'ga yuboradi, proxy esa uni saytga o'z IP'sidan jo'natib, javobni qaytaradi.

```
ilova (chet el) → uz-proxy (O'zbekiston) → sayt
```

## O'rnatish

O'zbekistondagi serverda:

```bash
git clone https://github.com/ix1osbek/uz-proxy.git
cd uz-proxy
cp .env.example .env
```

`.env` ni to'ldiring:

- `PORT`: proxy porti
- `PROXY_KEY`: maxfiy kalit, `openssl rand -hex 32` bilan yarating
- `ALLOWED_HOSTS`: ruxsat etilgan saytlar, vergul bilan, probelsiz

Sertifikat yarating (`SERVER_IP` o'rniga server IP'sini yozing):

```bash
mkdir certs
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 \
  -subj "/CN=uz-proxy" -addext "subjectAltName=IP:SERVER_IP" \
  -keyout certs/key.pem -out certs/cert.pem
sudo chown 1000:1000 certs/key.pem
```

Ishga tushiring:

```bash
docker compose up -d --build
```

Firewall'da portni faqat o'z ilovangiz serveriga oching.

## Ishlatish

`cert.pem` ni ilova serveriga ko'chiring va so'rov yuboring:

```bash
curl --cacert cert.pem https://SERVER_IP:8445/api/v1/proxy \
  -H "Content-Type: application/json" \
  -H "X-Proxy-Key: KALIT" \
  -d '{"url":"https://example.uz/api","method":"GET","headers":{"Accept":"application/json"}}'
```

`method`, `headers` va `body` ixtiyoriy. Javobda `X-Proxy-Error: 1` bo'lsa, xato saytdan emas, proxy'dan kelgan.

`.env` va `certs/key.pem` ni hech kimga bermang va gitga qo'shmang.
