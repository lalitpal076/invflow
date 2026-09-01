const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const requireAuth = require('../middlewares/authMiddleware');
const productsController=require('../controllers/productsController');

async function handleRoutes(req, res) {
  const { method, url } = req;
  console.log(req.headers.cookie);

  // Public Routes (Open to all)
  if (method === 'POST' && url === '/api/auth/signup') return authController.signup(req, res);
  if (method === 'POST' && url === '/api/auth/login') return authController.login(req, res);
  if (method === 'POST' && url === '/api/auth/logout') return authController.logout(req, res);

  // Protected Routes (Wrapped in requireAuth)
  if (method === 'GET' && url === '/dashboard') {
    return requireAuth(userController.getDashboard)(req, res);
  }

  if (method === 'GET' && url === '/api/profile') {
    return requireAuth(userController.getProfile)(req, res);
  }
  if (method === 'GET' && url === '/api/auth/me') {
    return requireAuth(userController.getProfile)(req, res);
  }
  
  // Products Routes
  if (method === 'GET' && url === '/api/products') {
    return requireAuth(productsController.getProducts)(req, res);
  }
  if (method === 'POST' && url === '/api/products') {
    return requireAuth(productsController.addProducts)(req, res);
  }
  if (method === 'GET' && url === '/api/categories') {
    return requireAuth(productsController.getCategories)(req, res);
  }
  if (method === 'GET' && url.match(/^\/api\/products\/([0-9a-fA-F]+)$/)) {
    return requireAuth(productsController.getProductById)(req, res);
  }
  if (method === 'PUT' && url.match(/^\/api\/products\/([0-9a-fA-F]+)$/)) {
    return requireAuth(productsController.updateProduct)(req, res);
  }
  if (method === 'PATCH' && url.match(/^\/api\/products\/([0-9a-fA-F]+)\/stock$/)) {
    return requireAuth(productsController.modifyProduct)(req, res);
  }
  if (method === 'DELETE' && url.match(/^\/api\/products\/([0-9a-fA-F]+)$/)) {
    return requireAuth(productsController.deleteProduct)(req, res);
  }
  if (method === 'GET' && url === '/api/stats') {
    return requireAuth(productsController.getStats)(req, res);
  }

  //for filtering  & searching responses
  if (method === 'GET' && url.match(/^\/api\/products\?(.*)$/)) {
    return requireAuth(productsController.getProductByFilter)(req, res);
  }

  // 404 Fallback
  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('404 Not Found');
}

module.exports = handleRoutes;