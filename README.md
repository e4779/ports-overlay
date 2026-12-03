# ports-overlay — свои порта hlab

Poudriere-оверлей домашнего сервера hlab (FreeBSD 15.1): свои порта и
переопределения официальных. Фабрика собирает из них пакеты в подписанный
репозиторий `hlab`.

**Этот репозиторий — и есть набор.** Каждый `category/port/Makefile` здесь
входит в сборку. Отдельного списка нет.

## Переопределения

Тот же путь, что в дереве; копия побеждает. Каждый должен стоять в
`PACKAGE_FETCH_BLACKLIST` (`poudriere.conf` на хосте): иначе poudriere скачает
из quarterly готовый бинарник под нашим именем, и правки молча пропадут.

| Порт | Зачем |
|---|---|
| `misc/llama-cpp` | мастер-снапшот вместо релиза |
| `misc/py-transformers` | 4.57.6 без стека torch (пин audiomuse-ai) |
| `misc/py-safetensors` | без `pytorch` в RUN_DEPENDS |
| `net/microsocks` | патч v4-only |

## Свои порта (в дереве нет)

- `audio/audiomuse-ai`, `textproc/ctranslate2`, `textproc/py-ctranslate2`,
  `textproc/py-lexilang`, `textproc/py-minisbd`, `textproc/py-wn`
- `www/libretranslate`, `textproc/py-argos-translate-lt`,
  `textproc/py-argos-translate-files`
- `multimedia/stash`, `www/stash-marker-studio`, `www/photofield`
- `www/copyparty`, `www/py-flask-swagger`, `www/py-flask-swagger-ui`
- `deskutils/taskmd`, `editors/mg-troglobit`, `sysutils/bhyve-uartfix`

## Сборка

```sh
doas poudriere ports -u -p default      # дерево живёт на квартальной ветке

find ~/projects/ports-overlay -mindepth 3 -maxdepth 3 -name Makefile \
    | sed 's|.*/ports-overlay/||; s|/Makefile$||' | sort > /tmp/hlab-pkglist

doas sh -c 'nohup poudriere bulk -j 151amd64 -O homelab -f /tmp/hlab-pkglist \
    > /var/log/hlab-bulk.log 2>&1 &'

pkg update && pkg install <name>       # репозиторий hlab имеет priority
```

- `bulk -c` никогда: чистит весь репозиторий. Своё пересобирают через `-C`
  (только перечисленное).
- Один порт: `doas poudriere testport -O homelab -o <cat>/<name> -j 151amd64`.
- Дерево следует ветке из refspec клона (сейчас `2026Q4`); пин по коммиту не
  используется.
- Сначала `bulk -n`. Если в `Ports to build` кроме наших портов оказалось
  много чужих, quarterly ещё не опубликовал сборку этого состояния дерева:
  подожди день-два, иначе будешь собирать из исходников то, что придёт готовым.

Runbook: `topic/pkg-factory/05-pkg-factory.md` в
[e4779/homelab](https://github.com/e4779/homelab).

## Лицензия

Файлы упаковки и патчи — ISC (см. [LICENSE](LICENSE)). Портируемое
программное обеспечение распространяется по своим лицензиям upstream и НЕ
входит в охват этой лицензии; лицензия каждого порта — в его `Makefile`
(`LICENSE=`).
