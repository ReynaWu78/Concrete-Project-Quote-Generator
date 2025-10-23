# Setup
Create a .env.test file in the same directory as your .env file

Paste in your .env file along with these things
```
PORT=3000
PAYLOAD_ADMIN_EMAIL=LOGIN_EMAIL
PAYLOAD_ADMIN_PASSWORD=LOGIN_PASSWORD
```

# Packages to install (I believe this is everything)

npm i -D @playwright/test dotenv

npm install -D dotenv-cli

npx playwright install

npm i pg

npm install --save-dev @testing-library/react @testing-library/jest-dom  @testing-library/user-event

npm i -D @vitest/coverage-v8

# To run the unit test files
npm run test:riteway

The commands for the integration tests are in the various files but to run them all at once do

npm run test:e2e

# Coverage - only applies to unit tests not the playwright tests
npx vitest run --coverage