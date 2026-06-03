import { Router } from 'express';
import { container } from '../../container';
import { validate } from '../../common/middleware/validate';
import { authenticate } from '../../common/middleware/authenticate';
import { authorize } from '../../common/middleware/authorize';
import { createPostSchema, updatePostSchema } from './posts.schemas';

const router = Router();
const ctrl = container.getControllers().post;

/**
 * @openapi
 * tags:
 *   name: Posts
 *   description: Post management
 */

/**
 * @openapi
 * /posts:
 *   get:
 *     tags: [Posts]
 *     summary: Get all posts (public)
 *     parameters:
 *       - in: query
 *         name: authorId
 *         schema:
 *           type: string
 *         description: Filter posts by author ID
 *     responses:
 *       200:
 *         description: List of posts
 *   post:
 *     tags: [Posts]
 *     summary: Create a post (requires auth)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, body, authorId]
 *             properties:
 *               title:
 *                 type: string
 *               body:
 *                 type: string
 *               authorId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Created post
 *       400:
 *         description: Validation error
 *       401:
 *         description: Not authenticated
 */
router.get('/', ctrl.getAll);
router.post('/', authenticate, validate(createPostSchema), ctrl.create);

/**
 * @openapi
 * /posts/{id}:
 *   get:
 *     tags: [Posts]
 *     summary: Get post by ID (public)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Post found
 *       404:
 *         description: Post not found
 *   patch:
 *     tags: [Posts]
 *     summary: Update a post (requires auth)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               body:
 *                 type: string
 *     responses:
 *       200:
 *         description: Updated post
 *       401:
 *         description: Not authenticated
 *   delete:
 *     tags: [Posts]
 *     summary: Delete a post (admin only)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Deleted
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Insufficient role
 */
router.get('/:id', ctrl.getById);
router.patch('/:id', authenticate, validate(updatePostSchema), ctrl.update);
router.delete('/:id', authenticate, authorize('admin'), ctrl.delete);

export default router;
