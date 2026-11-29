pipeline {
    agent any

    environment {
        DOCKERHUB_USER = "sumitkumar8544"
        APP_NAME = "devbrain"
        IMAGE_TAG = "${BUILD_NUMBER}"
        // Add dockerhub-credentials-id in Jenkins -> Manage Jenkins -> Credentials
        // If credentials are not set yet, comment out DOCKER_CREDS and the Push stage
        DOCKER_CREDS = credentials('dockerhub-credentials-id')
    }

    stages {
        stage('Checkout Source Code') {
            steps {
                echo 'Pulling latest code from GitHub...'
                checkout scm
            }
        }

        stage('Install Dependencies & Verify') {
            steps {
                echo 'Checking project structure...'
                sh '''
                    if [ -f "server/package.json" ]; then
                        echo "Found server directory, checking server dependencies..."
                    elif [ -f "package.json" ]; then
                        echo "Found root package.json"
                    fi
                '''
            }
        }

        stage('Build Docker Image') {
            steps {
                echo "Building Docker container image for ${APP_NAME}..."
                sh '''
                    docker build -t ${DOCKERHUB_USER}/${APP_NAME}:${IMAGE_TAG} .
                    docker tag ${DOCKERHUB_USER}/${APP_NAME}:${IMAGE_TAG} ${DOCKERHUB_USER}/${APP_NAME}:latest
                '''
            }
        }

        stage('Push to Docker Hub') {
            steps {
                echo 'Authenticating and pushing image to Docker Hub...'
                sh '''
                    echo "$DOCKER_CREDS_PSW" | docker login -u "$DOCKER_CREDS_USR" --password-stdin
                    docker push ${DOCKERHUB_USER}/${APP_NAME}:${IMAGE_TAG}
                    docker push ${DOCKERHUB_USER}/${APP_NAME}:latest
                '''
            }
        }
    }

    post {
        success {
            echo "Pipeline succeeded! Container image ${DOCKERHUB_USER}/${APP_NAME}:${IMAGE_TAG} is live on Docker Hub."
        }
        failure {
            echo "Pipeline failed. Check Console Output for error details."
        }
    }
}
