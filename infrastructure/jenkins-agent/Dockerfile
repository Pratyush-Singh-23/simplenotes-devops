FROM amazonlinux:2023

RUN dnf update -y && \
    dnf install -y \
    java-25-amazon-corretto-devel \
    git \
    shadow-utils \
    nodejs \
    npm \
    python3 && \
    dnf clean all

RUN useradd -m -d /home/jenkins jenkins

USER jenkins

WORKDIR /home/jenkins

CMD ["sleep", "infinity"]
