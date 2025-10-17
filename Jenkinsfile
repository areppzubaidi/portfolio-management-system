pipeline {
    agent {
        kubernetes {
            label "portfolio-management-${UUID.randomUUID().toString()}"
            yaml """
apiVersion: v1
kind: Pod
spec:
  containers:
  - name: jnlp
    image: jenkins/inbound-agent:latest
    args: ['\$(JENKINS_SECRET)', '\$(JENKINS_NAME)']
    resources:
      limits:
        memory: "512Mi"
        cpu: "500m"
      requests:
        memory: "256Mi"
        cpu: "250m"
  - name: docker
    image: docker:latest
    command: ['cat']
    tty: true
    volumeMounts:
    - name: docker-sock
      mountPath: /var/run/docker.sock
    resources:
      limits:
        memory: "1Gi"
        cpu: "500m"
      requests:
        memory: "512Mi"
        cpu: "250m"
  - name: kubectl
    image: bitnami/kubectl:latest
    command: ['cat']
    tty: true
    resources:
      limits:
        memory: "512Mi"
        cpu: "500m"
      requests:
        memory: "256Mi"
        cpu: "250m"
  - name: node
    image: node:18-alpine
    command: ['cat']
    tty: true
    resources:
      limits:
        memory: "512Mi"
        cpu: "500m"
      requests:
        memory: "256Mi"
        cpu: "250m"
  volumes:
  - name: docker-sock
    hostPath:
      path: /var/run/docker.sock
"""
        }
    }
    
    environment {
        PROJECT_NAME = "portfolio-management"
        K8S_NAMESPACE = "portfolio"
        DOCKER_IMAGE = "${PROJECT_NAME}:${env.BUILD_NUMBER}"
    }
    
    stages {
        stage('Checkout Code') {
            steps {
                container('node') {
                    checkout scm
                    sh '''
                        echo "📦 Repository: ${GIT_URL}"
                        echo "🔧 Branch: ${GIT_BRANCH}"
                        echo "📁 Workspace: ${WORKSPACE}"
                        ls -la
                    '''
                }
            }
        }
        
        stage('Install Dependencies') {
            steps {
                container('node') {
                    sh '''
                        echo "📥 Installing dependencies..."
                        npm ci
                        echo "✅ Dependencies installed successfully"
                    '''
                }
            }
        }
        
        stage('Run Tests') {
            steps {
                container('node') {
                    sh '''
                        echo "🧪 Running tests..."
                        npm test
                        echo "✅ All tests passed"
                    '''
                }
            }
        }
        
        stage('Build Docker Image') {
            steps {
                container('docker') {
                    sh '''
                        echo "🐳 Building Docker image..."
                        docker build -t ${DOCKER_IMAGE} .
                        echo "✅ Docker image built: ${DOCKER_IMAGE}"
                        
                        echo "📋 Available Docker images:"
                        docker images | grep portfolio-management
                    '''
                }
            }
        }
        
        stage('Deploy to K3s') {
            steps {
                container('kubectl') {
                    sh '''
                        echo "🚀 Starting deployment to K3s..."
                        
                        # Display cluster info
                        echo "📊 Cluster Information:"
                        kubectl config current-context
                        kubectl cluster-info
                        kubectl get nodes
                        
                        # Create namespace
                        echo "📁 Creating namespace..."
                        kubectl create namespace ${K8S_NAMESPACE} --dry-run=client -o yaml | kubectl apply -f -
                        
                        # Load Docker image into K3s
                        echo "📤 Loading Docker image into K3s..."
                        docker save ${DOCKER_IMAGE} | sudo k3s ctr images import -
                        
                        # Deploy application
                        echo "🛠️ Deploying application manifests..."
                        kubectl apply -f k8s/manifests/ -n ${K8S_NAMESPACE}
                        
                        # Update deployment with new image
                        echo "🔄 Updating deployment with new image..."
                        kubectl set image deployment/portfolio-management \\
                            portfolio-management=${DOCKER_IMAGE} -n ${K8S_NAMESPACE} --record
                        
                        # Wait for rollout
                        echo "⏳ Waiting for rollout to complete..."
                        kubectl rollout status deployment/portfolio-management -n ${K8S_NAMESPACE} --timeout=300s
                        
                        echo "✅ Deployment completed successfully!"
                    '''
                }
            }
        }
        
        stage('Smoke Tests') {
            steps {
                container('kubectl') {
                    sh '''
                        echo "🧪 Performing smoke tests..."
                        
                        # Wait for pods to be ready
                        sleep 20
                        
                        # Check pod status
                        echo "📋 Pod status:"
                        kubectl get pods -n ${K8S_NAMESPACE} -o wide
                        
                        # Get pod name
                        POD_NAME=$(kubectl get pods -n ${K8S_NAMESPACE} -l app=portfolio-management -o jsonpath='{.items[0].metadata.name}')
                        echo "🔍 Testing pod: $POD_NAME"
                        
                        # Test health endpoint
                        echo "❤️ Testing health endpoint..."
                        kubectl exec -n ${K8S_NAMESPACE} $POD_NAME -- wget -q -O- http://localhost:3000/health
                        
                        echo "✅ Smoke tests completed successfully!"
                    '''
                }
            }
        }
    }
    
    post {
        always {
            container('kubectl') {
                sh '''
                    echo "📊 ===== DEPLOYMENT REPORT ====="
                    echo "🏷️  Namespace: ${K8S_NAMESPACE}"
                    echo "🐳 Image: ${DOCKER_IMAGE}"
                    echo ""
                    echo "📦 Deployments:"
                    kubectl get deployments -n ${K8S_NAMESPACE}
                    echo ""
                    echo "🔄 Pods:"
                    kubectl get pods -n ${K8S_NAMESPACE} -o wide
                    echo ""
                    echo "🔌 Services:"
                    kubectl get services -n ${K8S_NAMESPACE}
                    echo ""
                    echo "🌐 Ingress:"
                    kubectl get ingress -n ${K8S_NAMESPACE}
                    echo ""
                    echo "📈 Rollout History:"
                    kubectl rollout history deployment/portfolio-management -n ${K8S_NAMESPACE}
                '''
            }
        }
        success {
            echo "🎉 Portfolio Management System deployed successfully!"
            emailext (
                subject: "SUCCESS: Portfolio Management System Deployment ${env.BUILD_NUMBER}",
                body: """
                The Portfolio Management System has been successfully deployed to K3s!
                
                Project: Portfolio Management System
                Build Number: ${env.BUILD_NUMBER}
                Docker Image: ${DOCKER_IMAGE}
                Namespace: ${K8S_NAMESPACE}
                
                Build URL: ${env.BUILD_URL}
                """,
                to: "admin@example.com"
            )
        }
        failure {
            echo "❌ Portfolio Management System deployment failed!"
            emailext (
                subject: "FAILED: Portfolio Management System Deployment ${env.BUILD_NUMBER}",
                body: """
                The Portfolio Management System deployment failed!
                
                Project: Portfolio Management System
                Build Number: ${env.BUILD_NUMBER}
                
                Please check the build logs: ${env.BUILD_URL}
                """,
                to: "admin@example.com"
            )
        }
    }
}
