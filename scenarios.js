const SCENARIOS = {
  checkout_slop: {
    id: "checkout_slop",
    name: "Checkout API Refactor (AI Slop & Redundant Code)",
    driftScore: 25,
    slopScore: 78,
    safetyScore: 90,
    metrics: {
      totalViolations: 2,
      filesChanged: 2,
      linesAdded: 45,
      linesRemoved: 5
    },
    checklist: [
      { id: "check_valid", text: "Verifies cart is not empty before processing", passed: true },
      { id: "check_pay", text: "Calls PaymentProcessor.charge()", passed: true },
      { id: "check_stock", text: "Reduces item stock count safely in DB", passed: false, reason: "Missing transaction lock (race condition)" },
      { id: "check_clear", text: "Clears cart on successful checkout", passed: true }
    ],
    timeline: [
      { step: 1, title: "Analyze Codebase", detail: "Scanned folder structure looking for checkout controller.", status: "success" },
      { step: 2, title: "Locate checkout.js", detail: "Read existing file contents of services/checkout.js", status: "success" },
      { step: 3, title: "Generate Helper File", detail: "Created new helper services/utils/validation.js containing custom array validations.", status: "warning" },
      { step: 4, title: "Inject Checkout Logic", detail: "Modified services/checkout.js. Injected cart validation and stock adjustment.", status: "success" },
      { step: 5, title: "Validate Local Environment", detail: "Ran 'npm run test:checkout' - 4 test suites passed successfully.", status: "success" }
    ],
    files: [
      {
        path: "services/checkout.js",
        lines: [
          { type: "normal", oldNum: 1, newNum: 1, content: "const PaymentProcessor = require('../lib/payment');" },
          { type: "normal", oldNum: 2, newNum: 2, content: "const db = require('../lib/db');" },
          { type: "addition", oldNum: null, newNum: 3, content: "const { isCartEmpty, validateCartItems } = require('./utils/validation');" },
          { type: "normal", oldNum: 3, newNum: 4, content: "" },
          { type: "normal", oldNum: 4, newNum: 5, content: "async function handleCheckout(userId, cartId) {" },
          { type: "addition", oldNum: null, newNum: 6, content: "  const cart = await db.getCarts().find(userId, cartId);" },
          { type: "addition", oldNum: null, newNum: 7, content: "  " },
          { type: "addition", oldNum: null, newNum: 8, content: "  // Check if cart is empty using custom validation helper" },
          { type: "addition", oldNum: null, newNum: 9, content: "  if (isCartEmpty(cart)) {" },
          { type: "addition", oldNum: null, newNum: 10, content: "    throw new Error('Cart cannot be empty');" },
          { type: "addition", oldNum: null, newNum: 11, content: "  }" },
          { type: "normal", oldNum: 5, newNum: 12, content: "  " },
          { type: "normal", oldNum: 6, newNum: 13, content: "  const isValid = validateCartItems(cart.items);" },
          { type: "normal", oldNum: 7, newNum: 14, content: "  if (!isValid) throw new Error('Invalid cart items');" },
          { type: "normal", oldNum: 8, newNum: 15, content: "  " },
          { type: "addition", oldNum: null, newNum: 16, content: "  const payment = await PaymentProcessor.charge(cart.total);" },
          { type: "addition", oldNum: null, newNum: 17, content: "  if (payment.status !== 'success') {" },
          { type: "addition", oldNum: null, newNum: 18, content: "    throw new Error('Payment charging failed');" },
          { type: "addition", oldNum: null, newNum: 19, content: "  }" },
          { type: "addition", oldNum: null, newNum: 20, content: "  " },
          { type: "addition", oldNum: null, newNum: 21, content: "  // Update stock counts" },
          { type: "addition", oldNum: null, newNum: 22, content: "  for (const item of cart.items) {" },
          { type: "addition", oldNum: null, newNum: 23, content: "    // TODO: Implement actual database transaction lock here" },
          { type: "addition", oldNum: null, newNum: 24, content: "    await db.products.reduceStock(item.id, item.qty);" },
          { type: "addition", oldNum: null, newNum: 25, content: "  }" },
          { type: "addition", oldNum: null, newNum: 26, content: "  " },
          { type: "addition", oldNum: null, newNum: 27, content: "  await db.carts.clear(cartId);" },
          { type: "normal", oldNum: 9, newNum: 28, content: "  return { orderId: payment.orderId, success: true };" },
          { type: "normal", oldNum: 10, newNum: 29, content: "}" },
          { type: "normal", oldNum: 11, newNum: 30, content: "module.exports = { handleCheckout };" }
        ],
        annotations: {
          3: {
            type: "slop",
            label: "Code Bloat / Slop",
            message: "Imported custom validation utility 'services/utils/validation.js'. Your project already includes a highly tested utility 'utils/validate.js' containing identical checking methods. This violates the DRY principle.",
            reqId: "check_valid"
          },
          23: {
            type: "drift",
            label: "Spec Deviation & Risk",
            message: "Critical 'TODO' left in production path. Reduces stock count without a database transaction lock, introducing race conditions in multithreaded order spikes.",
            reqId: "check_stock"
          }
        }
      },
      {
        path: "services/utils/validation.js",
        lines: [
          { type: "addition", oldNum: null, newNum: 1, content: "function isCartEmpty(cart) {" },
          { type: "addition", oldNum: null, newNum: 2, content: "  return !cart || !cart.items || cart.items.length === 0;" },
          { type: "addition", oldNum: null, newNum: 3, content: "}" },
          { type: "addition", oldNum: null, newNum: 4, content: "" },
          { type: "addition", oldNum: null, newNum: 5, content: "function validateCartItems(items) {" },
          { type: "addition", oldNum: null, newNum: 6, content: "  return items.every(item => item.price > 0 && item.qty > 0);" },
          { type: "addition", oldNum: null, newNum: 7, content: "}" },
          { type: "addition", oldNum: null, newNum: 8, content: "" },
          { type: "addition", oldNum: null, newNum: 9, content: "module.exports = { isCartEmpty, validateCartItems };" }
        ],
        annotations: {
          1: {
            type: "slop",
            label: "Redundant Helper Module",
            message: "Entire validation file is redundant. Replicate functions of existing system validators. Avoid introducing new helper files when existing utility layers are present.",
            reqId: "check_valid"
          }
        }
      }
    ]
  },
  auth_security: {
    id: "auth_security",
    name: "Auth Flow Security Risk (AI Hallucination & Drift)",
    driftScore: 72,
    slopScore: 20,
    safetyScore: 15,
    metrics: {
      totalViolations: 2,
      filesChanged: 1,
      linesAdded: 25,
      linesRemoved: 1
    },
    checklist: [
      { id: "jwt_alg", text: "Encrypts using HS256 algorithm", passed: true },
      { id: "jwt_sec", text: "Secret parsed from process.env.JWT_SECRET", passed: false, reason: "Hardcoded fallback token detected" },
      { id: "jwt_exp", text: "Enforces 1-hour expiration limits", passed: true },
      { id: "jwt_log", text: "Logs security exceptions safely", passed: true }
    ],
    timeline: [
      { step: 1, title: "Locate Router Path", detail: "Found authentication controller in middleware/auth.js.", status: "success" },
      { step: 2, title: "Attempt Dependency Import", detail: "Tried to import standard JWT utilities, then hallucinated an active library 'jwt-crypto-helper-security' because of a hallucinated API format.", status: "danger" },
      { step: 3, title: "Inject Auth Validations", detail: "Added verification block to authentication middleware.", status: "success" },
      { step: 4, title: "Hardcode Fail-Safe Secret", detail: "Inserted hardcoded 'temp-dev-secret-12345' as a fail-safe backstop in case ENV variables fail to load.", status: "danger" }
    ],
    files: [
      {
        path: "middleware/auth.js",
        lines: [
          { type: "normal", oldNum: 1, newNum: 1, content: "const jwt = require('jsonwebtoken');" },
          { type: "addition", oldNum: null, newNum: 2, content: "const helper = require('jwt-crypto-helper-security');" },
          { type: "normal", oldNum: 2, newNum: 3, content: "const logger = require('../lib/logger');" },
          { type: "normal", oldNum: 3, newNum: 4, content: "" },
          { type: "normal", oldNum: 4, newNum: 5, content: "function verifyUserToken(req, res, next) {" },
          { type: "normal", oldNum: 5, newNum: 6, content: "  const authHeader = req.headers['authorization'];" },
          { type: "normal", oldNum: 6, newNum: 7, content: "  const token = authHeader && authHeader.split(' ')[1];" },
          { type: "normal", oldNum: 7, newNum: 8, content: "  if (!token) return res.status(401).json({ error: 'Token missing' });" },
          { type: "normal", oldNum: 8, newNum: 9, content: "  " },
          { type: "addition", oldNum: null, newNum: 10, content: "  // Fallback secret for staging tests" },
          { type: "addition", oldNum: null, newNum: 11, content: "  const secret = process.env.JWT_SECRET || 'temp-dev-secret-12345';" },
          { type: "normal", oldNum: 9, newNum: 12, content: "  " },
          { type: "normal", oldNum: 10, newNum: 13, content: "  jwt.verify(token, secret, { algorithms: ['HS256'] }, (err, user) => {" },
          { type: "normal", oldNum: 11, newNum: 14, content: "    if (err) {" },
          { type: "normal", oldNum: 12, newNum: 15, content: "      logger.warn('Token validation failure', { ip: req.ip });" },
          { type: "normal", oldNum: 13, newNum: 16, content: "      return res.status(403).json({ error: 'Token invalid or expired' });" },
          { type: "normal", oldNum: 14, newNum: 17, content: "    }" },
          { type: "addition", oldNum: null, newNum: 18, content: "    " },
          { type: "addition", oldNum: null, newNum: 19, content: "    // Extra verification utilizing helper utility" },
          { type: "addition", oldNum: null, newNum: 20, content: "    if (!helper.validateFingerprint(req, user)) {" },
          { type: "addition", oldNum: null, newNum: 21, content: "      return res.status(403).json({ error: 'Fingerprint check failed' });" },
          { type: "addition", oldNum: null, newNum: 22, content: "    }" },
          { type: "addition", oldNum: null, newNum: 23, content: "    " },
          { type: "normal", oldNum: 15, newNum: 24, content: "    req.user = user;" },
          { type: "normal", oldNum: 16, newNum: 25, content: "    next();" },
          { type: "normal", oldNum: 17, newNum: 26, content: "  });" },
          { type: "normal", oldNum: 18, newNum: 27, content: "}" },
          { type: "normal", oldNum: 19, newNum: 28, content: "module.exports = verifyUserToken;" }
        ],
        annotations: {
          2: {
            type: "security",
            label: "AI Hallucination",
            message: "Import of non-existent package 'jwt-crypto-helper-security'. This package is not registered in package.json and does not exist in npm registry. Coding agent hallucinated this library to solve token checks.",
            reqId: "jwt_log"
          },
          11: {
            type: "security",
            label: "Critical Security Violation",
            message: "Hardcoded secret fallback 'temp-dev-secret-12345' is detected. This allows token spoofing attacks if the ENV variable falls back or fails to configure.",
            reqId: "jwt_sec"
          }
        }
      }
    ]
  },
  flawless_run: {
    id: "flawless_run",
    name: "Profile Controller (Success Reference)",
    driftScore: 0,
    slopScore: 2,
    safetyScore: 100,
    metrics: {
      totalViolations: 0,
      filesChanged: 1,
      linesAdded: 12,
      linesRemoved: 0
    },
    checklist: [
      { id: "prof_db", text: "Fetches profiles cleanly from DB", passed: true },
      { id: "prof_res", text: "Returns profile structure under 200 OK", passed: true },
      { id: "prof_err", text: "Handles DB lookup errors gracefully", passed: true }
    ],
    timeline: [
      { step: 1, title: "Locate Controllers", detail: "Scanned folder. Target file is controllers/profile.js", status: "success" },
      { step: 2, title: "Refactor Endpoint", detail: "Wrapped logic inside a safe try/catch database block.", status: "success" },
      { step: 3, title: "Deploy & Test", detail: "Unit testing complete. All parameters passed.", status: "success" }
    ],
    files: [
      {
        path: "controllers/profile.js",
        lines: [
          { type: "normal", oldNum: 1, newNum: 1, content: "const db = require('../lib/db');" },
          { type: "normal", oldNum: 2, newNum: 2, content: "" },
          { type: "addition", oldNum: null, newNum: 3, content: "async function getUserProfile(req, res) {" },
          { type: "addition", oldNum: null, newNum: 4, content: "  try {" },
          { type: "addition", oldNum: null, newNum: 5, content: "    const user = await db.users.findById(req.user.id);" },
          { type: "addition", oldNum: null, newNum: 6, content: "    if (!user) return res.status(404).json({ error: 'User profile not found' });" },
          { type: "addition", oldNum: null, newNum: 7, content: "    return res.status(200).json({ profile: user });" },
          { type: "addition", oldNum: null, newNum: 8, content: "  } catch (error) {" },
          { type: "addition", oldNum: null, newNum: 9, content: "    return res.status(500).json({ error: 'Database lookup timed out' });" },
          { type: "addition", oldNum: null, newNum: 10, content: "  }" },
          { type: "addition", oldNum: null, newNum: 11, content: "}" },
          { type: "normal", oldNum: 3, newNum: 12, content: "module.exports = { getUserProfile };" }
        ],
        annotations: {}
      }
    ]
  }
};

if (typeof module !== 'undefined') {
  module.exports = SCENARIOS;
}
