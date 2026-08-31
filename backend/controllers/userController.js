const userController = {
  // Directly access req.user
  getDashboard: async (req, res) => {
    const user = req.user; // Middleware ne already attach kar diya hai!

    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`
      <h1>Dashboard (Protected)</h1>
      <p>Hello, <strong>${user.name}</strong> (${user.email})</p>
      <form action="/logout" method="POST">
        <button type="submit">Logout</button>
      </form>
    `);
  },

  getProfile: async (req, res) => {
    const user = req.user;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({'success':true,user}));
  }


};

module.exports = userController;