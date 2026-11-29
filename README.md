# ZooCare Hub

**An integrated animal-care and blood-bank management platform**

ZooCare Hub is a web-based platform that connects farmers and animal owners with veterinary professionals, hospitals, organizations, vendors, and animal-care communities. It brings essential animal-care workflows together in one application, with dedicated experiences for the different people and organizations involved.

The platform combines veterinary appointment management, donor and blood-request coordination, payments, media handling, and real-time video communication in a service-oriented application.

## Platform capabilities

### Veterinary care
- Dedicated workflows for farmers and veterinary professionals.
- Discover and connect with veterinary professionals.
- Create and manage appointments.
- Support appointment status and related payment workflows.

### Animal blood-bank coordination
- Organize donor-related information and workflows.
- Support blood-request creation and coordination.
- Connect relevant participants involved in animal blood-donation activities.

### Hospitals and organizations
- Dedicated workflows for hospitals and organizations.
- Manage organization-related information and platform activities.
- Support image and gallery management.

### Connected platform services
- **Authentication and access control** for role-specific experiences.
- **Payments** for payment and appointment-related refund workflows.
- **Media management** for image and document uploads.
- **Video calling** with real-time communication capabilities.
- **Administration** for platform-level management.
- **Vendor and animal enthusiast areas** for their respective platform workflows.

## Architecture

ZooCare Hub is organized as a collection of domain-focused backend services supported by a web client.

- **Web client:** provides the user-facing application.
- **API gateway:** routes client requests to the appropriate backend service.
- **Domain services:** handle identity, user roles, veterinary care, hospitals, organizations, vendors, animal enthusiasts, and administration.
- **Supporting services:** provide payment processing, media handling, and real-time video communication.
- **Data layer:** services use MongoDB through Mongoose for application data.

Individual services own their respective domain workflows and communicate through configured service endpoints.

## Technology stack

| Area | Technologies |
| --- | --- |
| Web application | React, TypeScript |
| Backend services | Node.js, Express, TypeScript |
| Database and data modelling | MongoDB, Mongoose |
| API communication | REST APIs, Axios |
| API routing | Express-based API gateway |
| Real-time communication | Socket.IO |
| Payments | Razorpay |

## Repository structure

| Directory | Responsibility |
| --- | --- |
| `client_service/` | React web application |
| `gateway_service/` | API gateway and service routing |
| `auth_service/` | Authentication and identity |
| `admin_service/` | Administrative workflows |
| `doctor_service/` | Doctor and veterinary workflows |
| `farmer_service/` | Farmer and animal-owner workflows |
| `hospital_service/` | Hospital workflows |
| `organization_service/` | Organization workflows |
| `vendor_service/` | Vendor workflows |
| `animal_enth_service/` | Animal enthusiast workflows |
| `payment_service/` | Payment and refund workflows |
| `media_service/` | Media upload and delivery |
| `video_call_service/` | Video-call and real-time session handling |

## Getting started

### Prerequisites

- Node.js and npm
- MongoDB
- Environment configuration required by the individual services
- Credentials for any external integrations used by the services you intend to run

### Install dependencies

From the repository root, run:

```bash
npm run nodemodule
```

This root script installs dependencies for the client and backend services.

### Configure environment variables

Configure each service with its required environment variables before starting it. Keep credentials, tokens, database connection strings, and other secrets in local environment files; do not commit real credentials to the repository.

### Run the application

To start the client and backend services together:

```bash
npm start
```

The root package also provides individual start scripts, allowing a service to be started independently. For example:

```bash
npm run start:client
npm run start:gateway
npm run start:auth
```

Run the services required for your local workflow and ensure their configured ports and service URLs are consistent.

## Development notes

- Keep changes focused on the service responsible for the relevant domain.
- Maintain consistency between frontend API usage and backend route contracts.
- Validate authentication and authorization at service boundaries.
- Keep secrets and environment-specific configuration out of source control.
- Update documentation when service responsibilities, APIs, or development commands change.

---

ZooCare Hub brings animal-care participants and supporting services into a unified, modular platform.
