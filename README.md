# LiftManagementSystem

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.2.3.

## Development server

Start the backend on `http://localhost:8080`, then run the frontend from this
directory:

```powershell
npm install
npm start
```

The Angular development server proxies `/api` requests to the backend. Open
`http://localhost:4200/` and sign in with a backend account. Demo credentials
are not configured in the frontend.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
npm run build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Docker

Build the production image from the project root:

```bash
docker build -t lift-management-system .
```

Run it on `http://localhost:4200/`:

```bash
docker run --rm -p 4200:80 --add-host=host.docker.internal:host-gateway lift-management-system
```

The container serves the Angular production build with Nginx and proxies `/api` requests to `http://host.docker.internal:8080`, where the backend must be running. To use a different backend address, set `API_UPSTREAM`, for example `-e API_UPSTREAM=http://backend:8080`, and make sure that address is reachable from the container.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
npm test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
