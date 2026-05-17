import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import sellersRouter from "./sellers";
import categoriesRouter from "./categories";
import productsRouter from "./products";
import ordersRouter from "./orders";
import reviewsRouter from "./reviews";
import creditsRouter from "./credits";
import statsRouter from "./stats";
import activityRouter from "./activity";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(sellersRouter);
router.use(categoriesRouter);
router.use(productsRouter);
router.use(ordersRouter);
router.use(reviewsRouter);
router.use(creditsRouter);
router.use(statsRouter);
router.use(activityRouter);

export default router;
