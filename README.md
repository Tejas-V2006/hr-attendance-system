# Employee Leave & Attendance Administration System

A full-stack HR management web application built with **Angular**, **Spring Boot**, and **MySQL** to manage employees, departments, leave types, leave requests, and monthly attendance records.

## Tech Stack

- **Frontend:** Angular (TypeScript, Reactive Forms / NgModel, Standalone Components)
- **Backend:** Java, Spring Boot (REST APIs, Spring Data JPA)
- **Database:** MySQL

## Features

- **Dashboard:** Overview of key HR metrics and quick links into active modules.
- **Employees:** Create, view, edit, search/filter, deactivate, or delete employee records (with backend validation preventing deletion when dependent/historical records exist).
- **Departments:** Create, update, and manage departments (code, name, description, and active status).
- **Leave Types:** Configure and manage available leave categories.
- **Leave Requests:** Submit, review, filter, and manage employee leave requests with status badges.
- **Monthly Attendance:** Filter attendance by month and employee, view per-employee monthly summaries, and manage individual attendance logs.

## Project Structure

```text
hr-attendance-system/
├── backend/                     # Spring Boot REST API & JPA layer
│   └── src/
│       └── main/
│           ├── java/            # Controllers, services, repositories, entities, exception
│           └── resources/
│               └── application.properties
├── frontend/                    # Angular web application
│   ├── angular.json
│   ├── package.json
│   |---index.html
│.  ├── main.ts
│   ├── styles.css           # Global theme (warm beige, charcoal, terracotta)
│   └── app/
│           ├── app.component.*
│           ├── app.routes.ts
│           ├── services/        # HTTP API services
│           ├── shared/          # Shared UI (e.g., ConfirmDialogComponent, StatusBadge)
│           └── features/        # Feature views (Dashboard, Employees, Departments,
│               └── features/    # Leave Types, Leave Requests, Attendance)
└── README.md
