// Comprehensive Question Bank for DevOps AI & Multi-Cloud Engineers
// Categorized by AI Infrastructure/LLMOps, Multi-Cloud, Core DevOps, and Fresher Fundamentals.
// Distributed answers perfectly across A, B, C, and D for realistic practice!

const questions = [
  // --- AI INFRASTRUCTURE / LLMOPS (1-8) ---
  {
    id: 1,
    category: "AI Infrastructure / LLMOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "Your team is deploying a fine-tuned LLaMA-3 model on a self-hosted Kubernetes cluster (AWS EKS). You notice that standard Kubernetes horizontal scaling based on CPU/Memory is completely ineffective because model serving is heavily GPU-bound. What is the production-grade approach to dynamically scale the GPU nodes?",
    options: [
      "Use standard Kubernetes Horizontal Pod Autoscaler (HPA) targeting default metrics-server CPU metrics, as GPU workload spikes will eventually trigger CPU spikes.",
      "Deploy NVIDIA DCGM Exporter to expose GPU hardware metrics (like DCGM_FI_DEV_GPU_UTIL) to Prometheus, and configure KEDA (Kubernetes Event-driven Autoscaling) to scale pods based on these Prometheus queries.",
      "Write a custom Python cron job inside the cluster that queries the local vLLM /metrics endpoint and calls the AWS Auto Scaling Group (ASG) CLI directly to add nodes.",
      "Configure Cluster Autoscaler with custom affinity rules to duplicate GPU pods whenever API gateway response latency exceeds 500ms."
    ],
    correctAnswer: 1,
    explanation: "Correct answer is B. In LLMOps, model serving is GPU-bound. NVIDIA's Data Center GPU Manager (DCGM) Exporter collects hardware-level GPU statistics (e.g., active tensor core usage, GPU memory usage) and exposes them to Prometheus. KEDA (Kubernetes Event-driven Autoscaling) allows you to use Prometheus queries as custom scaling triggers, enabling rapid, precise autoscaling of both GPU pods and underlying EKS worker nodes via the Cluster Autoscaler or Karpenter."
  },
  {
    id: 2,
    category: "AI Infrastructure / LLMOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "You are setting up vLLM to serve a large language model. To optimize resource utilization and maximize concurrency (throughput), you want to enable a memory management technique that dynamically allocates Key-Value (KV) cache memory. What is this standard LLMOps mechanism called?",
    options: [
      "PagedAttention, which treats KV cache memory like virtual memory pages to eliminate fragmentation and optimize GPU memory utilization.",
      "Tensor Parallelism (TP) which partitions layers across multiple GPUs.",
      "Pipeline Parallelism (PP) which splits layers sequentially across multiple nodes.",
      "DeepSpeed ZeRO (Zero Redundancy Optimizer) which partitions optimizer states across training nodes."
    ],
    correctAnswer: 0,
    explanation: "Correct answer is A. PagedAttention (popularized by vLLM) solves the memory bottleneck of LLM serving. Standard serving allocates a static, large contiguous block of GPU memory for each request's KV cache, resulting in high fragmentation (up to 60-80% wasted memory). PagedAttention manages KV cache in non-contiguous virtual memory pages, allowing vLLM to utilize nearly 100% of available GPU memory, thereby multiplying serving throughput and capacity."
  },
  {
    id: 3,
    category: "AI Infrastructure / LLMOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "To serve an AI application cost-effectively on public clouds, you intend to use GPU Spot instances. However, Spot instances can be reclaimed by the cloud provider with very short notice. How do you design a fault-tolerant serving infrastructure for LLMs?",
    options: [
      "Run all pods on Spot instances. Set the ingress controller to hold requests in a queue indefinitely until new Spot instances are provisioned.",
      "Store model weights in the local root volume of the Spot instance so that the container restarts in under 1 second when reclaimed.",
      "Build a hybrid Node Group using Karpenter/Cluster Autoscaler: set a baseline capacity on On-Demand GPU instances, and allow scaling on Spot GPU instances, while deploying a model gateway with fast failover logic.",
      "Convert the LLM weights into low-precision FP8 format, allowing the entire model to run on cheap CPU Spot instances instead of GPUs."
    ],
    correctAnswer: 2,
    explanation: "Correct answer is C. Spot instances offer up to 70-90% cost savings but are volatile. A production-ready LLMOps architecture uses Karpenter or Cluster Autoscaler to maintain a minimal 'On-Demand' baseline node pool to guarantee constant service availability, while dynamically scaling out on 'Spot' pools to handle traffic spikes. Using model gateways (like LiteLLM or an API Gateway) allows quick routing of traffic away from terminating Spot nodes."
  },
  {
    id: 4,
    category: "AI Infrastructure / LLMOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "In a Retrieval-Augmented Generation (RAG) system, you deploy a multi-cloud Vector Database (such as Milvus, Qdrant, or Pinecone). The vectors must be queried with sub-10ms latency. Which vector database architecture pattern is critical to ensure high performance under heavy read loads?",
    options: [
      "Store all vector embeddings in a shared PostgreSQL database and run standard B-Tree indexing.",
      "Run the vector database on high-disk-I/O HDD storage with swap memory enabled to bypass RAM limitations.",
      "Use serverless computing (AWS Lambda / Cloud Functions) to load vector index files directly from S3 / GCS buckets on every incoming search query.",
      "Deploy separate query nodes (stateless search indexers) and index nodes (stateful segment writers) to scale read and write pipelines independently, while keeping active indexes in memory."
    ],
    correctAnswer: 3,
    explanation: "Correct answer is D. Modern production-grade vector databases (like Milvus or Qdrant) use a microservices-style disaggregated architecture. Query nodes are memory-optimized stateless components responsible only for running Vector Search (e.g., HNSW cosine similarity computations) on indexes pre-loaded in memory. Separating search (read) from indexing (write) ensures write traffic surges do not degrade query latency."
  },
  {
    id: 5,
    category: "AI Infrastructure / LLMOps",
    difficulty: "Interview Focus / Intermediate",
    question: "When deploying an LLM container, you want to optimize model load times so that autoscaling can happen quickly. Model weights are around 15GB. What is the standard storage strategy to achieve extremely fast startup times for GPU pods?",
    options: [
      "Download model weights from Hugging Face Hub during container startup using `git clone` in the entrypoint script.",
      "Use a high-speed shared file system (like Amazon FSx for Lustre) or pre-warm nodes with an SSD-backed HostPath cache, mounting model weights as local read-only volumes, or use specialized image caching tools.",
      "Mount an AWS EFS / Azure Files share and have all pods read the weights concurrently via NFS protocol.",
      "Package the 15GB model weights directly inside the Docker image and push it to a private container registry (ECR/GCR)."
    ],
    correctAnswer: 1,
    explanation: "Correct answer is B. Downloading weights directly from Hugging Face or public endpoints during startup takes minutes and is prone to network failure. Packing 15GB into a Docker image makes the image bloated, severely slowing down container pulling. EFS/NFS is too slow for sequential reading of 15GB files. Standard practice is to pre-warm node storage using daemonsets/caching, or use high-throughput distributed file systems like FSx/Lustre to load weights at multi-gigabit speeds."
  },
  {
    id: 6,
    category: "AI Infrastructure / LLMOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "You are setting up Triton Inference Server to host multiple models on a single NVIDIA A10G GPU. How can you ensure that multiple models run concurrently without blocking each other, maximizing GPU utilization?",
    options: [
      "Configure Triton Dynamic Batching and set `instance_group` in the `config.pbtxt` to enable multiple concurrent model instances on the same GPU core.",
      "Deploy a separate Docker container for each model, letting the OS manage GPU time-slicing automatically.",
      "Write a custom multi-threaded Python Flask wrapper that serializes incoming requests and forwards them one by one.",
      "Enable NVIDIA MIG (Multi-Instance GPU) which physically partitions the hardware, as this is the only way Triton can run models."
    ],
    correctAnswer: 0,
    explanation: "Correct answer is A. Triton Inference Server natively supports concurrent model execution. In the model's configuration (`config.pbtxt`), configuring the `instance_group` parameter allows you to spin up multiple instances of a model on the same GPU. Paired with Triton's Dynamic Batching, the server combines incoming client requests on the fly into optimal batches, vastly boosting throughput and keeping GPU cores highly saturated."
  },
  {
    id: 7,
    category: "AI Infrastructure / LLMOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "During LLM training or inference, you face an 'Out Of Memory' (OOM) error on your NVIDIA GPU, even though the model weights are 8GB and the GPU has 16GB VRAM. What is the most likely cause of this VRAM exhaustion during inference?",
    options: [
      "The Docker daemon running the container is consuming the other 8GB of VRAM for container runtime operations.",
      "The CUDA library requires 50% of the VRAM to be empty for standard arithmetic calculations.",
      "The GPU memory is being filled up by the KV (Key-Value) Cache, which stores history context for long conversational sessions, causing dynamic memory growth.",
      "The Linux kernel is using the remaining GPU memory as Swap space to cache OS system logs."
    ],
    correctAnswer: 2,
    explanation: "Correct answer is C. During LLM generation, the attention mechanism requires caching previous tokens' key and value matrices (KV Cache) to avoid recomputing them. For long context windows or high request concurrency, the KV cache grows dynamically and can quickly exceed the remaining GPU VRAM, leading to CUDA Out-Of-Memory (OOM) crashes. Managing KV cache allocation size (e.g., via vLLM's `gpu_memory_utilization` parameter) is vital."
  },
  {
    id: 8,
    category: "AI Infrastructure / LLMOps",
    difficulty: "Basic / Fresher Friendly",
    question: "What does the term 'Model Registry' mean in the context of MLOps / LLMOps, and which open-source tool is commonly used to manage it?",
    options: [
      "A centralized repository that stores model files, tracks their versioning, metadata, and transition states (e.g., Staging to Production), commonly managed using MLflow.",
      "A database of standard CPU benchmarks, managed using Prometheus.",
      "A system that registers active DNS endpoints of API containers, managed using Consul.",
      "A specialized GitHub repository containing only YAML deployment files."
    ],
    correctAnswer: 0,
    explanation: "Correct answer is A. A Model Registry (like MLflow, Weights & Biases, or cloud-native registries like AWS SageMaker Model Registry) acts as a central store for machine learning model files, configurations, and version histories. It allows DevOps and MLOps engineers to track which model version is built, its evaluation scores, and easily manage deployment states (e.g., promoting a model version to Production)."
  },

  // --- MULTI-CLOUD ENGINEERING (9-16) ---
  {
    id: 9,
    category: "Multi-Cloud Engineering",
    difficulty: "Scenario-based / Interview Focus",
    question: "Your company operates in a multi-cloud setup (AWS for compute, GCP for BigQuery analytics). You need to establish a highly secure, private, and high-throughput network connection between VPCs in AWS and GCP without traversing the public internet. What is the correct enterprise network design?",
    options: [
      "Configure VPC peering directly between AWS and GCP VPC networks.",
      "Create a public IP address on an AWS EC2 instance, and run SSH port forwarding from a GCP VM.",
      "Establish AWS Direct Connect and GCP Dedicated Interconnect routed through a shared meet-me facility (Colocation provider) using a Cloud Router, or set up a secure IPSec VPN tunnel over private links.",
      "Expose all databases via public Load Balancers and restrict traffic using standard OS iptables firewalls."
    ],
    correctAnswer: 2,
    explanation: "Correct answer is C. You cannot directly peer VPCs across different cloud providers (VPC peering is cloud-native and confined to a single provider). To bypass the public internet securely, enterprises route traffic through a shared colocation facility (like Equinix) connecting AWS Direct Connect and GCP Dedicated Interconnect. For lower bandwidth requirements, a secure site-to-site IPSec VPN tunnel is established between AWS Transit Gateway and GCP Cloud VPN."
  },
  {
    id: 10,
    category: "Multi-Cloud Engineering",
    difficulty: "Scenario-based / Interview Focus",
    question: "You are writing Terraform code to deploy resources to both AWS and Google Cloud Platform (GCP) simultaneously. How should you structure your Terraform providers and state file to manage this securely?",
    options: [
      "Declare both 'aws' and 'google' provider blocks in your configuration, and use a secure remote backend (like AWS S3 with DynamoDB locking, or GCP GCS) to store a unified multi-cloud state file.",
      "You cannot use Terraform for multi-cloud; you must use AWS CloudFormation for AWS and GCP Deployment Manager for GCP.",
      "Write two completely separate projects, and copy-paste resource IDs manually from one provider CLI to the other.",
      "Configure GCP as a sub-provider inside the AWS provider configuration block."
    ],
    correctAnswer: 0,
    explanation: "Correct answer is A. Terraform is cloud-agnostic and designed for multi-cloud. By declaring multiple provider blocks (`provider \"aws\"` and `provider \"google\"`), a single Terraform configuration can provision resources in both clouds in one execution. Storing the unified state in a secure remote backend (like S3 with DynamoDB for state locking) ensures resource dependencies across clouds are resolved cleanly."
  },
  {
    id: 11,
    category: "Multi-Cloud Engineering",
    difficulty: "Scenario-based / Interview Focus",
    question: "In a multi-cloud deployment, you want to store database secrets securely. Instead of maintaining secret replicas in both AWS Secrets Manager and GCP Secret Manager, you want to centralize secrets. What tool is standard practice for cloud-agnostic secret management?",
    options: [
      "Store secrets in a public GitHub repository, but encrypt them with a simple base64 script.",
      "Deploy HashiCorp Vault on a highly available, multi-region cluster, allowing applications in AWS (EKS) and GCP (GKE) to authenticate using their native Cloud IAM roles.",
      "Save secrets as environmental variables directly in the Dockerfile template.",
      "Configure AWS Secrets Manager to automatically peer with GCP Secret Manager over a standard VPC network hook."
    ],
    correctAnswer: 1,
    explanation: "Correct answer is B. HashiCorp Vault is the industry-standard cloud-agnostic secrets engine. It supports federated authentication, allowing applications on AWS EKS (using AWS IAM/IRSA) and GCP GKE (using GCP Workload Identity) to authenticate with Vault. Vault then distributes dynamic, ephemeral credentials without hardcoding secrets anywhere."
  },
  {
    id: 12,
    category: "Multi-Cloud Engineering",
    difficulty: "Scenario-based / Interview Focus",
    question: "Your team wants to deploy a containerized API to GCP GKE and AWS EKS. To make deployment configurations simple and cloud-agnostic, you want to package the application. Which packaging tool is standard for configuring Kubernetes manifests across clouds?",
    options: [
      "Ansible playbooks designed to run bash commands on Kubernetes master nodes.",
      "Standard Docker Compose files run using docker-compose swarm hooks directly on worker nodes.",
      "Helm, using values files (e.g., `values-aws.yaml` and `values-gcp.yaml`) to inject cloud-specific ingress annotations and storage classes while reusing the core chart templates.",
      "A custom Python script that dynamically generates JSON files based on the cloud provider selected."
    ],
    correctAnswer: 2,
    explanation: "Correct answer is C. Helm is the package manager for Kubernetes. By creating standard templates (Service, Deployment, Ingress), you can use custom values files to manage cloud-specific overrides (like AWS ALB Controller annotations vs GCP HTTP(S) Load Balancer annotations, or AWS GP3 storage classes vs GCP Persistent Disk storage classes). This keeps the deployment dry and cloud-agnostic."
  },
  {
    id: 13,
    category: "Multi-Cloud Engineering",
    difficulty: "Interview Focus / Intermediate",
    question: "You need to set up centralized logging for containers running on AWS (EKS) and GCP (GKE). Which architecture provides a unified observability platform without locking you into a single cloud provider's console?",
    options: [
      "Use AWS CloudWatch agent on GCP VMs to forward GCP logs to AWS, and analyze them in CloudWatch.",
      "Configure containers to output logs to standard text files and set up an automated daily Cron job to sync text files to a shared FTP server.",
      "Use GCP Cloud Logging to automatically scrape AWS EKS logs through a standard cloud peering checkbox.",
      "Deploy OpenTelemetry Collectors on both clusters to gather logs and metrics, forwarding them to a centralized Elasticsearch/Grafana (LGTM stack) or Datadog dashboard."
    ],
    correctAnswer: 3,
    explanation: "Correct answer is D. Using cloud-native solutions like CloudWatch or GCP Cloud Logging for multi-cloud gets complex and creates data transfer costs. The open-source, industry-standard approach is deploying the OpenTelemetry Collector on all clusters. The collector standardizes metrics and logs, and routes them to a cloud-agnostic observability stack (like Grafana, Prometheus, Loki) or APMs like Datadog."
  },
  {
    id: 14,
    category: "Multi-Cloud Engineering",
    difficulty: "Basic / Fresher Friendly",
    question: "What is the primary difference between Object Storage and Block Storage in Cloud environments (e.g., AWS S3 vs AWS EBS, or GCP Cloud Storage vs GCP Persistent Disk)?",
    options: [
      "Object Storage (S3/GCS) stores unstructured data accessible via HTTP APIs and is infinitely scalable, whereas Block Storage (EBS/PD) provides raw volumes formatted with file systems attached directly to individual virtual machines.",
      "Object Storage is much faster for running operating systems, while Block Storage is used only for static website hosting.",
      "Block Storage is serverless and cheap, while Object Storage requires setting up physical Linux VMs.",
      "There is no difference; they are just different branding names for the same storage hardware."
    ],
    correctAnswer: 0,
    explanation: "Correct answer is A. Object storage (S3, GCS) is flat, serverless, and highly durable storage meant for files, backup images, and datasets. It is accessed via API endpoints (HTTP). Block storage (EBS, Persistent Disk) is a high-performance virtual hard drive that must be attached to a specific virtual machine (like EC2 or GCE) to run operating systems, run databases, or hold active file system mounts."
  },
  {
    id: 15,
    category: "Multi-Cloud Engineering",
    difficulty: "Scenario-based / Interview Focus",
    question: "An application in AWS EKS needs to read data from a Google Cloud Storage (GCS) bucket securely. What is the modern security practice to grant access without creating long-lived, high-risk IAM user credentials/keys?",
    options: [
      "Create a GCP IAM service account key, download the JSON file, and save it in a public GitHub repository.",
      "Configure the GCP GCS bucket to be 100% public so any server can read the data without credentials.",
      "Set up GCP Workload Identity Federation, allowing the AWS EKS Service Account to exchange its AWS OIDC token for a short-lived GCP IAM token dynamically.",
      "Use SSH keys to copy files from Google Cloud to AWS hourly."
    ],
    correctAnswer: 2,
    explanation: "Correct answer is C. Long-lived credentials (like GCP Service Account JSON keys or AWS IAM Access Keys) are the number one cause of security breaches. Workload Identity Federation enables passwordless, keyless cross-cloud authentication. GCP trusts the OIDC provider of AWS EKS, dynamically validating EKS identity tokens and exchanging them for temporary GCP access tokens to read GCS data securely."
  },
  {
    id: 16,
    category: "Multi-Cloud Engineering",
    difficulty: "Basic / Fresher Friendly",
    question: "What is a 'Multi-Region' active-active architecture, and why would a DevOps engineer implement it despite its high cost and complexity?",
    options: [
      "Running an application on local office servers and home computers simultaneously to ensure work-from-home support.",
      "Deploying the full application stack in two or more geographically separate cloud data centers (e.g., AWS us-east-1 and us-west-2) to ensure high availability, low latency for global users, and complete disaster recovery.",
      "Using two cloud providers in the exact same physical datacenter room.",
      "Splitting the database so that tables A-M are in AWS and tables N-Z are in GCP."
    ],
    correctAnswer: 1,
    explanation: "Correct answer is B. Active-Active Multi-Region deployment involves serving production traffic from multiple geographic locations simultaneously. If a major disaster occurs in one region (e.g., complete power grid or network failure in us-east-1), traffic is routed to the other region (us-west-2) automatically via DNS/Global Load Balancer, ensuring zero downtime and keeping services closer to local users for speed."
  },

  // --- CORE DEVOPS & GITOPS (17-24) ---
  {
    id: 17,
    category: "Core DevOps & GitOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "You are implementing GitOps for your Kubernetes clusters. You want the cluster state to automatically sync with configuration files stored in a Git repository, reverting manual CLI changes (`kubectl edit`) automatically. What tool is the industry standard for this?",
    options: [
      "Jenkins, configured with a cron job that runs a shell script containing standard kubectl apply commands every 5 minutes.",
      "Ansible, using a local system runner that executes playbook configs upon receiving developer emails.",
      "ArgoCD (or Flux CD), which runs a controller inside the Kubernetes cluster that continuously monitors the Git repository and reconciles any drift between the Git state and active cluster state.",
      "GitLab CI, with standard pipeline runners configured with full admin SSH access to master nodes."
    ],
    correctAnswer: 2,
    explanation: "Correct answer is C. ArgoCD and Flux CD are dedicated Kubernetes GitOps controllers. Unlike push-based CI tools (like Jenkins or GitLab CI), GitOps engines pull configurations. They run inside the cluster, continuously comparing the live state against the desired state defined in Git. If a developer runs `kubectl edit` and changes settings manually, ArgoCD detects this 'drift' and automatically overwrites it with the Git declaration, ensuring Git remains the single source of truth."
  },
  {
    id: 18,
    category: "Core DevOps & GitOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "Your containerized Python FastAPI application image is over 900MB. What is the most effective Dockerfile optimization technique to reduce the image size to under 150MB, making deployment faster and more secure?",
    options: [
      "Run `rm -rf /` at the end of the Dockerfile to delete all unnecessary operating system directories.",
      "Use a Multi-Stage Build: use a heavy developer image (e.g., python:3.11) to compile dependencies, then copy only the compiled binaries/packages into a slim, lightweight runtime base image (e.g., python:3.11-slim or distroless).",
      "Compress the completed Docker image into a standard ZIP archive before uploading it to the container registry.",
      "Chain all RUN commands with a simple reboot script to clear temporary operating system caches."
    ],
    correctAnswer: 1,
    explanation: "Correct answer is B. Multi-stage builds are critical for production Dockerfiles. They allow you to separate the build environment (which needs compilers, git, header files) from the final execution environment. By copying only the final dependencies/binaries into a slim base image, you eliminate build tools, reduce image size drastically (often by 80%+), and minimize the attack surface by excluding unnecessary binaries."
  },
  {
    id: 19,
    category: "Core DevOps & GitOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "You deploy a new version of a microservice to Kubernetes. However, the new pods are crash-looping (`CrashLoopBackOff`) because of a database connection error. What Kubernetes configurations should be defined to ensure the ingress controller does not route traffic to these unhealthy pods?",
    options: [
      "Configure an aggressive Horizontal Pod Autoscaler limit so the pods are deleted immediately.",
      "Manually edit the service YAML file using `kubectl` to delete pod IP listings when they crash.",
      "Increase the Pod CPU and Memory limits to maximum values so the connection error is bypassed.",
      "Define Liveness and Readiness Probes in the container specification, ensuring the Readiness Probe fails when the database is unreachable, removing the pod from service endpoints."
    ],
    correctAnswer: 3,
    explanation: "Correct answer is D. In Kubernetes, Liveness and Readiness probes manage pod health. A Readiness probe tells the cluster when a container is ready to accept user traffic. If the database connection fails, the Readiness probe fails, and Kubernetes removes that specific pod from the Service Load Balancer endpoints, preventing users from seeing errors. The Liveness probe determines if a pod needs to be restarted entirely."
  },
  {
    id: 20,
    category: "Core DevOps & GitOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "You want to automate infrastructure deployments. To prevent multiple developers from running Terraform concurrently and corrupting the state file, what backend feature is required?",
    options: [
      "Enabling State Locking in the backend configuration (e.g., using a DynamoDB table for AWS S3, or native locking in GCP GCS or Terraform Cloud).",
      "Configuring the terraform `.gitignore` file to hide the `.tfstate` file from git entirely.",
      "Writing a shell script that locks developers out of their local terminals when Terraform is running.",
      "Saving the state file on a local USB drive and sharing it physically between engineers."
    ],
    correctAnswer: 0,
    explanation: "Correct answer is A. Terraform state locking is critical for collaborative environments. When state locking is enabled, Terraform locks the state file during any operation (like `apply` or `destroy`). If another developer attempts to run Terraform concurrently, they receive a lock error and are blocked until the first operation completes, preventing state corruption and double-provisioning."
  },
  {
    id: 21,
    category: "Core DevOps & GitOps",
    difficulty: "Interview Focus / Intermediate",
    question: "What is the key benefit of deploying applications using a 'Canary' deployment strategy rather than a standard 'Rolling Update'?",
    options: [
      "Canary deployments are cheaper because they run applications entirely on legacy servers.",
      "It compiles the code into binary files that run twice as fast on CPU cores.",
      "It allows you to route a tiny percentage of live user traffic (e.g., 5%) to the new version first, validating performance and error rates before fully promoting the version, minimizing blast radius.",
      "It automatically disables security firewalls to let test scripts pass through faster."
    ],
    correctAnswer: 2,
    explanation: "Correct answer is C. A Canary deployment minimizes risk. Instead of updating all instances at once (Rolling Update), you deploy a single pod running the new version alongside the stable version. By routing a small slice of traffic (e.g., via Linkerd, Istio, or an ALB) to this new pod, you can monitor logs and metrics. If errors spike, you roll back immediately with zero impact on 95% of your users."
  },
  {
    id: 22,
    category: "Core DevOps & GitOps",
    difficulty: "Scenario-based / Interview Focus",
    question: "You are configuring a CI/CD pipeline (e.g., GitHub Actions, GitLab CI). You want to ensure that credential keys (like AWS access keys or SSH keys) are not leaked in the build logs. What is the standard security practice?",
    options: [
      "Store credentials as plain text in the `.github/workflows/ci.yml` file, as private repo configurations are perfectly secure.",
      "Use CI Secret Variables (Masked/Encrypted Secrets) and invoke them as environmental variables inside build scripts. Additionally, configure log-scrubbing parameters.",
      "Tell developers to type credentials into the terminal manually during every automated runner execution.",
      "Store all secrets in a public S3 bucket and fetch them using curl inside the runner without credentials."
    ],
    correctAnswer: 1,
    explanation: "Correct answer is B. CI/CD engines support encrypted secret variables (e.g., GitHub Secrets). These values are encrypted at rest. When referenced in the pipeline, the runner decrypts them in memory. Modern CI tools automatically scan build console output and 'mask' (replace with `***`) any output matches, preventing accidental exposure of sensitive API keys."
  },
  {
    id: 23,
    category: "Core DevOps & GitOps",
    difficulty: "Basic / Fresher Friendly",
    question: "What is the difference between Continuous Integration (CI) and Continuous Deployment (CD)?",
    options: [
      "CI is for writing code in Python, while CD is for deploying servers using Windows server setups.",
      "CI focuses on automated building, linting, and testing of code on every commit, whereas CD automates the direct release and deployment of validated code into production environments.",
      "CI is handled entirely by developers on their laptops, while CD is handled by cloud support desks.",
      "There is no difference; they are synonymous terms for basic software development."
    ],
    correctAnswer: 1,
    explanation: "Correct answer is B. Continuous Integration (CI) is the practice of merging developers' code changes into a main branch frequently, triggering automated builds and test suites to catch bugs early. Continuous Deployment (CD) goes a step further, automatically taking that verified build and deploying it straight to staging or production systems without manual intervention, enabling rapid releases."
  },
  {
    id: 24,
    category: "Core DevOps & GitOps",
    difficulty: "Basic / Fresher Friendly",
    question: "In Git, what is the key difference between running `git merge` and `git rebase` when integrating changes from a feature branch back into the main branch?",
    options: [
      "Rebase deletes the feature branch history completely, whereas Merge preserves code but makes it run slower.",
      "Merge is only used for public repositories, while Rebase is used exclusively for private local projects.",
      "Merge can only combine files written in the same language, whereas Rebase is language-agnostic.",
      "Merge creates a new commit representing the combination of both branches, preserving commit history chronologically, while Rebase rewrites commit history by moving the base of the feature branch to the latest commit on main, creating a clean linear history."
    ],
    correctAnswer: 3,
    explanation: "Correct answer is D. `git merge` creates a special 'merge commit' that binds branch histories together, retaining history exactly as it occurred. `git rebase` rewrites the history by taking all commits from the feature branch and 'replaying' them on top of the target branch, creating a completely linear history. Rebase is often preferred to avoid cluttered graphs with hundreds of merge commits, but should be used carefully on shared branches."
  },

  // --- JUNIOR / FRESHER FUNDAMENTALS (25-32) ---
  {
    id: 25,
    category: "Junior Fundamentals",
    difficulty: "Basic / Fresher Friendly",
    question: "You want to find all files ending in `.log` within the `/var/log` directory on a Linux server and delete them. Which standard Linux command is correct and safe to use?",
    options: [
      "find /var/log -type f -name '*.log' -delete",
      "rm -rf /var/log/*.log",
      "locate /var/log/log -d",
      "cat /var/log | grep '.log' | rm"
    ],
    correctAnswer: 0,
    explanation: "Correct answer is A. While `rm -rf /var/log/*.log` works for files directly in `/var/log`, it does not search recursively through subdirectories and can easily fail if the argument list is too long. The `find` command is the standard, safe, and powerful way to locate and act on files: `-type f` limits search to files, `-name '*.log'` filters by name, and `-delete` securely removes the matches."
  },
  {
    id: 26,
    category: "Junior Fundamentals",
    difficulty: "Basic / Fresher Friendly",
    question: "You run a command on a remote Linux server via SSH, but when you close your terminal, the process terminates. How can you run a long-running process (like a backup script) in the background so it survives terminal disconnection?",
    options: [
      "Append a standard `&` at the end of the command, as this is guaranteed to survive terminal exit.",
      "Use `sudo` to run the command, because admin processes never terminate.",
      "Run the command inside a terminal multiplexer (like `tmux` or `screen`), or prefix the command with `nohup` (No Hang Up) and append `&` to run it in the background.",
      "Keep your laptop running open with active internet connection indefinitely."
    ],
    correctAnswer: 2,
    explanation: "Correct answer is C. Just adding `&` runs a process in the background of the active shell, but if that shell receives a `SIGHUP` (Signal Hang Up) when the terminal closes, the process will die. Using `nohup command &` intercepts SIGHUP, directing output to `nohup.out`. Alternatively, using `tmux` creates a persistent virtual terminal session inside the server that stays alive even when you disconnect, allowing you to re-attach later."
  },
  {
    id: 27,
    category: "Junior Fundamentals",
    difficulty: "Basic / Fresher Friendly",
    question: "An application running on a Linux VM is failing with a 'No space left on device' error. However, when you run `df -h`, it shows that the disk partition is only 40% full. What is the most likely issue causing this?",
    options: [
      "The VM is out of CPU cycles, which blocks disk writing operations.",
      "The VM's RAM has leaked onto the hard drive, filling it up with invisible memory pages.",
      "The Cloud provider has locked the drive due to payment defaults.",
      "The file system is out of Inodes (index nodes), caused by having millions of tiny files (like logs or session tokens) consuming all allocated file metadata descriptors."
    ],
    correctAnswer: 3,
    explanation: "Correct answer is D. In Linux file systems, every file requires an Inode (index node) to store metadata (owner, size, file location). Each partition has a fixed, finite number of Inodes. If an application generates millions of empty or tiny files (like session files or cache tokens), the system can run out of Inodes even if the actual data size is low, leading to 'No space left on device' errors. You can check inode usage using `df -i`."
  },
  {
    id: 28,
    category: "Junior Fundamentals",
    difficulty: "Basic / Fresher Friendly",
    question: "What is the purpose of the `/etc/hosts` file on a Linux operating system?",
    options: [
      "To store password hashes for user accounts securely.",
      "To map IP addresses to hostnames locally, acting as a local, static DNS resolution mechanism that overrides external DNS queries.",
      "To list all active network ports that are allowed to accept traffic.",
      "To store configuration files for Web servers like Nginx."
    ],
    correctAnswer: 1,
    explanation: "Correct answer is B. The `/etc/hosts` file (or `C:\\Windows\\System32\\drivers\\etc\\hosts` on Windows) is checked by the operating system's resolver before querying external DNS servers. It maps custom hostnames directly to IPs (e.g., `127.0.0.1 custom-local-api.local`), making it highly useful for local web development, testing, or temporary routing of endpoints."
  },
  {
    id: 29,
    category: "Junior Fundamentals",
    difficulty: "Basic / Fresher Friendly",
    question: "What is a 'Load Balancer' in system architecture, and how does it help a fresher engineer scale a web application?",
    options: [
      "A device that balances the physical weight of server racks so they do not fall over in the data center.",
      "A software tool that compresses code files to balance the download speeds.",
      "An automated backup system that duplicates databases every hour.",
      "A network component that sits in front of your application servers and distributes incoming user requests across multiple healthy backends, ensuring high availability, traffic distribution, and SSL termination."
    ],
    correctAnswer: 3,
    explanation: "Correct answer is D. A Load Balancer (like AWS ALB, GCP Cloud Load Balancing, or Nginx) acts as a traffic traffic-cop. It accepts incoming HTTP(S) requests from clients and distributes them across a group of backend servers (VMs or containers). By routing around unhealthy nodes and balancing workloads, it allows engineers to scale horizontally (adding more servers) without changing the client-facing IP/Domain."
  },
  {
    id: 30,
    category: "Junior Fundamentals",
    difficulty: "Basic / Fresher Friendly",
    question: "You want to check the active network ports and identify which process is running on port 8080 on a Linux server. Which command is best suited for this troubleshooting task?",
    options: [
      "cat /proc/net/ports",
      "ps -aux | grep 8080",
      "curl -X GET http://localhost:8080",
      "netstat -tuln or lsof -i :8080"
    ],
    correctAnswer: 3,
    explanation: "Correct answer is D. System administrators and DevOps engineers use `netstat -tuln` (list TCP/UDP listening ports in numeric format) or `lsof -i :8080` (list files/processes on port 8080) to inspect network bindings. `lsof` is especially powerful because it reveals the exact Process ID (PID) and command name (e.g., `node` or `python`) occupying the port, allowing you to kill it if it's conflicting."
  },
  {
    id: 31,
    category: "Junior Fundamentals",
    difficulty: "Basic / Fresher Friendly",
    question: "What does 'SSH' stand for, what default port does it use, and how does it securely authenticate without passwords?",
    options: [
      "Secure Shell, port 22, using asymmetric cryptography with a Public key (stored on the server in authorized_keys) and a Private key (held securely by the client).",
      "System Shell, port 80, using simple encryption keys shared via WhatsApp.",
      "Safe Shield, port 443, using a password list stored in Google Drive.",
      "Socket Shell, port 21, using standard FTP logins."
    ],
    correctAnswer: 0,
    explanation: "Correct answer is A. SSH (Secure Shell) is the industry standard for remote administration, operating on port 22. It uses asymmetric cryptography. A user generates a keypair: they upload their Public key to the server (placed in `~/.ssh/authorized_keys`), and keep the matching Private key securely on their laptop. During login, the server issues a challenge that can only be decrypted by the private key, ensuring highly secure, passwordless access."
  },
  {
    id: 32,
    category: "Junior Fundamentals",
    difficulty: "Basic / Fresher Friendly",
    question: "What is the primary benefit of Infrastructure as Code (IaC) tools like Terraform or AWS CloudFormation compared to deploying resources manually via the cloud console?",
    options: [
      "IaC makes cloud services completely free of charge.",
      "It compiles application code into high-speed machine binaries automatically.",
      "It eliminates the need for any network firewalls or server access keys.",
      "It enables version control, repeatablity, documentation, and rapid provisioning of complete cloud environments, avoiding human error and 'configuration drift'."
    ],
    correctAnswer: 3,
    explanation: "Correct answer is D. Infrastructure as Code (IaC) defines cloud environments in declarative configuration files. This means your infrastructure can be versioned in Git (allowing pull requests, code reviews, and history tracking), replicated across environments (Dev, Staging, Prod) instantly in seconds, and automatically audited, completely eliminating manual misconfigurations."
  }
];

// Export for ES Modules and standard scripts
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { questions };
} else {
  window.quizQuestions = questions;
}
