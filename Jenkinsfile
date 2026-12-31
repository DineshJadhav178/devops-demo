cat > Jenkinsfile <<'EOF'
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

        stage('Build Docker Image') {
            steps {
                echo 'Building the application Docker image'
                sh 'docker version'
                sh 'docker build -t devops-demo-backend:${BUILD_NUMBER} .'
            }
        }

        stage('Verify Docker Image') {
            steps {
                echo 'Verifying the generated Docker image'
                sh 'docker image inspect devops-demo-backend:${BUILD_NUMBER}'
            }
        }
    }
}
EOF
