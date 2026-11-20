# hlab overlay: llama.cpp master snapshot b12557 / b94959a6 (2026-11-19)
# WHY: pinned to post-v1.0.0 master (v1.0.0 = b12359, 2026-11-13; official
# port is at b12181) for the gemma4/mtmd fixes that landed after it (tool
# call during thought #32232, video aspect/rotation #32267) and the 1.0.0
# API/features themselves. llama.cpp has no stable branches: release tags
# are frozen master commits, so master snapshots are the honest pin.
# Bundles ggml from the same tree (LLAMA_USE_SYSTEM_GGML off) WITH
# GGML_VULKAN=ON (bundled ggml defaults Vulkan OFF — without the flag the
# binary has no GPU backend). No FreeBSD shim needed anymore: upstream
# sets _XOPEN_SOURCE=700 for FreeBSD (ggml/src/CMakeLists.txt, #31701).
# The ggml-cpu CMakeLists patch mirrors misc/ggml's FREEBSD_ALLOW_ADVANCED_
# CPU_FEATURES handling. The native Vulkan llama-server is the FALLBACK
# lane (runbook 25; production = llama_server_cuda via linuxulator).
# Delete this overlay port when the official port bumps past b12504;
# pkg upgrade will then prefer the official one (any version > 12504.*
# wins).

PORTNAME=	llama-cpp
PORTVERSION=	12557.20261120.1
CATEGORIES=	misc # machine-learning
MASTER_SITES=	https://huggingface.co/buckets/ggml-org/llama-ui/resolve/${UI_ASSETS_TAG}/:ui_assets
DISTFILES=	dist.tar.gz:ui_assets \
		dist.tar.gz.sha256:ui_assets
DIST_SUBDIR=	llama-cpp-12557.20261120
EXTRACT_ONLY=	${DISTNAME}${EXTRACT_SUFX}

# hlab local override (upstream MAINTAINER yuri@FreeBSD.org)
MAINTAINER=	e4779@4779.ru
COMMENT=	LLM inference in C/C++ (hlab master snapshot) # '
WWW=		https://github.com/ggml-org/llama.cpp

LICENSE=	MIT
LICENSE_FILE=	${WRKSRC}/LICENSE

# bundled ggml from the same master tree + its Vulkan build requirements
# (mirrors misc/ggml's VULKAN option deps)
BUILD_DEPENDS=	spirv-headers>0:graphics/spirv-headers \
		glslc:graphics/shaderc \
		vulkan-headers>0:graphics/vulkan-headers
LIB_DEPENDS=	libvulkan.so:graphics/vulkan-loader

USES=		cmake:testing compiler:c++11-lang python:run shebangfix ssl

BROKEN_armv7=	clang crashes, see https://bugs.freebsd.org/bugzilla/show_bug.cgi?id=278810
BROKEN_i386=	compilation fails, see https://github.com/ggml-org/llama.cpp/issues/9545

USE_LDCONFIG=	yes

USE_GITHUB=	yes
GH_ACCOUNT=	ggml-org
GH_PROJECT=	llama.cpp
GH_TAGNAME=	b94959a64d011915d77a5381c7d4846dcda99530 # b12557

SHEBANG_GLOB=	*.py

# UI assets are not published for every nightly tag; b12555 is the newest
# tag that has them (verified 2026-11-20, b12557 => 404)
UI_ASSETS_TAG=	b12555

CMAKE_ON=	GGML_VULKAN=ON \
		BUILD_SHARED_LIBS \
		BUILD_STATIC_LIBS
CMAKE_OFF=	GGML_NATIVE \
		FREEBSD_ALLOW_ADVANCED_CPU_FEATURES \
		LLAMA_BUILD_TESTS \
		LLAMA_USE_SYSTEM_GGML
CMAKE_TESTING_ON=	LLAMA_BUILD_TESTS

# user for llama-server, only used when EXAMPLES=ON
USER=		nobody
SUB_LIST=	USER=${USER}

OPTIONS_DEFINE=		EXAMPLES
OPTIONS_DEFAULT=	EXAMPLES
OPTIONS_SUB=		yes

EXAMPLES_CMAKE_BOOL=	LLAMA_BUILD_EXAMPLES

BINARY_ALIAS=	git=false \
		python=${PYTHON_CMD} # for tests

post-patch:
	# set version in the code
	@${REINPLACE_CMD} \
		-e "s|set(BUILD_NUMBER 0)|set(BUILD_NUMBER 12557)|" \
		${WRKSRC}/cmake/build-info.cmake
	# update UI assets URL to point to fetched files
	@${REINPLACE_CMD} \
		-e "s|https://huggingface.co/buckets/.{HF_BUCKET}/resolve/.{resolved}|file://${DISTDIR}/${DIST_SUBDIR}|" \
		${WRKSRC}/scripts/ui-assets.cmake

.include <bsd.port.options.mk>

.if ${PORT_OPTIONS:MEXAMPLES}
USE_RC_SUBR=	llama-server
.endif

.include <bsd.port.mk>
