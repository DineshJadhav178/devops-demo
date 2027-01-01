
pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        timestamps()
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out source code from GitHub'
                checkout scm
            }
        }

        stage('Validate') {
            steps {
                echo 'Validating project files and Docker access'

                sh '''
                    echo "Current workspace:"
                    pwd

                    echo "Checking required files:"
                    test -f Dockerfile
                    test -f docker-compose.yml
                    test -f backend/package.json
                    test -f client/package.json
                    test -f tests/api-test.js

                    echo "Docker version:"
                    docker version
                '''
            }
        }

        stage('Build') {
            steps {
                echo 'Building application Docker image'

                sh '''
                    docker build -t devops-demo-backend:${BUILD_NUMBER} .
                '''
            }
        }

        stage('API Tests') {
            steps {
                echo 'Running automated API tests'

                withEnv(['BASE_URL=http://backend:3000']) {
                    sh 'node tests/api-test.js'
                }
            }
        }

        stage('Verify Image') {
            steps {
                echo 'Verifying Docker image'

                sh '''
                    docker image inspect devops-demo-backend:${BUILD_NUMBER}
                '''
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying newly built backend image'

                sh '''
                    cd /home/dinesh/projects/devops-demo

                    BACKEND_IMAGE=devops-demo-backend:${BUILD_NUMBER} \
                    docker compose -p devops-demo up -d \
                    --no-build --force-recreate backend
                '''
            }
        }

        stage('Post-Deployment API Tests') {
            steps {
                echo 'Testing the newly deployed backend'

                withEnv(['BASE_URL=http://backend:3000']) {
                    sh 'node tests/api-test.js'
                }
            }
        }
    }

    post {
        success {
            echo 'CI pipeline completed successfully!'
        }

        failure {
            echo 'CI pipeline failed. Check the console output.'
        }
    }
}

