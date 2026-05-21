import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import forumRouter from "./forum";
import newsRouter from "./news";
import serverRouter from "./server";
import donationsRouter from "./donations";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(forumRouter);
router.use(newsRouter);
router.use(serverRouter);
router.use(donationsRouter);
router.use(adminRouter);

export default router;
