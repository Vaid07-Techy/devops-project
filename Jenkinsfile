
pipeline {
    agent none

    environment {
        DOCKER_IMAGE = 'vaid04/devops-project'
    }

    stages {

        stage('Checkout & Build') {
            agent {
                label 'docker-agent'
            }

            steps {
                git branch: 'main',
                    url: 'https://github.com/Vaid07-Techy/devops-project.git'

                sh '''
                    docker build -t $DOCKER_IMAGE:$BUILD_NUMBER .
                    docker tag $DOCKER_IMAGE:$BUILD_NUMBER $DOCKER_IMAGE:latest
                '''
            }
        }

        stage('Push to Docker Hub') {
            agent {
                label 'docker-agent'
            }

            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'docker-access-token',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_TOKEN'
                    )
                ]) {
                    sh '''
                        echo "$DOCKER_TOKEN" | docker login \
                            -u "$DOCKER_USER" --password-stdin

                        docker push $DOCKER_IMAGE:$BUILD_NUMBER
                        docker push $DOCKER_IMAGE:latest

                        docker logout
                    '''
                }
            }
        }

        stage('Deploy Application') {
            agent {
                label 'app-agent'
            }

            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'docker-access-token',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_TOKEN'
                    )
                ]) {
                    sh '''
                        echo "$DOCKER_TOKEN" | docker login \
                            -u "$DOCKER_USER" --password-stdin

                        docker pull $DOCKER_IMAGE:$BUILD_NUMBER

                        docker rm -f my-app || true

                        docker run -d \
                            --name my-app \
                            --restart unless-stopped \
                            -p 80:3000 \
                            $DOCKER_IMAGE:$BUILD_NUMBER

                        docker logout
                    '''
                }
            }
        }
    }
}
