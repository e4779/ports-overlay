PORTNAME=	stash-marker-studio
DISTVERSION=	2.11.1
PORTREVISION=	3
CATEGORIES=	www

MAINTAINER=	e4779@4779.ru
COMMENT=	Keyboard reviewer for Stash scene markers (Next.js web app)
WWW=		https://github.com/dnke8088/stash-marker-studio-plus

LICENSE=	AGPLv3
LICENSE_FILE=	${WRKSRC}/LICENSE

# node: сборка Next.js в джейле, как в www/photofield. node_modules приезжает
# дистфайлом :npm — npm-регистрия из джейла недоступна. В дистфайле лежит и
# @next/swc-wasm-nodejs: под FreeBSD у Next нет нативного SWC, а когда пакета
# нет в node_modules, Next тянет его из регистрии во время сборки.
# Дистфайл не в git (.gitignore: *.tar.gz), как у photofield. Рецепт — на хосте:
#   git clone --depth 1 -b v${DISTVERSION} https://github.com/dnke8088/stash-marker-studio-plus /tmp/sms-src
#   cd /tmp/sms-src && npm ci --registry=https://npm-mirror.gitverse.ru --no-audit --no-fund
#   npm install --no-save --registry=https://npm-mirror.gitverse.ru \
#       @next/swc-wasm-nodejs@$(node -p "require('./node_modules/next/package.json').version")
#   tar czf stash-marker-studio-npm-deps-${DISTVERSION}.tar.gz -C /tmp/sms-src node_modules
# и положить в каталог порта, затем `make makesum`.
# USES=nodejs, а не зависимость `node:www/node` от метапорта: фреймворк портов
# разрешает голый target через which и записывает в пакет владельца
# исполняемого файла (node24), а poudriere сверяет эту запись с объявленным
# origin — и порт пересобирался при каждом запуске (2026-12-03).
# Major pinned: the tree default (lts) is 24, the host's system node is 26, and
# the two share /usr/local/bin/node. Drop the pin when lts is 26.
USES=		nodejs:26,build,run

USE_GITHUB=	yes
GH_ACCOUNT=	dnke8088
GH_PROJECT=	stash-marker-studio-plus
GH_TAGNAME=	v${DISTVERSION}

DISTFILES+=	stash-marker-studio-npm-deps-${DISTVERSION}.tar.gz:npm
MASTER_SITES+=	file://${.CURDIR}/:npm

# Пользователь сервиса _markerstudio (uid 1012) заводится на хосте руками, как _p2p
# у www/photofield: USERS/GROUPS здесь нельзя — фреймворк ищет группу в
# GIDs официального дерева (testport падает на «Creating groups»).
WWWDIR=		${PREFIX}/www/${PORTNAME}
PLIST_SUB+=	WWWDIR="${WWWDIR}"

# files/patch-*-VideoPlayer.tsx: играть файл напрямую (Stash отдаёт его с поддержкой
# Range), а на HLS переходить только если браузер файл не декодирует. У апстрима всегда
# HLS с живым перекодированием: ролик долго грузится и перематывается, а шкала с
# тегами и полоса внутри видео живут по разным длительностям (hlab, 2026-11-30).
USE_RC_SUBR=	${PORTNAME}
SUB_FILES=	pkg-message

# Next.js standalone: server.js с обрезанным node_modules; статика рядом
do-build:
	cd ${WRKSRC} && ${TAR} xf ${DISTDIR}/${DIST_SUBDIR}/stash-marker-studio-npm-deps-${DISTVERSION}.tar.gz
	cd ${WRKSRC} && ${SETENV} ${MAKE_ENV} NEXT_TELEMETRY_DISABLED=1 node_modules/.bin/next build
	cd ${WRKSRC} && ${CP} -R .next/static .next/standalone/.next/static

# Код приложения остаётся у root: сервис читает его, а пишет только свой конфигурационный
# файл — он в etc (образец ставится как @sample от имени сервиса), в дереве на него
# симлинк: приложение читает и пишет app-config.json в своём рабочем каталоге,
# а server.js делает chdir в каталог, где лежит сам.
do-install:
	(cd ${WRKSRC}/.next/standalone && ${COPYTREE_SHARE} . ${STAGEDIR}${WWWDIR})
	${INSTALL} -d ${STAGEDIR}${PREFIX}/etc/${PORTNAME}
	${INSTALL_DATA} -m 600 ${WRKSRC}/app-config.sample.json \
		${STAGEDIR}${PREFIX}/etc/${PORTNAME}/app-config.json.sample
	${LN} -sf ${PREFIX}/etc/${PORTNAME}/app-config.json ${STAGEDIR}${WWWDIR}/app-config.json
	${FIND} ${STAGEDIR}${WWWDIR} -type f -o -type l | ${SED} "s,^${STAGEDIR},," >> ${TMPPLIST}
	${FIND} ${STAGEDIR}${WWWDIR} -type d | ${SED} "s,^${STAGEDIR},@dir ," | ${SORT} -r >> ${TMPPLIST}

.include <bsd.port.mk>
