# Stage 1: Build the React application
FROM node:18-alpine AS builder

WORKDIR /app

# Accept build arguments for React environment variables (injected by GitHub Actions)
ARG REACT_APP_FIREBASE_API_KEY
ARG REACT_APP_FIREBASE_AUTH_DOMAIN
ARG REACT_APP_FIREBASE_PROJECT_ID
ARG REACT_APP_FIREBASE_STORAGE_BUCKET
ARG REACT_APP_FIREBASE_MESSAGING_SENDER_ID
ARG REACT_APP_FIREBASE_APP_ID
ARG REACT_APP_MICROSERVICE_URL
ARG REACT_APP_SEARCH_API_URL

# Set environment variables so the 'yarn build' process can bake them into the JS
ENV REACT_APP_FIREBASE_API_KEY=$REACT_APP_FIREBASE_API_KEY
ENV REACT_APP_FIREBASE_AUTH_DOMAIN=$REACT_APP_FIREBASE_AUTH_DOMAIN
ENV REACT_APP_FIREBASE_PROJECT_ID=$REACT_APP_FIREBASE_PROJECT_ID
ENV REACT_APP_FIREBASE_STORAGE_BUCKET=$REACT_APP_FIREBASE_STORAGE_BUCKET
ENV REACT_APP_FIREBASE_MESSAGING_SENDER_ID=$REACT_APP_FIREBASE_MESSAGING_SENDER_ID
ENV REACT_APP_FIREBASE_APP_ID=$REACT_APP_FIREBASE_APP_ID
ENV REACT_APP_MICROSERVICE_URL=$REACT_APP_MICROSERVICE_URL
ENV REACT_APP_SEARCH_API_URL=$REACT_APP_SEARCH_API_URL

# Copy package.json and yarn.lock first.
COPY package.json yarn.lock ./

# Install project dependencies.
RUN yarn install --frozen-lockfile

# Copy the rest of the application source code.
COPY . .

# Build the React application for production.
RUN yarn build

# Stage 2: Serve the React application with Nginx
# Use a lightweight Nginx image to serve the static files.
FROM nginx:alpine

# Copy the Nginx configuration file.
# This file is crucial for telling Nginx how to serve your React app,
# especially for handling client-side routing (e.g., with React Router).
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the built React app from the 'builder' stage into the Nginx public directory.
# The 'build' directory from the previous stage contains all the static assets.
COPY --from=builder /app/build /usr/share/nginx/html

# Expose the port Nginx will listen on on. Cloud Run expects applications to listen on PORT 8080.
# However, Nginx by default listens on port 80. The nginx.conf will map this.
EXPOSE 8080

# Command to run Nginx.
# 'daemon off;' keeps Nginx running in the foreground, which is necessary for Docker containers.
CMD ["nginx", "-g", "daemon off;"]
