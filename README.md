# ZooCare Hub

ZooCare Hub is an animal-care and blood-bank management platform designed to bring farmers, veterinarians, hospitals, organizations, vendors, animal enthusiasts, and administrators together through a connected web application.

The platform brings key animal-care workflows into one place, helping users connect with veterinary services, manage appointments, coordinate blood-donation activities, and communicate with the relevant participants.

## Project overview

ZooCare Hub follows a service-oriented architecture. A React-based web client communicates with backend services through an API gateway. Each service is responsible for a distinct area of the platform, keeping domain workflows organized and independently maintainable.

## Key capabilities

- **User accounts and access:** Authentication and role-based experiences for the different platform participants.
- **Veterinary care:** Doctor discovery, appointment booking, appointment management, and related farmer–doctor workflows.
- **Animal blood-bank coordination:** Donor and blood-request workflows that help connect requests with relevant donors and medical professionals.
- **Hospital and organization management:** Dedicated workflows for hospitals and organizations, including profile and gallery management.
- **Vendor operations:** A dedicated area for vendor-related platform workflows.
- **Animal enthusiast engagement:** Features and content for people interested in animal care and welfare.
- **Payments:** Payment processing and appointment-related payment workflows.
- **Media management:** Centralized handling of uploaded images and documents.
- **Video consultations:** Real-time communication capabilities using Socket.IO.
- **Administration:** Administrative workflows for managing platform activities.

## Technology

The repository uses the following technologies across its client and services:

- **Frontend:** React, TypeScript, and Axios
- **Backend:** Node.js, Express, and TypeScript
- **Database:** MongoDB with Mongoose
- **Real-time communication:** Socket.IO
- **Payments:** Razorpay integration
- **Architecture:** API gateway with domain-focused backend services

## Repository structure

| Directory | Responsibility |
| --- | --- |
| `client_service/` | Web application used by platform participants |
| `gateway_service/` | API gateway and routing to backend services |
| `auth_service/` | Authentication and identity workflows |
| `admin_service/` | Administrative workflows |
| `doctor_service/` | Doctor and veterinary-care workflows |
| `farmer_service/` | Farmer and animal-owner workflows |
| `hospital_service/` | Hospital workflows |
| `organization_service/` | Organization workflows |
| `vendor_service/` | Vendor workflows |
| `animal_enth_service/` | Animal enthusiast workflows |
| `payment_service/` | Payment and refund processing |
| `media_service/` | Image and document upload handling |
| `video_call_service/` | Real-time video-call and call-session functionality |

## How the services fit together

1. Users interact with ZooCare Hub through the web client.
2. The client sends requests to the API gateway.
3. The gateway routes requests to the service responsible for the relevant domain.
4. Backend services manage their workflows and persist application data in MongoDB.
5. Supporting services provide shared capabilities such as payments, media handling, and real-time communication.

## Running the project locally

The repository contains root-level scripts for installing dependencies and starting the client and backend services.

1. Install a compatible version of Node.js and npm.
2. Configure the environment variables required by the individual services.
3. From the repository root, install the service dependencies:

   ```bash
   npm run nodemodule
   ```

4. Start the client and services:

   ```bash
   npm start
   ```

Individual services can also be started using their corresponding root-level scripts, such as `npm run start:client`, `npm run start:auth`, or `npm run start:gateway`.

## Project structure and development

The codebase is organized around clear service responsibilities. When working on the project, keep changes scoped to the relevant service, follow the existing conventions, and update related client or service contracts when an API changes.

