import { Router, Response } from 'express';
import { RestaurantService } from '../services/RestaurantService';
import { authenticateJWT, requireAdmin, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const restaurantService = new RestaurantService();

// View all restaurants
router.get('/', async (req, res) => {
  try {
    const list = await restaurantService.getRestaurants();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// View restaurant details + menu
router.get('/:id', async (req, res) => {
  try {
    const restaurant = await restaurantService.getRestaurantById(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: "Restaurant not found" });
    }
    res.json(restaurant);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Add menu item (Admin Action)
router.post('/:id/menu', authenticateJWT, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name, price, category } = req.body;
    const restaurantId = req.params.id;

    if (!name || price === undefined || !category) {
      return res.status(400).json({ error: "Missing required fields (name, price, category)." });
    }

    const newItem = await restaurantService.addMenuItem(restaurantId, name, Number(price), category);
    res.status(201).json({
      message: "Menu item added successfully",
      menuItem: newItem
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
