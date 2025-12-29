# 🤖 GraTech AI Proxy - Dockerfile
# Azure Functions for AI Gateway

FROM mcr.microsoft.com/azure-functions/node:4-node18

# Set working directory
WORKDIR /home/site/wwwroot

# Copy package files
COPY package*.json ./
COPY host.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY src/ ./src/

# Environment variables
ENV AzureWebJobsScriptRoot=/home/site/wwwroot
ENV AzureFunctionsJobHost__Logging__Console__IsEnabled=true

# Expose port
EXPOSE 7071

# Start the function
CMD ["npm", "start"]
