const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/db');
const {parseBody} = require('../utils/bodyParser');
const cookie = require('cookie');

const authController = {
  // 1. SIGNUP
  signup: async (req, res) => {
    const { name, email, password,storeName } = await parseBody(req);
    console.log({ name, email, password,storeName });
    const db = getDB();

    if (!name || !email || !password ||!storeName) {
      res.writeHead(400, { 'Content-Type': 'text/plain' });
      return res.end('All fields are required.');
    }

    try {
      // Hash password with bcrypt
      const hashedPassword = await bcrypt.hash(password, 10);

      const result =await db.collection('users').insertOne({
        name,
        email,
        password: hashedPassword,
        storeName,
        createdAt: new Date()
      });
      
      const newUserId=result.insertedId;
     
      // Session generation
      const sessionId = crypto.randomBytes(32).toString('hex');
      const ttlSeconds = 15 * 60; // 15 mins
      const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

      await db.collection('sessions').insertOne({
        sessionId,
        userId: newUserId,
        createdAt: new Date(),
        expiresAt
      });

      // Cookie header 
      const cookieHeader = cookie.serialize('sid', sessionId, {
        httpOnly: true,
        path: '/',
        maxAge: ttlSeconds,
        sameSite: 'None',
        secure: true
      });

      res.writeHead(201, {
        'Set-Cookie': cookieHeader,
        'Content-Type': 'application/json'
      });

      res.writeHead(201, { 'Content-Type':'application/json' });
      res.end(JSON.stringify({
        success: true,
        user: {
          id: newUserId,
          name: name,
          email: email,
          storeName: storeName,
          createdAt: new Date()
        }
      }));
    } catch (err) {
      if (err.code === 11000) {
        res.writeHead(409, { 'Content-Type': 'text/plain' });
        return res.end('Email already registered.');
      }
      res.writeHead(500, { 'Content-Type': 'text/plain' });
      res.end('Server Error during signup');
    }
  },

  // 2. LOGIN
  login: async (req, res) => {
    const { email, password } = await parseBody(req);
    const db = getDB();

    // A. User lookup by email
    const user = await db.collection('users').findOne({ email });
    if (!user) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      return res.end('Invalid email or password.');
    }

    // B. Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.writeHead(401, { 'Content-Type': 'text/plain' });
      return res.end('Invalid email or password.');
    }

    // C. Create Session in MongoDB (TTL: 15 mins)
    const sessionId = crypto.randomBytes(32).toString('hex');
    const ttlSeconds = 15 * 60;
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);

    await db.collection('sessions').insertOne({
      sessionId,
      userId: user._id,
      createdAt: new Date(),
      expiresAt
    });

    // D. Set-Cookie header
    const cookieHeader = cookie.serialize('sid', sessionId, {
      httpOnly: true,
      path: '/',
      maxAge: ttlSeconds,
      sameSite: 'None',
      secure: true
    });

    res.writeHead(200, {
      'Set-Cookie': cookieHeader,
      'Content-Type':'application/jason'
    });
        res.end(JSON.stringify({
        "success": true,
        "user": {
            "id": user._id,
            "name": user.name,
            "email": user.email,
            "storeName": user.storeName,
            "createdAt": new Date()
        }
        }));
  },


  // 4. LOGOUT
  logout: async (req, res) => {
    const cookies = cookie.parse(req.headers.cookie);
    const sessionId = cookies.sid;
    const db = getDB();

    // A. Delete session from MongoDB
    if (sessionId) {
      await db.collection('sessions').deleteOne({ sessionId });
    }

    // B. Clear cookie on browser (Max-Age=0)
    const expiredCookie = cookie.serialize('sid', '', {
      httpOnly: true,
      path: '/',
      maxAge: 0,
      sameSite: 'None',
      secure: true
    });

    res.writeHead(204, {'Set-Cookie': expiredCookie });
    res.end();
  }
};

module.exports = authController;

