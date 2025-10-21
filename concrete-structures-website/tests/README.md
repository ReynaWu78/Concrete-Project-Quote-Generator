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

npx playwright install

npm i pg

npm install --save-dev @testing-library/react @testing-library/jest-dom  @testing-library/user-event

npm i -D @vitest/coverage-v8

# To run the unit test files
npm run test:riteway

The commands for the integration tests are in the various files but to run them all at once do

npm run test:e2e

# Coverage
npx vitest run --coverage

# Notes on testing the database
On line 57 in collections/DefaultValues.ts uncomment out that line and it will fix all our issues, this also makes the whole dotenv thing redundant but at this point
I am unwilling to revert my inconvenient changes.