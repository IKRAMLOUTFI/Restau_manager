# Restaurant Order Management Application

A secure restaurant order management application built with Node.js and Express, featuring comprehensive security checks against common web vulnerabilities.

## Features

- **Order Management**: Create, read, update, and delete restaurant orders
- **Order Status Tracking**: Track orders through different statuses (pending, processing, ready, delivered, cancelled)
- **Security Middleware**: Built-in protection against SQL injection, script injection, and command injection attacks
- **API Validation**: Comprehensive input validation for all endpoints
- **GitLab CI/CD**: Automated security scanning and deployment pipeline
- **Docker Support**: Containerized application for easy deployment

## Directory Structure

```
restaurant-app/
├── app.js                 # Main Express application with security middleware
├── orders.js              # Order management logic
├── security-check.js      # Security validation script
├── orders.test.js         # Unit tests for order management
├── package.json           # NPM dependencies
├── Dockerfile             # Docker configuration
├── .gitlab-ci.yml         # GitLab CI/CD pipeline with security jobs
├── .gitignore             # Git ignore patterns
├── .dockerignore           # Docker ignore patterns
├── public/                # Static files (HTML, CSS, JS)
└── README.md              # This file
```

## Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Docker (optional, for containerized deployment)

### Setup

```bash
cd restaurant-app
npm install
```

## Usage

### Running the Application

```bash
npm start
```

The application will start on `http://localhost:3001`

### Running Tests

```bash
npm test
```

### Running Security Checks

```bash
npm run security
```

## API Endpoints

All endpoints require valid JSON input and are protected by security middleware that blocks malicious patterns.

### Get All Orders
```http
GET /api/orders
```

### Create New Order
```http
POST /api/orders
Content-Type: application/json

{
  "customerName": "John Doe",
  "items": ["Pizza", "Coke"],
  "totalPrice": 25.50
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "order": {
    "id": 1,
    "customerName": "John Doe",
    "items": ["Pizza", "Coke"],
    "totalPrice": 25.50,
    "status": "pending",
    "createdAt": "2024-02-12T10:30:00Z"
  }
}
```

### Update Order
```http
PUT /api/orders/:id
Content-Type: application/json

{
  "customerName": "Jane Doe",
  "items": ["Burger", "Fries"],
  "totalPrice": 20.00
}
```

### Update Order Status
```http
PATCH /api/orders/:id/status
Content-Type: application/json

{
  "status": "processing"
}
```

Valid statuses: `pending`, `processing`, `ready`, `delivered`, `cancelled`

### Delete Order
```http
DELETE /api/orders/:id
```

### Health Check
```http
GET /health
```

## Security Features

### 1. SQL Injection Protection
The application detects and blocks SQL statements in user input:
```javascript
// Blocked: "test' DROP TABLE orders--"
```

### 2. Script Injection Protection
Prevents embedded JavaScript and HTML event handlers:
```javascript
// Blocked: "<script>alert('xss')</script>"
// Blocked: "onclick=alert(1)"
```

### 3. Command Injection Protection
Blocks shell command patterns:
```javascript
// Blocked: "test; rm -rf /"
```

### 4. Input Validation
- Price must be a positive number
- Items must be a non-empty array
- Customer name is required
- Status values are validated against allowed statuses

## GitLab CI/CD Pipeline

The `.gitlab-ci.yml` file implements a multi-stage security-first pipeline:

### Stages:

1. **Security Scan** (`security:scan`)
   - Checks for dangerous functions (eval, exec, spawn)
   - Verifies security middleware implementation
   - Runs unit tests

2. **Security API Validation** (`security:api`)
   - Tests SQL injection protection
   - Tests script injection protection
   - Tests command injection protection
   - Validates legitimate requests are accepted
   - Tests input validation rules

3. **Test** (`test`)
   - Runs all unit tests
   - Generates JUnit XML report

4. **Build** (`build`)
   - Installs production dependencies
   - Creates build artifacts

5. **Deploy** (`deploy`)
   - Builds Docker image
   - Deploys containerized application

### Key Security Jobs:

```yaml
security:scan:     # Code static analysis for vulnerabilities
security:api:      # Runtime API security validation
```

These jobs will **FAIL** (reject the merge request) if:
- Dangerous functions are found in the code
- Security middleware is not properly implemented
- Any security tests fail
- SQL injection attempts are not blocked
- Script injection attempts are not blocked
- Command injection attempts are not blocked
- Input validation is not working

## Error Responses

All errors include a `rejected` flag and `reason` for debugging:

```json
{
  "error": "Security violation detected: Potential SQL injection",
  "rejected": true,
  "reason": "sql_injection"
}
```

## Docker Deployment

### Build Docker Image
```bash
docker build -t restaurant-app .
```

### Run Container
```bash
docker run -d -p 3001:3001 restaurant-app
```

## Testing Examples

### Valid Request
```bash
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"John Doe","items":["Pizza"],"totalPrice":25.50}'
```

**Response:**
```json
{"success":true,"order":{...}}
```

### Blocked SQL Injection
```bash
curl -X POST http://localhost:3001/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"test'"'"' DROP TABLE orders--","items":["item"],"totalPrice":10}'
```

**Response (403):**
```json
{
  "error": "Security violation detected: Potential SQL injection",
  "rejected": true,
  "reason": "sql_injection"
}
```

## Performance Considerations

- Security checks run on every request using middleware
- Minimal performance impact due to simple regex-based detection
- For high-traffic scenarios, consider implementing rate limiting and WAF solutions

## Future Enhancements

- [ ] Database persistence (MongoDB/PostgreSQL)
- [ ] User authentication and authorization
- [ ] Advanced security headers (CORS, CSP, X-Frame-Options)
- [ ] Rate limiting and DDoS protection
- [ ] Detailed audit logging
- [ ] Integration with SIEM solutions
- [ ] Advanced API key management
- [ ] Payment gateway integration

## Support

For issues or questions, please refer to the GitLab repository issues page.

## License

MIT License - See LICENSE file for details
