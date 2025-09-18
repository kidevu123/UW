# Troubleshooting

- If Caddy can't get a cert, use a DNS record pointing to your host or run on LAN with TLS internal by setting `TLS_INTERNAL=true` in `.env` before first start.
- If OpenWebUI is not reachable, check the container logs and verify ports are not blocked.
- For Piper TTS, confirm the `piper-rest` container is healthy.
- Media issues: verify MinIO credentials and bucket creation logs.
