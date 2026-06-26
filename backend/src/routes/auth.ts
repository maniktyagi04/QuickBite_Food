import { Router, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { authenticateJWT, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const authService = new AuthService();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, extra } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Missing required fields (name, email, password)." });
    }
    const user = await authService.register(name, email, password, role || 'CUSTOMER', extra);
    res.status(201).json({
      message: "Registration successful",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Missing email or password." });
    }
    const { user, token } = await authService.login(email, password);
    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

// Profile
router.get('/profile', authenticateJWT, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    // Simulate fetching full profile
    res.json({ user: req.user });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
