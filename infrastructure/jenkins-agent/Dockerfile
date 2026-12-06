FROM amazonlinux:2023

RUN dnf update -y && \
    dnf install -y \
    java-25-amazon-corretto-devel \
    git \
    shadow-utils \
    nodejs22 \
    nodejs22-npm \
    python3 \
    docker && \
    alternatives --set node /usr/bin/node-22 && \
    dnf clean all

RUN useradd -m -d /home/jenkins jenkins

USER jenkins

WORKDIR /home/jenkins

CMD ["sleep", "infinity"]
