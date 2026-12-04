import type { TaskCategory, TaskItem, TaskPriority } from "@/types";

export const DAY_THEMES: Record<number, string> = {
  1: "Python fundamentals, Django setup and Linux",
  2: "Python OOP, Django templates and Git",
  3: "Exceptions, Django models and shell scripting",
  4: "Advanced Python, migrations and networking",
  5: "Python libraries, Django ORM and Docker",
  6: "Collections, ORM relationships and Docker Compose",
  7: "DSA, Django admin and Nginx",
  8: "HTTP, Django REST Framework and Jenkins",
  9: "Testing, API CRUD and CI/CD",
  10: "Python internals, API views and GitHub Actions",
  11: "Filtering, project foundation and AWS networking",
  12: "Authentication, permissions and AWS storage",
  13: "Django business logic and AWS monitoring",
  14: "Project dashboard and Terraform",
  15: "Django forms, project APIs and Ansible",
  16: "Testing, production Docker and Kubernetes",
  17: "Project deployment and Kubernetes resources",
  18: "CI/CD, deployment and troubleshooting",
  19: "Portfolio and mock interviews",
  20: "Final job readiness assessment",
};

interface RawDaySection {
  category: TaskCategory;
  subcategory: string;
  items: string[];
  estimatedMinutes?: number;
  priority?: TaskPriority;
}

interface RawDaySpec {
  day: number;
  sections: RawDaySection[];
}

