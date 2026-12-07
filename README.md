# SimpleNotes — Three-Tier DevOps CI/CD Platform

A three-tier full-stack application deployed on **Amazon EKS**, featuring an automated CI/CD pipeline built with Jenkins, SonarQube, Docker, and AWS.

SimpleNotes demonstrates practical DevOps engineering through automated builds, code quality analysis, container image publishing, and Kubernetes deployments on AWS.

---

## Application Preview

![SimpleNotes Application](docs/screenshots/application-ui.png)

## Project Overview

SimpleNotes is a minimal note-taking application that allows users to create, view, and delete notes.

The application follows a three-tier architecture:

- **Presentation Layer:** React frontend served through Nginx.
- **Application Layer:** Python FastAPI backend.
- **Database Layer:** PostgreSQL hosted on Amazon RDS.

The primary objective of this project is to implement and demonstrate an automated DevOps workflow rather than application complexity.

## Architecture

### Application Architecture

```mermaid
flowchart TB
    U["User / Browser"]
    FE["React + Vite Frontend"]
    BE["FastAPI Backend"]
    DB[("Amazon RDS PostgreSQL")]

    U --> FE
    FE --> BE
    BE --> DB
```

### DevOps and AWS Architecture
### Complete AWS Infrastructure Architecture

![SimpleNotes AWS Infrastructure](docs/screenshots/aws-infrastructure.png)

```mermaid
flowchart TB
    GH["GitHub Repository"]
    J["Jenkins on EC2"]
    AG["Dynamic Docker Agent"]
    SQ["SonarQube on EC2"]
    DH["Docker Hub"]
    EKS["Amazon EKS Cluster"]

    GH -->|"Webhook / Checkout"| J
    J --> AG
    AG --> SQ
    AG -->|"Build and Push"| DH
    AG -->|"AWS CLI + kubectl"| EKS

    subgraph VPC["simplenotes-vpc"]
        subgraph PUBLIC["Public Subnets"]
            J
            SQ
            M["Management EC2"]
            NAT["NAT Gateway"]
        end

        subgraph PRIVATE["Private Subnets"]
            subgraph CLUSTER["Amazon EKS"]
                FE["Frontend Deployment - 2 Pods"]
                BE["Backend Deployment - 2 Pods"]
            end
            DB[("Amazon RDS PostgreSQL")]
        end
    end

    EKS --> FE
    EKS --> BE
    FE --> BE
    BE --> DB
```

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React, Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL, Amazon RDS |
| Cloud Provider | Amazon Web Services |
| Containerization | Docker |
| Container Registry | Docker Hub |
| CI/CD | Jenkins |
| Code Quality | SonarQube |
| Orchestration | Kubernetes, Amazon EKS |
| Compute | Amazon EC2 |
| Networking | Amazon VPC, Subnets, NAT Gateway |
| Storage | Amazon EBS |
| Identity and Access | AWS IAM |
| Version Control | Git, GitHub |
| Monitoring | CloudWatch integration planned |

## AWS Infrastructure

**AWS Region:** `ap-south-1` — Mumbai

The infrastructure uses a custom VPC named `simplenotes-vpc`, with public and private subnets distributed across two Availability Zones.

### Infrastructure Components

| Component | Purpose |
|---|---|
| Jenkins EC2 | Jenkins controller and CI/CD orchestration |
| SonarQube EC2 | Static code analysis |
| Management EC2 | EKS administration and dynamic Jenkins agents |
| Amazon EKS | Kubernetes container orchestration |
| EKS Worker Nodes | Run application workloads |
| Amazon RDS | Managed PostgreSQL database |
| Amazon EBS | Persistent block storage |
| NAT Gateway | Outbound internet access for private subnets |
| IAM | AWS identity and access management |
| VPC | Network isolation and infrastructure connectivity |

### Network Architecture

- Two public subnets.
- Two private subnets.
- Internet Gateway for public subnet connectivity.
- NAT Gateway for private subnet outbound connectivity.
- EKS worker nodes deployed in private subnets.
- RDS PostgreSQL accessible through private VPC networking.

## CI/CD Pipeline

The project uses a Jenkins Declarative Pipeline maintained in the GitHub repository through **Pipeline script from SCM**.

