# TsCacheService: A High-Performance In-Memory Cache

### Introduction

TsCacheService is a high-performance, in-memory key-value cache written with TypeScript and Express. It's optimized for high-throughput and low-latency data storage and is well-suited for service-to-service communication, caching of frequently read data, and API response caching. The core logic is written with performance in mind and contains sophisticated features such as an eviction policy and time-to-live (TTL) management.

---

### Key Features & Design

The cache's core design prioritizes efficiency and reliability.

* **O(1) Operations:** All fundamental cache operations—`get`, `set`, and `delete`—are performed in amortized constant time. This ensures predictable, high performance regardless of the cache's size.
* **Time-to-Live (TTL):** Each stored item can have an optional TTL, allowing it to expire automatically after a specified duration. This prevents the cache from holding stale data.
* **Eviction Policies:** To manage memory and prevent overflow, the cache supports two common eviction strategies:
    * **LRU (Least Recently Used):** The default policy, which removes the least recently accessed items when the cache reaches its maximum size.
    * **CLOCK (Second-Chance):** A more efficient policy that gives items a "second chance" to be used before being evicted.
* **Automatic Sweeping:** An optional `sweepIntervalMs` can be configured to periodically clean up expired TTL entries, freeing up memory without waiting for a `get` operation.
* **RESTful JSON API:** The service exposes a clean, JSON-based API over HTTP for all cache interactions, making it easy to integrate with other services and applications.
* **Comprehensive Testing:** The codebase is supported by a full test suite using `mocha` and `supertest` to ensure all core functionalities and API endpoints work as expected.
* **Monitoring & Health:** Dedicated endpoints for `/stats` and `/health` provide essential information for monitoring the cache's performance and operational status.

---

### Getting Started

#### Prerequisites

* Node.js (version 14.17 or higher)
* npm

#### Quickstart

1.  **Clone the repository and navigate to the project root.**

2.  **Install Dependencies:** All project dependencies, including `express`, `zod`, and development tools like `ts-node` and `typescript`, are specified in `package.json`. Run the following command to install them:
    ```bash
    npm install
    ```

3.  **Start the Service:** The `start` script handles the compilation and execution of the main server file (`src/index.ts`).
    ```bash
    npm start
    ```
    Upon successful startup, the console will log a confirmation message indicating the listening port, which defaults to `3000`.
    ```bash
    Cache listening on :3000
    ```
4.  To see the application working open `ui.html` in the browser.

#### Development

For development with automatic code reloading, use the `dev` script. This leverages `nodemon` to watch for changes in the `src` directory.

```bash
npm run devtest
