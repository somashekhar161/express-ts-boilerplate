import { Router } from 'express';
import { container } from '../../container';
import { validate } from '../../common/middleware/validate';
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
 *     summary: Get all posts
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
 *     summary: Create a post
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
 */
router.get('/', ctrl.getAll);
router.post('/', validate(createPostSchema), ctrl.create);

/**
 * @openapi
 * /posts/{id}:
 *   get:
 *     tags: [Posts]
 *     summary: Get post by ID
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
 *     summary: Update a post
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
 *   delete:
 *     tags: [Posts]
 *     summary: Delete a post
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Deleted
 */
router.get('/:id', ctrl.getById);
router.patch('/:id', validate(updatePostSchema), ctrl.update);
router.delete('/:id', ctrl.delete);

export default router;
