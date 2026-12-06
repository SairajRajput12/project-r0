import "dotenv/config";
import app from "./app.js";
const PORT = process.env.PORT;
import { startSessionCleanup } from './modules/session/session.cleanup.js';


startSessionCleanup(); 
app.listen(PORT, () => {
    console.log(`Server is up !`);
});