GitHub webhooks trigger the pipeline when changes are pushed to the repository.

### Pipeline Workflow

1. **Checkout:** Retrieves source code from the private GitHub repository.
2. **Frontend Checks:** Installs dependencies using `npm ci` and executes linting.
3. **Frontend Build:** Builds the React application using Vite.
4. **Backend Checks:** Runs Python compilation checks.
5. **SonarQube Analysis:** Performs static source code analysis.
6. **Quality Gate:** Waits for the SonarQube Quality Gate result.
7. **Prepare Docker Source:** Generates an image tag using the Jenkins build number and Git commit SHA.
8. **Docker Build:** Builds frontend and backend Docker images.
9. **Docker Push:** Publishes images to Docker Hub.
10. **AWS Authentication:** Retrieves AWS credentials from Jenkins Credentials.
11. **EKS Deployment:** Updates frontend and backend Kubernetes deployments.
12. **Rollout Verification:** Waits for both Kubernetes deployments to become healthy.

### Jenkins Pipeline

![Jenkins Pipeline](docs/screenshots/jenkins-pipeline.png)

### Successful Pipeline Execution

![Successful Jenkins Build](docs/screenshots/jenkins-build-success.png)

## Dynamic Jenkins Agents

Jenkins uses dynamically provisioned Docker agents hosted by the Management EC2 instance.

The custom Jenkins agent image includes:

- Amazon Linux 2023
- Java 25
- Node.js 22
- Python 3
- Docker CLI
- AWS CLI v2
- kubectl v1.37.1

The Docker agents are created when required by the pipeline and removed after execution.

Jenkins communicates with the remote Docker Engine using TLS.

This approach avoids maintaining a permanently running build-agent container.

## SonarQube Integration

SonarQube is integrated into the Jenkins pipeline to analyze application source code.

The pipeline:

- Executes SonarQube Scanner.
- Analyzes backend and frontend source code.
- Excludes generated and dependency directories.
- Waits for Quality Gate evaluation.
- Stops the pipeline if the Quality Gate fails.

### SonarQube Dashboard

![SonarQube Dashboard](docs/screenshots/sonarqube-dashboard.png)

## Docker Image Management

Docker images are built and published to Docker Hub.

### Image Naming Convention

```text
pratyushsingh23/simplenotes-frontend:<BUILD_NUMBER>-<GIT_SHA>
pratyushsingh23/simplenotes-backend:<BUILD_NUMBER>-<GIT_SHA>
```

Example from successful Jenkins Build #11:

| Component | Image |
|---|---|
| Frontend | `pratyushsingh23/simplenotes-frontend:11-7fd8f02` |
| Backend | `pratyushsingh23/simplenotes-backend:11-7fd8f02` |

Dynamic tagging provides traceability between source code, Jenkins builds, and deployed application versions.

### Docker Hub Repositories

![Docker Hub Images](docs/screenshots/dockerhub-images.png)

## Kubernetes Deployment

The application is deployed to Amazon EKS using Kubernetes YAML manifests maintained in the `deploy/` directory.

### Kubernetes Resources

| Resource | Name | Configuration |
|---|---|---|
| Deployment | `simplenotes-frontend` | 2 replicas |
| Deployment | `simplenotes-backend` | 2 replicas |
| Service | `simplenotes-frontend` | NodePort |
| Service | `simplenotes-backend` | ClusterIP |
| ConfigMap | `simplenotes-config` | Database connection configuration |
| Secret | `simplenotes-db-secret` | Database credentials |

### Deployment Process

Jenkins updates the Kubernetes deployments using `kubectl set image`.

The image tag is dynamically generated during the pipeline, ensuring that both frontend and backend deployments use the images produced by the same Jenkins build.

The pipeline then executes:

```bash
kubectl rollout status deployment/simplenotes-backend -n default
kubectl rollout status deployment/simplenotes-frontend -n default
```

### EKS Cluster Status

![EKS Cluster Status](docs/screenshots/eks-cluster-status.png)

### Kubernetes Deployment Details

- Two frontend replicas.
- Two backend replicas.
- Readiness and liveness probes.
- CPU and memory requests and limits.
- Frontend exposed through a NodePort service.
- Backend accessible internally through a ClusterIP service.

