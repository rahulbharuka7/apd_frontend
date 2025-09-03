# Use official Node.js LTS image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package.json ./
# If you have package-lock.json, uncomment the next line
# COPY package-lock.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the port React uses
EXPOSE 3000

# Start the React development server
CMD ["npm", "start"]