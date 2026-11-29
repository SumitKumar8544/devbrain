pipeline {
    agent any

    environment {
        DOCKERHUB_USER = "sumitkumar8544"
        APP_NAME = "devbrain"
        IMAGE_TAG = "${BUILD_NUMBER}"
        DOCKER_CREDS = credentials('dockerhub-credentials-id')
    }

    stages {
        stage('Checkout Source Code') {
            steps {
                echo 'Pulling latest code from GitHub...'
                checkout scm
            }
        }

        stage('Verify Project Structure') {
            steps {
                echo 'Checking codebase files...'
                sh '''
                    if [ -f "server/package.json" ]; then
                        echo "Found server directory structure"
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
                    echo "Docker image built successfully: ${DOCKERHUB_USER}/${APP_NAME}:${IMAGE_TAG}"
                '''
            }
        }

        stage('Push to Docker Hub') {
            steps {
                echo 'Authenticating and pushing image to Docker Hub...'
                catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
                    sh '''
                        echo "$DOCKER_CREDS_PSW" | docker login -u "$DOCKER_CREDS_USR" --password-stdin
                        docker push ${DOCKERHUB_USER}/${APP_NAME}:${IMAGE_TAG}
                        docker push ${DOCKERHUB_USER}/${APP_NAME}:latest
                    '''
                }
            }
        }
    }

    post {
        always {
            echo "Pipeline run completed for build #${BUILD_NUMBER}."
        }
        success {
            echo "Pipeline SUCCESS: Docker container built and ready."
        }
    }
}
