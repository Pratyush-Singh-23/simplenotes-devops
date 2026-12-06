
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

        stage('Frontend Checks') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run lint'
                }
            }
        }

        stage('Frontend Build') {
            steps {
                dir('frontend') {
                    sh 'npm run build'
                }
            }
        }

        stage('Backend Checks') {
            steps {
                dir('backend') {
                    sh 'python3 -m compileall -q .'
                }
            }
        }
    }
}
