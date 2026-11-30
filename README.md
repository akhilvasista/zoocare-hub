# ZooCare Hub

<p align="center">
  <strong>A connected animal-care and veterinary blood-bank platform</strong><br />
  Bringing animal owners, farmers, veterinary professionals, hospitals, laboratories, organizations, vendors, and administrators into one coordinated application.
</p>

<p align="center">
  <em>One platform · Multiple user journeys · Domain-focused backend services</em>
</p>

---

## Overview

ZooCare Hub is a web application designed to bring several parts of the animal-care ecosystem into a shared digital platform. It combines veterinary-care workflows with animal blood-donation coordination and supporting services for the people and organizations involved.

Rather than treating every workflow as one large backend, the codebase is organized into separate services around major areas of responsibility. A React client communicates with backend services through an Express-based API gateway, while individual services manage their own routes, controllers, models, and supporting logic.

The platform brings together:

- Veterinary discovery, doctor availability, and appointment-related workflows.
- Animal blood requests, donor coordination, and blood-typing request workflows.
- Dedicated experiences and backend capabilities for farmers, doctors, hospitals, organizations, vendors, animal enthusiasts, and administrators.
- Supporting capabilities for authentication, payments, media handling, and video communication.

## At a glance

| Area | Implementation |
| --- | --- |
| Web client | React, TypeScript |
| Backend | Node.js, Express, TypeScript |
| Data layer | MongoDB, Mongoose |
| Service entry point | Express API gateway |
| Client-server communication | REST APIs, Axios |
| Real-time communication | Socket.IO and a dedicated video-call service |
| Payments | Razorpay integration |
| UI and visualisation | Material UI, Recharts, React Big Calendar |

## Product areas

### Veterinary care

- Doctor-facing workflows and profile-related capabilities.
- Doctor availability slots, including creation, lookup, and removal.
- Appointment-related workflows shared across the relevant user areas.
- Farmer access to veterinary professionals and related services.

### Animal blood-bank coordination

- Blood-request creation and retrieval workflows.
- Blood-request information covering animal details, blood group, location, quantity, and request context.
- Donor-related workflows and matched-request coordination.
- Blood-typing requests that capture species, breed, age, location, and laboratory information.

### Hospitals, laboratories, and organizations

- Dedicated backend areas for hospital and organization workflows.
- Hospital and organization information management.
- Image and media handling for supported organization-related experiences.
- Laboratory-related blood-typing request workflows.

### Vendor and marketplace workflows

- Vendor-specific product and inventory management.
- Product creation, updates, retrieval, and deletion.
- Order creation and order-management workflows connecting vendors and farmers.

### Platform services

- Authentication and role-aware route protection.
- Payment order creation and payment-signature verification through Razorpay.
- Media upload and delivery through a dedicated media service.
- Administrative workflows for platform-level records and operations.
- A dedicated video-call service for communication workflows.

## System architecture

The repository follows a service-oriented structure. The client is kept separate from the backend services, and the gateway provides a common entry point for the service routes configured in its current implementation.

```mermaid
flowchart TB
    U[Platform users] --> W[React web client]
    W --> G[Express API gateway]

    G --> A[Authentication service]
    G --> F[Farmer service]
    G --> D[Doctor service]
    G --> H[Hospital service]
    G --> O[Organization service]
    G --> V[Vendor service]
    G --> AD[Admin service]
    G --> AE[Animal enthusiast service]
    G --> P[Payment service]
    G --> M[Media service]

    W -. communication workflows .-> VC[Video-call service]

    A --> DB[(MongoDB)]
    F --> DB
    D --> DB
    H --> DB
    O --> DB
    V --> DB
    AD --> DB
    AE --> DB
    P --> DB
    M --> DB
    VC --> DB
```

> The diagram is a conceptual view of the repository's service boundaries, not a deployment topology. The gateway routes shown are based on the current gateway configuration. The video-call service is present as a separate service; its gateway proxy is not enabled in the current gateway configuration.

### Backend service responsibilities

