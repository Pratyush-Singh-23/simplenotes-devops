FROM amazonlinux:2023

# Install existing tools and dependencies
RUN dnf update -y && \
    dnf install -y \
    java-25-amazon-corretto-devel \
    git \
    shadow-utils \
    nodejs22 \
    nodejs22-npm \
    python3 \
    docker \
    unzip \
    tar \
    gzip && \
    alternatives --set node /usr/bin/node-22 && \
    dnf clean all

# Install AWS CLI v2
RUN curl -fsSL "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" \
    -o "/tmp/awscliv2.zip" && \
    unzip /tmp/awscliv2.zip -d /tmp && \
    /tmp/aws/install && \
    rm -rf /tmp/aws /tmp/awscliv2.zip

# Install kubectl v1.37.1
RUN curl -fsSLo /usr/local/bin/kubectl \
    "https://dl.k8s.io/release/v1.37.1/bin/linux/amd64/kubectl" && \
    chmod +x /usr/local/bin/kubectl

# Create Jenkins agent user
RUN useradd -m -d /home/jenkins jenkins

USER jenkins

WORKDIR /home/jenkins

CMD ["sleep", "infinity"]