const RAW_ROADMAP: RawDaySpec[] = [
  {
    day: 1,
    sections: [
      {
        category: "Python",
        subcategory: "Python Fundamentals",
        priority: "high",
        estimatedMinutes: 25,
        items: [
          "Revise lists, tuples, sets and dictionaries.",
          "Revise mutability, slicing and comprehensions.",
          "Revise functions, lambda, *args and **kwargs.",
          "Solve palindrome, character frequency, duplicate removal and second-largest number problems.",
        ],
      },
      {
        category: "SQL",
        subcategory: "SQL Basics",
        priority: "medium",
        estimatedMinutes: 30,
        items: ["SELECT, WHERE, DISTINCT, ORDER BY and LIMIT."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django",
        priority: "high",
        estimatedMinutes: 25,
        items: [
          "Project setup and virtual environments.",
          "Django project and application structure.",
          "MVT architecture.",
          "Views and URLs.",
          "HttpRequest and HttpResponse.",
          "Create three views independently.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Linux",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Linux users, groups, permissions and ownership.",
          "SSH and sudo.",
          "grep, find, awk and sed.",
          "systemctl, journalctl, df and du.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 1 Prep",
        priority: "medium",
        estimatedMinutes: 20,
        items: [
          "Python fundamentals.",
          "Linux fundamentals.",
          "Prepare self-introduction.",
        ],
      },
    ],
  },
  {
    day: 2,
    sections: [
      {
        category: "Python",
        subcategory: "Python OOP",
        priority: "high",
        estimatedMinutes: 20,
        items: [
          "Classes, objects, self and constructors.",
          "Instance and class attributes.",
          "Inheritance, encapsulation, polymorphism and abstraction.",
          "Class methods and static methods.",
          "Build an employee management CLI application.",
        ],
      },
      {
        category: "SQL",
        subcategory: "SQL DML & Aggregates",
        priority: "medium",
        estimatedMinutes: 30,
        items: ["INSERT, UPDATE, DELETE and aggregate functions."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django",
        priority: "high",
        estimatedMinutes: 25,
        items: [
          "Templates and template variables.",
          "URL parameters.",
          "Template inheritance.",
          "Static files.",
          "Django Debug Toolbar.",
          "Build three HTML pages.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Git",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Git branching, merging and rebasing.",
          "Git stash, reset, revert and cherry-pick.",
          "Resolve a merge conflict.",
          "Push the project to GitHub.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 2 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Python OOP and Git interview questions."],
      },
    ],
  },
  {
    day: 3,
    sections: [
      {
        category: "Python",
        subcategory: "Exceptions & Files",
        priority: "high",
        estimatedMinutes: 20,
        items: [
          "Exception handling and custom exceptions.",
          "File handling.",
          "JSON and CSV.",
          "Context managers and pathlib.",
          "Build a contact management CLI.",
        ],
      },
      {
        category: "SQL",
        subcategory: "SQL DDL",
        priority: "medium",
        estimatedMinutes: 30,
        items: ["CREATE TABLE, ALTER TABLE and constraints."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Data modelling.",
          "Model fields.",
          "Primary keys and relationships.",
          "ForeignKey, OneToOneField and ManyToManyField.",
          "Create Product, Category and Customer models.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Shell Scripting",
        priority: "high",
        estimatedMinutes: 25,
        items: [
          "Shell variables, loops, conditions and functions.",
          "Backup script.",
          "Disk monitoring script.",
          "Service health-check script.",
          "Cron scheduling.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 3 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Exception handling, database relationships and Linux troubleshooting."],
      },
    ],
  },
  {
    day: 4,
    sections: [
      {
        category: "Python",
        subcategory: "Advanced Python",
        priority: "high",
        estimatedMinutes: 20,
        items: [
          "Iterables and iterators.",
          "Generators and yield.",
          "Decorators.",
          "Build a function execution-time decorator.",
          "Create a file-reading generator.",
        ],
      },
      {
        category: "SQL",
        subcategory: "SQL Joins",
        priority: "high",
        estimatedMinutes: 30,
        items: ["INNER JOIN, LEFT JOIN and self joins."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Migrations.",
          "Database configuration.",
          "Configure PostgreSQL.",
          "Inspect database tables.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Networking",
        priority: "high",
        estimatedMinutes: 40,
        items: [
          "TCP/IP, DNS, HTTP and HTTPS.",
          "Ports, routing and firewalls.",
          "ip, ss, ping, curl, dig and nslookup.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 4 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Generators, decorators, migrations and networking."],
      },
    ],
  },
  {
    day: 5,
    sections: [
      {
        category: "Python",
        subcategory: "Python Standard Library",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Modules and packages.",
          "os, subprocess, shutil and pathlib.",
          "Build a system monitoring Python script.",
        ],
      },
      {
        category: "SQL",
        subcategory: "SQL Grouping",
        priority: "high",
        estimatedMinutes: 30,
        items: ["GROUP BY, HAVING, COUNT, SUM, AVG, MIN and MAX."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "QuerySets.",
          "Filtering and sorting.",
          "all(), get(), filter(), exclude(), values() and order_by().",
          "Q objects.",
          "Practice ORM queries independently.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Docker",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Docker images and containers.",
          "Docker build, run, exec, inspect and logs.",
          "Write a Dockerfile.",
          "Docker volumes and networks.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 5 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["ORM, QuerySets and Docker fundamentals."],
      },
    ],
  },
  {
    day: 6,
    sections: [
      {
        category: "Python",
        subcategory: "Collections & Functional",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Counter, defaultdict and deque.",
          "enumerate, zip, map and filter.",
          "Solve anagram, two-sum and word frequency problems.",
        ],
      },
      {
        category: "SQL",
        subcategory: "Subqueries",
        priority: "high",
        estimatedMinutes: 30,
        items: ["Subqueries and correlated subqueries."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django",
        priority: "high",
        estimatedMinutes: 35,
        items: [
          "Related objects.",
          "Aggregation and annotations.",
          "select_related and prefetch_related.",
          "ORM create, update and delete operations.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Docker Compose",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Docker Compose.",
          "Django and PostgreSQL services.",
          "Environment variables.",
          "Networks, volumes and health checks.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 6 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["N+1 queries and Docker networking."],
      },
    ],
  },
  {
    day: 7,
    sections: [
      {
        category: "Python",
        subcategory: "DSA Fundamentals",
        priority: "high",
        estimatedMinutes: 25,
        items: [
          "Big O notation.",
          "Linear and binary search.",
          "Sorting fundamentals.",
          "Solve four coding problems.",
        ],
      },
      {
        category: "SQL",
        subcategory: "Schema & Indexing",
        priority: "medium",
        estimatedMinutes: 30,
        items: ["Normalization and indexes."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django",
        priority: "medium",
        estimatedMinutes: 35,
        items: [
          "Django admin.",
          "Admin customization.",
          "list_display, list_filter and search_fields.",
          "Related model management.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Nginx",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Nginx server blocks.",
          "Reverse proxy.",
          "proxy_pass and proxy headers.",
          "Troubleshoot 404 and 502 errors.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 7 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Frontend-backend communication and reverse proxies."],
      },
    ],
  },
  {
    day: 8,
    sections: [
      {
        category: "Python",
        subcategory: "HTTP & Requests",
        priority: "high",
        estimatedMinutes: 25,
        items: [
          "HTTP requests and responses.",
          "requests library.",
          "JSON and HTTP status codes.",
          "Build a public API consumer.",
        ],
      },
      {
        category: "SQL",
        subcategory: "Transactions",
        priority: "high",
        estimatedMinutes: 30,
        items: ["Transactions and ACID properties."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django (DRF)",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Django REST Framework introduction.",
          "Serializers.",
          "API views.",
          "GET and POST endpoints.",
          "API testing with Postman or curl.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Jenkins",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Jenkins jobs and pipelines.",
          "Credentials and agents.",
          "Declarative pipeline.",
          "Git checkout and automated testing.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 8 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["REST APIs, serialization and Jenkins."],
      },
    ],
  },
  {
    day: 9,
    sections: [
      {
        category: "Python",
        subcategory: "Testing",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "unittest or pytest.",
          "Assertions, fixtures and basic mocking.",
          "Write tests for a previous Python application.",
        ],
      },
      {
        category: "SQL",
        subcategory: "SQL Practice",
        priority: "high",
        estimatedMinutes: 30,
        items: ["Solve five SQL interview queries."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django (DRF)",
        priority: "critical",
        estimatedMinutes: 35,
        items: [
          "ModelSerializer.",
          "Serializer validation.",
          "API update and delete operations.",
          "Complete CRUD API.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "CI/CD Pipelines",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Jenkins Docker build pipeline.",
          "Push images to Docker Hub.",
          "Automated Docker Compose deployment.",
          "Pipeline failure handling.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 9 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Testing, API validation and CI/CD."],
      },
    ],
  },
  {
    day: 10,
    sections: [
      {
        category: "Python",
        subcategory: "Python Internals",
        priority: "high",
        estimatedMinutes: 20,
        items: [
          "Shallow and deep copy.",
          "is versus ==.",
          "Scope and LEGB.",
          "Garbage collection basics.",
          "Solve five coding problems.",
        ],
      },
      {
        category: "SQL",
        subcategory: "Assessment",
        priority: "high",
        estimatedMinutes: 30,
        items: ["Timed SQL assessment."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django (DRF)",
        priority: "critical",
        estimatedMinutes: 35,
        items: [
          "Class-based API views.",
          "Generic views and mixins.",
          "ViewSets and routers.",
          "Refactor existing APIs.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "GitHub Actions",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "GitHub Actions.",
          "Workflow triggers, jobs and steps.",
          "Secrets and artifacts.",
          "Automated testing and Docker builds.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 10 Prep",
        priority: "medium",
        estimatedMinutes: 25,
        items: [
          "APIView versus ViewSet.",
          "Jenkins versus GitHub Actions.",
        ],
      },
    ],
  },
  {
    day: 11,
    sections: [
      {
        category: "Python",
        subcategory: "Concurrency & DSA",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Threading and multiprocessing basics.",
          "async and await fundamentals.",
          "Stack, queue and hash-map problems.",
        ],
      },
      {
        category: "SQL",
        subcategory: "Schema Design",
        priority: "high",
        estimatedMinutes: 30,
        items: ["Design a Job Application Tracker database schema."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django (DRF)",
        priority: "high",
        estimatedMinutes: 35,
        items: [
          "API filtering.",
          "Searching and ordering.",
          "Pagination.",
        ],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Initialize an independent Job Application Tracker.",
          "Create GitHub repository.",
          "Create database models.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "AWS Networking",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "AWS IAM, EC2 and VPC.",
          "Public and private subnets.",
          "Route tables, NAT and internet gateway.",
          "Security groups and SSH troubleshooting.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 11 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["AWS networking and API pagination."],
      },
    ],
  },
  {
    day: 12,
    sections: [
      {
        category: "Python",
        subcategory: "Production Python",
        priority: "high",
        estimatedMinutes: 25,
        items: [
          "Type hints.",
          "Logging.",
          "Environment variables.",
          "Solve five coding problems.",
        ],
      },
      {
        category: "Django",
        subcategory: "Mosh Django (Auth)",
        priority: "critical",
        estimatedMinutes: 35,
        items: [
          "Custom user models.",
          "Authentication and authorization.",
          "Permissions.",
          "JWT authentication.",
        ],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 45,
        items: [
          "Registration, login and logout.",
          "User-specific data access.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "AWS Storage",
        priority: "high",
        estimatedMinutes: 40,
        items: [
          "AWS S3, EBS, EFS and RDS.",
          "IAM roles and policies.",
          "Secure database connectivity.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 12 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Authentication, JWT and AWS storage."],
      },
    ],
  },
  {
    day: 13,
    sections: [
      {
        category: "Python",
        subcategory: "Revision & Assessment",
        priority: "high",
        estimatedMinutes: 45,
        items: [
          "OOP, decorators and generators revision.",
          "Timed coding assessment.",
        ],
      },
      {
        category: "SQL",
        subcategory: "Advanced SQL",
        priority: "high",
        estimatedMinutes: 30,
        items: ["Complex joins and aggregate queries."],
      },
      {
        category: "Django",
        subcategory: "Mosh Django (DRF)",
        priority: "high",
        estimatedMinutes: 40,
        items: [
          "Nested serializers.",
          "Related API resources.",
          "Business logic and permissions.",
        ],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Job application CRUD.",
          "Status updates.",
          "Filters and pagination.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "AWS Scaling & Monitoring",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Application Load Balancer.",
          "Target groups.",
          "Auto Scaling.",
          "Route 53 and CloudWatch.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 13 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Load balancing, scaling and monitoring."],
      },
    ],
  },
  {
    day: 14,
    sections: [
      {
        category: "Python",
        subcategory: "Coding Practice",
        priority: "high",
        estimatedMinutes: 60,
        items: ["Solve five coding problems independently."],
      },
      {
        category: "SQL",
        subcategory: "Optimization",
        priority: "high",
        estimatedMinutes: 30,
        items: ["Indexes, transactions and query optimization."],
      },
      {
        category: "Django",
        subcategory: "Django Logic",
        priority: "high",
        estimatedMinutes: 60,
        items: ["Validation and application logic."],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Build responsive Bootstrap templates.",
          "Create application dashboard.",
          "Display application statistics.",
          "Implement search functionality.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Terraform",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Terraform providers and resources.",
          "Variables, outputs and state.",
          "Create EC2 and security group configuration.",
          "Terraform fmt, validate and plan.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 14 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Infrastructure as code and project architecture."],
      },
    ],
  },
  {
    day: 15,
    sections: [
      {
        category: "Python",
        subcategory: "Revision",
        priority: "medium",
        estimatedMinutes: 60,
        items: ["Modules, package management and debugging revision."],
      },
      {
        category: "SQL",
        subcategory: "Assessment",
        priority: "high",
        estimatedMinutes: 30,
        items: ["Timed SQL assessment."],
      },
      {
        category: "Django",
        subcategory: "Django Forms",
        priority: "high",
        estimatedMinutes: 40,
        items: [
          "Forms and ModelForm.",
          "CSRF protection.",
          "Form validation.",
        ],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 35,
        items: [
          "Complete frontend forms.",
          "Complete REST API endpoints.",
          "Implement proper error handling and authorization.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Ansible",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Ansible inventory and playbooks.",
          "Variables, loops and conditions.",
          "Handlers and templates.",
          "Configure a server with Docker and Nginx.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 15 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Ansible versus Terraform and CSRF."],
      },
    ],
  },
  {
    day: 16,
    sections: [
      {
        category: "Python",
        subcategory: "Coding Assessment",
        priority: "high",
        estimatedMinutes: 45,
        items: ["Complete a 45-minute coding assessment."],
      },
      {
        category: "Django",
        subcategory: "Django Testing",
        priority: "high",
        estimatedMinutes: 60,
        items: ["Testing and debugging."],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 35,
        items: [
          "Model, view, API and permission tests.",
          "Production Dockerfile.",
          "Gunicorn and collectstatic.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Kubernetes",
        priority: "critical",
        estimatedMinutes: 25,
        items: [
          "Kubernetes architecture.",
          "Control plane and worker nodes.",
          "Create a kind cluster.",
          "Pods, Deployments and ReplicaSets.",
          "ClusterIP and NodePort.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 16 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Kubernetes architecture and Django testing."],
      },
    ],
  },
  {
    day: 17,
    sections: [
      {
        category: "Python",
        subcategory: "Interview Coding",
        priority: "high",
        estimatedMinutes: 45,
        items: [
          "Frequently asked Python interview questions.",
          "Solve five coding problems.",
        ],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Django, PostgreSQL and Nginx Docker Compose setup.",
          "Production settings.",
          "DEBUG=False and ALLOWED_HOSTS.",
          "Static files and secure configuration.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Kubernetes Resources",
        priority: "critical",
        estimatedMinutes: 25,
        items: [
          "ConfigMaps and Secrets.",
          "Persistent volumes and claims.",
          "Readiness and liveness probes.",
          "Rollout and rollback.",
          "kubectl troubleshooting commands.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 17 Prep",
        priority: "medium",
        estimatedMinutes: 45,
        items: ["Kubernetes networking and storage."],
      },
    ],
  },
  {
    day: 18,
    sections: [
      {
        category: "Python",
        subcategory: "Python and SQL",
        priority: "high",
        estimatedMinutes: 60,
        items: ["Complete timed mock assessments."],
      },
      {
        category: "Django",
        subcategory: "Django Internals",
        priority: "high",
        estimatedMinutes: 30,
        items: [
          "Middleware.",
          "Sessions.",
          "Request lifecycle.",
          "ORM and REST Framework revision.",
        ],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Create automated CI/CD pipeline.",
          "Docker image publishing.",
          "Trivy security scanning.",
          "Deploy to AWS EC2 or a local Linux VM.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Troubleshooting",
        priority: "critical",
        estimatedMinutes: 25,
        items: [
          "Troubleshoot failed Docker containers.",
          "Troubleshoot Nginx 502 errors.",
          "Troubleshoot Kubernetes CrashLoopBackOff.",
          "Troubleshoot database connection failures.",
          "Database backup and restore.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Day 18 Prep",
        priority: "high",
        estimatedMinutes: 60,
        items: ["Scenario-based DevOps mock interview."],
      },
    ],
  },
  {
    day: 19,
    sections: [
      {
        category: "Python",
        subcategory: "Revision",
        priority: "high",
        estimatedMinutes: 45,
        items: [
          "Revise weak concepts.",
          "Solve previously failed coding problems.",
        ],
      },
      {
        category: "Django",
        subcategory: "Independent Feature",
        priority: "high",
        estimatedMinutes: 60,
        items: ["Build an API feature independently."],
      },
      {
        category: "Project",
        subcategory: "Main Project",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Final testing and bug fixes.",
          "README documentation.",
          "Architecture diagram.",
          "Screenshots and API documentation.",
          "Add project to resume and portfolio.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Full Revision",
        priority: "high",
        estimatedMinutes: 90,
        items: [
          "Revise Linux, Docker, Git, Jenkins, AWS, Terraform, Ansible and Kubernetes.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Mock Interviews",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Python mock interview.",
          "Django mock interview.",
          "DevOps mock interview.",
          "Internship project explanation.",
          "HR interview preparation.",
        ],
      },
    ],
  },
  {
    day: 20,
    sections: [
      {
        category: "Python",
        subcategory: "Final Assessment",
        priority: "critical",
        estimatedMinutes: 60,
        items: ["Final coding assessment."],
      },
      {
        category: "SQL",
        subcategory: "Final Assessment",
        priority: "critical",
        estimatedMinutes: 45,
        items: ["Final SQL assessment."],
      },
      {
        category: "Django",
        subcategory: "Final Revision",
        priority: "critical",
        estimatedMinutes: 45,
        items: [
          "Explain complete application architecture.",
          "Revise ORM, authentication, serializers and request lifecycle.",
        ],
      },
      {
        category: "Project",
        subcategory: "Main Project Demo",
        priority: "critical",
        estimatedMinutes: 45,
        items: [
          "Demonstrate working application.",
          "Demonstrate deployment pipeline.",
        ],
      },
      {
        category: "DevOps",
        subcategory: "Final Deployment",
        priority: "critical",
        estimatedMinutes: 60,
        items: [
          "Complete an end-to-end deployment.",
          "Troubleshoot a simulated production failure.",
        ],
      },
      {
        category: "Interview",
        subcategory: "Final Mock",
        priority: "critical",
        estimatedMinutes: 60,
        items: ["Final technical and HR mock interview."],
      },
      {
        category: "Career",
        subcategory: "Job Readiness",
        priority: "critical",
        estimatedMinutes: 30,
        items: [
          "Verify resume and portfolio.",
          "Verify GitHub and job portal profiles.",
          "Follow up with recruiters.",
          "Review pending interviews and assessments.",
        ],
      },
    ],
  },
];

export function buildRoadmapTasks(): TaskItem[] {
  const tasks: TaskItem[] = [];
  for (const daySpec of RAW_ROADMAP) {
    let order = 1;
    for (const section of daySpec.sections) {
      for (const title of section.items) {
        tasks.push({
          id: `d${daySpec.day}-t${order}`,
          day: daySpec.day,
          title,
          category: section.category,
          subcategory: section.subcategory,
          status: "pending",
          priority: section.priority ?? "medium",
          estimatedMinutes: section.estimatedMinutes ?? 30,
          actualMinutes: 0,
          notes: "",
          resourceLinks: [],
          githubLinks: [],
          subtasks: [],
          order,
          confidence: 3,
          needsRevision: false,
          isCustom: false,
        });
        order += 1;
      }
    }
  }
  return tasks;
}
