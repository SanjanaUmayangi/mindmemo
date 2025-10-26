import express from 'express';
import { 
  getEntries, 
  createEntry, 
  updateEntry, 
  deleteEntry 
} from '../controllers/journal.controller.js';
import { protect } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.use(protect); // Protect all routes in this file

router.route('/')
  .get(getEntries) // Get all journal entries
  .post(createEntry); // Create a new journal entry

router.route('/:id')
  .put(updateEntry) // Update a specific journal entry
  .delete(deleteEntry); // Delete a specific journal entry  

export default router;
