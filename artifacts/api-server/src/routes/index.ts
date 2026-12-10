import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import janazahsRouter from "./janazahs";
import careRouter from "./care";
import partnersRouter from "./partners";
import ledgerRouter from "./ledger";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(janazahsRouter);
router.use(careRouter);
router.use(partnersRouter);
router.use(ledgerRouter);

export default router;
