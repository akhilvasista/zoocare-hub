# ZooCare Hub

**Repository status:** Private and unreleased  
**Ownership:** RSC Systems

ZooCare Hub is an internal software product in development. This repository is intended for authorized project contributors only. Do not make the repository public, redistribute its source code, publish screenshots, or disclose implementation details without explicit approval from RSC Systems.

## Repository overview

The codebase contains a web client and a set of backend services for an animal-care and blood-bank platform. The repository is organized by application and service boundaries.

## Main components

- `client_service/` — web client
- `gateway_service/` — API gateway
- `auth_service/` — authentication and identity workflows
- `admin_service/` — administration workflows
- `doctor_service/` — doctor workflows
- `farmer_service/` — farmer workflows
- `hospital_service/` — hospital workflows
- `organization_service/` — organization workflows
- `vendor_service/` — vendor workflows
- `animal_enth_service/` — animal enthusiast workflows
- `payment_service/` — payment-related workflows
- `media_service/` — media handling
- `video_call_service/` — video-call functionality

These names describe repository organization only; they are not a deployment or production-readiness statement.

## Configuration and secrets

- Never commit real `.env` files, credentials, private keys, tokens, or production configuration.
- Obtain required configuration through an RSC-approved secure channel.
- `MEDIA_SERVICE_TOKEN` must be a randomly generated secret of at least 32 characters and must be configured identically in the Media, Auth, Admin, Doctor, Farmer, Hospital, and Organization services. It authenticates internal service-to-service media uploads; do not expose it to the web client or commit it.
- `PAYMENT_SERVICE_TOKEN` must be a separate randomly generated secret of at least 32 characters and must be configured identically in the Payment and Farmer services. It authenticates internal appointment-refund requests; do not expose it to the web client or commit it.
- Keep sanitized variable-name templates in `.env.example` files only after they have been reviewed.
- If a credential has ever been committed, removing the file from the latest revision is not sufficient. The credential owner must assess and rotate it, and repository history must be reviewed.

## Development workflow

- Create focused feature or maintenance branches from `main`.
- Keep changes scoped and reviewable.
- Run the relevant service checks before opening a pull request.
- Do not merge changes or alter deployment configuration without the appropriate project review.

## Release status

This product has not been released. This README is internal project documentation and is not approval to publish the repository or any part of the product.
