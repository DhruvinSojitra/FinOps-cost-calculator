# Azure VM Cost Calculator

A professional, modular, and production-ready web application for estimating Azure Virtual Machine costs, including custom scaling for camera infrastructure.

## Project Overview

This application provides a comprehensive cost estimation tool for Azure Virtual Machines. It calculates costs based on VM instances, managed disks, storage transactions, bandwidth, and elastic IPs. It also includes a custom scaling feature tailored for camera infrastructure, automatically calculating the required number of VMs based on the total number of camera streams.

## Features

- **Modular Architecture:** Clean separation of concerns with ES6 modules.
- **Custom Scaling Logic:** Automatically calculates required VMs based on camera count.
- **Dual Currency Display:** Shows costs in both USD and INR.
- **Dynamic Configuration:** Fetches pricing and configuration data from a mock API.
- **Responsive Design:** Built with Tailwind CSS for a seamless experience on desktop and mobile.
- **Interactive UI:** Collapsible sections, dynamic dropdowns, and real-time cost updates.
- **Loading States:** Professional loading indicators during data fetching.

## Folder Structure

```text
azure-cost-calculator/
│
├── public/
│   └── index.html              # Main HTML entry point (served at root by Vite)
│
├── src/
│   ├── css/
│   │   └── styles.css          # Tailwind CSS and custom Azure styles
│   │
│   ├── js/
│   │   ├── app.js              # Application entry point and initialization
│   │   ├── config.js           # Global state and constants
│   │   ├── calculator.js       # Core cost calculation logic
│   │   ├── api.js              # API integration (mock data fetching)
│   │   └── ui.js               # General UI updates and DOM element references
│   │
│   ├── components/
│   │   ├── vm-config.js        # VM configuration UI logic
│   │   ├── disk-config.js      # Managed disks UI logic
│   │   ├── bandwidth-config.js # Bandwidth configuration UI logic
│   │   └── scaling-config.js   # Custom scaling UI logic
│   │
│   └── data/
│       └── mockData.json       # Mock pricing and configuration data
│
├── assets/
│   ├── icons/                  # (Placeholder for icons)
│   └── images/                 # (Placeholder for images)
│
├── README.md                   # Project documentation
├── package.json                # Dependencies and scripts
└── .gitignore                  # Git ignore rules
```

## Setup Instructions

1. **Install Dependencies:**
   Ensure you have Node.js installed. Run the following command to install the required dependencies (Vite, Tailwind CSS, etc.):
   ```bash
   npm install
   ```

2. **Run the Development Server:**
   Start the local development server using Vite:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:3000`.

3. **Build for Production:**
   To create a production-ready build, run:
   ```bash
   npm run build
   ```
   The optimized files will be generated in the `dist/` directory.

## Deployment Instructions

This project is built with Vite and generates static files, making it incredibly easy to deploy to modern hosting platforms.

### Deploying to Vercel
1. Push your code to a GitHub, GitLab, or Bitbucket repository.
2. Log in to [Vercel](https://vercel.com/) and click **New Project**.
3. Import your repository.
4. Vercel will automatically detect Vite. Leave the default build settings (`npm run build` and `dist` output directory).
5. Click **Deploy**.

### Deploying to Netlify
1. Push your code to a Git repository.
2. Log in to [Netlify](https://www.netlify.com/) and click **Add new site** > **Import an existing project**.
3. Connect your Git provider and select your repository.
4. Set the Build Command to `npm run build` and the Publish directory to `dist`.
5. Click **Deploy site**.

### Deploying with Docker
To deploy using Docker, create a `Dockerfile` in the root directory:

```dockerfile
# Build stage
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Serve stage
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run the Docker container:
```bash
docker build -t azure-cost-calculator .
docker run -p 8080:80 azure-cost-calculator
```
The app will be available at `http://localhost:8080`.
