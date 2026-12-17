# Sports Science Platform (SSP)
## Project Context & Technical Specification

**Version:** 1.1  
**Last updated:** 17 December 2026  
**Project:** `sports-science-platform`  
**Short name:** SSP  
**Status:** Initial development / MVP planning

---

# 1. Project Overview

## 1.1. Introduction

Sports Science Platform (SSP) is a data-driven platform designed to support sports science, health monitoring, exercise physiology, and athletic performance analysis.

The platform aims to provide a centralized environment for collecting, managing, processing, and analyzing sports-related data.

Instead of building a generic health management application, SSP focuses on the scientific aspects of physical activity, exercise, and athletic performance.

## 1.2. Product Vision

Build an extensible sports science platform that enables individuals and organizations to:

- Collect and manage sports-related data.
- Monitor health and physical activity indicators.
- Analyze physiological and performance metrics.
- Track changes over time.
- Generate meaningful analytical insights.
- Exchange data with other systems through controlled integrations.

The long-term vision is to evolve SSP into an interoperable platform that supports multiple organizations and specialized sports science modules.

## 1.3. Product Principles

1. **Data-driven:** Analytical results should be based on collected data.
2. **Extensible:** New metrics and analytical capabilities should be added without redesigning the entire system.
3. **Modular:** Each business capability should have a clear responsibility.
4. **Interoperable:** The platform should eventually support external data exchange.
5. **Privacy-aware:** Personal and organizational data must be protected.
6. **Scientifically responsible:** The platform provides monitoring and analytical insights, not medical diagnosis.

---

# 2. Technical Architecture

## 2.1. Architecture Approach

The project uses a Monorepo structure.

The initial backend architecture follows a modular monolithic approach rather than microservices.

This keeps the initial implementation simple while allowing the domain to grow independently.

## 2.2. Technology Stack

| Component | Technology |
|---|---|
| Repository | GitHub |
| Repository structure | Monorepo |
| Backend | Java + Spring Boot |
| Build tool | Maven |
| Frontend | Angular |
| Database | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Database migration | Flyway |
| API style | RESTful API |
| Version control | Git |

## 2.3. Repository Structure

Current repository structure:

```text
sports-science-platform/
├── backend/
│   ├── .mvn/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/ssp/
│   │   │   │   └── BackendApplication.java
│   │   │   └── resources/
│   │   │       └── application.yaml
│   │   └── test/
│   ├── mvnw
│   ├── mvnw.cmd
│   └── pom.xml
│
├── web/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── styles.css
│   ├── angular.json
│   └── package.json
│
├── .gitignore
└── README.md
```

The tree represents the initial project setup. Additional modules and directories will be introduced as implementation progresses.

---

# 3. Backend Configuration

## 3.1. Application Identity

Java base package:

```text
com.ssp
```

Spring application name:

```yaml
spring:
  application:
    name: sports-science-platform
```

The Spring application name is independent of the Maven artifact ID and Git repository name.

## 3.2. Database Configuration

Initial database:

```text
Database: demo-ssp
DBMS: PostgreSQL
Host: localhost
Port: 5432 (default; verify local installation)
```

Example configuration:

```yaml
spring:
  application:
    name: sports-science-platform

  datasource:
    url: jdbc:postgresql://localhost:5432/demo-ssp
    username: postgres
    password: ${DB_PASSWORD}

  jpa:
    hibernate:
      ddl-auto: none
    show-sql: true
    properties:
      hibernate:
        format_sql: true

server:
  port: 8080
```

Important configuration decisions:

- The database password must not be committed to Git.
- The password is read from the `DB_PASSWORD` environment variable; the username is set in `application.yaml`.
- Hibernate does not create or change the schema (`ddl-auto: none`).
- Flyway is planned as the schema migration mechanism but is not added yet; until then the schema is created manually.
- Production environments should not depend on automatic Hibernate schema updates.

## 3.3. Backend Development Principles

- Follow separation of concerns.
- Keep controllers focused on HTTP request and response handling.
- Put business logic in services.
- Use repositories for data access.
- Use DTOs for API request and response contracts.
- Validate incoming requests.
- Centralize exception handling.
- Use transactions for operations that require atomicity.
- Avoid exposing JPA entities directly through public APIs.

---

# 4. Product Domain

## 4.1. Core Domain Direction

SSP focuses on the following areas:

### Sports Science

Scientific analysis of exercise, physical activity, and athletic performance.

### Health Monitoring

Tracking relevant health-related indicators over time.

### Exercise Physiology

Understanding physiological responses and adaptations associated with exercise.

### Performance Analysis

Analyzing performance indicators and identifying changes across different measurement periods.

These areas represent the product direction, not a finalized MVP feature list.

## 4.2. Metrics Architecture

Metrics are a fundamental part of SSP.

The platform should support different types of metrics without allowing arbitrary user-defined formulas in the initial MVP.

Proposed conceptual separation:

**Standard Metrics**

Metrics that are implemented and maintained as part of the platform.

**Specialized Metrics**

Additional metrics implemented for specific organizations or users based on their requirements.

**Metric Calculation**

A metric may have its own calculation logic, validation rules, input requirements, and output format.

A possible backend abstraction:

