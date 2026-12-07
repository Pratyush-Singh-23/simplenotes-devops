
pipeline {
    agent none

    options {
        timestamps()
        disableConcurrentBuilds()
    }

    stages {

        stage('Build and Analyze') {
            agent { label 'simplenotes-agent' }

            stages {

                stage('Checkout') {
                    steps {
                        checkout scm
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

                stage('SonarQube Analysis') {
                    steps {
                        script {
                            def scannerHome = tool 'SonarQubeScanner'

                            withSonarQubeEnv('SonarQube-Server') {
                                sh """
                                    ${scannerHome}/bin/sonar-scanner \
                                    -Dsonar.projectKey=simplenotes \
                                    -Dsonar.projectName=SimpleNotes \
                                    -Dsonar.sources=backend,frontend/src \
                                    -Dsonar.exclusions=**/node_modules/**,**/dist/**,**/.venv/**
                                """
                            }
                        }
                    }
                }

                stage('Prepare Docker Source') {
                    steps {
                        script {
                            def shortSha = sh(
                                script: 'git rev-parse --short=7 HEAD',
                                returnStdout: true
                            ).trim()

                            env.IMAGE_TAG = "${env.BUILD_NUMBER}-${shortSha}"
                        }

                        stash(
                            name: 'docker-source',
                            includes: 'backend/**,frontend/**',
                            excludes: '**/.git/**,**/node_modules/**,**/dist/**,**/.venv/**,**/__pycache__/**,**/.env,**/.env.*'
                        )

                        echo "Docker image tag: ${env.IMAGE_TAG}"
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }

        stage('Build and Push Docker Images') {
            agent { label 'simplenotes-agent' }

            steps {
                unstash 'docker-source'

                script {
                    docker.withServer(
                        'tcp://10.0.1.217:2376',
                        'management-docker-tls'
                    ) {
                        docker.withRegistry(
                            'https://index.docker.io/v1/',
                            'dockerhub-credentials'
                        ) {
                            def backendImage = docker.build(
                                "pratyushsingh23/simplenotes-backend:${env.IMAGE_TAG}",
                                '-f backend/Dockerfile backend'
                            )

                            def frontendImage = docker.build(
                                "pratyushsingh23/simplenotes-frontend:${env.IMAGE_TAG}",
                                '-f frontend/Dockerfile frontend'
                            )

                            backendImage.push()
                            frontendImage.push()
                        }
                    }
                }
            }
        }

        stage('Deploy to EKS') {
            agent { label 'simplenotes-agent' }

            steps {
                withCredentials([
                    string(
                        credentialsId: 'aws-access-key-id',
                        variable: 'AWS_ACCESS_KEY_ID'
                    ),
                    string(
                        credentialsId: 'aws-secret-access-key',
                        variable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x

                        export AWS_DEFAULT_REGION=ap-south-1

                        echo "Configuring EKS access..."

                        aws eks update-kubeconfig \
                            --name simplenotes-eks \
                            --region ap-south-1

                        echo "Deploying SimpleNotes backend..."

                        kubectl set image deployment/simplenotes-backend \
                            backend=pratyushsingh23/simplenotes-backend:${IMAGE_TAG} \
                            -n default

                        echo "Deploying SimpleNotes frontend..."

                        kubectl set image deployment/simplenotes-frontend \
                            frontend=pratyushsingh23/simplenotes-frontend:${IMAGE_TAG} \
                            -n default

                        echo "Waiting for backend rollout..."

                        kubectl rollout status deployment/simplenotes-backend \
                            -n default --timeout=180s

                        echo "Waiting for frontend rollout..."

                        kubectl rollout status deployment/simplenotes-frontend \
                            -n default --timeout=180s

                        echo "Final deployment status:"

                        kubectl get deployments -n default

                        echo "SimpleNotes deployment completed successfully!"
                    '''
                }
            }
        }
    }
}
