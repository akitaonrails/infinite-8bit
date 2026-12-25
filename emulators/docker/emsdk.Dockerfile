FROM emscripten/emsdk:3.1.51

RUN apt-get update && apt-get install -y --no-install-recommends \
    autoconf \
    automake \
    bison \
    flex \
    git \
    libtool \
    make \
    pkg-config \
    python3 \
    texinfo \
    unzip \
    wget \
    zlib1g-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /work