```java
public interface MetricCalculator {

    String getMetricCode();

    MetricResult calculate(MetricInput input);
}
```

A registry or resolver can select the appropriate calculator.

This is an architectural direction, not an implemented component.

## 4.3. Feature-based Metric Availability

The current preferred approach is feature-based delivery.

Example:

- An organization requests a specific metric.
- The platform implements that metric as a supported feature.
- The metric is enabled for the intended organization or user.
- Backend services verify feature availability before allowing access.

This is preferable to introducing a dynamic formula editor at the beginning.

Future considerations:

- Feature entitlements.
- Organization-level configuration.
- Metric versioning.
- Calculation reproducibility.
- Data provenance.
- Access control.

---

# 5. Future Extensibility

The architecture should leave room for the following capabilities.

## 5.1. Multi-organization Support

The platform may eventually support multiple organizations.

Potential requirements:

- Organization management.
- Organization-specific configurations.
- Data ownership.
- User membership.
- Organization-level feature availability.
- Data isolation.

These capabilities should be designed carefully before implementation.

## 5.2. Data Interoperability

SSP is expected to support data exchange in the future.

Potential integration capabilities:

- REST API integrations.
- Import and export.
- External data sources.
- Third-party sports and wearable platforms.
- Data mapping and normalization.
- API versioning.

## 5.3. Data Governance

Future data governance requirements include:

- Explicit data-sharing permissions.
- Consent management where applicable.
- Audit logging.
- Data ownership.
- Controlled access to personal and organizational data.

## 5.4. Scalability

The initial implementation should remain a modular monolith.

Microservices should only be considered when actual technical or organizational requirements justify the additional complexity.

---

# 6. Git Workflow

## 6.1. Main Branch Protection

The `main` branch is intended to be the stable integration branch.

Requirements:

- No direct push to `main`.
- Changes must be introduced through Pull Requests.
- Force pushes must be blocked.
- Branch deletion must be restricted.
- Protection bypass should be disabled where supported.

## 6.2. Development Branch Policy

The project has a single developer, so work is committed directly to `dev`. Feature and bugfix branches are not used.

`main` receives changes only through a Pull Request from `dev`.

## 6.3. Branch Flow

1. Commit and push to `dev`.
2. Open a Pull Request from `dev` into `main`.
3. Merge it only after the change has been verified on `dev` and the tests pass.
4. Keep `dev` after merging, and merge `main` back into it.

## 6.4. Branches

```text
main    stable
dev     working branch
```

---

# 7. Development Roadmap

The following is the proposed implementation sequence.

| Phase | Scope | Status |
|---|---|---|
| 1 | Repository and environment setup | In progress |
| 2 | Database connection and configuration | Pending verification |
| 3 | Domain modeling and database design | Pending |
| 4 | Core REST API implementation | Pending |
| 5 | DTO, validation, exception handling | Pending |
| 6 | Angular frontend implementation | Pending |
| 7 | Frontend-backend integration | Pending |
| 8 | Authentication and authorization | Future |
| 9 | Metrics and analytical capabilities | Future |
| 10 | Multi-organization and data exchange | Future |

## 7.1. MVP Strategy

The MVP should prioritize:

- A small, coherent set of business capabilities.
- Clear domain boundaries.
- A reliable database model.
- Well-defined REST APIs.
- Basic data management.
- A frontend that can consume backend APIs.

Avoid implementing every future capability before validating the core product.

---

# 8. Architecture Decisions and Constraints

| Topic | Current decision |
|---|---|
| Repository | Single monorepo |
| Backend architecture | Modular monolith |
| Frontend | Angular |
| Database | PostgreSQL |
| ORM | Spring Data JPA / Hibernate |
| Migration strategy | Flyway planned |
| API | REST |
| Metric extensibility | Feature-based implementation |
| Formula editor | Not in initial scope |
| Microservices | Not in initial scope |
| Authentication | Deferred |
| Multi-tenancy | Future capability |
| Data exchange | Future capability |
| Medical diagnosis | Out of scope |

---

# 9. Outstanding Questions

The following items have not been finalized and must not be treated as existing functionality.

1. What is the exact MVP user and business workflow?
2. What are the initial core domain entities?
3. What data should be collected and stored?
4. Which metrics should be included in the first release?
5. How should metric results be represented and versioned?
6. Should the first release support individual users, organizations, or both?
7. What are the initial authentication and authorization requirements?
8. What data-sharing rules should apply?
9. What are the exact database port and connection credentials on the development machine?
10. Has the previous Hibernate database connection error been resolved?

---

# 10. Working Agreement for Future Development

When continuing development of SSP, follow these principles:

1. Understand the business domain before designing database tables.
2. Explain architectural decisions and their trade-offs.
3. Prefer simple implementations that preserve future extensibility.
4. Do not introduce unnecessary abstractions or infrastructure.
5. Keep backend and frontend responsibilities clearly separated.
6. Define API contracts before frontend integration.
7. Use database migrations for schema evolution.
8. Discuss significant architectural changes before implementing them.
9. Distinguish between confirmed decisions, proposals, and unresolved questions.
10. Provide step-by-step guidance suitable for incremental implementation.

**Primary objective:** Build a maintainable Sports Science Platform MVP that can evolve into a modular, extensible, and interoperable sports science data platform.
