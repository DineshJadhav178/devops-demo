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
                echo 'Validating project files, Docker and network'

                sh '''
                    set -e

                    echo "Checking Jenkins workspace:"
                    pwd

                    echo "Checking required files:"
                    test -f Dockerfile
                    test -f docker-compose.yml
                    test -f backend/package.json
                    test -f client/package.json
                    test -f tests/api-test.js

                    echo "Checking Node.js:"
                    node --version
                    npm --version

                    echo "Checking Docker socket:"
                    test -S /var/run/docker.sock
                    docker version

                    echo "Checking Docker Compose:"
                    docker compose version

                    echo "Checking shared project directory:"
                    test -d /home/dinesh/projects/devops-demo
                    test -f /home/dinesh/projects/devops-demo/.env

                    echo "Checking Docker network:"
                    docker network inspect devops-demo_app-net

                    echo "Checking Jenkins network membership:"
                    docker network inspect devops-demo_app-net \
                      --format '{{range .Containers}}{{.Name}} {{end}}' \
                      | grep -q jenkins

                    echo "All validation checks passed"
                '''
            }
        }

        stage('Build') {
            steps {
                echo 'Building application Docker image'

                sh '''
                    set -e
                    docker build -t devops-demo-backend:${BUILD_NUMBER} .
                '''
            }
        }

        stage('API Tests') {
            steps {
                echo 'Running pre-deployment API tests'

                withEnv(['BASE_URL=http://backend:3000']) {
                    sh 'node tests/api-test.js'
                }
            }
        }

        stage('Verify Image') {
            steps {
                echo 'Verifying newly built Docker image'

                sh '''
                    set -e
                    docker image inspect devops-demo-backend:${BUILD_NUMBER}
                    echo "Docker image verified"
                '''
            }
        }

        stage('Deploy') {
            steps {
                echo 'Deploying newly built backend image'

                sh '''
                    set -e

                    cd /home/dinesh/projects/devops-demo

                    echo "Checking Compose configuration:"
                    docker compose -p devops-demo config --quiet

                    echo "Checking deployment image:"
                    docker image inspect devops-demo-backend:${BUILD_NUMBER}

                    echo "Deploying backend:"
                    BACKEND_IMAGE=devops-demo-backend:${BUILD_NUMBER} \
                    docker compose -p devops-demo up -d \
                    --no-build --force-recreate backend

                    echo "Checking backend container:"
                    docker compose -p devops-demo ps backend
                '''
            }
        }

        stage('Wait for Backend') {
            steps {
                echo 'Waiting for backend health check'

                timeout(time: 2, unit: 'MINUTES') {
                    sh '''
                        node <<'NODE'
                        const url = 'http://backend:3000/health';
                        const deadline = Date.now() + 90000;

                        async function checkHealth() {
                            while (Date.now() < deadline) {
                                try {
                                    const response = await fetch(url);
                                    if (response.ok) {
                                        const body = await response.text();
                                        console.log('Backend is healthy:', body);
                                        return;
                                    }
                                    console.log('Backend not ready. HTTP:', response.status);
                                } catch (error) {
                                    console.log('Waiting for backend:', error.message);
                                }

                                await new Promise(resolve => setTimeout(resolve, 3000));
                            }

                            console.error('Backend did not become healthy within 90 seconds');
                            process.exit(1);
                        }

                        checkHealth();
                        NODE
                    '''
                }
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
            echo 'CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'CI/CD pipeline failed. Check the failed stage in the console output.'
        }
    }
}
