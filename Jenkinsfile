
pipeline {
    agent {
        label 'simplenotes-agent'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main',
                    credentialsId: 'github-simplenotes',
                    url: 'https://github.com/Pratyush-Singh-23/simplenotes-devops.git'
            }
        }
    }
}