| Service | Responsibility |
| --- | --- |
| `gateway_service` | Entry point that forwards configured API prefixes to backend services. |
| `auth_service` | Registration, login, logout, user lookup, and authentication-related workflows. |
| `farmer_service` | Farmer and animal-owner workflows, including animal, appointment, feedback, and blood-typing areas. |
| `doctor_service` | Doctor workflows, availability slots, feedback, consultation fees, and blood requests. |
| `hospital_service` | Hospital-related workflows and image management. |
| `organization_service` | Organization information and hospital association workflows. |
| `vendor_service` | Vendor inventory and order-management workflows. |
| `animal_enth_service` | Animal enthusiast user area. |
| `admin_service` | Administrative workflows across platform records. |
| `payment_service` | Payment order creation and payment verification. |
| `media_service` | Media upload and retrieval support. |
| `video_call_service` | Dedicated video-call and real-time communication service. |

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript |
| UI components | Material UI, Emotion, Lucide React |
| Data visualisation and scheduling | Recharts, React Big Calendar |
| Client routing and requests | React Router, Axios |
| Backend runtime | Node.js |
| Backend framework | Express |
| Backend language and tooling | TypeScript, ts-node-dev |
| Database | MongoDB, Mongoose |
| Gateway | Express, http-proxy-middleware |
| Real-time communication | Socket.IO, Socket.IO Client, Simple Peer |
| Payments | Razorpay |
| Development orchestration | concurrently, npm scripts |

## Repository layout

```text
zoocare-hub/
├── client_service/          # React and TypeScript web application
├── gateway_service/         # API gateway and service routing
├── auth_service/            # Authentication and identity workflows
├── farmer_service/          # Farmer and animal-owner workflows
├── doctor_service/          # Veterinary and doctor workflows
├── hospital_service/        # Hospital workflows
├── organization_service/    # Organization workflows
├── vendor_service/          # Vendor inventory and orders
├── animal_enth_service/     # Animal enthusiast workflows
├── admin_service/           # Administrative workflows
├── payment_service/         # Payment processing and verification
├── media_service/           # Media upload and delivery
├── video_call_service/      # Video-call functionality
├── package.json             # Root development scripts
└── README.md
```

Most backend services use a familiar domain-oriented layout, separating concerns such as routes, controllers, models, middleware, configuration, and interfaces.

## Local development

### Prerequisites

- Node.js and npm.
- A MongoDB instance accessible to the services.
- Service-specific environment configuration.
- Credentials and configuration for any external integrations you plan to run, such as payment or media providers.

### 1. Get the source

```bash
git clone https://github.com/akhilvasista/zoocare-hub.git
cd zoocare-hub
```

### 2. Configure environment variables

Each service may require its own environment variables, including database connection details, service URLs, authentication secrets, and integration credentials.

Configure the required values locally before starting the application. Never commit real credentials, API keys, tokens, or production connection strings. Use a separate local configuration for development.

### 3. Install dependencies

The root package defines a convenience script that installs dependencies for the client and backend services:

```bash
npm run nodemodule
```

### 4. Start the application

The root start script launches the client and the configured backend service processes together:

```bash
npm start
```

You can also start individual components using the root scripts. For example:

```bash
npm run start:client
npm run start:gateway
npm run start:auth
npm run start:farmer
npm run start:doctor
```

Start the services required for your development task, and ensure that their environment configuration, ports, and service URLs match the gateway configuration.

## Engineering notes

- Keep domain logic within the service responsible for that area.
- Treat API request and response contracts as integration boundaries between the client and backend services.
- Keep service URLs and environment-specific values configurable rather than embedding deployment-specific values in application code.
- Validate authentication and authorization at protected service boundaries.
- Keep uploaded files and external media handling within the intended media workflow.
- Do not commit local environment files, credentials, generated dependencies, or runtime artifacts.
- Update this documentation when service responsibilities, gateway routes, environment requirements, or development commands change.

## Scope and availability

ZooCare Hub is maintained as a multi-service application codebase. The repository documents the implemented project structure and workflows; it does not imply that a public production deployment or public demo is available.

---

<p align="center">
  <strong>ZooCare Hub</strong><br />
  <em>Connecting animal-care workflows through one coordinated platform.</em>
</p>
