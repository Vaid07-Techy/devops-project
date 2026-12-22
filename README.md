# devops-project

## Project Overview

This project demonstrates an automated CI/CD pipeline using Jenkins, Docker, Docker Hub, GitHub and AWS EC2.

Whenever a developer pushes code changes to the GitHub repository, a GitHub webhook triggers Jenkins automatically. Jenkins builds a Docker image, pushes it to Docker Hub, and deploys the updated application on a separate EC2 instance.

The project uses three EC2 instances to separate pipeline management, image building and application deployment.

## Arechitecture

![](images/pr-structure.png)

- index.js

![](images/index.png)

- package.json

![](images/pakg.png)

- Dockerfile

![](images/Dockerfile.png)
## Requirements 

1. Three EC2 instances on AWS.(Jenkins Server(ubuntu), Docker Server  (Amazon linux), App Server  (Amazon linux))

2. Configure the Jenkins server with jenkins

refer article :- https://lnkd.in/p/d6XuPSMj

3. Configure the Docker server with docker and java

4. Configure the App server with docker and java

5. Configure security groups of all instances and required ports.
(3000,8080,80,22)

6. Install Git on the required servers

## Process

<h3>1. Push On GitHub :</h1>

- create github Repository

- Push all the files on github

![](images/pushed-files.png)


<h3>2. login to Docker server</h1>

- clone github repo

![](images/clone%20repo.png)

- verify cloned repo 

![](images/check-cloned-files.png)

- now go inside the projectory directory anb build docker image

![](images/build-img.png)

![](images/img-build-verify.png)

- run container from built image

![](images/run%20container.png)

- check details of running container

![](images/verify%20container.png)

- <b>Output :</b>

this is locally tested from docker server

![](images/OUTPUT-SUCCESS.png)


<h3>2. connect docker and app servers to Jenkins server</h3>

login to jenkins server > search : http://Public-Ip-Of-Jenkins-server : 8080 > click settings icon > click "Nodes" > click "create new node" > configure the settings 

refer this article :https://lnkd.in/p/dPg3BWZx


- add ec2-user into docker grp of both instances

command : sudo usermod -aG docker ec2-user


<h3>3. Create DockerHub Repo</h3>

- login to your docker accocunt

go to repositories > click "Create Repository" > set name > description > set visibility  to public > click "Create"

![](images/docker-hub-repo.png)

- verify

![](images/repo-created-docker.png)


<h3>4. Create Jenkins Job</h3>


1. Open Jenkins Dashboard > Click New Item > Enter the name: DevOps-CI-CD > Select Pipeline >  Click OK.

dont yet configure the job just create it

we have configured the job on step 9



<h3>5. Create Access Tokens</h3>

Create Access tokens in docker hub
Tokens are needed for jenkins to automate the process of image push and pull

Open Docker Hub > Click your profile icon (top-right) > Open Account Settings > Select Personal access tokens > Click Generate new token > Configure your token >
Click Generate and immediately copy the token.


<b>IMPORTANT : </b>

Docker Hub displays the token only once. Store it securely.


settings to do :

Token description : Jenkins-CI-CD

Expiration	: Choose an appropriate validity period

Access permissions : Read & Write

![](images/docker-access-token-created.png)


<h3>6. Add Access Tokens To Jenkins</h3>

login jenkins console > Manage Jenkins > Credentials >  Add Credentials > select "Username with password" > set username : docker-hub user name > Password : paste your docker-hub access token here > set id > description

![](images/dk-access-token%20(2).png)

![](images/dk-access-token.png)

<h3>7. Write Jenkins File</h3>


Our pipeline will perform four main operations:

1. Checkout application code from GitHub.
2. Build the Docker image on docker-agent.
3. Push the image to Docker Hub.
4. Deploy the image on app-agent

login jenkins console > go inside your created job > click "Configure"  > Under the Pipeline section, select:
- Definition: Pipeline script > Script: Paste the following Jenkinsfile.

```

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
                        credentialsId: 'dockerhub-credentials',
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
                        credentialsId: 'dockerhub-credentials',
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

```


<b>IMPORTANT :</b>
- DONT yet save the job

- first create and commit Jenkinsfile to GitHub

![](images/pushed-jenkinsfile.png)

Note :-

we followed this way to write jenkins file to follow proper syntax 

you can choose to wite anywhere

<h3>8. Configure the Job</h3>

jenkins console > go inside your created job > click "Configure"  > Definition: Select Pipeline script from SCM > SCM: Select Git > Repository URL: https://github.com/Vaid07-Techy/devops-project.git (here enter your github repo url) > Credentials: None (my repository is public) > Branch Specifier: */main >  Script Path: Jenkinsfile > Click Save.

![](images/pipline-setting-of-job.png)

![](images/Screenshot%202026-12-22%20175457.png)

![](images/Screenshot%202026-12-22%20175529.png)


<h3>9. Verify the Pipeline</h3>

inside your job > click "Build Now"

![](images/build-success.png)

on browser search : http://app-server-public-ip
![](images/FINAL-OUTPUT.png)



<h3>10. Create Webhook</h3>

- create webhook on github

inside  your github repo > settings > webhooks > click "Add webhooks" > set payload url > content type : application/json > selct : enable ssl verification > event : just the push event > select "Active" > click "Add webhook"

![](images/webhhok-settings.png)

<b>NOTE : </b>

for more details refer article :- https://lnkd.in/p/dYk9zcVp



<h3>11. Configure webhook </h3>

Now we need to enable Jenkins to listen for GitHub webhook events.

Open Jenkins Dashboard > inside your job > Click Configure > Scroll down to Build Triggers > Check:
GitHub hook trigger for GITScm polling > click "save"

![](images/Screenshot%202026-12-22%20204319.png)

- make slight changes in output and verify

![](images/webhook-chnge-commit.png)

![](images/webhook-output.png)

<h2>Testing The Automation</h2>

Now earlier we didn't deleted the images and container we created for local testing

- let's delete the containers and images on docker server

![](images/delete-img-container-dk-server.png)

- delete image and container on app server

![](images/delete-img-app-server.png)

- Build The Job again

- build in execution

![](images/build-in-execn.png)

- i stopped and launched app-server again so public ip cjanged 

![](images/app-server-ip.png)

- output

![](images/aoutomated-last-output.png)

- automated changed output 

line added

![](images/Screenshot%202026-12-22%20213751.png)

commit change

![](images/Screenshot%202026-12-22%20213809.png)

output

![](images/Screenshot%202026-12-22%20213950.png)

- image pushed on docker hub

![](images/auto-img-push-dockerhub.png)

Author 

Vaidehi Gawde