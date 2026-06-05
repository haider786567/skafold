import express from 'express';
import morgan from 'morgan';

const app = express();
app.use(morgan('dev'));

app.get("/api/service2", (req, res) => {
    res.json({ message: "Hello from changed service 2 again!" });
});
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Service 2 is running on port ${PORT}`);
});