## Database Configuration

The application uses Amazon RDS for PostgreSQL.

| Setting | Configuration |
|---|---|
| Database Engine | PostgreSQL |
| Database Name | `simplenotes` |
| Port | `5432` |
| Connectivity | Private VPC networking |

Database connection settings are supplied through a Kubernetes ConfigMap.

Sensitive database credentials are stored in a Kubernetes Secret named `simplenotes-db-secret`.

No database passwords or other sensitive values are committed to the repository.

## Security Practices

The project incorporates the following security practices:

- Jenkins credentials for GitHub, Docker Hub, and AWS authentication.
- AWS credentials are injected into the deployment stage rather than hardcoded in the Jenkinsfile.
- Database credentials are maintained in Kubernetes Secrets.
- EKS worker nodes run in private subnets.
- Security groups restrict application and database connectivity.
- IAM controls AWS resource access.
- Docker images use build-specific tags.
- Kubernetes containers have resource requests and limits.
- Readiness and liveness probes support workload health checks.

**Production security consideration:** The current learning implementation uses an IAM user's credentials for Jenkins-to-EKS authentication. This identity currently has broad administrator permissions. A production implementation should replace this with a dedicated least-privilege deployment identity or an appropriate workload identity mechanism.

## Repository Structure

```text
simplenotes-devops/
│
├── backend/
│   ├── Dockerfile
│   └── ...
│
├── frontend/
│   ├── Dockerfile
│   └── ...
│
├── deploy/
│   ├── backend-deployment.yaml
│   ├── backend-service.yaml
│   ├── configmap.yaml
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
│
├── infrastructure/
│   └── jenkins-agent/
│       └── Dockerfile
│
├── docs/
│   └── screenshots/
│       ├── application-ui.png
│       ├── dockerhub-images.png
│       ├── eks-cluster-status.png
│       ├── jenkins-build-success.png
│       ├── jenkins-pipeline.png
│       └── sonarqube-dashboard.png
│
├── Jenkinsfile
└── README.md
```

## Deployment Workflow

The application is designed to run on AWS infrastructure.

### Prerequisites

- AWS account
- GitHub repository
- Docker Hub account
- Jenkins server
- SonarQube server
- Amazon EKS cluster
- Amazon RDS PostgreSQL instance
- AWS CLI
- kubectl

### Automated Deployment

1. Push application changes to GitHub.
2. GitHub webhook triggers Jenkins.
3. Jenkins performs frontend and backend checks.
4. SonarQube analyzes the source code.
5. Jenkins evaluates the Quality Gate.
6. Docker images are built and pushed to Docker Hub.
7. Jenkins authenticates with AWS.
8. Jenkins updates Kubernetes deployments.
9. Kubernetes performs rolling updates.
10. Jenkins verifies rollout completion.

Infrastructure-specific configuration, AWS resources, IAM permissions, Jenkins credentials, and database secrets must be configured before executing the pipeline.

## Project Results

The completed project successfully demonstrates:

- Three-tier full-stack application architecture.
- Automated Jenkins CI/CD pipeline.
- Dynamic Docker-based Jenkins agents.
- SonarQube integration and Quality Gate.
- Docker image build and publishing.
- AWS IAM authentication.
- Automated Amazon EKS deployment.
- Kubernetes Deployments and Services.
- Two frontend and two backend replicas.
- Amazon RDS PostgreSQL connectivity.
- Automated Kubernetes rollout verification.
- Successful application functionality testing.

### Application Running on Amazon EKS

![SimpleNotes Running on EKS](docs/screenshots/application-ui.png)

## Future Improvements

Potential enhancements include:

- Prometheus and Grafana monitoring.
- CloudWatch dashboards, metrics, and alarms.
- Dedicated least-privilege IAM deployment identity.
- HTTPS with a custom domain.
- Helm-based Kubernetes deployments.
- Infrastructure provisioning using Terraform.
- Container vulnerability scanning.

## Author

**Pratyush Singh**

DevOps | Cloud | Full-Stack Development | AI Engineering

---

*SimpleNotes is an educational DevOps project built to demonstrate practical cloud infrastructure, CI/CD automation, containerization, and Kubernetes deployment using AWS.*